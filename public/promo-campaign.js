// =========================================================================
// DIVULGAÇÃO & PROMOÇÕES — 3DEMIX (WhatsApp Robô c/ Arte + E-mail Visual)
// =========================================================================
(function () {
  const MAX_WHATSAPP_BATCH = 25;
  const MAX_PROMO_PRODUCTS = 3;
  const STORE_URL = 'https://3demix.com.br';

  const PROMO_TEMPLATES = {
    loja: {
      badge: 'CONHEÇA A 3DEMIX',
      headline: 'Peças em Impressão 3D com acabamento profissional!',
      message: 'Passando para te apresentar nossa loja online oficial! Lá você confere todo o catálogo com fotos, cores disponíveis, cálculo de frete na hora e pagamento facilitado no PIX.',
    },
    promo: {
      badge: 'PROMOÇÃO DA SEMANA',
      headline: 'Oferta especial no PIX por tempo limitado!',
      message: 'Separamos algumas peças do nosso catálogo com condição especial no PIX para esta semana. Aproveite antes que acabe o lote de produção!',
    },
    novidade: {
      badge: 'NOVIDADES NO CATÁLOGO',
      headline: 'Acabaram de chegar novas peças 3D na loja!',
      message: 'Atualizamos nosso catálogo com novos modelos práticos para casa, escritório e setup. Confira os lançamentos e escolha a sua cor favorita!',
    },
    sobmedida: {
      badge: 'PROJETOS SOB MEDIDA',
      headline: 'Precisa de uma peça personalizada ou em lote?',
      message: 'Além do nosso catálogo pronto, fazemos peças personalizadas, suportes exclusivos e brindes com a sua marca em impressão 3D. Me chame aqui para um orçamento rápido!',
    },
  };

  let promoChannel = 'whatsapp';
  let promoSource = 'customers';
  let selectedProductIds = new Set();
  let selectedAudienceIds = new Set();
  let cachedBannerDataUrl = '';
  let bannerRenderToken = 0;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getStoreMeta() {
    const cfg = (typeof state !== 'undefined' && state && state.config) ? state.config : {};
    const rawWa = String(cfg.whatsapp || '31992736324').replace(/\D/g, '');
    const waDisplay = rawWa.length >= 10
      ? `(${rawWa.slice(-11, -9) || rawWa.slice(0, 2)}) ${rawWa.slice(-9, -4)}-${rawWa.slice(-4)}`
      : '(31) 99273-6324';
    return {
      waDigits: rawWa.startsWith('55') ? rawWa : `55${rawWa}`,
      waDisplay,
      ig: 'em manutenção',
    };
  }

  function getCatalogProductsWithPrice() {
    const list = (typeof state !== 'undefined' && state && Array.isArray(state.catalog)) ? state.catalog : [];
    const pixCh = (state.config && Array.isArray(state.config.channels))
      ? (state.config.channels.find((c) => c.id === 'pix') || state.config.channels[0])
      : null;

    return list.filter((p) => !p.hiddenFromVitrine).map((p) => {
      let pixPrice = 0;
      if (typeof computeCosts === 'function' && typeof computeChannelPrice === 'function' && pixCh) {
        const c = computeCosts(p);
        pixPrice = computeChannelPrice(c.total, pixCh, p.margin).price || 0;
      }
      const img = typeof getProductImage === 'function' ? getProductImage(p) : '';
      return { id: p.id, name: p.name, pixPrice, img };
    });
  }

  function getSelectedProducts() {
    const all = getCatalogProductsWithPrice();
    return all.filter((p) => selectedProductIds.has(p.id)).slice(0, MAX_PROMO_PRODUCTS);
  }

  function getCustomersForChannel() {
    if (promoSource === 'prospects') {
      if (typeof pruneProspectsAgainstCustomers === 'function') pruneProspectsAgainstCustomers();
      const pros = (typeof state !== 'undefined' && state && Array.isArray(state.prospects)) ? state.prospects : [];
      const active = pros.filter((p) => p.status !== 'bloqueado');
      if (promoChannel === 'email') {
        return active.filter((p) => String(p.email || '').includes('@'));
      }
      return active.filter((p) => String(p.phone || '').replace(/\D/g, '').length >= 10);
    }
    const list = (typeof state !== 'undefined' && state && Array.isArray(state.customers)) ? state.customers : [];
    if (promoChannel === 'email') {
      return list.filter((c) => String(c.email || '').includes('@'));
    }
    return list.filter((c) => String(c.phone || '').replace(/\D/g, '').length >= 10);
  }

  function buildWhatsAppSignature(meta) {
    return [
      '━━━━━━━━━━━━━━━',
      '🔷 *3DEMIX Impressão 3D*',
      `🌐 Loja: ${STORE_URL}`,
      `📸 Instagram: ${meta.ig}`,
      `💬 WhatsApp: ${meta.waDisplay}`,
    ].join('\n');
  }

  function buildWhatsAppMessage(firstName) {
    const headline = (document.getElementById('promoHeadline')?.value || '').trim();
    const body = (document.getElementById('promoMessage')?.value || '').trim();
    const prods = getSelectedProducts();
    const meta = getStoreMeta();
    const greeting = firstName ? `Olá, *${firstName}*! 👋` : 'Olá! 👋';

    const parts = [greeting];
    if (headline) parts.push(`*${headline}*`);
    if (body) parts.push(body);
    if (prods.length > 0) {
      const lines = prods.map((p) => `• *${p.name}* — ${typeof brl === 'function' ? brl(p.pixPrice) : `R$ ${p.pixPrice.toFixed(2)}`} no PIX`);
      parts.push(`🛍️ *Destaques na loja:*\n${lines.join('\n')}`);
    }
    parts.push(`👉 Acesse agora: ${STORE_URL}`);
    parts.push(buildWhatsAppSignature(meta));
    return parts.join('\n\n');
  }

  function loadImgAttempt(src, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), timeoutMs);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  async function loadImgSafe(src) {
    if (!src) return null;
    const direct = await loadImgAttempt(src, 4500);
    if (direct) return direct;
    if (/^https?:\/\//i.test(src)) {
      const proxied = `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=500&output=jpg`;
      return await loadImgAttempt(proxied, 5500);
    }
    return null;
  }

  function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    return lines;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderPromoBannerCanvas() {
    const token = ++bannerRenderToken;
    const includeBanner = document.getElementById('promoIncludeBanner')?.checked !== false;
    const previewBox = document.getElementById('promoBannerPreviewBox');
    const previewImg = document.getElementById('promoBannerPreviewImg');
    if (!includeBanner) {
      cachedBannerDataUrl = '';
      if (previewBox) previewBox.classList.add('hidden');
      return;
    }
    if (previewBox) previewBox.classList.remove('hidden');

    const tplId = document.getElementById('promoTemplateSelect')?.value || 'loja';
    const badgeText = (PROMO_TEMPLATES[tplId]?.badge || '3DEMIX').toUpperCase();
    const headline = (document.getElementById('promoHeadline')?.value || 'Peças em Impressão 3D').trim();
    const prods = getSelectedProducts();
    const meta = getStoreMeta();

    const W = 1080;
    const H = 720;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Fundo degradê 3DEMIX
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#050B3A');
    bg.addColorStop(0.6, '#0A3FD6');
    bg.addColorStop(1, '#061354');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Brilho ciano decorativo
    const glow = ctx.createRadialGradient(W * 0.88, H * 0.14, 10, W * 0.88, H * 0.14, 340);
    glow.addColorStop(0, 'rgba(0, 229, 255, 0.25)');
    glow.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Carrega logo, ícone fallback e fotos em paralelo
    const [logoImg, iconImg, ...prodImgs] = await Promise.all([
      loadImgSafe('/marca/logo-branco-ciano.webp'),
      loadImgSafe('/marca/icone-192.png'),
      ...prods.map((p) => loadImgSafe(p.img)),
    ]);
    if (token !== bannerRenderToken) return;

    // Cabeçalho: Logo + Selo
    if (logoImg) {
      const targetH = 54;
      const targetW = (logoImg.width / logoImg.height) * targetH;
      ctx.drawImage(logoImg, 56, 44, targetW, targetH);
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('3DEMIX', 56, 82);
    }

    ctx.font = 'bold 20px sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 40;
    roundRectPath(ctx, W - 56 - badgeW, 50, badgeW, 42, 21);
    ctx.fillStyle = '#00E5FF';
    ctx.fill();
    ctx.fillStyle = '#050B3A';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, W - 56 - badgeW / 2, 78);
    ctx.textAlign = 'left';

    // Título principal
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px sans-serif';
    const titleLines = wrapCanvasLines(ctx, headline, W - 112, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, 56, 158 + idx * 48);
    });

    const contentTop = 175 + titleLines.length * 46;
    const footerTop = H - 86;

    if (prods.length > 0) {
      const gap = 22;
      const availW = W - 112 - gap * (prods.length - 1);
      const cardW = availW / prods.length;
      const cardH = footerTop - contentTop - 20;

      prods.forEach((prod, i) => {
        const cx = 56 + i * (cardW + gap);
        const cy = contentTop;
        roundRectPath(ctx, cx, cy, cardW, cardH, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        const img = prodImgs[i] || iconImg;
        const imgBoxH = cardH - 115;
        if (img) {
          const pad = prodImgs[i] ? 14 : 44;
          const maxW = cardW - pad * 2;
          const maxH = imgBoxH - pad * 2;
          const ratio = Math.min(maxW / img.width, maxH / img.height);
          const dw = img.width * ratio;
          const dh = img.height * ratio;
          ctx.drawImage(img, cx + (cardW - dw) / 2, cy + pad + (maxH - dh) / 2, dw, dh);
        }

        ctx.fillStyle = '#050B3A';
        ctx.font = 'bold 21px sans-serif';
        const pLines = wrapCanvasLines(ctx, prod.name, cardW - 28, 2);
        pLines.forEach((ln, li) => {
          ctx.fillText(ln, cx + 14, cy + imgBoxH + 22 + li * 25);
        });

        const priceStr = `${typeof brl === 'function' ? brl(prod.pixPrice) : `R$ ${prod.pixPrice.toFixed(2)}`} no PIX`;
        ctx.fillStyle = '#059669';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(priceStr, cx + 14, cy + cardH - 18);
      });
    } else {
      // Cartão institucional da vitrine 3demix.com.br
      roundRectPath(ctx, 56, contentTop, W - 112, footerTop - contentTop - 20, 22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const bullets = [
        '✅  Catálogo completo com fotos reais e cores disponíveis',
        '⚡  Pagamento rápido no PIX com QR Code e Copia e Cola',
        '📦  Cálculo de frete na hora e envio para todo o Brasil',
        '🎨  Projetos personalizados e brindes sob medida em 3D',
      ];
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px sans-serif';
      bullets.forEach((b, idx) => {
        ctx.fillText(b, 92, contentTop + 68 + idx * 54);
      });
    }

    // Rodapé / Assinatura visual
    ctx.fillStyle = 'rgba(5, 11, 58, 0.72)';
    ctx.fillRect(0, footerTop, W, H - footerTop);
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(0, footerTop, W, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🌐 3demix.com.br    •    📸 ${meta.ig}    •    💬 WhatsApp ${meta.waDisplay}`, W / 2, footerTop + 52);
    ctx.textAlign = 'left';

    cachedBannerDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    if (previewImg) previewImg.src = cachedBannerDataUrl;
  }

  function buildPromoEmailHtml() {
    const tplId = document.getElementById('promoTemplateSelect')?.value || 'loja';
    const badgeText = PROMO_TEMPLATES[tplId]?.badge || '3DEMIX';
    const headline = (document.getElementById('promoHeadline')?.value || '').trim();
    const body = (document.getElementById('promoMessage')?.value || '').trim();
    const prods = getSelectedProducts();
    const meta = getStoreMeta();

    const prodCardsHtml = prods.length > 0 ? `
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;">
        <tr>
          ${prods.map((p) => {
            const imgSrc = (p.img && p.img.startsWith('http')) ? p.img : `${STORE_URL}/marca/icone-192.png`;
            const priceTxt = typeof brl === 'function' ? brl(p.pixPrice) : `R$ ${p.pixPrice.toFixed(2)}`;
            return `
              <td width="${Math.floor(100 / prods.length)}%" valign="top" style="padding:6px;">
                <div style="border:1px solid #dbe1f0;border-radius:12px;padding:10px;background:#ffffff;text-align:center;">
                  <img src="${esc(imgSrc)}" alt="${esc(p.name)}" style="width:100%;max-width:160px;height:120px;object-fit:contain;border-radius:8px;" />
                  <div style="font-size:13px;font-weight:700;color:#050B3A;margin:8px 0 4px;">${esc(p.name)}</div>
                  <div style="font-size:14px;font-weight:800;color:#059669;">${esc(priceTxt)} no PIX</div>
                </div>
              </td>
            `;
          }).join('')}
        </tr>
      </table>
    ` : '';

    return `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;border:1px solid #dbe1f0;border-radius:16px;overflow:hidden;color:#0f172a;">
        <div style="background:linear-gradient(135deg,#050B3A 0%,#0A3FD6 100%);padding:18px 24px;display:flex;align-items:center;justify-content:space-between;">
          <img src="${STORE_URL}/marca/logo-branco-ciano.webp" alt="3DEMIX" height="28" style="height:28px;width:auto;" />
          <span style="background:#00E5FF;color:#050B3A;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;">${esc(badgeText)}</span>
        </div>
        <div style="padding:24px;background:#ffffff;">
          <h2 style="margin:0 0 12px;font-size:20px;color:#050B3A;line-height:1.3;">${esc(headline)}</h2>
          <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">${esc(body).replace(/\n/g, '<br>')}</p>
          ${prodCardsHtml}
          <div style="text-align:center;margin:22px 0 8px;">
            <a href="${STORE_URL}" target="_blank" rel="noopener" style="display:inline-block;background:#0A3FD6;color:#ffffff;text-decoration:none;font-weight:800;font-size:14px;padding:12px 26px;border-radius:12px;">🛍️ Conhecer a Loja ${STORE_URL.replace('https://', '')}</a>
          </div>
        </div>
        <div style="background:#050B3A;color:#e2e8f0;padding:18px 24px;font-size:12px;line-height:1.6;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td valign="middle">
                <strong style="color:#00E5FF;font-size:13px;">3DEMIX — Impressão 3D Profissional</strong><br/>
                Belo Horizonte / MG • Envio para todo o Brasil<br/>
                🌐 <a href="${STORE_URL}" style="color:#ffffff;">${STORE_URL}</a> &nbsp;|&nbsp; 📸 ${esc(meta.ig)} &nbsp;|&nbsp; 💬 ${esc(meta.waDisplay)}
              </td>
            </tr>
          </table>
        </div>
      </div>
    `;
  }

  function renderPromoProductsList() {
    const wrap = document.getElementById('promoProductsList');
    const countEl = document.getElementById('promoProdCountLabel');
    if (!wrap) return;
    const prods = getCatalogProductsWithPrice();
    if (countEl) countEl.textContent = `${selectedProductIds.size}/${MAX_PROMO_PRODUCTS} selecionados`;

    if (prods.length === 0) {
      wrap.innerHTML = '<div class="text-[11px] text-[var(--muted-foreground)] py-2 text-center">Nenhum produto visível no catálogo.</div>';
      return;
    }

    wrap.innerHTML = prods.map((p) => {
      const checked = selectedProductIds.has(p.id);
      const priceTxt = typeof brl === 'function' ? brl(p.pixPrice) : `R$ ${p.pixPrice.toFixed(2)}`;
      return `
        <label class="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--secondary)] cursor-pointer">
          <span class="flex items-center gap-2 min-w-0">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePromoProduct('${p.id}', this.checked)" class="w-3.5 h-3.5 accent-[var(--primary)] shrink-0" />
            <span class="truncate font-semibold">${esc(p.name)}</span>
          </span>
          <span class="font-bold text-[var(--success)] shrink-0 tabular-nums">${esc(priceTxt)}</span>
        </label>
      `;
    }).join('');
  }

  window.togglePromoProduct = function (prodId, isChecked) {
    if (isChecked) {
      if (selectedProductIds.size >= MAX_PROMO_PRODUCTS) {
        if (typeof toast === 'function') toast(`Escolha no máximo ${MAX_PROMO_PRODUCTS} produtos por campanha.`);
        renderPromoProductsList();
        return;
      }
      selectedProductIds.add(prodId);
    } else {
      selectedProductIds.delete(prodId);
    }
    renderPromoProductsList();
    window.refreshPromoPreview();
  };

  window.renderPromoAudienceList = function () {
    const wrap = document.getElementById('promoAudienceList');
    const infoEl = document.getElementById('promoAudienceInfo');
    const titleEl = document.getElementById('promoAudienceTitle');
    if (!wrap) return;

    const q = (document.getElementById('promoAudienceSearch')?.value || '').trim().toLowerCase();
    const eligible = getCustomersForChannel();
    const filtered = q
      ? eligible.filter((c) => `${c.name} ${c.phone || ''} ${c.email || ''}`.toLowerCase().includes(q))
      : eligible;

    if (titleEl) {
      const noun = promoSource === 'prospects' ? 'Contatos da Agenda' : 'Clientes';
      titleEl.textContent = promoChannel === 'email'
        ? `📧 ${noun} com E-mail (${eligible.length})`
        : `💬 ${noun} com WhatsApp (${eligible.length})`;
    }

    if (filtered.length === 0) {
      wrap.innerHTML = `<div class="text-[11px] text-[var(--muted-foreground)] py-3 text-center">${
        promoSource === 'prospects'
          ? 'Nenhum contato elegível na Agenda de Divulgação. Importe sua agenda (.vcf/.csv) na aba Clientes → Agenda de Divulgação.'
          : (promoChannel === 'email'
            ? 'Nenhum cliente com e-mail cadastrado. Edite um cliente na aba Clientes para adicionar o e-mail.'
            : 'Nenhum cliente com WhatsApp cadastrado.')
      }</div>`;
    } else {
      wrap.innerHTML = filtered.map((c) => {
        const checked = selectedAudienceIds.has(c.id);
        const contact = promoChannel === 'email' ? c.email : c.phone;
        const badge = promoSource === 'prospects'
          ? (c.status === 'divulgado' ? ' ✅' : ' 🆕')
          : '';
        return `
          <label class="flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-[var(--secondary)] cursor-pointer text-[11px]">
            <span class="flex items-center gap-2 min-w-0">
              <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePromoAudience('${c.id}', this.checked)" class="w-3.5 h-3.5 accent-[var(--primary)] shrink-0" />
              <span class="font-semibold truncate">${esc(c.name)}${badge}</span>
            </span>
            <span class="text-[var(--muted-foreground)] truncate max-w-[160px]">${esc(contact)}</span>
          </label>
        `;
      }).join('');
    }

    const selCount = eligible.filter((c) => selectedAudienceIds.has(c.id)).length;
    if (infoEl) {
      if (promoChannel === 'whatsapp') {
        const mins = Math.max(1, Math.round((selCount * 30) / 60));
        infoEl.textContent = selCount > 0
          ? `${selCount} selecionado(s) • tempo estimado na fila segura: ~${mins} min.`
          : 'Marque quem vai receber pelo robô.';
      } else {
        infoEl.textContent = selCount > 0
          ? `${selCount} e-mail(s) selecionado(s) para copiar em Cco.`
          : 'Marque os contatos para montar a lista Cco (ou copie só o visual do e-mail).';
      }
    }
  };

  window.togglePromoAudience = function (custId, isChecked) {
    if (isChecked) selectedAudienceIds.add(custId);
    else selectedAudienceIds.delete(custId);
    window.renderPromoAudienceList();
  };

  window.selectFreshPromoProspects = function () {
    const eligible = getCustomersForChannel().filter((p) => p.status !== 'divulgado');
    selectedAudienceIds.clear();
    eligible.slice(0, 15).forEach((p) => selectedAudienceIds.add(p.id));
    if (eligible.length === 0 && typeof toast === 'function') {
      toast('Todos os contatos da Agenda já receberam divulgação!');
    }
    window.renderPromoAudienceList();
  };

  window.switchPromoSource = function (source) {
    promoSource = source === 'prospects' ? 'prospects' : 'customers';
    const isPros = promoSource === 'prospects';
    const bC = document.getElementById('promoSourceBtn-customers');
    const bP = document.getElementById('promoSourceBtn-prospects');
    if (bC) bC.className = `flex-1 px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${!isPros ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)]'}`;
    if (bP) bP.className = `flex-1 px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${isPros ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)]'}`;
    document.getElementById('promoSelectFreshBtn')?.classList.toggle('hidden', !isPros);
    if (isPros) window.selectFreshPromoProspects();
    else window.selectAllPromoAudience();
  };

  window.selectAllPromoAudience = function () {
    const eligible = getCustomersForChannel();
    const limit = promoChannel === 'whatsapp' ? MAX_WHATSAPP_BATCH : eligible.length;
    selectedAudienceIds.clear();
    eligible.slice(0, limit).forEach((c) => selectedAudienceIds.add(c.id));
    if (promoChannel === 'whatsapp' && eligible.length > MAX_WHATSAPP_BATCH && typeof toast === 'function') {
      toast(`Selecionados os primeiros ${MAX_WHATSAPP_BATCH} (limite seguro por lote).`);
    }
    window.renderPromoAudienceList();
  };

  window.clearPromoAudience = function () {
    selectedAudienceIds.clear();
    window.renderPromoAudienceList();
  };

  window.switchPromoChannel = function (channel) {
    promoChannel = channel === 'email' ? 'email' : 'whatsapp';
    const isWa = promoChannel === 'whatsapp';

    const btnWa = document.getElementById('promoTabBtn-whatsapp');
    const btnEm = document.getElementById('promoTabBtn-email');
    if (btnWa) btnWa.className = `px-3.5 py-2 rounded-xl text-xs cursor-pointer ${isWa ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)]'}`;
    if (btnEm) btnEm.className = `px-3.5 py-2 rounded-xl text-xs cursor-pointer ${!isWa ? 'font-bold bg-[var(--primary)] text-[var(--primary-foreground)]' : 'font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)]'}`;

    document.getElementById('promoBannerOptWrap')?.classList.toggle('hidden', !isWa);
    document.getElementById('promoPreviewWhatsappWrap')?.classList.toggle('hidden', !isWa);
    document.getElementById('promoActionsWhatsapp')?.classList.toggle('hidden', !isWa);
    document.getElementById('promoPreviewEmailWrap')?.classList.toggle('hidden', isWa);
    document.getElementById('promoActionsEmail')?.classList.toggle('hidden', isWa);

    window.renderPromoAudienceList();
    window.refreshPromoPreview();
  };

  window.applyPromoTemplate = function (tplId) {
    const tpl = PROMO_TEMPLATES[tplId] || PROMO_TEMPLATES.loja;
    const hEl = document.getElementById('promoHeadline');
    const mEl = document.getElementById('promoMessage');
    if (hEl) hEl.value = tpl.headline;
    if (mEl) mEl.value = tpl.message;
    window.refreshPromoPreview();
  };

  window.refreshPromoPreview = function () {
    const waPreview = document.getElementById('promoWaTextPreview');
    if (waPreview) waPreview.textContent = buildWhatsAppMessage('Maria');

    const emailPreview = document.getElementById('promoEmailHtmlPreview');
    if (emailPreview) emailPreview.innerHTML = buildPromoEmailHtml();

    if (promoChannel === 'whatsapp') {
      renderPromoBannerCanvas();
    }
  };

  window.openPromoCampaignModal = function (initialSource) {
    const modal = document.getElementById('promoCampaignModal');
    if (!modal) return;
    if (!document.getElementById('promoHeadline')?.value) {
      window.applyPromoTemplate('loja');
    }
    renderPromoProductsList();
    window.switchPromoSource(initialSource === 'prospects' ? 'prospects' : 'customers');
    window.switchPromoChannel(promoChannel);
    modal.classList.remove('hidden');
  };

  window.closePromoCampaignModal = function () {
    document.getElementById('promoCampaignModal')?.classList.add('hidden');
  };

  window.sendPromoWhatsappCampaign = async function () {
    if (!window._enqueueInternalWhatsApp || !window._isSignedIn) {
      if (typeof toast === 'function') toast('Faça login no Painel para enfileirar envios no robô.');
      return;
    }
    const targets = getCustomersForChannel().filter((c) => selectedAudienceIds.has(c.id));
    if (targets.length === 0) {
      if (typeof toast === 'function') toast('Selecione pelo menos 1 contato com WhatsApp.');
      return;
    }
    if (targets.length > MAX_WHATSAPP_BATCH) {
      if (typeof toast === 'function') toast(`Para proteger seu WhatsApp, envie no máximo ${MAX_WHATSAPP_BATCH} por lote.`);
      return;
    }

    const includeBanner = document.getElementById('promoIncludeBanner')?.checked !== false;
    if (includeBanner && !cachedBannerDataUrl) await renderPromoBannerCanvas();
    const mediaBase64 = includeBanner && cachedBannerDataUrl && cachedBannerDataUrl.includes(',')
      ? cachedBannerDataUrl.split(',')[1]
      : '';

    const headline = (document.getElementById('promoHeadline')?.value || 'Novidades 3DEMIX').trim();
    if (!confirm(`Enfileirar ${targets.length} mensagem(ns) promocional(is) para o robô enviar no privado (pausa automática de 20–40s entre cada)?`)) {
      return;
    }

    const btn = document.getElementById('btnSendPromoWhatsapp');
    if (btn) btn.disabled = true;
    try {
      const batchId = Date.now().toString(36);
      let queuedCount = 0;
      const queuedIds = [];
      for (let i = 0; i < targets.length; i += 1) {
        const c = targets[i];
        const digits = String(c.phone || '').replace(/\D/g, '');
        if (digits.length < 10) continue;
        const targetPhone = digits.startsWith('55') ? digits : `55${digits}`;
        const firstName = String(c.name || '').trim().split(/\s+/)[0] || '';
        const msg = buildWhatsAppMessage(firstName);
        const ok = await window._enqueueInternalWhatsApp({
          draftId: `wa_promo_${batchId}_${i}_${digits.slice(-6)}`,
          targetType: 'private',
          targetPhone,
          targetName: c.name || 'Cliente 3DEMIX',
          title: `📣 Campanha: ${headline.slice(0, 60)}`,
          message: msg,
          stage: 'campanha',
          mediaBase64,
          mediaMimeType: mediaBase64 ? 'image/jpeg' : '',
          mediaFilename: mediaBase64 ? '3DEMIX_Promocao.jpg' : '',
        });
        if (ok !== false) {
          queuedCount += 1;
          queuedIds.push(c.id);
        }
      }
      if (queuedCount === 0) {
        if (typeof toast === 'function') toast('Não foi possível gravar na fila do robô. Recarregue o Painel (Ctrl+F5) e tente novamente.');
        return;
      }
      if (promoSource === 'prospects' && typeof state !== 'undefined' && Array.isArray(state.prospects)) {
        const nowTs = Date.now();
        state.prospects.forEach((p) => {
          if (queuedIds.includes(p.id)) {
            p.status = 'divulgado';
            p.lastContactAt = nowTs;
          }
        });
        if (typeof persist === 'function') persist();
        if (typeof renderProspectsList === 'function') renderProspectsList();
      }
      if (window.logAudit) window.logAudit('create', 'Clientes', `Enviou campanha WhatsApp "${headline}" para ${queuedCount} ${promoSource === 'prospects' ? 'contato(s) da Agenda' : 'cliente(s)'}`);
      if (typeof toast === 'function') toast(`🚀 ${queuedCount} envio(s) na fila do robô! Ele vai disparar com segurança.`);
      window.closePromoCampaignModal();
    } catch (err) {
      console.error('Erro ao enfileirar campanha:', err);
      if (typeof toast === 'function') toast('Erro ao enfileirar campanha no robô.');
    } finally {
      if (btn) btn.disabled = false;
    }
  };

  window.copyPromoEmailHtml = async function () {
    const html = buildPromoEmailHtml();
    const plain = buildWhatsAppMessage('');
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
        if (typeof toast === 'function') toast('E-mail visual copiado! Cole (Ctrl+V) direto no Gmail ou Outlook.');
        return;
      }
    } catch (_) { /* fallback abaixo */ }
    try {
      await navigator.clipboard.writeText(plain);
      if (typeof toast === 'function') toast('Texto do e-mail copiado!');
    } catch {
      if (typeof toast === 'function') toast('Não foi possível copiar automaticamente.');
    }
  };

  window.copyPromoEmailBcc = async function () {
    const emails = getCustomersForChannel()
      .filter((c) => selectedAudienceIds.has(c.id))
      .map((c) => String(c.email || '').trim())
      .filter(Boolean);
    if (emails.length === 0) {
      if (typeof toast === 'function') toast('Selecione pelo menos 1 cliente com e-mail.');
      return;
    }
    await navigator.clipboard.writeText(emails.join(', '));
    if (typeof toast === 'function') toast(`${emails.length} e-mail(s) copiado(s) para colar em Cco!`);
  };

  window.openPromoMailto = function () {
    const emails = getCustomersForChannel()
      .filter((c) => selectedAudienceIds.has(c.id))
      .map((c) => String(c.email || '').trim())
      .filter(Boolean);
    const subject = (document.getElementById('promoHeadline')?.value || 'Novidades 3DEMIX').trim();
    const body = buildWhatsAppMessage('').replace(/\*/g, '');
    const bcc = emails.join(',');
    window.location.href = `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
})();
