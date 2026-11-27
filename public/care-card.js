// 1-click Printable Care Cards & Packaging Labels generator for Meu Mundo 3D
(function () {
  const CARE_TIPS = {
    PLA: [
      'Evite exposição prolongada ao sol forte ou interior de carros fechados (acima de 50 °C).',
      'Limpe apenas com pano macio úmido e sabão neutro — não use álcool, acetona ou esponja abrasiva.',
      'Peça produzida em impressão 3D de alta precisão com bioplástico PLA (sustentável).'
    ],
    PETG: [
      'Material PETG de alta resistência térmica (até 75 °C) e ótima durabilidade mecânica.',
      'Limpe com água e sabão neutro; evite solventes fortes como acetona.',
      'Pequenas linhas de camada fazem parte da autenticidade da manufatura aditiva 3D.'
    ],
    GERAL: [
      'Evite calor excessivo (sol direto por horas ou dentro de veículos fechados).',
      'Faça a limpeza com pano macio, água e sabão neutro.',
      'Obrigado por apoiar a produção local e personalizada em impressão 3D!'
    ]
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.openCareCardPrint = function (opts) {
    const material = (opts && opts.material) || 'PLA';
    const layout = (opts && opts.layout) || 'a4'; // 'a4' | 'thermal'
    const qrUrl = (opts && opts.qrUrl) || 'https://meumundo3dpainel.web.app/vitrine';
    const handleText = (opts && opts.handleText) || '@meumundo3d';
    const whatsappDisplay = (opts && opts.whatsappDisplay) || '';
    const customNote = (opts && opts.customNote) || 'Escaneie para ver o catálogo ou pedir sua peça personalizada!';
    const logoSrc = window.BRAND_LOGO || '/icon-192.png';
    const tips = CARE_TIPS[material] || CARE_TIPS.GERAL;
    const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=4&data=${encodeURIComponent(qrUrl)}`;

    const cardHtml = `
      <div class="card">
        <div class="accent"></div>
        <div class="card-body">
          <div class="top">
            <img src="${logoSrc}" alt="Meu Mundo 3D" class="logo" />
            <div>
              <div class="brand">Meu Mundo 3D</div>
              <div class="tagline">Criando ideias, peça por peça!</div>
            </div>
            <span class="mat-badge">${esc(material)}</span>
          </div>
          <div class="middle">
            <div class="tips">
              <div class="tips-title">Cuidados com sua peça 3D</div>
              <ul>
                ${tips.map((t) => `<li>${esc(t)}</li>`).join('')}
              </ul>
            </div>
            <div class="qr-box">
              <img src="${qrImgSrc}" alt="QR Code" class="qr" />
              <div class="qr-caption">${esc(handleText)}</div>
            </div>
          </div>
          <div class="footer">
            <span>${esc(customNote)}</span>
            ${whatsappDisplay ? `<strong>${esc(whatsappDisplay)}</strong>` : ''}
          </div>
        </div>
      </div>
    `;

    const count = layout === 'thermal' ? 1 : 8;
    const cardsMarkup = Array.from({ length: count }, () => cardHtml).join('');

    const win = window.open('', '_blank', 'width=960,height=780');
    if (!win) {
      alert('Permita pop-ups para abrir a folha de impressão dos cartões de cuidado.');
      return;
    }

    win.document.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Cartões de Cuidado — Meu Mundo 3D</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      padding: 16px;
    }
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 16px;
    }
    .toolbar span { font-size: 13px; color: #475569; }
    .btn {
      background: #0b4db8;
      color: #fff;
      border: none;
      padding: 8px 16px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .sheet {
      margin: 0 auto;
      background: #ffffff;
      ${layout === 'thermal'
        ? 'width: 100mm; min-height: 145mm; padding: 6mm; display: flex; align-items: center; justify-content: center;'
        : 'width: 210mm; min-height: 297mm; padding: 8mm; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 1fr); gap: 5mm;'}
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .card {
      border: 1px dashed #cbd5e1;
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #fff;
      ${layout === 'thermal' ? 'width: 100%; height: 100%;' : ''}
    }
    .accent {
      height: 5px;
      background: linear-gradient(90deg, #0099FF 0%, #FF8C00 52%, #84CC16 100%);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .card-body {
      padding: ${layout === 'thermal' ? '14px' : '10px 12px'};
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }
    .top {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .logo {
      width: ${layout === 'thermal' ? '44px' : '34px'};
      height: ${layout === 'thermal' ? '44px' : '34px'};
      object-fit: contain;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      padding: 2px;
    }
    .brand { font-size: ${layout === 'thermal' ? '16px' : '13px'}; font-weight: 800; color: #0f172a; }
    .tagline { font-size: ${layout === 'thermal' ? '11px' : '9.5px'}; color: #64748b; }
    .mat-badge {
      margin-left: auto;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #e8f0fe;
      color: #0b4db8;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .middle {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
    }
    .tips { flex: 1; }
    .tips-title {
      font-size: ${layout === 'thermal' ? '12px' : '10.5px'};
      font-weight: 800;
      color: #0b4db8;
      margin-bottom: 4px;
    }
    .tips ul {
      padding-left: 14px;
      font-size: ${layout === 'thermal' ? '11px' : '9px'};
      line-height: 1.38;
      color: #334155;
    }
    .tips li { margin-bottom: 3px; }
    .qr-box {
      text-align: center;
      flex-shrink: 0;
    }
    .qr {
      width: ${layout === 'thermal' ? '88px' : '64px'};
      height: ${layout === 'thermal' ? '88px' : '64px'};
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 2px;
    }
    .qr-caption {
      font-size: 8.5px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 2px;
    }
    .footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 5px;
      font-size: ${layout === 'thermal' ? '10px' : '8.5px'};
      color: #475569;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; margin: 0; }
      @page {
        size: ${layout === 'thermal' ? '100mm 150mm' : 'A4'};
        margin: 0;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>Cartões de Cuidado Meu Mundo 3D</strong> (${layout === 'thermal' ? 'Etiqueta 100×150mm' : 'Folha A4 — 8 cartões'}) • Material: ${esc(material)}</span>
    <button class="btn" onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>
  <div class="sheet">${cardsMarkup}</div>
</body>
</html>`);
    win.document.close();
  };
})();
