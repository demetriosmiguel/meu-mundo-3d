// Mesa de impressão do palco: uma peça do catálogo aparece camada por camada, na cor de
// filamento escolhida.
//
// As peças são renders feitos no Blender (ferramentas/mesa-3d/renderizar.py), guardados em
// /marca/mesa/<peça>/. Para cada ângulo do giro há duas imagens:
//   cor-NN.webp     a peça em filamento branco (aqui ela recebe a cor escolhida)
//   altura-NN.webp  a altura de cada ponto (preto = base, branco = topo)
// Com a altura dá para mostrar só o que já foi "impresso" e acender a camada do momento.
// A página não carrega biblioteca 3D: é canvas 2D com imagens.
//
// É decoração interativa: nenhuma informação da loja depende dela.
// A cor vem dos dados da loja (fonte externa). Ela só passa por fillStyle, que ignora valor que
// não seja cor, e daí é lida de volta como números; nunca vira HTML nem CSS em texto.

const TOTAL_DE_CAMADAS = 96;
const QUADROS_DO_GIRO = 24;
const ESPERA_PARA_TENTAR_DE_NOVO_MS = 8000;
const QUADRO_INICIAL = 2; // peça de três quartos
const DURACAO_DA_IMPRESSAO_MS = 3400;
const PIXELS_POR_QUADRO = 14; // quanto arrastar para a peça girar um quadro
const DENSIDADE_MAXIMA = 2;
// Medidas do render (câmera ortográfica a 20 graus), em fração do lado da imagem.
const CHAO_NO_RENDER = 0.831;
const ACHATAMENTO = 0.342;
const FAIXA_ACESA = 5; // altura (0 a 255) da camada que brilha enquanto é depositada
const ANEIS_DA_MESA = [
  { raio: 0.5, opacidade: 0.5 },
  { raio: 0.38, opacidade: 0.3 },
  { raio: 0.26, opacidade: 0.18 },
];

export const FORMAS = [
  { id: 'toalha', rotulo: 'Suporte de toalha' },
  { id: 'gamer', rotulo: 'Suporte gamer' },
  { id: 'alexa', rotulo: 'Suporte Alexa' },
  { id: 'dragoes', rotulo: 'Chaveiros dragão' },
];

function carregarImagem(endereco) {
  return new Promise((resolver, rejeitar) => {
    const imagem = new Image();
    imagem.onload = () => resolver(imagem);
    imagem.onerror = () => rejeitar(new Error(`Imagem não carregou: ${endereco}`));
    imagem.src = endereco;
  });
}

// Devolve null quando o navegador não desenha em canvas; quem chama esconde a mesa.
// `aoAvancar(camadasImpressas, totalDeCamadas)` é chamado sempre que a contagem muda.
// `aoFalhar()` é chamado quando o render da peça mostrada não carrega.
export function iniciarMesa(tela, aoAvancar, aoFalhar) {
  const contexto = tela.getContext('2d');
  const oficina = document.createElement('canvas'); // onde a peça é montada antes de ir para a tela
  const contextoDaOficina = oficina.getContext('2d', { willReadFrequently: true });
  if (!contexto || !contextoDaOficina) return null;

  const estilo = getComputedStyle(document.documentElement);
  const corDoDetalhe = estilo.getPropertyValue('--detalhe').trim();
  const corDaSombra = estilo.getPropertyValue('--noite').trim();
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let filamento = [236, 238, 244]; // vermelho, verde, azul
  let forma = FORMAS[0];
  let quadroDoGiro = QUADRO_INICIAL;
  let progresso = semMovimento ? 1 : 0; // 0 = mesa vazia, 1 = peça pronta
  let inicioDaImpressao = null; // null = recalcular a partir do progresso no próximo quadro
  let naTela = true;
  let quadroPedido = 0;
  let camadasInformadas = -1;
  let saida = null; // ImageData reaproveitado a cada desenho

  // ---------- renders ----------

  const renders = new Map(); // "peça-quadro" -> { cor, altura, lado } | 'carregando' | 'falhou'

  function lerPixels(imagem) {
    oficina.width = imagem.naturalWidth;
    oficina.height = imagem.naturalHeight;
    contextoDaOficina.clearRect(0, 0, oficina.width, oficina.height);
    contextoDaOficina.drawImage(imagem, 0, 0);
    return contextoDaOficina.getImageData(0, 0, oficina.width, oficina.height).data;
  }

  function buscarRender(idDaForma, quadro) {
    const chave = `${idDaForma}-${quadro}`;
    if (renders.has(chave)) return;
    renders.set(chave, 'carregando');
    const numero = String(quadro).padStart(2, '0');
    Promise.all([
      carregarImagem(`/marca/mesa/${idDaForma}/cor-${numero}.webp`),
      carregarImagem(`/marca/mesa/${idDaForma}/altura-${numero}.webp`),
    ]).then(([imagemDaCor, imagemDaAltura]) => {
      const cor = lerPixels(imagemDaCor);
      const pixelsDaAltura = lerPixels(imagemDaAltura);
      const altura = new Uint8Array(pixelsDaAltura.length / 4);
      for (let ponto = 0; ponto < altura.length; ponto += 1) altura[ponto] = pixelsDaAltura[ponto * 4];
      renders.set(chave, { cor, altura, lado: imagemDaCor.naturalWidth });
      pedirQuadro();
    }).catch((erro) => {
      renders.set(chave, 'falhou');
      console.warn('[Vitrine] Render da mesa de impressão não carregou:', erro);
      // Falha de rede passa: esquece a marca para tentar de novo na próxima vez que a peça entrar.
      setTimeout(() => renders.delete(chave), ESPERA_PARA_TENTAR_DE_NOVO_MS);
      if (idDaForma === forma.id && quadro === quadroDoGiro) aoFalhar();
    });
  }

  // Busca os outros ângulos da peça em segundo plano, um de cada vez. Só quando alguém começa a
  // girar: a troca automática de peças não pode baixar 48 imagens por peça à toa.
  function buscarGiroInteiro(idDaForma, quadro = 0) {
    if (quadro >= QUADROS_DO_GIRO || idDaForma !== forma.id) return;
    buscarRender(idDaForma, quadro);
    setTimeout(() => buscarGiroInteiro(idDaForma, quadro + 1), 120);
  }

  // ---------- desenho ----------

  // Monta na oficina a peça até a altura já impressa, na cor do filamento.
  function montarPeca(render) {
    const { cor, altura, lado } = render;
    if (!saida || saida.width !== lado) saida = new ImageData(lado, lado);
    const pixels = saida.data;
    const limite = progresso * 255;
    const imprimindo = progresso < 1;
    const [vermelho, verde, azul] = filamento;
    for (let ponto = 0; ponto < altura.length; ponto += 1) {
      const indice = ponto * 4;
      const opacidade = cor[indice + 3];
      if (opacidade === 0 || altura[ponto] > limite) {
        pixels[indice + 3] = 0;
        continue;
      }
      // O render é cinza claro: a luz dele multiplica a cor do filamento, e os pontos mais
      // iluminados ganham um brilho por cima, para o filamento escuro não virar uma mancha.
      const luz = Math.min(1, cor[indice] / 205);
      const brilho = (cor[indice] / 255) ** 4 * 70;
      if (imprimindo && limite - altura[ponto] < FAIXA_ACESA) {
        pixels[indice] = 120;
        pixels[indice + 1] = 240;
        pixels[indice + 2] = 255;
      } else {
        pixels[indice] = vermelho * luz + brilho;
        pixels[indice + 1] = verde * luz + brilho;
        pixels[indice + 2] = azul * luz + brilho;
      }
      pixels[indice + 3] = opacidade;
    }
    oficina.width = lado;
    oficina.height = lado;
    contextoDaOficina.putImageData(saida, 0, 0);
  }

  function desenhar() {
    const largura = tela.clientWidth;
    const altura = tela.clientHeight;
    const densidade = Math.min(window.devicePixelRatio || 1, DENSIDADE_MAXIMA);
    if (tela.width !== Math.round(largura * densidade) || tela.height !== Math.round(altura * densidade)) {
      tela.width = Math.round(largura * densidade);
      tela.height = Math.round(altura * densidade);
    }
    contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
    contexto.clearRect(0, 0, largura, altura);

    const lado = Math.min(altura * 1.08, largura);
    const centro = largura / 2;
    const chao = altura * 0.86;

    // Mesa: anéis no chão, sob a peça.
    contexto.lineWidth = 1;
    contexto.strokeStyle = corDoDetalhe;
    for (const anel of ANEIS_DA_MESA) {
      contexto.globalAlpha = anel.opacidade;
      contexto.beginPath();
      contexto.ellipse(centro, chao, lado * anel.raio, lado * anel.raio * ACHATAMENTO, 0, 0, Math.PI * 2);
      contexto.stroke();
    }

    const render = renders.get(`${forma.id}-${quadroDoGiro}`);
    if (render && typeof render === 'object') {
      // Sombra de contato, que cresce com a peça.
      const raioDaSombra = lado * 0.3;
      contexto.globalAlpha = 0.45 * Math.min(1, progresso * 4);
      contexto.save();
      contexto.translate(centro, chao);
      contexto.scale(1, ACHATAMENTO);
      const sombra = contexto.createRadialGradient(0, 0, 0, 0, 0, raioDaSombra);
      sombra.addColorStop(0, corDaSombra);
      sombra.addColorStop(1, 'transparent');
      contexto.fillStyle = sombra;
      contexto.beginPath();
      contexto.arc(0, 0, raioDaSombra, 0, Math.PI * 2);
      contexto.fill();
      contexto.restore();

      contexto.globalAlpha = 1;
      montarPeca(render);
      contexto.imageSmoothingQuality = 'high';
      contexto.drawImage(oficina, centro - lado / 2, chao - lado * CHAO_NO_RENDER, lado, lado);
    } else {
      buscarRender(forma.id, quadroDoGiro);
    }
    contexto.globalAlpha = 1;
    return Boolean(render && typeof render === 'object');
  }

  function quadro(agora) {
    quadroPedido = 0;
    const pronta = typeof renders.get(`${forma.id}-${quadroDoGiro}`) === 'object';
    // A impressão só começa a contar quando a peça já pode ser mostrada.
    if (pronta && progresso < 1) {
      if (inicioDaImpressao === null) inicioDaImpressao = agora - progresso * DURACAO_DA_IMPRESSAO_MS;
      progresso = Math.min(1, (agora - inicioDaImpressao) / DURACAO_DA_IMPRESSAO_MS);
    }
    const desenhou = desenhar();
    const impressas = desenhou ? Math.round(progresso * TOTAL_DE_CAMADAS) : 0;
    if (impressas !== camadasInformadas) {
      camadasInformadas = impressas;
      aoAvancar(impressas, TOTAL_DE_CAMADAS);
    }
    // Peça pronta, ainda carregando ou fora da tela: para de desenhar até alguém pedir de novo.
    if (desenhou && progresso < 1 && naTela) pedirQuadro();
  }

  function pedirQuadro() {
    if (!quadroPedido) quadroPedido = requestAnimationFrame(quadro);
  }

  function imprimirDeNovo() {
    if (!semMovimento) progresso = 0;
    inicioDaImpressao = null;
    camadasInformadas = -1;
    pedirQuadro();
  }

  new ResizeObserver(pedirQuadro).observe(tela);
  new IntersectionObserver(([entrada]) => {
    naTela = entrada.isIntersecting;
    inicioDaImpressao = null; // o tempo fora da tela não conta como impressão
    if (naTela) pedirQuadro();
  }).observe(tela);

  // Arrastar gira a peça, um ângulo do render por vez.
  let ultimoX = null;
  let arrastoAcumulado = 0;
  tela.addEventListener('pointerdown', (evento) => {
    if (evento.button !== 0) return;
    ultimoX = evento.clientX;
    arrastoAcumulado = 0;
    tela.setPointerCapture(evento.pointerId);
    buscarGiroInteiro(forma.id);
  });
  tela.addEventListener('pointermove', (evento) => {
    if (ultimoX === null) return;
    arrastoAcumulado += evento.clientX - ultimoX;
    ultimoX = evento.clientX;
    const passos = Math.trunc(arrastoAcumulado / PIXELS_POR_QUADRO);
    if (passos === 0) return;
    arrastoAcumulado -= passos * PIXELS_POR_QUADRO;
    const proximo = (((quadroDoGiro + passos) % QUADROS_DO_GIRO) + QUADROS_DO_GIRO) % QUADROS_DO_GIRO;
    // Só gira para um ângulo que já chegou; os outros estão sendo buscados em segundo plano.
    if (typeof renders.get(`${forma.id}-${proximo}`) === 'object') quadroDoGiro = proximo;
    else buscarRender(forma.id, proximo);
    pedirQuadro();
  });
  for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    tela.addEventListener(fim, () => { ultimoX = null; });
  }

  pedirQuadro();

  return {
    // Verdadeiro enquanto o visitante arrasta a peça para girar.
    estaGirando() {
      return ultimoX !== null;
    },
    definirCor(novaCor) {
      // Deixa o navegador interpretar a cor e lê o resultado de volta como números.
      oficina.width = 1;
      oficina.height = 1;
      contextoDaOficina.fillStyle = '#eceef4';
      contextoDaOficina.fillStyle = novaCor; // valor inválido é ignorado e fica o padrão acima
      contextoDaOficina.fillRect(0, 0, 1, 1);
      filamento = Array.from(contextoDaOficina.getImageData(0, 0, 1, 1).data.slice(0, 3));
      imprimirDeNovo();
    },
    definirForma(idDaForma) {
      forma = FORMAS.find((opcao) => opcao.id === idDaForma) || FORMAS[0];
      quadroDoGiro = QUADRO_INICIAL;
      imprimirDeNovo();
    },
  };
}
