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

  let modalAssigneeIdsDraft = new Set();

  function getTaskAssigneeIds(t) {
    if (!t) return [];
    if (Array.isArray(t.assigneeIds) && t.assigneeIds.length > 0) {
      return [...new Set(t.assigneeIds.filter(Boolean))];
    }
    return t.assigneeId ? [t.assigneeId] : [];
  }

  function getTaskAssigneeNames(t, team) {
    const ids = getTaskAssigneeIds(t);
    const list = Array.isArray(team) ? team : [];
    if (ids.length > 0) {
      const resolved = ids.map((id) => {
        const m = list.find((u) => u.id === id);
        return m ? m.name : '';
      }).filter(Boolean);
      if (resolved.length > 0) return resolved;
    }
    if (Array.isArray(t && t.assigneeNames) && t.assigneeNames.length > 0) {
      return t.assigneeNames.filter(Boolean);
    }
    return t && t.assigneeName ? [t.assigneeName] : [];
  }

  function formatTaskAssigneesShort(t, team) {
    const names = getTaskAssigneeNames(t, team);
    if (names.length === 0) return 'Sem resp.';
    return names.map((n) => String(n).split(' ')[0]).join(', ');
  }

  function buildTaskAudience(ids) {
    if (!ids || ids.length === 0) return 'admins';
    if (ids.length === 1) return `member:${ids[0]}`;
    return `members:${ids.join(',')}`;
  }

  function buildTaskWhatsAppTargets(ids, team, message) {
    const list = Array.isArray(team) ? team : [];
    const seenPhones = new Set();
    const targets = [];
    for (const id of ids) {
      const m = list.find((u) => u.id === id && u.active !== false && u.whatsapp);
      if (!m) continue;
      const digits = String(m.whatsapp).replace(/\D/g, '');
      if (digits.length < 10 || seenPhones.has(digits)) continue;
      seenPhones.add(digits);
      targets.push({
        name: m.name || 'Equipe 3DEMIX',
        phone: m.whatsapp,
        message
      });
    }
    return targets;
  }

  function buildTaskMentionMap(ids, team) {
    const list = Array.isArray(team) ? team : [];
    const seenPhones = new Set();
    const mentions = [];
    for (const id of ids) {
      const m = list.find((u) => u.id === id && u.active !== false && u.whatsapp);
      if (!m) continue;
      const digits = String(m.whatsapp).replace(/\D/g, '');
      if (digits.length < 10 || seenPhones.has(digits)) continue;
      seenPhones.add(digits);
      mentions.push({ name: m.name || '', phone: m.whatsapp });
    }
    return mentions;
  }

  function renderTaskAssigneeChips() {
    const wrap = document.getElementById('tskAssigneesList');
    if (!wrap) return;
    const st = ensureTasksState();
    const team = st && Array.isArray(st.team) ? st.team.filter((u) => u.active !== false) : [];
    if (team.length === 0) {
      wrap.innerHTML = '<span class="text-[11px] text-[var(--muted-foreground)] px-1">Nenhum membro ativo na equipe.</span>';
      return;
    }
    wrap.innerHTML = team.map((u) => {
      const selected = modalAssigneeIdsDraft.has(u.id);
      return `
        <button type="button"
                onclick="toggleTaskAssigneeChip('${esc(u.id)}')"
                class="px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 border ${selected ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] shadow-xs' : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--primary)]'}">
          <span>${selected ? '✓' : '+'}</span>
          <span>${u.isAdmin ? '👑 ' : '👤 '}${esc(u.name)}</span>
        </button>`;
    }).join('');
  }

  window.toggleTaskAssigneeChip = function (memberId) {
    if (!memberId) return;
    if (modalAssigneeIdsDraft.has(memberId)) modalAssigneeIdsDraft.delete(memberId);
    else modalAssigneeIdsDraft.add(memberId);
    renderTaskAssigneeChips();
  };

  window.selectAllTaskAssignees = function () {
    const st = ensureTasksState();
    const team = st && Array.isArray(st.team) ? st.team.filter((u) => u.active !== false) : [];
    modalAssigneeIdsDraft = new Set(team.map((u) => u.id));
    renderTaskAssigneeChips();
  };

  window.clearTaskAssignees = function () {
    modalAssigneeIdsDraft = new Set();
    renderTaskAssigneeChips();
  };

  window.openTaskModal = function (taskId) {
    const st = ensureTasksState();
    if (!st) return;
    editingTaskId = taskId || null;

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
      modalAssigneeIdsDraft = new Set(getTaskAssigneeIds(t));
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
      modalAssigneeIdsDraft = new Set(op && op.id ? [op.id] : []);
      if (prioEl) prioEl.value = 'medium';
      if (catEl) catEl.value = 'Geral';
      if (dueEl) dueEl.value = formatLocalIso(new Date());
      if (recEl) recEl.value = 'none';
      if (statusEl) statusEl.value = 'todo';
      modalChecklistDraft = [];
    }

    renderTaskAssigneeChips();
    renderModalChecklist();
    const modal = document.getElementById('taskModal');
    if (modal) modal.classList.remove('hidden');
    if (nameEl) setTimeout(() => nameEl.focus(), 50);
  };

  window.closeTaskModal = function () {
    editingTaskId = null;
    modalChecklistDraft = [];
    modalAssigneeIdsDraft = new Set();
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
    const team = Array.isArray(st.team) ? st.team : [];
    const assigneeIds = [...modalAssigneeIdsDraft].filter((id) => team.some((u) => u.id === id));
    const assigneeNames = assigneeIds.map((id) => (team.find((u) => u.id === id)?.name || '')).filter(Boolean);
    const assigneeId = assigneeIds[0] || '';
    const assigneeName = assigneeNames.join(', ');
    const priority = document.getElementById('tskPriority')?.value || 'medium';
    const category = document.getElementById('tskCategory')?.value || 'Geral';
    const dueDate = document.getElementById('tskDueDate')?.value || '';
    const recurrence = document.getElementById('tskRecurrence')?.value || 'none';
    const status = document.getElementById('tskStatus')?.value || 'todo';
    const checklist = modalChecklistDraft.filter((c) => c.text && c.text.trim());
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const respLabel = assigneeIds.length > 1 ? 'Responsáveis' : 'Responsável';

    if (editingTaskId) {
      const existing = st.tasks.find((x) => x.id === editingTaskId);
      if (!existing) return;
      const wasDone = existing.status === 'done';
      const prevIdsKey = getTaskAssigneeIds(existing).slice().sort().join(',');
      const nextIdsKey = assigneeIds.slice().sort().join(',');
      existing.title = title;
      existing.description = description;
      existing.assigneeIds = assigneeIds;
      existing.assigneeNames = assigneeNames;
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
      if (window.pushSystemNotification && assigneeIds.length > 0) {
        const reassigned = prevIdsKey !== nextIdsKey;
        const privMsg = `📋 *${reassigned ? 'Nova Tarefa Atribuída' : 'Sua Tarefa foi Atualizada'} — 3DEMIX*\n\n*${title}* (${category})\n👥 ${respLabel}: ${assigneeName}${dueDate ? `\n📅 Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}${description ? `\n📝 ${description}` : ''}\n✍️ Por: ${op ? op.name : 'Equipe'}`;
        window.pushSystemNotification({
          eventKey: reassigned ? `task_assign_${existing.id}_${nextIdsKey}` : `task_update_${existing.id}_${Date.now().toString(36)}`,
          severity: reassigned ? 'important' : 'info',
          category: 'tarefa',
          title: reassigned ? `Tarefa atribuída: ${title}` : `Tarefa atualizada: ${title}`,
          body: `${reassigned ? 'Atribuída para' : `${respLabel}:`} ${assigneeName || 'Equipe'}${dueDate ? ` • Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}`,
          targetAudience: buildTaskAudience(assigneeIds),
          entityType: 'task',
          entityId: existing.id,
          origin: op ? op.name : 'Equipe',
          whatsappGroupMessage: `📋 *Tarefa Atualizada — 3DEMIX*\n\n*${title}* (${category})\n👥 ${respLabel}: ${assigneeName || 'Sem responsável'}${dueDate ? `\n📅 Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}${description ? `\n📝 ${description}` : ''}\n✍️ Por: ${op ? op.name : 'Equipe'}`,
          whatsappGroupMentions: buildTaskMentionMap(assigneeIds, team),
          whatsappTargets: buildTaskWhatsAppTargets(assigneeIds, team, privMsg),
        });
      }
      if (window.toast) window.toast(`Tarefa "${title}" atualizada!`);
    } else {
      const newTask = {
        id: 'tsk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        title,
        description,
        status,
        assigneeIds,
        assigneeNames,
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
      if (window.pushSystemNotification) {
        const privMsg = `📋 *Nova Tarefa Atribuída a Você — 3DEMIX*\n\n*${title}* (${category})\n👥 ${respLabel}: ${assigneeName || 'Equipe'}${dueDate ? `\n📅 Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}${description ? `\n📝 ${description}` : ''}\n✍️ Por: ${op ? op.name : 'Equipe'}`;
        window.pushSystemNotification({
          eventKey: `task_assign_${newTask.id}_${assigneeIds.join('_') || 'none'}`,
          severity: priority === 'high' ? 'urgent' : 'important',
          category: 'tarefa',
          title: assigneeIds.length > 0 ? `Nova tarefa atribuída: ${title}` : `Nova tarefa criada: ${title}`,
          body: `${respLabel}: ${assigneeName || 'Sem responsável'} • ${category}${dueDate ? ` • Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}`,
          targetAudience: buildTaskAudience(assigneeIds),
          entityType: 'task',
          entityId: newTask.id,
          origin: op ? op.name : 'Equipe',
          whatsappGroupMessage: `📋 *Nova Tarefa — 3DEMIX*\n\n*${title}* (${category})\n👥 ${respLabel}: ${assigneeName || 'Sem responsável'}${dueDate ? `\n📅 Prazo: ${dueDate.split('-').reverse().join('/')}` : ''}${description ? `\n📝 ${description}` : ''}\n✍️ Por: ${op ? op.name : 'Equipe'}`,
          whatsappGroupMentions: buildTaskMentionMap(assigneeIds, team),
          whatsappTargets: buildTaskWhatsAppTargets(assigneeIds, team, privMsg),
        });
      }
      if (window.toast) window.toast(`Tarefa "${title}" criada!`);
    }

    persistApp();
    window.closeTaskModal();
    renderTasksBoard();
    if (window.renderManagerDashboard) window.renderManagerDashboard();
  };

  window.createTaskForOrder = function (order) {
    const st = ensureTasksState();
    if (!st || !order || !order.id) return null;
    const existing = st.tasks.find((t) => t.linkedOrderId === order.id);
    if (existing) return existing.id;

    const due = order.deadline || formatLocalIso(new Date(Date.now() + 2 * 86400 * 1000));
    const codeLabel = order.orderCode ? `#${order.orderCode} ` : '';
    const newTask = {
      id: 'tsk_ord_' + order.id,
      linkedOrderId: order.id,
      title: `Produzir Pedido ${codeLabel}— ${order.client}`,
      description: `${order.qty || 1}x ${order.prodName}${order.notes ? `\n${order.notes}` : ''}`,
      status: 'todo',
      assigneeIds: order.assigneeId ? [order.assigneeId] : [],
      assigneeNames: order.assigneeName ? [order.assigneeName] : [],
      assigneeId: order.assigneeId || '',
      assigneeName: order.assigneeName || '',
      priority: 'high',
      category: 'Produção',
      dueDate: due,
      recurrence: 'none',
      recurrenceSpawned: false,
      checklist: [
        { id: 'ck_1', text: 'Conferir cor/filamento e pagamento', done: false },
        { id: 'ck_2', text: 'Imprimir e conferir acabamento', done: false },
        { id: 'ck_3', text: 'Embalar e avisar cliente', done: false }
      ],
      createdBy: 'Automação Vitrine',
      createdAt: Date.now(),
      completedAt: null,
      completedBy: ''
    };
    st.tasks.unshift(newTask);
    updateNavTasksBadge();
    return newTask.id;
  };

  function spawnRecurrenceIfNeeded(st, task) {
    if (!task.recurrence || task.recurrence === 'none' || task.recurrenceSpawned) return false;
    task.recurrenceSpawned = true;
    const nextDue = addRecurrenceDate(task.dueDate, task.recurrence);
    const ids = getTaskAssigneeIds(task);
    const names = getTaskAssigneeNames(task, st.team);
    st.tasks.unshift({
      id: 'tsk_' + (Date.now() + 1) + '_' + Math.random().toString(36).slice(2, 5),
      title: task.title,
      description: task.description || '',
      status: 'todo',
      assigneeIds: ids,
      assigneeNames: names,
      assigneeId: ids[0] || '',
      assigneeName: names.join(', '),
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
  function formatTaskBrDateTime(ts) {
    if (!ts) return '';
    try {
      const d = typeof ts === 'number' ? new Date(ts) : new Date(String(ts));
      if (Number.isNaN(d.getTime())) return '';
      const parts = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(d);
      const get = (t) => (parts.find((p) => p.type === t) || {}).value || '00';
      return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`;
    } catch {
      return '';
    }
  }

  let activeTaskObsId = null;
  let activeTaskCompleteId = null;

  function renderTaskObservationsList(task) {
    const listEl = document.getElementById('taskObsHistoryList');
    if (!listEl) return;
    const obs = Array.isArray(task.observations) ? task.observations : [];
    if (obs.length === 0) {
      listEl.innerHTML = `<div class="text-center text-xs text-[var(--muted-foreground)] py-4 rounded-xl bg-[var(--secondary)]/50">Nenhuma observação registrada ainda.</div>`;
      return;
    }
    listEl.innerHTML = obs.slice().reverse().map((item) => {
      const dt = formatTaskBrDateTime(item.createdAt);
      const isComp = Boolean(item.isCompletion);
      return `
        <div class="p-3 rounded-xl border ${isComp ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-[var(--background)] border-[var(--border)]'} space-y-1 text-xs">
          <div class="flex items-center justify-between gap-2 text-[10.5px]">
            <span class="font-extrabold ${isComp ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--primary)]'}">${isComp ? '✅ Resumo de Conclusão — ' : '👤 '}${esc(item.authorName || 'Equipe')}</span>
            <span class="text-[var(--muted-foreground)] tabular-nums">${esc(dt)}</span>
          </div>
          <p class="text-[var(--foreground)] whitespace-pre-wrap leading-relaxed">${esc(item.text || '')}</p>
        </div>
      `;
    }).join('');
  }

  window.openTaskObservationsModal = function (taskId) {
    const st = ensureTasksState();
    const task = st && st.tasks.find((t) => t.id === taskId);
    if (!task) return;
    activeTaskObsId = taskId;
    if (!Array.isArray(task.observations)) task.observations = [];
    const titleEl = document.getElementById('taskObsTitle');
    const subEl = document.getElementById('taskObsSubtitle');
    const textEl = document.getElementById('taskObsNewText');
    if (titleEl) titleEl.textContent = `📝 ${task.title}`;
    if (subEl) subEl.textContent = `Responsável: ${task.assigneeName || 'Sem responsável'} • ${task.category || 'Geral'}`;
    if (textEl) textEl.value = '';
    renderTaskObservationsList(task);
    document.getElementById('taskObsModal')?.classList.remove('hidden');
    setTimeout(() => textEl && textEl.focus(), 40);
  };

  window.closeTaskObservationsModal = function () {
    activeTaskObsId = null;
    document.getElementById('taskObsModal')?.classList.add('hidden');
  };

  window.confirmAddTaskObservation = function () {
    if (!activeTaskObsId) return;
    const st = ensureTasksState();
    const task = st && st.tasks.find((t) => t.id === activeTaskObsId);
    if (!task) return;
    const textEl = document.getElementById('taskObsNewText');
    const text = (textEl ? textEl.value : '').trim();
    if (!text) {
      if (window.toast) window.toast('Escreva uma observação antes de salvar.');
      if (textEl) textEl.focus();
      return;
    }
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const authorName = op ? op.name : 'Equipe';
    if (!Array.isArray(task.observations)) task.observations = [];
    const entry = {
      id: 'tobs_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      text,
      authorName,
      createdAt: new Date().toISOString(),
      isCompletion: false,
    };
    task.observations.push(entry);

    if (window.logAudit) {
      window.logAudit('update', 'Tarefas', `Registrou observação na tarefa "${task.title}": "${text.slice(0, 100)}"`);
    }
    if (window.pushSystemNotification) {
      const teamList = Array.isArray(st.team) ? st.team : [];
      const obsMsg = `📝 *Observação na Tarefa — 3DEMIX*\n*${task.title}*\n💬 "${text.slice(0, 350)}"${task.assigneeName ? `\n👤 Responsável: ${task.assigneeName}` : ''}\n✍️ Por: ${authorName}`;
      const assigneeMember = task.assigneeId ? teamList.find((m) => m.id === task.assigneeId && m.active !== false && m.whatsapp) : null;
      const waTargets = assigneeMember && String(assigneeMember.whatsapp).replace(/\D/g, '').length >= 10
        ? [{ name: assigneeMember.name || 'Equipe 3DEMIX', phone: assigneeMember.whatsapp, message: obsMsg }]
        : [];
      window.pushSystemNotification({
        eventKey: `task_obs_${entry.id}`,
        severity: 'info',
        category: 'tarefa',
        title: `Observação na tarefa: ${task.title}`,
        body: `${authorName}: "${text.slice(0, 120)}"`,
        targetAudience: task.assigneeId ? `member:${task.assigneeId}` : 'all',
        entityType: 'task',
        entityId: task.id,
        origin: authorName,
        whatsappGroupMessage: obsMsg,
        whatsappTargets: waTargets,
      });
    }

    if (textEl) textEl.value = '';
    persistApp();
    renderTaskObservationsList(task);
    renderTasksBoard();
    if (window.toast) window.toast('Observação salva no histórico da tarefa!');
  };

  window.openTaskCompleteModal = function (taskId) {
    const st = ensureTasksState();
    const task = st && st.tasks.find((t) => t.id === taskId);
    if (!task) return;
    activeTaskCompleteId = taskId;
    const titleEl = document.getElementById('taskCompleteTitle');
    const subEl = document.getElementById('taskCompleteSubtitle');
    const sumEl = document.getElementById('taskCompleteSummary');
    const namesLabel = getTaskAssigneeNames(task, st && st.team).join(', ');
    if (titleEl) titleEl.textContent = `✅ Concluir: ${task.title}`;
    if (subEl) subEl.textContent = `${getTaskAssigneeIds(task).length > 1 ? 'Responsáveis' : 'Responsável'}: ${namesLabel || 'Sem responsável'} • ${task.category || 'Geral'}`;
    if (sumEl) sumEl.value = task.completionSummary || '';
    document.getElementById('taskCompleteModal')?.classList.remove('hidden');
    setTimeout(() => sumEl && sumEl.focus(), 40);
  };

  window.closeTaskCompleteModal = function () {
    activeTaskCompleteId = null;
    document.getElementById('taskCompleteModal')?.classList.add('hidden');
  };

  window.pickTaskCompletePreset = function (text) {
    const sumEl = document.getElementById('taskCompleteSummary');
    if (!sumEl) return;
    sumEl.value = text;
    sumEl.focus();
  };

  window.confirmCompleteTask = function () {
    if (!activeTaskCompleteId) return;
    const sumEl = document.getElementById('taskCompleteSummary');
    const summary = (sumEl ? sumEl.value : '').trim();
    if (!summary) {
      if (window.toast) window.toast('Obrigatório: escreva o resumo do que foi feito para concluir a tarefa.');
      if (sumEl) sumEl.focus();
      return;
    }
    const targetId = activeTaskCompleteId;
    window.closeTaskCompleteModal();
    window.moveTaskToStage(targetId, 'done', { completionSummary: summary });
  };

  window.moveTaskToStage = function (taskId, targetStageId, opts) {
    const st = ensureTasksState();
    if (!st) return;
    const task = st.tasks.find((t) => t.id === taskId);
    const targetStage = TASK_STAGES.find((s) => s.id === targetStageId);
    if (!task || !targetStage || task.status === targetStageId) return;

    const options = opts && typeof opts === 'object' ? opts : {};
    const summaryText = String(options.completionSummary || '').trim();

    // Resumo de conclusão OBRIGATÓRIO ao mover manualmente para CONCLUÍDO
    if (targetStageId === 'done' && !summaryText && !options.autoFromOrder) {
      window.openTaskCompleteModal(taskId);
      return;
    }

    const prevStage = TASK_STAGES.find((s) => s.id === task.status);
    task.status = targetStageId;
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const actorName = op ? op.name : 'Equipe';

    let extraMsg = '';
    if (targetStageId === 'done') {
      task.completedAt = Date.now();
      task.completedBy = actorName || task.assigneeName || 'Equipe';
      if (summaryText) {
        task.completionSummary = summaryText;
        if (!Array.isArray(task.observations)) task.observations = [];
        task.observations.push({
          id: 'tcomp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          text: summaryText,
          authorName: actorName,
          createdAt: new Date().toISOString(),
          isCompletion: true,
        });
      }
      const nextDue = spawnRecurrenceIfNeeded(st, task);
      if (nextDue) {
        extraMsg = ` • Próxima rotina criada para ${nextDue.split('-').reverse().join('/')}!`;
      }
    }

    task.moveCount = (Number(task.moveCount) || 0) + 1;
    if (window.logAudit) {
      window.logAudit('move', 'Tarefas', `Moveu tarefa "${task.title}": ${prevStage ? prevStage.label : ''} → ${targetStage.label}${summaryText ? ` • Resumo: ${summaryText.slice(0, 120)}` : ''}`);
    }
    if (window.pushSystemNotification) {
      const teamList = Array.isArray(st.team) ? st.team : [];
      const assigneeIds = getTaskAssigneeIds(task);
      const assigneeNamesStr = getTaskAssigneeNames(task, teamList).join(', ');
      const respLabel = assigneeIds.length > 1 ? 'Responsáveis' : 'Responsável';
      const isOrderLinked = Boolean(task.linkedOrderId || String(task.id || '').startsWith('tsk_ord_'));
      const icon = targetStageId === 'done' ? '✅' : '📋';
      const header = targetStageId === 'done' ? 'Tarefa Concluída — 3DEMIX' : 'Tarefa Atualizada — 3DEMIX';
      const resumoLinha = summaryText ? `\n📝 *Resumo:* ${summaryText.slice(0, 350)}` : '';
      const moveMsg = `${icon} *${header}*\n\n*${task.title}*\nStatus: *${prevStage ? prevStage.label : ''} → ${targetStage.label}*${assigneeNamesStr ? `\n👥 ${respLabel}: ${assigneeNamesStr}` : '\n👤 Sem responsável'}${resumoLinha}\n✍️ Por: ${actorName}`;
      const waTargets = isOrderLinked ? [] : buildTaskWhatsAppTargets(assigneeIds, teamList, moveMsg);

      window.pushSystemNotification({
        eventKey: `task_move_${task.id}_${targetStageId}_m${task.moveCount}`,
        severity: 'info',
        category: 'tarefa',
        title: targetStageId === 'done' ? `Tarefa concluída: ${task.title}` : `Tarefa movida: ${task.title}`,
        body: `${prevStage ? prevStage.label : ''} → ${targetStage.label}${summaryText ? ` • "${summaryText.slice(0, 100)}"` : (assigneeNamesStr ? ` • Resp.: ${assigneeNamesStr}` : '')}`,
        targetAudience: assigneeIds.length > 0 ? buildTaskAudience(assigneeIds) : (targetStageId === 'done' ? 'admins' : 'all'),
        entityType: 'task',
        entityId: task.id,
        origin: actorName,
        whatsappGroupMessage: isOrderLinked ? '' : moveMsg,
        whatsappGroupMentions: isOrderLinked ? [] : buildTaskMentionMap(assigneeIds, teamList),
        whatsappTargets: waTargets,
      });
    }
    persistApp();
    renderTasksBoard();
    if (window.renderManagerDashboard) window.renderManagerDashboard();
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

  let activeMobileStage = 'todo';
  let tasksFullscreenActive = false;
  const expandedTaskIds = new Set();

  function syncTasksFullscreenUI() {
    const wrap = document.getElementById('tasksMonitorWrap');
    const btn = document.getElementById('btnTasksFullscreen');
    const clock = document.getElementById('tasksMonitorClock');

    // Se o usuário apertou ESC no navegador e saiu do fullscreen nativo, acompanha
    if (!document.fullscreenElement && !isTasksFallbackFs && tasksFullscreenActive) {
      tasksFullscreenActive = false;
    }
    const active = tasksFullscreenActive || isTasksFallbackFs;

    if (wrap) wrap.classList.toggle('prod-monitor-fullscreen', active);
    if (btn) btn.textContent = active ? '✕ Sair' : '📺 Tela Cheia';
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
    tasksFullscreenActive = false;
    isTasksFallbackFs = false;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    syncTasksFullscreenUI();
  };

  window.toggleTasksFullscreen = function () {
    const active = tasksFullscreenActive || isTasksFallbackFs;
    if (active) { window.exitTasksFullscreen(); return; }
    // Usa documentElement para que modais (+ Nova Tarefa, Editar) e toasts continuem visíveis por cima da Tela Cheia!
    const rootEl = document.documentElement;
    if (rootEl && rootEl.requestFullscreen) {
      tasksFullscreenActive = true;
      rootEl.requestFullscreen().then(() => {
        isTasksFallbackFs = false;
        syncTasksFullscreenUI();
      }).catch(() => {
        isTasksFallbackFs = true;
        syncTasksFullscreenUI();
      });
    } else {
      tasksFullscreenActive = true;
      isTasksFallbackFs = true;
      syncTasksFullscreenUI();
    }
  };

  document.addEventListener('fullscreenchange', syncTasksFullscreenUI);

  // =========================================================================
  // FILTROS RECOLHÍVEIS + PLACAR + RENDERIZAÇÃO (MOBILE LISTA / PC KANBAN)
  // =========================================================================
  window.toggleTasksFiltersDrawer = function () {
    const box = document.getElementById('tasksFiltersBox');
    const btn = document.getElementById('btnToggleTasksFilters');
    if (!box) return;
    const isHidden = box.classList.toggle('hidden');
    if (btn) {
      btn.className = !isHidden
        ? 'px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap'
        : 'px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer whitespace-nowrap';
    }
    if (!isHidden) {
      const s = document.getElementById('tasksSearch');
      if (s) setTimeout(() => s.focus(), 40);
    }
  };

  window.toggleTasksScoreDrawer = function () {
    const box = document.getElementById('tasksScoreboardBox');
    const btn = document.getElementById('btnToggleTasksScore');
    if (!box) return;
    const isHidden = box.classList.toggle('hidden');
    if (btn) {
      btn.className = !isHidden
        ? 'lg:hidden px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
        : 'lg:hidden px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] cursor-pointer';
    }
  };

  window.toggleOnlyMyTasks = function () {
    onlyMyTasks = !onlyMyTasks;
    const btn = document.getElementById('btnOnlyMyTasks');
    if (btn) {
      btn.className = onlyMyTasks
        ? 'px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap'
        : 'px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer whitespace-nowrap';
    }
    renderTasksBoard();
  };

  window.selectMobileTaskStage = function (stageId) {
    activeMobileStage = stageId || 'todo';
    renderTasksBoard();
  };

  window.toggleTaskCardExpand = function (taskId) {
    if (expandedTaskIds.has(taskId)) expandedTaskIds.delete(taskId);
    else expandedTaskIds.add(taskId);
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
      const ids = getTaskAssigneeIds(t);
      const names = getTaskAssigneeNames(t, st.team);
      if (onlyMyTasks && op) {
        const opNameLow = (op.name || '').toLowerCase();
        const matchesMe = ids.includes(op.id) || names.some((n) => n.toLowerCase() === opNameLow);
        if (!matchesMe) return false;
      }
      if (selAssignee !== 'ALL' && !ids.includes(selAssignee)) return false;
      if (selCat !== 'ALL' && t.category !== selCat) return false;
      if (selPrio !== 'ALL' && t.priority !== selPrio) return false;
      if (q && !(`${t.title} ${t.description || ''} ${names.join(' ')} ${t.category || ''}`).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function sortTasksForStage(items, stageId) {
    return items.slice().sort((a, b) => {
      if (stageId === 'done') return (b.completedAt || b.createdAt || 0) - (a.completedAt || a.createdAt || 0);
      const pa = (PRIORITY_META[a.priority] || PRIORITY_META.medium).rank;
      const pb = (PRIORITY_META[b.priority] || PRIORITY_META.medium).rank;
      if (pa !== pb) return pa - pb;
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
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
          const names = getTaskAssigneeNames(t, st.team);
          if (names.length > 0) {
            names.forEach((who) => { counts[who] = (counts[who] || 0) + 1; });
          } else {
            const who = t.completedBy || 'Equipe';
            counts[who] = (counts[who] || 0) + 1;
          }
        }
      } else {
        totalPending++;
        if (getTaskDueMeta(t).level === 'late') totalLate++;
      }
    }

    const ranking = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const medals = ['🥇', '🥈', '🥉', '⭐', '⭐'];

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-extrabold text-[var(--foreground)]">🏆 30d:</span>
          ${ranking.length === 0
            ? `<span class="text-[var(--muted-foreground)]">Conclua tarefas para pontuar!</span>`
            : ranking.map(([name, pts], idx) => `
              <span class="px-2 py-0.5 rounded-full bg-[var(--secondary)] font-bold text-[11px]">
                ${medals[idx] || '•'} ${esc(name.split(' ')[0])}: <span class="text-[var(--primary)]">${pts}</span>
              </span>
            `).join('')
          }
        </div>
        <div class="flex flex-wrap items-center gap-1.5 text-[11px] shrink-0">
          <span class="px-2 py-0.5 rounded-full font-bold bg-[var(--secondary)]">📋 ${totalPending}</span>
          ${totalLate > 0 ? `<span class="px-2 py-0.5 rounded-full font-bold bg-red-500/15 text-red-600 dark:text-red-400">🔴 ${totalLate} atrasadas</span>` : ''}
          <span class="px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✅ ${totalDone30}</span>
        </div>
      </div>
    `;
  }

  function renderMobileTasksList(filtered) {
    const tabsEl = document.getElementById('tasksMobTabs');
    const listEl = document.getElementById('tasksMobileList');
    if (!tabsEl || !listEl) return;
    const st = ensureTasksState();
    const teamList = st ? st.team : [];

    const shortLabels = { todo: 'A Fazer', doing: 'Fazendo', review: 'Revisão', done: 'Feito' };
    tabsEl.innerHTML = TASK_STAGES.map((stStage) => {
      const cnt = filtered.filter((t) => t.status === stStage.id).length;
      const active = stStage.id === activeMobileStage;
      return `
        <button type="button" onclick="selectMobileTaskStage('${stStage.id}')" class="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition ${active ? 'bg-[var(--foreground)] text-[var(--background)]' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]'}">
          ${shortLabels[stStage.id]} (${cnt})
        </button>
      `;
    }).join('');

    const stage = TASK_STAGES.find((s) => s.id === activeMobileStage) || TASK_STAGES[0];
    const items = sortTasksForStage(filtered.filter((t) => t.status === stage.id), stage.id);

    if (items.length === 0) {
      listEl.innerHTML = `<div class="py-8 text-center text-xs text-[var(--muted-foreground)]">Nenhuma tarefa em "${stage.label}". Clique em <strong>+ Nova</strong> para criar!</div>`;
      return;
    }

    const dotBorder = { high: 'border-red-500', medium: 'border-amber-500', low: 'border-emerald-500' };
    listEl.innerHTML = items.map((t) => {
      const dm = getTaskDueMeta(t);
      const ck = Array.isArray(t.checklist) ? t.checklist : [];
      const ckDone = ck.filter((c) => c.done).length;
      const isOpen = expandedTaskIds.has(t.id);
      const isDone = t.status === 'done';
      const dueColor = dm.level === 'late' ? 'text-red-600 dark:text-red-400 font-bold' : dm.level === 'today' ? 'text-amber-600 dark:text-amber-400 font-bold' : '';
      const shortAssignees = formatTaskAssigneesShort(t, teamList);

      return `
        <div class="py-2.5 space-y-2">
          <div class="flex items-start gap-2.5 cursor-pointer" onclick="toggleTaskCardExpand('${esc(t.id)}')">
            <button type="button"
                    onclick="event.stopPropagation(); ${isDone ? `retreatTaskStatus('${esc(t.id)}')` : `advanceTaskStatus('${esc(t.id)}')`}"
                    title="${isDone ? 'Voltar tarefa' : stage.nextLabel}"
                    class="w-5 h-5 mt-0.5 rounded-full border-2 shrink-0 flex items-center justify-center text-[10px] font-bold cursor-pointer ${isDone ? 'bg-emerald-600 border-emerald-600 text-white' : (dotBorder[t.priority] || 'border-[var(--primary)]') + ' bg-[var(--background)]'}">
              ${isDone ? '✓' : ''}
            </button>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold leading-snug ${isDone ? 'line-through opacity-60' : 'text-[var(--foreground)]'}">${esc(t.title)}</div>
              <div class="text-[11px] text-[var(--muted-foreground)] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                <span>${esc(shortAssignees)}</span>
                ${t.dueDate ? `<span class="${dueColor}">• ${dm.label.replace(/^[^\s]+\s/, '')}</span>` : ''}
                ${ck.length > 0 ? `<span class="text-[var(--primary)] font-semibold">• ☑️ ${ckDone}/${ck.length}</span>` : ''}
                ${t.recurrence && t.recurrence !== 'none' ? `<span>• 🔁</span>` : ''}
              </div>
            </div>
            <span class="text-xs text-[var(--muted-foreground)] px-1 shrink-0">${isOpen ? '▴' : '▾'}</span>
          </div>

          ${isOpen ? `
            <div class="ml-7 p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2 text-xs">
              ${t.description ? `<p class="text-[11px] text-[var(--muted-foreground)] leading-relaxed">${esc(t.description)}</p>` : ''}
              ${ck.length > 0 ? `
                <div class="space-y-1">
                  ${ck.map((c) => `
                    <label class="flex items-start gap-2 text-[11px] cursor-pointer">
                      <input type="checkbox" ${c.done ? 'checked' : ''} onchange="toggleTaskChecklistItem('${esc(t.id)}', '${esc(c.id)}', this.checked)" class="accent-[var(--primary)] mt-0.5 cursor-pointer shrink-0" />
                      <span class="${c.done ? 'line-through text-[var(--muted-foreground)]' : ''}">${esc(c.text)}</span>
                    </label>
                  `).join('')}
                </div>
              ` : ''}
              ${t.completionSummary ? `<div class="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-800 dark:text-emerald-200"><strong>✅ Conclusão:</strong> ${esc(t.completionSummary)}</div>` : ''}
              <div class="flex flex-wrap items-center gap-1.5 pt-1">
                ${stage.prev ? `<button type="button" onclick="retreatTaskStatus('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--secondary)] cursor-pointer">◀ Voltar</button>` : ''}
                ${stage.next ? `<button type="button" onclick="advanceTaskStatus('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer">${stage.nextLabel}</button>` : ''}
                <button type="button" onclick="openTaskObservationsModal('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${(Array.isArray(t.observations) && t.observations.length > 0) ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200' : 'bg-[var(--secondary)]'} cursor-pointer">📝 Obs${(Array.isArray(t.observations) && t.observations.length > 0) ? ` (${t.observations.length})` : ''}</button>
                <button type="button" onclick="shareTaskWhatsApp('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#25D366] text-white cursor-pointer">💬 Zap</button>
                <button type="button" onclick="openTaskModal('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--card)] border border-[var(--border)] cursor-pointer">✏️ Editar</button>
                <button type="button" onclick="deleteTask('${esc(t.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[var(--error)] cursor-pointer">🗑️</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function renderTasksBoard() {
    const st = ensureTasksState();
    if (!st) return;
    updateNavTasksBadge();
    renderScoreboard(st);

    const aFilter = document.getElementById('tasksAssigneeFilter');
    if (aFilter) {
      const prev = aFilter.value || 'ALL';
      const team = Array.isArray(st.team) ? st.team.filter((u) => u.active !== false) : [];
      aFilter.innerHTML = `<option value="ALL">Todos responsáveis</option>` +
        team.map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('');
      aFilter.value = prev;
    }

    const filtered = getFilteredTasks();
    renderMobileTasksList(filtered);

    const board = document.getElementById('tasksKanbanBoard');
    if (!board) return;

    const prioBorder = { high: 'border-l-red-500', medium: 'border-l-amber-500', low: 'border-l-emerald-500' };

    board.innerHTML = TASK_STAGES.map((stage) => {
      const items = sortTasksForStage(filtered.filter((t) => t.status === stage.id), stage.id);

      return `
        <div class="friendly-card p-3 space-y-2.5 flex flex-col min-h-[280px] transition-colors"
             ondragover="onTaskColDragOver(event)"
             ondragleave="onTaskColDragLeave(event)"
             ondrop="onTaskColDrop(event, '${stage.id}')">
          <div class="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${stage.color}"></span>
              <h3 class="text-[11px] font-extrabold uppercase tracking-wide truncate">${stage.icon} ${stage.label}</h3>
            </div>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--primary)] tabular-nums shrink-0">${items.length}</span>
          </div>

          <div class="space-y-2 flex-1">
            ${items.length === 0
              ? `<div class="h-full min-h-[100px] flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-[11px] text-[var(--muted-foreground)] text-center px-2 py-4">Arraste para cá</div>`
              : items.map((t) => {
                  const dm = getTaskDueMeta(t);
                  const ck = Array.isArray(t.checklist) ? t.checklist : [];
                  const ckDone = ck.filter((c) => c.done).length;
                  const obsCount = Array.isArray(t.observations) ? t.observations.length : 0;
                  const isOpen = expandedTaskIds.has(t.id);
                  const isDone = t.status === 'done';
                  const hasExtra = Boolean(t.description) || ck.length > 0;
                  const multiCount = getTaskAssigneeIds(t).length;
                  const shortAssignees = formatTaskAssigneesShort(t, st.team);

                  return `
                    <div draggable="true"
                         ondragstart="onTaskDragStart(event, '${esc(t.id)}')"
                         ondragend="onTaskDragEnd(event)"
                         onclick="toggleTaskCardExpand('${esc(t.id)}')"
                         class="kanban-card p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] border-l-4 ${prioBorder[t.priority] || 'border-l-[var(--primary)]'} space-y-1.5 text-xs shadow-xs ${isDone ? 'opacity-80' : ''}">
                      <div class="flex items-start justify-between gap-1.5">
                        <div class="font-bold text-[var(--foreground)] leading-snug ${isDone ? 'line-through' : ''}">⋮⋮ ${esc(t.title)}</div>
                        <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
                          <button type="button" onclick="openTaskModal('${esc(t.id)}')" title="Editar" class="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer">✏️</button>
                          <button type="button" onclick="deleteTask('${esc(t.id)}')" title="Excluir" class="text-[11px] text-[var(--error)] hover:opacity-80 cursor-pointer">✕</button>
                        </div>
                      </div>

                      <div class="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[var(--muted-foreground)]">
                        <span class="font-semibold text-[var(--primary)]">${multiCount > 1 ? '👥' : '👤'} ${esc(shortAssignees)}</span>
                        ${t.dueDate ? `<span class="px-1.5 py-0.5 rounded-full font-bold text-[10px] ${dm.cls}">${dm.label}</span>` : ''}
                        ${ck.length > 0 ? `<span class="px-1.5 py-0.5 rounded-full font-bold text-[10px] bg-blue-500/15 text-blue-700 dark:text-blue-300">☑️ ${ckDone}/${ck.length} ${isOpen ? '▴' : '▾'}</span>` : ''}
                        ${t.recurrence && t.recurrence !== 'none' ? `<span title="${esc(RECURRENCE_LABELS[t.recurrence])}">🔁</span>` : ''}
                      </div>

                      ${isDone && t.completionSummary ? `
                        <div class="px-2 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[10.5px] text-emerald-800 dark:text-emerald-200 leading-snug" onclick="event.stopPropagation(); openTaskObservationsModal('${esc(t.id)}')" title="Clique para ver o histórico completo">
                          <strong>✅ Resumo:</strong> ${esc(t.completionSummary.length > 110 ? t.completionSummary.slice(0, 110) + '…' : t.completionSummary)}
                        </div>
                      ` : ''}

                      ${isOpen && hasExtra ? `
                        <div class="pt-1.5 border-t border-dashed border-[var(--border)] space-y-1.5" onclick="event.stopPropagation()">
                          ${t.description ? `<p class="text-[11px] text-[var(--muted-foreground)] leading-snug">${esc(t.description)}</p>` : ''}
                          ${ck.length > 0 ? `
                            <div class="space-y-1">
                              ${ck.map((c) => `
                                <label class="flex items-start gap-1.5 text-[11px] cursor-pointer">
                                  <input type="checkbox" ${c.done ? 'checked' : ''} onchange="toggleTaskChecklistItem('${esc(t.id)}', '${esc(c.id)}', this.checked)" class="accent-[var(--primary)] mt-0.5 cursor-pointer shrink-0" />
                                  <span class="${c.done ? 'line-through text-[var(--muted-foreground)]' : ''}">${esc(c.text)}</span>
                                </label>
                              `).join('')}
                            </div>
                          ` : ''}
                        </div>
                      ` : ''}

                      <div class="flex items-center gap-1 pt-0.5" onclick="event.stopPropagation()">
                        ${stage.prev ? `<button type="button" onclick="retreatTaskStatus('${esc(t.id)}')" title="Voltar etapa" class="px-2 py-1 rounded-lg text-[10.5px] font-bold bg-[var(--secondary)] hover:opacity-90 cursor-pointer">◀</button>` : ''}
                        ${stage.next ? `<button type="button" onclick="advanceTaskStatus('${esc(t.id)}')" class="flex-1 py-1 px-2 rounded-lg text-[10.5px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer truncate">${stage.nextLabel}</button>` : `<span class="flex-1 text-center py-0.5 rounded-lg text-[10.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">✓ Feito</span>`}
                        <button type="button" onclick="openTaskObservationsModal('${esc(t.id)}')" title="Observações & histórico da tarefa" class="px-2 py-1 rounded-lg text-[10.5px] font-bold ${obsCount > 0 ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200' : 'bg-[var(--secondary)] text-[var(--foreground)]'} hover:opacity-90 cursor-pointer">📝${obsCount > 0 ? ` ${obsCount}` : ''}</button>
                        <button type="button" onclick="shareTaskWhatsApp('${esc(t.id)}')" title="Mandar no WhatsApp" class="px-2 py-1 rounded-lg text-[10.5px] font-bold bg-[#25D366] text-white hover:opacity-90 cursor-pointer">💬</button>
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
