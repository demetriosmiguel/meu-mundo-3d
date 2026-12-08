// Print & Epson TM-T20 Thermal Receipt (80mm / 58mm) Engine for Meu Mundo 3D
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

  function brl(v) {
    return (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getThermalWidthMm(opts) {
    const w = Number(opts && opts.rollWidthMm);
    return w === 58 ? 58 : 80;
  }

  // Built-in Thermal Preview Modal + Direct Hidden Iframe Print (no about:blank popup!)
  function openThermalWindow(title, bodyHtml, rollWidthMm) {
    const pageMm = rollWidthMm === 58 ? 58 : 80;
    const contentMm = rollWidthMm === 58 ? 46 : 66;

    const ticketCss = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body {
        font-family: Arial, Helvetica, 'Segoe UI', system-ui, sans-serif;
        background: #ffffff;
        color: #000000;
        margin: 0;
        padding: 0;
        width: 100%;
        -webkit-font-smoothing: none;
      }
      .ticket {
        width: 100%;
        max-width: ${contentMm}mm;
        margin: 0 auto;
        background: #ffffff;
        padding: 2mm 2.5mm 6mm;
        color: #000000;
        font-family: Arial, Helvetica, 'Segoe UI', sans-serif;
        font-weight: 700;
        font-size: ${pageMm === 58 ? '11.5px' : '12px'};
        line-height: 1.36;
        overflow-wrap: break-word;
        word-break: break-word;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .center { text-align: center; }
      .bold { font-weight: 900; }
      .logo-bw {
        width: 44px;
        height: 44px;
        object-fit: contain;
        filter: grayscale(100%) contrast(220%) brightness(0.95);
        margin: 0 auto 4px;
        display: block;
      }
      .brand { font-size: 15.5px; font-weight: 900; letter-spacing: 0.3px; }
      .sub { font-size: 11px; font-weight: 700; }
      .hr { border: none; border-top: 1.5px dashed #000; margin: 6px 0; }
      .hr-solid { border: none; border-top: 2px solid #000; margin: 6px 0; }
      .title-box {
        border: 2px solid #000;
        padding: 4px 5px;
        text-align: center;
        font-weight: 900;
        font-size: 12.5px;
        letter-spacing: 0.3px;
        margin: 6px 0;
      }
      .row { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin: 3px 0; }
      .row .k { font-weight: 900; flex-shrink: 0; }
      .row .v { text-align: right; font-weight: 700; min-width: 0; }
      .big-val { font-size: 15.5px; font-weight: 900; }
      .tips-list { padding-left: 14px; font-size: 11px; font-weight: 700; margin-top: 4px; }
      .tips-list li { margin-bottom: 3.5px; }
      .qr {
        width: 110px;
        height: 110px;
        display: block;
        margin: 6px auto 4px;
        image-rendering: pixelated;
        filter: contrast(200%);
      }
      .check-row {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px;
        font-weight: 900;
        font-size: 10.5px;
        margin: 6px 0;
      }
      .cut-space { height: 6mm; }
      @page {
        size: ${pageMm}mm auto;
        margin: 0;
      }
    `;

    const fullPrintHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8" /><title>${esc(title)} — Epson TM-T20</title><style>${ticketCss}</style></head>
<body><div class="ticket">${bodyHtml}<div class="cut-space"></div></div></body>
</html>`;

    // Remove any existing preview modal
    const oldModal = document.getElementById('thermalPreviewModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'thermalPreviewModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(15,23,42,0.65);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:16px;';

    modal.innerHTML = `
      <div style="background:var(--card,#fff);color:var(--foreground,#0f172a);border:1px solid var(--border,#e2e8f0);border-radius:16px;max-width:420px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
        <div style="padding:12px 16px;border-bottom:1px solid var(--border,#e2e8f0);display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="min-width:0;">
            <div style="font-size:14px;font-weight:800;">🖨️ Epson TM-T20 (${pageMm}mm)</div>
            <div style="font-size:11px;color:var(--muted-foreground,#64748b);">${esc(title)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <button id="btnThermalPrintNow" style="background:#0b4db8;color:#fff;border:none;padding:8px 14px;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer;">Imprimir Agora</button>
            <button id="btnThermalClose" style="background:var(--secondary,#e8f0fe);color:var(--foreground,#0f172a);border:none;padding:8px 10px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;">✕</button>
          </div>
        </div>
        <div style="padding:16px;overflow-y:auto;background:#e2e8f0;display:flex;justify-content:center;">
          <iframe id="thermalPreviewFrame" style="width:${pageMm}mm;min-height:360px;border:none;background:#ffffff;box-shadow:0 4px 16px rgba(0,0,0,0.14);border-radius:4px;"></iframe>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const previewFrame = document.getElementById('thermalPreviewFrame');
    const pDoc = previewFrame.contentWindow.document;
    pDoc.open();
    pDoc.write(fullPrintHtml);
    pDoc.close();

    // Auto-size preview iframe height to fit content cleanly
    function resizePreview() {
      try {
        const h = pDoc.body.scrollHeight;
        if (h > 100) previewFrame.style.height = (h + 10) + 'px';
      } catch {}
    }
    setTimeout(resizePreview, 150);
    setTimeout(resizePreview, 700);

    const closeModal = () => {
      if (modal.parentNode) modal.remove();
    };
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.getElementById('btnThermalClose').addEventListener('click', closeModal);

    document.getElementById('btnThermalPrintNow').addEventListener('click', () => {
      try {
        previewFrame.contentWindow.focus();
        previewFrame.contentWindow.print();
      } catch (e) {
        console.error('Print error:', e);
      }
    });
  }

  // 1. Care Card / Packaging Label (A4, 10x15cm, OR 80mm/58mm Epson TM-T20)
  window.openCareCardPrint = function (opts) {
    const material = (opts && opts.material) || 'PLA';
    const layout = (opts && opts.layout) || 'thermal80'; // 'thermal80' | 'a4' | 'thermal'
    const qrUrl = (opts && opts.qrUrl) || 'https://3demix.com.br';
    const handleText = (opts && opts.handleText) || '@3demix';
    const whatsappDisplay = (opts && opts.whatsappDisplay) || '';
    const customNote = (opts && opts.customNote) || 'Escaneie para ver o catálogo ou pedir sua peça personalizada!';
    const logoSrc = '/marca/icone-192.png';
    const tips = CARE_TIPS[material] || CARE_TIPS.GERAL;
    const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=2&data=${encodeURIComponent(qrUrl)}`;

    if (layout === 'thermal80') {
      const rollMm = getThermalWidthMm(opts);
      const html = `
        <div class="center">
          <img src="${logoSrc}" alt="3DEMIX" class="logo-bw" />
          <div class="brand">3DEMIX</div>
          <div class="sub">IMPRESSÃO 3D • Do digital ao real!</div>
        </div>
        <div class="title-box">CUIDADOS COM SUA PEÇA (${esc(material)})</div>
        <ul class="tips-list">
          ${tips.map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
        <hr class="hr" />
        <div class="center">
          <div class="bold" style="font-size:11px;">${esc(customNote)}</div>
          <img src="${qrImgSrc}" alt="QR Code" class="qr" />
          <div class="bold">${esc(handleText)} • 3demix.com.br</div>
          ${whatsappDisplay ? `<div class="sub bold">${esc(whatsappDisplay)}</div>` : ''}
        </div>
        <hr class="hr" />
        <div class="center sub bold">OBRIGADO PELA PREFERÊNCIA!</div>
      `;
      openThermalWindow(`Cartão de Cuidados ${material}`, html, rollMm);
      return;
    }

    const cardHtml = `
      <div class="card">
        <div class="accent"></div>
        <div class="card-body">
          <div class="top">
            <img src="${logoSrc}" alt="3DEMIX" class="logo" />
            <div>
              <div class="brand">3DEMIX</div>
              <div class="tagline">IMPRESSÃO 3D • Do digital ao real!</div>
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
            ${whatsappDisplay ? `<strong>${esc(whatsappDisplay)}</strong>` : '<strong>3demix.com.br</strong>'}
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
  <title>Cartões de Cuidado — 3DEMIX</title>
  <style>
    @font-face { font-family: 'Montserrat'; font-weight: 100 900; src: url('/marca/montserrat-latin.woff2') format('woff2'); }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif; background: #f2f5fb; color: #050b3a; padding: 16px; }
    .toolbar { max-width: 210mm; margin: 0 auto 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #ffffff; border: 1px solid #dbe1f0; border-radius: 12px; padding: 10px 16px; }
    .toolbar span { font-size: 13px; color: #4a5179; }
    .btn { background: #0a3fd6; color: #fff; border: none; padding: 8px 16px; border-radius: 999px; font-weight: 700; font-size: 13px; cursor: pointer; }
    .sheet {
      margin: 0 auto; background: #ffffff;
      ${layout === 'thermal'
        ? 'width: 100mm; min-height: 145mm; padding: 6mm; display: flex; align-items: center; justify-content: center;'
        : 'width: 210mm; min-height: 297mm; padding: 8mm; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 1fr); gap: 5mm;'}
      box-shadow: 0 4px 20px rgba(5,11,58,0.08);
    }
    .card { border: 1px dashed #dbe1f0; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; background: #fff; ${layout === 'thermal' ? 'width: 100%; height: 100%;' : ''} }
    .accent { height: 5px; background: linear-gradient(90deg, #050b3a 0%, #0a3fd6 58%, #00e5ff 100%); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .card-body { padding: ${layout === 'thermal' ? '14px' : '10px 12px'}; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
    .top { display: flex; align-items: center; gap: 8px; }
    .logo { width: ${layout === 'thermal' ? '44px' : '34px'}; height: ${layout === 'thermal' ? '44px' : '34px'}; object-fit: contain; border-radius: 8px; border: 1px solid #dbe1f0; padding: 2px; }
    .brand { font-size: ${layout === 'thermal' ? '16px' : '13px'}; font-weight: 900; color: #050b3a; letter-spacing: 0.3px; }
    .tagline { font-size: ${layout === 'thermal' ? '11px' : '9px'}; color: #4a5179; font-weight: 600; }
    .mat-badge { margin-left: auto; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: #e8eefc; color: #0a3fd6; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .middle { display: flex; align-items: center; gap: 10px; flex: 1; }
    .tips { flex: 1; }
    .tips-title { font-size: ${layout === 'thermal' ? '12px' : '10.5px'}; font-weight: 800; color: #0a3fd6; margin-bottom: 4px; }
    .tips ul { padding-left: 14px; font-size: ${layout === 'thermal' ? '11px' : '8.8px'}; line-height: 1.38; color: #050b3a; }
    .tips li { margin-bottom: 3px; }
    .qr-box { text-align: center; flex-shrink: 0; }
    .qr { width: ${layout === 'thermal' ? '88px' : '64px'}; height: ${layout === 'thermal' ? '88px' : '64px'}; border: 1px solid #dbe1f0; border-radius: 6px; padding: 2px; }
    .qr-caption { font-size: 8.5px; font-weight: 700; color: #050b3a; margin-top: 2px; }
    .footer { border-top: 1px solid #dbe1f0; padding-top: 5px; font-size: ${layout === 'thermal' ? '10px' : '8.5px'}; color: #4a5179; display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; margin: 0; }
      @page { size: ${layout === 'thermal' ? '100mm 150mm' : 'A4'}; margin: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>Cartões de Cuidado 3DEMIX</strong> (${layout === 'thermal' ? 'Etiqueta 100×150mm' : 'Folha A4 — 8 cartões'}) • Material: ${esc(material)}</span>
    <button class="btn" onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>
  <div class="sheet">${cardsMarkup}</div>
</body>
</html>`);
    win.document.close();
  };

  // 2. Sale Receipt (Cupom Não Fiscal 80mm — Epson TM-T20)
  window.printThermalReceipt = function (opts) {
    const logoSrc = '/marca/icone-192.png';
    const rollMm = getThermalWidthMm(opts);
    const qrUrl = opts.qrUrl || 'https://3demix.com.br';
    const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=2&data=${encodeURIComponent(qrUrl)}`;
    const unitPrice = (opts.qty > 0 ? opts.totalRev / opts.qty : opts.totalRev);

    const html = `
      <div class="center">
        <img src="${logoSrc}" alt="3DEMIX" class="logo-bw" />
        <div class="brand">3DEMIX</div>
        <div class="sub">IMPRESSÃO 3D • Do digital ao real!</div>
        ${opts.instagram ? `<div class="sub">${esc(opts.instagram)} • 3demix.com.br</div>` : '<div class="sub">3demix.com.br</div>'}
        ${opts.whatsapp ? `<div class="sub">WhatsApp: ${esc(opts.whatsapp)}</div>` : ''}
      </div>
      <div class="title-box">COMPROVANTE DE VENDA</div>
      <div class="center sub">(Documento sem valor fiscal)</div>
      <hr class="hr" />
      <div class="row"><span class="k">Data:</span><span class="v">${esc(opts.date)}</span></div>
      <div class="row"><span class="k">Canal:</span><span class="v">${esc(opts.channelName)}</span></div>
      <hr class="hr" />
      <div class="bold" style="margin-bottom:4px;">${esc(opts.prodName)}</div>
      <div class="row"><span>${opts.qty}x ${brl(unitPrice)}</span><span class="bold">${brl(opts.totalRev)}</span></div>
      <hr class="hr-solid" />
      <div class="row"><span class="big-val">TOTAL</span><span class="big-val">${brl(opts.totalRev)}</span></div>
      <hr class="hr" />
      <div class="sub">
        <strong>Cuidados com sua peça 3D:</strong><br/>
        • Não expor ao sol forte ou carro fechado.<br/>
        • Limpar com pano úmido e sabão neutro.
      </div>
      <hr class="hr" />
      <div class="center">
        <div class="sub bold">Veja mais peças em 3demix.com.br:</div>
        <img src="${qrImgSrc}" alt="QR Code" class="qr" />
        <div class="bold sub">OBRIGADO PELA COMPRA!</div>
      </div>
    `;
    openThermalWindow('Comprovante de Venda', html, rollMm);
  };

  // 3. Production Order Ticket (Ficha de Produção / Embalagem 80mm — Epson TM-T20)
  window.printProductionTicket = function (opts) {
    const rollMm = getThermalWidthMm(opts);
    const total = (Number(opts.unitPrice) || 0) * (Number(opts.qty) || 1);
    const deadlineBr = opts.deadline ? opts.deadline.split('-').reverse().join('/') : 'A combinar';

    const html = `
      <div class="center">
        <div class="brand">3DEMIX</div>
        <div class="sub">Bambu Lab A1 Combo • Ordem de Produção</div>
      </div>
      <div class="title-box">FICHA DE PRODUÇÃO</div>
      <div class="row"><span class="k">Cliente:</span><span class="v bold">${esc(opts.client)}</span></div>
      ${opts.whatsapp ? `<div class="row"><span class="k">WhatsApp:</span><span class="v">${esc(opts.whatsapp)}</span></div>` : ''}
      <div class="row"><span class="k">Canal:</span><span class="v">${esc(opts.channelName)}</span></div>
      <div class="row"><span class="k">Prazo:</span><span class="v bold">${esc(deadlineBr)}</span></div>
      <hr class="hr" />
      <div class="bold" style="font-size:13px; margin-bottom:4px;">${opts.qty}x ${esc(opts.prodName)}</div>
      ${opts.notes ? `<div style="border:1px solid #000; padding:4px 6px; margin:5px 0;"><strong>Cor / Obs:</strong> ${esc(opts.notes)}</div>` : ''}
      <div class="row"><span class="k">Valor Total:</span><span class="v bold">${brl(total)}</span></div>
      <hr class="hr" />
      <div class="center bold sub">CONTROLE DE QUALIDADE</div>
      <div class="check-row">
        <span>[ ] Impresso</span>
        <span>[ ] Conferido</span>
        <span>[ ] Embalado</span>
      </div>
      <hr class="hr" />
      <div class="center sub">Emitido em ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
    `;
    openThermalWindow(`Ficha ${opts.client}`, html, rollMm);
  };

  // 4. Filament Spool Identification Tag (80mm — Epson TM-T20)
  window.printFilamentLabel = function (opts) {
    const rollMm = getThermalWidthMm(opts);
    const html = `
      <div class="center">
        <div class="brand">3DEMIX</div>
        <div class="sub">Controle de Estoque AMS Lite</div>
      </div>
      <div class="title-box">${esc(opts.type)} — ${Math.round(opts.leftGrams)} g</div>
      <div class="center bold" style="font-size:14px; margin:4px 0;">${esc(opts.name)}</div>
      <hr class="hr" />
      <div class="row"><span class="k">Restante:</span><span class="v bold">${Math.round(opts.leftGrams)} g / ${opts.totalGrams} g</span></div>
      <div class="row"><span class="k">Custo/kg:</span><span class="v">${brl(opts.priceKg)}</span></div>
      <div class="row"><span class="k">Potência:</span><span class="v">${opts.watts} W</span></div>
      <div class="row"><span class="k">Atualizado:</span><span class="v">${new Date().toLocaleDateString('pt-BR')}</span></div>
      <hr class="hr" />
      <div class="center sub">Guardar em saco hermético c/ sílica gel</div>
    `;
    openThermalWindow(`Etiqueta ${opts.name}`, html, rollMm);
  };

  // 5. Thermal Quote Ticket from Calculator (80mm — Epson TM-T20)
  window.printThermalQuote = function (opts) {
    const logoSrc = '/marca/icone-192.png';
    const rollMm = getThermalWidthMm(opts);
    const qrUrl = opts.qrUrl || 'https://3demix.com.br';
    const qrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=2&data=${encodeURIComponent(qrUrl)}`;

    const html = `
      <div class="center">
        <img src="${logoSrc}" alt="3DEMIX" class="logo-bw" />
        <div class="brand">3DEMIX</div>
        <div class="sub">IMPRESSÃO 3D • Do digital ao real!</div>
      </div>
      <div class="title-box">ORÇAMENTO 3D</div>
      <div class="bold" style="font-size:13px; margin:4px 0;">${esc(opts.name)}</div>
      <div class="sub">Material/Cor: ${esc(opts.filamentsText)}</div>
      <div class="sub">Data: ${new Date().toLocaleDateString('pt-BR')}</div>
      <hr class="hr" />
      <div class="row"><span class="k">Valor no PIX:</span><span class="big-val">${brl(opts.pixPrice)}</span></div>
      <div class="row"><span class="k">No Cartão:</span><span class="v bold">${brl(opts.cardPrice)}</span></div>
      <hr class="hr" />
      <div class="sub">• Produção sob encomenda: 1 a 2 dias úteis.<br/>• Validade do orçamento: 7 dias.</div>
      <hr class="hr" />
      <div class="center">
        <img src="${qrImgSrc}" alt="QR Code" class="qr" />
        ${opts.instagram ? `<div class="bold sub">${esc(opts.instagram)} • 3demix.com.br</div>` : '<div class="bold sub">3demix.com.br</div>'}
        ${opts.whatsapp ? `<div class="sub">WhatsApp: ${esc(opts.whatsapp)}</div>` : ''}
      </div>
    `;
    openThermalWindow(`Orçamento ${opts.name}`, html, rollMm);
  };
})();
