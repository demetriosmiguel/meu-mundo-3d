// 3DEMIX — Gerador de Crachá Profissional (Frente & Verso • 3 Modelos • Enquadramento de Rosto • QR Real)
(function () {
  const DRAFT_KEY = '3demix_badge_draft_v1';

  // =========================================================================
  // MINI GERADOR DE QR CODE 100% OFFLINE (Byte Mode, ECC-L, Versões 1 a 6)
  // =========================================================================
  const QR = (() => {
    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x; LOG[x] = i;
      x <<= 1; if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

    function gfMul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
    function rsGen(deg) {
      let poly = [1];
      for (let i = 0; i < deg; i++) {
        const next = new Array(poly.length + 1).fill(0);
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], EXP[i]);
        }
        poly = next;
      }
      return poly;
    }
    function rsEncode(data, ecLen) {
      const gen = rsGen(ecLen);
      const res = new Uint8Array(data.length + ecLen);
      res.set(data);
      for (let i = 0; i < data.length; i++) {
        const factor = res[i];
        if (factor) {
          for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], factor);
        }
      }
      return res.slice(data.length);
    }

    const VERSIONS = [
      null,
      { size: 21, dataBytes: 19, ecBytes: 7, align: [] },
      { size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
      { size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
      { size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
      { size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] },
      { size: 41, dataBytes: 136, ecBytes: 18, blocks: 2, align: [6, 34] }
    ];

    function buildMatrix(text) {
      const bytes = Array.from(new TextEncoder().encode(text || 'https://3demix.com.br'));
      let ver = 1;
      while (ver <= 6 && bytes.length + 2 > VERSIONS[ver].dataBytes) ver++;
      if (ver > 6) {
        bytes.length = VERSIONS[6].dataBytes - 2;
        ver = 6;
      }
      const cfg = VERSIONS[ver];
      const size = cfg.size;

      const bits = [];
      const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
      pushBits(0b0100, 4);
      pushBits(bytes.length, 8);
      bytes.forEach((b) => pushBits(b, 8));
      for (let i = 0; i < 4 && bits.length < cfg.dataBytes * 8; i++) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);
      const pads = [0xec, 0x11];
      let pIdx = 0;
      while (bits.length < cfg.dataBytes * 8) pushBits(pads[pIdx++ & 1], 8);

      const codewords = new Uint8Array(cfg.dataBytes);
      for (let i = 0; i < cfg.dataBytes; i++) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
        codewords[i] = b;
      }

      let finalBytes;
      if (cfg.blocks === 2) {
        const half = cfg.dataBytes / 2;
        const b1 = codewords.slice(0, half), b2 = codewords.slice(half);
        const e1 = rsEncode(b1, cfg.ecBytes), e2 = rsEncode(b2, cfg.ecBytes);
        finalBytes = [];
        for (let i = 0; i < half; i++) finalBytes.push(b1[i], b2[i]);
        for (let i = 0; i < cfg.ecBytes; i++) finalBytes.push(e1[i], e2[i]);
      } else {
        const ec = rsEncode(codewords, cfg.ecBytes);
        finalBytes = [...codewords, ...ec];
      }

      const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
      const isFn = Array.from({ length: size }, () => new Uint8Array(size));
      const setFn = (r, c, v) => {
        if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; isFn[r][c] = 1; }
      };

      const drawFinder = (r0, c0) => {
        for (let dr = -1; dr <= 7; dr++) {
          for (let dc = -1; dc <= 7; dc++) {
            const r = r0 + dr, c = c0 + dc;
            if (r < 0 || r >= size || c < 0 || c >= size) continue;
            const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
            const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const inner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            setFn(r, c, inOuter && (border || inner));
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      if (cfg.align.length) {
        const pos = cfg.align;
        for (const r0 of pos) {
          for (const c0 of pos) {
            if ((r0 < 9 && c0 < 9) || (r0 < 9 && c0 > size - 10) || (r0 > size - 10 && c0 < 9)) continue;
            for (let dr = -2; dr <= 2; dr++) {
              for (let dc = -2; dc <= 2; dc++) {
                setFn(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
              }
            }
          }
        }
      }

      for (let i = 8; i < size - 8; i++) {
        setFn(6, i, (i & 1) === 0);
        setFn(i, 6, (i & 1) === 0);
      }
      for (let i = 0; i < 9; i++) {
        if (!isFn[8][i]) setFn(8, i, 0);
        if (!isFn[i][8]) setFn(i, 8, 0);
      }
      for (let i = 0; i < 8; i++) {
        setFn(8, size - 1 - i, 0);
        setFn(size - 1 - i, 8, 0);
      }
      setFn(size - 8, 8, 1);

      const dataBits = [];
      finalBytes.forEach((b) => { for (let i = 7; i >= 0; i--) dataBits.push((b >> i) & 1); });
      let bitIdx = 0, up = true;
      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < size; step++) {
          const r = up ? size - 1 - step : step;
          for (let dc = 0; dc < 2; dc++) {
            const c = col - dc;
            if (!isFn[r][c]) {
              const raw = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
              mat[r][c] = ((r + c) % 2 === 0) ? (raw ^ 1) : raw;
            }
          }
        }
        up = !up;
      }

      const fmt = 0x77c4;
      for (let i = 0; i < 6; i++) {
        const v = (fmt >> i) & 1;
        mat[i][8] = v;
        mat[8][size - 1 - i] = v;
      }
      mat[7][8] = (fmt >> 6) & 1;
      mat[8][size - 7] = (fmt >> 6) & 1;
      mat[8][8] = (fmt >> 7) & 1;
      mat[8][size - 8] = (fmt >> 7) & 1;
      mat[8][7] = (fmt >> 8) & 1;
      mat[size - 7][8] = (fmt >> 8) & 1;
      for (let i = 9; i < 15; i++) {
        const v = (fmt >> i) & 1;
        mat[8][14 - i] = v;
        mat[size - 15 + i][8] = v;
      }
      return mat;
    }

    function toSvg(text, fgColor = '#050B3A', bgColor = '#FFFFFF') {
      const mat = buildMatrix(text);
      const n = mat.length;
      const quiet = 2;
      const total = n + quiet * 2;
      let paths = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (mat[r][c] === 1) paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
      return `<svg viewBox="0 0 ${total} ${total}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" style="width:100%;height:100%;display:block;border-radius:4px;background:${bgColor}"><rect width="${total}" height="${total}" fill="${bgColor}"/><path d="${paths}" fill="${fgColor}"/></svg>`;
    }

    return { toSvg };
  })();

  // =========================================================================
  // LOGOS VETORIAIS 3DEMIX (NÍTIDOS EM 300 DPI)
  // =========================================================================
  function logoSvg(darkMode) {
    const textMain = darkMode ? '#FFFFFF' : '#050B3A';
    const subText = darkMode ? '#00E5FF' : '#0A3FD6';
    return `
      <svg viewBox="0 0 210 52" xmlns="http://www.w3.org/2000/svg" style="height:100%;width:auto;display:block">
        <g transform="translate(2,3)">
          <polygon points="22,2 42,13 22,24 2,13" fill="#00E5FF"/>
          <polygon points="2,13 22,24 22,45 2,34" fill="#0A3FD6"/>
          <polygon points="42,13 42,34 22,45 22,24" fill="${darkMode ? '#2D5BFF' : '#050B3A'}"/>
          <path d="M13,18 L22,23 L31,18" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <text x="54" y="30" font-family="Montserrat, Segoe UI, Arial, sans-serif" font-weight="900" font-size="25" letter-spacing="0.5" fill="${textMain}">3DE<tspan fill="#00E5FF">MIX</tspan></text>
        <text x="55" y="43" font-family="Montserrat, Segoe UI, Arial, sans-serif" font-weight="700" font-size="8.5" letter-spacing="2.8" fill="${subText}">IMPRESSÃO 3D</text>
      </svg>`;
  }

  function iconCubeSvg() {
    return `
      <svg viewBox="0 0 44 48" xmlns="http://www.w3.org/2000/svg" style="height:100%;width:auto;display:block">
        <polygon points="22,2 42,13 22,24 2,13" fill="#00E5FF"/>
        <polygon points="2,13 22,24 22,45 2,34" fill="#0A3FD6"/>
        <polygon points="42,13 42,34 22,45 22,24" fill="#2D5BFF"/>
        <path d="M13,18 L22,23 L31,18" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
  }

  // =========================================================================
  // ESTADO DO GERADOR DE CRACHÁ
  // =========================================================================
  let badgePhotoDataUrl = null;
  let badgeInitialized = false;
  let dragState = null;

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function getInitials(name) {
    const parts = String(name || '3D').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '3D';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function readFormValues() {
    const val = (id, def = '') => {
      const el = document.getElementById(id);
      return el ? el.value : def;
    };
    return {
      model: val('badgeModel', '1'),
      hole: val('badgeHole', 'none'), // 'none' (Sem furo) | 'slot' (Com furo)
      size: val('badgeSize', 'cr80'), // 'cr80' (54x86mm) | 'event' (70x100mm)
      name: val('badgeName', 'Demetrios Miguel').trim() || 'Seu Nome',
      role: val('badgeRole', 'Fundador • Impressão 3D').trim() || 'Impressão 3D',
      phone: val('badgePhone', '').trim(),
      insta: val('badgeInsta', '@3demix').trim(),
      url: val('badgeUrl', 'https://3demix.com.br').trim() || 'https://3demix.com.br',
      slogan: val('badgeSlogan', 'Do digital ao real! Peças personalizadas em 3D.').trim() || 'Do digital ao real!',
      photoX: Number(val('badgePhotoX', '50')),
      photoY: Number(val('badgePhotoY', '25')),
      photoZoom: Number(val('badgePhotoZoom', '110'))
    };
  }

  function saveDraft(cfg) {
    try {
      const { photoX, photoY, photoZoom, ...rest } = cfg;
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...rest, photoX, photoY, photoZoom }));
    } catch { /* ignore */ }
  }

  function buildPhotoBoxHtml(cfg, sizeMm, shape) {
    const radius = shape === 'rounded' ? '4.2mm' : '999px';
    const borderStyle = cfg.model === '2'
      ? 'border:0.9mm solid #FFFFFF;outline:0.55mm solid #0A3FD6;'
      : 'border:0.9mm solid #00E5FF;';
    const shadow = 'box-shadow:0 4px 14px rgba(5,11,58,0.28);';

    const photoSrc = cfg.photoDataUrl !== undefined ? cfg.photoDataUrl : badgePhotoDataUrl;
    if (photoSrc) {
      const scale = Math.max(1, (cfg.photoZoom || 100) / 100);
      const x = Math.max(0, Math.min(100, cfg.photoX));
      const y = Math.max(0, Math.min(100, cfg.photoY));
      return `
        <div style="width:${sizeMm};height:${sizeMm};border-radius:${radius};overflow:hidden;${borderStyle}${shadow}background:#0B1557;position:relative;flex-shrink:0;">
          <img src="${photoSrc}" alt="Foto" style="width:100%;height:100%;object-fit:cover;object-position:${x}% ${y}%;transform:scale(${scale});transform-origin:${x}% ${y}%;display:block;" />
        </div>`;
    }

    const bgGrad = cfg.model === '2'
      ? 'linear-gradient(135deg,#0A3FD6,#00E5FF)'
      : 'linear-gradient(135deg,#0A3FD6,#050B3A)';
    const fontSize = parseFloat(sizeMm) >= 24 ? '7.5mm' : '6.4mm';
    return `
      <div style="width:${sizeMm};height:${sizeMm};border-radius:${radius};${borderStyle}${shadow}background:${bgGrad};color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${fontSize};letter-spacing:0.35mm;flex-shrink:0;">
        ${esc(getInitials(cfg.name))}
      </div>`;
  }

  function buildBadgeHtml(cfg) {
    const isEvent = cfg.size === 'event';
    const wMm = isEvent ? '70mm' : '54mm';
    const hMm = isEvent ? '100mm' : '86mm';
    const hasSlot = cfg.hole === 'slot';
    const qrSvg = QR.toSvg(cfg.url, '#050B3A', '#FFFFFF');
    const shortDomain = cfg.url.replace(/^https?:\/\//i, '').replace(/\/$/, '');

    const cardBase = `width:${wMm};height:${hMm};position:relative;border-radius:3.5mm;overflow:hidden;box-sizing:border-box;font-family:'Montserrat','Segoe UI',system-ui,sans-serif;user-select:none;-webkit-print-color-adjust:exact;print-color-adjust:exact;`;
    const gridDark = `background-image:linear-gradient(rgba(0,229,255,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,0.08) 1px,transparent 1px);background-size:5mm 5mm;`;
    const gridLight = `background-image:linear-gradient(rgba(10,63,214,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(10,63,214,0.05) 1px,transparent 1px);background-size:5mm 5mm;`;

    const slotHtml = (dark) => hasSlot
      ? `<div style="position:absolute;top:${isEvent ? '3.8mm' : '3mm'};left:50%;transform:translateX(-50%);width:13mm;height:2.8mm;border-radius:999px;background:${dark ? '#0B1557' : '#DBE1F0'};border:0.35mm solid ${dark ? 'rgba(0,229,255,0.45)' : 'rgba(5,11,58,0.25)'};z-index:10;"></div>`
      : '';

    const qrBoxSize = isEvent ? '30mm' : '25.5mm';
    const avatarCircleMm = isEvent ? '25mm' : '21mm';
    const avatarSquareMm = isEvent ? '23mm' : '19.5mm';

    // ---- MODELO 1: AZUL NOITE TECH ----
    if (cfg.model === '1') {
      const topPad = hasSlot ? (isEvent ? '9.2mm' : '7.8mm') : (isEvent ? '5.5mm' : '4.5mm');
      const headerH = hasSlot ? (isEvent ? '30mm' : '26.5mm') : (isEvent ? '26.5mm' : '23mm');
      const front = `
        <div class="badge-print-card" style="${cardBase}${gridDark}background-color:#050B3A;color:#FFFFFF;box-shadow:0 14px 32px rgba(5,11,58,0.26);border:0.35mm solid rgba(0,229,255,0.28);display:flex;flex-direction:column;justify-content:space-between;">
          ${slotHtml(true)}
          <div style="position:relative;height:${headerH};background:linear-gradient(155deg,#0B1557 0%,#050B3A 100%);padding:${topPad} 4mm 3mm;display:flex;justify-content:center;align-items:flex-start;">
            <div style="height:${isEvent ? '10mm' : '8.5mm'};">${logoSvg(true)}</div>
            <div style="position:absolute;bottom:0;left:0;right:0;height:1.4mm;background:linear-gradient(90deg,#0A3FD6,#00E5FF);"></div>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2mm 4mm;text-align:center;margin-top:${isEvent ? '-8.5mm' : '-7mm'};position:relative;z-index:2;">
            ${buildPhotoBoxHtml(cfg, avatarCircleMm, 'circle')}
            <div style="margin-top:${isEvent ? '3.4mm' : '2.6mm'};font-weight:900;font-size:${isEvent ? '4.8mm' : '4.1mm'};line-height:1.15;color:#FFFFFF;word-break:break-word;">${esc(cfg.name)}</div>
            <div style="margin-top:1.5mm;padding:1mm 2.8mm;border-radius:999px;background:rgba(0,229,255,0.14);border:0.25mm solid rgba(0,229,255,0.35);font-weight:700;font-size:${isEvent ? '2.7mm' : '2.3mm'};color:#00E5FF;">${esc(cfg.role)}</div>
          </div>
          <div style="padding:2.5mm 4mm 3mm;background:rgba(11,21,87,0.9);border-top:0.25mm solid rgba(255,255,255,0.1);text-align:center;">
            <div style="font-size:${isEvent ? '2.6mm' : '2.2mm'};font-weight:800;color:#FFFFFF;">${esc(shortDomain)}</div>
            ${cfg.phone ? `<div style="font-size:${isEvent ? '2.3mm' : '1.95mm'};color:#A8B5E0;margin-top:0.5mm;font-weight:600;">WhatsApp: ${esc(cfg.phone)}</div>` : ''}
          </div>
        </div>`;

      const back = `
        <div class="badge-print-card" style="${cardBase}${gridDark}background-color:#050B3A;color:#FFFFFF;box-shadow:0 14px 32px rgba(5,11,58,0.26);border:0.35mm solid rgba(0,229,255,0.28);display:flex;flex-direction:column;justify-content:space-between;">
          ${slotHtml(true)}
          <div style="height:2mm;background:linear-gradient(90deg,#0A3FD6,#00E5FF);"></div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:${hasSlot ? '7mm' : '4mm'} 4.5mm 3mm;text-align:center;gap:${isEvent ? '3mm' : '2.2mm'};">
            <div style="height:${isEvent ? '8mm' : '6.8mm'};">${logoSvg(true)}</div>
            <div style="font-size:${isEvent ? '2.5mm' : '2.1mm'};color:#A8B5E0;line-height:1.35;max-width:92%;">${esc(cfg.slogan)}</div>
            <div style="width:${qrBoxSize};height:${qrBoxSize};padding:1.8mm;background:#FFFFFF;border-radius:2.4mm;border:0.45mm solid #00E5FF;">${qrSvg}</div>
            <div style="font-size:${isEvent ? '2.35mm' : '1.95mm'};font-weight:800;color:#00E5FF;letter-spacing:0.35mm;text-transform:uppercase;">Escaneie nossa vitrine</div>
          </div>
          <div style="padding:2.5mm 4mm 3mm;background:#0B1557;text-align:center;font-size:${isEvent ? '2.4mm' : '2mm'};line-height:1.45;">
            <div style="font-weight:800;color:#00E5FF;">${esc(shortDomain)}</div>
            <div style="opacity:0.92;font-weight:600;">${[cfg.insta, cfg.phone].filter(Boolean).map(esc).join(' • ')}</div>
          </div>
        </div>`;
      return { front, back };
    }

    // ---- MODELO 2: CLEAN CORPORATIVO (BRANCO + DIAGONAL AZUL ROYAL) ----
    if (cfg.model === '2') {
      const topPad = hasSlot ? (isEvent ? '9mm' : '7.5mm') : (isEvent ? '5.2mm' : '4.2mm');
      const headerH = hasSlot ? (isEvent ? '32mm' : '28mm') : (isEvent ? '28.5mm' : '24.5mm');
      const front = `
        <div class="badge-print-card" style="${cardBase}${gridLight}background-color:#FFFFFF;color:#050B3A;box-shadow:0 14px 32px rgba(5,11,58,0.18);border:0.35mm solid #DBE1F0;display:flex;flex-direction:column;justify-content:space-between;">
          ${slotHtml(false)}
          <div style="position:relative;height:${headerH};background:linear-gradient(135deg,#050B3A 0%,#0A3FD6 100%);clip-path:polygon(0 0,100% 0,100% 78%,0 100%);padding:${topPad} 4mm 3mm;display:flex;justify-content:center;align-items:flex-start;">
            <div style="height:${isEvent ? '9.5mm' : '8.2mm'};">${logoSvg(true)}</div>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4.5mm 2mm;text-align:center;margin-top:${isEvent ? '-10mm' : '-8.5mm'};position:relative;z-index:2;">
            ${buildPhotoBoxHtml(cfg, avatarCircleMm, 'circle')}
            <div style="margin-top:${isEvent ? '3.4mm' : '2.8mm'};font-weight:900;font-size:${isEvent ? '4.8mm' : '4.1mm'};color:#050B3A;line-height:1.15;word-break:break-word;">${esc(cfg.name)}</div>
            <div style="margin-top:1.3mm;font-weight:700;font-size:${isEvent ? '2.8mm' : '2.35mm'};color:#0A3FD6;">${esc(cfg.role)}</div>
            <div style="margin-top:2.4mm;width:12mm;height:0.8mm;border-radius:999px;background:linear-gradient(90deg,#0A3FD6,#00E5FF);"></div>
          </div>
          <div style="padding:2.5mm 4mm 3mm;background:#F2F5FB;border-top:0.25mm solid #DBE1F0;text-align:center;">
            <div style="font-size:${isEvent ? '2.6mm' : '2.2mm'};font-weight:800;color:#050B3A;">${esc(shortDomain)}</div>
            <div style="font-size:${isEvent ? '2.3mm' : '1.95mm'};color:#4A5179;margin-top:0.4mm;font-weight:600;">${[cfg.insta, cfg.phone].filter(Boolean).map(esc).join(' • ')}</div>
          </div>
        </div>`;

      const back = `
        <div class="badge-print-card" style="${cardBase}${gridLight}background-color:#FFFFFF;color:#050B3A;box-shadow:0 14px 32px rgba(5,11,58,0.18);border:0.35mm solid #DBE1F0;display:flex;flex-direction:column;justify-content:space-between;">
          ${slotHtml(false)}
          <div style="height:2.4mm;background:linear-gradient(90deg,#050B3A,#0A3FD6,#00E5FF);"></div>
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:${hasSlot ? '7mm' : '4mm'} 4.5mm 3mm;text-align:center;gap:${isEvent ? '3mm' : '2.2mm'};">
            <div style="height:${isEvent ? '8mm' : '6.8mm'};">${logoSvg(false)}</div>
            <div style="font-size:${isEvent ? '2.5mm' : '2.1mm'};color:#4A5179;line-height:1.35;max-width:92%;">${esc(cfg.slogan)}</div>
            <div style="width:${qrBoxSize};height:${qrBoxSize};padding:1.8mm;background:#FFFFFF;border-radius:2.4mm;border:0.45mm solid #0A3FD6;box-shadow:0 4px 12px rgba(10,63,214,0.12);">${qrSvg}</div>
            <div style="font-size:${isEvent ? '2.35mm' : '1.95mm'};font-weight:800;color:#0A3FD6;letter-spacing:0.3mm;text-transform:uppercase;">Acesse o catálogo online</div>
          </div>
          <div style="padding:2.5mm 4mm 3mm;background:#050B3A;color:#FFFFFF;text-align:center;font-size:${isEvent ? '2.4mm' : '2mm'};line-height:1.45;">
            <div style="font-weight:800;color:#00E5FF;">${esc(shortDomain)}</div>
            <div style="opacity:0.92;font-weight:600;">${[cfg.insta, cfg.phone].filter(Boolean).map(esc).join(' • ')}</div>
          </div>
        </div>`;
      return { front, back };
    }

    // ---- MODELO 3: FAIXA LATERAL ESTÚDIO (SPLIT) ----
    const sideW = isEvent ? '16mm' : '13mm';
    const topRightPad = hasSlot ? (isEvent ? '10mm' : '8.5mm') : (isEvent ? '6.5mm' : '5.5mm');
    const front = `
      <div class="badge-print-card" style="${cardBase}background-color:#FFFFFF;color:#050B3A;box-shadow:0 14px 32px rgba(5,11,58,0.2);border:0.35mm solid #DBE1F0;display:flex;flex-direction:row;">
        ${slotHtml(false)}
        <div style="width:${sideW};background:linear-gradient(180deg,#050B3A 0%,#0A3FD6 100%);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:${isEvent ? '5.5mm' : '4.5mm'} 1.5mm ${isEvent ? '5mm' : '4mm'};flex-shrink:0;">
          <div style="width:${isEvent ? '8.5mm' : '7.2mm'};height:${isEvent ? '9.3mm' : '7.8mm'};">${iconCubeSvg()}</div>
          <div style="writing-mode:vertical-rl;transform:rotate(180deg);font-weight:900;font-size:${isEvent ? '4.6mm' : '3.8mm'};letter-spacing:0.8mm;color:#FFFFFF;">
            3DE<span style="color:#00E5FF;">MIX</span>
          </div>
          <div style="width:1.6mm;height:7.5mm;border-radius:999px;background:#00E5FF;"></div>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:${topRightPad} 3.8mm 3.8mm;background:#FFFFFF;min-width:0;">
          <div style="display:flex;flex-direction:column;align-items:flex-start;gap:${isEvent ? '2.8mm' : '2.2mm'};">
            ${buildPhotoBoxHtml(cfg, avatarSquareMm, 'rounded')}
            <div>
              <div style="font-size:${isEvent ? '2.3mm' : '1.95mm'};font-weight:800;letter-spacing:0.35mm;color:#0A3FD6;text-transform:uppercase;">Impressão 3D</div>
              <div style="font-weight:900;font-size:${isEvent ? '4.9mm' : '4.1mm'};line-height:1.12;color:#050B3A;margin-top:0.8mm;word-break:break-word;">${esc(cfg.name)}</div>
            </div>
            <div style="padding:1mm 2.4mm;border-radius:1.8mm;background:#050B3A;color:#00E5FF;font-size:${isEvent ? '2.45mm' : '2.1mm'};font-weight:700;">${esc(cfg.role)}</div>
          </div>
          <div style="border-top:0.35mm solid #DBE1F0;padding-top:2mm;font-size:${isEvent ? '2.35mm' : '1.95mm'};color:#4A5179;line-height:1.45;">
            <div style="font-weight:800;color:#050B3A;">${esc(shortDomain)}</div>
            ${cfg.insta ? `<div>${esc(cfg.insta)}</div>` : ''}
            ${cfg.phone ? `<div>${esc(cfg.phone)}</div>` : ''}
          </div>
        </div>
      </div>`;

    const back = `
      <div class="badge-print-card" style="${cardBase}background-color:#050B3A;color:#FFFFFF;box-shadow:0 14px 32px rgba(5,11,58,0.26);border:0.35mm solid rgba(0,229,255,0.28);display:flex;flex-direction:row;">
        ${slotHtml(true)}
        <div style="width:3.5mm;background:linear-gradient(180deg,#00E5FF 0%,#0A3FD6 100%);flex-shrink:0;"></div>
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:${hasSlot ? '9mm' : '5.5mm'} 3.8mm 4mm;text-align:center;">
          <div style="height:${isEvent ? '8mm' : '6.8mm'};">${logoSvg(true)}</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:2.2mm;">
            <div style="width:${qrBoxSize};height:${qrBoxSize};padding:1.8mm;background:#FFFFFF;border-radius:2.6mm;border:0.45mm solid #00E5FF;">${qrSvg}</div>
            <div style="font-size:${isEvent ? '2.45mm' : '2.05mm'};font-weight:800;color:#00E5FF;">Aponte a câmera e veja o catálogo</div>
            <div style="font-size:${isEvent ? '2.35mm' : '1.95mm'};color:#A8B5E0;line-height:1.35;">${esc(cfg.slogan)}</div>
          </div>
          <div style="font-size:${isEvent ? '2.4mm' : '2mm'};font-weight:700;color:#FFFFFF;opacity:0.95;">${[shortDomain, cfg.insta].filter(Boolean).map(esc).join(' • ')}</div>
        </div>
      </div>`;
    return { front, back };
  }

  function updateFaceCropPreview(cfg) {
    const cropBox = document.getElementById('badgePhotoCropControls');
    const cropImg = document.getElementById('badgeCropPreviewImg');
    const cropFrame = document.getElementById('badgeCropFrame');
    if (!cropBox) return;

    if (!badgePhotoDataUrl) {
      cropBox.classList.add('hidden');
      return;
    }
    cropBox.classList.remove('hidden');
    if (cropImg) {
      cropImg.src = badgePhotoDataUrl;
      const scale = Math.max(1, (cfg.photoZoom || 100) / 100);
      cropImg.style.objectPosition = `${cfg.photoX}% ${cfg.photoY}%`;
      cropImg.style.transform = `scale(${scale})`;
      cropImg.style.transformOrigin = `${cfg.photoX}% ${cfg.photoY}%`;
    }
    if (cropFrame) {
      cropFrame.style.borderRadius = cfg.model === '3' ? '18px' : '999px';
    }
    const lblX = document.getElementById('badgePhotoXVal');
    const lblY = document.getElementById('badgePhotoYVal');
    const lblZ = document.getElementById('badgePhotoZoomVal');
    if (lblX) lblX.textContent = `${cfg.photoX}%`;
    if (lblY) lblY.textContent = `${cfg.photoY}%`;
    if (lblZ) lblZ.textContent = `${cfg.photoZoom}%`;
  }

  function renderBadgePreview() {
    const frontEl = document.getElementById('badgePreviewFront');
    const backEl = document.getElementById('badgePreviewBack');
    if (!frontEl || !backEl) return;

    const cfg = readFormValues();
    saveDraft(cfg);

    const { front, back } = buildBadgeHtml(cfg);
    frontEl.innerHTML = front;
    backEl.innerHTML = back;

    const cap = document.getElementById('badgeSizeCaption');
    if (cap) {
      const holeTxt = cfg.hole === 'slot' ? 'Com furo (cordão)' : 'Sem furo';
      cap.textContent = (cfg.size === 'event' ? '70 × 100 mm (Evento)' : '54 × 86 mm (PVC CR80)') + ' • ' + holeTxt;
    }

    // Destaca o botão do modelo ativo
    ['1', '2', '3'].forEach((id) => {
      const btn = document.getElementById('badgeModelBtn' + id);
      if (!btn) return;
      const active = cfg.model === id;
      btn.className = active
        ? 'p-2.5 rounded-xl text-left border-2 border-[var(--primary)] bg-[var(--secondary)] cursor-pointer transition'
        : 'p-2.5 rounded-xl text-left border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] cursor-pointer transition';
    });

    updateFaceCropPreview(cfg);
  }

  function initBadgeDefaults() {
    if (badgeInitialized) {
      renderBadgePreview();
      return;
    }
    badgeInitialized = true;

    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { /* ignore */ }

    const appState = window._getAppState ? window._getAppState() : null;
    const storeWa = appState && appState.config && appState.config.whatsapp ? appState.config.whatsapp : '';
    const storeIg = appState && appState.config && appState.config.instagram ? appState.config.instagram : '@3demix';

    const setIf = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined && v !== null) el.value = String(v); };
    setIf('badgeModel', (saved && saved.model) || '1');
    setIf('badgeHole', (saved && saved.hole) || 'none');
    setIf('badgeSize', (saved && saved.size) || 'cr80');
    setIf('badgeName', (saved && saved.name) || 'Demetrios Miguel');
    setIf('badgeRole', (saved && saved.role) || 'Fundador • Impressão 3D');
    setIf('badgePhone', (saved && saved.phone !== undefined) ? saved.phone : storeWa);
    setIf('badgeInsta', (saved && saved.insta) || storeIg);
    setIf('badgeUrl', (saved && saved.url) || 'https://3demix.com.br');
    setIf('badgeSlogan', (saved && saved.slogan) || 'Do digital ao real! Peças personalizadas em 3D.');
    setIf('badgePhotoX', (saved && saved.photoX !== undefined) ? saved.photoX : 50);
    setIf('badgePhotoY', (saved && saved.photoY !== undefined) ? saved.photoY : 25);
    setIf('badgePhotoZoom', (saved && saved.photoZoom !== undefined) ? saved.photoZoom : 110);

    // Permite arrastar a foto diretamente no quadro de enquadramento
    const cropFrame = document.getElementById('badgeCropFrame');
    if (cropFrame) {
      const startDrag = (clientX, clientY) => {
        const cfg = readFormValues();
        dragState = { startX: clientX, startY: clientY, origX: cfg.photoX, origY: cfg.photoY };
      };
      const moveDrag = (clientX, clientY) => {
        if (!dragState) return;
        const dx = clientX - dragState.startX;
        const dy = clientY - dragState.startY;
        const nextX = Math.max(0, Math.min(100, Math.round(dragState.origX - dx * 0.6)));
        const nextY = Math.max(0, Math.min(100, Math.round(dragState.origY - dy * 0.6)));
        const elX = document.getElementById('badgePhotoX');
        const elY = document.getElementById('badgePhotoY');
        if (elX) elX.value = String(nextX);
        if (elY) elY.value = String(nextY);
        renderBadgePreview();
      };
      const endDrag = () => { dragState = null; };

      cropFrame.addEventListener('mousedown', (e) => { e.preventDefault(); startDrag(e.clientX, e.clientY); });
      window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
      window.addEventListener('mouseup', endDrag);

      cropFrame.addEventListener('touchstart', (e) => {
        if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (dragState && e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchend', endDrag);
    }

    renderBadgePreview();
    renderSavedBadgesList();
  }

  // =========================================================================
  // CRACHÁS SALVOS & IMPRESSÃO EM LOTE (VÁRIOS CRACHÁS NA MESMA FOLHA A4)
  // =========================================================================
  const SAVED_BADGES_KEY = '3demix_saved_badges_v1';
  let savedBadges = [];
  let selectedBadgeIds = new Set();
  let editingBadgeId = null;

  function loadSavedBadges() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_BADGES_KEY) || '[]');
      savedBadges = Array.isArray(raw) ? raw : [];
    } catch {
      savedBadges = [];
    }
    selectedBadgeIds = new Set(savedBadges.map((b) => b.id));
  }

  function persistSavedBadges(skipCloud) {
    try {
      localStorage.setItem(SAVED_BADGES_KEY, JSON.stringify(savedBadges));
    } catch {
      if (window.toast) window.toast('Espaço local cheio. Remova algum crachá antigo.');
    }
    if (!skipCloud && window._saveBadgesToCloud) {
      window._saveBadgesToCloud(savedBadges);
    }
  }

  window._getSavedBadges = function () { return savedBadges; };

  window._applyCloudBadges = function (cloudList) {
    if (!Array.isArray(cloudList)) return;
    if (cloudList.length === 0 && savedBadges.length > 0) {
      // Se a nuvem ainda não tinha crachás mas o navegador local tem (os 6 crachás já criados!), sobe pra nuvem!
      if (window._saveBadgesToCloud) window._saveBadgesToCloud(savedBadges);
      return;
    }
    savedBadges = cloudList;
    selectedBadgeIds = new Set(savedBadges.map((b) => b.id));
    persistSavedBadges(true);
    renderSavedBadgesList();
  };

  function renderSavedBadgesList() {
    const grid = document.getElementById('savedBadgesGrid');
    const countBadge = document.getElementById('savedBadgesCount');
    const printBtn = document.getElementById('btnPrintSelectedBadges');
    if (!grid) return;

    if (countBadge) countBadge.textContent = `${savedBadges.length} ${savedBadges.length === 1 ? 'salvo' : 'salvos'}`;
    const selCount = savedBadges.filter((b) => selectedBadgeIds.has(b.id)).length;
    if (printBtn) {
      printBtn.textContent = selCount > 0
        ? `🖨️ Imprimir Selecionados (${selCount}) na Folha A4`
        : '🖨️ Imprimir Selecionados na Folha A4';
    }

    if (savedBadges.length === 0) {
      grid.innerHTML = `<div class="col-span-full p-5 rounded-xl border border-dashed border-[var(--border)] text-center text-xs text-[var(--muted-foreground)]">Nenhum crachá salvo ainda. Monte um crachá acima e clique em <strong>💾 Salvar Crachá</strong> para acumular vários e imprimir tudo numa única folha A4!</div>`;
      return;
    }

    const modelNames = { '1': 'Azul Noite', '2': 'Clean', '3': 'Faixa Lateral' };
    grid.innerHTML = savedBadges.map((b) => {
      const checked = selectedBadgeIds.has(b.id);
      const isEditing = editingBadgeId === b.id;
      const safeId = esc(b.id);
      const thumb = b.photoDataUrl
        ? `<img src="${esc(b.photoDataUrl)}" alt="" class="w-11 h-11 rounded-full object-cover border-2 border-[var(--primary)] shrink-0" style="object-position:${b.photoX ?? 50}% ${b.photoY ?? 25}%;" />`
        : `<div class="w-11 h-11 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] font-extrabold text-xs flex items-center justify-center shrink-0">${esc(getInitials(b.name))}</div>`;
      return `
        <div class="p-3 rounded-xl border ${checked ? 'border-[var(--primary)] bg-[var(--secondary)]/60' : 'border-[var(--border)] bg-[var(--background)]'} flex items-center gap-3 text-xs min-w-0">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleSavedBadgeSelection('${safeId}', this.checked)" class="accent-[var(--primary)] w-4 h-4 cursor-pointer shrink-0" />
          ${thumb}
          <div class="flex-1 min-w-0">
            <div class="font-bold truncate">${esc(b.name)} ${isEditing ? '<span class="text-[10px] text-[var(--primary)]">(editando)</span>' : ''}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(b.role)} • ${modelNames[b.model] || 'Modelo 1'} • ${b.size === 'event' ? '70×100' : '54×86'}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="loadSavedBadge('${safeId}')" title="Carregar no editor" class="px-2 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">✏️</button>
            <button type="button" onclick="deleteSavedBadge('${safeId}')" title="Excluir crachá" class="px-2 py-1.5 rounded-lg text-[var(--error)] hover:bg-red-500/10 cursor-pointer">✕</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function openBadgesPrintSheet(badgesArray, mode) {
    const onlyFront = mode === 'front';
    const pieces = [];
    for (const b of badgesArray) {
      const { front, back } = buildBadgeHtml(b);
      pieces.push(`<div class="col">${front}<span class="cap">${esc(b.name)} — FRENTE</span></div>`);
      if (!onlyFront) {
        pieces.push(`<div class="col">${back}<span class="cap">${esc(b.name)} — VERSO</span></div>`);
      }
    }

    const titleTxt = badgesArray.length === 1
      ? `Crachá 3DEMIX — ${esc(badgesArray[0].name)}`
      : `Folha de Crachás 3DEMIX (${badgesArray.length} crachás)`;

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${titleTxt}</title>
  <style>
    @font-face {
      font-family: 'Montserrat';
      src: url('/marca/montserrat-latin.woff2') format('woff2');
      font-weight: 400 900;
      font-display: swap;
    }
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; padding: 0; background: #ffffff; font-family: 'Montserrat', 'Segoe UI', Arial, sans-serif; color: #050B3A; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; background: #F2F5FB; border-bottom: 1px solid #DBE1F0; font-size: 13px; }
    .toolbar button { padding: 8px 16px; border: 0; border-radius: 10px; background: #0A3FD6; color: #fff; font-weight: 700; cursor: pointer; }
    .sheet { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 6mm; padding: 10mm 6mm; }
    .col { display: flex; flex-direction: column; align-items: center; gap: 2mm; break-inside: avoid; page-break-inside: avoid; }
    .cap { font-size: 9px; font-weight: 700; color: #4A5179; letter-spacing: 0.4px; }
    .badge-print-card { box-shadow: none !important; outline: 0.25mm dashed #94a3b8; outline-offset: 0.6mm; }
    @media print {
      .toolbar, .cap { display: none !important; }
      .sheet { padding: 0; gap: 5mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${titleTxt}</strong> — Ative <em>"Gráficos de segundo plano"</em> e escala <em>100%</em> para sair no tamanho real.</span>
    <button onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
  </div>
  <div class="sheet">${pieces.join('')}</div>
  <script>setTimeout(function(){ window.print(); }, 350);<\/script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=960,height=760');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    } else if (window.toast) {
      window.toast('Libere pop-ups no navegador para abrir a folha de impressão.');
    }
  }

  loadSavedBadges();

  // Exposição global para os botões HTML do painel
  window.initBadgeMaker = function () {
    initBadgeDefaults();
    renderSavedBadgesList();
  };
  window.renderBadgePreview = renderBadgePreview;

  window.selectBadgeModel = function (modelId) {
    const sel = document.getElementById('badgeModel');
    if (sel) sel.value = String(modelId);
    renderBadgePreview();
  };

  window.handleBadgePhotoUpload = function (ev) {
    const file = ev.target && ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Otimiza para 420px JPEG 0.82 — ótimo em 300 DPI e leve para salvar vários crachás
        const canvas = document.createElement('canvas');
        const maxDim = 420;
        let w = img.width, h = img.height;
        if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
        else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        badgePhotoDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const btnClear = document.getElementById('btnBadgeClearPhoto');
        if (btnClear) btnClear.classList.remove('hidden');
        window.centerBadgeFace(true);
        if (window.toast) window.toast('Foto carregada! Arraste ou use os controles para ajustar o rosto.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  window.clearBadgePhoto = function () {
    badgePhotoDataUrl = null;
    const inp = document.getElementById('badgePhotoInput');
    if (inp) inp.value = '';
    const btnClear = document.getElementById('btnBadgeClearPhoto');
    if (btnClear) btnClear.classList.add('hidden');
    renderBadgePreview();
  };

  window.centerBadgeFace = function (silent) {
    const elX = document.getElementById('badgePhotoX');
    const elY = document.getElementById('badgePhotoY');
    const elZ = document.getElementById('badgePhotoZoom');
    if (elX) elX.value = '50';
    if (elY) elY.value = '25';
    if (elZ) elZ.value = '115';
    renderBadgePreview();
    if (!silent && window.toast) window.toast('🎯 Rosto centralizado no enquadramento!');
  };

  window.saveCurrentBadge = function () {
    const cfg = readFormValues();
    const record = { ...cfg, photoDataUrl: badgePhotoDataUrl || '' };
    if (editingBadgeId) {
      const idx = savedBadges.findIndex((b) => b.id === editingBadgeId);
      if (idx !== -1) {
        savedBadges[idx] = { ...record, id: editingBadgeId };
        selectedBadgeIds.add(editingBadgeId);
        editingBadgeId = null;
        persistSavedBadges();
        renderSavedBadgesList();
        if (window.toast) window.toast(`💾 Crachá de "${cfg.name}" atualizado!`);
        return;
      }
    }
    const id = 'bdg_' + Date.now();
    savedBadges.unshift({ ...record, id });
    selectedBadgeIds.add(id);
    persistSavedBadges();
    renderSavedBadgesList();
    if (window.toast) window.toast(`💾 Crachá de "${cfg.name}" salvo na lista!`);
  };

  window.loadSavedBadge = function (id) {
    const b = savedBadges.find((x) => x.id === id);
    if (!b) return;
    editingBadgeId = b.id;
    const setIf = (elId, v) => { const el = document.getElementById(elId); if (el && v !== undefined && v !== null) el.value = String(v); };
    setIf('badgeModel', b.model || '1');
    setIf('badgeHole', b.hole || 'none');
    setIf('badgeSize', b.size || 'cr80');
    setIf('badgeName', b.name || '');
    setIf('badgeRole', b.role || '');
    setIf('badgePhone', b.phone || '');
    setIf('badgeInsta', b.insta || '');
    setIf('badgeUrl', b.url || 'https://3demix.com.br');
    setIf('badgeSlogan', b.slogan || '');
    setIf('badgePhotoX', b.photoX !== undefined ? b.photoX : 50);
    setIf('badgePhotoY', b.photoY !== undefined ? b.photoY : 25);
    setIf('badgePhotoZoom', b.photoZoom !== undefined ? b.photoZoom : 115);

    badgePhotoDataUrl = b.photoDataUrl || null;
    const btnClear = document.getElementById('btnBadgeClearPhoto');
    if (btnClear) btnClear.classList.toggle('hidden', !badgePhotoDataUrl);

    renderBadgePreview();
    renderSavedBadgesList();
    if (window.toast) window.toast(`✏️ Carregado "${b.name}" para edição.`);
  };

  window.deleteSavedBadge = function (id) {
    if (!confirm('Remover este crachá salvo?')) return;
    savedBadges = savedBadges.filter((b) => b.id !== id);
    selectedBadgeIds.delete(id);
    if (editingBadgeId === id) editingBadgeId = null;
    persistSavedBadges();
    renderSavedBadgesList();
    if (window.toast) window.toast('Crachá removido.');
  };

  window.toggleSavedBadgeSelection = function (id, checked) {
    if (checked) selectedBadgeIds.add(id);
    else selectedBadgeIds.delete(id);
    renderSavedBadgesList();
  };

  window.toggleAllSavedBadges = function () {
    const allSelected = savedBadges.length > 0 && savedBadges.every((b) => selectedBadgeIds.has(b.id));
    if (allSelected) selectedBadgeIds.clear();
    else savedBadges.forEach((b) => selectedBadgeIds.add(b.id));
    renderSavedBadgesList();
  };

  window.printSelectedBadges = function () {
    const chosen = savedBadges.filter((b) => selectedBadgeIds.has(b.id));
    if (chosen.length === 0) {
      if (window.toast) window.toast('Selecione pelo menos 1 crachá salvo na lista (ou clique em Salvar Crachá primeiro).');
      return;
    }
    const mode = document.getElementById('badgeBatchPrintMode')?.value || 'both';
    openBadgesPrintSheet(chosen, mode);
  };

  window.printBadgeNow = function () {
    const cfg = readFormValues();
    openBadgesPrintSheet([{ ...cfg, photoDataUrl: badgePhotoDataUrl || '' }], 'both');
  };
})();
