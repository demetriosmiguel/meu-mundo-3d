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
  async function extractZipEntries(arrayBuffer, targetPredicate) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder('utf-8');
    const results = {};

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

      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (!targetPredicate(entryName)) continue;

      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        results[entryName] = decoder.decode(compData);
      } else if (method === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(compData);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        results[entryName] = decoder.decode(decompressed);
      }
    }
    return results;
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

  window.parseBambuFile = async function (file) {
    const name = file.name || '';
    const lower = name.toLowerCase();

    if (lower.endsWith('.3mf')) {
      const buf = await file.arrayBuffer();
      const entries = await extractZipEntries(buf, (entry) => {
        const e = entry.toLowerCase();
        return e.endsWith('slice_info.config') || (e.includes('metadata/') && e.endsWith('.gcode'));
      });

      // Prefer Metadata/slice_info.config (fast, structured, multi-color)
      const sliceKey = Object.keys(entries).find((k) => k.toLowerCase().endsWith('slice_info.config'));
      let res = sliceKey ? parseSliceInfoXml(entries[sliceKey], name) : null;

      // Fallback or enrich from embedded gcode
      const gcodeKey = Object.keys(entries).find((k) => k.toLowerCase().endsWith('.gcode'));
      if (gcodeKey) {
        const gText = entries[gcodeKey];
        const sample = gText.length > 220000
          ? gText.slice(0, 110000) + '\n' + gText.slice(-110000)
          : gText;
        const gRes = parseGcodeText(sample, name);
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
      if (res.totalWeight <= 0 && res.hours === 0 && res.mins === 0) {
        throw new Error('Não encontrei peso ou tempo neste .gcode. Verifique se foi fatiado no Bambu Studio / OrcaSlicer.');
      }
      return res;
    }

    throw new Error('Formato não suportado. Envie um arquivo .gcode ou .3mf fatiado do Bambu Studio.');
  };
})();
