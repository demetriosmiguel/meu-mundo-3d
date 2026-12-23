// Área do Cliente da Vitrine 3DEMIX (v2.17.0):
// Login (Google e E-mail/Senha), Perfil com ViaCEP, Checkout oficial (store_orders + whatsapp_queue),
// Acompanhamento em tempo real (4 etapas) e Avaliações inteligentes (Google / WhatsApp).
//
// Segurança: nenhum dado externo entra via innerHTML ou atributo inline; todo texto vai por textContent.
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {
  ETAPAS_PEDIDO,
  formatarBrl,
  gerarPixCopiaECola,
  gerarPixQrUrl,
  limparCep,
  limparWhatsapp,
  mensagemPedido,
  mensagemSuporteAvaliacao,
  totaisDaSacola,
} from '/vitrine-core.js?v=2331';

const porId = (id) => document.getElementById(id);

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function primeiroNome(nome, email) {
  const limpo = String(nome || '').trim();
  if (limpo) return limpo.split(/\s+/)[0];
  if (email) return String(email).split('@')[0];
  return 'Conta';
}

function gerarCodigoPedido() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let sufixo = '';
  for (let i = 0; i < 4; i++) sufixo += chars[Math.floor(Math.random() * chars.length)];
  return `3DX-${sufixo}`;
}

function timestampParaMs(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatarDataCurta(ts) {
  const ms = timestampParaMs(ts);
  if (!ms) return 'Agora';
  try {
    return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function textoEstrelas(nota) {
  const n = Math.max(0, Math.min(5, Math.round(Number(nota) || 0)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

export function iniciarAreaCliente({ app, db, getDados, getSacola, getPagamento, getFrete, limparSacola, avisar, linkWhatsapp }) {
  const auth = app ? getAuth(app) : null;
  const googleProvider = auth ? new GoogleAuthProvider() : null;

  let usuarioAtual = null;
  let perfilAtual = null;
  let pedidosCliente = [];
  let unsubPedidos = null;
  let modoAuth = 'login'; // 'login' | 'cadastro'
  let abaContaAtiva = 'pedidos'; // 'pedidos' | 'perfil'
  let continuarCheckoutAposLogin = false;
  let pedidoParaAvaliar = null;
  let notaSelecionada = 5;
  let ultimoPedidoFinalizado = null;

  function mostrarErro(elId, msg) {
    const box = porId(elId);
    if (!box) return;
    box.textContent = msg || '';
    box.hidden = !msg;
  }

  function atualizarBotaoTopo() {
    const btn = porId('abrirConta');
    const rotulo = porId('rotuloConta');
    if (!btn || !rotulo) return;
    if (usuarioAtual) {
      const nome = primeiroNome(perfilAtual?.name || usuarioAtual.displayName, usuarioAtual.email);
      rotulo.textContent = `Olá, ${nome}`;
      btn.setAttribute('aria-label', `Minha conta (${nome})`);
    } else {
      rotulo.textContent = 'Entrar / Conta';
      btn.setAttribute('aria-label', 'Entrar ou criar minha conta');
    }
  }

  function alternarVisaoConta() {
    const painelAuth = porId('contaAuth');
    const painelLogado = porId('contaLogado');
    if (!painelAuth || !painelLogado) return;
    const logado = Boolean(usuarioAtual);
    painelAuth.hidden = logado;
    painelLogado.hidden = !logado;

    if (logado) {
      const emailEl = porId('contaUsuarioEmail');
      if (emailEl) emailEl.textContent = usuarioAtual.email || '';
      selecionarAbaConta(abaContaAtiva);
    } else {
      atualizarModoAuth();
    }
  }

  function atualizarModoAuth() {
    const isCadastro = modoAuth === 'cadastro';
    const campoNome = porId('campoAuthNome');
    const btnSubmit = porId('btnAuthEmailSubmit');
    const btnAlternar = porId('btnAlternarModoAuth');
    if (campoNome) campoNome.hidden = !isCadastro;
    if (btnSubmit) btnSubmit.textContent = isCadastro ? 'Criar minha conta' : 'Entrar com E-mail';
    if (btnAlternar) btnAlternar.textContent = isCadastro ? 'Já tenho conta — fazer login' : 'Não tem conta? Criar agora';
    mostrarErro('contaAuthErro', '');
  }

  function selecionarAbaConta(aba) {
    abaContaAtiva = aba === 'perfil' ? 'perfil' : 'pedidos';
    const btnPedidos = porId('abaPedidos');
    const btnPerfil = porId('abaPerfil');
    const secPedidos = porId('secaoMeusPedidos');
    const secPerfil = porId('secaoMeuPerfil');
    if (btnPedidos) btnPedidos.setAttribute('aria-pressed', String(abaContaAtiva === 'pedidos'));
    if (btnPerfil) btnPerfil.setAttribute('aria-pressed', String(abaContaAtiva === 'perfil'));
    if (secPedidos) secPedidos.hidden = abaContaAtiva !== 'pedidos';
    if (secPerfil) secPerfil.hidden = abaContaAtiva !== 'perfil';
    if (abaContaAtiva === 'perfil') preencherFormularioPerfil();
  }

  function preencherFormularioPerfil() {
    const p = perfilAtual || {};
    if (porId('perfilNome')) porId('perfilNome').value = p.name || usuarioAtual?.displayName || '';
    if (porId('perfilWhatsapp')) porId('perfilWhatsapp').value = p.whatsapp || '';
    const modo = p.deliveryMode === 'entrega' ? 'entrega' : 'retirada';
    if (porId('entregaRetirada')) porId('entregaRetirada').checked = modo === 'retirada';
    if (porId('entregaEndereco')) porId('entregaEndereco').checked = modo === 'entrega';
    const end = p.address || {};
    if (porId('perfilCep')) porId('perfilCep').value = end.cep || '';
    if (porId('perfilRua')) porId('perfilRua').value = end.street || '';
    if (porId('perfilNumero')) porId('perfilNumero').value = end.number || '';
    if (porId('perfilComplemento')) porId('perfilComplemento').value = end.complement || '';
    if (porId('perfilBairro')) porId('perfilBairro').value = end.neighborhood || '';
    if (porId('perfilCidade')) porId('perfilCidade').value = end.city || '';
    if (porId('perfilUf')) porId('perfilUf').value = end.state || '';
    atualizarVisibilidadeEndereco();
  }

  function atualizarVisibilidadeEndereco() {
    const bloco = porId('blocoEnderecoEntrega');
    const entregaMarcada = Boolean(porId('entregaEndereco')?.checked);
    if (bloco) bloco.hidden = !entregaMarcada;
  }

  async function buscarCepViaCep() {
    const cepInput = porId('perfilCep');
    const statusCep = porId('cepStatus');
    const cep = limparCep(cepInput?.value || '');
    if (cep.length !== 8) {
      if (statusCep) statusCep.textContent = 'Digite os 8 dígitos do CEP.';
      return;
    }
    if (statusCep) statusCep.textContent = 'Buscando endereço...';
    try {
      const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await resp.json();
      if (!resp.ok || data.erro) {
        if (statusCep) statusCep.textContent = 'CEP não encontrado. Preencha manualmente.';
        return;
      }
      if (porId('perfilRua')) porId('perfilRua').value = data.logradouro || '';
      if (porId('perfilBairro')) porId('perfilBairro').value = data.bairro || '';
      if (porId('perfilCidade')) porId('perfilCidade').value = data.localidade || '';
      if (porId('perfilUf')) porId('perfilUf').value = data.uf || '';
      if (statusCep) statusCep.textContent = `${data.localidade || ''} - ${data.uf || ''}`;
      porId('perfilNumero')?.focus();
    } catch {
      if (statusCep) statusCep.textContent = 'Não foi possível consultar o CEP agora.';
    }
  }

  async function carregarPerfil() {
    if (!db || !usuarioAtual) return;
    try {
      const snap = await getDoc(doc(db, 'customer_profiles', usuarioAtual.uid));
      if (snap.exists()) {
        perfilAtual = snap.data();
      } else {
        perfilAtual = {
          name: usuarioAtual.displayName || '',
          email: usuarioAtual.email || '',
          whatsapp: '',
          deliveryMode: 'retirada',
          address: null,
        };
      }
      const nomeSacola = porId('nomeCliente');
      if (nomeSacola && !nomeSacola.value && perfilAtual.name) {
        nomeSacola.value = perfilAtual.name;
      }
      const cepSacola = porId('sacolaCep');
      if (cepSacola && !cepSacola.value && perfilAtual.address && perfilAtual.address.cep) {
        cepSacola.value = perfilAtual.address.cep;
      }
      atualizarBotaoTopo();
      preencherFormularioPerfil();
    } catch (e) {
      console.warn('[Vitrine Cliente] Falha ao ler perfil:', e);
    }
  }

  async function salvarPerfil(evento) {
    if (evento) evento.preventDefault();
    if (!db || !usuarioAtual) return;
    mostrarErro('perfilErro', '');

    const name = String(porId('perfilNome')?.value || '').trim();
    const whatsapp = String(porId('perfilWhatsapp')?.value || '').trim();
    const waDigitos = limparWhatsapp(whatsapp);
    const deliveryMode = porId('entregaEndereco')?.checked ? 'entrega' : 'retirada';

    if (name.length < 2) {
      mostrarErro('perfilErro', 'Informe seu nome completo.');
      return;
    }
    if (waDigitos.length < 12) {
      mostrarErro('perfilErro', 'Informe seu WhatsApp com DDD (obrigatório para avisos do pedido).');
      return;
    }

    let address = null;
    if (deliveryMode === 'entrega') {
      const cep = limparCep(porId('perfilCep')?.value || '');
      const street = String(porId('perfilRua')?.value || '').trim();
      const number = String(porId('perfilNumero')?.value || '').trim();
      const complement = String(porId('perfilComplemento')?.value || '').trim();
      const neighborhood = String(porId('perfilBairro')?.value || '').trim();
      const city = String(porId('perfilCidade')?.value || '').trim();
      const state = String(porId('perfilUf')?.value || '').trim().toUpperCase();
      if (cep.length !== 8 || !street || !number || !city) {
        mostrarErro('perfilErro', 'Para entrega, preencha CEP, rua, número e cidade.');
        return;
      }
      address = { cep, street, number, complement, neighborhood, city, state };
    }

    const btn = porId('btnSalvarPerfil');
    if (btn) btn.disabled = true;
    try {
      const novoPerfil = {
        uid: usuarioAtual.uid,
        name,
        email: usuarioAtual.email || '',
        whatsapp,
        deliveryMode,
        address,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'customer_profiles', usuarioAtual.uid), novoPerfil, { merge: true });
      perfilAtual = novoPerfil;
      const nomeSacola = porId('nomeCliente');
      if (nomeSacola) nomeSacola.value = name;
      atualizarBotaoTopo();
      avisar('Perfil salvo com sucesso!');

      if (continuarCheckoutAposLogin) {
        continuarCheckoutAposLogin = false;
        porId('janelaConta')?.close();
        await finalizarPedidoOficial();
      }
    } catch (e) {
      console.error('[Vitrine Cliente] Erro ao salvar perfil:', e);
      mostrarErro('perfilErro', 'Não foi possível salvar seu perfil agora. Tente novamente.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // ---------- Meus Pedidos em tempo real ----------

  function criarCardPedidoCancelado(pedido) {
    const card = criar('article', 'pedido-card pedido-card--cancelado');
    const topo = criar('div', 'pedido-card__topo');
    const codigo = criar('strong', 'pedido-card__codigo', `Pedido #${pedido.code || pedido.id.slice(-6).toUpperCase()}`);
    const selo = criar('span', 'pedido-cancelado__badge', '❌ Cancelado');
    topo.append(codigo, selo);

    const itensLista = criar('ul', 'pedido-card__itens');
    (Array.isArray(pedido.items) ? pedido.items : []).forEach((it) => {
      const li = criar('li', '', `${it.qty || 1}x ${it.name || 'Peça'} (${it.colorName || 'Cor padrão'})`);
      itensLista.append(li);
    });

    const motivoTxt = String(pedido.cancelReason || '').trim() || 'Cancelado pela equipe 3DEMIX.';
    const blocoMotivo = criar('div', 'pedido-cancelado__motivo');
    blocoMotivo.append(
      criar('strong', '', 'Motivo do cancelamento: '),
      document.createTextNode(motivoTxt),
    );

    const rodape = criar('div', 'pedido-card__rodape');
    const dataCancel = formatarDataCurta(pedido.canceledAt || pedido.updatedAt || pedido.createdAt);
    rodape.append(
      criar('span', 'pedido-card__total numeros', formatarBrl(pedido.total)),
      criar('span', 'pedido-card__data', dataCancel ? `Cancelado em ${dataCancel}` : ''),
    );

    card.append(topo, itensLista, blocoMotivo, rodape);
    return card;
  }

  function desenharMeusPedidos() {
    const lista = porId('listaMeusPedidos');
    if (!lista) return;
    if (pedidosCliente.length === 0) {
      const vazio = criar('p', 'cliente-vazio', 'Você ainda não fez nenhum pedido por aqui. Monte sua sacola no catálogo para acompanhar tudo em tempo real!');
      lista.replaceChildren(vazio);
      return;
    }

    const ativos = pedidosCliente.filter((p) => p.status !== 'cancelado');
    const cancelados = pedidosCliente.filter((p) => p.status === 'cancelado');

    const elementos = [];
    if (ativos.length === 0) {
      elementos.push(criar('p', 'cliente-vazio', 'Você não tem pedidos ativos no momento.'));
    }

    ativos.forEach((pedido) => {
      const card = criar('article', 'pedido-card');

      const topo = criar('div', 'pedido-card__topo');
      const codigo = criar('strong', 'pedido-card__codigo', `Pedido #${pedido.code || pedido.id.slice(-6).toUpperCase()}`);
      const data = criar('span', 'pedido-card__data', formatarDataCurta(pedido.createdAt));
      topo.append(codigo, data);

      // Barra das 4 etapas do Kanban
      const indiceAtual = Math.max(0, ETAPAS_PEDIDO.findIndex((e) => e.id === pedido.status));
      const trilha = criar('ol', 'pedido-etapas');
      trilha.setAttribute('aria-label', 'Andamento do pedido');
      ETAPAS_PEDIDO.forEach((etapa, idx) => {
        const li = criar('li', 'pedido-etapa');
        if (idx < indiceAtual) li.classList.add('pedido-etapa--concluida');
        if (idx === indiceAtual) li.classList.add('pedido-etapa--atual');
        li.append(criar('span', 'pedido-etapa__ponto'), criar('span', 'pedido-etapa__nome', etapa.rotulo));
        trilha.append(li);
      });

      const etapaInfo = ETAPAS_PEDIDO[indiceAtual] || ETAPAS_PEDIDO[0];
      const statusDesc = criar('p', 'pedido-card__status-desc', etapaInfo.descricao);

      const itensLista = criar('ul', 'pedido-card__itens');
      (Array.isArray(pedido.items) ? pedido.items : []).forEach((it) => {
        const li = criar('li', '', `${it.qty || 1}x ${it.name || 'Peça'} (${it.colorName || 'Cor padrão'})`);
        itensLista.append(li);
      });

      const obsVisiveis = (Array.isArray(pedido.observations) ? pedido.observations : [])
        .filter((o) => o && o.text && o.visibleToCustomer !== false);
      let blocoObs = null;
      if (obsVisiveis.length > 0) {
        blocoObs = criar('div', 'pedido-obs');
        blocoObs.append(criar('div', 'pedido-obs__titulo', '💬 Atualizações da equipe 3DEMIX'));
        const listaObs = criar('ul', 'pedido-obs__lista');
        obsVisiveis.forEach((obs) => {
          const itemObs = criar('li', 'pedido-obs__item');
          const cabecaObs = criar('div', 'pedido-obs__meta');
          cabecaObs.append(
            criar('strong', '', obs.authorName || 'Equipe 3DEMIX'),
            criar('span', '', formatarDataCurta(obs.createdAt)),
          );
          itemObs.append(cabecaObs, criar('p', 'pedido-obs__texto', obs.text));
          listaObs.append(itemObs);
        });
        blocoObs.append(listaObs);
      }

      const rodape = criar('div', 'pedido-card__rodape');
      const entregaTxt = pedido.deliveryMode === 'entrega' ? 'Entrega' : 'Retirada em BH';
      const pagTxt = pedido.paymentMethod === 'pix' ? 'PIX' : 'Cartão';
      const resumo = criar('span', 'pedido-card__total numeros', `${formatarBrl(pedido.total)} • ${pagTxt} • ${entregaTxt}`);
      rodape.append(resumo);

      const pagStatus = pedido.paymentStatus || (pedido.status === 'enviado' ? 'pago' : 'aguardando_pagamento');
      if (pagStatus === 'pago') {
        rodape.append(criar('span', 'pedido-pag pedido-pag--pago', '✅ PIX confirmado'));
      } else if (pagStatus === 'expirado') {
        rodape.append(criar('span', 'pedido-pag pedido-pag--expirado', '⌛ PIX expirado'));
      } else {
        rodape.append(criar('span', 'pedido-pag pedido-pag--pendente', '⏳ Aguardando comprovante PIX'));
      }

      if (pedido.status === 'enviado') {
        if (pedido.reviewed) {
          rodape.append(criar('span', 'pedido-avaliado', `Avaliado ${textoEstrelas(pedido.reviewRating || 5)}`));
        } else {
          const btnAvaliar = criar('button', 'botao botao--acao pedido-btn-avaliar', '⭐ Avaliar pedido');
          btnAvaliar.type = 'button';
          btnAvaliar.addEventListener('click', () => abrirModalAvaliacao(pedido));
          rodape.append(btnAvaliar);
        }
      }

      let blocoPixPedido = null;
      const dadosLoja = typeof obterDados === 'function' ? obterDados() : {};
      const chavePixPedido = dadosLoja.pixKey || 'contato@3demix.com.br';
      if (pedido.paymentMethod === 'pix' && pagStatus === 'aguardando_pagamento' && chavePixPedido) {
        const codPedido = pedido.code || pedido.id.slice(-6).toUpperCase();
        const pixCopiaCola = gerarPixCopiaECola({
          chave: chavePixPedido,
          nome: dadosLoja.pixName,
          cidade: dadosLoja.pixCity,
          valor: Number(pedido.total) || 0,
          txid: `3DEMIX${codPedido}`,
        });
        if (pixCopiaCola) {
          blocoPixPedido = criar('div', 'pix-caixa pix-caixa--pedido pix-caixa--marca');
          const topoPix = criar('div', 'pix-caixa__topo');
          const logoPix = criar('img', 'pix-caixa__logo');
          logoPix.src = '/marca/logo-branco-ciano.webp';
          logoPix.alt = '3DEMIX';
          logoPix.width = 80;
          logoPix.height = 20;
          topoPix.append(logoPix, criar('span', 'pix-caixa__selo', 'PIX Oficial'));

          const moldura = criar('div', 'pix-qr-moldura');
          const qrImg = criar('img', 'pix-caixa__qr');
          qrImg.src = gerarPixQrUrl(pixCopiaCola);
          qrImg.alt = `QR Code PIX 3DEMIX do pedido #${codPedido}`;
          qrImg.width = 148;
          qrImg.height = 148;
          const centro = criar('span', 'pix-qr-centro');
          centro.setAttribute('aria-hidden', 'true');
          const icone = criar('img', '');
          icone.src = '/marca/icone-192.png';
          icone.alt = '';
          icone.width = 24;
          icone.height = 24;
          centro.append(icone);
          moldura.append(qrImg, centro);

          const codeEl = criar('code', 'pix-caixa__chave', pixCopiaCola);
          const btnCopiar = criar('button', 'botao botao--acao botao--largo', '📋 Copiar código PIX');
          btnCopiar.type = 'button';
          btnCopiar.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(pixCopiaCola);
              avisar('Código PIX Copia e Cola copiado!');
            } catch {
              avisar('Copie o código PIX exibido no pedido.');
            }
          });
          blocoPixPedido.append(
            topoPix,
            criar('span', 'pix-caixa__rotulo', 'Escaneie ou copie o código (valor já preenchido)'),
            moldura,
            codeEl,
            btnCopiar,
          );
        }
      }

      const elementosCard = [topo, trilha, statusDesc, itensLista];
      if (blocoPixPedido) elementosCard.push(blocoPixPedido);
      if (blocoObs) elementosCard.push(blocoObs);
      elementosCard.push(rodape);
      card.append(...elementosCard);
      elementos.push(card);
    });

    if (cancelados.length > 0) {
      const detalhes = criar('details', 'pedidos-cancelados');
      const resumoBtn = criar(
        'summary',
        'pedidos-cancelados__resumo',
        `Ver pedidos cancelados (${cancelados.length})`,
      );
      const corpoCancelados = criar('div', 'pedidos-cancelados__lista');
      cancelados.forEach((p) => corpoCancelados.append(criarCardPedidoCancelado(p)));
      detalhes.append(resumoBtn, corpoCancelados);
      elementos.push(detalhes);
    }

    lista.replaceChildren(...elementos);
  }

  function assinarMeusPedidos() {
    if (unsubPedidos) {
      unsubPedidos();
      unsubPedidos = null;
    }
    if (!db || !usuarioAtual) {
      pedidosCliente = [];
      desenharMeusPedidos();
      return;
    }
    const q = query(collection(db, 'store_orders'), where('customerUid', '==', usuarioAtual.uid));
    unsubPedidos = onSnapshot(q, (snap) => {
      const lista = [];
      snap.forEach((d) => lista.push({ id: d.id, ...d.data() }));
      lista.sort((a, b) => timestampParaMs(b.createdAt) - timestampParaMs(a.createdAt));
      pedidosCliente = lista;
      desenharMeusPedidos();
    }, (erro) => {
      console.warn('[Vitrine Cliente] Falha ao acompanhar pedidos:', erro);
    });
  }

  // ---------- Checkout Oficial ----------

  function perfilCompletoParaPedido() {
    if (!perfilAtual) return false;
    if (!String(perfilAtual.name || '').trim()) return false;
    if (limparWhatsapp(perfilAtual.whatsapp || '').length < 12) return false;
    if (perfilAtual.deliveryMode === 'entrega') {
      const a = perfilAtual.address || {};
      if (limparCep(a.cep).length !== 8 || !a.street || !a.number || !a.city) return false;
    }
    return true;
  }

  async function finalizarPedidoOficial() {
    const sacola = getSacola();
    if (!sacola || sacola.length === 0) return;

    const dados = getDados();
    if (!db || !auth) {
      avisar('Conexão com a loja indisponível. Envie pelo WhatsApp.');
      return;
    }
    if (!dados.storeUid) {
      avisar('A loja ainda está sincronizando o catálogo. Use o botão do WhatsApp ou tente em instantes.');
      return;
    }

    if (!usuarioAtual) {
      continuarCheckoutAposLogin = true;
      porId('janelaSacola')?.close();
      abrirConta('pedidos', 'Entre com sua conta Google ou e-mail para salvar o pedido e acompanhar a produção em tempo real.');
      return;
    }

    if (!perfilCompletoParaPedido()) {
      continuarCheckoutAposLogin = true;
      porId('janelaSacola')?.close();
      abrirConta('perfil', 'Complete seu WhatsApp e opção de entrega/retirada para finalizar o pedido.');
      return;
    }

    const btn = porId('finalizarPedidoOficial');
    if (btn) btn.disabled = true;

    try {
      const pagamento = 'pix';
      const totais = totaisDaSacola(sacola);
      const frete = typeof getFrete === 'function' ? getFrete() : null;
      const shippingPrice = frete && !frete.retirada ? (Number(frete.price) || 0) : 0;
      const subtotal = totais.pix;
      const totalFinal = Math.round((subtotal + shippingPrice) * 100) / 100;
      const code = gerarCodigoPedido();
      const orderId = `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const items = sacola.map((it) => ({
        prodId: it.idDoProduto || it.id || '',
        name: it.nome,
        colorName: it.nomeDaCor,
        colorHex: it.cor,
        qty: it.quantidade,
        unitPrice: it.precoPix,
        pixPrice: it.precoPix,
        cardPrice: it.precoCartao,
      }));

      const shippingInfo = frete && !frete.retirada
        ? {
            company: frete.company || '',
            name: frete.name || 'Entrega',
            price: shippingPrice,
            days: Number(frete.days) || 0,
            cep: frete.cep || (perfilAtual.address && perfilAtual.address.cep) || '',
            freteGratis: Boolean(frete.freteGratis),
          }
        : { retirada: true, price: 0 };

      const orderDoc = {
        code,
        storeUid: dados.storeUid,
        customerUid: usuarioAtual.uid,
        customerName: perfilAtual.name,
        customerEmail: usuarioAtual.email || '',
        customerWhatsapp: perfilAtual.whatsapp,
        deliveryMode: perfilAtual.deliveryMode || 'retirada',
        address: perfilAtual.deliveryMode === 'entrega' ? perfilAtual.address : null,
        paymentMethod: 'pix',
        paymentStatus: 'aguardando_pagamento',
        items,
        subtotal,
        shippingPrice,
        shipping: shippingInfo,
        totalPix: totais.pix + shippingPrice,
        totalCard: totais.cartao + shippingPrice,
        total: totalFinal,
        status: 'afazer',
        source: 'vitrine',
        reviewed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'store_orders', orderId), orderDoc);

      // Enfileira confirmação automática para o robô WhatsApp local (com link https://3demix.com.br para gerar card visual)
      const resumoItens = items.map((it) => `• ${it.qty}x ${it.name} (${it.colorName})`).join('\n');
      const freteLinha = !shippingInfo.retirada
        ? `📦 *Frete (${shippingInfo.company} ${shippingInfo.name}):* ${shippingPrice === 0 ? 'Grátis' : formatarBrl(shippingPrice)}${shippingInfo.days ? ` (${shippingInfo.days} dias úteis)` : ''}`
        : '';
      const entregaLinha = orderDoc.deliveryMode === 'entrega' && orderDoc.address
        ? `🚚 *Entrega:* ${orderDoc.address.street}, ${orderDoc.address.number}${orderDoc.address.complement ? ' - ' + orderDoc.address.complement : ''} — ${orderDoc.address.neighborhood}, ${orderDoc.address.city}/${orderDoc.address.state} (CEP ${orderDoc.address.cep})`
        : '📍 *Retirada:* Belo Horizonte (combinamos o melhor horário)';
      const chavePixCheckout = dados.pixKey || 'contato@3demix.com.br';
      const pixCopiaCola = pagamento === 'pix' && chavePixCheckout
        ? gerarPixCopiaECola({
          chave: chavePixCheckout,
          nome: dados.pixName,
          cidade: dados.pixCity,
          valor: totalFinal,
          txid: `3DEMIX${code}`,
        })
        : '';
      const pixLinha = pixCopiaCola
        ? `\n🔑 *PIX Copia e Cola (valor já preenchido):*\n${pixCopiaCola}`
        : (chavePixCheckout ? `\n🔑 *Chave PIX:* ${chavePixCheckout}` : '');

      const msgRobo = [
        `Olá, *${perfilAtual.name}*! 👋`,
        `Recebemos seu pedido *#${code}* na *3DEMIX Impressão 3D*!`,
        '',
        resumoItens,
        '',
        freteLinha,
        `💰 *Total:* ${formatarBrl(totalFinal)} (PIX)`,
        entregaLinha + pixLinha,
        '',
        '⚠️ *IMPORTANTE:* Sua peça só será produzida mediante o encaminhamento do *comprovante de pagamento PIX* por aqui. Assim que recebermos o comprovante, liberamos a produção e te avisamos a cada etapa!',
        '🔗 Acompanhe seu pedido em tempo real: https://3demix.com.br',
      ].filter((l) => l !== '').join('\n');

      const draftId = `wa_${orderId}_afazer`;
      setDoc(doc(db, 'whatsapp_queue', draftId), {
        status: 'pending',
        targetType: 'private',
        targetPhone: limparWhatsapp(perfilAtual.whatsapp),
        targetName: perfilAtual.name,
        title: `Pedido #${code} recebido — 3DEMIX`,
        message: msgRobo,
        storeUid: dados.storeUid,
        customerUid: usuarioAtual.uid,
        orderId,
        orderCode: code,
        stage: 'afazer',
        createdAt: serverTimestamp(),
      }).catch((err) => console.warn('[Vitrine Cliente] Fila WhatsApp ignorada:', err));

      ultimoPedidoFinalizado = {
        code,
        total: totalFinal,
        pagamento,
        pixKey: dados.pixKey || '',
        pixCode: pixCopiaCola || '',
        mensagemWhatsapp: `Olá! Segue o comprovante de pagamento PIX do meu pedido #${code} (${formatarBrl(totalFinal)}) na 3DEMIX:\n\n${mensagemPedido(sacola, pagamento, perfilAtual.name, frete)}`,
      };

      limparSacola();
      porId('janelaSacola')?.close();
      abrirModalSucessoCheckout(ultimoPedidoFinalizado);
    } catch (e) {
      console.error('[Vitrine Cliente] Erro ao gravar pedido:', e);
      avisar('Não foi possível registrar o pedido na nuvem. Você pode enviar pelo WhatsApp.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function abrirModalSucessoCheckout(info) {
    const dlg = porId('janelaPedidoSucesso');
    if (!dlg) return;
    if (porId('sucessoCodigo')) porId('sucessoCodigo').textContent = `#${info.code}`;
    if (porId('sucessoTotal')) {
      porId('sucessoTotal').textContent = `${formatarBrl(info.total)} (${info.pagamento === 'pix' ? 'Pix' : 'Cartão'})`;
    }
    const blocoPix = porId('sucessoBlocoPix');
    if (blocoPix) {
      const codigoPix = info.pixCode || info.pixKey || '';
      const mostrarPix = info.pagamento === 'pix' && Boolean(codigoPix);
      blocoPix.hidden = !mostrarPix;
      if (mostrarPix && porId('sucessoChavePix')) {
        porId('sucessoChavePix').textContent = codigoPix;
      }
      const qrEl = porId('sucessoQrPix');
      if (qrEl) {
        const qrUrl = mostrarPix && info.pixCode ? gerarPixQrUrl(info.pixCode) : '';
        qrEl.hidden = !qrUrl;
        if (qrUrl) qrEl.src = qrUrl;
        else qrEl.removeAttribute('src');
      }
    }
    const linkWa = porId('sucessoLinkWhatsapp');
    if (linkWa) {
      linkWa.href = linkWhatsapp(info.mensagemWhatsapp);
    }
    if (!dlg.open) dlg.showModal();
  }

  // ---------- Avaliações (pós-entrega + seção pública) ----------

  function atualizarEstrelasModal() {
    const container = porId('estrelasAvaliacao');
    if (!container) return;
    for (const btn of container.children) {
      const val = Number(btn.dataset.nota || 0);
      const ativa = val <= notaSelecionada;
      btn.setAttribute('aria-pressed', String(val === notaSelecionada));
      btn.classList.toggle('estrela--ativa', ativa);
    }
    const rotulo = porId('rotuloNotaAvaliacao');
    const legendas = ['', 'Precisa melhorar', 'Abaixo do esperado', 'Razoável', 'Muito bom!', 'Excelente!'];
    if (rotulo) rotulo.textContent = `${notaSelecionada}/5 — ${legendas[notaSelecionada] || ''}`;
  }

  function abrirModalAvaliacao(pedido) {
    pedidoParaAvaliar = pedido;
    notaSelecionada = 5;
    if (porId('avaliacaoPedidoCodigo')) {
      porId('avaliacaoPedidoCodigo').textContent = `Pedido #${pedido.code || pedido.id.slice(-6).toUpperCase()}`;
    }
    if (porId('avaliacaoComentario')) porId('avaliacaoComentario').value = '';
    if (porId('formAvaliacao')) porId('formAvaliacao').hidden = false;
    if (porId('resultadoAvaliacaoPositiva')) porId('resultadoAvaliacaoPositiva').hidden = true;
    if (porId('resultadoAvaliacaoSuporte')) porId('resultadoAvaliacaoSuporte').hidden = true;
    mostrarErro('avaliacaoErro', '');
    atualizarEstrelasModal();
    const dlg = porId('janelaAvaliacao');
    if (dlg && !dlg.open) dlg.showModal();
  }

  async function enviarAvaliacao(evento) {
    if (evento) evento.preventDefault();
    if (!db || !usuarioAtual || !pedidoParaAvaliar) return;
    mostrarErro('avaliacaoErro', '');

    const comment = String(porId('avaliacaoComentario')?.value || '').trim();
    const btn = porId('btnEnviarAvaliacao');
    if (btn) btn.disabled = true;

    try {
      const reviewId = `rev_${pedidoParaAvaliar.id}_${Date.now().toString(36)}`;
      const nomeExibicao = primeiroNome(perfilAtual?.name || usuarioAtual.displayName, usuarioAtual.email);
      await setDoc(doc(db, 'store_reviews', reviewId), {
        storeUid: pedidoParaAvaliar.storeUid || getDados().storeUid || '',
        orderId: pedidoParaAvaliar.id,
        orderCode: pedidoParaAvaliar.code || '',
        customerUid: usuarioAtual.uid,
        customerName: nomeExibicao,
        rating: notaSelecionada,
        comment,
        approved: false,
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'store_orders', pedidoParaAvaliar.id), {
        reviewed: true,
        reviewId,
        reviewRating: notaSelecionada,
        reviewedAt: serverTimestamp(),
      });

      porId('formAvaliacao').hidden = true;
      const dados = getDados();

      if (notaSelecionada >= 4) {
        if (comment && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(comment).catch(() => {});
        }
        const boxPos = porId('resultadoAvaliacaoPositiva');
        const btnGoogle = porId('btnAvaliarGoogle');
        const msgGoogle = porId('msgAvaliacaoGoogle');
        if (boxPos) boxPos.hidden = false;
        const urlGoogleModal = String(dados.googleReviewUrl || '').trim() || 'https://g.page/r/Ccx8fhjrCX_wEBM/review';
        if (btnGoogle) {
          if (urlGoogleModal) {
            btnGoogle.href = urlGoogleModal;
            btnGoogle.hidden = false;
            if (msgGoogle) {
              msgGoogle.textContent = comment
                ? 'Seu comentário já foi copiado! Clique abaixo para colar sua avaliação no Google e ajudar a 3DEMIX a crescer.'
                : 'Ficamos muito felizes! Se puder, deixe também sua avaliação no Google — ajuda demais a nossa oficina.';
            }
          } else {
            btnGoogle.hidden = true;
            if (msgGoogle) msgGoogle.textContent = 'Muito obrigado pela sua avaliação! Ela já foi enviada para nossa equipe.';
          }
        }
      } else {
        const boxSup = porId('resultadoAvaliacaoSuporte');
        const btnWa = porId('btnSuporteAvaliacaoWa');
        if (boxSup) boxSup.hidden = false;
        if (btnWa) {
          btnWa.href = linkWhatsapp(mensagemSuporteAvaliacao(pedidoParaAvaliar.code || pedidoParaAvaliar.id.slice(-6), notaSelecionada, comment));
        }
      }
      avisar('Avaliação registrada! Obrigado pelo feedback.');
    } catch (e) {
      console.error('[Vitrine Cliente] Erro ao enviar avaliação:', e);
      mostrarErro('avaliacaoErro', 'Não foi possível enviar sua avaliação agora. Tente novamente.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function renderizarConviteGoogle(grade, resumo) {
    const urlGoogle = String(dados.googleReviewUrl || '').trim() || 'https://g.page/r/Ccx8fhjrCX_wEBM/review';
    if (resumo) resumo.hidden = true;
    const convite = criar('div', 'avaliacao-convite');
    const estrelas = criar('span', 'avaliacao-card__estrelas', '★★★★★');
    const titulo = criar('p', 'avaliacao-convite__titulo', 'Já recebeu sua peça da 3DEMIX?');
    const texto = criar('p', 'avaliacao-convite__texto', 'Conte no Google como foi sua experiência — leva menos de 1 minuto e ajuda demais nossa oficina em Belo Horizonte.');
    const link = criar('a', 'botao botao--acao', '⭐ Deixar minha avaliação no Google');
    link.href = urlGoogle;
    link.target = '_blank';
    link.rel = 'noopener';
    convite.append(estrelas, titulo, texto, link);
    grade.replaceChildren(convite);
  }

  async function carregarAvaliacoesPublicas() {
    const secao = porId('avaliacoes');
    const grade = porId('gradeAvaliacoes');
    const resumo = porId('resumoAvaliacoes');
    if (!secao || !grade) return;
    if (!db) {
      renderizarConviteGoogle(grade, resumo);
      secao.hidden = false;
      return;
    }
    try {
      const q = query(collection(db, 'store_reviews'), where('approved', '==', true));
      const snap = await getDocs(q);
      const aprovadas = [];
      snap.forEach((d) => aprovadas.push({ id: d.id, ...d.data() }));
      aprovadas.sort((a, b) => timestampParaMs(b.createdAt) - timestampParaMs(a.createdAt));

      if (aprovadas.length === 0) {
        renderizarConviteGoogle(grade, resumo);
        secao.hidden = false;
        return;
      }

      const media = aprovadas.reduce((s, r) => s + (Number(r.rating) || 5), 0) / aprovadas.length;
      if (resumo) {
        resumo.textContent = `★ ${media.toFixed(1).replace('.', ',')} • ${aprovadas.length} ${aprovadas.length === 1 ? 'avaliação verificada' : 'avaliações verificadas'}`;
        resumo.hidden = false;
      }

      const cards = aprovadas.slice(0, 9).map((rev) => {
        const card = criar('article', 'avaliacao-card');
        const topo = criar('div', 'avaliacao-card__topo');
        topo.append(
          criar('span', 'avaliacao-card__estrelas', textoEstrelas(rev.rating)),
          criar('span', 'avaliacao-card__selo', 'Compra verificada'),
        );
        const texto = criar('p', 'avaliacao-card__texto', rev.comment || 'Peça excelente e entrega rápida!');
        const autor = criar('p', 'avaliacao-card__autor', `${rev.customerName || 'Cliente 3DEMIX'}`);
        card.append(topo, texto, autor);
        return card;
      });

      grade.replaceChildren(...cards);
      secao.hidden = false;
    } catch (e) {
      console.warn('[Vitrine Cliente] Avaliações públicas indisponíveis:', e);
      renderizarConviteGoogle(grade, resumo);
      secao.hidden = false;
    }
  }

  // ---------- Abertura de modais & Eventos ----------

  function abrirConta(abaInicial = 'pedidos', avisoTopo = '') {
    abaContaAtiva = abaInicial;
    const avisoEl = porId('contaAvisoTopo');
    if (avisoEl) {
      avisoEl.textContent = avisoTopo || '';
      avisoEl.hidden = !avisoTopo;
    }
    alternarVisaoConta();
    const dlg = porId('janelaConta');
    if (dlg && !dlg.open) dlg.showModal();
  }

  let loginGoogleEmAndamento = false;
  async function entrarComGoogle() {
    if (!auth || !googleProvider || loginGoogleEmAndamento) return;
    if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      window.location.replace(`https://${window.location.host}${window.location.pathname}${window.location.search}${window.location.hash}`);
      return;
    }
    loginGoogleEmAndamento = true;
    const btn = porId('btnEntrarGoogle');
    const textoOriginal = btn ? btn.textContent : 'Entrar com Google';
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Abrindo Google...';
    }
    mostrarErro('contaAuthErro', '');
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, googleProvider);
      avisar('Login realizado com sucesso!');
    } catch (e) {
      const code = e && e.code ? String(e.code) : '';
      if (code === 'auth/popup-blocked') {
        mostrarErro('contaAuthErro', 'Seu navegador bloqueou a janela do Google. Clique no ícone de pop-up bloqueado na barra de endereço para permitir ou entre com E-mail e Senha abaixo.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        mostrarErro('contaAuthErro', 'A janela do Google foi fechada antes de concluir. Clique novamente em "Entrar com Google".');
      } else if (code === 'auth/unauthorized-domain') {
        mostrarErro('contaAuthErro', 'Domínio ainda não autorizado no Firebase Auth. Acesse por https://3demix.com.br ou use E-mail e Senha abaixo.');
      } else {
        mostrarErro('contaAuthErro', 'Não foi possível entrar com o Google: ' + (e.message || code || 'erro desconhecido'));
      }
    } finally {
      loginGoogleEmAndamento = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = textoOriginal;
      }
    }
  }

  async function enviarAuthEmail(evento) {
    if (evento) evento.preventDefault();
    if (!auth) return;
    mostrarErro('contaAuthErro', '');

    const email = String(porId('authEmail')?.value || '').trim();
    const senha = String(porId('authSenha')?.value || '');
    const nome = String(porId('authNome')?.value || '').trim();

    if (!email || senha.length < 6) {
      mostrarErro('contaAuthErro', 'Informe um e-mail válido e senha com pelo menos 6 caracteres.');
      return;
    }

    const btn = porId('btnAuthEmailSubmit');
    if (btn) btn.disabled = true;
    try {
      if (modoAuth === 'cadastro') {
        const cred = await createUserWithEmailAndPassword(auth, email, senha);
        if (nome && cred.user) {
          await updateProfile(cred.user, { displayName: nome }).catch(() => {});
        }
        avisar('Conta criada com sucesso!');
      } else {
        await signInWithEmailAndPassword(auth, email, senha);
        avisar('Bem-vindo(a) de volta!');
      }
    } catch (e) {
      const mapa = {
        'auth/invalid-credential': 'E-mail ou senha incorretos.',
        'auth/email-already-in-use': 'Este e-mail já está cadastrado. Tente entrar.',
        'auth/weak-password': 'Use uma senha com pelo menos 6 caracteres.',
        'auth/invalid-email': 'Digite um e-mail válido.',
      };
      mostrarErro('contaAuthErro', mapa[e.code] || 'Não foi possível autenticar: ' + (e.message || e.code));
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function sairDaConta() {
    if (!auth) return;
    continuarCheckoutAposLogin = false;
    await signOut(auth);
    porId('janelaConta')?.close();
    avisar('Você saiu da sua conta.');
  }

  // Liga os eventos de UI
  porId('abrirConta')?.addEventListener('click', () => abrirConta('pedidos'));
  porId('btnEntrarGoogle')?.addEventListener('click', entrarComGoogle);
  porId('formAuthEmail')?.addEventListener('submit', enviarAuthEmail);
  porId('btnAlternarModoAuth')?.addEventListener('click', () => {
    modoAuth = modoAuth === 'login' ? 'cadastro' : 'login';
    atualizarModoAuth();
  });
  porId('btnSairConta')?.addEventListener('click', sairDaConta);
  porId('abaPedidos')?.addEventListener('click', () => selecionarAbaConta('pedidos'));
  porId('abaPerfil')?.addEventListener('click', () => selecionarAbaConta('perfil'));
  porId('secaoMeuPerfil')?.addEventListener('submit', salvarPerfil);
  porId('entregaRetirada')?.addEventListener('change', atualizarVisibilidadeEndereco);
  porId('entregaEndereco')?.addEventListener('change', atualizarVisibilidadeEndereco);
  porId('btnBuscarCep')?.addEventListener('click', buscarCepViaCep);
  porId('perfilCep')?.addEventListener('blur', () => {
    if (limparCep(porId('perfilCep')?.value || '').length === 8) buscarCepViaCep();
  });

  porId('finalizarPedidoOficial')?.addEventListener('click', finalizarPedidoOficial);

  porId('btnCopiarPixSucesso')?.addEventListener('click', async () => {
    const chave = ultimoPedidoFinalizado?.pixCode || ultimoPedidoFinalizado?.pixKey || '';
    if (!chave) return;
    try {
      await navigator.clipboard.writeText(chave);
      avisar('Código PIX Copia e Cola copiado!');
    } catch {
      avisar(`Código PIX: ${chave}`);
    }
  });
  porId('btnIrMeusPedidos')?.addEventListener('click', () => {
    porId('janelaPedidoSucesso')?.close();
    abrirConta('pedidos');
  });

  const estrelasContainer = porId('estrelasAvaliacao');
  if (estrelasContainer) {
    for (const btn of estrelasContainer.children) {
      btn.addEventListener('click', () => {
        notaSelecionada = Number(btn.dataset.nota || 5);
        atualizarEstrelasModal();
      });
    }
  }
  porId('formAvaliacao')?.addEventListener('submit', enviarAvaliacao);

  // Escuta estado de login do Firebase Auth
  if (auth) {
    getRedirectResult(auth).catch((e) => {
      if (e && e.code) console.warn('[Vitrine Cliente] Redirect auth:', e.code);
    });
    onAuthStateChanged(auth, async (user) => {
      usuarioAtual = user;
      atualizarBotaoTopo();
      if (user) {
        await carregarPerfil();
        assinarMeusPedidos();
        alternarVisaoConta();

        if (continuarCheckoutAposLogin) {
          if (perfilCompletoParaPedido()) {
            continuarCheckoutAposLogin = false;
            porId('janelaConta')?.close();
            await finalizarPedidoOficial();
          } else {
            abrirConta('perfil', 'Falta só preencher seu WhatsApp e opção de entrega para concluir o pedido!');
          }
        }
      } else {
        perfilAtual = null;
        if (unsubPedidos) {
          unsubPedidos();
          unsubPedidos = null;
        }
        pedidosCliente = [];
        desenharMeusPedidos();
        alternarVisaoConta();
      }
    });
  }

  return {
    abrirConta,
    finalizarPedidoOficial,
    carregarAvaliacoesPublicas,
  };
}
