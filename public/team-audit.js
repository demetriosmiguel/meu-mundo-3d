// 3DEMIX — Controle de Equipe, Ponto (PIN + Sensor Crachá RFID/NFC) e Auditoria
(function () {
  const SESSION_OP_KEY = '3demix_active_operator_v1';
  const MAX_AUDIT_LOGS = 500;

  let activeEquipeSubtab = 'ponto';
  let editingMemberId = null;
  let editingTimeEntryId = null;
  let liveWorkTimer = null;
  let nfcAbortController = null;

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

  function formatLocalIso(dObj) {
    const d = dObj instanceof Date ? dObj : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDateTimeBr(ts) {
    const d = new Date(ts || Date.now());
    const date = d.toLocaleDateString('pt-BR');
    const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `${date} ${time}`;
  }

  function formatTimeShort(ts) {
    if (!ts) return '—';
    return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDurationMs(ms, showSeconds) {
    const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (showSeconds) {
      return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    }
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }

  function computeEntryWorkedMs(entry, nowMs) {
    if (!entry || !entry.clockIn) return 0;
    const end = entry.clockOut || nowMs || Date.now();
    let total = Math.max(0, end - entry.clockIn);
    const breaks = Array.isArray(entry.breaks) ? entry.breaks : [];
    for (const b of breaks) {
      if (!b || !b.start) continue;
      const bEnd = b.end || (entry.clockOut || nowMs || Date.now());
      total -= Math.max(0, bEnd - b.start);
    }
    return Math.max(0, total);
  }

  function ensureTeamState() {
    const st = getAppState();
    if (!st) return null;
    if (!Array.isArray(st.team) || st.team.length === 0) {
      st.team = [{
        id: 'usr_admin',
        name: 'Demetrios',
        role: 'Administrador',
        isAdmin: true,
        pin: '1234',
        cardUid: '',
        active: true,
        createdAt: Date.now()
      }];
    }
    if (!Array.isArray(st.timeEntries)) st.timeEntries = [];
    if (!Array.isArray(st.auditLogs)) st.auditLogs = [];
    return st;
  }

  function getActiveOperator() {
    const st = ensureTeamState();
    if (!st) return null;
    const opId = sessionStorage.getItem(SESSION_OP_KEY);
    if (!opId) return null;
    return st.team.find((u) => u.id === opId && u.active !== false) || null;
  }

  function setActiveOperator(user) {
    if (user && user.id) {
      sessionStorage.setItem(SESSION_OP_KEY, user.id);
    } else {
      sessionStorage.removeItem(SESSION_OP_KEY);
    }
    updateTopbarOperatorBadge();
  }

  function updateTopbarOperatorBadge() {
    const op = getActiveOperator();
    const labelEl = document.getElementById('activeOpLabel');
    const btn = document.getElementById('btnActiveOperator');
    if (labelEl) {
      labelEl.textContent = op ? `${op.isAdmin ? '👑' : '👤'} ${op.name.split(' ')[0]}` : '🔒 Identificar';
    }
    if (btn) {
      btn.title = op
        ? `Operador atual: ${op.name} (${op.isAdmin ? 'Administrador' : 'Operador'}) — Clique para trocar ou bloquear`
        : 'Clique para identificar operador com PIN ou Crachá';
    }
  }

  function findOpenEntry(userId) {
    const st = ensureTeamState();
    if (!st) return null;
    return st.timeEntries.find((e) => e.userId === userId && !e.clockOut) || null;
  }

  function findOpenBreak(entry) {
    if (!entry || !Array.isArray(entry.breaks)) return null;
    return entry.breaks.find((b) => b.start && !b.end) || null;
  }

  function normalizeCode(raw) {
    return String(raw || '').trim().replace(/\s+/g, '');
  }

  function matchUserByCode(rawCode, selectedUserId) {
    const st = ensureTeamState();
    if (!st) return { error: 'Estado do sistema indisponível.' };
    const code = normalizeCode(rawCode);
    if (!code) return { error: 'Digite seu PIN ou aproxime o crachá no sensor.' };

    const activeUsers = st.team.filter((u) => u.active !== false);

    // 1. Primeiro tenta bater exatamente pelo código do sensor do crachá (RFID/NFC)
    const byCard = activeUsers.find((u) => u.cardUid && normalizeCode(u.cardUid).toLowerCase() === code.toLowerCase());
    if (byCard) {
      return { user: byCard, method: 'Crachá' };
    }

    // 2. Se um colaborador específico foi selecionado, valida o PIN dele
    if (selectedUserId) {
      const target = activeUsers.find((u) => u.id === selectedUserId);
      if (target && normalizeCode(target.pin) === code) {
        return { user: target, method: 'PIN' };
      }
      return { error: 'PIN incorreto para o operador selecionado.' };
    }

    // 3. Caso contrário, busca por PIN entre todos os colaboradores ativos
    const byPin = activeUsers.filter((u) => normalizeCode(u.pin) === code);
    if (byPin.length === 1) {
      return { user: byPin[0], method: 'PIN' };
    }
    if (byPin.length > 1) {
      return { error: 'Mais de uma pessoa usa esse PIN. Selecione seu nome acima ou encoste seu crachá.' };
    }
    return { error: 'PIN ou Crachá não reconhecido. Verifique o código ou cadastre o sensor.' };
  }

  // =========================================================================
  // AUDITORIA GLOBAL (LOG DE TODAS AS MODIFICAÇÕES)
  // =========================================================================
  window.logAudit = function (action, moduleName, details, explicitUser) {
    const st = ensureTeamState();
    if (!st) return;
    const op = explicitUser || getActiveOperator() || { id: 'sistema', name: 'Não identificado', role: 'Sistema' };
    const now = Date.now();
    st.auditLogs.unshift({
      id: 'log_' + now + '_' + Math.random().toString(36).slice(2, 6),
      ts: now,
      dateTime: formatDateTimeBr(now),
      userId: op.id,
      userName: op.name,
      userRole: op.role || (op.isAdmin ? 'Administrador' : 'Operador'),
      action: action || 'update',
      module: moduleName || 'Sistema',
      details: String(details || '').trim()
    });
    if (st.auditLogs.length > MAX_AUDIT_LOGS) {
      st.auditLogs.length = MAX_AUDIT_LOGS;
    }
    persistApp();
    if (activeEquipeSubtab === 'auditoria') renderAuditLogsView();
  };

  window.getActiveOperator = getActiveOperator;

  window.requireAdmin = function (actionLabel) {
    const op = getActiveOperator();
    if (!op) {
      window.openOperatorGate(true);
      if (window.toast) window.toast('Identifique-se com seu PIN ou Crachá primeiro.');
      return false;
    }
    if (!op.isAdmin) {
      if (window.toast) window.toast(`🔒 Apenas o Administrador pode ${actionLabel || 'realizar esta ação'}.`);
      return false;
    }
    return true;
  };

  // =========================================================================
  // TELA DE IDENTIFICAÇÃO DE OPERADOR (PIN + SENSOR CRACHÁ RFID/NFC)
  // =========================================================================
  window.openOperatorGate = function (forceLock) {
    const st = ensureTeamState();
    if (!st) return;
    const modal = document.getElementById('operatorGateModal');
    if (!modal) return;

    if (forceLock) {
      setActiveOperator(null);
    }

    const activeUsers = st.team.filter((u) => u.active !== false);
    const sel = document.getElementById('opGateUserSelect');
    if (sel) {
      sel.innerHTML = `<option value="">Qualquer operador (encoste o crachá ou digite o PIN)</option>` +
        activeUsers.map((u) => `<option value="${esc(u.id)}">${u.isAdmin ? '👑 ' : '👤 '}${esc(u.name)} — ${esc(u.role)}</option>`).join('');
    }

    const input = document.getElementById('opGateInput');
    if (input) input.value = '';
    const errEl = document.getElementById('opGateError');
    if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }

    const defaultHint = document.getElementById('opGateDefaultHint');
    if (defaultHint) {
      const hasDefaultAdminPin = st.team.length === 1 && st.team[0].pin === '1234';
      defaultHint.classList.toggle('hidden', !hasDefaultAdminPin);
    }

    const nfcBtn = document.getElementById('btnOpGateNfc');
    if (nfcBtn) {
      nfcBtn.classList.toggle('hidden', !('NDEFReader' in window));
    }

    const cancelBtn = document.getElementById('btnOpGateCancel');
    if (cancelBtn) {
      cancelBtn.classList.toggle('hidden', !getActiveOperator());
    }

    modal.classList.remove('hidden');
    setTimeout(() => { if (input) input.focus(); }, 60);
  };

  window.closeOperatorGate = function () {
    if (!getActiveOperator()) return; // Não deixa fechar se ninguém estiver identificado
    const modal = document.getElementById('operatorGateModal');
    if (modal) modal.classList.add('hidden');
  };

  window.submitOperatorGate = function (ev) {
    if (ev) ev.preventDefault();
    const input = document.getElementById('opGateInput');
    const sel = document.getElementById('opGateUserSelect');
    const errEl = document.getElementById('opGateError');
    const autoClockIn = Boolean(document.getElementById('opGateAutoClockIn')?.checked);

    const res = matchUserByCode(input ? input.value : '', sel ? sel.value : '');
    if (res.error) {
      if (errEl) {
        errEl.textContent = res.error;
        errEl.classList.remove('hidden');
      }
      if (input) { input.value = ''; input.focus(); }
      return;
    }

    setActiveOperator(res.user);
    window.logAudit('login', 'Equipe & Ponto', `Entrou no sistema via ${res.method}`, res.user);

    let extraMsg = '';
    if (autoClockIn && !findOpenEntry(res.user.id)) {
      clockInUser(res.user, res.method, true);
      extraMsg = ' + Ponto de Entrada batido!';
    }

    const modal = document.getElementById('operatorGateModal');
    if (modal) modal.classList.add('hidden');
    if (window.toast) window.toast(`Bem-vindo(a), ${res.user.name}! (${res.method})${extraMsg}`);
    renderEquipeView();
  };

  window.scanNfcForTarget = async function (targetInputId, autoSubmitFn) {
    if (!('NDEFReader' in window)) {
      if (window.toast) window.toast('Leitor NFC nativo disponível apenas no Chrome para Android. No PC, basta usar seu leitor USB!');
      return;
    }
    try {
      if (nfcAbortController) nfcAbortController.abort();
      nfcAbortController = new AbortController();
      const reader = new window.NDEFReader();
      await reader.scan({ signal: nfcAbortController.signal });
      if (window.toast) window.toast('📲 Aproxime o crachá atrás do celular agora...');
      reader.onreading = (event) => {
        const serial = normalizeCode(event.serialNumber || '');
        if (!serial) return;
        const input = document.getElementById(targetInputId);
        if (input) input.value = serial;
        if (nfcAbortController) { nfcAbortController.abort(); nfcAbortController = null; }
        if (window.toast) window.toast(`📡 Crachá lido: ${serial}`);
        if (typeof autoSubmitFn === 'function') autoSubmitFn();
      };
    } catch (err) {
      if (err && err.name !== 'AbortError' && window.toast) {
        window.toast('Não foi possível ativar o NFC: ' + (err.message || 'verifique se o NFC do celular está ligado.'));
      }
    }
  };

  // =========================================================================
  // CARTÃO DE PONTO (ENTRADA / PAUSA / SAÍDA + QUIOSQUE SENSOR)
  // =========================================================================
  function clockInUser(user, method, silentToast) {
    const st = ensureTeamState();
    if (!st || !user) return false;
    if (findOpenEntry(user.id)) {
      if (!silentToast && window.toast) window.toast(`${user.name} já está com turno aberto.`);
      return false;
    }
    const now = Date.now();
    st.timeEntries.unshift({
      id: 'pt_' + now + '_' + Math.random().toString(36).slice(2, 5),
      userId: user.id,
      userName: user.name,
      dateIso: formatLocalIso(new Date(now)),
      clockIn: now,
      breaks: [],
      clockOut: null,
      method: method || 'PIN',
      notes: ''
    });
    window.logAudit('clock', 'Equipe & Ponto', `Bateu ENTRADA às ${formatTimeShort(now)} (${method || 'PIN'})`, user);
    persistApp();
    if (!silentToast && window.toast) window.toast(`🟢 Entrada registrada para ${user.name} às ${formatTimeShort(now)}!`);
    return true;
  }

  function clockOutUser(user, method, silentToast) {
    const st = ensureTeamState();
    if (!st || !user) return false;
    const open = findOpenEntry(user.id);
    if (!open) {
      if (!silentToast && window.toast) window.toast(`${user.name} não possui turno aberto.`);
      return false;
    }
    const now = Date.now();
    const openBreak = findOpenBreak(open);
    if (openBreak) openBreak.end = now;
    open.clockOut = now;
    const durStr = formatDurationMs(computeEntryWorkedMs(open, now), false);
    window.logAudit('clock', 'Equipe & Ponto', `Bateu SAÍDA às ${formatTimeShort(now)} — Total trabalhado: ${durStr} (${method || 'PIN'})`, user);
    persistApp();
    if (!silentToast && window.toast) window.toast(`🔴 Saída registrada para ${user.name} — Total: ${durStr}!`);
    return true;
  }

  window.clockActionCurrentUser = function (action) {
    const op = getActiveOperator();
    if (!op) {
      window.openOperatorGate(true);
      return;
    }
    if (action === 'in') {
      clockInUser(op, 'Painel');
    } else if (action === 'out') {
      clockOutUser(op, 'Painel');
    } else if (action === 'break') {
      const open = findOpenEntry(op.id);
      if (!open) {
        if (window.toast) window.toast('Bata a Entrada primeiro antes de iniciar uma pausa.');
        return;
      }
      if (!Array.isArray(open.breaks)) open.breaks = [];
      const openBreak = findOpenBreak(open);
      const now = Date.now();
      if (openBreak) {
        openBreak.end = now;
        window.logAudit('clock', 'Equipe & Ponto', `Voltou da PAUSA às ${formatTimeShort(now)}`, op);
        if (window.toast) window.toast(`▶️ Retorno da pausa registrado às ${formatTimeShort(now)}!`);
      } else {
        open.breaks.push({ start: now, end: null });
        window.logAudit('clock', 'Equipe & Ponto', `Iniciou PAUSA às ${formatTimeShort(now)}`, op);
        if (window.toast) window.toast(`☕ Pausa iniciada às ${formatTimeShort(now)}!`);
      }
      persistApp();
    }
    renderEquipeView();
  };

  window.submitKioskPunch = function (ev) {
    if (ev) ev.preventDefault();
    const input = document.getElementById('kioskScanInput');
    const feedback = document.getElementById('kioskPunchFeedback');
    const res = matchUserByCode(input ? input.value : '', '');
    if (input) { input.value = ''; input.focus(); }

    if (res.error) {
      if (feedback) {
        feedback.className = 'p-3 rounded-xl text-xs font-bold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/40';
        feedback.textContent = '⚠️ ' + res.error;
        feedback.classList.remove('hidden');
      }
      return;
    }

    const user = res.user;
    const open = findOpenEntry(user.id);
    const nowStr = formatTimeShort(Date.now());
    if (!open) {
      clockInUser(user, res.method, true);
      if (feedback) {
        feedback.className = 'p-3 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40';
        feedback.textContent = `🟢 ENTRADA registrada: ${user.name} às ${nowStr} (${res.method})`;
        feedback.classList.remove('hidden');
      }
    } else {
      const workedBefore = formatDurationMs(computeEntryWorkedMs(open, Date.now()), false);
      clockOutUser(user, res.method, true);
      if (feedback) {
        feedback.className = 'p-3 rounded-xl text-xs font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/40';
        feedback.textContent = `🔴 SAÍDA registrada: ${user.name} às ${nowStr} — Trabalhou ${workedBefore} (${res.method})`;
        feedback.classList.remove('hidden');
      }
    }
    renderEquipeView();
  };

  // =========================================================================
  // AJUSTE MANUAL DE PONTO (EXCLUSIVO ADMIN)
  // =========================================================================
  window.openEditTimeEntryModal = function (entryId) {
    if (!window.requireAdmin('ajustar registros de ponto')) return;
    const st = ensureTeamState();
    const entry = st.timeEntries.find((e) => e.id === entryId);
    if (!entry) return;
    editingTimeEntryId = entryId;

    const toTimeVal = (ts) => {
      if (!ts) return '';
      const d = new Date(ts);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };

    const titleEl = document.getElementById('editTimeEntryTitle');
    if (titleEl) titleEl.textContent = `✏️ Ajustar Ponto — ${entry.userName} (${entry.dateIso.split('-').reverse().join('/')})`;
    const dateEl = document.getElementById('etDateIso');
    const inEl = document.getElementById('etClockIn');
    const outEl = document.getElementById('etClockOut');
    const noteEl = document.getElementById('etNotes');
    if (dateEl) dateEl.value = entry.dateIso || '';
    if (inEl) inEl.value = toTimeVal(entry.clockIn);
    if (outEl) outEl.value = toTimeVal(entry.clockOut);
    if (noteEl) noteEl.value = entry.notes || '';

    const modal = document.getElementById('editTimeEntryModal');
    if (modal) modal.classList.remove('hidden');
  };

  window.closeEditTimeEntryModal = function () {
    editingTimeEntryId = null;
    const modal = document.getElementById('editTimeEntryModal');
    if (modal) modal.classList.add('hidden');
  };

  window.deleteTimeEntry = function () {
    if (!window.requireAdmin('excluir registros de ponto')) return;
    const st = ensureTeamState();
    const entry = st.timeEntries.find((e) => e.id === editingTimeEntryId);
    if (!entry) return;
    const dateBr = (entry.dateIso || '').split('-').reverse().join('/');
    if (!confirm(`Excluir definitivamente o registro de ponto de ${entry.userName} em ${dateBr}?`)) return;
    st.timeEntries = st.timeEntries.filter((e) => e.id !== editingTimeEntryId);
    window.logAudit('delete', 'Equipe & Ponto', `Excluiu registro de ponto de ${entry.userName} (${dateBr})`);
    persistApp();
    window.closeEditTimeEntryModal();
    renderEquipeView();
    if (window.toast) window.toast('Registro de ponto excluído e registrado na auditoria.');
  };

  window.confirmSaveTimeEntry = function () {
    if (!window.requireAdmin('ajustar registros de ponto')) return;
    const st = ensureTeamState();
    const entry = st.timeEntries.find((e) => e.id === editingTimeEntryId);
    if (!entry) return;

    const newDateIso = (document.getElementById('etDateIso')?.value || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(newDateIso)) {
      entry.dateIso = newDateIso;
    }

    const inStr = document.getElementById('etClockIn')?.value || '';
    const outStr = document.getElementById('etClockOut')?.value || '';
    const notes = (document.getElementById('etNotes')?.value || '').trim();
    const [y, m, d] = entry.dateIso.split('-').map((n) => parseInt(n, 10));

    if (inStr) {
      const [hh, mm] = inStr.split(':').map((n) => parseInt(n, 10));
      entry.clockIn = new Date(y, m - 1, d, hh, mm, 0).getTime();
    }
    if (outStr) {
      const [hh, mm] = outStr.split(':').map((n) => parseInt(n, 10));
      let outTs = new Date(y, m - 1, d, hh, mm, 0).getTime();
      if (outTs < entry.clockIn) outTs += 86400000; // Virada de meia-noite
      entry.clockOut = outTs;
    } else {
      entry.clockOut = null;
    }
    entry.notes = notes;
    entry.method = 'Ajuste Admin';

    window.logAudit('update', 'Equipe & Ponto', `Ajustou ponto de ${entry.userName} (${entry.dateIso.split('-').reverse().join('/')}): ${inStr || '—'} → ${outStr || 'em aberto'}${notes ? ` (${notes})` : ''}`);
    persistApp();
    window.closeEditTimeEntryModal();
    renderEquipeView();
    if (window.toast) window.toast('Registro de ponto ajustado e salvo na auditoria!');
  };

  // =========================================================================
  // CRUD DE COLABORADORES + CADASTRO DE CRACHÁ (SENSOR RFID/NFC)
  // =========================================================================
  window.openTeamMemberModal = function (memberId) {
    if (!window.requireAdmin('gerenciar colaboradores')) return;
    const st = ensureTeamState();
    editingMemberId = memberId || null;

    const titleEl = document.getElementById('teamMemberModalTitle');
    const nameEl = document.getElementById('tmName');
    const emailEl = document.getElementById('tmEmail');
    const waEl = document.getElementById('tmWhatsapp');
    const roleEl = document.getElementById('tmRole');
    const adminEl = document.getElementById('tmIsAdmin');
    const pinEl = document.getElementById('tmPin');
    const cardEl = document.getElementById('tmCardUid');
    const activeEl = document.getElementById('tmActive');
    const nfcBtn = document.getElementById('btnTmNfcScan');
    if (nfcBtn) nfcBtn.classList.toggle('hidden', !('NDEFReader' in window));

    if (editingMemberId) {
      const u = st.team.find((x) => x.id === editingMemberId);
      if (!u) return;
      if (titleEl) titleEl.textContent = '✏️ Editar Colaborador';
      if (nameEl) nameEl.value = u.name || '';
      if (emailEl) emailEl.value = u.email || '';
      if (waEl) waEl.value = u.whatsapp || '';
      if (roleEl) roleEl.value = u.role || '';
      if (adminEl) adminEl.value = u.isAdmin ? 'admin' : 'operador';
      if (pinEl) pinEl.value = u.pin || '';
      if (cardEl) cardEl.value = u.cardUid || '';
      if (activeEl) activeEl.checked = u.active !== false;
    } else {
      if (titleEl) titleEl.textContent = '👤 Novo Colaborador';
      if (nameEl) nameEl.value = '';
      if (emailEl) emailEl.value = '';
      if (waEl) waEl.value = '';
      if (roleEl) roleEl.value = 'Operador de Impressão 3D';
      if (adminEl) adminEl.value = 'operador';
      if (pinEl) pinEl.value = '';
      if (cardEl) cardEl.value = '';
      if (activeEl) activeEl.checked = true;
    }

    const modal = document.getElementById('teamMemberModal');
    if (modal) modal.classList.remove('hidden');
    if (nameEl) setTimeout(() => nameEl.focus(), 50);
  };

  window.closeTeamMemberModal = function () {
    editingMemberId = null;
    const modal = document.getElementById('teamMemberModal');
    if (modal) modal.classList.add('hidden');
  };

  window.focusCardSensorInput = function () {
    const el = document.getElementById('tmCardUid');
    if (!el) return;
    el.value = '';
    el.focus();
    if (window.toast) window.toast('📡 Aproxime o crachá no leitor USB agora! O código será preenchido automaticamente.');
  };

  window.confirmSaveTeamMember = function () {
    if (!window.requireAdmin('gerenciar colaboradores')) return;
    const st = ensureTeamState();

    const name = (document.getElementById('tmName')?.value || '').trim();
    const email = (document.getElementById('tmEmail')?.value || '').trim().toLowerCase();
    const whatsapp = (document.getElementById('tmWhatsapp')?.value || '').trim();
    const role = (document.getElementById('tmRole')?.value || '').trim() || 'Operador';
    const isAdmin = (document.getElementById('tmIsAdmin')?.value || 'operador') === 'admin';
    const pin = normalizeCode(document.getElementById('tmPin')?.value || '');
    const cardUid = normalizeCode(document.getElementById('tmCardUid')?.value || '');
    const active = Boolean(document.getElementById('tmActive')?.checked);

    if (!name) {
      if (window.toast) window.toast('Informe o nome do colaborador.');
      return;
    }
    if (!pin || pin.length < 4) {
      if (window.toast) window.toast('Informe um PIN de pelo menos 4 dígitos.');
      return;
    }
    if (cardUid) {
      const dup = st.team.find((u) => u.id !== editingMemberId && u.cardUid && normalizeCode(u.cardUid).toLowerCase() === cardUid.toLowerCase());
      if (dup) {
        if (window.toast) window.toast(`Este crachá já está vinculado a "${dup.name}".`);
        return;
      }
    }

    let prevEmail = '';
    if (editingMemberId) {
      const existing = st.team.find((u) => u.id === editingMemberId);
      if (!existing) return;
      const otherAdmins = st.team.filter((u) => u.id !== editingMemberId && u.isAdmin && u.active !== false);
      if (existing.isAdmin && (!isAdmin || !active) && otherAdmins.length === 0) {
        if (window.toast) window.toast('É obrigatório manter pelo menos 1 Administrador ativo.');
        return;
      }
      prevEmail = (existing.email || '').trim().toLowerCase();
      existing.name = name;
      existing.email = email;
      existing.whatsapp = whatsapp;
      existing.role = role;
      existing.isAdmin = isAdmin;
      existing.pin = pin;
      existing.cardUid = cardUid;
      existing.active = active;
      window.logAudit('update', 'Equipe & Ponto', `Atualizou colaborador "${name}" (${isAdmin ? 'Admin' : 'Operador'}${email ? `, ${email}` : ''}${cardUid ? ', crachá vinculado' : ''})`);
      if (window.toast) window.toast(`Colaborador "${name}" atualizado!`);
    } else {
      st.team.push({
        id: 'usr_' + Date.now(),
        name,
        email,
        whatsapp,
        role,
        isAdmin,
        pin,
        cardUid,
        active,
        createdAt: Date.now()
      });
      window.logAudit('create', 'Equipe & Ponto', `Cadastrou colaborador "${name}" (${isAdmin ? 'Admin' : 'Operador'}${email ? `, ${email}` : ''}${cardUid ? ', crachá vinculado' : ''})`);
      if (window.toast) window.toast(`Colaborador "${name}" cadastrado!`);
    }

    // Sincroniza acesso compartilhado na nuvem (team_access/{email}) para entrar direto pelo Google
    if (prevEmail && prevEmail !== email && window._revokeTeamAccessInCloud) {
      window._revokeTeamAccessInCloud(prevEmail);
    }
    if (email && active && window._syncTeamAccessToCloud) {
      window._syncTeamAccessToCloud(email, { name, role, isAdmin });
    } else if (email && !active && window._revokeTeamAccessInCloud) {
      window._revokeTeamAccessInCloud(email);
    }

    persistApp();
    updateTopbarOperatorBadge();
    window.closeTeamMemberModal();
    renderEquipeView();
  };

  window.deleteTeamMember = function (memberId) {
    if (!window.requireAdmin('remover colaboradores')) return;
    const st = ensureTeamState();
    const target = st.team.find((u) => u.id === memberId);
    if (!target) return;
    const otherAdmins = st.team.filter((u) => u.id !== memberId && u.isAdmin && u.active !== false);
    if (target.isAdmin && otherAdmins.length === 0) {
      if (window.toast) window.toast('Não é possível remover o único Administrador ativo.');
      return;
    }
    if (target.email && window._revokeTeamAccessInCloud) {
      window._revokeTeamAccessInCloud(target.email);
    }
    st.team = st.team.filter((u) => u.id !== memberId);
    window.logAudit('delete', 'Equipe & Ponto', `Removeu colaborador "${target.name}" (${target.role})`);
    persistApp();
    if (getActiveOperator() === null) window.openOperatorGate(true);
    renderEquipeView();
    if (window.toast) window.toast(`Colaborador "${target.name}" removido.`);
  };

  // =========================================================================
  // EXPORTAÇÃO CSV (FOLHA DE PONTO & AUDITORIA)
  // =========================================================================
  function downloadCsv(filename, header, rows) {
    const csv = [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.exportTimeEntriesCsv = function () {
    const st = ensureTeamState();
    if (!st || st.timeEntries.length === 0) {
      if (window.toast) window.toast('Nenhum registro de ponto para exportar.');
      return;
    }
    const header = ['Data', 'Colaborador', 'Entrada', 'Saida', 'Pausas', 'Tempo Trabalhado', 'Metodo', 'Observacoes'];
    const rows = st.timeEntries.map((e) => [
      e.dateIso.split('-').reverse().join('/'),
      `"${String(e.userName || '').replace(/"/g, '""')}"`,
      formatTimeShort(e.clockIn),
      e.clockOut ? formatTimeShort(e.clockOut) : 'Em aberto',
      Array.isArray(e.breaks) ? e.breaks.length : 0,
      formatDurationMs(computeEntryWorkedMs(e), false),
      e.method || 'PIN',
      `"${String(e.notes || '').replace(/"/g, '""')}"`
    ]);
    downloadCsv(`3demix_ponto_${formatLocalIso(new Date())}.csv`, header, rows);
    if (window.toast) window.toast('Folha de ponto exportada em CSV!');
  };

  window.exportAuditLogsCsv = function () {
    const st = ensureTeamState();
    if (!st || st.auditLogs.length === 0) {
      if (window.toast) window.toast('Nenhum log de auditoria para exportar.');
      return;
    }
    const header = ['Data/Hora', 'Usuario', 'Cargo', 'Acao', 'Modulo', 'Detalhes'];
    const rows = st.auditLogs.map((l) => [
      l.dateTime,
      `"${String(l.userName || '').replace(/"/g, '""')}"`,
      `"${String(l.userRole || '').replace(/"/g, '""')}"`,
      l.action,
      l.module,
      `"${String(l.details || '').replace(/"/g, '""')}"`
    ]);
    downloadCsv(`3demix_auditoria_${formatLocalIso(new Date())}.csv`, header, rows);
    if (window.toast) window.toast('Histórico de auditoria exportado em CSV!');
  };

  // =========================================================================
  // RENDERIZAÇÃO DA ABA EQUIPE & PONTO
  // =========================================================================
  window.switchEquipeSubtab = function (sub) {
    activeEquipeSubtab = sub || 'ponto';
    ['ponto', 'gerencia', 'auditoria', 'equipe'].forEach((k) => {
      const panel = document.getElementById(`eqSub-${k}`);
      const btn = document.getElementById(`eqSubBtn-${k}`);
      const active = k === activeEquipeSubtab;
      if (panel) panel.classList.toggle('hidden', !active);
      if (btn) {
        btn.className = active
          ? 'px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] transition cursor-pointer whitespace-nowrap'
          : 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition cursor-pointer whitespace-nowrap';
      }
    });
    renderEquipeView();
  };

  function updateLiveWorkClocks() {
    const st = ensureTeamState();
    if (!st) return;
    const now = Date.now();
    document.querySelectorAll('[data-live-entry-id]').forEach((el) => {
      const id = el.getAttribute('data-live-entry-id');
      const entry = st.timeEntries.find((e) => e.id === id);
      if (entry) {
        el.textContent = formatDurationMs(computeEntryWorkedMs(entry, now), true);
      }
    });
  }

  function renderPontoView() {
    const st = ensureTeamState();
    if (!st) return;
    const op = getActiveOperator();
    const now = Date.now();
    const todayIso = formatLocalIso(new Date(now));
    const weekAgoMs = now - 7 * 86400000;
    const monthPrefix = todayIso.slice(0, 7);

    // 1. Cartão do Operador Logado
    const myCard = document.getElementById('myClockCard');
    if (myCard) {
      if (!op) {
        myCard.innerHTML = `<div class="text-xs text-[var(--muted-foreground)]">Nenhum operador identificado. <button onclick="openOperatorGate(false)" class="text-[var(--primary)] font-bold underline cursor-pointer">Identificar agora</button></div>`;
      } else {
        const open = findOpenEntry(op.id);
        const openBreak = findOpenBreak(open);
        const statusBadge = !open
          ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--secondary)] text-[var(--muted-foreground)]">⚪ Fora do expediente</span>`
          : openBreak
            ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300">☕ Em pausa desde ${formatTimeShort(openBreak.start)}</span>`
            : `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">🟢 Trabalhando desde ${formatTimeShort(open.clockIn)}</span>`;

        myCard.innerHTML = `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-extrabold">${op.isAdmin ? '👑' : '👤'} ${esc(op.name)}</span>
                ${statusBadge}
              </div>
              <div class="text-xs text-[var(--muted-foreground)]">
                ${open
                  ? `Tempo trabalhado neste turno: <strong class="text-[var(--foreground)] tabular-nums text-sm" data-live-entry-id="${esc(open.id)}">${formatDurationMs(computeEntryWorkedMs(open, now), true)}</strong>`
                  : 'Clique em Bater Entrada ou encoste seu crachá no sensor ao lado.'}
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              ${!open
                ? `<button type="button" onclick="clockActionCurrentUser('in')" class="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 text-white hover:opacity-90 transition cursor-pointer">🟢 Bater Entrada</button>`
                : `
                  <button type="button" onclick="clockActionCurrentUser('break')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-white hover:opacity-90 transition cursor-pointer">${openBreak ? '▶️ Voltar da Pausa' : '☕ Iniciar Pausa'}</button>
                  <button type="button" onclick="clockActionCurrentUser('out')" class="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-red-600 text-white hover:opacity-90 transition cursor-pointer">🔴 Bater Saída</button>
                `
              }
            </div>
          </div>
        `;
      }
    }

    // 2. Quem está trabalhando agora + Resumo de Horas por Pessoa
    const summaryGrid = document.getElementById('teamHoursSummaryGrid');
    if (summaryGrid) {
      summaryGrid.innerHTML = st.team.filter((u) => u.active !== false).map((u) => {
        const entries = st.timeEntries.filter((e) => e.userId === u.id);
        const open = entries.find((e) => !e.clockOut);
        const openBreak = findOpenBreak(open);
        let todayMs = 0, weekMs = 0, monthMs = 0;
        for (const e of entries) {
          const ms = computeEntryWorkedMs(e, now);
          if (e.dateIso === todayIso) todayMs += ms;
          if ((e.clockIn || 0) >= weekAgoMs) weekMs += ms;
          if (String(e.dateIso || '').startsWith(monthPrefix)) monthMs += ms;
        }
        return `
          <div class="p-3.5 rounded-xl bg-[var(--background)] border ${open ? 'border-emerald-500/60' : 'border-[var(--border)]'} space-y-2 text-xs">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold truncate">${u.isAdmin ? '👑' : '👤'} ${esc(u.name)}</div>
                <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(u.role)}</div>
              </div>
              ${open
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${openBreak ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'} shrink-0">${openBreak ? '☕ Pausa' : '● Online'}</span>`
                : `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--secondary)] text-[var(--muted-foreground)] shrink-0">Offline</span>`
              }
            </div>
            ${open ? `<div class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">Turno atual: <span data-live-entry-id="${esc(open.id)}">${formatDurationMs(computeEntryWorkedMs(open, now), true)}</span></div>` : ''}
            <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-[var(--border)] text-center tabular-nums">
              <div class="p-1.5 rounded-lg bg-[var(--card)]">
                <div class="text-[10px] text-[var(--muted-foreground)]">Hoje</div>
                <div class="font-extrabold">${formatDurationMs(todayMs, false)}</div>
              </div>
              <div class="p-1.5 rounded-lg bg-[var(--card)]">
                <div class="text-[10px] text-[var(--muted-foreground)]">7 dias</div>
                <div class="font-extrabold">${formatDurationMs(weekMs, false)}</div>
              </div>
              <div class="p-1.5 rounded-lg bg-[var(--card)]">
                <div class="text-[10px] text-[var(--muted-foreground)]">Mês</div>
                <div class="font-extrabold text-[var(--primary)]">${formatDurationMs(monthMs, false)}</div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // 3. Filtro + Tabela de Batidas
    const userFilter = document.getElementById('pontoUserFilter');
    if (userFilter) {
      const prev = userFilter.value || 'ALL';
      userFilter.innerHTML = `<option value="ALL">Todos os colaboradores</option>` +
        st.team.map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('');
      userFilter.value = prev;
    }
    const periodFilter = document.getElementById('pontoPeriodFilter')?.value || '30d';
    const selUser = userFilter ? userFilter.value : 'ALL';

    const filtered = st.timeEntries.filter((e) => {
      if (selUser !== 'ALL' && e.userId !== selUser) return false;
      if (periodFilter === 'today') return e.dateIso === todayIso;
      if (periodFilter === '7d') return (e.clockIn || 0) >= weekAgoMs;
      if (periodFilter === 'month') return String(e.dateIso || '').startsWith(monthPrefix);
      if (periodFilter === '30d') return (e.clockIn || 0) >= (now - 30 * 86400000);
      return true;
    });

    const tbody = document.getElementById('pontoHistoryBody');
    if (tbody) {
      const isAdmin = Boolean(op && op.isAdmin);
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-[var(--muted-foreground)]">Nenhum registro de ponto neste período.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.slice(0, 100).map((e) => {
          const workedMs = computeEntryWorkedMs(e, now);
          const workedStr = formatDurationMs(workedMs, false);
          const isLong = workedMs > 16 * 3600000;
          return `
            <tr class="${isLong ? 'bg-amber-500/5' : ''}">
              <td class="py-2.5 pr-2 text-[var(--muted-foreground)] whitespace-nowrap">${esc(e.dateIso.split('-').reverse().join('/'))}</td>
              <td class="py-2.5 px-2 font-bold">${esc(e.userName)}</td>
              <td class="py-2.5 px-2 text-emerald-600 dark:text-emerald-400 font-semibold">${formatTimeShort(e.clockIn)}</td>
              <td class="py-2.5 px-2 ${e.clockOut ? 'font-semibold' : 'text-amber-600 font-bold'}">${e.clockOut ? formatTimeShort(e.clockOut) : 'Em aberto'}</td>
              <td class="py-2.5 px-2 font-extrabold tabular-nums ${isLong ? 'text-red-600 dark:text-red-400' : ''}">
                ${workedStr}
                ${isLong ? '<span class="ml-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-500/15 text-red-600 dark:text-red-300">⚠️ &gt;16h</span>' : ''}
              </td>
              <td class="py-2.5 px-2 text-[var(--muted-foreground)]">${esc(e.method || 'PIN')}${e.notes ? ` • ${esc(e.notes)}` : ''}</td>
              <td class="py-2.5 pl-2 text-right whitespace-nowrap">
                ${isAdmin ? `<button type="button" onclick="openEditTimeEntryModal('${esc(e.id)}')" class="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer">✏️ Ajustar</button>` : '<span class="text-[var(--muted-foreground)]">—</span>'}
              </td>
            </tr>
          `;
        }).join('');
      }
    }

    const kioskNfcBtn = document.getElementById('btnKioskNfc');
    if (kioskNfcBtn) kioskNfcBtn.classList.toggle('hidden', !('NDEFReader' in window));
  }

  function renderAuditLogsView() {
    const st = ensureTeamState();
    if (!st) return;

    const userFilter = document.getElementById('auditUserFilter');
    if (userFilter) {
      const prev = userFilter.value || 'ALL';
      const names = Array.from(new Set([...st.team.map((u) => u.name), ...st.auditLogs.map((l) => l.userName)])).filter(Boolean);
      userFilter.innerHTML = `<option value="ALL">Todas as pessoas</option>` +
        names.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
      userFilter.value = prev;
    }

    const selUser = userFilter ? userFilter.value : 'ALL';
    const selAction = document.getElementById('auditActionFilter')?.value || 'ALL';
    const selMod = document.getElementById('auditModuleFilter')?.value || 'ALL';
    const q = (document.getElementById('auditSearch')?.value || '').trim().toLowerCase();

    const filtered = st.auditLogs.filter((l) => {
      if (selUser !== 'ALL' && l.userName !== selUser) return false;
      if (selAction !== 'ALL' && l.action !== selAction) return false;
      if (selMod !== 'ALL' && l.module !== selMod) return false;
      if (q && !(`${l.userName} ${l.module} ${l.details}`).toLowerCase().includes(q)) return false;
      return true;
    });

    const countEl = document.getElementById('auditCountBadge');
    if (countEl) countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro' : 'registros'}`;

    const actionBadges = {
      create: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">➕ Incluiu</span>',
      update: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300">✏️ Alterou</span>',
      delete: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/15 text-red-600 dark:text-red-400">🗑️ Excluiu</span>',
      move: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">🔄 Moveu</span>',
      sale: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/20 text-emerald-700 dark:text-emerald-300">💰 Venda</span>',
      clock: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">⏱️ Ponto</span>',
      login: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--secondary)] text-[var(--primary)]">🔑 Acesso</span>'
    };

    const tbody = document.getElementById('auditLogsBody');
    if (tbody) {
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-[var(--muted-foreground)]">Nenhuma alteração registrada com esses filtros.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.slice(0, 150).map((l) => `
          <tr>
            <td class="py-2.5 pr-2 text-[var(--muted-foreground)] whitespace-nowrap tabular-nums">${esc(l.dateTime)}</td>
            <td class="py-2.5 px-2 font-bold whitespace-nowrap">${esc(l.userName)}</td>
            <td class="py-2.5 px-2 whitespace-nowrap">${actionBadges[l.action] || esc(l.action)}</td>
            <td class="py-2.5 px-2 font-semibold whitespace-nowrap">${esc(l.module)}</td>
            <td class="py-2.5 pl-2 text-[var(--foreground)]">${esc(l.details)}</td>
          </tr>
        `).join('');
      }
    }
  }

  function renderTeamListView() {
    const st = ensureTeamState();
    if (!st) return;
    const op = getActiveOperator();
    const isAdmin = Boolean(op && op.isAdmin);
    const grid = document.getElementById('teamMembersGrid');
    const addBtn = document.getElementById('btnAddTeamMember');
    if (addBtn) addBtn.classList.toggle('hidden', !isAdmin);

    if (!grid) return;
    grid.innerHTML = st.team.map((u) => `
      <div class="p-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] space-y-2.5 text-xs ${u.active === false ? 'opacity-60' : ''}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="font-extrabold text-sm truncate">${u.isAdmin ? '👑' : '👤'} ${esc(u.name)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${esc(u.role)} • ${u.isAdmin ? 'Administrador' : 'Operador'}</div>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${u.active === false ? 'bg-red-500/15 text-red-600' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'} shrink-0">${u.active === false ? 'Inativo' : 'Ativo'}</span>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-[11px]">
          ${u.email ? `<span class="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold truncate max-w-full">📧 ${esc(u.email)}</span>` : '<span class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]">📧 Sem e-mail Google</span>'}
          ${u.whatsapp ? `<span class="px-2 py-1 rounded-lg bg-green-500/15 text-green-700 dark:text-green-300 font-semibold">📱 ${esc(u.whatsapp)}</span>` : ''}
          <span class="px-2 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)]">🔑 PIN: <strong>••••</strong></span>
          <span class="px-2 py-1 rounded-lg ${u.cardUid ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]'}">
            ${u.cardUid ? `📡 Crachá: ${esc(u.cardUid.slice(0, 4))}•••${esc(u.cardUid.slice(-3))}` : '📡 Sem crachá'}
          </span>
        </div>
        ${isAdmin ? `
          <div class="flex items-center gap-2 pt-1">
            <button type="button" onclick="openTeamMemberModal('${esc(u.id)}')" class="flex-1 py-1.5 rounded-lg text-xs font-bold bg-[var(--secondary)] text-[var(--primary)] hover:opacity-90 cursor-pointer">✏️ Editar / Acesso</button>
            <button type="button" onclick="deleteTeamMember('${esc(u.id)}')" class="px-2.5 py-1.5 rounded-lg text-xs font-bold text-[var(--error)] hover:bg-red-500/10 cursor-pointer" title="Remover">🗑️</button>
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  function renderEquipeView() {
    ensureTeamState();
    updateTopbarOperatorBadge();
    renderPontoView();
    renderAuditLogsView();
    renderTeamListView();
    if (window.renderManagerDashboard) window.renderManagerDashboard();
  }

  window.renderEquipeView = renderEquipeView;

  window.bindOperatorByMemberId = function (teamMemberId) {
    const st = ensureTeamState();
    if (!st || !teamMemberId) return false;
    const found = st.team.find((u) => u.id === teamMemberId && u.active !== false);
    if (!found) return false;
    const cleanEmail = String(window._currentUserEmail || '').trim().toLowerCase();
    if (cleanEmail && !found.email) {
      found.email = cleanEmail;
      if (window._saveAppState) window._saveAppState();
    }
    setActiveOperator(found);
    const modal = document.getElementById('operatorGateModal');
    if (modal) modal.classList.add('hidden');
    renderEquipeView();
    return true;
  };

  window.createAndBindTeamMemberForGoogleUser = function (name, email, isAdmin) {
    const st = ensureTeamState();
    if (!st) return null;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || 'Colaborador').trim() || 'Colaborador';
    const newId = 'tm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const randomPin = String(Math.floor(1000 + Math.random() * 9000));
    const member = {
      id: newId,
      name: cleanName,
      email: cleanEmail,
      role: isAdmin ? 'Co-Dono / Admin' : 'Colaborador',
      pin: randomPin,
      badgeUid: '',
      isAdmin: Boolean(isAdmin),
      active: true,
      createdAt: new Date().toISOString()
    };
    st.team.push(member);
    setActiveOperator(member);
    if (window._saveAppState) window._saveAppState();
    const modal = document.getElementById('operatorGateModal');
    if (modal) modal.classList.add('hidden');
    window.logAudit('create', 'Equipe & Ponto', `Perfil criado automaticamente via Google (${cleanName})`, member);
    renderEquipeView();
    return newId;
  };

  // Identificação automática pelo perfil vinculado ou e-mail Google (elimina duplo login no celular/PC pessoal!)
  window.autoIdentifyOperatorByEmail = function (googleEmail, isOwner, linkedTeamMemberId) {
    const st = ensureTeamState();
    if (!st || !googleEmail) return false;
    const cleanEmail = String(googleEmail).trim().toLowerCase();
    if (!cleanEmail) return false;

    // 1. Se já vinculou o perfil na equipe ("Quem é você?"), usa diretamente
    let found = linkedTeamMemberId
      ? st.team.find((u) => u.id === linkedTeamMemberId && u.active !== false)
      : null;

    // 2. Procura colaborador ativo com esse e-mail cadastrado
    if (!found) {
      found = st.team.find((u) => u.active !== false && u.email && String(u.email).trim().toLowerCase() === cleanEmail);
    }

    // 3. Se for o dono original da loja e o admin padrão ainda não tem e-mail, vincula automaticamente
    if (!found && isOwner) {
      const primaryAdmin = st.team.find((u) => u.isAdmin && u.active !== false);
      if (primaryAdmin) {
        if (!primaryAdmin.email) primaryAdmin.email = cleanEmail;
        found = primaryAdmin;
      }
    }

    if (found) {
      const prev = getActiveOperator();
      setActiveOperator(found);
      const modal = document.getElementById('operatorGateModal');
      if (modal) modal.classList.add('hidden');
      if (!prev || prev.id !== found.id) {
        window.logAudit('login', 'Equipe & Ponto', `Acesso automático via Google (${cleanEmail})`, found);
      }
      renderEquipeView();
      return true;
    }
    return false;
  };

  window.initTeamAudit = function () {
    ensureTeamState();
    updateTopbarOperatorBadge();
    renderEquipeView();
    if (!liveWorkTimer) {
      liveWorkTimer = setInterval(updateLiveWorkClocks, 1000);
    }
    // Só abre o modal de PIN se estiver no modo offline (sem Google) e sem operador identificado;
    // quando logado no Google, autoIdentifyOperatorByEmail identifica automaticamente sem pedir PIN duplicado!
    if (!getActiveOperator() && !window._isSignedIn) {
      // Aguarda um instante para o Firebase Auth resolver antes de pedir PIN
      setTimeout(() => {
        if (!getActiveOperator() && !window._isSignedIn) {
          const authGate = document.getElementById('authGate');
          if (authGate && authGate.classList.contains('hidden')) {
            window.openOperatorGate(false);
          }
        }
      }, 900);
    }
  };
})();
