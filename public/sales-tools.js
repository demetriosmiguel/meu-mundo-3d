// 3DEMIX — Ferramentas de Vendas: Gerador de Anúncios (c/ Copiar Foto) + Orçamento Profissional em PDF & Imagem p/ WhatsApp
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

  function loadImageEl(src) {
    return new Promise((resolve, reject) => {
      if (!src) return reject(new Error('Sem imagem'));
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Não foi possível carregar a imagem'));
      img.src = src;
    });
  }

  async function imageSrcToPngBlob(src) {
    const img = await loadImageEl(src);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 400;
    canvas.height = img.naturalHeight || img.height || 400;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar PNG'))), 'image/png');
    });
  }

  async function copyPngBlobToClipboard(blob) {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return true;
    }
    return false;
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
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

    const photoBox = document.getElementById('adPhotoBox');
    const photoImg = document.getElementById('adPhotoImg');
    if (photoBox && photoImg) {
      if (activeAdProduct.image) {
        photoImg.src = activeAdProduct.image;
        photoBox.classList.remove('hidden');
      } else {
        photoImg.src = '';
        photoBox.classList.add('hidden');
      }
    }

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
  // ORÇAMENTO PROFISSIONAL: LISTA + PDF A4 + IMAGEM PNG PARA WHATSAPP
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
        <div class="col-span-12 sm:col-span-6 flex items-center gap-2 min-w-0">
          ${it.image
            ? `<img src="${esc(it.image)}" alt="" class="w-9 h-9 rounded-lg object-cover border border-[var(--border)] shrink-0" />`
            : `<div class="w-9 h-9 rounded-lg bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-center text-[10px] font-bold text-[var(--muted-foreground)] shrink-0">3D</div>`
          }
          <input type="text" value="${esc(it.name)}" onchange="updateQuotePdfItem(${idx}, 'name', this.value)" class="flex-1 min-w-0 px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] font-semibold text-xs" />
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

  function readQuoteFormData() {
    const appState = window._getAppState ? window._getAppState() : { config: {} };
    const client = (document.getElementById('qpdfClient')?.value || '').trim() || 'Cliente';
    const clientPhone = (document.getElementById('qpdfClientPhone')?.value || '').trim();
    const leadTime = (document.getElementById('qpdfLeadTime')?.value || '').trim() || '2 a 3 dias úteis';
    const validity = (document.getElementById('qpdfValidity')?.value || '').trim() || '7 dias';
    const pixKey = (document.getElementById('qpdfPixKey')?.value || '').trim();
    const notes = (document.getElementById('qpdfNotes')?.value || '').trim();
    const discount = Math.max(0, parseFloat(document.getElementById('qpdfDiscount')?.value) || 0);

    if (pixKey && window._savePixKeyConfig) window._savePixKeyConfig(pixKey);
    if (client && client !== 'Cliente' && window._saveCustomerFromQuote) {
      window._saveCustomerFromQuote(client, clientPhone);
    }

    const subtotal = quotePdfItems.reduce((s, it) => s + (it.qty * it.unitPrice), 0);
    const total = Math.max(0, subtotal - discount);
    return {
      client,
      clientPhone,
      leadTime,
      validity,
      pixKey,
      notes,
      discount,
      subtotal,
      total,
      today: new Date().toLocaleDateString('pt-BR'),
      quoteNum: `3DM-${String(Date.now()).slice(-5)}`,
      wa: (appState.config && appState.config.whatsapp) || '',
      ig: (appState.config && appState.config.instagram) || '@3demix'
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        if (lines.length === maxLines - 1) {
          let trimmed = current;
          while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
            trimmed = trimmed.slice(0, -1).trimEnd();
          }
          lines.push(`${trimmed}…`);
          current = '';
          break;
        }
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, maxLines);
  }

  async function renderQuoteImageBlob(q) {
    const W = 900;
    const pad = 40;
    const rowH = 74;
    const itemsH = Math.max(1, quotePdfItems.length) * rowH;
    const notesH = q.notes ? 84 : 0;
    const H = 370 + itemsH + 130 + notesH + 145;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Fundo branco limpo
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Cabeçalho gradiente 3DEMIX
    const grad = ctx.createLinearGradient(pad, pad, W - pad, pad + 110);
    grad.addColorStop(0, '#050B3A');
    grad.addColorStop(1, '#0A3FD6');
    drawRoundedRect(ctx, pad, pad, W - pad * 2, 118, 18);
    ctx.fillStyle = grad;
    ctx.fill();

    // Faixa ciano na base do cabeçalho
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(pad + 12, pad + 113, W - pad * 2 - 24, 5);

    // Logo oficial 3DEMIX no cabeçalho
    try {
      const logo = await loadImageEl('/marca/logo-branco-ciano.webp');
      const lh = 48;
      const lw = (logo.naturalWidth / logo.naturalHeight) * lh;
      ctx.drawImage(logo, pad + 26, pad + 20, lw, lh);
    } catch {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 32px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText('3DEMIX', pad + 26, pad + 56);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 13px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('Impressão 3D • Do digital ao real!', pad + 26, pad + 92);

    // Dados do orçamento à direita
    ctx.textAlign = 'right';
    ctx.fillStyle = '#00E5FF';
    ctx.font = '800 20px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(`ORÇAMENTO ${q.quoteNum}`, W - pad - 26, pad + 44);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 13px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(`Data: ${q.today}`, W - pad - 26, pad + 68);
    ctx.fillText(`Validade: ${q.validity}`, W - pad - 26, pad + 88);
    ctx.textAlign = 'left';

    // Caixas Cliente + Produção
    const boxY = pad + 138;
    const boxW = (W - pad * 2 - 16) / 2;
    drawRoundedRect(ctx, pad, boxY, boxW, 78, 14);
    ctx.fillStyle = '#F2F5FB';
    ctx.fill();
    ctx.strokeStyle = '#DBE1F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0A3FD6';
    ctx.font = '800 11px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('CLIENTE', pad + 18, boxY + 24);
    ctx.fillStyle = '#050B3A';
    ctx.font = '800 18px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(q.client.slice(0, 30), pad + 18, boxY + 52);

    const box2X = pad + boxW + 16;
    drawRoundedRect(ctx, box2X, boxY, boxW, 78, 14);
    ctx.fillStyle = '#F2F5FB';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0A3FD6';
    ctx.font = '800 11px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('PRODUÇÃO & ENTREGA', box2X + 18, boxY + 24);
    ctx.fillStyle = '#050B3A';
    ctx.font = '700 14px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(`Prazo estimado: ${q.leadTime}`, box2X + 18, boxY + 46);
    ctx.fillStyle = '#4A5179';
    ctx.font = '600 13px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('Catálogo online: 3demix.com.br', box2X + 18, boxY + 66);

    // Cabeçalho da Tabela
    let y = boxY + 98;
    drawRoundedRect(ctx, pad, y, W - pad * 2, 38, 10);
    ctx.fillStyle = '#050B3A';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('PEÇA / PRODUTO', pad + 18, y + 24);
    ctx.textAlign = 'center';
    ctx.fillText('QTD', W - pad - 245, y + 24);
    ctx.textAlign = 'right';
    ctx.fillText('UNITÁRIO', W - pad - 135, y + 24);
    ctx.fillText('SUBTOTAL', W - pad - 18, y + 24);
    ctx.textAlign = 'left';
    y += 44;

    // Linhas da Tabela com Foto de cada produto
    for (const it of quotePdfItems) {
      // Miniatura da foto (54x54)
      const imgX = pad + 10;
      const imgY = y + 10;
      const imgS = 54;
      drawRoundedRect(ctx, imgX, imgY, imgS, imgS, 10);
      ctx.fillStyle = '#F2F5FB';
      ctx.fill();

      if (it.image) {
        try {
          const pImg = await loadImageEl(it.image);
          ctx.save();
          drawRoundedRect(ctx, imgX, imgY, imgS, imgS, 10);
          ctx.clip();
          // Cover crop
          const scale = Math.max(imgS / pImg.width, imgS / pImg.height);
          const dw = pImg.width * scale;
          const dh = pImg.height * scale;
          ctx.drawImage(pImg, imgX + (imgS - dw) / 2, imgY + (imgS - dh) / 2, dw, dh);
          ctx.restore();
        } catch { /* fallback box */ }
      } else {
        ctx.fillStyle = '#0A3FD6';
        ctx.font = '800 14px Montserrat, Segoe UI, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('3D', imgX + imgS / 2, imgY + 32);
        ctx.textAlign = 'left';
      }

      // Nome do produto (até 2 linhas)
      ctx.fillStyle = '#050B3A';
      ctx.font = '700 14px Montserrat, Segoe UI, Arial, sans-serif';
      const nameLines = wrapCanvasText(ctx, it.name, 430, 2);
      nameLines.forEach((ln, li) => {
        ctx.fillText(ln, imgX + imgS + 14, y + (nameLines.length === 1 ? 42 : 31 + li * 20));
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#4A5179';
      ctx.font = '700 14px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText(String(it.qty), W - pad - 245, y + 42);

      ctx.textAlign = 'right';
      ctx.fillText(brl(it.unitPrice), W - pad - 135, y + 42);
      ctx.fillStyle = '#050B3A';
      ctx.font = '800 15px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText(brl(it.qty * it.unitPrice), W - pad - 18, y + 42);
      ctx.textAlign = 'left';

      // Divisor
      ctx.strokeStyle = '#DBE1F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, y + rowH);
      ctx.lineTo(W - pad, y + rowH);
      ctx.stroke();

      y += rowH;
    }

    // Bloco de Totais à direita
    y += 18;
    const totW = 310;
    const totX = W - pad - totW;
    const totH = q.discount > 0 ? 106 : 82;
    drawRoundedRect(ctx, totX, y, totW, totH, 14);
    ctx.fillStyle = '#F2F5FB';
    ctx.fill();
    ctx.strokeStyle = '#DBE1F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#4A5179';
    ctx.font = '600 14px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('Subtotal', totX + 18, y + 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#050B3A';
    ctx.font = '700 14px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(brl(q.subtotal), totX + totW - 18, y + 28);

    let finalY = y + 66;
    if (q.discount > 0) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#059669';
      ctx.font = '700 14px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText('Desconto', totX + 18, y + 52);
      ctx.textAlign = 'right';
      ctx.fillText(`-${brl(q.discount)}`, totX + totW - 18, y + 52);
      finalY = y + 90;
    }

    ctx.strokeStyle = '#0A3FD6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(totX + 16, finalY - 24);
    ctx.lineTo(totX + totW - 16, finalY - 24);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0A3FD6';
    ctx.font = '900 20px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('Total', totX + 18, finalY);
    ctx.textAlign = 'right';
    ctx.fillText(brl(q.total), totX + totW - 18, finalY);
    ctx.textAlign = 'left';

    y += totH + 18;

    // Observações
    if (q.notes) {
      drawRoundedRect(ctx, pad, y, W - pad * 2, 66, 12);
      ctx.fillStyle = '#F2F5FB';
      ctx.fill();
      ctx.strokeStyle = '#DBE1F0';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#0A3FD6';
      ctx.font = '800 11px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText('OBSERVAÇÕES', pad + 16, y + 22);
      ctx.fillStyle = '#050B3A';
      ctx.font = '600 13px Montserrat, Segoe UI, Arial, sans-serif';
      ctx.fillText(q.notes.slice(0, 95), pad + 16, y + 46);
      y += 82;
    }

    // Card Pix 3DEMIX
    drawRoundedRect(ctx, pad, y, W - pad * 2, 82, 14);
    ctx.fillStyle = '#050B3A';
    ctx.fill();
    ctx.fillStyle = '#00E5FF';
    ctx.font = '800 12px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('PAGAMENTO FACILITADO VIA PIX', pad + 20, y + 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText(q.pixKey ? `Chave Pix: ${q.pixKey}` : 'Consulte nossa chave Pix ou link de cartão no WhatsApp', pad + 20, y + 58);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#00E5FF';
    ctx.font = '800 15px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('3demix.com.br', W - pad - 20, y + 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 13px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText([q.ig, q.wa ? 'WhatsApp: ' + q.wa : ''].filter(Boolean).join(' • '), W - pad - 20, y + 58);
    ctx.textAlign = 'left';

    // Rodapé
    ctx.fillStyle = '#4A5179';
    ctx.font = '600 12px Montserrat, Segoe UI, Arial, sans-serif';
    ctx.fillText('3DEMIX — Impressão 3D • Peças sob demanda em alta precisão', pad, y + 112);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar imagem do orçamento'))), 'image/png');
    });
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

    window.copyAdPhoto = async function () {
      if (!activeAdProduct || !activeAdProduct.image) {
        if (window.toast) window.toast('Este produto ainda não tem foto cadastrada.');
        return;
      }
      try {
        const blob = await imageSrcToPngBlob(activeAdProduct.image);
        const copied = await copyPngBlobToClipboard(blob);
        if (copied) {
          if (window.toast) window.toast('🖼️ Foto copiada! Aperte Ctrl+V na Shopee, ML ou Instagram.');
        } else {
          triggerBlobDownload(blob, `3demix-${activeAdProduct.id}.png`);
          if (window.toast) window.toast('Foto baixada (navegador não permite copiar imagem direto).');
        }
      } catch (e) {
        if (window.toast) window.toast('Não foi possível copiar a foto. Use o botão Baixar Foto.');
      }
    };

    window.downloadAdPhoto = async function () {
      if (!activeAdProduct || !activeAdProduct.image) return;
      try {
        const blob = await imageSrcToPngBlob(activeAdProduct.image);
        const safeName = (activeAdProduct.name || 'produto').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 35);
        triggerBlobDownload(blob, `3demix-${safeName}.png`);
        if (window.toast) window.toast('⬇️ Foto do produto baixada!');
      } catch {
        if (window.toast) window.toast('Erro ao baixar foto.');
      }
    };

    function getRegisteredCustomers() {
      const appState = window._getAppState ? window._getAppState() : {};
      return Array.isArray(appState.customers) ? appState.customers : [];
    }

    function normSearch(s) {
      return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }

    window.filterQuoteCustomers = function () {
      const all = getRegisteredCustomers();
      const box = document.getElementById('qpdfCustomerPickerBox');
      const sel = document.getElementById('qpdfCustomerSelect');
      const cnt = document.getElementById('qpdfCustomerCount');
      const qRaw = document.getElementById('qpdfCustomerSearch')?.value || '';
      if (!sel) return;

      if (box) box.classList.toggle('hidden', all.length === 0);
      if (all.length === 0) return;

      const qText = normSearch(qRaw);
      const qDigits = qRaw.replace(/\D/g, '');
      const filtered = !qText
        ? all
        : all.filter((c) => {
            const nameMatch = normSearch(c.name).includes(qText);
            const phoneDigits = String(c.phone || '').replace(/\D/g, '');
            const phoneMatch = qDigits ? phoneDigits.includes(qDigits) : normSearch(c.phone).includes(qText);
            return nameMatch || phoneMatch;
          });

      if (cnt) cnt.textContent = `${filtered.length} de ${all.length} cliente(s)`;

      const options = filtered.map((c) => {
        const label = c.phone ? `${c.name} — ${c.phone}` : c.name;
        return `<option value="${esc(c.id)}">${esc(label)}</option>`;
      });

      sel.innerHTML = (filtered.length === 0
        ? `<option value="">Nenhum cliente encontrado</option>`
        : `<option value="">Selecionar cliente (${filtered.length})...</option>` + options.join(''));

      // Se a busca filtrou para exatamente 1 cliente, já seleciona e preenche automaticamente!
      if (qText && filtered.length === 1) {
        sel.value = filtered[0].id;
        window.pickQuoteCustomer(filtered[0].id, true);
      }
    };

    window.pickQuoteCustomer = function (custId, silent) {
      if (!custId) return;
      const found = getRegisteredCustomers().find((c) => c.id === custId);
      if (!found) return;
      const nameEl = document.getElementById('qpdfClient');
      const phoneEl = document.getElementById('qpdfClientPhone');
      if (nameEl) nameEl.value = found.name || '';
      if (phoneEl) phoneEl.value = found.phone || '';
      if (!silent && window.toast) window.toast(`👤 Cliente selecionado: ${found.name}`);
    };

    // ---- Orçamento PDF & Imagem WhatsApp ----
    window.openQuotePdfModal = function (preselectedProdId) {
      const appState = window._getAppState ? window._getAppState() : { catalog: [], config: {} };
      const sel = document.getElementById('qpdfCatalogSelect');
      if (sel) {
        sel.innerHTML = (appState.catalog || []).map((p) => {
          const info = window._getProductAdInfo ? window._getProductAdInfo(p.id) : { pixPrice: 0 };
          return `<option value="${esc(p.id)}">${esc(p.name)} — ${brl(info.pixPrice)}</option>`;
        }).join('');
      }

      const searchEl = document.getElementById('qpdfCustomerSearch');
      if (searchEl) searchEl.value = '';
      const clientEl = document.getElementById('qpdfClient');
      if (clientEl) clientEl.value = '';
      const phoneEl = document.getElementById('qpdfClientPhone');
      if (phoneEl) phoneEl.value = '';
      const discEl = document.getElementById('qpdfDiscount');
      if (discEl) discEl.value = '0';
      const notesEl = document.getElementById('qpdfNotes');
      if (notesEl) notesEl.value = '';
      window.filterQuoteCustomers();

      const pixKeyInput = document.getElementById('qpdfPixKey');
      if (pixKeyInput) pixKeyInput.value = (appState.config && appState.config.pixKey) || (appState.config && appState.config.whatsapp) || '';

      quotePdfItems = [];
      if (preselectedProdId === '__CALC__' && window._getCalcQuotePdfItem) {
        quotePdfItems.push(window._getCalcQuotePdfItem());
      } else if (preselectedProdId && window._getProductAdInfo) {
        const info = window._getProductAdInfo(preselectedProdId);
        if (info) quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice, image: info.image || '' });
      } else if (appState.catalog && appState.catalog.length > 0 && window._getProductAdInfo) {
        const info = window._getProductAdInfo(appState.catalog[0].id);
        if (info) quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice, image: info.image || '' });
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
      quotePdfItems.push({ name: info.name, qty: 1, unitPrice: info.pixPrice, image: info.image || '' });
      renderQuotePdfItems();
    };

    window.addCustomItemToQuotePdf = function () {
      quotePdfItems.push({ name: 'Peça Personalizada 3D', qty: 1, unitPrice: 35.00, image: '' });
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

    window.downloadQuoteImage = async function () {
      if (quotePdfItems.length === 0) {
        if (window.toast) window.toast('Adicione pelo menos 1 item ao orçamento.');
        return;
      }
      try {
        const q = readQuoteFormData();
        const blob = await renderQuoteImageBlob(q);
        triggerBlobDownload(blob, `orcamento-3demix-${q.quoteNum}.png`);
        if (window.toast) window.toast('🖼️ Imagem do orçamento baixada!');
      } catch (e) {
        if (window.toast) window.toast('Erro ao gerar imagem do orçamento.');
      }
    };

    window.shareQuoteImageToWhatsApp = async function () {
      if (quotePdfItems.length === 0) {
        if (window.toast) window.toast('Adicione pelo menos 1 item ao orçamento.');
        return;
      }
      try {
        if (window.toast) window.toast('Gerando imagem do orçamento 3DEMIX...');
        const q = readQuoteFormData();
        const blob = await renderQuoteImageBlob(q);
        const file = new File([blob], `orcamento-3demix-${q.quoteNum}.png`, { type: 'image/png' });

        // 1. Celular (Android/iOS): compartilhamento nativo com a imagem anexada direto pro WhatsApp
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `Orçamento ${q.quoteNum} — 3DEMIX`,
              text: `Olá ${q.client}! Segue seu orçamento da 3DEMIX (Total: ${brl(q.total)}).`,
              files: [file]
            });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        // 2. PC (Windows): copia a imagem PNG para a área de transferência + abre o WhatsApp da pessoa
        let copied = false;
        try { copied = await copyPngBlobToClipboard(blob); } catch { copied = false; }
        if (!copied) triggerBlobDownload(blob, `orcamento-3demix-${q.quoteNum}.png`);

        const phoneDigits = String(q.clientPhone || '').replace(/\D/g, '');
        const fullPhone = phoneDigits ? (phoneDigits.startsWith('55') ? phoneDigits : '55' + phoneDigits) : '';
        const intro = encodeURIComponent(`Olá ${q.client}! Segue seu orçamento da *3DEMIX* (Total: ${brl(q.total)}):`);
        const waUrl = fullPhone ? `https://wa.me/${fullPhone}?text=${intro}` : `https://wa.me/?text=${intro}`;
        window.open(waUrl, '_blank', 'noopener');

        if (window.toast) {
          window.toast(copied
            ? '✅ Imagem do orçamento copiada! Aperte Ctrl+V na conversa do WhatsApp.'
            : '✅ Imagem baixada e WhatsApp aberto — anexe o arquivo na conversa.');
        }
      } catch (e) {
        console.error(e);
        if (window.toast) window.toast('Erro ao gerar imagem para o WhatsApp.');
      }
    };

    window.generateQuotePdf = function () {
      if (quotePdfItems.length === 0) {
        if (window.toast) window.toast('Adicione pelo menos 1 item ao orçamento.');
        return;
      }

      const q = readQuoteFormData();
      const rowsHtml = quotePdfItems.map((it) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #DBE1F0;width:54px;">
            ${it.image
              ? `<img src="${esc(it.image)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;border:1px solid #DBE1F0;display:block;" />`
              : `<div style="width:44px;height:44px;border-radius:8px;background:#F2F5FB;border:1px solid #DBE1F0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;color:#0A3FD6;">3D</div>`
            }
          </td>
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
  <title>Orçamento ${q.quoteNum} — 3DEMIX</title>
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
        <strong>ORÇAMENTO ${q.quoteNum}</strong>
        <div>Data: ${q.today}</div>
        <div>Validade: ${esc(q.validity)}</div>
      </div>
    </div>

    <div class="box-row">
      <div class="box">
        <h4>Cliente</h4>
        <div style="font-size:14px;font-weight:800;">${esc(q.client)}</div>
      </div>
      <div class="box">
        <h4>Produção &amp; Entrega</h4>
        <div>Prazo estimado: <strong>${esc(q.leadTime)}</strong></div>
        <div>Catálogo online: <strong>3demix.com.br</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:54px;">Foto</th>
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
        <div class="t-row"><span>Subtotal</span><strong>${brl(q.subtotal)}</strong></div>
        ${q.discount > 0 ? `<div class="t-row" style="color:#059669;"><span>Desconto</span><strong>-${brl(q.discount)}</strong></div>` : ''}
        <div class="t-row t-final"><span>Total</span><span>${brl(q.total)}</span></div>
      </div>
    </div>

    ${q.notes ? `<div class="box" style="margin-top:14px;"><h4>Observações</h4><div>${esc(q.notes)}</div></div>` : ''}

    <div class="pix-card">
      <div>
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.8px;color:#00E5FF;font-weight:800;">Pagamento facilitado via Pix</div>
        <div style="font-size:13px;font-weight:700;margin-top:3px;">${q.pixKey ? 'Chave Pix: ' + esc(q.pixKey) : 'Consulte nossa chave Pix ou link de cartão no WhatsApp'}</div>
      </div>
      <div style="text-align:right;font-size:11px;">
        <div style="font-weight:800;color:#00E5FF;">3demix.com.br</div>
        <div>${[q.ig, q.wa ? 'WhatsApp: ' + q.wa : ''].filter(Boolean).map(esc).join(' • ')}</div>
      </div>
    </div>

    <div class="footer">
      <span><strong>3DEMIX — Impressão 3D</strong> • Peças sob demanda em alta precisão</span>
      <span>Orçamento gerado em ${q.today}</span>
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
