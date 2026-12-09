// 3DEMIX — Ferramentas de Vendas: Gerador de Anúncios (Shopee/ML/Instagram) + Orçamento Profissional em PDF
(function () {
  let activeAdProduct = null;
  let activeAdChannel = 'shopee';
  let quotePdfItems = [];

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function brl(v) {
    return (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getMaterialCareText(matType) {
    const m = String(matType || 'PLA').toUpperCase();
    if (m === 'PETG') {
      return '• Material: PETG de alta resistência mecânica e térmica (suporta melhor calor e umidade).\n• Limpeza: pano macio levemente umedecido com água e sabão neutro.';
    }
    if (m === 'TPU') {
      return '• Material: TPU flexível de alta durabilidade e absorção de impacto.\n• Limpeza: água e sabão neutro.';
    }
    return '• Material: PLA Premium biodegradável com acabamento fino em alta resolução.\n• Cuidados: evite exposição prolongada ao sol forte ou calor acima de 55°C; limpe com pano seco ou levemente úmido.';
  }

  function buildAdCopy(info, channel) {
    const name = info.name || 'Peça 3D Personalizada';
    const mat = info.type || 'PLA';
    const colorsList = (info.availableColors && info.availableColors.length > 0)
      ? info.availableColors.slice(0, 6).join(', ')
      : 'Preto, Branco, Azul e outras cores sob consulta';
    const care = getMaterialCareText(mat);
    const ig = info.instagram || '@3demix';

    if (channel === 'shopee') {
      const title = `${name} — Impressão 3D ${mat} Alta Precisão | 3DEMIX`.slice(0, 120);
      const desc = [
        `✨ ${name.toUpperCase()} — PRODUÇÃO PRÓPRIA 3DEMIX ✨`,
        ``,
        `Peça produzida em impressão 3D de alta precisão (Bambu Lab), com ótimo acabamento, resistência e pronta para deixar seu espaço mais prático e bonito!`,
        ``,
        `✅ ESPECIFICAÇÕES:`,
        `• Produto: ${name}`,
        `• Material: ${mat} Premium`,
        `• Peso aproximado: ${Math.round(info.weight || 45)}g`,
        `• Cores disponíveis: ${colorsList}`,
        `• Prazo de produção: 1 a 2 dias úteis (envio bem embalado!)`,
        ``,
        `🧼 CUIDADOS COM A PEÇA:`,
        care,
        ``,
        `💬 Quer em outra cor ou tamanho personalizado? Chama no chat antes de finalizar o pedido!`,
        ``,
        `3DEMIX — Do digital ao real! 🚀`
      ].join('\n');
      return { title, desc, priceHint: `Preço sugerido Shopee: ${brl(info.shopeePrice)}` };
    }

    if (channel === 'ml') {
      // Mercado Livre limita títulos a 60 caracteres
      const cleanBase = name.replace(/\s*\([^)]*\)/g, '').trim();
      const title = `${cleanBase} 3D ${mat}`.slice(0, 60);
      const desc = [
        `${name} — Fabricação Própria 3DEMIX`,
        ``,
        `Produto fabricado sob demanda em impressora 3D de última geração, garantindo excelente encaixe, resistência e acabamento limpo.`,
        ``,
        `CARACTERÍSTICAS PRINCIPAIS:`,
        `- Material: ${mat} de alta qualidade`,
        `- Peso aproximado: ${Math.round(info.weight || 45)} gramas`,
        `- Cores disponíveis em estoque: ${colorsList}`,
        `- Fabricação própria e envio protegido contra impactos`,
        ``,
        `INFORMAÇÕES IMPORTANTES:`,
        care,
        `- Pequenas linhas características da impressão 3D garantem a autenticidade da fabricação aditiva.`,
        ``,
        `Ficou com alguma dúvida ou precisa de kit com mais unidades? Faça sua pergunta abaixo que respondemos rápido!`
      ].join('\n');
      return { title, desc, priceHint: `ML Clássico: ${brl(info.mlClassicPrice)} • ML Premium: ${brl(info.mlPremiumPrice)}` };
    }

    // Instagram / Reels
    const title = `🚀 ${name} — feito no capricho na 3DEMIX!`;
    const desc = [
      `Do digital ao real! 🔥`,
      `Olha o acabamento desse ${name} saindo direto da nossa impressora 3D em ${mat}!`,
      ``,
      `🎨 Fazemos na cor que combinar com o seu setup ou casa (${colorsList}).`,
      `💰 No Pix: ${brl(info.pixPrice)} | No Cartão: ${brl(info.cardPrice)}`,
      ``,
      `📲 Peça a sua pelo link da bio (3demix.com.br) ou chama no Direct!`,
      `Siga ${ig} para ver mais peças saindo da mesa todo dia! ✨`,
      ``,
      `#impressao3d #3demix #bambulab #impressao3dbrasil #presentecriativo #organizacao #setupgamer #decoracao3d #feitoem3d`
    ].join('\n');
    return { title, desc, priceHint: `Pix: ${brl(info.pixPrice)} • Cartão: ${brl(info.cardPrice)}` };
  }

  function renderAdModalContent() {
    if (!activeAdProduct) return;
    ['shopee', 'ml', 'instagram'].forEach((ch) => {
      const btn = document.getElementById('adTab-' + ch);
      if (!btn) return;
      const active = ch === activeAdChannel;
      btn.className = active
        ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer transition'
        : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer transition';
    });

    const copy = buildAdCopy(activeAdProduct, activeAdChannel);
    const titleEl = document.getElementById('adTitleOut');
    const descEl = document.getElementById('adDescOut');
    const hintEl = document.getElementById('adPriceHint');
    const lenEl = document.getElementById('adTitleLen');
    if (titleEl) titleEl.value = copy.title;
    if (descEl) descEl.value = copy.desc;
    if (hintEl) hintEl.textContent = copy.priceHint;
    if (lenEl) lenEl.textContent = `${copy.title.length} caracteres`;
  }

  // =========================================================================
  // ORÇAMENTO PROFISSIONAL EM PDF (A4 3DEMIX)
  // =========================================================================
  function renderQuotePdfItems() {
    const list = document.getElementById('qpdfItemsList');
    const totalEl = document.getElementById('qpdfTotalVal');
    if (!list) return;

    if (quotePdfItems.length === 0) {
      list.innerHTML = `<div class="p-3 rounded-xl bg-[var(--secondary)] text-xs text-[var(--muted-foreground)] text-center">Adicione pelo menos 1 item acima para montar o orçamento.</div>`;
      if (totalEl) totalEl.textContent = brl(0);
      return;
    }

    const discount = Math.max(0, parseFloat(document.getElementById('qpdfDiscount')?.value) || 0);
    const subtotal = quotePdfItems.reduce((s, it) => s + (it.qty * it.unitPrice), 0);
    const total = Math.max(0, subtotal - discount);
    if (totalEl) totalEl.textContent = brl(total);

    list.innerHTML = quotePdfItems.map((it, idx) => `
      <div class="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs">
        <div class="col-span-12 sm:col-span-6 min-w-0">
          <input type="text" value="${esc(it.name)}" onchange="updateQuotePdfItem(${idx}, 'name', this.value)" class="w-full min-w-0 px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] font-semibold text-xs" />
        </div>
        <div class="col-span-4 sm:col-span-2">
          <input type="number" min="1" step="1" value="${it.qty}" onchange="updateQuotePdfItem(${idx}, 'qty', this.value)" class="w-full min-w-0 px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] tabular-nums text-center text-xs" />
        </div>
        <div class="col-span-6 sm:col-span-3">
          <input type="number" min="0" step="0.10" value="${Number(it.unitPrice).toFixed(2)}" onchange="updateQuotePdfItem(${idx}, 'unitPrice', this.value)" class="w-full min-w-0 px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] tabular-nums text-right font-bold text-xs" />
        </div>
        <div class="col-span-2 sm:col-span-1 text-right">
          <button type="button" onclick="removeQuotePdfItem(${idx})" class="text-[var(--error)] font-bold px-1 cursor-pointer">✕</button>
        </div>
      </div>
    `).join('');
  }

  if (typeof window !== 'undefined') {
    window.openAdGeneratorModal = function (prodId) {
      if (!window._getProductAdInfo) return;
      activeAdProduct = window._getProductAdInfo(prodId);
      if (!activeAdProduct) return;
      activeAdChannel = 'shopee';
      const titleHdr = document.getElementById('adModalProdName');
      if (titleHdr) titleHdr.textContent = activeAdProduct.name;
      renderAdModalContent();
      document.getElementById('adGeneratorModal').classList.remove('hidden');
    };

    window.closeAdGeneratorModal = function () {
      const m = document.getElementById('adGeneratorModal');
      if (m) m.classList.add('hidden');
    };

    window.switchAdChannel = function (ch) {
      activeAdChannel = ch;
      renderAdModalContent();
    };

    window.copyAdTitle = function () {
      const v = document.getElementById('adTitleOut')?.value || '';
      if (window.copyTextToClipboard) window.copyTextToClipboard(v, 'Título do anúncio copiado!');
    };

    window.copyAdDesc = function () {
      const v = document.getElementById('adDescOut')?.value || '';
      if (window.copyTextToClipboard) window.copyTextToClipboard(v, 'Descrição completa copiada!');
    };

    // ---- Orçamento PDF ----
    window.openQuotePdfModal = function (preselectedProdId) {
      const appState = window._getAppState ? window._getAppState() : { catalog: [], config: {} };
      const sel = document.getElementById('qpdfCatalogSelect');
      if (sel) {
        sel.innerHTML = (appState.catalog || []).map((p) => {
          const info = window._getProductAdInfo ? window._getProductAdInfo(p.id) : { pixPrice: 0 };
          return `<option value="${esc(p.id)}">${esc(p.name)} — ${brl(info.pixPrice)}</option>`;
        }).join('');
      }

      const pixKeyInput = document.getElementById('qpdfPixKey');
      if (pixKeyInput) pixKeyInput.value = (appState.config && appState.config.pixKey) || (appState.config && appState.config.whatsapp) || '';

      quotePdfItems = [];
      if (preselectedProdId === '__CALC__' && window._getCalcQuotePdfItem) {
        quotePdfItems.push(window._getCalcQuotePdfItem());
      } else if (preselectedProdId && window._getProductAdInfo) {
        const info = window._getProductAdInfo(preselectedProdId);
        if (info) quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice });
      } else if (appState.catalog && appState.catalog.length > 0 && window._getProductAdInfo) {
        const info = window._getProductAdInfo(appState.catalog[0].id);
        if (info) quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice });
      }

      renderQuotePdfItems();
      document.getElementById('quotePdfModal').classList.remove('hidden');
    };

    window.closeQuotePdfModal = function () {
      const m = document.getElementById('quotePdfModal');
      if (m) m.classList.add('hidden');
    };

    window.addCatalogItemToQuotePdf = function () {
      const prodId = document.getElementById('qpdfCatalogSelect')?.value;
      if (!prodId || !window._getProductAdInfo) return;
      const info = window._getProductAdInfo(prodId);
      if (!info) return;
      quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice });
      renderQuotePdfItems();
    };

    window.addCustomItemToQuotePdf = function () {
      quotePdfItems.push({ name: 'Peça Personalizada 3D', qty: 1, unitPrice: 35.00 });
      renderQuotePdfItems();
    };

    window.updateQuotePdfItem = function (idx, field, val) {
      if (!quotePdfItems[idx]) return;
      if (field === 'qty') quotePdfItems[idx].qty = Math.max(1, parseInt(val, 10) || 1);
      else if (field === 'unitPrice') quotePdfItems[idx].unitPrice = Math.max(0, parseFloat(val) || 0);
      else quotePdfItems[idx][field] = val;
      renderQuotePdfItems();
    };

    window.removeQuotePdfItem = function (idx) {
      quotePdfItems.splice(idx, 1);
      renderQuotePdfItems();
    };

    window.renderQuotePdfItems = renderQuotePdfItems;

    window.generateQuotePdf = function () {
      if (quotePdfItems.length === 0) {
        if (window.toast) window.toast('Adicione pelo menos 1 item ao orçamento.');
        return;
      }

      const appState = window._getAppState ? window._getAppState() : { config: {} };
      const client = (document.getElementById('qpdfClient')?.value || '').trim() || 'Cliente';
      const leadTime = (document.getElementById('qpdfLeadTime')?.value || '').trim() || '2 a 3 dias úteis';
      const validity = (document.getElementById('qpdfValidity')?.value || '').trim() || '7 dias';
      const pixKey = (document.getElementById('qpdfPixKey')?.value || '').trim();
      const notes = (document.getElementById('qpdfNotes')?.value || '').trim();
      const discount = Math.max(0, parseFloat(document.getElementById('qpdfDiscount')?.value) || 0);

      // Salva chave Pix na configuração da loja para reutilizar nos próximos orçamentos
      if (pixKey && window._savePixKeyConfig) window._savePixKeyConfig(pixKey);

      const subtotal = quotePdfItems.reduce((s, it) => s + (it.qty * it.unitPrice), 0);
      const total = Math.max(0, subtotal - discount);
      const today = new Date().toLocaleDateString('pt-BR');
      const quoteNum = `3DM-${String(Date.now()).slice(-5)}`;
      const wa = (appState.config && appState.config.whatsapp) || '';
      const ig = (appState.config && appState.config.instagram) || '@3demix';

      const rowsHtml = quotePdfItems.map((it, idx) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;color:#4A5179;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;font-weight:700;color:#050B3A;">${esc(it.name)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;text-align:center;">${it.qty}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;text-align:right;">${brl(it.unitPrice)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;text-align:right;font-weight:800;color:#050B3A;">${brl(it.qty * it.unitPrice)}</td>
        </tr>
      `).join('');

      const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Orçamento ${quoteNum} — 3DEMIX</title>
  <style>
    @font-face { font-family:'Montserrat'; src:url('/marca/montserrat-latin.woff2') format('woff2'); font-weight:400 900; }
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: 'Montserrat', 'Segoe UI', Arial, sans-serif; color: #050B3A; background: #fff; font-size: 12px; }
    .hdr { background: linear-gradient(135deg, #050B3A 0%, #0A3FD6 100%); color: #fff; padding: 22px 26px; border-radius: 14px; display: flex; justify-content: space-between; align-items: center; gap: 16px; border-bottom: 4px solid #00E5FF; }
    .hdr img { height: 42px; width: auto; }
    .meta { text-align: right; font-size: 11px; line-height: 1.5; }
    .meta strong { color: #00E5FF; font-size: 14px; display: block; }
    .box-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 18px 0; }
    .box { background: #F2F5FB; border: 1px solid #DBE1F0; border-radius: 12px; padding: 12px 14px; line-height: 1.5; }
    .box h4 { margin: 0 0 4px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #0A3FD6; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #050B3A; color: #fff; padding: 9px 8px; font-size: 11px; text-align: left; }
    th:first-child { border-radius: 8px 0 0 0; }
    th:last-child { border-radius: 0 8px 0 0; }
    .totals { margin-top: 14px; display: flex; justify-content: flex-end; }
    .totals-box { width: 260px; background: #F2F5FB; border: 1px solid #DBE1F0; border-radius: 12px; padding: 12px 14px; }
    .t-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 12px; }
    .t-final { border-top: 2px solid #0A3FD6; margin-top: 6px; padding-top: 8px; font-size: 16px; font-weight: 900; color: #0A3FD6; }
    .pix-card { margin-top: 18px; padding: 14px 16px; border-radius: 12px; background: #050B3A; color: #fff; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #DBE1F0; display: flex; justify-content: space-between; font-size: 10.5px; color: #4A5179; }
    .no-print { display: flex; justify-content: flex-end; padding: 10px 14px; background: #F2F5FB; border-bottom: 1px solid #DBE1F0; }
    .no-print button { background: #0A3FD6; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-weight: 700; cursor: pointer; }
    @media print { .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()">🖨️ Salvar PDF / Imprimir</button>
  </div>
  <div style="padding: 16px;">
    <div class="hdr">
      <div>
        <img src="/marca/logo-branco-ciano.webp" alt="3DEMIX" />
        <div style="font-size:11px;opacity:0.9;margin-top:4px;">Impressão 3D • Do digital ao real!</div>
      </div>
      <div class="meta">
        <strong>ORÇAMENTO ${quoteNum}</strong>
        <div>Data: ${today}</div>
        <div>Validade: ${esc(validity)}</div>
      </div>
    </div>

    <div class="box-row">
      <div class="box">
        <h4>Cliente</h4>
        <div style="font-size:14px;font-weight:800;">${esc(client)}</div>
      </div>
      <div class="box">
        <h4>Produção &amp; Entrega</h4>
        <div>Prazo estimado: <strong>${esc(leadTime)}</strong></div>
        <div>Catálogo online: <strong>3demix.com.br</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:36px;">#</th>
          <th>Descrição da Peça</th>
          <th style="width:55px;text-align:center;">Qtd</th>
          <th style="width:95px;text-align:right;">Unitário</th>
          <th style="width:105px;text-align:right;">Subtotal</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div class="totals-box">
        <div class="t-row"><span>Subtotal</span><strong>${brl(subtotal)}</strong></div>
        ${discount > 0 ? `<div class="t-row" style="color:#059669;"><span>Desconto</span><strong>-${brl(discount)}</strong></div>` : ''}
        <div class="t-row t-final"><span>Total</span><span>${brl(total)}</span></div>
      </div>
    </div>

    ${notes ? `<div class="box" style="margin-top:14px;"><h4>Observações</h4><div>${esc(notes)}</div></div>` : ''}

    <div class="pix-card">
      <div>
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:#00E5FF;font-weight:800;">Pagamento facilitado via Pix</div>
        <div style="font-size:13px;font-weight:700;margin-top:3px;">${pixKey ? 'Chave Pix: ' + esc(pixKey) : 'Consulte nossa chave Pix ou link de cartão no WhatsApp'}</div>
      </div>
      <div style="text-align:right;font-size:11px;">
        <div style="font-weight:800;color:#00E5FF;">3demix.com.br</div>
        <div>${[ig, wa ? 'WhatsApp: ' + wa : ''].filter(Boolean).map(esc).join(' • ')}</div>
      </div>
    </div>

    <div class="footer">
      <span><strong>3DEMIX — Impressão 3D</strong> • Peças sob demanda em alta precisão</span>
      <span>Orçamento gerado em ${today}</span>
    </div>
  </div>
  <script>setTimeout(function(){ window.print(); }, 350);<\/script>
</body>
</html>`;

      const win = window.open('', '_blank', 'width=900,height=760');
      if (win) {
        win.document.open();
        win.document.write(html);
        win.document.close();
        window.closeQuotePdfModal();
      } else if (window.toast) {
        window.toast('Libere pop-ups no navegador para gerar o PDF do orçamento.');
      }
    };
  }

  globalThis.SalesTools = { buildAdCopy };
})();
