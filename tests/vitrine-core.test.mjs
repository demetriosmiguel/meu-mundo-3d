// Rodar: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORES_GENERICAS,
  DADOS_FIXOS,
  ETAPAS_PEDIDO,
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
  gerarPixCopiaECola,
  gerarPixQrUrl,
  inferirCategoria,
  categoriaDoProduto,
  categoriaValida,
  rotuloCategoria,
  limparCep,
  limparWhatsapp,
  mensagemPedido,
  mensagemPedirProduto,
  mensagemSuporteAvaliacao,
  montarDoEstadoLocal,
  montarLinkWhatsapp,
  normalizarPayload,
  percentualDescontoPix,
  seloDeDesconto,
  textoQuantidade,
  totaisDaSacola,
} from '../public/vitrine-core.js';

const NBSP = ' ';

test('limparWhatsapp: só dígitos, com DDI 55', () => {
  assert.equal(limparWhatsapp(''), '');
  assert.equal(limparWhatsapp(undefined), '');
  assert.equal(limparWhatsapp('(31) 99999-8888'), '5531999998888');
  assert.equal(limparWhatsapp('+55 31 99999-8888'), '5531999998888');
  // DDD 55 sem DDI fica sem prefixo: regra atual, preservada.
  assert.equal(limparWhatsapp('(55) 99999-8888'), '55999998888');
});

test('montarLinkWhatsapp: com e sem número, texto codificado', () => {
  assert.equal(montarLinkWhatsapp('31 99999-8888', 'Olá *peça*\nfim'), 'https://wa.me/5531999998888?text=Ol%C3%A1%20*pe%C3%A7a*%0Afim');
  assert.equal(montarLinkWhatsapp('', 'oi'), 'https://wa.me/?text=oi');
});

test('formatarBrl: moeda em pt-BR com espaço não separável', () => {
  assert.equal(formatarBrl(24.9), `R$${NBSP}24,90`);
  assert.equal(formatarBrl(1234.5), `R$${NBSP}1.234,50`);
  for (const vazio of [undefined, 0, NaN, null]) assert.equal(formatarBrl(vazio), `R$${NBSP}0,00`);
});

test('inferirCategoria: termos, ordem e padrão (9 pastas)', () => {
  assert.equal(inferirCategoria('Suporte Gamer de Mesa'), 'games');
  assert.equal(inferirCategoria('Base para Controle'), 'games');
  assert.equal(inferirCategoria('Suporte de Tomada Alexa'), 'escritorio');
  assert.equal(inferirCategoria('Régua organizadora'), 'escritorio');
  assert.equal(inferirCategoria('Kit Chaveiros Dragões'), 'brinquedos');
  assert.equal(inferirCategoria('Dragão articulado'), 'brinquedos');
  assert.equal(inferirCategoria('Suporte de Toalha'), 'banheiro');
  assert.equal(inferirCategoria('Porta temperos cozinha'), 'cozinha');
  assert.equal(inferirCategoria('Vaso de planta'), 'decoracao');
  assert.equal(inferirCategoria('Palheta de violão'), 'musica');
  assert.equal(inferirCategoria(''), 'casa');
  assert.equal(inferirCategoria(undefined), 'casa');
  for (const nome of ['Base PS4', 'Fone', 'Headset', 'Xbox', 'PS5']) assert.equal(inferirCategoria(nome), 'games', nome);
  for (const nome of ['Suporte Echo', 'Apoio de tablet', 'Base de notebook', 'Dock de celular', 'Regua']) assert.equal(inferirCategoria(nome), 'escritorio', nome);
  for (const nome of ['Boneco', 'Miniatura', 'Presente', 'Chaveiro']) assert.equal(inferirCategoria(nome), 'brinquedos', nome);
  // games vem antes de escritorio
  assert.equal(inferirCategoria('Suporte de celular gamer'), 'games');
  // "fone" só vale como palavra inteira: "telefone" não é games.
  assert.equal(inferirCategoria('Suporte de telefone'), 'casa');
});

test('inferirCategoria: catálogo real da 3DEMIX vai para a categoria certa', () => {
  const esperado = {
    'Suporte para filtro de Linha': 'escritorio',
    'Organizador de Fios': 'escritorio',
    'Vaso boho para plantas 4 polegadas': 'decoracao',
    'Suporte de toalha com trava automática 3 Unidades  (fita adesiva)': 'banheiro',
    'Suporte de celular': 'escritorio',
    'Prendedor de lençol V2': 'casa',
    'Palito de fio dental reutilizável S607 001': 'banheiro',
    'Gancho V3 para tubo de 19 a 22 mm': 'casa',
    'Espátula raspadora Bambu V2 2 cores': 'ferramentas',
    'Coletor de pó para furadeira V3 escudo protetor': 'ferramentas',
    'Caixa de ferramentas Bambu A1 e A1 mini': 'ferramentas',
    'Separador de claras A1': 'cozinha',
    'Cesto organizador despensa geladeira A1': 'cozinha',
    'Caixa armazenamento ovos A1': 'cozinha',
    'Apoio colheres cozinha A1': 'cozinha',
    'Suporte vassouras mecanico 3 x 22mm A1': 'casa',
    'Suporte cortina japandi A1': 'casa',
    'Prendedor cortina gato A1': 'casa',
    'Prateleira com ganchos A1': 'casa',
    'Aviao planador com lancador': 'brinquedos',
    'Suporte aparelho barbear': 'banheiro',
    'Espremedor pasta dente A1': 'banheiro',
    'Desentupidor ralos cabelos': 'banheiro',
  };
  for (const [nome, categoria] of Object.entries(esperado)) assert.equal(inferirCategoria(nome), categoria, nome);
});

test('categoriaDoProduto: manual válida vence a automática (inclui legado)', () => {
  assert.equal(categoriaDoProduto({ name: 'Suporte Gamer', category: 'casa' }), 'casa');
  assert.equal(categoriaDoProduto({ name: 'Suporte Gamer', category: 'inventada' }), 'games');
  assert.equal(categoriaDoProduto({ name: 'Suporte Gamer' }), 'games');
  assert.equal(categoriaDoProduto({ name: 'X', category: 'gamer' }), 'games');
  assert.equal(categoriaValida('ferramentas'), true);
  assert.equal(categoriaValida('ALL'), false);
  assert.equal(rotuloCategoria('ferramentas'), 'Ferramentas');
  assert.equal(rotuloCategoria('decoracao'), 'Decoração e plantas');
  assert.deepEqual(filtrarProdutos([{ name: 'Suporte Gamer', category: 'brinquedos' }], 'brinquedos', '').length, 1);
  assert.equal(normalizarPayload({ products: [{ name: 'x', category: 'escritorio' }] }).products[0].category, 'escritorio');
  assert.equal(normalizarPayload({ products: [{ name: 'x', category: 'tech' }] }).products[0].category, 'escritorio');
  assert.equal(normalizarPayload({ products: [{ name: 'x', category: 'hack' }] }).products[0].category, undefined);
});

function paraHash(objeto) {
  const base64 = Buffer.from(JSON.stringify(objeto), 'utf8').toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_');
}

test('decodificarPayloadDoHash: ida e volta e entradas inválidas', () => {
  const dados = { whatsapp: '31999998888', products: [{ id: 'c1', name: 'Peça com acento é ção' }] };
  assert.deepEqual(decodificarPayloadDoHash('#d=' + paraHash(dados)), dados);
  assert.deepEqual(decodificarPayloadDoHash('#x=1&d=' + paraHash(dados)), dados);
  // base64url: '-' e '_' no lugar de '+' e '/'
  const comSimbolos = { name: '>>>???~~~' };
  assert.match(paraHash(comSimbolos), /[-_]/);
  assert.deepEqual(decodificarPayloadDoHash('#d=' + paraHash(comSimbolos)), comSimbolos);
  assert.equal(decodificarPayloadDoHash('#catalogo'), null);
  assert.equal(decodificarPayloadDoHash(''), null);
  assert.equal(decodificarPayloadDoHash('#d=%%%'), null);
  assert.equal(decodificarPayloadDoHash('#d=' + Buffer.from('não é json').toString('base64')), null);
});

function estadoBase() {
  return {
    config: {
      kwhTotal: 100, kwhQty: 100, // 1,00 por kWh
      printerVal: 2000, printerLife: 2000, // 1,00 por hora
      maintPerHour: 0.5,
      laborRate: 30,
      failRate: 10,
      taxRate: 5,
      whatsapp: '31999998888',
      instagram: '@3demix',
      channels: [{ id: 'pix', comm: 0, fixed: 0 }, { id: 'card', comm: 5, fixed: 1 }],
    },
    filaments: [
      { id: 'f1', name: 'PLA Preto Eclipse (3D Lab)', type: 'PLA', color: '#111111', priceKg: 100, watts: 200, leftGrams: 50 },
      { id: 'f2', name: 'PETG Azul', type: 'PETG', color: '#0000FF', priceKg: 200, watts: 100, leftGrams: 49 },
    ],
    catalog: [
      { id: 'p1', name: 'Peça A', filId: 'f1', weight: 100, hours: 2, mins: 0, labor: 30, extras: 1, pack: 2, margin: 45 },
    ],
  };
}

test('montarDoEstadoLocal: preço calculado à mão', () => {
  // filamento 100g * 0,10 * 1,10 = 11 | energia 2h * 0,2kW * 1 = 0,4 | máquina 2h * (1 + 0,5) = 3
  // mão de obra 0,5h * 30 = 15 | extras 1 + embalagem 2 => total 32,40
  // pix: 32,40 / (1 - 0 - 0,05 - 0,45) = 64,80 | cartão: (32,40 + 1) / (1 - 0,05 - 0,05 - 0,45) = 74,22
  const vitrine = montarDoEstadoLocal(estadoBase(), {}, {});
  assert.equal(vitrine.products[0].pixPrice, 64.8);
  assert.equal(vitrine.products[0].cardPrice, 74.22);
  assert.equal(vitrine.products[0].type, 'PLA');
  assert.equal(vitrine.products[0].color, '#111111');
  assert.equal(vitrine.whatsapp, '31999998888');
  assert.equal(vitrine.instagram, '@3demix');
});

test('montarDoEstadoLocal: cores só com 50g ou mais, nome sem o parêntese', () => {
  const vitrine = montarDoEstadoLocal(estadoBase(), {}, {});
  assert.deepEqual(vitrine.colors, [{ name: 'PLA Preto Eclipse', type: 'PLA', color: '#111111' }]);
});

test('montarDoEstadoLocal: zeros viram os padrões 35, 25 e 0,25; sem canais usa os fixos', () => {
  const st = estadoBase();
  st.config.maintPerHour = 0;
  st.config.laborRate = 0;
  st.config.taxRate = 0;
  st.config.channels = undefined;
  st.catalog[0].margin = 0;
  // 11 + 0,4 + 2h * (1 + 0,25) = 2,5 + 0,5h * 25 = 12,5 + 3 => 29,40
  // pix: 29,40 / (1 - 0,35) = 45,23 | cartão: 29,40 / (1 - 0,0499 - 0,35) = 48,99
  const vitrine = montarDoEstadoLocal(st, {}, {});
  assert.equal(vitrine.products[0].pixPrice, 45.23);
  assert.equal(vitrine.products[0].cardPrice, 48.99);
});

test('montarDoEstadoLocal: padrões quando falta configuração, filamento ou campo', () => {
  // Sem medidas de energia e de impressora: 1,18 por kWh e 1,09 por hora de máquina.
  // Filamento que não existe e lista vazia: 74,90 por kg e 100 W. Minutos contam como fração de hora.
  const vitrine = montarDoEstadoLocal({
    config: {},
    filaments: [],
    catalog: [{ id: 'p1', name: 'Peça', filId: 'nao-existe', weight: 100, hours: 1, mins: 30 }],
  }, {}, {});
  // filamento 100g * 0,0749 = 7,49 | energia 1,5h * 0,1kW * 1,18 = 0,177 | máquina 1,5h * (1,09 + 0,25) = 2,01
  // total 9,677 | pix: 9,677 / (1 - 0,35) = 14,89 | cartão: 9,677 / (1 - 0,0499 - 0,35) = 16,13
  assert.equal(vitrine.products[0].pixPrice, 14.89);
  assert.equal(vitrine.products[0].cardPrice, 16.13);
  assert.equal(vitrine.products[0].type, 'PLA');
  assert.equal(vitrine.products[0].color, '#1F2937');
  assert.equal(vitrine.instagram, '@meumundo3d');
  assert.equal(vitrine.whatsapp, '');
});

test('montarDoEstadoLocal: peso zero usa 100 W; produto sem filamento próprio herda tipo e cor do primeiro', () => {
  const st = estadoBase();
  st.catalog[0].filId = 'nao-existe';
  st.catalog[0].weight = 0;
  // filamento 0 | energia 2h * 0,1kW * 1 = 0,2 | máquina 3 | mão de obra 15 | extras 3 => 21,20 / 0,5 = 42,40
  const vitrine = montarDoEstadoLocal(st, {}, {});
  assert.equal(vitrine.products[0].pixPrice, 42.4);
  assert.equal(vitrine.products[0].type, 'PLA');
  assert.equal(vitrine.products[0].color, '#111111');
});

test('montarDoEstadoLocal: margem que zera o denominador dá preço 0', () => {
  const st = estadoBase();
  st.catalog[0].margin = 94; // 1 - 0,05 - 0,94 = 0,01, abaixo de 0,02
  assert.equal(montarDoEstadoLocal(st, {}, {}).products[0].pixPrice, 0);
});

test('montarDoEstadoLocal: vários filamentos com watts ponderado pelo peso', () => {
  const st = estadoBase();
  st.catalog[0].filaments = [{ filId: 'f1', weight: 100 }, { filId: 'f2', weight: 100 }];
  // filamento (10 + 20) * 1,10 = 33 | watts médio 150 => energia 2 * 0,15 = 0,3 | 3 + 15 + 3 => 54,30
  // pix: 54,30 / 0,5 = 108,60
  assert.equal(montarDoEstadoLocal(st, {}, {}).products[0].pixPrice, 108.6);
});

test('montarDoEstadoLocal: foto enviada vence a do produto, que vence a padrão', () => {
  const st = estadoBase();
  assert.equal(montarDoEstadoLocal(st, {}, { p1: 'padrao' }).products[0].image, 'padrao');
  st.catalog[0].image = 'do-produto';
  assert.equal(montarDoEstadoLocal(st, {}, { p1: 'padrao' }).products[0].image, 'do-produto');
  assert.equal(montarDoEstadoLocal(st, { p1: 'enviada' }, { p1: 'padrao' }).products[0].image, 'enviada');
  assert.equal(montarDoEstadoLocal(estadoBase(), {}, undefined).products[0].image, '');
});

test('montarDoEstadoLocal: estado incompleto devolve null', () => {
  assert.equal(montarDoEstadoLocal({}, {}, {}), null);
  assert.equal(montarDoEstadoLocal({ config: {}, catalog: [{ id: 'x' }] }, {}, {}), null);
});

test('normalizarPayload: formato garantido para qualquer entrada', () => {
  const vazio = { whatsapp: '', instagram: '', colors: [], products: [] };
  for (const ruim of [null, undefined, 'texto', 42, []]) assert.deepEqual(normalizarPayload(ruim), vazio);
  assert.deepEqual(normalizarPayload({ products: 'x', colors: { a: 1 } }), vazio);

  const n = normalizarPayload({
    whatsapp: 31999998888,
    colors: [null, 'x', { name: 'Preto', color: '#000' }],
    products: [{ id: 7, name: 'Peça', pixPrice: '24.9', cardPrice: '<img src=x onerror=alert(1)>' }],
  });
  assert.equal(n.whatsapp, '31999998888');
  assert.deepEqual(n.colors, [{ name: 'Preto', type: '', color: '#000' }]);
  assert.deepEqual(n.products, [{ id: '7', name: 'Peça', type: '', color: '', pixPrice: 24.9, cardPrice: 0, image: '' }]);
});

test('normalizarPayload: campo que não é texto nem número vira vazio, sem lançar erro', () => {
  const n = normalizarPayload({ whatsapp: { toString: 1 }, products: [{ id: true, name: { toString: 1 }, image: ['x'] }] });
  assert.equal(n.whatsapp, '');
  assert.deepEqual(n.products, [{ id: '', name: '', type: '', color: '', pixPrice: 0, cardPrice: 0, image: '' }]);
});

test('normalizarPayload: payload válido do Painel passa sem alteração', () => {
  const comImagem = { ...DADOS_FIXOS, products: DADOS_FIXOS.products.map((p) => ({ ...p, image: '' })) };
  assert.deepEqual(normalizarPayload(DADOS_FIXOS), comImagem);
});

test('carregarDados: a primeira fonte que responde vence, nesta ordem', async () => {
  const dado = (nome) => ({ whatsapp: nome, products: [], colors: [] });
  const tudo = {
    uid: 'abc',
    lerNuvem: async (id) => dado('nuvem-' + id),
    lerHash: () => dado('hash'),
    lerLocal: () => dado('local'),
  };
  const origemE = async (fontes) => {
    const r = await carregarDados(fontes);
    return [r.origem, r.dados.whatsapp];
  };
  assert.deepEqual(await origemE(tudo), ['uid', 'nuvem-abc']);
  // uid que não existe na nuvem segue para o hash
  assert.deepEqual(await origemE({ ...tudo, lerNuvem: async (id) => (id === 'loja' ? dado('nuvem-loja') : null) }), ['hash', 'hash']);
  assert.deepEqual(await origemE({ ...tudo, uid: null }), ['hash', 'hash']);
  assert.deepEqual(await origemE({ ...tudo, uid: null, lerHash: () => null }), ['loja', 'nuvem-loja']);
  const semNuvem = { uid: null, lerNuvem: async () => null, lerHash: () => null };
  assert.deepEqual(await origemE({ ...semNuvem, lerLocal: () => dado('local') }), ['local', 'local']);
  const fixo = await carregarDados({ ...semNuvem, lerLocal: () => null });
  assert.equal(fixo.origem, 'fixo');
  assert.equal(fixo.dados.products.length, 4);
});

test('coresDisponiveis e corDoProduto', () => {
  assert.equal(coresDisponiveis({ colors: [] }), CORES_GENERICAS);
  const cores = [{ name: 'Branco', color: '#FFFFFF' }, { name: 'Preto', color: '#1f2937' }, { name: 'Azul', color: '#0000FF' }];
  assert.equal(coresDisponiveis({ colors: cores }), cores);
  const produto = { color: '#1F2937' };
  assert.equal(corDoProduto(produto, cores, 'Azul').name, 'Azul');
  // escolha que saiu do estoque volta para a cor do produto (hex sem diferenciar maiúsculas)
  assert.equal(corDoProduto(produto, cores, 'Verde').name, 'Preto');
  assert.equal(corDoProduto(produto, cores, undefined).name, 'Preto');
  assert.equal(corDoProduto({ color: '#ABCDEF' }, cores, undefined).name, 'Branco');
});

test('filtrarProdutos: categoria e busca juntas', () => {
  const produtos = [{ name: 'Suporte Gamer' }, { name: 'Suporte de Toalha' }, { name: 'Chaveiro Dragão' }];
  assert.equal(filtrarProdutos(produtos, 'ALL', '').length, 3);
  assert.deepEqual(filtrarProdutos(produtos, 'ALL', '  SUPORTE ').map((p) => p.name), ['Suporte Gamer', 'Suporte de Toalha']);
  assert.deepEqual(filtrarProdutos(produtos, 'banheiro', 'suporte').map((p) => p.name), ['Suporte de Toalha']);
  assert.deepEqual(filtrarProdutos(produtos, 'brinquedos', 'suporte'), []);
  // a busca não ignora acento: comportamento atual
  assert.deepEqual(filtrarProdutos(produtos, 'ALL', 'dragao'), []);
});

test('percentualDescontoPix', () => {
  assert.equal(percentualDescontoPix(24.9, 26.9), 7);
  assert.equal(percentualDescontoPix(98, 100), 2);
  assert.equal(percentualDescontoPix(97, 100), 3);
  assert.equal(percentualDescontoPix(100, 100), 0);
  assert.equal(percentualDescontoPix(110, 100), 0);
  assert.equal(percentualDescontoPix(0, 0), 0);
  // arredonda para o inteiro mais próximo: 2,5% vira 3
  assert.equal(percentualDescontoPix(97.5, 100), 3);
});

test('seloDeDesconto: só a partir de 3%', () => {
  assert.equal(seloDeDesconto(98, 100), 0);
  assert.equal(seloDeDesconto(97, 100), 3);
  assert.equal(seloDeDesconto(96, 100), 4);
  assert.equal(seloDeDesconto(100, 90), 0);
});

test('coresDaPeca: só as 6 primeiras', () => {
  const sete = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  assert.deepEqual(coresDaPeca(sete), ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.deepEqual(coresDaPeca(['a']), ['a']);
});

const peca = { id: 'c1', name: 'Suporte', pixPrice: 24.9, cardPrice: 26.9 };
const preto = { name: 'Preto', color: '#000000' };
const azul = { name: 'Azul', color: '#0000FF' };

test('sacola: mesma peça e cor somam, cor diferente abre linha, zero remove', () => {
  const sacola = [];
  adicionarASacola(sacola, peca, preto);
  adicionarASacola(sacola, peca, preto);
  adicionarASacola(sacola, peca, azul);
  assert.equal(sacola.length, 2);
  assert.deepEqual(sacola[0], { chave: 'c1__Preto', idDoProduto: 'c1', nome: 'Suporte', nomeDaCor: 'Preto', cor: '#000000', precoPix: 24.9, precoCartao: 26.9, quantidade: 2 });

  const totais = totaisDaSacola(sacola);
  assert.equal(totais.quantidade, 3);
  assert.ok(Math.abs(totais.pix - 74.7) < 1e-9);
  assert.ok(Math.abs(totais.cartao - 80.7) < 1e-9);

  alterarQuantidade(sacola, 1, -1);
  assert.equal(sacola.length, 1);
  alterarQuantidade(sacola, 0, 1);
  assert.equal(sacola[0].quantidade, 3);
  alterarQuantidade(sacola, 9, 1); // índice que não existe não faz nada
  assert.equal(sacola.length, 1);
});

test('sacola: o preço fica o do momento em que a peça entrou', () => {
  const sacola = [];
  const mutavel = { ...peca };
  adicionarASacola(sacola, mutavel, preto);
  mutavel.pixPrice = 99;
  assert.equal(sacola[0].precoPix, 24.9);
});

test('textoQuantidade: singular e plural', () => {
  assert.equal(textoQuantidade(1), '1 item na sacola');
  assert.equal(textoQuantidade(2), '2 itens na sacola');
  assert.equal(textoQuantidade(0), '0 itens na sacola');
});

test('mensagemPedido: texto exato, sem linha em branco', () => {
  const sacola = [];
  adicionarASacola(sacola, peca, preto);
  adicionarASacola(sacola, peca, preto);
  adicionarASacola(sacola, { id: 'c5', name: 'Chaveiro', pixPrice: 10, cardPrice: 11 }, azul);

  assert.equal(mensagemPedido(sacola, 'pix', '  Ana  '), [
    '🛍️ *Novo Pedido — Vitrine 3DEMIX*',
    '👤 *Cliente:* Ana',
    '1. *2x Suporte*',
    `   🎨 Cor: Preto — R$${NBSP}49,80`,
    '2. *1x Chaveiro*',
    `   🎨 Cor: Azul — R$${NBSP}10,00`,
    '💳 *Forma de pagamento:* Pix (com desconto)',
    `💰 *Total estimado:* R$${NBSP}59,80`,
    'Pode me confirmar o prazo e o envio/retirada? Obrigado(a)!',
  ].join('\n'));

  assert.equal(mensagemPedido(sacola, 'card', ''), [
    '🛍️ *Novo Pedido — Vitrine 3DEMIX*',
    '1. *2x Suporte*',
    `   🎨 Cor: Preto — R$${NBSP}53,80`,
    '2. *1x Chaveiro*',
    `   🎨 Cor: Azul — R$${NBSP}11,00`,
    '💳 *Forma de pagamento:* Cartão',
    `💰 *Total estimado:* R$${NBSP}64,80`,
    'Pode me confirmar o prazo e o envio/retirada? Obrigado(a)!',
  ].join('\n'));
});

test('mensagemPedirProduto: texto exato', () => {
  assert.equal(
    mensagemPedirProduto(peca, preto),
    `Olá! Quero encomendar a peça *Suporte* na cor *Preto* (R$${NBSP}24,90 no Pix). Qual o prazo?`,
  );
});

test('normalizarPayload: preserva storeUid, pixKey e googleReviewUrl quando válidos', () => {
  const n = normalizarPayload({
    storeUid: 'uid-loja-1',
    pixKey: 'pix@3demix.com.br',
    googleReviewUrl: 'https://g.page/r/3demix/review',
    products: [],
    colors: [],
  });
  assert.equal(n.storeUid, 'uid-loja-1');
  assert.equal(n.pixKey, 'pix@3demix.com.br');
  assert.equal(n.googleReviewUrl, 'https://g.page/r/3demix/review');
});

test('Área do Cliente: etapas do Kanban, limparCep e mensagemSuporteAvaliacao', () => {
  assert.deepEqual(ETAPAS_PEDIDO.map((e) => e.id), ['afazer', 'imprimindo', 'embalando', 'enviado']);
  assert.equal(limparCep('30.140-071'), '30140071');
  assert.equal(limparCep('30140071999'), '30140071');
  const msg = mensagemSuporteAvaliacao('3DX-99AA', 2, 'Chegou arranhado');
  assert.match(msg, /#3DX-99AA/);
  assert.match(msg, /2\/5 estrelas/);
  assert.match(msg, /Chegou arranhado/);
});

test('Frete Melhor Envio: calcularPacoteSacola soma peso das peças + embalagem e respeita mínimos', () => {
  const sacola = [
    { idDoProduto: 'p1', quantidade: 2 },
    { idDoProduto: 'p2', quantidade: 1 },
  ];
  const produtos = [
    { id: 'p1', weightGrams: 120 },
    { id: 'p2', weightGrams: 60 },
  ];
  const pkg = calcularPacoteSacola(sacola, { originCep: '31525-020', packWeightGrams: 100, boxHeight: 8, boxWidth: 12, boxLength: 17, freeShipMin: 150 }, produtos);
  assert.equal(pkg.originCep, '31525020');
  assert.equal(pkg.weightKg, 0.4); // (2*120 + 60 + 100) / 1000
  assert.equal(pkg.heightCm, 12);  // 8 + (3-1)*2
  assert.equal(pkg.widthCm, 12);
  assert.equal(pkg.lengthCm, 17);
  assert.equal(pkg.freeShipMin, 150);
});

test('Frete Melhor Envio: aplicarFreteGratis e mensagemPedido com frete', () => {
  const opcoes = [
    { id: 'me_1', company: 'Correios', name: 'PAC', price: 21.4, days: 6 },
    { id: 'me_2', company: 'Correios', name: 'SEDEX', price: 32.8, days: 2 },
  ];
  const comGratis = aplicarFreteGratis(opcoes, 160, 150);
  assert.equal(comGratis[0].price, 0);
  assert.equal(comGratis[0].freteGratis, true);
  assert.equal(comGratis[1].price, 32.8);

  const semGratis = aplicarFreteGratis(opcoes, 100, 150);
  assert.equal(semGratis[0].price, 21.4);

  const sacola = [];
  adicionarASacola(sacola, { id: 'c1', name: 'Suporte', pixPrice: 50, cardPrice: 55 }, { name: 'Preto', color: '#000' });
  const msg = mensagemPedido(sacola, 'pix', 'Carlos', { company: 'Correios', name: 'PAC', price: 20, days: 5, cep: '01001000' });
  assert.match(msg, /Correios PAC/);
  assert.match(msg, /70,00/);
});

test('gerarPixCopiaECola: monta BR Code EMV valido com valor, txid e CRC16', () => {
  assert.equal(gerarPixCopiaECola({ chave: '' }), '');
  const code = gerarPixCopiaECola({
    chave: '07992263600',
    nome: '3DEMIX Impressão 3D',
    cidade: 'Belo Horizonte',
    valor: 49.9,
    txid: '3DEMIX-ABC123',
  });
  assert.ok(code.startsWith('000201'));
  assert.ok(code.includes('br.gov.bcb.pix'));
  assert.ok(code.includes('011107992263600'));
  assert.ok(code.includes('540549.90'));
  assert.ok(code.includes('59193DEMIX IMPRESSAO 3D'));
  assert.ok(code.includes('6014BELO HORIZONTE'));
  assert.ok(code.includes('05123DEMIXABC123'));
  assert.match(code, /6304[0-9A-F]{4}$/);
  assert.ok(gerarPixQrUrl(code).startsWith('https://api.qrserver.com/v1/create-qr-code/?'));
  const norm = normalizarPayload({ pixKey: '07992263600', pixName: '3DEMIX', pixCity: 'BH' });
  assert.equal(norm.pixName, '3DEMIX');
  assert.equal(norm.pixCity, 'BH');
});
