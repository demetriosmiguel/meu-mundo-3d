// Bambu Studio / OrcaSlicer .gcode and .3mf client-side parser (zero dependencies)
(function () {
  function parseTimeString(str) {
    if (!str) return null;
    let totalSecs = 0;
    const d = str.match(/(\d+)\s*d/i);
    const h = str.match(/(\d+)\s*h/i);
    const m = str.match(/(\d+)\s*m/i);
    const s = str.match(/(\d+)\s*s/i);
    if (d) totalSecs += parseInt(d[1], 10) * 86400;
    if (h) totalSecs += parseInt(h[1], 10) * 3600;
    if (m) totalSecs += parseInt(m[1], 10) * 60;
    if (s) totalSecs += parseInt(s[1], 10);
    if (totalSecs > 0) return totalSecs;
    const pureNum = parseFloat(str);
    return Number.isFinite(pureNum) && pureNum > 0 ? Math.round(pureNum) : null;
  }

  function secondsToHM(totalSecs) {
    const minsTotal = Math.max(1, Math.round((totalSecs || 0) / 60));
    return { hours: Math.floor(minsTotal / 60), mins: minsTotal % 60 };
  }

  function cleanFileName(name) {
    return (name || '')
      .replace(/(\.gcode)?\.(3mf|gcode|gco)$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parseGcodeText(text, fileName) {
    const result = {
      name: cleanFileName(fileName),
      totalWeight: 0,
      hours: 0,
      mins: 0,
      filamentChanges: 0,
      filaments: [], // [{ weight, type, color }]
      source: 'gcode'
    };

    // Weight per extruder: "; filament used [g] = 18.4, 12.1" or "; total filament used [g] = 30.5"
    let perWeights = [];
    const mPer = text.match(/;\s*filament used \[g\]\s*[:=]\s*([^\r\n]+)/i);
    if (mPer) {
      perWeights = mPer[1]
        .split(/[,;]+/)
        .map((v) => parseFloat(v.trim()))
        .filter((v) => Number.isFinite(v) && v > 0);
    }

    const mTotal = text.match(/;\s*total filament weight \[g\]\s*[:=]\s*([\d.]+)/i)
      || text.match(/;\s*total filament used \[g\]\s*[:=]\s*([\d.]+)/i);
    if (mTotal) {
      result.totalWeight = parseFloat(mTotal[1]) || 0;
    } else if (perWeights.length > 0) {
      result.totalWeight = perWeights.reduce((a, b) => a + b, 0);
    }

    // Print time
    const mTimeStr = text.match(/;\s*estimated printing time(?: \([^)]*\))?\s*[:=]\s*([^\r\n]+)/i)
      || text.match(/;\s*total estimated time\s*[:=]\s*([^\r\n]+)/i);
    const mTimeSec = text.match(/;\s*TIME\s*:\s*(\d+)/i);
    let secs = mTimeStr ? parseTimeString(mTimeStr[1]) : null;
    if (!secs && mTimeSec) secs = parseInt(mTimeSec[1], 10);
    if (secs) {
      const hm = secondsToHM(secs);
      result.hours = hm.hours;
      result.mins = hm.mins;
    }

    // Filament changes
    const mChanges = text.match(/;\s*total filament change\s*[:=]\s*(\d+)/i);
    if (mChanges) result.filamentChanges = parseInt(mChanges[1], 10) || 0;

    // Types & colors
    const mTypes = text.match(/;\s*filament_type\s*=\s*([^\r\n]+)/i);
    const mColors = text.match(/;\s*filament_colour\s*=\s*([^\r\n]+)/i);
    const types = mTypes ? mTypes[1].split(/[;,]+/).map((s) => s.trim()) : [];
    const colors = mColors ? mColors[1].split(/[;,]+/).map((s) => s.trim()) : [];

    if (perWeights.length > 0) {
      result.filaments = perWeights.map((w, idx) => ({
        weight: Math.round(w * 10) / 10,
        type: types[idx] || types[0] || 'PLA',
        color: colors[idx] || ''
      }));
    } else if (result.totalWeight > 0) {
      result.filaments = [{
        weight: Math.round(result.totalWeight * 10) / 10,
        type: types[0] || 'PLA',
        color: colors[0] || ''
      }];
    }

    result.totalWeight = Math.round(result.totalWeight * 10) / 10;
    return result;
  }

  // Minimal ZIP entry extractor for .3mf using native DecompressionStream('deflate-raw')
  async function extractZipEntries(arrayBuffer, targetPredicate, binaryPredicate) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder('utf-8');
    const results = {};
    const allNames = [];

    // Locate End of Central Directory (EOCD) signature 0x06054b50
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) throw new Error('Arquivo .3mf inválido (ZIP não encontrado).');

    const cdCount = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);

    for (let i = 0; i < cdCount; i++) {
      if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const method = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);
      const entryName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      allNames.push(entryName);

      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (!targetPredicate(entryName)) continue;

      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);
      const isBinary = typeof binaryPredicate === 'function' && binaryPredicate(entryName);

      if (method === 0) {
        results[entryName] = isBinary ? compData.slice() : decoder.decode(compData);
      } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(compData);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        results[entryName] = isBinary ? new Uint8Array(decompressed) : decoder.decode(decompressed);
      }
    }
    results.__allNames = allNames;
    return results;
  }

  function bytesToDataUrl(uint8, entryName) {
    if (!uint8 || !uint8.length) return '';
    const lower = String(entryName || '').toLowerCase();
    const mime = lower.endsWith('.jpg') || lower.endsWith('.jpeg')
      ? 'image/jpeg'
      : lower.endsWith('.webp')
        ? 'image/webp'
        : 'image/png';
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < uint8.length; i += chunk) {
      binary += String.fromCharCode.apply(null, uint8.subarray(i, i + chunk));
    }
    return `data:${mime};base64,${btoa(binary)}`;
  }

  function is3mfImageEntry(entryName) {
    const e = String(entryName || '').toLowerCase();
    if (!/\.(png|jpe?g|webp)$/i.test(e)) return false;
    if (e.includes('pick_') || e.includes('top_') || e.includes('no_light')) return false;
    return (
      e.includes('model pictures/')
      || e.includes('auxiliaries/.thumbnails/')
      || e.includes('metadata/plate_')
      || e.includes('thumbnail')
      || e.includes('cover')
    );
  }

  function is3mfVideoEntry(entryName) {
    const e = String(entryName || '').toLowerCase();
    return /\.(mp4|webm|mov)$/i.test(e);
  }

  function pickAll3mfImageKeys(entries, maxCount = 12) {
    const imgKeys = Object.keys(entries).filter((k) => is3mfImageEntry(k) && entries[k] instanceof Uint8Array && entries[k].length > 500);
    if (imgKeys.length === 0) return [];
    const score = (k) => {
      const e = k.toLowerCase();
      if (e.includes('model pictures/')) return 100; // Foto real da peça pronta (MakerWorld / Bambu Studio)
      if (/metadata\/plate_1\.(png|jpe?g|webp)$/.test(e)) return 85;
      if (/metadata\/plate_\d+\.(png|jpe?g|webp)$/.test(e)) return 80;
      if (e.includes('cover')) return 65;
      if (e.includes('thumbnail_300x300')) return 60;
      if (e.includes('thumbnail_middle')) return 55;
      if (e.includes('thumbnail')) return 50;
      return 40;
    };
    imgKeys.sort((a, b) => {
      const diff = score(b) - score(a);
      if (diff !== 0) return diff;
      return (entries[b]?.length || 0) - (entries[a]?.length || 0);
    });

    // Remove miniaturas duplicadas/redundantes (mesmo tamanho exato em bytes ou thumbnail_small quando há fotos reais)
    const hasHighQuality = imgKeys.some((k) => score(k) >= 80);
    const seenSizes = new Set();
    const result = [];
    for (const k of imgKeys) {
      const low = k.toLowerCase();
      if (hasHighQuality && (low.includes('thumbnail_small') || low.includes('thumbnail_middle') || low.includes('auxiliaries/.thumbnails/'))) {
        continue;
      }
      const len = entries[k].length;
      if (seenSizes.has(len)) continue;
      seenSizes.add(len);
      result.push(k);
      if (result.length >= maxCount) break;
    }
    return result;
  }

  function pickBest3mfImageKey(entries) {
    return pickAll3mfImageKeys(entries, 1)[0] || null;
  }

  function pickBest3mfVideoEntry(entries, maxBytes = 20 * 1024 * 1024) {
    const vidKeys = Object.keys(entries).filter(
      (k) => is3mfVideoEntry(k) && entries[k] instanceof Uint8Array && entries[k].length > 1024 && entries[k].length <= maxBytes
    );
    if (vidKeys.length === 0) return null;
    // Prioriza .mp4 por compatibilidade universal no iOS/Android/Desktop
    vidKeys.sort((a, b) => {
      const aMp4 = a.toLowerCase().endsWith('.mp4') ? 1 : 0;
      const bMp4 = b.toLowerCase().endsWith('.mp4') ? 1 : 0;
      if (aMp4 !== bMp4) return bMp4 - aMp4;
      return (entries[a]?.length || 0) - (entries[b]?.length || 0);
    });
    const key = vidKeys[0];
    const bytes = entries[key];
    const low = key.toLowerCase();
    const type = low.endsWith('.webm') ? 'video/webm' : (low.endsWith('.mov') ? 'video/quicktime' : 'video/mp4');
    const name = key.split('/').pop() || 'video-peca.mp4';
    return {
      blob: new Blob([bytes], { type }),
      name,
      size: bytes.length,
      type
    };
  }

  function extractGcodeThumbnailDataUrl(text) {
    if (!text) return '';
    const regex = /;\s*thumbnail(?:_JPG|_QOI)?\s+begin\s+\d+x\d+\s+\d+[\r\n]+([\s\S]*?);\s*thumbnail(?:_JPG|_QOI)?\s+end/gi;
    let bestB64 = '';
    let bestMime = 'image/png';
    let match;
    while ((match = regex.exec(text)) !== null) {
      const isJpg = /thumbnail_JPG/i.test(match[0]);
      const cleaned = match[1].replace(/^;\s*/gm, '').replace(/[\r\n\s]+/g, '');
      if (cleaned.length > bestB64.length) {
        bestB64 = cleaned;
        bestMime = isJpg ? 'image/jpeg' : 'image/png';
      }
    }
    return bestB64.length > 200 ? `data:${bestMime};base64,${bestB64}` : '';
  }

  function parseSliceInfoXml(xmlText, fileName) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');
    const result = {
      name: cleanFileName(fileName),
      totalWeight: 0,
      hours: 0,
      mins: 0,
      filamentChanges: 0,
      filaments: [],
      source: '3mf-slice-info'
    };

    const metas = Array.from(doc.querySelectorAll('metadata'));
    let predSecs = 0;
    let totalW = 0;
    for (const m of metas) {
      const k = (m.getAttribute('key') || '').toLowerCase();
      const v = m.getAttribute('value') || '';
      if (k === 'prediction') predSecs += parseFloat(v) || 0;
      if (k === 'weight') totalW += parseFloat(v) || 0;
    }

    const filNodes = Array.from(doc.querySelectorAll('filament'));
    const byId = new Map();
    for (const fn of filNodes) {
      const id = fn.getAttribute('id') || String(byId.size + 1);
      const usedG = parseFloat(fn.getAttribute('used_g') || '0') || 0;
      if (usedG <= 0) continue;
      const type = fn.getAttribute('type') || 'PLA';
      const color = fn.getAttribute('color') || '';
      if (byId.has(id)) {
        byId.get(id).weight += usedG;
      } else {
        byId.set(id, { weight: usedG, type, color });
      }
    }

    result.filaments = Array.from(byId.values()).map((f) => ({
      ...f,
      weight: Math.round(f.weight * 10) / 10
    }));

    if (totalW > 0) {
      result.totalWeight = Math.round(totalW * 10) / 10;
    } else if (result.filaments.length > 0) {
      result.totalWeight = Math.round(result.filaments.reduce((s, f) => s + f.weight, 0) * 10) / 10;
    }

    if (predSecs > 0) {
      const hm = secondsToHM(predSecs);
      result.hours = hm.hours;
      result.mins = hm.mins;
    }

    return result;
  }

  function detectHardwareAccessories(metaTexts, gcodeSample, entryNames) {
    const found = [];
    const add = (label) => { if (!found.includes(label)) found.push(label); };

    const names = Array.isArray(entryNames) ? entryNames : [];
    const hasGuideOrBom = names.some((n) => {
      const l = String(n || '').toLowerCase();
      return l.includes('assembly guide') || l.includes('bom') || (l.includes('auxiliaries/') && l.endsWith('.pdf'));
    });
    if (hasGuideOrBom) add('Guia de montagem / BOM embutido no arquivo');

    const gcodeStr = String(gcodeSample || '');
    if (/\bM400\s+U1\b/i.test(gcodeStr) || /;\s*PAUSE\b/i.test(gcodeStr) || /;\s*pause_print\b/i.test(gcodeStr)) {
      add('Pausa programada no G-code (possível inserção de ímã/porca)');
    }

    const corpus = (Array.isArray(metaTexts) ? metaTexts.join('\n') : String(metaTexts || '')).slice(0, 120000);
    if (corpus) {
      const checks = [
        { re: /\b(m2(?:\.5)?|m3|m4|m5)\s*(?:x\s*\d+|screw|bolt|nut|parafuso|porca|insert|bhcs|shcs|fhcs)|\b(parafuso|porca|inserto roscado|heat-?set insert|screw|hex nut)\b/i, label: 'Parafusos / Porcas / Insertos' },
        { re: /\b(ímã|ima\s+\d|magnet|neodymium|d\d+x\d+\s*mm|(?:\d+x\d+)\s*mm\s*magnet)\b/i, label: 'Ímãs' },
        { re: /\b(rolamento|bearing|608zz|608rs|608-2rs|mr\d+zz)\b/i, label: 'Rolamentos' },
        { re: /\b(mola\s+metálica|compression spring|torsion spring|dowel pin|pino metálico|dobradiça metálica)\b/i, label: 'Molas / Pinos / Dobradiças' },
        { re: /\b(fita led|led strip|led lamp kit|bateria|battery|usb-?c|interruptor|micro\s*switch)\b/i, label: 'Componentes Elétricos / LED' },
        { re: /\b(superglue|supercola|cola instantânea|argola de chaveiro|keychain ring|o-?ring)\b/i, label: 'Cola / Argola / O-ring' }
      ];
      for (const c of checks) {
        if (c.re.test(corpus)) add(c.label);
      }
    }
    return found;
  }

  window.parseBambuFile = async function (file) {
    const name = file.name || '';
    const lower = name.toLowerCase();

    if (lower.endsWith('.3mf')) {
      const buf = await file.arrayBuffer();
      const entries = await extractZipEntries(
        buf,
        (entry) => {
          const e = entry.toLowerCase();
          return e.endsWith('slice_info.config')
            || (e.includes('metadata/') && e.endsWith('.gcode'))
            || (e.includes('metadata/') && e.endsWith('.json'))
            || (e.includes('auxiliaries/') && /\.(txt|md|json)$/i.test(e))
            || is3mfImageEntry(entry)
            || is3mfVideoEntry(entry);
        },
        (entry) => is3mfImageEntry(entry) || is3mfVideoEntry(entry)
      );

      // Prefer Metadata/slice_info.config (fast, structured, multi-color)
      const sliceKey = Object.keys(entries).find((k) => k.toLowerCase().endsWith('slice_info.config'));
      let res = sliceKey ? parseSliceInfoXml(entries[sliceKey], name) : null;

      // Fallback or enrich from embedded gcode
      const gcodeKey = Object.keys(entries).find((k) => k.toLowerCase().endsWith('.gcode'));
      let gcodeThumb = '';
      let gcodeSample = '';
      if (gcodeKey) {
        const gText = entries[gcodeKey];
        gcodeSample = gText.length > 220000
          ? gText.slice(0, 110000) + '\n' + gText.slice(-110000)
          : gText;
        const gRes = parseGcodeText(gcodeSample, name);
        gcodeThumb = extractGcodeThumbnailDataUrl(gcodeSample);
        if (!res || (res.totalWeight <= 0 && res.hours === 0 && res.mins === 0)) {
          res = gRes;
          res.source = '3mf-gcode';
        } else if (gRes.filamentChanges > 0) {
          res.filamentChanges = gRes.filamentChanges;
        }
      }

      if (!res || (res.totalWeight <= 0 && res.hours === 0 && res.mins === 0)) {
        throw new Error('Este .3mf parece não estar fatiado. No Bambu Studio, clique em "Fatiar placa" e exporte como .gcode.3mf ou .gcode.');
      }

      const allImgKeys = pickAll3mfImageKeys(entries, 12);
      if (allImgKeys.length > 0) {
        res.thumbnails = allImgKeys.map((k) => bytesToDataUrl(entries[k], k));
        res.thumbnailDataUrl = res.thumbnails[0];
      } else if (gcodeThumb) {
        res.thumbnails = [gcodeThumb];
        res.thumbnailDataUrl = gcodeThumb;
      }

      const bestVideo = pickBest3mfVideoEntry(entries, 20 * 1024 * 1024);
      if (bestVideo) {
        res.video = bestVideo;
      }

      const metaTexts = [name];
      for (const k of Object.keys(entries)) {
        if (k === '__allNames' || k === gcodeKey) continue;
        if (typeof entries[k] === 'string') metaTexts.push(entries[k]);
      }
      res.detectedAccessories = detectHardwareAccessories(metaTexts, gcodeSample, entries.__allNames);

      return res;
    }

    if (lower.endsWith('.gcode') || lower.endsWith('.gco')) {
      // Read head + tail for instant parsing even on huge gcode files
      const size = file.size;
      let text = '';
      if (size <= 240000) {
        text = await file.text();
      } else {
        const head = await file.slice(0, 120000).text();
        const tail = await file.slice(size - 120000, size).text();
        text = head + '\n' + tail;
      }
      const res = parseGcodeText(text, name);
      const thumb = extractGcodeThumbnailDataUrl(text);
      if (thumb) res.thumbnailDataUrl = thumb;
      res.detectedAccessories = detectHardwareAccessories([name], text, []);
      if (res.totalWeight <= 0 && res.hours === 0 && res.mins === 0) {
        throw new Error('Não encontrei peso ou tempo neste .gcode. Verifique se foi fatiado no Bambu Studio / OrcaSlicer.');
      }
      return res;
    }

    throw new Error('Formato não suportado. Envie um arquivo .gcode ou .3mf fatiado do Bambu Studio.');
  };
})();
