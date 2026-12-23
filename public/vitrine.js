// Tela da Vitrine 3DEMIX: carrega os dados, desenha e responde aos cliques.
// As regras (preço, sacola, mensagens) moram em vitrine-core.js.
//
// Segurança: o payload vem de fora (Firestore, link #d=, localStorage). Nada dele entra na
// página como HTML: todo texto vai por textContent e todo atributo por propriedade do elemento.
// Não use innerHTML nem onclick montado em texto neste arquivo.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getFirestore, doc, getDoc, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from '/firebase-config.js';
import {
  CATEGORIAS,
  MENSAGEM_DUVIDA,
  MENSAGEM_SOB_MEDIDA,
  adicionarASacola,
  alterarQuantidade,
  aplicarFreteGratis,
  calcularPacoteSacola,
  carregarDados,
  corDoProduto,
  coresDaPeca,
  coresDisponiveis,
  decodificarPayloadDoHash,
  filtrarProdutos,
  formatarBrl,
  limparCep,
  meiosPagamentoAtivos,
  mensagemPedido,
  mensagemPedirProduto,
  montarDoEstadoLocal,
  montarLinkWhatsapp,
  normalizarPayload,
  seloDeDesconto,
  textoQuantidade,
  totaisDaSacola,
} from '/vitrine-core.js?v=2331';
import { FORMAS, iniciarMesa } from '/vitrine-mesa.js';
import { iniciarAreaCliente } from '/vitrine-cliente.js?v=2331';

const FRETE_API_URL = 'https://southamerica-east1-meu-mundo-3d-cef5a.cloudfunctions.net/calcularFreteMelhorEnvio';
const TEMPO_DO_AVISO_MS = 2400;
const CORES_NA_MESA = 8;
const PAUSA_ENTRE_PECAS_MS = 2600; // tempo da peça pronta na mesa antes da próxima

let dados = normalizarPayload(null);
let categoriaAtiva = 'ALL';
let pagamento = 'pix';
let pecaAberta = null; // produto mostrado na janela de detalhe
const coresEscolhidas = new Map(); // id do produto -> nome da cor
const sacola = [];
let modoFrete = 'retirada'; // 'retirada' | 'entrega'
let opcoesFrete = [];
let freteSelecionado = { retirada: true, price: 0 };

const porId = (id) => document.getElementById(id);

function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function icone(idDoModelo) {
  return porId(idDoModelo).content.cloneNode(true);
}

// backgroundColor só aceita cor: valor inválido é ignorado pelo navegador.
function amostra(cor) {
  const bolinha = criar('span', 'amostra');
  bolinha.style.backgroundColor = cor;
  return bolinha;
}

function linkWhatsapp(mensagem) {
  return montarLinkWhatsapp(dados.whatsapp, mensagem);
}

let temporizadorDoAviso;
function avisar(mensagem) {
  const aviso = porId('aviso');
  // Janela aberta fica acima de tudo na página: o aviso entra nela para continuar visível.
  (document.querySelector('dialog[open]') || document.body).append(aviso);
  aviso.textContent = mensagem;
  aviso.hidden = false;
  clearTimeout(temporizadorDoAviso);
  temporizadorDoAviso = setTimeout(() => { aviso.hidden = true; }, TEMPO_DO_AVISO_MS);
}

function imagemDoProduto(produto) {
  const padrao = window.DEFAULT_IMAGES;
  return produto.image || (padrao && Object.hasOwn(padrao, produto.id) ? padrao[produto.id] : '') || '';
}

function corAtualDe(produto) {
  return corDoProduto(produto, coresDisponiveis(dados), coresEscolhidas.get(produto.id));
}

// ---------- Partes da peça, usadas no cartão do catálogo e na janela de detalhe ----------

function fotoDaPeca(produto) {
  const origem = imagemDoProduto(produto);
  if (!origem) return criar('div', 'peca__sem-foto', 'Foto em breve');
  const imagem = criar('img');
  imagem.src = origem;
  imagem.alt = produto.name;
  imagem.loading = 'lazy';
  return imagem;
}

function seloDaPeca(produto) {
  const de = Number(produto.comparePrice) || 0;
  const ofertaPct = de > produto.pixPrice && produto.pixPrice > 0 ? Math.round(((de - produto.pixPrice) / de) * 100) : 0;
  const descontoPix = seloDeDesconto(produto.pixPrice, produto.cardPrice);

  if (produto.featured && ofertaPct >= 5) {
    return criar('span', 'selo selo--destaque', `★ Mais vendido • -${ofertaPct}%`);
  }
  if (produto.featured) {
    return criar('span', 'selo selo--destaque', '★ Mais vendido');
  }
  if (ofertaPct >= 5) {
    return criar('span', 'selo selo--oferta', `Oferta -${ofertaPct}%`);
  }
  return descontoPix > 0 ? criar('span', 'selo', `${descontoPix}% OFF no Pix`) : '';
}

// `opcoes` são as cores oferecidas; `prefixoDeFoco` identifica cada bolinha para devolver o foco
// depois que a tela é redesenhada.
function seletorDeCor(produto, opcoes, prefixoDeFoco) {
  const cor = corAtualDe(produto);
  const bloco = criar('div', 'peca__cor');
  const rotulo = criar('span', '', 'Cor: ');
  rotulo.append(criar('strong', '', cor.name));
  const amostras = criar('div', 'amostras');
  opcoes.forEach((opcao, indiceCor) => {
    const botao = criar('button', 'amostra-botao');
    botao.type = 'button';
    botao.title = opcao.name;
    botao.setAttribute('aria-label', `Cor ${opcao.name}`);
    botao.setAttribute('aria-pressed', String(opcao.name === cor.name));
    botao.dataset.foco = `${prefixoDeFoco}-${indiceCor}`;
    botao.append(amostra(opcao.color));
    botao.addEventListener('click', () => {
      coresEscolhidas.set(produto.id, opcao.name);
      desenhar();
      document.querySelector(`[data-foco="${prefixoDeFoco}-${indiceCor}"]`)?.focus();
    });
    amostras.append(botao);
  });
  bloco.append(rotulo, amostras);
  return bloco;
}

function precosDaPeca(produto) {
  const precos = criar('div', 'peca__precos numeros');
  const pix = criar('div', 'preco--pix');
  const de = Number(produto.comparePrice) || 0;
  if (de > produto.pixPrice && produto.pixPrice > 0) {
    pix.append(criar('span', 'preco__de', `De ${formatarBrl(de)}`));
  }
  pix.append(criar('span', 'preco__rotulo', 'No PIX'), criar('span', 'preco__valor', formatarBrl(produto.pixPrice)));
  precos.append(pix);
  if (meiosPagamentoAtivos(dados).card) {
    const cartao = criar('div', 'preco--cartao');
    cartao.append(criar('span', 'preco__rotulo', 'No cartão'), criar('span', 'preco__valor', formatarBrl(produto.cardPrice)));
    precos.append(cartao);
  }
  return precos;
}

function acoesDaPeca(produto, rotuloDoPedir) {
  const acoes = criar('div', 'peca__acoes');
  const adicionar = criar('button', 'botao botao--acao', 'Adicionar à sacola');
  adicionar.type = 'button';
  adicionar.addEventListener('click', () => {
    const cor = corAtualDe(produto);
    adicionarASacola(sacola, produto, cor);
    atualizarResumoDaSacola();
    avisar(`"${produto.name}" (${cor.name}) adicionado à sacola!`);
  });
  const pedir = criar('a', 'botao botao--contorno');
  pedir.href = linkWhatsapp(mensagemPedirProduto(produto, corAtualDe(produto)));
  pedir.target = '_blank';
  pedir.rel = 'noopener';
  pedir.title = 'Pedir direto no WhatsApp';
  pedir.append(icone('iconeWhatsapp'), criar('span', '', rotuloDoPedir));
  acoes.append(adicionar, pedir);
  return acoes;
}

// ---------- Mesa de impressão do palco ----------

let mesa = null;
let filamentoDaMesa = ''; // nome da cor escolhida na mesa; vazio até a primeira escolha
let formaNaMesa = 0; // índice em FORMAS
// As peças se revezam sozinhas; quem pede menos movimento escolhe a peça pelos botões.
let trocaAutomatica = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let esperaDaTroca = 0;

// Marca o botão escolhido sem refazer o grupo, para o foco do teclado ficar onde está.
function marcarEscolhido(grupo, escolhido) {
  for (const botao of grupo.children) botao.setAttribute('aria-pressed', String(botao === escolhido));
}

function escolherForma(indice) {
  formaNaMesa = indice;
  const formas = porId('mesaFormas');
  marcarEscolhido(formas, formas.children[indice]);
  mesa.definirForma(FORMAS[indice].id);
}

function agendarProximaPeca() {
  clearTimeout(esperaDaTroca);
  if (!trocaAutomatica) return;
  esperaDaTroca = setTimeout(() => {
    // Aba em segundo plano, janela aberta ou ponteiro sobre a mesa: a peça fica onde está.
    // No toque o :hover fica preso depois do toque, então só vale para quem tem mouse.
    const comPonteiro = window.matchMedia('(hover: hover)').matches && porId('mesa').matches(':hover');
    const ocupada = document.hidden || document.querySelector('dialog[open]') || comPonteiro || mesa.estaGirando();
    if (ocupada) agendarProximaPeca();
    else escolherForma((formaNaMesa + 1) % FORMAS.length);
  }, PAUSA_ENTRE_PECAS_MS);
}

function definirTrocaAutomatica(ligada) {
  trocaAutomatica = ligada;
  porId('mesaPausa').textContent = ligada ? 'Pausar troca' : 'Trocar sozinha';
  if (ligada) agendarProximaPeca();
  else clearTimeout(esperaDaTroca);
}

function ligarMesa() {
  mesa = iniciarMesa(porId('mesaTela'), (impressas, total) => {
    const emCor = filamentoDaMesa ? ` em ${filamentoDaMesa}` : '';
    porId('mesaLeitura').textContent = impressas < total
      ? `Imprimindo${emCor}: camada ${impressas} de ${total}`
      : `Pronta${emCor}: ${total} camadas`;
    // Reimprimindo (cor nova, peça nova): a troca que estava marcada não vale mais.
    if (impressas === total) agendarProximaPeca();
    else clearTimeout(esperaDaTroca);
  }, agendarProximaPeca); // peça que não carregou não segura a fila: passa para a próxima
  if (!mesa) {
    porId('mesa').hidden = true;
    return;
  }
  const formas = porId('mesaFormas');
  formas.replaceChildren(...FORMAS.map((forma, indice) => {
    const botao = criar('button', 'mesa__forma', forma.rotulo);
    botao.type = 'button';
    botao.setAttribute('aria-pressed', String(indice === 0));
    botao.addEventListener('click', () => {
      // Quem escolhe uma peça quer olhar para ela: a troca sozinha para até ser religada.
      definirTrocaAutomatica(false);
      escolherForma(indice);
    });
    return botao;
  }));
  const pausa = porId('mesaPausa');
  pausa.hidden = !trocaAutomatica; // com movimento reduzido não há troca para pausar
  pausa.addEventListener('click', () => definirTrocaAutomatica(!trocaAutomatica));
}

// As cores de teste são as do estoque real da loja.
function desenharCoresDaMesa(cores) {
  if (!mesa) return;
  const grupo = porId('mesaCores');
  grupo.replaceChildren(...cores.slice(0, CORES_NA_MESA).map((cor) => {
    const botao = criar('button', 'amostra-botao');
    botao.type = 'button';
    botao.title = cor.name;
    botao.setAttribute('aria-label', `Imprimir em ${cor.name}`);
    botao.setAttribute('aria-pressed', 'false');
    botao.append(amostra(cor.color));
    botao.addEventListener('click', () => {
      marcarEscolhido(grupo, botao);
      filamentoDaMesa = cor.name;
      mesa.definirCor(cor.color);
    });
    return botao;
  }));
}

// ---------- Catálogo ----------

function desenharCores(cores) {
  porId('contagemCores').textContent = `${cores.length} ${cores.length === 1 ? 'cor disponível' : 'cores disponíveis'}`;
  porId('listaCores').replaceChildren(...cores.map((cor) => {
    const item = criar('li');
    item.append(amostra(cor.color), criar('span', '', cor.name));
    return item;
  }));
}

function desenharCategorias() {
  porId('categorias').replaceChildren(...CATEGORIAS.map((categoria, indice) => {
    const botao = criar('button', 'categoria', categoria.rotulo);
    botao.type = 'button';
    botao.setAttribute('aria-pressed', String(categoria.id === categoriaAtiva));
    botao.addEventListener('click', () => {
      categoriaAtiva = categoria.id;
      desenhar();
      // Os botões são refeitos: devolve o foco ao mesmo para quem navega por teclado.
      porId('categorias').children[indice]?.focus();
    });
    return botao;
  }));
}

function midiasDaPeca(produto) {
  const itens = [];
  const fotos = Array.isArray(produto.images) && produto.images.length > 0
    ? produto.images.filter(Boolean)
    : (produto.image ? [produto.image] : []);
  fotos.forEach((src) => itens.push({ tipo: 'foto', src }));
  if (produto.video) itens.push({ tipo: 'video', src: produto.video, poster: fotos[0] || '' });
  return itens;
}

function seloMidiaDaPeca(produto) {
  const fotos = Array.isArray(produto.images) && produto.images.length > 0
    ? produto.images.filter(Boolean)
    : (produto.image ? [produto.image] : []);
  const temVideo = Boolean(produto.video);
  if (fotos.length <= 1 && !temVideo) return null;
  const partes = [];
  if (fotos.length > 1) partes.push(`📷 ${fotos.length}`);
  if (temVideo) partes.push('🎬 Vídeo');
  return criar('span', 'peca__midia-badge', partes.join(' · '));
}

function desenharPeca(produto, cores, indice) {
  const cartao = criar('article', 'peca');

  const foto = criar('div', 'peca__foto');
  const abrir = criar('button', 'peca__ampliar');
  abrir.type = 'button';
  abrir.setAttribute('aria-label', `Ver detalhes de ${produto.name}`);
  abrir.dataset.peca = produto.id;
  abrir.append(fotoDaPeca(produto));
  abrir.addEventListener('click', () => abrirPeca(produto));
  foto.append(abrir, seloDaPeca(produto));
  const midiaBadge = seloMidiaDaPeca(produto);
  if (midiaBadge) foto.append(midiaBadge);

  const corpo = criar('div', 'peca__corpo');
  const nome = criar('h3', 'peca__nome');
  const linkDoNome = criar('button', 'peca__link', produto.name);
  linkDoNome.type = 'button';
  linkDoNome.addEventListener('click', () => abrirPeca(produto));
  nome.append(linkDoNome);

  corpo.append(nome, seletorDeCor(produto, coresDaPeca(cores), `peca${indice}`), precosDaPeca(produto), acoesDaPeca(produto, 'Pedir'));
  cartao.append(foto, corpo);
  return cartao;
}

function criarSetaSvg(direcao) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', direcao === 'ant' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6');
  svg.append(path);
  return svg;
}

let tecladoDetalheListener = null;

function desenharDetalhe() {
  if (tecladoDetalheListener) {
    window.removeEventListener('keydown', tecladoDetalheListener);
    tecladoDetalheListener = null;
  }
  if (!pecaAberta) return;
  const produto = pecaAberta;
  const midias = midiasDaPeca(produto);
  let indiceAtivo = 0;

  const fotoCol = criar('div', 'detalhe__galeria');
  const palco = criar('div', 'detalhe__foto');
  const slotMidia = criar('div', 'detalhe__midia-slot');
  const contador = midias.length > 1 ? criar('span', 'detalhe__contador numeros') : null;
  const thumbs = criar('div', 'detalhe__thumbs');

  const atualizarThumbs = () => {
    for (let i = 0; i < thumbs.children.length; i++) {
      thumbs.children[i].setAttribute('aria-pressed', String(i === indiceAtivo));
    }
    if (contador) contador.textContent = `${indiceAtivo + 1} / ${midias.length}`;
  };

  const renderSlot = () => {
    slotMidia.replaceChildren();
    if (midias.length === 0) {
      slotMidia.append(fotoDaPeca(produto), seloDaPeca(produto));
      return;
    }
    const atual = midias[indiceAtivo] || midias[0];
    if (atual.tipo === 'video') {
      const vid = document.createElement('video');
      vid.className = 'detalhe__video';
      vid.src = atual.src;
      if (atual.poster) vid.poster = atual.poster;
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      slotMidia.append(vid);
    } else {
      const img = document.createElement('img');
      img.src = atual.src;
      img.alt = produto.name;
      img.decoding = 'async';
      img.draggable = false;
      slotMidia.append(img, seloDaPeca(produto));
    }
    atualizarThumbs();
  };

  const irPara = (novoIndice) => {
    if (midias.length <= 1) return;
    indiceAtivo = (novoIndice + midias.length) % midias.length;
    renderSlot();
  };

  palco.append(slotMidia);

  if (midias.length > 1) {
    const prev = criar('button', 'detalhe__nav detalhe__nav--ant');
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Foto anterior');
    prev.append(criarSetaSvg('ant'));
    prev.addEventListener('mousedown', (e) => e.preventDefault());
    prev.addEventListener('click', (e) => {
      e.stopPropagation();
      irPara(indiceAtivo - 1);
    });

    const next = criar('button', 'detalhe__nav detalhe__nav--prox');
    next.type = 'button';
    next.setAttribute('aria-label', 'Próxima foto');
    next.append(criarSetaSvg('prox'));
    next.addEventListener('mousedown', (e) => e.preventDefault());
    next.addEventListener('click', (e) => {
      e.stopPropagation();
      irPara(indiceAtivo + 1);
    });

    palco.append(prev, next);
    if (contador) palco.append(contador);

    // Suporte a deslizar o dedo (swipe) no celular
    let toqueInicioX = 0;
    let toqueInicioY = 0;
    palco.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      toqueInicioX = e.touches[0].clientX;
      toqueInicioY = e.touches[0].clientY;
    }, { passive: true });
    palco.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - toqueInicioX;
      const dy = e.changedTouches[0].clientY - toqueInicioY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        irPara(dx < 0 ? indiceAtivo + 1 : indiceAtivo - 1);
      }
    }, { passive: true });

    // Setas do teclado (← / →) enquanto o modal da peça estiver aberto
    tecladoDetalheListener = (e) => {
      const dialog = porId('janelaPeca');
      if (!dialog || !dialog.open) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); irPara(indiceAtivo - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); irPara(indiceAtivo + 1); }
    };
    window.addEventListener('keydown', tecladoDetalheListener);

    midias.forEach((m, i) => {
      const btn = criar('button', m.tipo === 'video' ? 'detalhe__thumb detalhe__thumb--video' : 'detalhe__thumb');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(i === 0));
      btn.setAttribute('aria-label', m.tipo === 'video' ? 'Assistir vídeo da peça' : `Ver foto ${i + 1}`);
      if (m.tipo === 'video') {
        btn.textContent = '▶ Vídeo';
      } else {
        const ti = document.createElement('img');
        ti.src = m.src;
        ti.alt = '';
        ti.loading = 'lazy';
        ti.draggable = false;
        btn.append(ti);
      }
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => irPara(i));
      thumbs.append(btn);
    });
  }

  renderSlot();
  fotoCol.append(palco);
  if (midias.length > 1) fotoCol.append(thumbs);

  const texto = criar('div', 'detalhe__texto');
  const titulo = criar('h2', 'detalhe__nome', produto.name);
  titulo.id = 'detalheNome';
  texto.append(titulo);
  if (produto.type) texto.append(criar('p', 'detalhe__material', `Impressão 3D em ${produto.type}, feita sob encomenda`));
  texto.append(
    seletorDeCor(produto, coresDisponiveis(dados), 'detalhe'),
    precosDaPeca(produto),
    acoesDaPeca(produto, 'Pedir no WhatsApp'),
    criar('p', 'detalhe__nota', 'A maioria das peças fica pronta entre 1 e 2 dias úteis. Retirada ou envio combinados pelo WhatsApp.'),
  );
  porId('detalheConteudo').replaceChildren(fotoCol, texto);
}

function abrirPeca(produto) {
  pecaAberta = produto;
  desenharDetalhe();
  porId('janelaPeca').showModal();
}

const INSTAGRAM_PADRAO = '@3demix.bh';
const GOOGLE_REVIEW_PADRAO = 'https://g.page/r/Ccx8fhjrCX_wEBM/review';

function desenhar() {
  // Links fixos da página: data-whatsapp diz qual das duas mensagens o link envia.
  for (const link of document.querySelectorAll('[data-whatsapp]')) {
    link.href = linkWhatsapp(link.dataset.whatsapp === 'sob-medida' ? MENSAGEM_SOB_MEDIDA : MENSAGEM_DUVIDA);
  }

  // Instagram (@3demix.bh) e Avaliação no Google (sincronizados com o Painel)
  const igBruto = String(dados.instagram || '').trim();
  const igHandle = (!igBruto || igBruto === '@meumundo3d') ? INSTAGRAM_PADRAO : igBruto;
  const igSemArroba = igHandle.replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
  const linkIg = porId('linkInstagramRodape');
  if (linkIg && igSemArroba) {
    linkIg.href = `https://instagram.com/${igSemArroba}`;
    linkIg.textContent = `📸 Instagram @${igSemArroba}`;
  }
  const urlGoogle = String(dados.googleReviewUrl || '').trim() || GOOGLE_REVIEW_PADRAO;
  const btnGooglePub = porId('btnAvaliarGooglePublico');
  if (btnGooglePub) btnGooglePub.href = urlGoogle;
  const linkGoogleRod = porId('linkGoogleRodape');
  if (linkGoogleRod) linkGoogleRod.href = urlGoogle;

  const cores = coresDisponiveis(dados);
  desenharCores(cores);
  desenharCategorias();
  desenharDetalhe();

  const filtrados = filtrarProdutos(dados.products, categoriaAtiva, porId('busca').value);
  porId('contagemPecas').textContent = `${filtrados.length} ${filtrados.length === 1 ? 'peça' : 'peças'}`;
  if (filtrados.length === 0) {
    porId('grade').replaceChildren(criar('p', 'vazio', 'Nenhum produto encontrado para essa busca.'));
    return;
  }
  porId('grade').replaceChildren(...filtrados.map((produto, indice) => desenharPeca(produto, cores, indice)));
}

// ---------- Sacola ----------

function atualizarResumoDaSacola() {
  const totais = totaisDaSacola(sacola);
  porId('contadorSacola').textContent = totais.quantidade;
  const temItens = totais.quantidade > 0;
  porId('barraSacola').hidden = !temItens;
  document.body.classList.toggle('com-sacola', temItens);
  if (temItens) {
    porId('barraItens').textContent = textoQuantidade(totais.quantidade);
    // A barra mostra sempre o total no Pix, mesmo com cartão selecionado (regra atual).
    porId('barraTotal').textContent = `${formatarBrl(totais.pix)} no Pix`;
  }
}

function valorFreteAtual() {
  if (modoFrete !== 'entrega' || !freteSelecionado || freteSelecionado.retirada) return 0;
  return Number(freteSelecionado.price) || 0;
}

function definirModoFrete(modo) {
  modoFrete = modo === 'entrega' ? 'entrega' : 'retirada';
  porId('freteModoRetirada')?.setAttribute('aria-pressed', String(modoFrete === 'retirada'));
  porId('freteModoEntrega')?.setAttribute('aria-pressed', String(modoFrete === 'entrega'));
  const boxEntrega = porId('sacolaFreteEntrega');
  if (boxEntrega) boxEntrega.hidden = modoFrete !== 'entrega';

  if (modoFrete === 'retirada') {
    freteSelecionado = { retirada: true, price: 0 };
  } else if (opcoesFrete.length > 0) {
    freteSelecionado = opcoesFrete[0];
  } else {
    freteSelecionado = null;
  }
  desenharOpcoesFrete();
  desenharSacola();
}

function desenharOpcoesFrete() {
  const container = porId('sacolaFreteOpcoes');
  if (!container) return;
  if (modoFrete !== 'entrega' || opcoesFrete.length === 0) {
    container.replaceChildren();
    return;
  }

  container.replaceChildren(...opcoesFrete.map((opt) => {
    const selecionado = freteSelecionado && freteSelecionado.id === opt.id;
    const btn = criar('button', 'frete-opcao');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(Boolean(selecionado)));
    const esq = criar('div', 'frete-opcao__info');
    esq.append(
      criar('strong', 'frete-opcao__nome', `${opt.company} • ${opt.name}`),
      criar('span', 'frete-opcao__prazo', opt.days ? `Entrega em até ${opt.days} ${opt.days === 1 ? 'dia útil' : 'dias úteis'}` : 'Prazo informado no envio'),
    );
    const precoTxt = opt.freteGratis ? 'GRÁTIS 🎉' : formatarBrl(opt.price);
    const dir = criar('strong', 'frete-opcao__preco numeros', precoTxt);
    btn.append(esq, dir);
    btn.addEventListener('click', () => {
      freteSelecionado = opt;
      desenharOpcoesFrete();
      desenharSacola();
    });
    return btn;
  }));
}

async function calcularFreteNaSacola() {
  const cepInput = porId('sacolaCep');
  const statusEl = porId('sacolaFreteStatus');
  const btn = porId('btnCalcularFreteSacola');
  const cep = limparCep(cepInput?.value || '');
  if (cep.length !== 8) {
    if (statusEl) {
      statusEl.textContent = 'Digite um CEP válido com 8 dígitos.';
      statusEl.hidden = false;
    }
    return;
  }

  const totais = totaisDaSacola(sacola);
  const subtotal = pagamento === 'pix' ? totais.pix : totais.cartao;
  const pacote = calcularPacoteSacola(sacola, dados.shipping, dados.products);

  if (btn) btn.disabled = true;
  if (statusEl) {
    statusEl.textContent = `Calculando frete (${Math.round(pacote.weightKg * 1000)}g)...`;
    statusEl.hidden = false;
  }

  try {
    const resp = await fetch(FRETE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fromCep: pacote.originCep,
        toCep: cep,
        insuranceValue: subtotal,
        package: {
          weightKg: pacote.weightKg,
          heightCm: pacote.heightCm,
          widthCm: pacote.widthCm,
          lengthCm: pacote.lengthCm,
        },
      }),
    });
    const json = await resp.json().catch(() => null);
    if (!resp.ok || !json || !json.ok || !Array.isArray(json.options) || json.options.length === 0) {
      opcoesFrete = [];
      freteSelecionado = null;
      if (statusEl) {
        statusEl.textContent = (json && json.error) || 'Não encontramos opções de frete para este CEP. Combine o envio pelo WhatsApp.';
        statusEl.hidden = false;
      }
      desenharOpcoesFrete();
      desenharSacola();
      return;
    }

    const comCep = json.options.map((o) => ({ ...o, cep }));
    opcoesFrete = aplicarFreteGratis(comCep, subtotal, pacote.freeShipMin);
    freteSelecionado = opcoesFrete[0];
    if (statusEl) {
      const gratisInfo = opcoesFrete[0].freteGratis ? ' 🎉 Você ganhou Frete Grátis!' : '';
      statusEl.textContent = `Escolha a transportadora abaixo (${Math.round(pacote.weightKg * 1000)}g):${gratisInfo}`;
      statusEl.hidden = false;
    }
    desenharOpcoesFrete();
    desenharSacola();
  } catch {
    opcoesFrete = [];
    freteSelecionado = null;
    if (statusEl) {
      statusEl.textContent = 'Cotação online indisponível no momento — você pode finalizar e combinar o frete pelo WhatsApp.';
      statusEl.hidden = false;
    }
    desenharOpcoesFrete();
    desenharSacola();
  } finally {
    if (btn) btn.disabled = false;
  }
}

function desenharSacola() {
  const itens = porId('sacolaItens');
  const vazia = sacola.length === 0;
  porId('sacolaFecho').hidden = vazia;
  if (vazia) {
    const texto = criar('p', 'sacola__vazia', 'Sua sacola está vazia.');
    texto.append(criar('br'), 'Adicione peças do catálogo para montar seu pedido!');
    itens.replaceChildren(texto);
    return;
  }

  const pm = meiosPagamentoAtivos(dados);
  if (!pm.card && pagamento === 'card') pagamento = 'pix';
  const totais = totaisDaSacola(sacola);
  const frete = valorFreteAtual();
  porId('totalPix').textContent = formatarBrl(totais.pix + frete);
  porId('totalCartao').textContent = formatarBrl(totais.cartao + frete);
  porId('pagarPix').hidden = !pm.pix;
  porId('pagarCartao').hidden = !pm.card;
  porId('pagarPix').setAttribute('aria-pressed', String(pagamento === 'pix'));
  porId('pagarCartao').setAttribute('aria-pressed', String(pagamento === 'card'));

  itens.replaceChildren(...sacola.map((item, indice) => {
    const linha = criar('div', 'item');

    const descricao = criar('div');
    const cor = criar('div', 'item__cor');
    const rotulo = criar('span', '', 'Cor: ');
    rotulo.append(criar('strong', '', item.nomeDaCor));
    cor.append(amostra(item.cor), rotulo);
    const preco = (pagamento === 'pix' ? item.precoPix : item.precoCartao) * item.quantidade;
    descricao.append(criar('div', 'item__nome', item.nome), cor, criar('div', 'item__valor numeros', formatarBrl(preco)));

    const quantidade = criar('div', 'quantidade');
    const botaoDeQuantidade = (sinal, delta, descricaoDaAcao) => {
      const botao = criar('button', '', sinal);
      botao.type = 'button';
      botao.setAttribute('aria-label', `${descricaoDaAcao} ${item.nome}`);
      botao.dataset.foco = `quantidade-${indice}-${delta}`;
      botao.addEventListener('click', () => {
        alterarQuantidade(sacola, indice, delta);
        atualizarResumoDaSacola();
        desenharSacola();
        if (modoFrete === 'entrega' && opcoesFrete.length > 0 && sacola.length > 0) {
          calcularFreteNaSacola();
        }
        // A linha é refeita (ou some, se a quantidade zerou): devolve o foco para quem usa teclado.
        const destino = document.querySelector(`[data-foco="quantidade-${indice}-${delta}"]`)
          || porId('janelaSacola').querySelector('[data-fechar]');
        destino.focus();
      });
      return botao;
    };
    quantidade.append(
      botaoDeQuantidade('−', -1, 'Diminuir'),
      criar('span', 'numeros', item.quantidade),
      botaoDeQuantidade('+', 1, 'Aumentar'),
    );

    linha.append(descricao, quantidade);
    return linha;
  }));
}

function abrirSacola() {
  desenharSacola();
  if (!porId('janelaSacola').open) porId('janelaSacola').showModal();
}

function escolherPagamento(modo) {
  pagamento = modo;
  desenharSacola();
}

function enviarPedido() {
  if (sacola.length === 0) return;
  const mensagem = mensagemPedido(sacola, pagamento, porId('nomeCliente').value, freteSelecionado);
  window.open(linkWhatsapp(mensagem), '_blank', 'noopener');
}

function limparSacola() {
  sacola.length = 0;
  opcoesFrete = [];
  freteSelecionado = modoFrete === 'retirada' ? { retirada: true, price: 0 } : null;
  desenharOpcoesFrete();
  atualizarResumoDaSacola();
  desenharSacola();
}

// ---------- Fontes de dados ----------

let appFirebase = null;
let banco = null;

function garantirFirebase() {
  if (!firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey.includes('COLE_SUA')) return null;
  if (!appFirebase) {
    appFirebase = initializeApp(firebaseConfig);
    banco = getFirestore(appFirebase);
  }
  return { app: appFirebase, db: banco };
}

const STORE_OFICIAL_UID = 'HS5wHc6fjeNCHSsh4C3qcvN9NYH2';

async function lerNuvem(idDaVitrine) {
  const fb = garantirFirebase();
  if (!fb) return null;
  const docIdAlvo = idDaVitrine === 'loja' ? STORE_OFICIAL_UID : idDaVitrine;
  try {
    const registro = await getDoc(doc(fb.db, 'public_vitrine', docIdAlvo));
    if (registro.exists() && registro.data().payload) {
      const parsed = JSON.parse(registro.data().payload);
      if (!parsed.storeUid && registro.data().storeUid) parsed.storeUid = registro.data().storeUid;
      return parsed;
    }
  } catch (erro) {
    console.warn('[Vitrine] Falha ao ler a vitrine na nuvem; seguindo para a próxima fonte:', erro);
  }
  return null;
}

function lerLocal() {
  try {
    const estado = localStorage.getItem('meu_mundo_3d_state_v2');
    if (!estado) return null;
    const imagens = JSON.parse(localStorage.getItem('meu_mundo_3d_images_v2') || '{}');
    return montarDoEstadoLocal(JSON.parse(estado), imagens, window.DEFAULT_IMAGES);
  } catch {
    return null;
  }
}

async function iniciar() {
  porId('abrirSacola').addEventListener('click', abrirSacola);
  porId('barraResumo').addEventListener('click', abrirSacola);
  porId('barraFinalizar').addEventListener('click', abrirSacola);
  porId('busca').addEventListener('input', () => {
    desenhar();
    // A busca fica no topo: leva o catálogo para a tela enquanto a pessoa digita.
    const catalogo = porId('catalogo').getBoundingClientRect();
    if (catalogo.top > window.innerHeight * 0.6 || catalogo.bottom < 0) porId('catalogo').scrollIntoView();
  });
  porId('pagarPix').addEventListener('click', () => escolherPagamento('pix'));
  porId('pagarCartao').addEventListener('click', () => escolherPagamento('card'));
  porId('freteModoRetirada')?.addEventListener('click', () => definirModoFrete('retirada'));
  porId('freteModoEntrega')?.addEventListener('click', () => definirModoFrete('entrega'));
  porId('btnCalcularFreteSacola')?.addEventListener('click', calcularFreteNaSacola);
  porId('sacolaCep')?.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      calcularFreteNaSacola();
    }
  });
  porId('enviarPedido').addEventListener('click', enviarPedido);
  porId('janelaPeca').addEventListener('close', () => {
    const idDaPeca = pecaAberta?.id;
    pecaAberta = null;
    // Trocar a cor no detalhe refaz a grade e o botão que abriu a janela some: sem isto o foco
    // do teclado cairia no início da página.
    if (document.activeElement === document.body) {
      [...document.querySelectorAll('.peca__ampliar')].find((botao) => botao.dataset.peca === idDaPeca)?.focus();
    }
  });
  for (const janela of document.querySelectorAll('dialog')) {
    // Clique fora do conteúdo (no fundo escuro) fecha; Esc já fecha por ser <dialog>.
    janela.addEventListener('click', (evento) => {
      if (evento.target === janela || evento.target.closest('[data-fechar]')) janela.close();
    });
  }

  try {
    ligarMesa();
  } catch (erro) {
    // A mesa é decoração: se falhar, some e o catálogo carrega normalmente.
    console.error('[Vitrine] Falha ao ligar a mesa de impressão:', erro);
    porId('mesa').hidden = true;
  }

  console.info('[Vitrine] Carregando o catálogo');
  const uidParam = new URLSearchParams(window.location.search).get('u');
  const { origem, dados: carregados } = await carregarDados({
    uid: uidParam,
    lerNuvem,
    lerHash: () => decodificarPayloadDoHash(window.location.hash),
    lerLocal,
  });
  dados = carregados;
  console.info(`[Vitrine] Catálogo carregado da fonte "${origem}": ${dados.products.length} produto(s), ${dados.colors.length} cor(es)`);

  desenhar();
  desenharCoresDaMesa(coresDisponiveis(dados));
  atualizarResumoDaSacola();

  // Inicializa Área do Cliente + Sincronização em tempo real do catálogo (zero Ctrl+F5 em PC e celular)
  const fb = garantirFirebase();
  if (fb) {
    const idVitrineTempoReal = uidParam || STORE_OFICIAL_UID;
    let primeiroSnapshotVitrine = true;
    onSnapshot(doc(fb.db, 'public_vitrine', idVitrineTempoReal), (snap) => {
      if (!snap.exists() || !snap.data().payload) return;
      try {
        const parsed = JSON.parse(snap.data().payload);
        if (!parsed.storeUid && snap.data().storeUid) parsed.storeUid = snap.data().storeUid;
        const atualizado = normalizarPayload(parsed);
        dados = atualizado;
        if (!meiosPagamentoAtivos(dados).card && pagamento === 'card') {
          pagamento = 'pix';
        }
        desenhar();
        desenharCoresDaMesa(coresDisponiveis(dados));
        atualizarResumoDaSacola();
        if (porId('janelaSacola')?.open) desenharSacola();
        if (!primeiroSnapshotVitrine) {
          console.info(`[Vitrine] Catálogo atualizado automaticamente em tempo real (${dados.products.length} produto(s))`);
        }
        primeiroSnapshotVitrine = false;
      } catch (e) {
        console.warn('[Vitrine] Falha ao processar atualização em tempo real:', e);
      }
    }, (erro) => {
      console.warn('[Vitrine] Listener em tempo real indisponível:', erro?.message || erro);
    });

    const areaCliente = iniciarAreaCliente({
      app: fb.app,
      db: fb.db,
      getDados: () => dados,
      getSacola: () => sacola,
      getPagamento: () => pagamento,
      getFrete: () => freteSelecionado,
      limparSacola,
      avisar,
      linkWhatsapp,
    });
    areaCliente.carregarAvaliacoesPublicas();
  }
}

iniciar().catch((erro) => {
  console.error('[Vitrine] Falha ao montar o catálogo:', erro);
  porId('grade').replaceChildren(criar('p', 'vazio', 'Não foi possível carregar o catálogo. Recarregue a página ou fale com a gente pelo WhatsApp.'));
});
