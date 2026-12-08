#!/usr/bin/env node
// 3DEMIX — Ponte Local para Bambu Lab A1 / A1 Combo
// Conecta na impressora via MQTT TLS local (porta 8883) e expõe o status ao vivo em http://127.0.0.1:3847/status
// O Painel 3DEMIX (https://meumundo3dpainel.web.app) lê automaticamente este endpoint no PC e espelha para o celular via Firebase.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import mqtt from 'mqtt';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const PORT = Number(process.env.BRIDGE_PORT || 3847);
const IS_DEMO = process.argv.includes('--demo');

const SPEED_LABELS = {
  1: 'Silencioso (50%)',
  2: 'Padrão (100%)',
  3: 'Esporte (124%)',
  4: 'Ludicrous (166%)'
};

function parseBambuColor(hex8) {
  if (!hex8 || typeof hex8 !== 'string') return '#94A3B8';
  const clean = hex8.replace(/^#/, '').trim();
  if (clean.length >= 6) return '#' + clean.slice(0, 6).toUpperCase();
  return '#94A3B8';
}

function parseAmsTrays(printMsg, prevTrays) {
  const amsList = printMsg?.ams?.ams;
  if (!Array.isArray(amsList) || amsList.length === 0) return prevTrays;
  const firstUnit = amsList[0];
  if (!Array.isArray(firstUnit?.tray)) return prevTrays;

  const activeTrayNow = printMsg?.ams?.tray_now;
  return firstUnit.tray.map((t, idx) => {
    const slotId = String(t.id ?? idx);
    const hasFilament = Boolean(t.tray_type && String(t.tray_type).trim() !== '');
    return {
      slot: Number(slotId) + 1,
      empty: !hasFilament,
      type: hasFilament ? String(t.tray_type) : 'Vazio',
      name: hasFilament ? String(t.tray_sub_brands || t.tray_type) : 'Slot vazio',
      color: hasFilament ? parseBambuColor(t.tray_color) : '#CBD5E1',
      remain: typeof t.remain === 'number' && t.remain >= 0 ? t.remain : null,
      active: activeTrayNow !== undefined && String(activeTrayNow) === slotId
    };
  });
}

export function createInitialState(printerName = 'Bambu Lab A1 Combo') {
  return {
    connected: false,
    demo: IS_DEMO,
    printerName,
    gcodeState: 'IDLE', // IDLE | PREPARE | RUNNING | PAUSE | FINISH | FAILED
    subtaskName: '',
    gcodeFile: '',
    percent: 0,
    remainingMin: 0,
    layerNum: 0,
    totalLayers: 0,
    nozzleTemp: 0,
    nozzleTarget: 0,
    bedTemp: 0,
    bedTarget: 0,
    speedLevel: 2,
    speedLabel: SPEED_LABELS[2],
    printError: 0,
    hmsCount: 0,
    amsTrays: [],
    activePrintStartedAt: null,
    lastFinishedJob: null,
    lastUpdateTs: Date.now(),
    lastError: null
  };
}

export function mergeBambuReport(current, payload) {
  const p = payload?.print;
  if (!p || typeof p !== 'object') return current;

  const prevState = current.gcodeState;
  const next = { ...current, lastUpdateTs: Date.now(), lastError: null };

  if (typeof p.gcode_state === 'string' && p.gcode_state) next.gcodeState = p.gcode_state;
  if (typeof p.subtask_name === 'string') next.subtaskName = p.subtask_name;
  if (typeof p.gcode_file === 'string') next.gcodeFile = p.gcode_file;
  if (typeof p.mc_percent === 'number') next.percent = Math.max(0, Math.min(100, Math.round(p.mc_percent)));
  if (typeof p.mc_remaining_time === 'number') next.remainingMin = Math.max(0, Math.round(p.mc_remaining_time));
  if (typeof p.layer_num === 'number') next.layerNum = p.layer_num;
  if (typeof p.total_layer_num === 'number') next.totalLayers = p.total_layer_num;
  if (typeof p.nozzle_temper === 'number') next.nozzleTemp = Math.round(p.nozzle_temper * 10) / 10;
  if (typeof p.nozzle_target_temper === 'number') next.nozzleTarget = Math.round(p.nozzle_target_temper);
  if (typeof p.bed_temper === 'number') next.bedTemp = Math.round(p.bed_temper * 10) / 10;
  if (typeof p.bed_target_temper === 'number') next.bedTarget = Math.round(p.bed_target_temper);
  if (typeof p.spd_lvl === 'number') {
    next.speedLevel = p.spd_lvl;
    next.speedLabel = SPEED_LABELS[p.spd_lvl] || 'Padrão (100%)';
  }
  if (typeof p.print_error === 'number') next.printError = p.print_error;
  if (Array.isArray(p.hms)) next.hmsCount = p.hms.length;

  next.amsTrays = parseAmsTrays(p, current.amsTrays);

  // Rastreia início e conclusão real de cada impressão para o horímetro do painel
  if ((next.gcodeState === 'RUNNING' || next.gcodeState === 'PREPARE') && !next.activePrintStartedAt) {
    next.activePrintStartedAt = Date.now();
  }
  if (next.gcodeState === 'FINISH' && prevState !== 'FINISH') {
    const started = next.activePrintStartedAt || (Date.now() - 15 * 60 * 1000);
    const durationMin = Math.max(1, Math.round((Date.now() - started) / 60000));
    const jobName = next.subtaskName || next.gcodeFile || 'Impressão 3D';
    next.lastFinishedJob = {
      id: `job_${Date.now()}`,
      name: jobName,
      durationMin,
      finishedAt: new Date().toISOString()
    };
    next.activePrintStartedAt = null;
  }
  if (next.gcodeState === 'IDLE' || next.gcodeState === 'FAILED') {
    next.activePrintStartedAt = null;
  }

  return next;
}

async function loadOrPromptConfig() {
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      if (cfg.ip && cfg.serial && cfg.accessCode) return cfg;
    } catch {
      // Re-prompt below if config.json is malformed
    }
  }

  console.log('\n======================================================');
  console.log('   3DEMIX — Configuracao da Ponte Bambu Lab A1 Combo  ');
  console.log('======================================================');
  console.log('Na tela da sua Bambu Lab A1, abra:');
  console.log('  1. Configuracoes -> Rede (WLAN)  -> anote o IP');
  console.log('  2. Configuracoes -> Dispositivo  -> anote o Numero de Serie (SN)');
  console.log('  3. Configuracoes -> Modo LAN     -> anote o Codigo de Acesso (8 digitos)\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const ip = (await rl.question('IP da Bambu Lab A1 (ex: 192.168.1.50): ')).trim();
    const serial = (await rl.question('Numero de Serie / SN (ex: 03919A...): ')).trim().toUpperCase();
    const accessCode = (await rl.question('Codigo de Acesso / Access Code (8 caracteres): ')).trim();
    const printerName = (await rl.question('Nome da impressora [Bambu Lab A1 Combo]: ')).trim() || 'Bambu Lab A1 Combo';

    if (!ip || !serial || !accessCode) {
      console.error('\nERRO: IP, Numero de Serie e Codigo de Acesso sao obrigatorios.');
      process.exit(1);
    }
    const cfg = { ip, serial, accessCode, printerName };
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
    console.log(`\nConfiguracao salva em ${CONFIG_PATH}!\n`);
    return cfg;
  } finally {
    rl.close();
  }
}

function startHttpServer(getState) {
  const server = http.createServer((req, res) => {
    // Permite acesso do painel HTTPS (https://meumundo3dpainel.web.app) para 127.0.0.1
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.url === '/status' || req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(getState()));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  server.listen(PORT, '127.0.0.1', () => {
    console.log(`[3DEMIX Ponte] Servidor local ativo em http://127.0.0.1:${PORT}/status`);
    console.log('[3DEMIX Ponte] Abra https://meumundo3dpainel.web.app — o painel vai conectar automaticamente!');
  });
}

async function main() {
  if (IS_DEMO) {
    let state = {
      ...createInitialState('Bambu Lab A1 Combo (Simulador)'),
      connected: true,
      gcodeState: 'RUNNING',
      subtaskName: 'Suporte Gamer 2 Controles + Headset',
      percent: 42,
      remainingMin: 68,
      layerNum: 76,
      totalLayers: 180,
      nozzleTemp: 220.2,
      nozzleTarget: 220,
      bedTemp: 65.0,
      bedTarget: 65,
      amsTrays: [
        { slot: 1, empty: false, type: 'PLA', name: 'PLA Preto', color: '#1F2937', remain: 82, active: true },
        { slot: 2, empty: false, type: 'PLA', name: 'PLA Branco', color: '#F8FAFC', remain: 65, active: false },
        { slot: 3, empty: false, type: 'PLA', name: 'PLA Azul Royal', color: '#0A3FD6', remain: 90, active: false },
        { slot: 4, empty: false, type: 'PETG', name: 'PETG Ciano', color: '#00E5FF', remain: 48, active: false }
      ]
    };
    setInterval(() => {
      state = {
        ...state,
        percent: state.percent >= 100 ? 5 : state.percent + 1,
        layerNum: Math.min(state.totalLayers, Math.round((state.percent / 100) * state.totalLayers)),
        remainingMin: Math.max(0, Math.round(((100 - state.percent) / 100) * 115)),
        lastUpdateTs: Date.now()
      };
    }, 4000);
    startHttpServer(() => state);
    return;
  }

  const cfg = await loadOrPromptConfig();
  let state = createInitialState(cfg.printerName || 'Bambu Lab A1 Combo');
  startHttpServer(() => state);

  const brokerUrl = `mqtts://${cfg.ip}:8883`;
  const reportTopic = `device/${cfg.serial}/report`;
  const requestTopic = `device/${cfg.serial}/request`;

  console.log(`[3DEMIX Ponte] Conectando na Bambu Lab A1 em ${brokerUrl}...`);

  const client = mqtt.connect(brokerUrl, {
    username: 'bblp',
    password: cfg.accessCode,
    rejectUnauthorized: false,
    reconnectPeriod: 5000,
    connectTimeout: 10000
  });

  const requestPushAll = () => {
    if (!client.connected) return;
    client.publish(
      requestTopic,
      JSON.stringify({
        pushing: { sequence_id: String(Date.now()), command: 'pushall', version: 1, push_target: 1 }
      })
    );
  };

  client.on('connect', () => {
    console.log('[3DEMIX Ponte] Conectado a Bambu Lab A1! Aguardando telemetria...');
    state = { ...state, connected: true, lastError: null, lastUpdateTs: Date.now() };
    client.subscribe(reportTopic, (err) => {
      if (err) {
        console.error('[3DEMIX Ponte] Erro ao assinar topico:', err.message);
        state = { ...state, lastError: err.message };
        return;
      }
      requestPushAll();
    });
  });

  // A A1 pode enviar apenas deltas; pede snapshot completo a cada 60s
  setInterval(requestPushAll, 60000);

  client.on('message', (_topic, message) => {
    try {
      const parsed = JSON.parse(message.toString());
      state = mergeBambuReport(state, parsed);
    } catch {
      // Ignora pacotes malformados
    }
  });

  client.on('error', (err) => {
    console.error('[3DEMIX Ponte] Erro MQTT:', err.message);
    state = { ...state, connected: false, lastError: err.message, lastUpdateTs: Date.now() };
  });

  client.on('close', () => {
    state = { ...state, connected: false, lastUpdateTs: Date.now() };
  });
}

// Só executa o servidor se rodado diretamente (permite importar funções nos testes)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('[3DEMIX Ponte] Erro fatal:', err);
    process.exit(1);
  });
}
