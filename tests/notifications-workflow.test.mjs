// Testes funcionais da Etapa 4 (v2.19.0):
// Valida Central de Notificações, Deduplicação, Scanner de SLA/Atrasos,
// Observações de Pedidos (cliente vs interna), Monitor da Fila WhatsApp e Painel Gerencial.
// Rodar: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createSandbox(initialState = {}) {
  const elements = new Map();
  const makeEl = (id) => ({
    id,
    textContent: '',
    innerHTML: '',
    value: '',
    checked: false,
    className: '',
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      toggle(c, force) {
        if (force === undefined) {
          if (this._set.has(c)) this._set.delete(c);
          else this._set.add(c);
        } else if (force) this._set.add(c);
        else this._set.delete(c);
      },
      contains(c) { return this._set.has(c); },
    },
  });

  const savedNotifs = [];
  const queuedWa = [];
  const retriedIds = [];
  const readMarks = [];

  const sandbox = {
    console,
    Date,
    Math,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, makeEl(id));
        return elements.get(id);
      },
    },
    window: null,
  };
  sandbox.window = sandbox;
  sandbox._currentUid = 'uid_owner';
  sandbox._workspaceRole = 'owner';
  sandbox.getActiveOperator = () => ({ id: 'usr_admin', name: 'Demetrios', role: 'Administrador', isAdmin: true });
  sandbox._getAppState = () => initialState;
  sandbox._saveNotificationToCloud = (id, payload) => savedNotifs.push({ id, payload });
  sandbox._markNotificationReadInCloud = (id, key) => readMarks.push({ id, key });
  sandbox._enqueueInternalWhatsApp = (item) => queuedWa.push(item);
  sandbox._retryWhatsAppQueueInCloud = async (id) => { retriedIds.push(id); return true; };
  sandbox.toast = () => {};

  const notifCode = fs.readFileSync(path.join(ROOT, 'public/notifications-center.js'), 'utf8');
  const mgrCode = fs.readFileSync(path.join(ROOT, 'public/manager-dashboard.js'), 'utf8');
  vm.runInNewContext(notifCode, sandbox, { filename: 'notifications-center.js' });
  vm.runInNewContext(mgrCode, sandbox, { filename: 'manager-dashboard.js' });

  return { sandbox, elements, savedNotifs, queuedWa, retriedIds, readMarks };
}

test('Notificações: deduplicação por eventKey impede duplicidade na Central e no WhatsApp', () => {
  const { sandbox, savedNotifs, queuedWa } = createSandbox({});

  const opts = {
    eventKey: 'order_new_ord_100',
    severity: 'important',
    category: 'pedido',
    title: 'Novo pedido #3DX-100',
    body: 'Maria • 2x Suporte',
    targetAudience: 'all',
    entityType: 'order',
    entityId: 'ord_100',
    whatsappTargets: [{ name: 'Demetrios', phone: '31999998888', message: 'Novo pedido!' }],
  };

  const first = sandbox.pushSystemNotification(opts);
  const second = sandbox.pushSystemNotification(opts);

  assert.ok(first, 'Primeira notificação deve retornar ID');
  assert.equal(second, null, 'Segunda chamada com mesmo eventKey deve ser ignorada');
  assert.equal(savedNotifs.length, 1);
  assert.equal(queuedWa.length, 1);
  assert.equal(queuedWa[0].targetPhone, '5531999998888');
});

test('Notificações: leitura individual e marcar todas como lidas atualizam o sino', () => {
  const { sandbox, elements, readMarks } = createSandbox({});
  const id1 = sandbox.pushSystemNotification({ eventKey: 'ev_1', title: 'Alerta 1', severity: 'urgent' });
  const id2 = sandbox.pushSystemNotification({ eventKey: 'ev_2', title: 'Alerta 2', severity: 'info' });

  assert.equal(elements.get('notifBellBadge').textContent, '2');
  sandbox.markNotificationRead(id1);
  assert.equal(elements.get('notifBellBadge').textContent, '1');
  sandbox.markAllNotificationsRead();
  assert.equal(elements.get('notifBellBadge').textContent, '0');
  assert.equal(readMarks.length, 2);
  assert.ok(id2);
});

test('Scanner SLA Gerencial: detecta pedido sem responsável, parado > 24h, tarefa atrasada e sobrecarga', () => {
  const now = Date.now();
  const thirtyHoursAgo = new Date(now - 30 * 3600 * 1000).toISOString();
  const yesterday = new Date(now - 2 * 86400 * 1000).toISOString().slice(0, 10);

  const state = {
    team: [
      { id: 'u1', name: 'Demetrios', isAdmin: true, active: true, whatsapp: '31988887777' },
      { id: 'u2', name: 'Monica', isAdmin: false, active: true, whatsapp: '31977776666' },
    ],
    orders: [
      { id: 'o1', orderCode: '3DX-A1', client: 'João', prodName: 'Suporte', qty: 1, status: 'afazer', assigneeId: '', stageEnteredAt: thirtyHoursAgo },
    ],
    tasks: [
      { id: 't1', title: 'Tarefa 1', status: 'todo', assigneeId: 'u2', dueDate: yesterday },
      { id: 't2', title: 'Tarefa 2', status: 'todo', assigneeId: 'u2' },
      { id: 't3', title: 'Tarefa 3', status: 'doing', assigneeId: 'u2' },
      { id: 't4', title: 'Tarefa 4', status: 'doing', assigneeId: 'u2' },
      { id: 't5', title: 'Tarefa 5', status: 'review', assigneeId: 'u2' },
    ],
  };

  const { sandbox, savedNotifs, queuedWa } = createSandbox(state);
  sandbox.runOperationalHealthCheck();
  // Rodar 2x no mesmo dia não pode duplicar nenhum alerta!
  sandbox.runOperationalHealthCheck();

  const keys = savedNotifs.map((n) => n.payload.eventKey);
  assert.ok(keys.some((k) => k.startsWith('order_unassigned_o1_')), 'Deve alertar pedido sem responsável');
  assert.ok(keys.some((k) => k.startsWith('order_stale_o1_afazer_')), 'Deve alertar pedido parado > 24h');
  assert.ok(keys.some((k) => k.startsWith('task_overdue_digest_')), 'Deve alertar resumo de tarefas atrasadas');
  assert.ok(keys.some((k) => k.startsWith('member_overload_u2_')), 'Deve alertar sobrecarga (>= 5 tarefas)');
  assert.equal(savedNotifs.length, 4, 'Segunda execução não deve gerar alertas duplicados');
  assert.ok(queuedWa.length >= 2, 'Alertas urgentes devem enfileirar aviso no WhatsApp da equipe/gerência');
});

test('Monitor da Fila WhatsApp e Reenvio: exibe falhas no badge e dispara retry corretamente', async () => {
  const { sandbox, elements, retriedIds } = createSandbox({});
  sandbox._applyCloudWhatsAppQueue([
    { id: 'wa_1', status: 'sent', title: 'Enviado OK', targetName: 'Ana', targetPhone: '5531999990000' },
    { id: 'wa_2', status: 'failed', title: 'Falhou', targetName: 'Beto', targetPhone: '5531000', lastBotError: 'Número não encontrado' },
  ]);

  assert.equal(elements.get('notifBellBadge').textContent, '1', 'Falha na fila deve somar no badge do sino para admin');
  await sandbox.retryWhatsAppQueueItem('wa_2');
  assert.deepEqual(retriedIds, ['wa_2']);
});

test('Painel Gerencial: calcula KPIs por colaborador, sobrecarga e pendências', () => {
  const now = Date.now();
  const state = {
    team: [
      { id: 'u1', name: 'Demetrios', role: 'Dono', isAdmin: true, active: true, whatsapp: '31988887777' },
      { id: 'u2', name: 'Monica', role: 'Vendas', isAdmin: false, active: true, whatsapp: '31977776666' },
    ],
    orders: [
      { id: 'o1', orderCode: '3DX-1', client: 'Ana', prodName: 'Vaso', qty: 1, status: 'afazer', assigneeId: '', stageEnteredAt: new Date(now - 26 * 3600 * 1000).toISOString() },
      { id: 'o2', orderCode: '3DX-2', client: 'Leo', prodName: 'Suporte', qty: 2, status: 'enviado', assigneeId: 'u2', createdAt: now - 10 * 3600 * 1000, completedAt: now - 2 * 3600 * 1000 },
    ],
    tasks: [
      { id: 't1', title: 'Revisar pedido', status: 'todo', assigneeId: 'u2', dueDate: '2020-01-01' },
    ],
  };

  const { sandbox, elements } = createSandbox(state);
  sandbox.renderManagerDashboard();
  const html = elements.get('managerDashboardContent').innerHTML;

  assert.match(html, /Monica/);
  assert.match(html, /Demetrios/);
  assert.match(html, /Pedido sem responsável/);
  assert.match(html, /Parado há 26h/);
  assert.match(html, /Tarefa atrasada/);
  assert.match(html, /8\.0h/, 'Deve calcular tempo médio de atendimento (8.0h)');
});

test('Contratos de Observações e Regras v2.19.0: cliente vê apenas observações visíveis e firestore.rules libera notifications', () => {
  const vitrineCliente = fs.readFileSync(path.join(ROOT, 'public/vitrine-cliente.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');

  assert.match(vitrineCliente, /obsVisiveis/);
  assert.match(vitrineCliente, /visibleToCustomer !== false/);
  assert.match(vitrineCliente, /Atualizações da equipe 3DEMIX/);
  assert.match(indexHtml, /window\._onOrderObservationAdded\s*=/);
  assert.match(indexHtml, /wa_obs_\$\{obsEntry\.id\}/);
  assert.match(rules, /match \/users\/\{storeUid\}\/notifications\/\{notifId\}/);
});

test('v2.22.0 Homologação: PIX-only, comprovante obrigatório, horário Brasília, sync tempo real e card 3DEMIX nas mensagens', async () => {
  const { meiosPagamentoAtivos } = await import('../public/vitrine-core.js');
  // Padrão PIX-only quando paymentMethods não configurado
  assert.deepEqual(meiosPagamentoAtivos({}), { pix: true, card: false, cash: false });
  // Respeita parâmetro administrativo quando cartão for habilitado no futuro
  assert.deepEqual(meiosPagamentoAtivos({ paymentMethods: { pix: true, card: true, cash: false } }), { pix: true, card: true, cash: false });

  const rules = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /paymentMethod == 'pix'/);
  assert.match(rules, /paymentStatus == 'aguardando_pagamento'/);

  const vitrineJs = fs.readFileSync(new URL('../public/vitrine.js', import.meta.url), 'utf8');
  assert.match(vitrineJs, /onSnapshot\(doc\(fb\.db,\s*'public_vitrine'/);

  const vitrineClienteJs = fs.readFileSync(new URL('../public/vitrine-cliente.js', import.meta.url), 'utf8');
  assert.match(vitrineClienteJs, /comprovante de pagamento PIX/i);
  assert.match(vitrineClienteJs, /https:\/\/3demix\.com\.br/);
  assert.match(vitrineClienteJs, /paymentStatus:\s*'aguardando_pagamento'/);

  const appJs = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(appJs, /function formatBrasiliaDateTime/);
  assert.match(appJs, /America\/Sao_Paulo/);
  assert.match(appJs, /window\.confirmOrderPixPayment/);
});
