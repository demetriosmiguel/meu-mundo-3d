// Regras da Vitrine 3DEMIX, sem DOM, sem Firebase e sem localStorage: o navegador e o
// `node --test` importam este mesmo arquivo. Quem toca a tela é o vitrine.js.
//
// Os campos em inglês (products, pixPrice, colors, filaments...) são o contrato com o Painel: o
// payload gravado em public_vitrine/{uid} (app.js, _buildVitrinePayload) e o estado guardado no
// localStorage. Não renomear aqui. O que é só da Vitrine (a sacola) está em português.

export const CATEGORIAS = [
  { id: 'ALL', rotulo: 'Todos' },
  { id: 'banheiro', rotulo: 'Banheiro' },
  { id: 'brinquedos', rotulo: 'Brinquedos' },
  { id: 'casa', rotulo: 'Casa e organização' },
  { id: 'cozinha', rotulo: 'Cozinha' },
  { id: 'decoracao', rotulo: 'Decoração e plantas' },
  { id: 'escritorio', rotulo: 'Escritório' },
  { id: 'ferramentas', rotulo: 'Ferramentas' },
  { id: 'games', rotulo: 'Games' },
  { id: 'musica', rotulo: 'Música e hobbies' },
];

const IDS_CATEGORIAS = new Set(CATEGORIAS.filter((categoria) => categoria.id !== 'ALL').map((categoria) => categoria.id));
const CATEGORIAS_ANTIGAS = { gamer: 'games', tech: 'escritorio', presentes: 'brinquedos' };

export function normalizarCategoriaId(id) {
  const raw = String(id || '');
  return CATEGORIAS_ANTIGAS[raw] || raw;
}

export function categoriaValida(id) {
  return IDS_CATEGORIAS.has(normalizarCategoriaId(id));
}

export function rotuloCategoria(id) {
  const normalizada = normalizarCategoriaId(id);
  const achada = CATEGORIAS.find((categoria) => categoria.id === normalizada);
  return achada ? achada.rotulo : 'Casa e organização';
}

// Usadas quando o payload chega sem nenhuma cor.
export const CORES_GENERICAS = [
  { name: 'Preto', type: 'PLA', color: '#1F2937' },
  { name: 'Branco', type: 'PLA', color: '#E5E7EB' },
  { name: 'Azul', type: 'PLA', color: '#1D4ED8' },
];

// Catálogo de reserva, quando nenhuma fonte de dados responde.
export const DADOS_FIXOS = {
  whatsapp: '',
  instagram: '@meumundo3d',
  colors: [
    { name: 'Preto Eclipse', type: 'PLA', color: '#1F2937' },
    { name: 'Branco Aurora', type: 'PLA', color: '#E5E7EB' },
    { name: 'Azul Horizonte', type: 'PLA', color: '#1D4ED8' },
  ],
  products: [
    { id: 'c1', name: 'Suporte de Toalha em Arco c/ Trava de Bolinha', type: 'PETG', color: '#0F172A', pixPrice: 24.9, cardPrice: 26.9 },
    { id: 'c5', name: 'Suporte Gamer de Mesa — 2 Controles + 1 Headset (Preto)', type: 'PLA', color: '#1F2937', pixPrice: 44.9, cardPrice: 47.9 },
    { id: 'c9', name: 'Suporte de Tomada Amazon Alexa Echo Dot 3 (Fio Oculto)', type: 'PLA', color: '#1F2937', pixPrice: 24.9, cardPrice: 26.9 },
    { id: 'c11', name: 'Kit 2 Chaveiros Dragões 3D Articulados (Preto e Branco AMS)', type: 'PLA', color: '#1F2937', pixPrice: 29.9, cardPrice: 31.9 },
  ],
};

export const MENSAGEM_DUVIDA = 'Olá! Vi a vitrine da 3DEMIX e gostaria de tirar uma dúvida.';
export const MENSAGEM_SOB_MEDIDA = 'Olá! Gostaria de fazer um orçamento de uma peça personalizada em impressão 3D.';

export function formatarBrl(valor) {
  return (valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Só dígitos, com o DDI 55 na frente. Número que já começa com 55 fica como está
// (inclusive um DDD 55 sem DDI): é a mesma regra do Painel, preservada.
export function limparWhatsapp(telefone) {
  const digitos = String(telefone || '').replace(/\D/g, '');
  if (!digitos) return '';
  return digitos.startsWith('55') ? digitos : '55' + digitos;
}

export function montarLinkWhatsapp(whatsapp, mensagem) {
  return `https://wa.me/${limparWhatsapp(whatsapp)}?text=${encodeURIComponent(mensagem)}`;
}

// A ordem importa: cada categoria verifica termos específicos da peça (não o modelo da impressora como "A1" ou "Bambu").
export function inferirCategoria(nome) {
  const minusculo = (nome || '').toLowerCase();
  if (/gamer|games?|controle|headset|\bfones?\b|xbox|ps5|ps4|playstation|nintendo|switch|joystick|steam deck/.test(minusculo)) return 'games';
  if (/banheiro|toalha|fio dental|escova de dente|sabonete|pasta (?:de )?dente|espremedor.*pasta|creme dental|papel higi[eê]nico|chuveiro|barbeador|barbear|prestobarba|gilete|gillette|desentupidor|ralos?|vaso sanit[aá]rio|secador|chapinha|maquiagem/.test(minusculo)) return 'banheiro';
  if (/cozinha|talher|garfo|faca|colher|prato|copo|x[ií]cara|caneca|caf[eé]|tempero|pote|geladeira|despensa|ovos?|claras?|separador de claras|airfryer|escorredor|funil|ralador|t[aá]bua|medidor|vedador/.test(minusculo)) return 'cozinha';
  if (/alexa|echo|celular|smartphone|tomada|r[eé]gua|notebook|tablet|filtro de linha|\bfios\b|\bcabos?\b|carregador|monitor|teclado|mouse|webcam|roteador|escrit[oó]rio|caneta|l[aá]pis|crach[aá]|cart[aã]o|post-it|pendrive|sd card|power ?bank/.test(minusculo)) return 'escritorio';
  if (/ferrament|furadeira|parafus|broca|esp[aá]tula|raspador|coletor de p[oó]|chave de fenda|chave allen|oficina|gabarito|nozzle|paqu[ií]metro|alicate|martelo|serra|morsa|suporte de bico/.test(minusculo)) return 'ferramentas';
  if (/decora[çc][aã]o|vaso|planta|suculenta|cactos?|flor|quadro|lumin[aá]ria|abajur|porta-retrato|estatueta|boho|escultura|cachep[oô]|cachepot|incens[aá]rio/.test(minusculo)) return 'decoracao';
  if (/brinquedo|chaveiro|drag[aã]o|drag[oõ]es|presente|miniatura|boneco|lembrancinha|topo de bolo|articulad|action figure|avi[aã]o|planador|lan[çc]ador|lancador|fidget|pi[aã]o|carrinho|dinossauro|quebra-cabe[çc]a|\bdado\b|\brpg\b/.test(minusculo)) return 'brinquedos';
  if (/m[uú]sica|viol[aã]o|guitarra|palheta|ukulele|microfone|capotraste|baqueta|hobby|hobbies|aeromodel|drones?|pesca|bicicleta|\bbike\b|camping/.test(minusculo)) return 'musica';
  return 'casa';
}

// Categoria escolhida à mão no Painel (produto.category) vence a automática pelo nome.
export function categoriaDoProduto(produto) {
  const manual = produto && produto.category;
  return categoriaValida(manual) ? normalizarCategoriaId(manual) : inferirCategoria(produto && produto.name);
}

// Lê o payload de um link antigo no formato #d=<base64url de JSON em UTF-8>.
export function decodificarPayloadDoHash(hash) {
  const achado = String(hash || '').match(/d=([^&]+)/);
  if (!achado) return null;
  try {
    const base64 = decodeURIComponent(achado[1]).replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (caractere) => caractere.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

// Monta a vitrine a partir do estado que o Painel guarda no localStorage (mesma origem).
// O cálculo de preço é uma cópia do Painel com diferenças conhecidas (margem, mão de obra e
// manutenção em 0 viram 35, 25 e 0,25). Preservado como está: não unificar sem pedido.
export function montarDoEstadoLocal(estado, imagensCustomizadas, imagensPadrao) {
  try {
    if (!estado || !estado.config || !Array.isArray(estado.filaments)) return null;
    const kwh = estado.config.kwhQty > 0 ? estado.config.kwhTotal / estado.config.kwhQty : 1.18;
    const depreciacao = estado.config.printerLife > 0 ? estado.config.printerVal / estado.config.printerLife : 1.09;
    const canalPix = (estado.config.channels || []).find((canal) => canal.id === 'pix') || { comm: 0, fixed: 0 };
    const canalCartao = (estado.config.channels || []).find((canal) => canal.id === 'card') || { comm: 4.99, fixed: 0 };

    function calcularPreco(produto, canal) {
      const filamentos = Array.isArray(produto.filaments) && produto.filaments.length > 0
        ? produto.filaments
        : [{ filId: produto.filId, weight: produto.weight }];
      const horas = (Number(produto.hours) || 0) + (Number(produto.mins) || 0) / 60;
      let custoFilamento = 0;
      let somaWatts = 0;
      let somaPeso = 0;
      for (const item of filamentos) {
        const listaFils = Array.isArray(estado.filaments) ? estado.filaments : [];
        const filamento = listaFils.find((candidato) => candidato.id === item.filId) || listaFils[0];
        const peso = Number(item.weight) || 0;
        custoFilamento += peso * ((filamento ? filamento.priceKg : 74.9) / 1000) * (1 + (estado.config.failRate || 0) / 100);
        somaWatts += (filamento ? filamento.watts : 100) * peso;
        somaPeso += peso;
      }
      const wattsMedio = somaPeso > 0 ? somaWatts / somaPeso : 100;
      const total = custoFilamento
        + horas * (wattsMedio / 1000) * kwh
        + horas * (depreciacao + (estado.config.maintPerHour || 0.25))
        + ((Number(produto.labor) || 0) / 60) * (estado.config.laborRate || 25)
        + (Number(produto.extras) || 0) + (Number(produto.pack) || 0);
      const denominador = 1 - (canal.comm / 100) - ((estado.config.taxRate || 0) / 100) - ((produto.margin || 35) / 100);
      return denominador > 0.02 ? (total + canal.fixed) / denominador : 0;
    }

    const catalogoVisivel = (estado.catalog || [])
      .filter((produto) => !produto.hiddenFromVitrine)
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    const resultado = {
      whatsapp: (estado.config && estado.config.whatsapp) || '',
      instagram: (estado.config && estado.config.instagram) || '@meumundo3d',
      colors: (estado.filaments || [])
        .filter((filamento) => (filamento.leftGrams || 0) >= 50)
        .map((filamento) => ({ name: filamento.name.replace(/\s*\([^)]*\)/g, '').trim(), type: filamento.type, color: filamento.color })),
      products: catalogoVisivel.map((produto) => {
        const listaFils = Array.isArray(estado.filaments) ? estado.filaments : [];
        const primeiroFilId = (Array.isArray(produto.filaments) && produto.filaments[0] && produto.filaments[0].filId) || produto.filId;
        const principal = listaFils.find((filamento) => filamento.id === primeiroFilId) || listaFils[0] || { type: 'PLA', color: '#1F2937' };
        const item = {
          id: produto.id,
          name: produto.name,
          type: principal.type,
          color: principal.color,
          pixPrice: Math.round(calcularPreco(produto, canalPix) * 100) / 100,
          cardPrice: Math.round(calcularPreco(produto, canalCartao) * 100) / 100,
          image: imagensCustomizadas[produto.id] || produto.image || (imagensPadrao && imagensPadrao[produto.id]) || '',
        };
        if (produto.featured) item.featured = true;
        if (Number(produto.comparePrice) > 0) item.comparePrice = Math.round(Number(produto.comparePrice) * 100) / 100;
        if (categoriaValida(produto.category)) item.category = produto.category;
        return item;
      }),
    };
    if (estado.config && estado.config.pixKey) resultado.pixKey = String(estado.config.pixKey);
    if (estado.config && estado.config.pixName) resultado.pixName = String(estado.config.pixName);
    if (estado.config && estado.config.pixCity) resultado.pixCity = String(estado.config.pixCity);
    if (estado.config && estado.config.googleReviewUrl) resultado.googleReviewUrl = String(estado.config.googleReviewUrl);
    return resultado;
  } catch {
    return null;
  }
}

// Só texto e número viram texto: um objeto com toString adulterado derrubaria a página.
const texto = (valor) => (typeof valor === 'string' ? valor : typeof valor === 'number' ? String(valor) : '');
const numero = (valor) => {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : 0;
};
const lista = (valor) => (Array.isArray(valor) ? valor.filter((item) => item && typeof item === 'object') : []);

// O payload vem de fora (Firestore, link, localStorage). Aqui ele ganha formato garantido:
// listas são listas, texto é texto e preço é número. A tela nunca recebe o dado cru.
export function normalizarPayload(bruto) {
  const entrada = bruto && typeof bruto === 'object' ? bruto : {};
  const normalizado = {
    whatsapp: texto(entrada.whatsapp),
    instagram: texto(entrada.instagram),
    colors: lista(entrada.colors).map((cor) => ({ name: texto(cor.name), type: texto(cor.type), color: texto(cor.color) })),
    products: lista(entrada.products).map((produto) => {
      const item = {
        id: texto(produto.id),
        name: texto(produto.name),
        type: texto(produto.type),
        color: texto(produto.color),
        pixPrice: numero(produto.pixPrice),
        cardPrice: numero(produto.cardPrice),
        image: texto(produto.image),
      };
      if (produto.featured) item.featured = true;
      const de = numero(produto.comparePrice);
      if (de > 0) item.comparePrice = de;
      const peso = numero(produto.weightGrams);
      if (peso > 0) item.weightGrams = Math.round(peso);
      if (categoriaValida(produto.category)) item.category = normalizarCategoriaId(produto.category);
      if (Array.isArray(produto.images)) {
        const imgs = produto.images.map((u) => texto(u).trim()).filter(Boolean).slice(0, 6);
        if (imgs.length > 0) item.images = imgs;
      }
      const videoUrl = texto(produto.video).trim();
      if (videoUrl) item.video = videoUrl;
      return item;
    }),
  };
  const storeUid = texto(entrada.storeUid).trim();
  if (storeUid) normalizado.storeUid = storeUid;
  const pixKey = texto(entrada.pixKey).trim();
  if (pixKey) normalizado.pixKey = pixKey;
  const pixName = texto(entrada.pixName).trim();
  if (pixName) normalizado.pixName = pixName;
  const pixCity = texto(entrada.pixCity).trim();
  if (pixCity) normalizado.pixCity = pixCity;
  const googleReviewUrl = texto(entrada.googleReviewUrl).trim();
  if (googleReviewUrl) normalizado.googleReviewUrl = googleReviewUrl;
  if (entrada.shipping && typeof entrada.shipping === 'object') {
    const s = entrada.shipping;
    normalizado.shipping = {
      originCep: limparCep(s.originCep || '31525020') || '31525020',
      packWeightGrams: Math.max(0, Math.round(numero(s.packWeightGrams) || 100)),
      boxHeight: Math.max(2, Math.round(numero(s.boxHeight) || 8)),
      boxWidth: Math.max(11, Math.round(numero(s.boxWidth) || 12)),
      boxLength: Math.max(16, Math.round(numero(s.boxLength) || 17)),
      freeShipMin: Math.max(0, Math.round(numero(s.freeShipMin) * 100) / 100),
    };
  }
  if (entrada.paymentMethods && typeof entrada.paymentMethods === 'object') {
    const pm = entrada.paymentMethods;
    normalizado.paymentMethods = {
      pix: pm.pix !== false,
      card: Boolean(pm.card),
      cash: Boolean(pm.cash),
    };
  }
  return normalizado;
}

export function meiosPagamentoAtivos(dados) {
  const pm = dados && typeof dados.paymentMethods === 'object' && dados.paymentMethods !== null
    ? dados.paymentMethods
    : null;
  return {
    pix: pm ? pm.pix !== false : true,
    card: pm ? Boolean(pm.card) : false,
    cash: pm ? Boolean(pm.cash) : false,
  };
}

// Ordem das fontes: a primeira que devolver algo vence.
// ?u=<uid> na nuvem, link #d=, vitrine "loja" na nuvem, estado local do Painel, catálogo fixo.
export async function carregarDados({ uid, lerNuvem, lerHash, lerLocal }) {
  const fontes = [
    ['uid', () => (uid ? lerNuvem(uid) : null)],
    ['hash', lerHash],
    ['loja', () => lerNuvem('loja')],
    ['local', lerLocal],
  ];
  for (const [origem, ler] of fontes) {
    const dados = await ler();
    if (dados) return { origem, dados: normalizarPayload(dados) };
  }
  return { origem: 'fixo', dados: normalizarPayload(DADOS_FIXOS) };
}

export function formatarNomeCorVitrine(nome) {
  const bruto = String(nome || '').replace(/\s*\([^)]*\)/g, '').trim();
  if (!bruto) return '';
  const pareceNfe = /\b(FILAMENTO|PESO|DI[ÂA]METRO|1[,.]75\s*MM|1\s*KG|500\s*G|PREMIUM|HIGH\s*SPEED)\b/i.test(bruto)
    || (bruto.length > 16 && bruto === bruto.toUpperCase());
  if (!pareceNfe) return bruto;

  let limpo = bruto
    .replace(/\bFILAMENTO\b/gi, '')
    .replace(/\b(HIGH\s*SPEED|PREMIUM|PRO|PLUS|BASIC|REFIL|REFILL|CARRETEL|ROLO)\b/gi, '')
    .replace(/\bPESO\b/gi, '')
    .replace(/\bDI[ÂA]METRO\b/gi, '')
    .replace(/\b\d+[,.]?\d*\s*(KG|G|MM)\b/gi, '')
    .replace(/\b(PLA\+?|PETG|ABS|ASA|TPU)\b/gi, '')
    .replace(/[-–—|/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!limpo) limpo = bruto;

  const minusculas = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'com']);
  return limpo
    .toLowerCase()
    .split(' ')
    .map((p, i) => (i > 0 && minusculas.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ');
}

export function coresDisponiveis(dados) {
  if (dados.colors.length === 0) return CORES_GENERICAS;
  const mudou = dados.colors.some((c) => formatarNomeCorVitrine(c.name) !== c.name);
  return mudou ? dados.colors.map((c) => ({ ...c, name: formatarNomeCorVitrine(c.name) || c.name })) : dados.colors;
}

// A cor escolhida pelo cliente, se ainda existir; senão a que tem o mesmo hex do produto;
// senão a primeira da lista.
export function corDoProduto(produto, cores, nomeEscolhido) {
  if (nomeEscolhido) {
    const escolhida = cores.find((cor) => cor.name === nomeEscolhido);
    if (escolhida) return escolhida;
  }
  const mesmoHex = cores.find((cor) => (cor.color || '').toLowerCase() === (produto.color || '').toLowerCase());
  return mesmoHex || cores[0];
}

export function filtrarProdutos(produtos, categoria, busca) {
  const termo = (busca || '').trim().toLowerCase();
  return produtos.filter((produto) => {
    if (categoria !== 'ALL' && categoriaDoProduto(produto) !== categoria) return false;
    if (termo && !(produto.name || '').toLowerCase().includes(termo)) return false;
    return true;
  });
}

export function percentualDescontoPix(pix, cartao) {
  return cartao > pix ? Math.round(((cartao - pix) / cartao) * 100) : 0;
}

// O selo "N% OFF no Pix" só aparece a partir de 3%. Devolve 0 quando não há selo.
const DESCONTO_MINIMO_DO_SELO = 3;
export function seloDeDesconto(pix, cartao) {
  const percentual = percentualDescontoPix(pix, cartao);
  return percentual >= DESCONTO_MINIMO_DO_SELO ? percentual : 0;
}

// Cada peça mostra só as 6 primeiras cores para escolher.
const CORES_POR_PECA = 6;
export function coresDaPeca(cores) {
  return cores.slice(0, CORES_POR_PECA);
}

// Uma linha por produto + cor. Os preços são copiados no momento em que a peça entra.
export function adicionarASacola(sacola, produto, cor) {
  const chave = `${produto.id}__${cor.name}`;
  const existente = sacola.find((item) => item.chave === chave);
  if (existente) {
    existente.quantidade += 1;
    return;
  }
  sacola.push({
    chave,
    idDoProduto: produto.id,
    nome: produto.name,
    nomeDaCor: cor.name,
    cor: cor.color,
    precoPix: produto.pixPrice,
    precoCartao: produto.cardPrice,
    quantidade: 1,
  });
}

export function alterarQuantidade(sacola, indice, delta) {
  if (!sacola[indice]) return;
  sacola[indice].quantidade += delta;
  if (sacola[indice].quantidade <= 0) sacola.splice(indice, 1);
}

export function totaisDaSacola(sacola) {
  return {
    quantidade: sacola.reduce((soma, item) => soma + item.quantidade, 0),
    pix: sacola.reduce((soma, item) => soma + item.precoPix * item.quantidade, 0),
    cartao: sacola.reduce((soma, item) => soma + item.precoCartao * item.quantidade, 0),
  };
}

export function textoQuantidade(quantidade) {
  return `${quantidade} ${quantidade === 1 ? 'item' : 'itens'} na sacola`;
}

// Texto do pedido enviado ao WhatsApp. As linhas vazias são filtradas de propósito (a mensagem
// sai sem linha em branco): é o formato que a loja já recebe hoje.
export function mensagemPedido(sacola, pagamento, cliente, frete) {
  const noPix = pagamento === 'pix';
  const preco = (item) => (noPix ? item.precoPix : item.precoCartao) * item.quantidade;
  const subtotal = sacola.reduce((soma, item) => soma + preco(item), 0);
  const valorFrete = frete && !frete.retirada ? (Number(frete.price) || 0) : 0;
  const total = subtotal + valorFrete;
  const nome = (cliente || '').trim();
  const linhaFrete = frete
    ? (frete.retirada
      ? '📍 *Entrega:* Retirada em BH (Grátis)'
      : `🚚 *Frete:* ${frete.company || ''} ${frete.name || 'Entrega'} — ${valorFrete === 0 ? 'Grátis' : formatarBrl(valorFrete)}${frete.days ? ` (${frete.days} dias úteis)` : ''}${frete.cep ? ` • CEP ${frete.cep}` : ''}`.replace(/\s+/g, ' ').trim())
    : '';
  return [
    '🛍️ *Novo Pedido — Vitrine 3DEMIX*',
    nome ? `👤 *Cliente:* ${nome}` : '',
    '',
    ...sacola.map((item, posicao) => `${posicao + 1}. *${item.quantidade}x ${item.nome}*\n   🎨 Cor: ${item.nomeDaCor} — ${formatarBrl(preco(item))}`),
    '',
    linhaFrete,
    `💳 *Forma de pagamento:* ${noPix ? 'Pix (com desconto)' : 'Cartão'}`,
    `💰 *Total estimado:* ${formatarBrl(total)}`,
    '',
    'Pode me confirmar o prazo e o envio/retirada? Obrigado(a)!',
  ].filter((linha) => linha !== '').join('\n');
}

export function mensagemPedirProduto(produto, cor) {
  return `Olá! Quero encomendar a peça *${produto.name}* na cor *${cor.name}* (${formatarBrl(produto.pixPrice)} no Pix). Qual o prazo?`;
}

export const ETAPAS_PEDIDO = [
  { id: 'afazer', rotulo: 'A Fazer', descricao: 'Pedido recebido na fila de produção' },
  { id: 'imprimindo', rotulo: 'Imprimindo', descricao: 'Sua peça está sendo impressa em 3D' },
  { id: 'embalando', rotulo: 'Embalando', descricao: 'Acabamento conferido e preparando embalagem' },
  { id: 'enviado', rotulo: 'Enviado', descricao: 'Pronto para retirada ou enviado para você' },
];

export function limparCep(cep) {
  return String(cep || '').replace(/\D/g, '').slice(0, 8);
}

export function calcularPacoteSacola(sacola, shippingConfig, produtos = []) {
  const cfg = shippingConfig && typeof shippingConfig === 'object' ? shippingConfig : {};
  const packWeightGrams = Number.isFinite(Number(cfg.packWeightGrams)) ? Math.max(0, Number(cfg.packWeightGrams)) : 100;
  let pesoPecasGramas = 0;
  let totalUnidades = 0;

  for (const item of (Array.isArray(sacola) ? sacola : [])) {
    const qty = Math.max(1, Number(item.quantidade) || 1);
    totalUnidades += qty;
    let pesoUnit = Number(item.pesoGramas) || 0;
    if (!pesoUnit && Array.isArray(produtos)) {
      const prod = produtos.find((p) => p && p.id === item.idDoProduto);
      pesoUnit = Number(prod && prod.weightGrams) || 0;
    }
    pesoPecasGramas += (pesoUnit > 0 ? pesoUnit : 80) * qty;
  }

  const totalGramas = pesoPecasGramas + packWeightGrams;
  const weightKg = Math.max(0.05, Math.round((totalGramas / 1000) * 1000) / 1000);
  const baseHeight = Math.max(2, Math.round(Number(cfg.boxHeight) || 8));
  const widthCm = Math.max(11, Math.round(Number(cfg.boxWidth) || 12));
  const lengthCm = Math.max(16, Math.round(Number(cfg.boxLength) || 17));
  // Se houver várias peças, cresce suavemente a altura da caixa sem exagerar
  const heightCm = Math.min(60, baseHeight + Math.max(0, totalUnidades - 1) * 2);

  return {
    originCep: limparCep(cfg.originCep || '31525020') || '31525020',
    weightKg,
    heightCm,
    widthCm,
    lengthCm,
    freeShipMin: Math.max(0, Number(cfg.freeShipMin) || 0),
  };
}

export function aplicarFreteGratis(opcoes, subtotal, freeShipMin) {
  const listaOpcoes = Array.isArray(opcoes) ? opcoes.map((o) => ({ ...o })) : [];
  if (listaOpcoes.length === 0) return listaOpcoes;
  const minimo = Number(freeShipMin) || 0;
  if (minimo > 0 && Number(subtotal) >= minimo) {
    listaOpcoes[0] = {
      ...listaOpcoes[0],
      originalPrice: listaOpcoes[0].price,
      price: 0,
      freteGratis: true,
    };
  }
  return listaOpcoes;
}

export function mensagemSuporteAvaliacao(codigoPedido, nota, comentario) {
  const resumo = (comentario || '').trim();
  return [
    `Olá! Acabei de receber meu pedido *#${codigoPedido}* da 3DEMIX e gostaria de conversar sobre minha experiência (${nota}/5 estrelas).`,
    resumo ? `Detalhes: ${resumo}` : '',
  ].filter(Boolean).join('\n');
}

function limparTextoPix(valor, maxLen, fallback) {
  const limpo = String(valor || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return limpo || fallback;
}

function tlvPix(id, valor) {
  const str = String(valor || '');
  return `${id}${String(str.length).padStart(2, '0')}${str}`;
}

function crc16Pix(payload) {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Gera código PIX Copia e Cola (BR Code / EMV Banco Central) já com valor e identificação do pedido.
export function gerarPixCopiaECola({ chave, nome, cidade, valor, txid } = {}) {
  const chaveLimpa = String(chave || '').trim();
  if (!chaveLimpa) return '';

  const nomeLimpo = limparTextoPix(nome, 25, '3DEMIX IMPRESSAO 3D').toUpperCase();
  const cidadeLimpa = limparTextoPix(cidade, 15, 'BELO HORIZONTE').toUpperCase();
  const txidLimpo = String(txid || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 25) || '***';
  const valorNum = Number(valor);
  const campoValor = Number.isFinite(valorNum) && valorNum > 0 ? tlvPix('54', valorNum.toFixed(2)) : '';

  const gui = tlvPix('00', 'br.gov.bcb.pix') + tlvPix('01', chaveLimpa);
  const semCrc = [
    tlvPix('00', '01'),
    tlvPix('26', gui),
    tlvPix('52', '0000'),
    tlvPix('53', '986'),
    campoValor,
    tlvPix('58', 'BR'),
    tlvPix('59', nomeLimpo),
    tlvPix('60', cidadeLimpa),
    tlvPix('62', tlvPix('05', txidLimpo)),
    '6304',
  ].join('');

  return semCrc + crc16Pix(semCrc);
}

export function gerarPixQrUrl(brcode) {
  const codigo = String(brcode || '').trim();
  if (!codigo) return '';
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=2&ecc=H&color=050B3A&bgcolor=FFFFFF&data=${encodeURIComponent(codigo)}`;
}

