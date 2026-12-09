// 3DEMIX — Importador de Nota Fiscal & Cupom de Filamentos (XML NF-e + PDF DANFE + Foto OCR Local Grátis)
(function () {
  const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

  const COLOR_MAP = [
    { keys: ['preto', 'black', 'eclipse', 'carbono', 'grafite', 'obsidian'], hex: '#1F2937', label: 'Preto' },
    { keys: ['branco', 'white', 'aurora', 'neve', 'gelo', 'marfim'], hex: '#F8FAFC', label: 'Branco' },
    { keys: ['ciano', 'cyan', 'turquesa', 'aqua', 'tiffany'], hex: '#00E5FF', label: 'Ciano' },
    { keys: ['azul', 'blue', 'royal', 'horizonte', 'marinho', 'celeste'], hex: '#1D4ED8', label: 'Azul' },
    { keys: ['vermelho', 'red', 'rubi', 'carmim', 'vinho'], hex: '#DC2626', label: 'Vermelho' },
    { keys: ['verde', 'green', 'limao', 'esmeralda', 'oliva', 'menta'], hex: '#16A34A', label: 'Verde' },
    { keys: ['amarelo', 'yellow', 'canario', 'mostarda'], hex: '#EAB308', label: 'Amarelo' },
    { keys: ['laranja', 'orange', 'tangerina'], hex: '#F97316', label: 'Laranja' },
    { keys: ['roxo', 'violeta', 'purple', 'lilas', 'uva'], hex: '#7C3AED', label: 'Roxo' },
    { keys: ['rosa', 'pink', 'magenta', 'salmao'], hex: '#EC4899', label: 'Rosa' },
    { keys: ['cinza', 'gray', 'grey', 'prata', 'silver', 'chumbo'], hex: '#64748B', label: 'Cinza' },
    { keys: ['dourado', 'ouro', 'gold', 'bronze', 'cobre'], hex: '#CA8A04', label: 'Dourado' },
    { keys: ['marrom', 'brown', 'chocolate', 'madeira', 'wood', 'bege', 'areia'], hex: '#92400E', label: 'Marrom' },
    { keys: ['transparente', 'natural', 'clear', 'cristal'], hex: '#CBD5E1', label: 'Transparente' }
  ];

  const FILAMENT_HINTS = /\b(filamento|filament|pla\b|pla\+|petg|abs\b|tpu|asa\b|1[.,]75\s*mm|carretel|spool|silk|3d\s*lab|voolt|gtmax|sunlu|esun|bambu|creality|3d\s*prime|cliever)\b/i;

  function normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function detectMaterial(name) {
    const u = normalizeText(name).toUpperCase();
    if (/\bPETG\b/.test(u)) return { type: 'PETG', watts: 130 };
    if (/\bABS\b/.test(u)) return { type: 'ABS', watts: 135 };
    if (/\bASA\b/.test(u)) return { type: 'ASA', watts: 135 };
    if (/\bTPU\b/.test(u)) return { type: 'TPU', watts: 105 };
    return { type: 'PLA', watts: 100 };
  }

  function detectWeightGrams(name) {
    const s = normalizeText(name);
    const kgMatch = s.match(/(\d+(?:[.,]\d+)?)\s*kg\b/);
    if (kgMatch) {
      const kg = parseFloat(kgMatch[1].replace(',', '.'));
      if (kg > 0 && kg <= 10) return Math.round(kg * 1000);
    }
    const gMatch = s.match(/\b(\d{3,4})\s*(?:g|gr|gramas?)\b/);
    if (gMatch) {
      const g = parseInt(gMatch[1], 10);
      if (g >= 100 && g <= 5000) return g;
    }
    return 1000;
  }

  function detectColor(name) {
    const norm = normalizeText(name);
    for (const entry of COLOR_MAP) {
      if (entry.keys.some((k) => new RegExp(`\\b${k}`).test(norm))) {
        return { hex: entry.hex, label: entry.label };
      }
    }
    return { hex: '#1D4ED8', label: '' };
  }

  function looksLikeFilament(name) {
    return FILAMENT_HINTS.test(normalizeText(name));
  }

  function findMatchingFilament(item, existingFilaments) {
    if (!Array.isArray(existingFilaments) || existingFilaments.length === 0) return '';
    const itemNorm = normalizeText(item.name);
    const itemColor = detectColor(item.name);

    let bestId = '';
    let bestScore = 0;

    for (const f of existingFilaments) {
      const fNorm = normalizeText(f.name);
      const fType = String(f.type || 'PLA').toUpperCase();
      if (fType !== item.type) continue;

      let score = 1; // Mesmo material
      const fColor = detectColor(f.name);
      if (itemColor.label && fColor.label && itemColor.label === fColor.label) {
        score += 4;
      } else if (f.color && item.color && f.color.toUpperCase() === item.color.toUpperCase()) {
        score += 3;
      }

      // Palavras significativas em comum (marca/linha)
      const tokens = itemNorm.split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !['pla', 'petg', 'abs', 'tpu', '1kg', '1000g', 'filamento', '75mm'].includes(t));
      for (const tok of tokens) {
        if (fNorm.includes(tok)) score += 1;
      }

      if (score >= 4 && score > bestScore) {
        bestScore = score;
        bestId = f.id;
      }
    }
    return bestId;
  }

  function parseBrNumber(str) {
    if (typeof str === 'number') return str;
    const clean = String(str || '').trim().replace(/[^\d,.-]/g, '');
    if (!clean) return 0;
    // Se tem vírgula e ponto (ex: 1.234,56), remove ponto e troca vírgula por ponto
    if (clean.includes(',') && clean.includes('.')) {
      return parseFloat(clean.replace(/\./g, '').replace(',', '.')) || 0;
    }
    if (clean.includes(',')) {
      return parseFloat(clean.replace(',', '.')) || 0;
    }
    return parseFloat(clean) || 0;
  }

  // =========================================================================
  // PARSER 1: XML NF-e / NFC-e (100% PRECISO)
  // =========================================================================
  function parseNfeXml(xmlText, existingFilaments = []) {
    const cleanXml = String(xmlText || '').trim();
    if (!cleanXml.includes('<')) throw new Error('Arquivo XML inválido.');

    // Funciona tanto no navegador (DOMParser) quanto em testes Node (fallback regex leve)
    let supplier = '';
    let dateIso = new Date().toISOString().slice(0, 10);
    let totalInvoice = 0;
    let totalFreteNota = 0;
    let totalDescNota = 0;
    const rawItems = [];

    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(cleanXml, 'application/xml');
      if (doc.querySelector('parsererror')) {
        throw new Error('Não foi possível ler este XML (arquivo corrompido ou formato inválido).');
      }
      const getTag = (root, tag) => {
        const el = root.getElementsByTagName(tag)[0] || root.getElementsByTagNameNS('*', tag)[0];
        return el ? el.textContent.trim() : '';
      };

      const emit = doc.getElementsByTagName('emit')[0] || doc.getElementsByTagNameNS('*', 'emit')[0];
      if (emit) supplier = getTag(emit, 'xFant') || getTag(emit, 'xNome');

      const ide = doc.getElementsByTagName('ide')[0] || doc.getElementsByTagNameNS('*', 'ide')[0];
      if (ide) {
        const dh = getTag(ide, 'dhEmi') || getTag(ide, 'dEmi');
        if (dh && /^\d{4}-\d{2}-\d{2}/.test(dh)) dateIso = dh.slice(0, 10);
      }

      const icmsTot = doc.getElementsByTagName('ICMSTot')[0] || doc.getElementsByTagNameNS('*', 'ICMSTot')[0];
      if (icmsTot) {
        totalInvoice = parseFloat(getTag(icmsTot, 'vNF')) || 0;
        totalFreteNota = parseFloat(getTag(icmsTot, 'vFrete')) || 0;
        totalDescNota = parseFloat(getTag(icmsTot, 'vDesc')) || 0;
      }

      let dets = Array.from(doc.getElementsByTagName('det'));
      if (dets.length === 0 && doc.getElementsByTagNameNS) {
        dets = Array.from(doc.getElementsByTagNameNS('*', 'det'));
      }
      for (const det of dets) {
        const prod = det.getElementsByTagName('prod')[0] || (det.getElementsByTagNameNS ? det.getElementsByTagNameNS('*', 'prod')[0] : null);
        if (!prod) continue;
        const name = getTag(prod, 'xProd');
        if (!name) continue;
        const qty = Math.max(1, Math.round(parseFloat(getTag(prod, 'qCom')) || 1));
        const unitPrice = parseFloat(getTag(prod, 'vUnCom')) || 0;
        const vProd = parseFloat(getTag(prod, 'vProd')) || (unitPrice * qty);
        const vFrete = parseFloat(getTag(prod, 'vFrete')) || 0;
        const vDesc = parseFloat(getTag(prod, 'vDesc')) || 0;
        rawItems.push({ name, qty, unitPrice, vProd, vFrete, vDesc });
      }
    } else {
      // Fallback para testes em Node.js sem DOMParser
      const tagVal = (block, tag) => {
        const m = block.match(new RegExp(`<${tag}[^>]*>([^<]*)<\\/${tag}>`, 'i'));
        return m ? m[1].trim() : '';
      };
      const emitBlock = (cleanXml.match(/<emit[\s\S]*?<\/emit>/i) || [''])[0];
      supplier = tagVal(emitBlock, 'xFant') || tagVal(emitBlock, 'xNome');
      const dh = tagVal(cleanXml, 'dhEmi') || tagVal(cleanXml, 'dEmi');
      if (dh && /^\d{4}-\d{2}-\d{2}/.test(dh)) dateIso = dh.slice(0, 10);
      const totBlock = (cleanXml.match(/<ICMSTot[\s\S]*?<\/ICMSTot>/i) || [''])[0];
      totalInvoice = parseFloat(tagVal(totBlock, 'vNF')) || 0;
      totalFreteNota = parseFloat(tagVal(totBlock, 'vFrete')) || 0;
      totalDescNota = parseFloat(tagVal(totBlock, 'vDesc')) || 0;

      const detMatches = cleanXml.match(/<det\b[\s\S]*?<\/det>/gi) || [];
      for (const det of detMatches) {
        const prod = (det.match(/<prod[\s\S]*?<\/prod>/i) || [''])[0];
        if (!prod) continue;
        const name = tagVal(prod, 'xProd');
        if (!name) continue;
        const qty = Math.max(1, Math.round(parseFloat(tagVal(prod, 'qCom')) || 1));
        const unitPrice = parseFloat(tagVal(prod, 'vUnCom')) || 0;
        const vProd = parseFloat(tagVal(prod, 'vProd')) || (unitPrice * qty);
        const vFrete = parseFloat(tagVal(prod, 'vFrete')) || 0;
        const vDesc = parseFloat(tagVal(prod, 'vDesc')) || 0;
        rawItems.push({ name, qty, unitPrice, vProd, vFrete, vDesc });
      }
    }

    const sumVProd = rawItems.reduce((s, x) => s + x.vProd, 0) || 1;
    const sumItemFrete = rawItems.reduce((s, x) => s + x.vFrete, 0);
    const sumItemDesc = rawItems.reduce((s, x) => s + x.vDesc, 0);

    const items = rawItems.map((r, idx) => {
      const mat = detectMaterial(r.name);
      const gramsPerRoll = detectWeightGrams(r.name);
      const col = detectColor(r.name);
      const isFil = looksLikeFilament(r.name);

      // Rateia frete/desconto se estiver só no total da nota
      const itemFrete = sumItemFrete > 0 ? r.vFrete : (totalFreteNota * (r.vProd / sumVProd));
      const itemDesc = sumItemDesc > 0 ? r.vDesc : (totalDescNota * (r.vProd / sumVProd));
      const realTotalItem = Math.max(0, r.vProd + itemFrete - itemDesc);
      const totalKg = (r.qty * gramsPerRoll) / 1000;
      const priceKg = totalKg > 0 ? Math.round((realTotalItem / totalKg) * 100) / 100 : r.unitPrice;

      const prettyName = isFil
        ? (() => {
            const stripped = String(r.name || '')
              .replace(/\bFILAMENTO\b/gi, '')
              .replace(/\b(HIGH\s*SPEED|PREMIUM|PRO|PLUS|BASIC|REFIL|REFILL|CARRETEL|ROLO)\b/gi, '')
              .replace(/\bPESO\b/gi, '')
              .replace(/\bDI[ÂA]METRO\b/gi, '')
              .replace(/\b\d+[,.]?\d*\s*(KG|G|MM)\b/gi, '')
              .replace(/\b(PLA\+?|PETG|ABS|ASA|TPU)\b/gi, '')
              .replace(/[-–—|/]+/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            if (!stripped) return r.name;
            const low = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'com']);
            const titled = stripped.toLowerCase().split(' ').map((p, i) => (i > 0 && low.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' ');
            return `${mat.type} ${titled}`;
          })()
        : r.name;

      const entry = {
        id: `imp_${idx}_${Date.now()}`,
        selected: isFil,
        name: prettyName,
        type: mat.type,
        watts: mat.watts,
        color: col.hex,
        qty: r.qty,
        gramsPerRoll,
        priceKg: Math.round(priceKg * 100) / 100,
        lineTotal: Math.round(realTotalItem * 100) / 100,
        targetFilId: ''
      };
      entry.targetFilId = findMatchingFilament(entry, existingFilaments);
      return entry;
    });

    if (totalInvoice <= 0) {
      totalInvoice = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
    }

    return {
      source: 'XML NF-e',
      supplier: supplier || 'Fornecedor de Filamento',
      dateIso,
      totalInvoice: Math.round(totalInvoice * 100) / 100,
      rawText: '',
      items
    };
  }

  // =========================================================================
  // PARSER 2: TEXTO LIVRE (PDF DANFE OU FOTO/PRINT OCR)
  // =========================================================================
  function parseFreeTextToItems(rawText, existingFilaments = [], sourceLabel = 'PDF / OCR') {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => l.length >= 4);

    // Tenta detectar data (DD/MM/AAAA)
    let dateIso = new Date().toISOString().slice(0, 10);
    const dateMatch = String(rawText || '').match(/\b(\d{2})\/(\d{2})\/(20\d{2})\b/);
    if (dateMatch) {
      dateIso = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
    }

    // Tenta detectar fornecedor conhecido
    let supplier = '';
    const knownSuppliers = ['3D Lab', 'Voolt3D', 'Voolt 3D', '3D Prime', 'GTMax', 'Mercado Livre', 'Shopee', 'Bambu Lab', 'Creality', 'Cliever', 'Slim 3D', 'Sethi3D'];
    for (const sup of knownSuppliers) {
      if (normalizeText(rawText).includes(normalizeText(sup))) {
        supplier = sup;
        break;
      }
    }

    // Tenta detectar total da nota
    let totalInvoice = 0;
    const totalMatches = [...String(rawText || '').matchAll(/(?:valor\s+total(?:\s+da\s+nota)?|total\s+a\s+pagar|total\s+do\s+pedido|total\s+geral)[^\d]{0,20}(?:R\$\s*)?(\d{1,4}(?:\.\d{3})*,\d{2})/gi)];
    if (totalMatches.length > 0) {
      totalInvoice = parseBrNumber(totalMatches[totalMatches.length - 1][1]);
    }

    const items = [];
    const seenLines = new Set();

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!looksLikeFilament(line)) continue;
      if (seenLines.has(line)) continue;
      seenLines.add(line);

      // Procura preços na mesma linha ou na linha seguinte (comum em prints Shopee/ML e DANFE quebrado)
      const nextLine = lines[i + 1] || '';
      const combined = `${line} ${!looksLikeFilament(nextLine) ? nextLine : ''}`;

      const priceMatches = [...combined.matchAll(/(?:R\$\s*)?(\d{1,4}(?:\.\d{3})*,\d{2})/g)]
        .map((m) => parseBrNumber(m[1]))
        .filter((v) => v >= 15 && v <= 5000);

      // Tenta detectar quantidade (ex: "2x", "x2", "Qtd: 2", "2 UN")
      let qty = 1;
      const qtyMatch = combined.match(/(?:\b(\d{1,2})\s*(?:x|un|unid|rolos?|pcs?|pçs?)\b|\b(?:qtd|qtde|quant)[:.\s]*(\d{1,2})\b|\bx\s*(\d{1,2})\b)/i);
      if (qtyMatch) {
        const q = parseInt(qtyMatch[1] || qtyMatch[2] || qtyMatch[3], 10);
        if (q >= 1 && q <= 30) qty = q;
      }

      // Limpa nome do item removendo preços e códigos numéricos longos do início
      let cleanName = line
        .replace(/^\d{5,}\s+/, '')
        .replace(/(?:R\$\s*)?\d{1,4}(?:\.\d{3})*,\d{2}.*$/, '')
        .replace(/\s+\d{8}\s+.*$/, '') // NCM no DANFE
        .trim();
      if (cleanName.length < 4) cleanName = line.slice(0, 65);

      const mat = detectMaterial(cleanName);
      const gramsPerRoll = detectWeightGrams(combined);
      const col = detectColor(cleanName);

      // Se encontrou preços na linha: usa o primeiro razoável como unitário (ou divide se for múltiplo)
      let unitPrice = 74.90;
      let lineTotal = 74.90 * qty;
      if (priceMatches.length >= 2) {
        // Geralmente [unitário, total] ou [total, ...]
        const sorted = [...priceMatches].sort((a, b) => a - b);
        unitPrice = sorted[0];
        lineTotal = Math.abs(sorted[sorted.length - 1] - unitPrice * qty) < 2 ? sorted[sorted.length - 1] : unitPrice * qty;
      } else if (priceMatches.length === 1) {
        const val = priceMatches[0];
        if (qty > 1 && val > 110 * qty * 0.5) {
          lineTotal = val;
          unitPrice = Math.round((val / qty) * 100) / 100;
        } else {
          unitPrice = val;
          lineTotal = Math.round(val * qty * 100) / 100;
        }
      }

      const totalKg = (qty * gramsPerRoll) / 1000;
      const priceKg = totalKg > 0 ? Math.round((lineTotal / totalKg) * 100) / 100 : unitPrice;

      const entry = {
        id: `txt_${i}_${Date.now()}`,
        selected: true,
        name: cleanName,
        type: mat.type,
        watts: mat.watts,
        color: col.hex,
        qty,
        gramsPerRoll,
        priceKg,
        lineTotal: Math.round(lineTotal * 100) / 100,
        targetFilId: ''
      };
      entry.targetFilId = findMatchingFilament(entry, existingFilaments);
      items.push(entry);
    }

    if (totalInvoice <= 0) {
      totalInvoice = Math.round(items.reduce((s, x) => s + x.lineTotal, 0) * 100) / 100;
    }

    return {
      source: sourceLabel,
      supplier: supplier || 'Compra de Filamentos',
      dateIso,
      totalInvoice: Math.round(totalInvoice * 100) / 100,
      rawText: String(rawText || ''),
      items
    };
  }

  // =========================================================================
  // CARREGAMENTO SOB DEMANDA DE PDF.JS E TESSERACT.JS (CDN)
  // =========================================================================
  function loadScriptOnce(url, globalCheck) {
    if (globalCheck()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${url}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error('Falha ao carregar biblioteca externa.')));
        return;
      }
      const s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        s.remove();
        reject(new Error('Sem internet para carregar o leitor de PDF/OCR.'));
      };
      document.head.appendChild(s);
    });
  }

  async function extractPdfText(file, onProgress) {
    if (onProgress) onProgress('Carregando leitor de PDF...');
    await loadScriptOnce(PDFJS_CDN, () => Boolean(window.pdfjsLib));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;

    if (onProgress) onProgress('Lendo páginas do PDF...');
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const allLines = [];

    for (let p = 1; p <= Math.min(pdf.numPages, 5); p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      // Agrupa itens por linha (coordenada Y aproximada)
      const rows = new Map();
      for (const item of content.items) {
        const str = (item.str || '').trim();
        if (!str) continue;
        const y = Math.round((item.transform && item.transform[5]) ? item.transform[5] / 4 : 0);
        const x = (item.transform && item.transform[4]) ? item.transform[4] : 0;
        if (!rows.has(y)) rows.set(y, []);
        rows.get(y).push({ x, str });
      }
      const sortedY = [...rows.keys()].sort((a, b) => b - a);
      for (const y of sortedY) {
        const line = rows.get(y).sort((a, b) => a.x - b.x).map((t) => t.str).join(' ');
        if (line.trim()) allLines.push(line.trim());
      }
    }
    return allLines.join('\n');
  }

  async function extractImageText(file, onProgress) {
    if (onProgress) onProgress('Carregando OCR gratuito em Português (1ª vez pode levar alguns segundos)...');
    await loadScriptOnce(TESSERACT_CDN, () => Boolean(window.Tesseract));

    const result = await window.Tesseract.recognize(file, 'por', {
      logger: (m) => {
        if (!onProgress) return;
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          onProgress(`Lendo texto da foto (OCR): ${Math.round(m.progress * 100)}%`);
        } else if (m.status) {
          onProgress(`Preparando OCR (${m.status})...`);
        }
      }
    });
    return (result && result.data && result.data.text) ? result.data.text : '';
  }

  // =========================================================================
  // UI DO MODAL DE IMPORTAÇÃO NO PAINEL
  // =========================================================================
  let currentImport = null;

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function setStatusBox(msg, isError) {
    const box = document.getElementById('invStatusBox');
    if (!box) return;
    if (!msg) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    box.className = isError
      ? 'p-3 rounded-xl text-xs font-semibold bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300'
      : 'p-3 rounded-xl text-xs font-semibold bg-[var(--secondary)] border border-[var(--border)] text-[var(--primary)]';
    box.textContent = msg;
  }

  function renderImportReview() {
    const reviewArea = document.getElementById('invReviewArea');
    const itemsBox = document.getElementById('invItemsList');
    const rawBox = document.getElementById('invRawText');
    const rawWrap = document.getElementById('invRawTextWrap');
    if (!reviewArea || !itemsBox || !currentImport) return;

    reviewArea.classList.remove('hidden');
    const supInput = document.getElementById('invSupplier');
    const dateInput = document.getElementById('invDate');
    const totalInput = document.getElementById('invTotalAmount');
    const badgeEl = document.getElementById('invSourceBadge');

    if (supInput) supInput.value = currentImport.supplier || '';
    if (dateInput) dateInput.value = currentImport.dateIso || new Date().toISOString().slice(0, 10);
    if (totalInput) totalInput.value = (Number(currentImport.totalInvoice) || 0).toFixed(2);
    if (badgeEl) badgeEl.textContent = currentImport.source || 'Nota';

    if (rawWrap && rawBox) {
      if (currentImport.rawText) {
        rawWrap.classList.remove('hidden');
        rawBox.textContent = currentImport.rawText;
      } else {
        rawWrap.classList.add('hidden');
      }
    }

    const appState = window._getAppState ? window._getAppState() : { filaments: [] };
    const existingFils = appState.filaments || [];

    if (currentImport.items.length === 0) {
      itemsBox.innerHTML = `
        <div class="p-4 rounded-xl bg-[var(--secondary)] text-xs text-[var(--muted-foreground)] text-center space-y-2">
          <div>Nenhum filamento foi identificado automaticamente neste arquivo.</div>
          <div>Você pode clicar em <strong>+ Adicionar Item</strong> abaixo para lançar manualmente usando o texto lido.</div>
        </div>`;
      return;
    }

    itemsBox.innerHTML = currentImport.items.map((it, idx) => `
      <div class="p-3 rounded-xl border ${it.selected ? 'border-[var(--primary)] bg-[var(--background)]' : 'border-[var(--border)] bg-[var(--secondary)] opacity-65'} space-y-2.5 text-xs">
        <div class="flex items-center gap-2">
          <input type="checkbox" ${it.selected ? 'checked' : ''} onchange="updateInvItem(${idx}, 'selected', this.checked)" class="accent-[var(--primary)] w-4 h-4 cursor-pointer shrink-0" />
          <input type="text" value="${esc(it.name)}" onchange="updateInvItem(${idx}, 'name', this.value)" class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] font-bold text-xs" />
          <input type="color" value="${esc(it.color)}" onchange="updateInvItem(${idx}, 'color', this.value)" title="Cor do filamento" class="w-8 h-8 rounded-lg border border-[var(--border)] cursor-pointer shrink-0" />
          <button type="button" onclick="removeInvItem(${idx})" title="Remover linha" class="text-[var(--muted-foreground)] hover:text-[var(--error)] px-1 cursor-pointer">✕</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label class="block text-[10px] text-[var(--muted-foreground)] mb-0.5">Material</label>
            <select onchange="updateInvItem(${idx}, 'type', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs">
              ${['PLA', 'PETG', 'ABS', 'TPU', 'ASA'].map((t) => `<option value="${t}" ${it.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[10px] text-[var(--muted-foreground)] mb-0.5">Qtd Rolos</label>
            <input type="number" min="1" step="1" value="${it.qty}" onchange="updateInvItem(${idx}, 'qty', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs tabular-nums" />
          </div>
          <div>
            <label class="block text-[10px] text-[var(--muted-foreground)] mb-0.5">Gramas / Rolo</label>
            <input type="number" min="100" step="50" value="${it.gramsPerRoll}" onchange="updateInvItem(${idx}, 'gramsPerRoll', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs tabular-nums" />
          </div>
          <div>
            <label class="block text-[10px] text-[var(--muted-foreground)] mb-0.5">Preço / kg (R$)</label>
            <input type="number" min="0" step="0.10" value="${Number(it.priceKg || 0).toFixed(2)}" onchange="updateInvItem(${idx}, 'priceKg', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs font-bold tabular-nums" />
          </div>
        </div>
        <div>
          <label class="block text-[10px] text-[var(--muted-foreground)] mb-0.5">Ação no Estoque (+${(it.qty * it.gramsPerRoll).toLocaleString('pt-BR')} g)</label>
          <select onchange="updateInvItem(${idx}, 'targetFilId', this.value)" class="w-full px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs font-semibold">
            <option value="" ${!it.targetFilId ? 'selected' : ''}>➕ Criar novo rolo no estoque</option>
            ${existingFils.map((f) => `<option value="${esc(f.id)}" ${it.targetFilId === f.id ? 'selected' : ''}>🔄 Somar ao existente: ${esc(f.name)} (${Math.round(f.leftGrams)}g)</option>`).join('')}
          </select>
        </div>
      </div>
    `).join('');
  }

  if (typeof window !== 'undefined') {
    window.openInvoiceImportModal = function () {
      currentImport = null;
      const inp = document.getElementById('invFileInput');
      if (inp) inp.value = '';
      const rev = document.getElementById('invReviewArea');
      if (rev) rev.classList.add('hidden');
      setStatusBox('', false);
      document.getElementById('invoiceImportModal').classList.remove('hidden');
    };

    window.closeInvoiceImportModal = function () {
      const m = document.getElementById('invoiceImportModal');
      if (m) m.classList.add('hidden');
    };

    window.handleInvoiceFileUpload = async function (ev) {
      const file = ev.target && ev.target.files && ev.target.files[0];
      if (!file) return;

      const appState = window._getAppState ? window._getAppState() : { filaments: [] };
      const existingFils = appState.filaments || [];
      const nameLower = file.name.toLowerCase();

      try {
        if (nameLower.endsWith('.xml') || file.type === 'text/xml' || file.type === 'application/xml') {
          setStatusBox('Lendo XML da Nota Fiscal...', false);
          const text = await file.text();
          currentImport = parseNfeXml(text, existingFils);
          setStatusBox(`✅ XML lido! ${currentImport.items.length} item(ns) encontrado(s). Confira abaixo e clique em Confirmar.`, false);
        } else if (nameLower.endsWith('.pdf') || file.type === 'application/pdf') {
          const text = await extractPdfText(file, (msg) => setStatusBox(msg, false));
          currentImport = parseFreeTextToItems(text, existingFils, 'PDF (DANFE)');
          setStatusBox(`✅ PDF lido! ${currentImport.items.length} filamento(s) identificado(s). Confira e ajuste se necessário.`, false);
        } else if (file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|bmp)$/i.test(nameLower)) {
          const text = await extractImageText(file, (msg) => setStatusBox(msg, false));
          currentImport = parseFreeTextToItems(text, existingFils, 'Foto / Cupom (OCR)');
          setStatusBox(`✅ OCR concluído! ${currentImport.items.length} filamento(s) identificado(s). Confira os valores abaixo.`, false);
        } else {
          setStatusBox('Formato não suportado. Envie um arquivo .xml (NF-e), .pdf (DANFE) ou foto/print (.jpg, .png).', true);
          return;
        }
        renderImportReview();
      } catch (err) {
        console.error('Invoice import error:', err);
        setStatusBox('Erro ao ler o arquivo: ' + (err && err.message ? err.message : 'verifique se o arquivo está legível.'), true);
      }
    };

    function syncInvoiceHeaderEdits() {
      if (!currentImport) return;
      const supEl = document.getElementById('invSupplier');
      const dateEl = document.getElementById('invDate');
      if (supEl && supEl.value.trim()) currentImport.supplier = supEl.value.trim();
      if (dateEl && dateEl.value) currentImport.dateIso = dateEl.value;
    }

    function recalcSelectedInvoiceTotal() {
      if (!currentImport) return;
      let sum = 0;
      for (const it of currentImport.items) {
        it.lineTotal = (Number(it.qty) || 1) * ((Number(it.gramsPerRoll) || 1000) / 1000) * (Number(it.priceKg) || 0);
        if (it.selected) sum += it.lineTotal;
      }
      currentImport.totalInvoice = Math.round(sum * 100) / 100;
    }

    window.updateInvItem = function (idx, field, val) {
      if (!currentImport || !currentImport.items[idx]) return;
      syncInvoiceHeaderEdits();
      const it = currentImport.items[idx];
      if (field === 'selected') it.selected = Boolean(val);
      else if (field === 'qty') it.qty = Math.max(1, parseInt(val, 10) || 1);
      else if (field === 'gramsPerRoll') it.gramsPerRoll = Math.max(100, parseInt(val, 10) || 1000);
      else if (field === 'priceKg') it.priceKg = Math.max(0, parseFloat(val) || 0);
      else if (field === 'type') {
        it.type = String(val);
        if (val === 'ABS' || val === 'ASA') it.watts = 135;
        else if (val === 'PETG') it.watts = 130;
        else if (val === 'TPU') it.watts = 105;
        else it.watts = 100;
      } else {
        it[field] = val;
      }
      if (['selected', 'qty', 'gramsPerRoll', 'priceKg'].includes(field)) {
        recalcSelectedInvoiceTotal();
      }
      renderImportReview();
    };

    window.removeInvItem = function (idx) {
      if (!currentImport) return;
      syncInvoiceHeaderEdits();
      currentImport.items.splice(idx, 1);
      recalcSelectedInvoiceTotal();
      renderImportReview();
    };

    window.addManualInvItem = function () {
      if (!currentImport) {
        currentImport = {
          source: 'Manual',
          supplier: 'Compra de Filamentos',
          dateIso: new Date().toISOString().slice(0, 10),
          totalInvoice: 0,
          rawText: '',
          items: []
        };
      } else {
        syncInvoiceHeaderEdits();
      }
      currentImport.items.push({
        id: `man_${Date.now()}`,
        selected: true,
        name: 'PLA Novo 1kg',
        type: 'PLA',
        watts: 100,
        color: '#1D4ED8',
        qty: 1,
        gramsPerRoll: 1000,
        priceKg: 74.90,
        lineTotal: 74.90,
        targetFilId: ''
      });
      recalcSelectedInvoiceTotal();
      renderImportReview();
    };

    window.confirmInvoiceImport = function () {
      if (!currentImport) return;
      const selected = currentImport.items.filter((i) => i.selected);
      if (selected.length === 0) {
        if (window.toast) window.toast('Selecione pelo menos 1 filamento para atualizar o estoque.');
        return;
      }

      const supplier = (document.getElementById('invSupplier')?.value || '').trim() || 'Compra de Filamentos';
      const rawDate = document.getElementById('invDate')?.value || new Date().toISOString().slice(0, 10);
      const totalAmount = parseFloat(document.getElementById('invTotalAmount')?.value) || 0;
      const logExpense = Boolean(document.getElementById('invLogExpense')?.checked);

      if (window._applyInvoiceImport) {
        window._applyInvoiceImport({
          items: selected,
          supplier,
          rawDate,
          totalAmount,
          logExpense
        });
      }
      window.closeInvoiceImportModal();
    };
  }

  // Exporta parsers puros para testes automatizados em Node.js
  globalThis.InvoiceParser = {
    parseNfeXml,
    parseFreeTextToItems,
    detectMaterial,
    detectWeightGrams,
    detectColor,
    looksLikeFilament,
    findMatchingFilament
  };
})();
