// ============================================================================
// 3DEMIX — Painel Gerencial de Equipe, Produtividade & Gargalos de Produção
// ============================================================================
(function () {
  const STALE_LIMIT_HOURS = { afazer: 24, imprimindo: 48, embalando: 24 };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toMs(val) {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    if (typeof val.toMillis === 'function') return val.toMillis();
    const p = Date.parse(val);
    return Number.isFinite(p) ? p : 0;
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function isOrderStale(o, nowMs) {
    if (!o || o.status === 'enviado') return { stale: false, hours: 0, limit: 24 };
    const entered = toMs(o.stageEnteredAt || o.createdAt);
    const limit = STALE_LIMIT_HOURS[o.status] || 24;
    if (!entered) return { stale: false, hours: 0, limit };
    const hours = (nowMs - entered) / (1000 * 60 * 60);
    return { stale: hours >= limit, hours: Math.round(hours), limit };
  }

  function formatDurationHours(hours) {
    if (!Number.isFinite(hours) || hours <= 0) return '—';
    if (hours < 24) return `${hours.toFixed(1)}h`;
    const days = Math.floor(hours / 24);
    const rem = Math.round(hours % 24);
    return rem > 0 ? `${days}d ${rem}h` : `${days}d`;
  }

  window.isOrderStaleMeta = function (order) {
    return isOrderStale(order, Date.now());
  };

  window.renderManagerDashboard = function () {
    const container = document.getElementById('managerDashboardContent');
    if (!container) return;

    const st = window._getAppState ? window._getAppState() : null;
    if (!st) return;

    const nowMs = Date.now();
    const today = todayIso();
    const orders = Array.isArray(st.orders) ? st.orders : [];
    const tasks = Array.isArray(st.tasks) ? st.tasks : [];
    const team = Array.isArray(st.team) ? st.team.filter((m) => m.active !== false) : [];

    const activeOrders = orders.filter((o) => o.status !== 'enviado');
    const unassignedOrders = activeOrders.filter((o) => !o.assigneeId);
    const staleOrders = activeOrders
      .map((o) => ({ order: o, meta: isOrderStale(o, nowMs) }))
      .filter((x) => x.meta.stale);
    const overdueTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'concluido' && t.dueDate && t.dueDate < today);

    // Tempo médio geral de atendimento/produção (pedidos concluídos com createdAt e completedAt/stageEnteredAt)
    const completedOrders = orders.filter((o) => o.status === 'enviado');
    const durations = completedOrders
      .map((o) => {
        const start = toMs(o.createdAt);
        const end = toMs(o.completedAt || o.stageEnteredAt);
        return start > 0 && end > start ? (end - start) / (1000 * 60 * 60) : 0;
      })
      .filter((h) => h > 0 && h < 720);
    const avgOrderHours = durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

    // Métricas por colaborador
    const memberCards = team.map((m) => {
      const mOrdersActive = activeOrders.filter((o) => o.assigneeId === m.id);
      const mOrdersDone = completedOrders.filter((o) => o.assigneeId === m.id);
      const mDurations = mOrdersDone
        .map((o) => {
          const s = toMs(o.createdAt);
          const e = toMs(o.completedAt || o.stageEnteredAt);
          return s > 0 && e > s ? (e - s) / (1000 * 60 * 60) : 0;
        })
        .filter((h) => h > 0 && h < 720);
      const mAvgH = mDurations.length > 0 ? mDurations.reduce((a, b) => a + b, 0) / mDurations.length : 0;

      const mTasks = tasks.filter((t) => (
        Array.isArray(t.assigneeIds) && t.assigneeIds.length > 0
          ? t.assigneeIds.includes(m.id)
          : t.assigneeId === m.id
      ));
      const tTodo = mTasks.filter((t) => t.status === 'todo' || t.status === 'afazer').length;
      const tDoing = mTasks.filter((t) => t.status === 'doing' || t.status === 'review' || t.status === 'andamento' || t.status === 'revisao').length;
      const tDone = mTasks.filter((t) => t.status === 'done' || t.status === 'concluido').length;
      const tLate = mTasks.filter((t) => t.status !== 'done' && t.status !== 'concluido' && t.dueDate && t.dueDate < today).length;
      const loadScore = mOrdersActive.length + tTodo + tDoing;

      const loadBadge = loadScore >= 6 || tLate >= 2
        ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/15 text-red-700 dark:text-red-300">🔥 Sobrecarga</span>'
        : (loadScore >= 4 || tLate === 1
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300">⚠️ Atenção</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ Equilibrado</span>');

      return `
        <div class="p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-extrabold truncate">${m.isAdmin ? '👑 ' : '👤 '}${esc(m.name)}</div>
              <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(m.role || 'Colaborador')}${m.whatsapp ? ` • 📱 ${esc(m.whatsapp)}` : ''}</div>
            </div>
            ${loadBadge}
          </div>

          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)]">
              <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Pedidos Ativos / Concluídos</div>
              <div class="text-sm font-black tabular-nums">${mOrdersActive.length} <span class="text-xs font-semibold text-[var(--muted-foreground)]">/ ${mOrdersDone.length}</span></div>
            </div>
            <div class="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)]">
              <div class="text-[10px] text-[var(--muted-foreground)] font-semibold">Tempo Médio</div>
              <div class="text-sm font-black tabular-nums">${formatDurationHours(mAvgH)}</div>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-1.5 text-center text-[10px]">
            <div class="p-1.5 rounded-lg bg-[var(--secondary)]">
              <div class="font-black text-xs tabular-nums">${tTodo}</div>
              <div class="text-[var(--muted-foreground)]">Pendentes</div>
            </div>
            <div class="p-1.5 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300">
              <div class="font-black text-xs tabular-nums">${tDoing}</div>
              <div>Andam.</div>
            </div>
            <div class="p-1.5 rounded-lg ${tLate > 0 ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'}">
              <div class="font-black text-xs tabular-nums">${tLate}</div>
              <div>Atrasadas</div>
            </div>
            <div class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <div class="font-black text-xs tabular-nums">${tDone}</div>
              <div>Feitas</div>
            </div>
          </div>
        </div>`;
    }).join('');

    // Lista de gargalos / alertas acionáveis
    const alertsHtml = [];
    unassignedOrders.forEach((o) => {
      alertsHtml.push(`
        <button type="button" onclick="switchTab('producao'); setTimeout(() => openOrderObservationsModal('${esc(o.id)}'), 100);" class="w-full text-left p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-500 flex items-center justify-between gap-2 cursor-pointer">
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-amber-800 dark:text-amber-200">⚠️ Pedido sem responsável: ${esc(o.orderCode ? '#' + o.orderCode : o.client)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(o.client)} • ${o.qty}x ${esc(o.prodName)} (${esc(o.status)})</div>
          </div>
          <span class="text-xs font-bold text-[var(--primary)] shrink-0">Atribuir →</span>
        </button>`);
    });
    staleOrders.forEach(({ order: o, meta }) => {
      alertsHtml.push(`
        <button type="button" onclick="switchTab('producao'); setTimeout(() => openOrderObservationsModal('${esc(o.id)}'), 100);" class="w-full text-left p-3 rounded-xl bg-red-500/10 border border-red-500/30 hover:border-red-500 flex items-center justify-between gap-2 cursor-pointer">
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-red-700 dark:text-red-300">🚨 Parado há ${meta.hours}h (limite ${meta.limit}h): ${esc(o.orderCode ? '#' + o.orderCode : o.client)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(o.client)} • ${esc(o.prodName)} • Etapa: ${esc(o.status)}${o.assigneeName ? ` • Resp.: ${esc(o.assigneeName)}` : ''}</div>
          </div>
          <span class="text-xs font-bold text-[var(--primary)] shrink-0">Abrir →</span>
        </button>`);
    });
    overdueTasks.forEach((t) => {
      alertsHtml.push(`
        <button type="button" onclick="switchTab('tarefas'); setTimeout(() => openTaskModal('${esc(t.id)}'), 100);" class="w-full text-left p-3 rounded-xl bg-red-500/10 border border-red-500/30 hover:border-red-500 flex items-center justify-between gap-2 cursor-pointer">
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-red-700 dark:text-red-300">⏰ Tarefa atrasada: ${esc(t.title)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">Prazo: ${esc(t.dueDate.split('-').reverse().join('/'))}${t.assigneeName ? ` • Resp.: ${esc(t.assigneeName)}` : ' • Sem responsável'}</div>
          </div>
          <span class="text-xs font-bold text-[var(--primary)] shrink-0">Ver tarefa →</span>
        </button>`);
    });

    container.innerHTML = `
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div class="friendly-card p-3.5">
          <div class="text-[11px] text-[var(--muted-foreground)] font-semibold">Pedidos Ativos</div>
          <div class="text-xl font-black tabular-nums mt-0.5">${activeOrders.length}</div>
        </div>
        <div class="friendly-card p-3.5">
          <div class="text-[11px] text-[var(--muted-foreground)] font-semibold">Sem Responsável</div>
          <div class="text-xl font-black tabular-nums mt-0.5 ${unassignedOrders.length > 0 ? 'text-amber-600' : 'text-emerald-600'}">${unassignedOrders.length}</div>
        </div>
        <div class="friendly-card p-3.5">
          <div class="text-[11px] text-[var(--muted-foreground)] font-semibold">Parados (SLA)</div>
          <div class="text-xl font-black tabular-nums mt-0.5 ${staleOrders.length > 0 ? 'text-red-600' : 'text-emerald-600'}">${staleOrders.length}</div>
        </div>
        <div class="friendly-card p-3.5">
          <div class="text-[11px] text-[var(--muted-foreground)] font-semibold">Tarefas Atrasadas</div>
          <div class="text-xl font-black tabular-nums mt-0.5 ${overdueTasks.length > 0 ? 'text-red-600' : 'text-emerald-600'}">${overdueTasks.length}</div>
        </div>
        <div class="friendly-card p-3.5 col-span-2 sm:col-span-1">
          <div class="text-[11px] text-[var(--muted-foreground)] font-semibold">Tempo Médio</div>
          <div class="text-xl font-black tabular-nums mt-0.5">${formatDurationHours(avgOrderHours)}</div>
        </div>
      </div>

      <div class="friendly-card p-4 sm:p-5 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-extrabold">🚨 Pendências &amp; Gargalos da Operação (${alertsHtml.length})</h3>
            <p class="text-xs text-[var(--muted-foreground)]">Pedidos sem responsável, parados acima do prazo da etapa ou tarefas atrasadas.</p>
          </div>
          <button type="button" onclick="openNotificationsModal('queue')" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--primary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer whitespace-nowrap">🤖 Ver Fila do Robô WhatsApp</button>
        </div>
        ${alertsHtml.length > 0
          ? `<div class="space-y-2">${alertsHtml.join('')}</div>`
          : '<div class="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3 font-semibold">✅ Nenhum gargalo crítico agora! Todos os pedidos e tarefas estão acompanhados.</div>'}
      </div>

      <div class="friendly-card p-4 sm:p-5 space-y-3">
        <div>
          <h3 class="text-sm font-extrabold">👥 Carga &amp; Produtividade por Colaborador</h3>
          <p class="text-xs text-[var(--muted-foreground)]">Acompanhe pedidos atribuídos, tarefas ativas e equilíbrio da equipe em tempo real.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${memberCards || '<div class="text-xs text-[var(--muted-foreground)]">Cadastre colaboradores na aba Equipe & Crachás.</div>'}
        </div>
      </div>
    `;
  };
})();
