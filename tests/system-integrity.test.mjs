// Testes de integridade ponta-a-ponta do sistema 3DEMIX (v2.17.0):
// Sintaxe JS, segurança da Vitrine (zero innerHTML), contratos de IDs/handlers,
// sincronização de versões/caches, contratos Vitrine ↔ Kanban ↔ WhatsApp Queue ↔ Avaliações
// e auditoria estrutural de firestore.rules.
// Rodar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('Sintaxe JS: todos os arquivos public/*.js e o módulo inline de index.html passam em node --check', () => {
  const jsFiles = fs.readdirSync(PUBLIC_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length >= 10, 'Esperado pelo menos 10 arquivos JS em public/');

  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', path.join(PUBLIC_DIR, file)], { stdio: 'pipe' });
  }

  const indexHtml = read('public/index.html');
  const modMatch = indexHtml.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(modMatch, 'Bloco <script type="module"> não encontrado em public/index.html');

  const tmpFile = path.join('/tmp', `check_index_mod_${process.pid}.mjs`);
  fs.writeFileSync(tmpFile, modMatch[1], 'utf8');
  try {
    execFileSync(process.execPath, ['--check', tmpFile], { stdio: 'pipe' });
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
});

test('Segurança da Vitrine: zero innerHTML e zero handlers inline em vitrine.js e vitrine-cliente.js', () => {
  for (const rel of ['public/vitrine.js', 'public/vitrine-cliente.js']) {
    const codeOnly = read(rel)
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');
    assert.equal(/\binnerHTML\b/.test(codeOnly), false, `innerHTML proibido encontrado em ${rel}`);
    assert.equal(/\bouterHTML\b/.test(codeOnly), false, `outerHTML proibido encontrado em ${rel}`);
    assert.equal(/\binsertAdjacentHTML\b/.test(codeOnly), false, `insertAdjacentHTML proibido encontrado em ${rel}`);
  }
});

test('Vitrine DOM: todos os porId() usados em vitrine.js e vitrine-cliente.js existem em public/vitrine.html', () => {
  const vHtml = read('public/vitrine.html');
  const htmlIds = new Set([...vHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

  const missing = [];
  for (const rel of ['public/vitrine.js', 'public/vitrine-cliente.js']) {
    const src = read(rel);
    for (const m of src.matchAll(/porId\(['"]([^'"]+)['"]\)/g)) {
      if (!htmlIds.has(m[1])) missing.push(`${rel}: #${m[1]}`);
    }
  }
  assert.deepEqual(missing, [], `IDs faltando em public/vitrine.html: ${missing.join(', ')}`);
});

test('Painel Admin DOM: todos os handlers inline e getElementById() estáticos existem', () => {
  const html = read('public/index.html');
  const panelScripts = [
    'public/app.js',
    'public/badge-maker.js',
    'public/invoice-importer.js',
    'public/sales-tools.js',
    'public/team-audit.js',
    'public/workspace-access.js',
    'public/notifications-center.js',
    'public/manager-dashboard.js',
    'public/tasks-board.js',
    'public/promo-campaign.js',
  ];
  const allCode = panelScripts.map(read).join('\n') + '\n' + html;

  const builtIns = new Set([
    'alert', 'confirm', 'prompt', 'close', 'print', 'event', 'if',
    'setTimeout', 'clearTimeout', 'stopPropagation', 'toUpperCase',
  ]);
  const missingHandlers = [];
  const checkedHandlers = new Set();
  for (const m of html.matchAll(/\bon(?:click|change|input|submit|keydown|keyup)="([^"]+)"/g)) {
    const fnMatch = m[1].match(/(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/);
    if (!fnMatch) continue;
    const fn = fnMatch[1];
    if (builtIns.has(fn) || checkedHandlers.has(fn)) continue;
    checkedHandlers.add(fn);
    const re = new RegExp(`(?:function\\s+${fn}\\b|window\\.${fn}\\s*=|const\\s+${fn}\\s*=|let\\s+${fn}\\s*=|var\\s+${fn}\\s*=)`);
    if (!re.test(allCode)) missingHandlers.push(fn);
  }
  assert.deepEqual(missingHandlers, [], `Handlers faltando no Painel: ${missingHandlers.join(', ')}`);

  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const missingIds = [];
  const checkedIds = new Set();
  for (const rel of panelScripts) {
    const src = read(rel);
    for (const m of src.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) {
      const id = m[1];
      if (checkedIds.has(id)) continue;
      checkedIds.add(id);
      if (!htmlIds.has(id) && !allCode.includes(`id="${id}"`) && !allCode.includes(`id='${id}'`)) {
        missingIds.push(`${rel}: #${id}`);
      }
    }
  }
  assert.deepEqual(missingIds, [], `IDs estáticos faltando em index.html: ${missingIds.join(', ')}`);
});

test('Versões, Service Worker e chaves de armazenamento preservadas', () => {
  const appJs = read('public/app.js');
  const swJs = read('public/sw.js');
  const badgeJs = read('public/badge-maker.js');

  const verMatch = appJs.match(/const APP_VERSION = '(v[\d.]+)';/);
  assert.ok(verMatch, 'APP_VERSION não encontrado em public/app.js');
  const version = verMatch[1];

  assert.match(swJs, new RegExp(`const CACHE_NAME = '3demix-${version.replace(/\./g, '\\.')}';`), 'CACHE_NAME em sw.js deve bater com APP_VERSION');
  const vitrineHtml = read('public/vitrine.html');
  assert.match(vitrineHtml, new RegExp(`id="vitrineVersao"[^>]*>${version.replace(/\./g, '\\.')}<`), 'Versão no rodapé de vitrine.html deve bater exatamente com APP_VERSION do Painel');
  assert.match(swJs, /'\/workspace-access\.js'/, 'sw.js deve listar /workspace-access.js');
  assert.match(swJs, /'\/vitrine-cliente\.js'/, 'sw.js deve listar /vitrine-cliente.js');

  // Chaves críticas de persistência local NUNCA podem mudar
  assert.match(appJs, /const STORAGE_KEY = 'meu_mundo_3d_state_v2';/);
  assert.match(appJs, /const IMAGES_STORAGE_KEY = 'meu_mundo_3d_images_v2';/);
  assert.match(badgeJs, /3demix_saved_badges_v1/);
});

test('Contratos Vitrine ↔ Kanban ↔ Robô WhatsApp ↔ Avaliações', () => {
  const vitrineCliente = read('public/vitrine-cliente.js');
  const appJs = read('public/app.js');
  const indexHtml = read('public/index.html');

  // 1. Vitrine grava pedido em store_orders com status 'afazer' e enfileira whatsapp_queue determinístico
  assert.match(vitrineCliente, /doc\(db, 'store_orders', orderId\)/);
  assert.match(vitrineCliente, /status:\s*'afazer'/);
  assert.match(vitrineCliente, /const draftId = `wa_\$\{orderId\}_afazer`;/);
  assert.match(vitrineCliente, /doc\(db, 'whatsapp_queue', draftId\)/);
  assert.match(vitrineCliente, /targetType:\s*'private'/);
  assert.match(vitrineCliente, /stage:\s*'afazer'/);
  assert.match(vitrineCliente, /viacep\.com\.br\/ws\/\$\{cep\}\/json\//);

  // 2. Avaliações criadas com approved: false e fluxo inteligente 4-5★ Google / 1-3★ WhatsApp
  assert.match(vitrineCliente, /doc\(db, 'store_reviews', reviewId\)/);
  assert.match(vitrineCliente, /approved:\s*false/);
  assert.match(vitrineCliente, /notaSelecionada >= 4/);
  assert.match(vitrineCliente, /googleReviewUrl/);
  assert.match(vitrineCliente, /mensagemSuporteAvaliacao/);

  // 3. Painel inclui storeUid, pixKey e googleReviewUrl na vitrine e sincroniza Kanban ↔ store_orders ↔ whatsapp_queue
  assert.match(appJs, /storeUid:\s*window\._workspaceUid/);
  assert.match(appJs, /pixKey:\s*state\.config\.pixKey/);
  assert.match(appJs, /googleReviewUrl:\s*state\.config\.googleReviewUrl/);
  assert.match(appJs, /window\._onKanbanOrderMoved\(order, targetStageId, prevStatus\)/);
  assert.match(appJs, /window\._syncStoreOrdersIntoKanban\s*=/);
  assert.match(appJs, /window\._renderStoreReviewsModeration\s*=/);

  assert.match(indexHtml, /storeUid:\s*workspaceUid/);
  assert.match(indexHtml, /collection\(db, 'store_orders'\),\s*where\('storeUid', '==', targetStoreUid\)/);
  assert.match(indexHtml, /collection\(db, 'store_reviews'\),\s*where\('storeUid', '==', targetStoreUid\)/);
  assert.match(indexHtml, /updateDoc\(doc\(db, 'store_orders', order\.storeOrderId\)/);
  assert.match(indexHtml, /doc\(db, 'whatsapp_queue', draftId\)/);
  assert.match(indexHtml, /window\._approveStoreReview\s*=/);
  assert.match(indexHtml, /window\._deleteStoreReview\s*=/);
});

test('Auditoria de segurança de firestore.rules: chaves balanceadas e regras blindadas', () => {
  const rules = read('firestore.rules');

  // Chaves balanceadas (evita erro de sintaxe ao publicar no Firebase Console)
  let depth = 0;
  for (const ch of rules) {
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, 'Chave "}" sem abertura correspondente em firestore.rules');
  }
  assert.equal(depth, 0, 'Chaves "{" e "}" desbalanceadas em firestore.rules');

  assert.match(rules, /rules_version = '2';/);
  assert.match(rules, /service cloud\.firestore/);

  // Proteção contra auto-promoção a co_owner (sem wildcard recursivo {document=**} em users/{storeUid})
  assert.equal(/match \/users\/\{storeUid\}\/\{document=\*\*\}/.test(rules), false, 'Wildcard recursivo em users/{storeUid} abriria brecha sobre members/');
  assert.match(rules, /match \/users\/\{storeUid\}\/members\/\{memberUid\}/);

  // Proteção de public_vitrine/loja: bloqueado exclusivamente para a loja oficial 3DEMIX
  assert.match(rules, /docId == 'loja'/);
  assert.match(rules, /isStoreMember\('HS5wHc6fjeNCHSsh4C3qcvN9NYH2'\)/);
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(request\.resource\.data\.storeUid\)\/app\/state\)/);

  // Coleções da Área do Cliente
  assert.match(rules, /match \/customer_profiles\/\{customerUid\}/);
  assert.match(rules, /match \/store_orders\/\{orderId\}/);
  assert.match(rules, /request\.resource\.data\.status == 'afazer'/);
  assert.match(rules, /resource\.data\.status == 'enviado'/);
  assert.match(rules, /hasOnly\(\['reviewed', 'reviewId', 'reviewRating', 'reviewedAt'\]\)/);

  assert.match(rules, /match \/store_reviews\/\{reviewId\}/);
  assert.match(rules, /allow read: if resource\.data\.approved == true/);
  assert.match(rules, /request\.resource\.data\.approved == false/);

  // Blindagem anti-spam de whatsapp_queue
  assert.match(rules, /match \/whatsapp_queue\/\{draftId\}/);
  assert.match(rules, /draftId == \('wa_' \+ request\.resource\.data\.orderId \+ '_afazer'\)/);
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/store_orders\/\$\(request\.resource\.data\.orderId\)\)/);
  assert.match(rules, /request\.resource\.data\.message\.size\(\) <= 1500/);
  assert.match(rules, /request\.resource\.data\.targetType == 'private'/);
});

test('Cloud Function Melhor Envio: functions/index.js passa em node --check e valida secret/CORS', () => {
  const fnPath = path.join(ROOT, 'functions', 'index.js');
  execFileSync(process.execPath, ['--check', fnPath], { stdio: 'pipe' });
  const src = read('functions/index.js');
  assert.match(src, /defineSecret\('MELHOR_ENVIO_TOKEN'\)/);
  assert.match(src, /southamerica-east1/);
  assert.match(src, /melhorenvio\.com\.br\/api\/v2\/me\/shipment\/calculate/);
  assert.match(src, /https:\/\/3demix\.com\.br/);
});
