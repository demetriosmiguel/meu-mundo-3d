// 3DEMIX — Módulo de Tarefas / To-Do da Equipe (Kanban Drag & Drop + Recorrência + Placar + Cupom 80mm)
(function () {
  const TASK_STAGES = [
    { id: 'todo', label: 'A Fazer', icon: '📝', color: 'var(--muted-foreground)', prev: null, next: 'doing', nextLabel: '⚡ Iniciar' },
    { id: 'doing', label: 'Em Andamento', icon: '⚡', color: 'var(--chart-1)', prev: 'todo', next: 'review', nextLabel: '👀 Revisar' },
    { id: 'review', label: 'Revisão / Aguardando', icon: '👀', color: 'var(--warning)', prev: 'doing', next: 'done', nextLabel: '✅ Concluir' },
    { id: 'done', label: 'Concluído', icon: '✅', color: 'var(--success)', prev: 'review', next: null, nextLabel: '' }
  ];

  const PRIORITY_META = {
    high: { label: '🔴 Alta', cls: 'bg-red-500/15 text-red-600 dark:text-red-400', rank: 0 },
    medium: { label: '🟡 Média', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', rank: 1 },
    low: { label: '🟢 Baixa', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', rank: 2 }
  };

  const CATEGORY_ICONS = {
    'Modelagem': '🎨',
    'Manutenção': '🖨️',
    'Marketing': '📱',
    'Compras': '📦',
    'Financeiro': '💰',
    'Geral': '🔧'
  };

  const RECURRENCE_LABELS = {
    none: '',
    daily: '🔁 Diária',
    weekly: '🔁 Semanal',
    monthly: '🔁 Mensal'
  };

  let editingTaskId = null;
  let modalChecklistDraft = [];
  let draggedTaskId = null;
  let onlyMyTasks = false;
  let isTasksFallbackFs = false;
  let tasksClockTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAppState() {
    return window._getAppState ? window._getAppState() : null;
  }

  function persistApp() {
    if (window._persistAppState) window._persistAppState();
  }

  function ensureTasksState() {
    const st = getAppState();
    if (!st) return null;
    if (!Array.isArray(st.tasks)) st.tasks = [];
    return st;
  }

  function formatLocalIso(dObj) {
    const d = dObj instanceof Date ? dObj : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addRecurrenceDate(isoStr, recurrence) {
    const base = isoStr && /^\d{4}-\d{2}-\d{2}$/.test(isoStr)
      ? new Date(isoStr + 'T12:00:00')
      : new Date();
    if (recurrence === 'daily') base.setDate(base.getDate() + 1);
    else if (recurrence === 'weekly') base.setDate(base.getDate() + 7);
    else if (recurrence === 'monthly') base.setMonth(base.getMonth() + 1);
    return formatLocalIso(base);
  }

  function getTaskDueMeta(task) {
    if (task.status === 'done') {
      return { level: 'done', label: 'Concluída', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', border: 'border-[var(--border)]' };
    }
    if (!task.dueDate) {
      return { level: 'none', label: 'Sem prazo', cls: 'bg-[var(--secondary)] text-[var(--muted-foreground)]', border: 'border-[var(--border)]' };
    }
    const parts = String(task.dueDate).split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return { level: 'none', label: 'Sem prazo', cls: 'bg-[var(--secondary)] text-[var(--muted-foreground)]', border: 'border-[var(--border)]' };
    }
    const now = new Date();
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dueMid = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
    const days = Math.round((dueMid - todayMid) / 86400000);
    const shortDate = `${String(parts[2]).padStart(2, '0')}/${String(parts[1]).padStart(2, '0')}`;

    if (days < 0) {
      return { level: 'late', label: `🔴 Atrasada (${shortDate})`, cls: 'bg-red-500/15 text-red-600 dark:text-red-400', border: 'border-red-500/60' };
    }
    if (days === 0) {
      return { level: 'today', label: `🟡 Hoje (${shortDate})`, cls: 'bg-amber-500/20 text-amber-700 dark:text-amber-300', border: 'border-amber-500/60' };
    }
    if (days === 1) {
      return { level: 'soon', label: `🟡 Amanhã (${shortDate})`, cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', border: 'border-amber-400/50' };
    }
    return { level: 'ok', label: `📅 ${shortDate}`, cls: 'bg-[var(--secondary)] text-[var(--muted-foreground)]', border: 'border-[var(--border)]' };
  }

  function updateNavTasksBadge() {
    const st = ensureTasksState();
    const badge = document.getElementById('navTasksBadge');
    if (!st || !badge) return;
    const pending = st.tasks.filter((t) => t.status !== 'done').length;
    if (pending > 0) {
      badge.textContent = pending;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // =========================================================================
  // MODAL DE CRIAR / EDITAR TAREFA + CHECKLIST
  // =========================================================================
  function renderModalChecklist() {
    const box = document.getElementById('taskModalChecklist');
    if (!box) return;
    if (modalChecklistDraft.length === 0) {
      box.innerHTML = `<div class="text-[11px] text-[var(--muted-foreground)] italic">Nenhum passo adicionado ainda (opcional).</div>`;
      return;
    }
    box.innerHTML = modalChecklistDraft.map((item, idx) => `
      <div class="flex items-center gap-2 p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs">
        <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleDraftChecklistItem(${idx}, this.checked)" class="accent-[var(--primary)] w-4 h-4 cursor-pointer shrink-0" />
        <input type="text" value="${esc(item.text)}" onchange="updateDraftChecklistText(${idx}, this.value)" class="flex-1 min-w-0 bg-transparent focus:outline-none ${item.done ? 'line-through text-[var(--muted-foreground)]' : ''}" />
        <button type="button" onclick="removeDraftChecklistItem(${idx})" class="text-[var(--error)] font-bold px-1 cursor-pointer">✕</button>
      </div>
    `).join('');
  }

  window.addDraftChecklistItem = function () {
    const inp = document.getElementById('taskNewCheckItem');
    const txt = (inp ? inp.value : '').trim();
    if (!txt) return;
    modalChecklistDraft.push({ id: 'ck_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), text: txt, done: false });
    if (inp) { inp.value = ''; inp.focus(); }
    renderModalChecklist();
  };

  window.toggleDraftChecklistItem = function (idx, checked) {
    if (modalChecklistDraft[idx]) modalChecklistDraft[idx].done = Boolean(checked);
    renderModalChecklist();
  };

  window.updateDraftChecklistText = function (idx, val) {
    if (modalChecklistDraft[idx]) modalChecklistDraft[idx].text = String(val || '').trim();
  };

  window.removeDraftChecklistItem = function (idx) {
    modalChecklistDraft.splice(idx, 1);
    renderModalChecklist();
  };

  window.openTaskModal = function (taskId) {
    const st = ensureTasksState();
    if (!st) return;
    editingTaskId = taskId || null;

    const assigneeSel = document.getElementById('tskAssignee');
    if (assigneeSel) {
      const team = Array.isArray(st.team) ? st.team.filter((u) => u.active !== false) : [];
      assigneeSel.innerHTML = `<option value="">Sem responsável definido</option>` +
        team.map((u) => `<option value="${esc(u.id)}">${u.isAdmin ? '👑 ' : '👤 '}${esc(u.name)}</option>`).join('');
    }

    const titleEl = document.getElementById('taskModalTitle');
    const nameEl = document.getElementById('tskTitle');
    const descEl = document.getElementById('tskDesc');
    const prioEl = document.getElementById('tskPriority');
    const catEl = document.getElementById('tskCategory');
    const dueEl = document.getElementById('tskDueDate');
    const recEl = document.getElementById('tskRecurrence');
    const statusEl = document.getElementById('tskStatus');
    const newCkEl = document.getElementById('taskNewCheckItem');
    if (newCkEl) newCkEl.value = '';

    if (editingTaskId) {
      const t = st.tasks.find((x) => x.id === editingTaskId);
      if (!t) return;
      if (titleEl) titleEl.textContent = '✏️ Editar Tarefa';
      if (nameEl) nameEl.value = t.title || '';
      if (descEl) descEl.value = t.description || '';
      if (assigneeSel) assigneeSel.value = t.assigneeId || '';
      if (prioEl) prioEl.value = t.priority || 'medium';
      if (catEl) catEl.value = t.category || 'Geral';
      if (dueEl) dueEl.value = t.dueDate || '';
      if (recEl) recEl.value = t.recurrence || 'none';
      if (statusEl) statusEl.value = t.status || 'todo';
      modalChecklistDraft = Array.isArray(t.checklist) ? t.checklist.map((c) => ({ ...c })) : [];
    } else {
      const op = window.getActiveOperator ? window.getActiveOperator() : null;
      if (titleEl) titleEl.textContent = '📋 Nova Tarefa';
      if (nameEl) nameEl.value = '';
      if (descEl) descEl.value = '';
      if (assigneeSel) assigneeSel.value = op ? op.id : '';
      if (prioEl) prioEl.value = 'medium';
      if (catEl) catEl.value = 'Geral';
      if (dueEl) dueEl.value = formatLocalIso(new Date());
      if (recEl) recEl.value = 'none';
      if (statusEl) statusEl.value = 'todo';
      modalChecklistDraft = [];
    }

    renderModalChecklist();
    const modal = document.getElementById('taskModal');
    if (modal) modal.classList.remove('hidden');
    if (nameEl) setTimeout(() => nameEl.focus(), 50);
  };

  window.closeTaskModal = function () {
    editingTaskId = null;
    modalChecklistDraft = [];
    const modal = document.getElementById('taskModal');
    if (modal) modal.classList.add('hidden');
  };

  window.confirmSaveTask = function () {
    const st = ensureTasksState();
    if (!st) return;

    const title = (document.getElementById('tskTitle')?.value || '').trim();
    if (!title) {
      if (window.toast) window.toast('Informe o título da tarefa.');
      return;
    }
    const description = (document.getElementById('tskDesc')?.value || '').trim();
    const assigneeId = document.getElementById('tskAssignee')?.value || '';
    const team = Array.isArray(st.team) ? st.team : [];
    const assigneeObj = team.find((u) => u.id === assigneeId);
    const assigneeName = assigneeObj ? assigneeObj.name : '';
    const priority = document.getElementById('tskPriority')?.value || 'medium';
    const category = document.getElementById('tskCategory')?.value || 'Geral';
    const dueDate = document.getElementById('tskDueDate')?.value || '';
    const recurrence = document.getElementById('tskRecurrence')?.value || 'none';
    const status = document.getElementById('tskStatus')?.value || 'todo';
    const checklist = modalChecklistDraft.filter((c) => c.text && c.text.trim());
    const op = window.getActiveOperator ? window.getActiveOperator() : null;

    if (editingTaskId) {
      const existing = st.tasks.find((x) => x.id === editingTaskId);
      if (!existing) return;
      const wasDone = existing.status === 'done';
      existing.title = title;
      existing.description = description;
      existing.assigneeId = assigneeId;
      existing.assigneeName = assigneeName;
      existing.priority = priority;
      existing.category = category;
      existing.dueDate = dueDate;
      existing.recurrence = recurrence;
      existing.status = status;
      existing.checklist = checklist;
      if (!wasDone && status === 'done') {
        existing.completedAt = Date.now();
        existing.completedBy = op ? op.name : (assigneeName || 'Equipe');
        spawnRecurrenceIfNeeded(st, existing);
      }
      if (window.logAudit) {
        window.logAudit('update', 'Tarefas', `Atualizou tarefa "${title}"${assigneeName ? ` (resp.: ${assigneeName})` : ''}`);
      }
      if (window.toast) window.toast(`Tarefa "${title}" atualizada!`);
    } else {
      const newTask = {
        id: 'tsk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        title,
        description,
        status,
        assigneeId,
        assigneeName,
        priority,
        category,
        dueDate,
        recurrence,
        recurrenceSpawned: false,
        checklist,
        createdBy: op ? op.name : 'Equipe',
        createdAt: Date.now(),
        completedAt: status === 'done' ? Date.now() : null,
        completedBy: status === 'done' ? (op ? op.name : assigneeName) : ''
      };
      st.tasks.unshift(newTask);
      if (window.logAudit) {
        window.logAudit('create', 'Tarefas', `Criou tarefa "${title}"${assigneeName ? ` para ${assigneeName}` : ''} (${category})`);
      }
      if (window.toast) window.toast(`Tarefa "${title}" criada!`);
    }

    persistApp();
    window.closeTaskModal();
    renderTasksBoard();
  };

  function spawnRecurrenceIfNeeded(st, task) {
    if (!task.recurrence || task.recurrence === 'none' || task.recurrenceSpawned) return false;
    task.recurrenceSpawned = true;
    const nextDue = addRecurrenceDate(task.dueDate, task.recurrence);
    st.tasks.unshift({
      id: 'tsk_' + (Date.now() + 1) + '_' + Math.random().toString(36).slice(2, 5),
      title: task.title,
      description: task.description || '',
      status: 'todo',
      assigneeId: task.assigneeId || '',
      assigneeName: task.assigneeName || '',
      priority: task.priority || 'medium',
      category: task.category || 'Geral',
      dueDate: nextDue,
      recurrence: task.recurrence,
      recurrenceSpawned: false,
      checklist: (task.checklist || []).map((c, idx) => ({ id: 'ck_' + Date.now() + '_' + idx, text: c.text, done: false })),
      createdBy: 'Rotina Automática',
      createdAt: Date.now(),
      completedAt: null,
      completedBy: ''
    });
    return nextDue;
  }

  // =========================================================================
  // MOVIMENTAÇÃO (DRAG & DROP + BOTÕES) + CHECKLIST NO CARD + EXCLUSÃO
  // =========================================================================
  window.moveTaskToStage = function (taskId, targetStageId) {
    const st = ensureTasksState();
    if (!st) return;
    const task = st.tasks.find((t) => t.id === taskId);
    const targetStage = TASK_STAGES.find((s) => s.id === targetStageId);
    if (!task || !targetStage || task.status === targetStageId) return;

    const prevStage = TASK_STAGES.find((s) => s.id === task.status);
    task.status = targetStageId;
    const op = window.getActiveOperator ? window.getActiveOperator() : null;

    let extraMsg = '';
    if (targetStageId === 'done') {
      task.completedAt = Date.now();
      task.completedBy = task.assigneeName || (op ? op.name : 'Equipe');
      const nextDue = spawnRecurrenceIfNeeded(st, task);
      if (nextDue) {
        extraMsg = ` • Próxima rotina criada para ${nextDue.split('-').reverse().join('/')}!`;
      }
    }

    if (window.logAudit) {
      window.logAudit('move', 'Tarefas', `Moveu tarefa "${task.title}": ${prevStage ? prevStage.label : ''} → ${targetStage.label}`);
    }
    persistApp();
    renderTasksBoard();
    if (window.toast) window.toast(`Tarefa movida para "${targetStage.label}"${extraMsg}`);
  };

  window.advanceTaskStatus = function (taskId) {
    const st = ensureTasksState();
    const task = st && st.tasks.find((t) => t.id === taskId);
    const stage = task && TASK_STAGES.find((s) => s.id === task.status);
    if (stage && stage.next) window.moveTaskToStage(taskId, stage.next);
  };

  window.retreatTaskStatus = function (taskId) {
    const st = ensureTasksState();
    const task = st && st.tasks.find((t) => t.id === taskId);
    const stage = task && TASK_STAGES.find((s) => s.id === task.status);
    if (stage && stage.prev) window.moveTaskToStage(taskId, stage.prev);
  };

  window.toggleTaskChecklistItem = function (taskId, checkId, checked) {
    const st = ensureTasksState();
    if (!st) return;
    const task = st.tasks.find((t) => t.id === taskId);
    if (!task || !Array.isArray(task.checklist)) return;
    const item = task.checklist.find((c) => c.id === checkId);
    if (!item) return;
    item.done = Boolean(checked);
    if (window.logAudit) {
      window.logAudit('update', 'Tarefas', `${item.done ? 'Marcou' : 'Desmarcou'} passo "${item.text}" na tarefa "${task.title}"`);
    }
    persistApp();
    renderTasksBoard();
  };

  window.deleteTask = function (taskId) {
    const st = ensureTasksState();
    if (!st) return;
    const target = st.tasks.find((t) => t.id === taskId);
    if (!target) return;
    if (!confirm(`Excluir a tarefa "${target.title}"?`)) return;
    st.tasks = st.tasks.filter((t) => t.id !== taskId);
    if (window.logAudit) window.logAudit('delete', 'Tarefas', `Excluiu tarefa "${target.title}"`);
    persistApp();
    renderTasksBoard();
    if (window.toast) window.toast('Tarefa removida.');
  };

  // Drag & Drop handlers
  window.onTaskDragStart = function (ev, taskId) {
    draggedTaskId = taskId;
    if (ev.dataTransfer) {
      ev.dataTransfer.effectAllowed = 'move';
      ev.dataTransfer.setData('text/plain', taskId);
    }
    if (ev.currentTarget) ev.currentTarget.classList.add('kanban-card-dragging');
  };

  window.onTaskDragEnd = function (ev) {
    draggedTaskId = null;
    if (ev.currentTarget) ev.currentTarget.classList.remove('kanban-card-dragging');
    document.querySelectorAll('.kanban-col-over').forEach((el) => el.classList.remove('kanban-col-over'));
  };

  window.onTaskColDragOver = function (ev) {
    ev.preventDefault();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
    if (ev.currentTarget) ev.currentTarget.classList.add('kanban-col-over');
  };

  window.onTaskColDragLeave = function (ev) {
    if (ev.currentTarget && !ev.currentTarget.contains(ev.relatedTarget)) {
      ev.currentTarget.classList.remove('kanban-col-over');
    }
  };

  window.onTaskColDrop = function (ev, targetStageId) {
    ev.preventDefault();
    if (ev.currentTarget) ev.currentTarget.classList.remove('kanban-col-over');
    const taskId = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || draggedTaskId;
    draggedTaskId = null;
    if (taskId) window.moveTaskToStage(taskId, targetStageId);
  };

  // =========================================================================
  // WHATSAPP + IMPRESSÃO TÉRMICA 80MM (LISTA DO DIA) + TELA CHEIA
  // =========================================================================
  window.shareTaskWhatsApp = function (taskId) {
    const st = ensureTasksState();
    const t = st && st.tasks.find((x) => x.id === taskId);
    if (!t) return;
    const prio = (PRIORITY_META[t.priority] || PRIORITY_META.medium).label;
    const dueTxt = t.dueDate ? t.dueDate.split('-').reverse().join('/') : 'Sem prazo';
    const lines = [
      `📋 *TAREFA 3DEMIX*`,
      `• *${t.title}*`,
      t.assigneeName ? `• Responsável: *${t.assigneeName}*` : '',
      `• Categoria: ${CATEGORY_ICONS[t.category] || '🔧'} ${t.category || 'Geral'} | Prioridade: ${prio}`,
      `• Prazo: ${dueTxt}`
    ].filter(Boolean);
    if (t.description) lines.push(`• Detalhes: ${t.description}`);
    if (Array.isArray(t.checklist) && t.checklist.length > 0) {
      lines.push('', '*Checklist:*');
      t.checklist.forEach((c) => lines.push(`${c.done ? '✅' : '⬜'} ${c.text}`));
    }
    const text = lines.join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  window.printDailyTasksThermal = function () {
    const st = ensureTasksState();
    if (!st) return;
    const pending = getFilteredTasks().filter((t) => t.status !== 'done');
    if (pending.length === 0) {
      if (window.toast) window.toast('Nenhuma tarefa pendente para imprimir!');
      return;
    }
    const rollMm = Number(st.config && st.config.thermalRollWidth) || 80;
    const dateStr = new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    const rowsHtml = pending.map((t) => {
      const due = t.dueDate ? t.dueDate.split('-').reverse().slice(0, 2).join('/') : '';
      const checks = (t.checklist || []).map((c) => `<div style="padding-left:14px;font-size:10px;">${c.done ? '[X]' : '[ ]'} ${esc(c.text)}</div>`).join('');
      return `
        <div style="border-bottom:1px dashed #333;padding:6px 0;">
          <div style="font-weight:800;font-size:12px;">[ ] ${esc(t.title)}</div>
          <div style="font-size:10px;color:#333;">${t.assigneeName ? `Resp: ${esc(t.assigneeName)} | ` : ''}${esc(t.category || 'Geral')}${due ? ` | Prazo: ${due}` : ''}</div>
          ${checks}
        </div>
      `;
    }).join('');

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Lista de Tarefas 3DEMIX</title>
      <style>
        @page { size: ${rollMm}mm auto; margin: 3mm; }
        body { font-family: 'Courier New', monospace; width: ${rollMm - 8}mm; margin: 0 auto; color: #000; }
      </style></head><body>
      <div style="text-align:center;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:6px;">
        <div style="font-size:16px;font-weight:900;letter-spacing:1px;">3DEMIX — TAREFAS</div>
        <div style="font-size:11px;">${esc(dateStr)} • ${pending.length} pendentes</div>
      </div>
      ${rowsHtml}
      <div style="text-align:center;font-size:10px;margin-top:10px;padding-top:6px;border-top:1px solid #000;">3demix.com.br • Bom trabalho!</div>
      <script>window.onload = function(){ window.print(); };</script>
    </body></html>`;

    const w = window.open('', '_blank', 'width=360,height=600');
    if (w) { w.document.write(html); w.document.close(); }
  };

  function updateTasksMonitorClock() {
    const el = document.getElementById('tasksMonitorClockText');
    if (!el) return;
    const now = new Date();
    el.textContent = `AO VIVO • ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  }

  function syncTasksFullscreenUI() {
    const wrap = document.getElementById('tasksMonitorWrap');
    const btn = document.getElementById('btnTasksFullscreen');
    const clock = document.getElementById('tasksMonitorClock');
    const isNative = Boolean(document.fullscreenElement && wrap && document.fullscreenElement === wrap);
    const active = isNative || isTasksFallbackFs;

    if (wrap) wrap.classList.toggle('prod-monitor-fullscreen', active);
    if (btn) btn.textContent = active ? '✕ Sair da Tela Cheia' : '📺 Tela Cheia';
    if (clock) clock.classList.toggle('hidden', !active);

    if (active) {
      updateTasksMonitorClock();
      if (!tasksClockTimer) tasksClockTimer = setInterval(updateTasksMonitorClock, 1000);
    } else if (tasksClockTimer) {
      clearInterval(tasksClockTimer);
      tasksClockTimer = null;
    }
  }

  window.exitTasksFullscreen = function () {
    isTasksFallbackFs = false;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    syncTasksFullscreenUI();
  };

  window.toggleTasksFullscreen = function () {
    const wrap = document.getElementById('tasksMonitorWrap');
    if (!wrap) return;
    const active = (document.fullscreenElement === wrap) || isTasksFallbackFs;
    if (active) { window.exitTasksFullscreen(); return; }
    if (wrap.requestFullscreen) {
      wrap.requestFullscreen().then(() => { isTasksFallbackFs = false; syncTasksFullscreenUI(); })
        .catch(() => { isTasksFallbackFs = true; syncTasksFullscreenUI(); });
    } else {
      isTasksFallbackFs = true;
      syncTasksFullscreenUI();
    }
  };

  document.addEventListener('fullscreenchange', syncTasksFullscreenUI);

  // =========================================================================
  // FILTROS + PLACAR DA EQUIPE + RENDERIZAÇÃO DO KANBAN
  // =========================================================================
  window.toggleOnlyMyTasks = function () {
    onlyMyTasks = !onlyMyTasks;
    const btn = document.getElementById('btnOnlyMyTasks');
    if (btn) {
      btn.className = onlyMyTasks
        ? 'px-3 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap'
        : 'px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer whitespace-nowrap';
    }
    renderTasksBoard();
  };

  function getFilteredTasks() {
    const st = ensureTasksState();
    if (!st) return [];
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const q = (document.getElementById('tasksSearch')?.value || '').trim().toLowerCase();
    const selAssignee = document.getElementById('tasksAssigneeFilter')?.value || 'ALL';
    const selCat = document.getElementById('tasksCategoryFilter')?.value || 'ALL';
    const selPrio = document.getElementById('tasksPriorityFilter')?.value || 'ALL';

    return st.tasks.filter((t) => {
      if (onlyMyTasks && op) {
        if (t.assigneeId !== op.id && (t.assigneeName || '').toLowerCase() !== (op.name || '').toLowerCase()) return false;
      }
      if (selAssignee !== 'ALL' && t.assigneeId !== selAssignee) return false;
      if (selCat !== 'ALL' && t.category !== selCat) return false;
      if (selPrio !== 'ALL' && t.priority !== selPrio) return false;
      if (q && !(`${t.title} ${t.description || ''} ${t.assigneeName || ''} ${t.category || ''}`).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function renderScoreboard(st) {
    const box = document.getElementById('tasksScoreboardBox');
    if (!box) return;
    const thirtyDaysAgo = Date.now() - 30 * 86400000;
    const counts = {};
    for (const u of (st.team || []).filter((x) => x.active !== false)) {
      counts[u.name] = 0;
    }
    let totalDone30 = 0;
    let totalPending = 0;
    let totalLate = 0;
    for (const t of st.tasks) {
      if (t.status === 'done') {
        if ((t.completedAt || t.createdAt || 0) >= thirtyDaysAgo) {
          totalDone30++;
          const who = t.assigneeName || t.completedBy || 'Equipe';
          counts[who] = (counts[who] || 0) + 1;
        }
      } else {
        totalPending++;
        if (getTaskDueMeta(t).level === 'late') totalLate++;
      }
    }

    const ranking = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const medals = ['🥇', '🥈', '🥉', '⭐', '⭐'];

    box.innerHTML = `
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span class="font-extrabold text-[var(--foreground)]">🏆 Placar (30 dias):</span>
          ${ranking.length === 0
            ? `<span class="text-[var(--muted-foreground)]">Conclua tarefas para pontuar!</span>`
            : ranking.map(([name, pts], idx) => `
              <span class="px-2.5 py-1 rounded-xl bg-[var(--background)] border border-[var(--border)] font-bold">
                ${medals[idx] || '•'} ${esc(name.split(' ')[0])}: <span class="text-[var(--primary)]">${pts}</span>
              </span>
            `).join('')
          }
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs tabular-nums shrink-0">
          <span class="px-2.5 py-1 rounded-xl font-bold bg-[var(--secondary)] text-[var(--foreground)]">📋 ${totalPending} pendentes</span>
          ${totalLate > 0 ? `<span class="px-2.5 py-1 rounded-xl font-bold bg-red-500/15 text-red-600 dark:text-red-400">🔴 ${totalLate} atrasadas</span>` : ''}
          <span class="px-2.5 py-1 rounded-xl font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ ${totalDone30} concluídas (30d)</span>
        </div>
      </div>
    `;
  }

  function renderTasksBoard() {
    const st = ensureTasksState();
    if (!st) return;
    updateNavTasksBadge();
    renderScoreboard(st);

    // Popula filtro de responsáveis
    const aFilter = document.getElementById('tasksAssigneeFilter');
    if (aFilter) {
      const prev = aFilter.value || 'ALL';
      const team = Array.isArray(st.team) ? st.team.filter((u) => u.active !== false) : [];
      aFilter.innerHTML = `<option value="ALL">Todos responsáveis</option>` +
        team.map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('');
      aFilter.value = prev;
    }

    const filtered = getFilteredTasks();
    const board = document.getElementById('tasksKanbanBoard');
    if (!board) return;

    board.innerHTML = TASK_STAGES.map((stage) => {
      const items = filtered
        .filter((t) => t.status === stage.id)
        .sort((a, b) => {
          if (stage.id === 'done') return (b.completedAt || b.createdAt || 0) - (a.completedAt || a.createdAt || 0);
          const pa = (PRIORITY_META[a.priority] || PRIORITY_META.medium).rank;
          const pb = (PRIORITY_META[b.priority] || PRIORITY_META.medium).rank;
          if (pa !== pb) return pa - pb;
          return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
        });

      return `
        <div class="friendly-card p-3.5 space-y-3 flex flex-col min-h-[280px] transition-colors"
             ondragover="onTaskColDragOver(event)"
             ondragleave="onTaskColDragLeave(event)"
             ondrop="onTaskColDrop(event, '${stage.id}')">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${stage.color}"></span>
              <h3 class="text-xs font-extrabold uppercase tracking-wide truncate">${stage.icon} ${stage.label}</h3>
            </div>
            <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--primary)] tabular-nums shrink-0">${items.length}</span>
          </div>

          <div class="space-y-2.5 flex-1">
            ${items.length === 0
              ? `<div class="h-full min-h-[120px] flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--muted-foreground)] text-center px-3 py-6">Arraste uma tarefa para cá</div>`
              : items.map((t) => {
                  const pm = PRIORITY_META[t.priority] || PRIORITY_META.medium;
                  const dm = getTaskDueMeta(t);
                  const catIcon = CATEGORY_ICONS[t.category] || '🔧';
                  const recLabel = RECURRENCE_LABELS[t.recurrence] || '';
                  const ck = Array.isArray(t.checklist) ? t.checklist : [];
                  const ckDone = ck.filter((c) => c.done).length;
                  const ckPct = ck.length > 0 ? Math.round((ckDone / ck.length) * 100) : 0;

                  return `
                    <div draggable="true"
                         ondragstart="onTaskDragStart(event, '${esc(t.id)}')"
                         ondragend="onTaskDragEnd(event)"
                         class="kanban-card p-3 rounded-xl bg-[var(--background)] border ${dm.border} space-y-2 text-xs shadow-xs">
                      <div class="flex items-start justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1">
                          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold ${pm.cls}">${pm.label}</span>
                          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)]">${catIcon} ${esc(t.category || 'Geral')}</span>
                          ${recLabel ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">${recLabel}</span>` : ''}
                        </div>
                        <div class="flex items-center gap-1 shrink-0">
                          <button type="button" onclick="openTaskModal('${esc(t.id)}')" title="Editar tarefa" class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">✏️</button>
                          <button type="button" onclick="deleteTask('${esc(t.id)}')" title="Excluir tarefa" class="text-[var(--error)] hover:opacity-80 cursor-pointer">✕</button>
                        </div>
                      </div>

                      <div class="font-bold text-[var(--foreground)] leading-snug ${t.status === 'done' ? 'line-through opacity-75' : ''}">⋮⋮ ${esc(t.title)}</div>
                      ${t.description ? `<p class="text-[11px] text-[var(--muted-foreground)] leading-snug line-clamp-2">${esc(t.description)}</p>` : ''}

                      ${ck.length > 0 ? `
                        <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--border)] space-y-1.5">
                          <div class="flex items-center justify-between text-[10px] font-bold text-[var(--muted-foreground)]">
                            <span>Checklist</span>
                            <span class="tabular-nums">${ckDone}/${ck.length}</span>
                          </div>
                          <div class="w-full h-1.5 rounded-full bg-[var(--secondary)] overflow-hidden">
                            <div class="h-full rounded-full bg-[var(--primary)] transition-all" style="width:${ckPct}%"></div>
                          </div>
                          <div class="space-y-1 pt-0.5">
                            ${ck.map((c) => `
                              <label class="flex items-start gap-1.5 text-[11px] cursor-pointer">
                                <input type="checkbox" ${c.done ? 'checked' : ''} onchange="toggleTaskChecklistItem('${esc(t.id)}', '${esc(c.id)}', this.checked)" class="accent-[var(--primary)] mt-0.5 cursor-pointer shrink-0" />
                                <span class="${c.done ? 'line-through text-[var(--muted-foreground)]' : ''}">${esc(c.text)}</span>
                              </label>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}

                      <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <span class="font-semibold text-[var(--primary)] truncate">👤 ${esc(t.assigneeName || 'Sem resp.')}</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${dm.cls}">${dm.label}</span>
                      </div>

                      <div class="flex items-center gap-1 pt-1">
                        ${stage.prev ? `<button type="button" onclick="retreatTaskStatus('${esc(t.id)}')" title="Voltar etapa" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] hover:opacity-90 cursor-pointer">◀</button>` : ''}
                        ${stage.next ? `<button type="button" onclick="advanceTaskStatus('${esc(t.id)}')" class="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer truncate">${stage.nextLabel}</button>` : `<span class="flex-1 text-center py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✓ Concluída</span>`}
                        <button type="button" onclick="shareTaskWhatsApp('${esc(t.id)}')" title="Enviar tarefa no WhatsApp" class="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-[#25D366] text-white hover:opacity-90 cursor-pointer">💬</button>
                      </div>
                    </div>
                  `;
                }).join('')
            }
          </div>
        </div>
      `;
    }).join('');
  }

  window.renderTasksBoard = renderTasksBoard;
})();
