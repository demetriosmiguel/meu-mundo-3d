// ============================================================================
// 3DEMIX — Central de Notificações em Tempo Real, Monitor do Robô WhatsApp
//          & Scanner Automático de SLA / Pedidos Parados / Tarefas Atrasadas
// ============================================================================
(function () {
  const STALE_HOURS_BY_STAGE = {
    afazer: 24,
    imprimindo: 48,
    embalando: 24,
  };
  const OVERLOAD_TASKS_THRESHOLD = 5;

  let notificationsList = [];
  let queueItems = [];
  let activeModalTab = 'notifs'; // 'notifs' | 'queue'
  let activeNotifFilter = 'all'; // 'all' | 'unread' | 'urgent'
  let healthTimer = null;
  const localEmittedKeys = new Set();

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeDocId(key) {
    return String(key || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .slice(0, 110);
  }

  function getReaderKey() {
    if (window._currentUid) return window._currentUid;
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    return op && op.id ? `op_${op.id}` : 'local';
  }

  function isCurrentUserAdmin() {
    if (window._workspaceRole === 'owner' || window._workspaceRole === 'co_owner') return true;
    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    return Boolean(op && op.isAdmin);
  }

  function isVisibleForCurrentUser(n) {
    if (!n) return false;
    const aud = String(n.targetAudience || 'all');
    if (aud === 'all') return true;
    if (aud === 'admins') return isCurrentUserAdmin();
    if (aud.startsWith('member:')) {
      if (isCurrentUserAdmin()) return true;
      const targetId = aud.slice('member:'.length);
      const op = window.getActiveOperator ? window.getActiveOperator() : null;
      return Boolean(op && op.id === targetId);
    }
    if (aud.startsWith('members:')) {
      if (isCurrentUserAdmin()) return true;
      const ids = aud.slice('members:'.length).split(',').filter(Boolean);
      const op = window.getActiveOperator ? window.getActiveOperator() : null;
      return Boolean(op && ids.includes(op.id));
    }
    return true;
  }

  function isReadByCurrentUser(n) {
    const key = getReaderKey();
    return Boolean(n && n.readBy && n.readBy[key]);
  }

  function formatDateTime(ts) {
    if (!ts) return 'Agora';
    try {
      const ms = typeof ts.toMillis === 'function'
        ? ts.toMillis()
        : (typeof ts.seconds === 'number' ? ts.seconds * 1000 : Date.parse(ts));
      if (!Number.isFinite(ms)) return '';
      return new Date(ms).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }

  function getTimestampMs(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts.seconds === 'number') return ts.seconds * 1000;
    const parsed = Date.parse(ts);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function getTodayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // ---- API pública de disparo de notificações (com deduplicação determinística) ----
  window.pushSystemNotification = function (opts = {}) {
    const eventKey = String(opts.eventKey || '').trim();
    const title = String(opts.title || '').trim();
    if (!title) return null;

    const notifId = eventKey
      ? `n_${sanitizeDocId(eventKey)}`
      : `n_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    if (eventKey) {
      if (localEmittedKeys.has(notifId)) return null;
      if (notificationsList.some((x) => x.id === notifId)) {
        localEmittedKeys.add(notifId);
        return null;
      }
      localEmittedKeys.add(notifId);
    }

    const op = window.getActiveOperator ? window.getActiveOperator() : null;
    const payload = {
      id: notifId,
      eventKey: eventKey || notifId,
      severity: opts.severity === 'urgent' ? 'urgent' : (opts.severity === 'important' ? 'important' : 'info'),
      category: opts.category || 'sistema',
      title,
      body: String(opts.body || '').trim(),
      targetAudience: opts.targetAudience || 'all',
      entityType: opts.entityType || '',
      entityId: opts.entityId || '',
      origin: opts.origin || (op ? op.name : 'Sistema'),
      readBy: {},
      createdAtIso: new Date().toISOString(),
    };

    // Atualiza espelho local imediatamente (não depende de refresh)
    notificationsList = [payload, ...notificationsList.filter((x) => x.id !== notifId)].slice(0, 120);
    updateBellBadge();
    renderNotificationsModal();

    if (window._saveNotificationToCloud) {
      window._saveNotificationToCloud(notifId, payload);
    }

    // Dispara no Grupo da Empresa (3DEMIX EQUIPE) se solicitado
    if (opts.whatsappGroupMessage && window._enqueueInternalWhatsApp) {
      const groupDraftId = `wa_grp_${sanitizeDocId(eventKey || notifId)}`;
      window._enqueueInternalWhatsApp({
        draftId: groupDraftId,
        targetType: 'group',
        targetPhone: '',
        targetName: '3DEMIX EQUIPE',
        title,
        message: String(opts.whatsappGroupMessage),
        stage: opts.category || 'equipe',
        orderId: opts.entityType === 'order' ? (opts.entityId || '') : '',
        mentionMap: Array.isArray(opts.whatsappGroupMentions) ? opts.whatsappGroupMentions : [],
      });
    }

    // Dispara também no WhatsApp privado do(s) colaborador(es) atribuído(s)
    if (Array.isArray(opts.whatsappTargets) && opts.whatsappTargets.length > 0 && window._enqueueInternalWhatsApp) {
      opts.whatsappTargets.forEach((target) => {
        if (!target || !target.phone) return;
        const phoneDigits = String(target.phone).replace(/\D/g, '');
        if (phoneDigits.length < 10) return;
        const draftId = `wa_int_${sanitizeDocId(eventKey || notifId)}_${phoneDigits.slice(-8)}`;
        window._enqueueInternalWhatsApp({
          draftId,
          targetType: 'private',
          targetPhone: phoneDigits.startsWith('55') ? phoneDigits : '55' + phoneDigits,
          targetName: target.name || 'Equipe 3DEMIX',
          title,
          message: target.message || `${title}\n${payload.body}`,
          stage: opts.category || 'equipe',
          orderId: opts.entityType === 'order' ? (opts.entityId || '') : '',
        });
      });
    }

    return notifId;
  };

  // ---- Ponte de leitura em tempo real (Firestore onSnapshot) ----
  window._applyCloudNotifications = function (cloudList) {
    if (!Array.isArray(cloudList)) return;
    notificationsList = [...cloudList].sort((a, b) => {
      const ta = getTimestampMs(a.createdAt) || getTimestampMs(a.createdAtIso);
      const tb = getTimestampMs(b.createdAt) || getTimestampMs(b.createdAtIso);
      return tb - ta;
    }).slice(0, 120);
    notificationsList.forEach((n) => {
      if (n.id) localEmittedKeys.add(n.id);
    });
    updateBellBadge();
    renderNotificationsModal();
  };

  window._applyCloudWhatsAppQueue = function (cloudQueue) {
    if (!Array.isArray(cloudQueue)) return;
    queueItems = [...cloudQueue].sort((a, b) => {
      const ta = getTimestampMs(a.createdAt) || getTimestampMs(a.updatedAt);
      const tb = getTimestampMs(b.createdAt) || getTimestampMs(b.updatedAt);
      return tb - ta;
    }).slice(0, 80);
    updateBellBadge();
    renderNotificationsModal();
  };

  function updateBellBadge() {
    const badge = document.getElementById('notifBellBadge');
    if (!badge) return;
    const visible = notificationsList.filter(isVisibleForCurrentUser);
    const unreadCount = visible.filter((n) => !isReadByCurrentUser(n)).length;
    const failedCount = isCurrentUserAdmin() ? queueItems.filter((q) => q.status === 'failed').length : 0;
    const total = unreadCount + failedCount;
    badge.textContent = total > 99 ? '99+' : String(total);
    badge.classList.toggle('hidden', total === 0);
  }

  // ---- UI da Central de Notificações & Monitor do Robô ----
  window.openNotificationsModal = function (tab = 'notifs') {
    activeModalTab = tab === 'queue' ? 'queue' : 'notifs';
    const modal = document.getElementById('notificationsModal');
    if (modal) modal.classList.remove('hidden');
    renderNotificationsModal();
  };

  window.closeNotificationsModal = function () {
    const modal = document.getElementById('notificationsModal');
    if (modal) modal.classList.add('hidden');
  };

  window.switchNotificationsTab = function (tab) {
    activeModalTab = tab === 'queue' ? 'queue' : 'notifs';
    renderNotificationsModal();
  };

  window.setNotificationsFilter = function (filter) {
    activeNotifFilter = filter || 'all';
    renderNotificationsModal();
  };

  window.markNotificationRead = function (notifId) {
    const readerKey = getReaderKey();
    const item = notificationsList.find((n) => n.id === notifId);
    if (item) {
      if (!item.readBy) item.readBy = {};
      item.readBy[readerKey] = true;
    }
    if (window._markNotificationReadInCloud) {
      window._markNotificationReadInCloud(notifId, readerKey);
    }
    updateBellBadge();
    renderNotificationsModal();
  };

  window.markAllNotificationsRead = function () {
    const readerKey = getReaderKey();
    const unread = notificationsList.filter((n) => isVisibleForCurrentUser(n) && !isReadByCurrentUser(n));
    unread.forEach((n) => {
      if (!n.readBy) n.readBy = {};
      n.readBy[readerKey] = true;
      if (window._markNotificationReadInCloud) {
        window._markNotificationReadInCloud(n.id, readerKey);
      }
    });
    updateBellBadge();
    renderNotificationsModal();
    if (window.toast) window.toast('Todas as notificações foram marcadas como lidas.');
  };

  window.openNotificationTarget = function (notifId) {
    const n = notificationsList.find((x) => x.id === notifId);
    if (!n) return;
    window.markNotificationRead(notifId);
    window.closeNotificationsModal();

    if (n.entityType === 'order') {
      if (window.switchTab) window.switchTab('producao');
      if (n.entityId && window.openOrderObservationsModal) {
        setTimeout(() => window.openOrderObservationsModal(n.entityId), 120);
      }
    } else if (n.entityType === 'task') {
      if (window.switchTab) window.switchTab('tarefas');
      if (n.entityId && window.openTaskModal) {
        setTimeout(() => window.openTaskModal(n.entityId), 120);
      }
    } else if (n.entityType === 'queue') {
      window.openNotificationsModal('queue');
    } else if (n.category === 'gerencia') {
      if (window.switchTab) window.switchTab('equipe');
      if (window.switchEquipeSubtab) window.switchEquipeSubtab('gerencia');
    }
  };

  window.retryWhatsAppQueueItem = async function (draftId) {
    if (!window._retryWhatsAppQueueInCloud) return;
    const ok = await window._retryWhatsAppQueueInCloud(draftId);
    if (ok && window.toast) window.toast('Mensagem recolocada na fila do robô WhatsApp!');
  };

  function severityMeta(sev) {
    if (sev === 'urgent') {
      return {
        label: '🚨 Urgente',
        cls: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
        border: 'border-l-4 border-l-red-500',
      };
    }
    if (sev === 'important') {
      return {
        label: '⚠️ Importante',
        cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        border: 'border-l-4 border-l-amber-500',
      };
    }
    return {
      label: 'ℹ️ Informativa',
      cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
      border: 'border-l-4 border-l-sky-500',
    };
  }

  function renderNotificationsModal() {
    const btnNotifs = document.getElementById('notifTabNotifs');
    const btnQueue = document.getElementById('notifTabQueue');
    const secNotifs = document.getElementById('notifPanelList');
    const secQueue = document.getElementById('notifPanelQueue');
    if (!secNotifs || !secQueue) return;

    const isNotifs = activeModalTab === 'notifs';
    secNotifs.classList.toggle('hidden', !isNotifs);
    secQueue.classList.toggle('hidden', isNotifs);

    if (btnNotifs) {
      btnNotifs.className = isNotifs
        ? 'px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
        : 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] cursor-pointer';
    }
    if (btnQueue) {
      const failedCount = queueItems.filter((q) => q.status === 'failed').length;
      btnQueue.className = !isNotifs
        ? 'px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
        : 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] cursor-pointer';
      btnQueue.textContent = failedCount > 0 ? `🤖 Fila do Robô (${failedCount} falhas)` : `🤖 Fila do Robô (${queueItems.length})`;
    }

    // 1. Lista de Notificações
    const listEl = document.getElementById('notificationsListBody');
    if (listEl) {
      let visible = notificationsList.filter(isVisibleForCurrentUser);
      if (activeNotifFilter === 'unread') visible = visible.filter((n) => !isReadByCurrentUser(n));
      if (activeNotifFilter === 'urgent') visible = visible.filter((n) => n.severity === 'urgent');

      if (visible.length === 0) {
        listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] text-center py-8">Nenhuma notificação neste filtro. Tudo sob controle!</div>';
      } else {
        listEl.innerHTML = visible.map((n) => {
          const read = isReadByCurrentUser(n);
          const sm = severityMeta(n.severity);
          const timeTxt = formatDateTime(n.createdAt || n.createdAtIso);
          return `
            <div class="p-3 rounded-xl border border-[var(--border)] ${sm.border} ${read ? 'bg-[var(--background)] opacity-75' : 'bg-[var(--card)] shadow-xs'} flex items-start justify-between gap-2.5">
              <button type="button" onclick="openNotificationTarget('${esc(n.id)}')" class="flex-1 text-left space-y-1 min-w-0 cursor-pointer">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${sm.cls}">${sm.label}</span>
                  <span class="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">${esc(n.category || 'sistema')}</span>
                  ${!read ? '<span class="w-2 h-2 rounded-full bg-[var(--primary)] inline-block"></span>' : ''}
                  <span class="text-[10px] text-[var(--muted-foreground)] ml-auto">${esc(timeTxt)}</span>
                </div>
                <div class="text-xs font-extrabold text-[var(--foreground)]">${esc(n.title)}</div>
                ${n.body ? `<div class="text-[11px] text-[var(--muted-foreground)] leading-snug">${esc(n.body)}</div>` : ''}
                <div class="text-[10px] text-[var(--muted-foreground)]">Origem: ${esc(n.origin || 'Sistema')}${n.entityType ? ' • Clique para abrir →' : ''}</div>
              </button>
              ${!read ? `<button type="button" onclick="markNotificationRead('${esc(n.id)}')" title="Marcar como lida" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-80 cursor-pointer shrink-0">✓</button>` : ''}
            </div>`;
        }).join('');
      }
    }

    // 2. Monitor da Fila do Robô WhatsApp
    const qEl = document.getElementById('whatsappQueueMonitorList');
    if (qEl) {
      if (queueItems.length === 0) {
        qEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] text-center py-8">Nenhum disparo na fila do robô WhatsApp ainda.</div>';
      } else {
        const statusStyles = {
          pending: { txt: '⏳ Na fila', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
          sending: { txt: '📤 Enviando', cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
          sent: { txt: '✅ Enviado', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
          failed: { txt: '❌ Falha', cls: 'bg-red-500/15 text-red-700 dark:text-red-300' },
        };
        qEl.innerHTML = queueItems.map((q) => {
          const st = statusStyles[q.status] || statusStyles.pending;
          const timeTxt = formatDateTime(q.sentAt || q.failedAt || q.createdAt || q.updatedAt);
          return `
            <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-1.5 text-xs">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${st.cls}">${st.txt}</span>
                  <strong class="truncate">${esc(q.title || q.id)}</strong>
                </div>
                <span class="text-[10px] text-[var(--muted-foreground)]">${esc(timeTxt)}</span>
              </div>
              <div class="text-[11px] text-[var(--muted-foreground)]">
                Para: <strong>${esc(q.targetName || 'Contato')}</strong> (${esc(q.targetPhone || '-')}) • Etapa: ${esc(q.stage || '-')} • Tentativas: ${Number(q.botAttempts || 0)}
              </div>
              ${q.lastBotError ? `<div class="text-[11px] text-[var(--error)] bg-red-500/10 px-2.5 py-1 rounded-lg">Erro: ${esc(q.lastBotError)}</div>` : ''}
              ${q.status === 'failed' ? `<div class="pt-1"><button type="button" onclick="retryWhatsAppQueueItem('${esc(q.id)}')" class="px-3 py-1 rounded-lg text-[11px] font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">🔄 Tentar novamente</button></div>` : ''}
            </div>`;
        }).join('');
      }
    }
  }

  // ---- Scanner automático de saúde operacional (SLA, atrasos, sem responsável, sobrecarga) ----
  window.runOperationalHealthCheck = function () {
    const st = window._getAppState ? window._getAppState() : null;
    if (!st) return;

    const today = getTodayIso();
    const nowMs = Date.now();
    const orders = Array.isArray(st.orders) ? st.orders : [];
    const tasks = Array.isArray(st.tasks) ? st.tasks : [];
    const team = Array.isArray(st.team) ? st.team.filter((m) => m.active !== false) : [];
    const adminsWithWa = team.filter((m) => m.isAdmin && m.whatsapp).map((m) => ({ name: m.name, phone: m.whatsapp }));

    // 1. Pedidos ativos sem responsável ou parados na mesma etapa
    orders.forEach((o) => {
      if (!o || o.status === 'enviado') return;
      const codeLabel = o.orderCode ? `#${o.orderCode}` : o.client;

      if (!o.assigneeId) {
        window.pushSystemNotification({
          eventKey: `order_unassigned_${o.id}_${today}`,
          severity: 'important',
          category: 'gerencia',
          title: `Pedido sem responsável: ${codeLabel}`,
          body: `${o.client} • ${o.qty}x ${o.prodName} está em "${o.status}" sem colaborador definido.`,
          targetAudience: 'admins',
          entityType: 'order',
          entityId: o.id,
          origin: 'Monitor Operacional',
        });
      }

      const enteredMs = getTimestampMs(o.stageEnteredAt || o.createdAt);
      const limitHours = STALE_HOURS_BY_STAGE[o.status] || 24;
      if (enteredMs > 0) {
        const hoursInStage = (nowMs - enteredMs) / (1000 * 60 * 60);
        if (hoursInStage >= limitHours) {
          const hrsTxt = Math.round(hoursInStage);
          const assignee = o.assigneeId ? team.find((m) => m.id === o.assigneeId) : null;
          const staleMsg = `🚨 *Alerta 3DEMIX — Pedido Parado*\nPedido *${codeLabel}* (${o.client} • ${o.prodName}) está parado há *${hrsTxt}h* na etapa *${o.status}*${assignee ? `\n👤 Responsável: ${assignee.name}` : '\n👤 Sem responsável'}.\nAcesse o painel para destravar.`;
          const waTargets = assignee && assignee.whatsapp ? [{ name: assignee.name, phone: assignee.whatsapp, message: staleMsg }] : [];
          window.pushSystemNotification({
            eventKey: `order_stale_${o.id}_${o.status}_${today}`,
            severity: 'urgent',
            category: 'producao',
            title: `Pedido parado há ${hrsTxt}h: ${codeLabel}`,
            body: `${o.client} (${o.prodName}) está parado na etapa "${o.status}" acima do limite de ${limitHours}h.`,
            targetAudience: assignee ? `member:${assignee.id}` : 'admins',
            entityType: 'order',
            entityId: o.id,
            origin: 'Alerta SLA',
            whatsappGroupMessage: staleMsg,
            whatsappTargets: waTargets,
          });
        }
      }
    });

    // 2. Tarefas atrasadas, vencendo hoje e sobrecarga por colaborador
    const activeTasksByMember = {};
    const overdueItems = [];
    const dueTodayItems = [];

    tasks.forEach((t) => {
      if (!t || t.status === 'done' || t.status === 'concluido') return;
      const ids = Array.isArray(t.assigneeIds) && t.assigneeIds.length > 0
        ? t.assigneeIds.filter(Boolean)
        : (t.assigneeId ? [t.assigneeId] : []);
      ids.forEach((id) => {
        activeTasksByMember[id] = (activeTasksByMember[id] || 0) + 1;
      });
      if (!t.dueDate) return;
      const assignees = ids.map((id) => team.find((m) => m.id === id)).filter(Boolean);
      const namesLabel = assignees.length > 0 ? assignees.map((m) => m.name).join(', ') : '';
      const item = { task: t, ids, assignees, namesLabel };

      if (t.dueDate < today) overdueItems.push(item);
      else if (t.dueDate === today) dueTodayItems.push(item);
    });

    const buildMentionMapFromItems = (items) => {
      const seen = new Set();
      const map = [];
      items.forEach(({ assignees }) => {
        assignees.forEach((m) => {
          const digits = String(m.whatsapp || '').replace(/\D/g, '');
          if (m.active === false || digits.length < 10 || seen.has(digits)) return;
          seen.add(digits);
          map.push({ name: m.name, phone: m.whatsapp });
        });
      });
      return map;
    };

    const buildDigestPrivateTargets = (items, headerEmoji, headerLabel, includeDue) => {
      const byPhone = new Map();
      items.forEach(({ task, assignees }) => {
        assignees.forEach((m) => {
          const digits = String(m.whatsapp || '').replace(/\D/g, '');
          if (m.active === false || digits.length < 10) return;
          if (!byPhone.has(digits)) {
            byPhone.set(digits, { name: m.name, phone: m.whatsapp, tasks: [] });
          }
          byPhone.get(digits).tasks.push(task);
        });
      });
      return Array.from(byPhone.values()).map((entry) => {
        const lines = entry.tasks.slice(0, 12).map((tk) => {
          const dueBr = includeDue && tk.dueDate ? ` (${tk.dueDate.split('-').reverse().slice(0, 2).join('/')})` : '';
          return `• *${tk.title}*${dueBr}`;
        });
        if (entry.tasks.length > 12) lines.push(`_...e mais ${entry.tasks.length - 12} tarefa(s) no Painel._`);
        return {
          name: entry.name,
          phone: entry.phone,
          message: `${headerEmoji} *${headerLabel} (${entry.tasks.length})*\n\n${lines.join('\n')}`,
        };
      });
    };

    if (overdueItems.length > 0) {
      const groupLines = overdueItems.slice(0, 15).map(({ task, namesLabel }) => {
        const dueBr = task.dueDate.split('-').reverse().slice(0, 2).join('/');
        return `• *${task.title}* (${dueBr}) — ${namesLabel || 'Sem responsável'}`;
      });
      if (overdueItems.length > 15) groupLines.push(`_...e mais ${overdueItems.length - 15} tarefa(s) no Painel._`);
      const overdueGroupMsg = `⏰ *Tarefas Atrasadas — 3DEMIX (${overdueItems.length})*\n\n${groupLines.join('\n')}`;
      const allIds = Array.from(new Set(overdueItems.flatMap((x) => x.ids)));
      window.pushSystemNotification({
        eventKey: `task_overdue_digest_${today}`,
        severity: 'urgent',
        category: 'tarefa',
        title: `${overdueItems.length} tarefa(s) atrasada(s)`,
        body: overdueItems.slice(0, 4).map((x) => x.task.title).join(' • '),
        targetAudience: allIds.length > 1 ? `members:${allIds.join(',')}` : (allIds.length === 1 ? `member:${allIds[0]}` : 'admins'),
        entityType: 'task',
        entityId: overdueItems[0].task.id,
        origin: 'Monitor de Tarefas',
        whatsappGroupMessage: overdueGroupMsg,
        whatsappGroupMentions: buildMentionMapFromItems(overdueItems),
        whatsappTargets: buildDigestPrivateTargets(overdueItems, '⏰', 'Suas Tarefas Atrasadas — 3DEMIX', true),
      });
    }

    if (dueTodayItems.length > 0) {
      const groupLines = dueTodayItems.slice(0, 15).map(({ task, namesLabel }) =>
        `• *${task.title}* — ${namesLabel || 'Sem responsável'}`
      );
      if (dueTodayItems.length > 15) groupLines.push(`_...e mais ${dueTodayItems.length - 15} tarefa(s) no Painel._`);
      const dueTodayGroupMsg = `📅 *Tarefas de Hoje — 3DEMIX (${dueTodayItems.length})*\n\n${groupLines.join('\n')}`;
      const allIds = Array.from(new Set(dueTodayItems.flatMap((x) => x.ids)));
      window.pushSystemNotification({
        eventKey: `task_duetoday_digest_${today}`,
        severity: 'important',
        category: 'tarefa',
        title: `${dueTodayItems.length} tarefa(s) vence(m) hoje`,
        body: dueTodayItems.slice(0, 4).map((x) => x.task.title).join(' • '),
        targetAudience: allIds.length > 1 ? `members:${allIds.join(',')}` : (allIds.length === 1 ? `member:${allIds[0]}` : 'admins'),
        entityType: 'task',
        entityId: dueTodayItems[0].task.id,
        origin: 'Lembrete de Prazo',
        whatsappGroupMessage: dueTodayGroupMsg,
        whatsappGroupMentions: buildMentionMapFromItems(dueTodayItems),
        whatsappTargets: buildDigestPrivateTargets(dueTodayItems, '📅', 'Suas Tarefas de Hoje — 3DEMIX', false),
      });
    }

    // 3. Acúmulo / Gargalo de tarefas por colaborador
    Object.entries(activeTasksByMember).forEach(([memberId, count]) => {
      if (count >= OVERLOAD_TASKS_THRESHOLD) {
        const m = team.find((x) => x.id === memberId);
        if (!m) return;
        window.pushSystemNotification({
          eventKey: `member_overload_${memberId}_${today}`,
          severity: 'important',
          category: 'gerencia',
          title: `Acúmulo de tarefas: ${m.name} (${count} ativas)`,
          body: `Considere redistribuir atividades na aba Equipe & Ponto → Visão do Gerente para evitar gargalos.`,
          targetAudience: 'admins',
          entityType: '',
          entityId: '',
          origin: 'Monitor Gerencial',
        });
      }
    });
  };

  window.startOperationalHealthMonitor = function () {
    if (healthTimer) clearInterval(healthTimer);
    setTimeout(() => window.runOperationalHealthCheck(), 4500);
    healthTimer = setInterval(() => window.runOperationalHealthCheck(), 5 * 60 * 1000);
  };
})();
