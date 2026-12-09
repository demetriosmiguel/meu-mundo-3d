// ============================================================================
// 3DEMIX — Acesso da Equipe por Código de Convite, Co-Dono & Vínculo de Perfil
// ============================================================================
(function () {
  let wsState = {
    storeUid: null,
    storeName: '3DEMIX',
    role: 'owner', // 'owner' | 'co_owner' | 'member'
    inviteCode: '',
    members: [],
    currentUid: null,
    currentEmail: '',
    currentDisplayName: '',
    linkedTeamMemberId: null,
    isOnboarding: false
  };

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isAdminRole(role) {
    return role === 'owner' || role === 'co_owner';
  }

  function roleBadgeHtml(role) {
    if (role === 'owner') {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">👑 Dono</span>';
    }
    if (role === 'co_owner') {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">👑 Co-Dono</span>';
    }
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">👤 Colaborador</span>';
  }

  window._updateWorkspaceUI = function (partial) {
    wsState = { ...wsState, ...partial };
    updateWorkspaceHeaderBadge();
    renderWorkspaceAccessCard();
  };

  window._getWorkspaceState = function () {
    return wsState;
  };

  function updateWorkspaceHeaderBadge() {
    const badge = document.getElementById('workspaceRoleBadge');
    const lbl = document.getElementById('workspaceRoleLabel');
    if (!badge || !lbl) return;

    if (!window._isSignedIn || !wsState.storeUid) {
      badge.classList.add('hidden');
      return;
    }

    badge.classList.remove('hidden');
    const store = wsState.storeName || '3DEMIX';
    if (wsState.role === 'owner') {
      lbl.textContent = `🏠 ${store} • Dono`;
    } else if (wsState.role === 'co_owner') {
      lbl.textContent = `👑 ${store} • Co-Dono`;
    } else {
      lbl.textContent = `🤝 Equipe ${store}`;
    }
  }

  function renderWorkspaceAccessCard() {
    const container = document.getElementById('workspaceAccessCard');
    if (!container) return;

    if (!window._isSignedIn) {
      container.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-extrabold">🔐 Acesso da Equipe por Código</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Entre com sua conta Google para ver o código da sua loja ou entrar na equipe da 3DEMIX.</p>
          </div>
          <button type="button" onclick="handleAuthButton()" class="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer whitespace-nowrap">Entrar com Google</button>
        </div>`;
      return;
    }

    const canManage = isAdminRole(wsState.role);
    const code = wsState.inviteCode || 'Gerando...';
    const members = Array.isArray(wsState.members) ? wsState.members : [];

    // Sort: owner first, co_owner second, then members alphabetically
    const roleOrder = { owner: 0, co_owner: 1, member: 2 };
    const sortedMembers = [...members].sort((a, b) => {
      const ra = roleOrder[a.role] ?? 3;
      const rb = roleOrder[b.role] ?? 3;
      if (ra !== rb) return ra - rb;
      return String(a.displayName || a.email || '').localeCompare(String(b.displayName || b.email || ''), 'pt-BR');
    });

    const inviteSection = canManage ? `
      <div class="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Código de Convite da Loja (${escHtml(wsState.storeName || '3DEMIX')})</div>
          <div class="flex items-center gap-2.5 flex-wrap">
            <span id="wsInviteCodeDisplay" class="font-mono text-lg sm:text-xl font-black tracking-widest text-[var(--primary)] bg-[var(--secondary)] px-3 py-1 rounded-xl border border-[var(--border)] select-all">${escHtml(code)}</span>
            <span class="text-[11px] text-[var(--muted-foreground)]">Envie este código ou o link para quem for trabalhar na sua loja.</span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onclick="copyTeamInviteCode()" class="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">📋 Copiar Código</button>
          <button type="button" onclick="shareTeamInviteWhatsApp()" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:opacity-90 cursor-pointer">💬 Convidar no WhatsApp</button>
          <button type="button" onclick="rotateTeamInviteCode()" title="Invalida o código anterior e cria um novo" class="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--background)] text-[var(--muted-foreground)] border border-[var(--border)] hover:text-[var(--foreground)] cursor-pointer">🔄 Novo Código</button>
        </div>
      </div>` : `
      <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">🤝 Você está conectado à loja ${escHtml(wsState.storeName || '3DEMIX')}</div>
          <p class="text-[11px] text-[var(--muted-foreground)]">Todas as tarefas, pedidos, estoque, vitrine e crachás estão sincronizados em tempo real com a equipe.</p>
        </div>
        <button type="button" onclick="leaveCurrentWorkspace()" class="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--background)] text-[var(--error)] border border-[var(--border)] hover:border-[var(--error)] cursor-pointer shrink-0">Sair desta equipe</button>
      </div>`;

    const membersHtml = sortedMembers.length ? sortedMembers.map((m) => {
      const isPrimaryOwner = m.uid === wsState.storeUid || m.role === 'owner';
      const isMe = m.uid === wsState.currentUid;
      const nameLabel = m.displayName || (m.email ? m.email.split('@')[0] : 'Membro');
      let actions = '';
      if (canManage && !isPrimaryOwner) {
        const promoBtn = m.role === 'co_owner'
          ? `<button type="button" onclick="demoteWorkspaceMember('${escHtml(m.uid)}','${escHtml(nameLabel)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">⬇️ Tirar Dono</button>`
          : `<button type="button" onclick="promoteWorkspaceMember('${escHtml(m.uid)}','${escHtml(nameLabel)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:opacity-90 cursor-pointer">👑 Promover a Dono</button>`;
        const removeBtn = !isMe
          ? `<button type="button" onclick="removeWorkspaceMember('${escHtml(m.uid)}','${escHtml(nameLabel)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-500/10 text-[var(--error)] hover:bg-red-500/20 cursor-pointer">Remover</button>`
          : '';
        actions = `<div class="flex flex-wrap items-center gap-1.5">${promoBtn}${removeBtn}</div>`;
      }
      return `
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs font-extrabold truncate">${escHtml(nameLabel)}${isMe ? ' (você)' : ''}</span>
              ${roleBadgeHtml(isPrimaryOwner ? 'owner' : m.role)}
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(m.email || '')}</div>
          </div>
          ${actions}
        </div>`;
    }).join('') : '<div class="text-xs text-[var(--muted-foreground)]">Apenas sua conta conectada até o momento.</div>';

    container.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-extrabold">🔑 Acesso Google da Equipe &amp; Cargos</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Gerencie quem tem acesso à sua loja e promova colaboradores de confiança para Co-Dono.</p>
        </div>
        <button type="button" onclick="openWorkspaceJoinModal(false)" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--secondary)] text-[var(--primary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer whitespace-nowrap">🤝 Entrar em outra Equipe (Código)</button>
      </div>
      ${inviteSection}
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Contas Google Conectadas (${sortedMembers.length})</div>
        <div class="space-y-2">${membersHtml}</div>
      </div>
    `;
  }

  // ---- Modais ----
  window.openWorkspaceJoinModal = function (isOnboarding = false, prefillCode = '') {
    wsState.isOnboarding = Boolean(isOnboarding);
    const modal = document.getElementById('workspaceJoinModal');
    const input = document.getElementById('wsJoinCodeInput');
    const err = document.getElementById('wsJoinError');
    const ownBox = document.getElementById('wsCreateOwnBox');
    const cancelBtn = document.getElementById('btnWsJoinCancel');
    const title = document.getElementById('wsJoinTitle');
    if (!modal) return;

    if (title) {
      title.textContent = isOnboarding ? 'Bem-vindo à 3DEMIX!' : 'Entrar em uma Equipe';
    }
    if (ownBox) ownBox.classList.toggle('hidden', !isOnboarding);
    if (cancelBtn) cancelBtn.classList.toggle('hidden', isOnboarding);
    if (err) { err.classList.add('hidden'); err.textContent = ''; }
    if (input) {
      input.value = prefillCode || '';
      setTimeout(() => input.focus(), 60);
    }
    modal.classList.remove('hidden');
  };

  window.closeWorkspaceJoinModal = function () {
    if (wsState.isOnboarding) return; // no primeiro acesso precisa escolher entrar ou criar loja
    const modal = document.getElementById('workspaceJoinModal');
    if (modal) modal.classList.add('hidden');
  };

  window.submitJoinTeamByCode = async function (event) {
    if (event) event.preventDefault();
    const input = document.getElementById('wsJoinCodeInput');
    const err = document.getElementById('wsJoinError');
    const btn = document.getElementById('btnWsJoinSubmit');
    const code = String(input?.value || '').trim().toUpperCase();
    if (!code || code.length < 4) {
      if (err) { err.textContent = 'Digite o código da equipe (ex: 3DEMIX-4829).'; err.classList.remove('hidden'); }
      return;
    }
    if (err) err.classList.add('hidden');
    if (btn) { btn.disabled = true; btn.textContent = 'Conectando...'; }

    try {
      const res = await window._wsJoinByCode(code);
      if (!res?.ok) {
        if (err) { err.textContent = res?.error || 'Código não encontrado ou inválido.'; err.classList.remove('hidden'); }
      } else {
        wsState.isOnboarding = false;
        const modal = document.getElementById('workspaceJoinModal');
        if (modal) modal.classList.add('hidden');
        if (window.toast) window.toast(`Conectado à equipe ${res.storeName || '3DEMIX'}!`);
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🤝 Entrar na Equipe'; }
    }
  };

  window.chooseCreateOwnStore = async function () {
    const btn = document.getElementById('btnWsCreateOwn');
    if (btn) { btn.disabled = true; btn.textContent = 'Criando loja...'; }
    try {
      await window._wsCreateOwnStore();
      wsState.isOnboarding = false;
      const modal = document.getElementById('workspaceJoinModal');
      if (modal) modal.classList.add('hidden');
      if (window.toast) window.toast('Sua loja foi criada! Você é o Dono.');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🏭 Criar minha própria loja'; }
    }
  };

  // ---- Ações de Convite & Cargos ----
  window.copyTeamInviteCode = async function () {
    if (!wsState.inviteCode) return;
    try {
      await navigator.clipboard.writeText(wsState.inviteCode);
      if (window.toast) window.toast(`Código ${wsState.inviteCode} copiado!`);
    } catch {
      if (window.toast) window.toast(`Código: ${wsState.inviteCode}`);
    }
  };

  window.shareTeamInviteWhatsApp = function () {
    if (!wsState.inviteCode) return;
    const baseUrl = window.location.origin + window.location.pathname;
    const link = `${baseUrl}?equipe=${encodeURIComponent(wsState.inviteCode)}`;
    const msg = `Olá! Entre na nossa equipe *${wsState.storeName || '3DEMIX'}* no Painel clicando no link abaixo e fazendo login com sua conta Google:\n\n${link}\n\nSe pedir o código da equipe, digite: *${wsState.inviteCode}*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  window.rotateTeamInviteCode = async function () {
    if (!confirm('Gerar um novo código de convite?\n\nQuem já está na equipe continua conectado normalmente, mas o código antigo deixará de aceitar novos convites.')) return;
    if (window._wsRotateInviteCode) {
      const code = await window._wsRotateInviteCode();
      if (code && window.toast) window.toast(`Novo código gerado: ${code}`);
    }
  };

  window.promoteWorkspaceMember = async function (uid, name) {
    if (!confirm(`Promover ${name} para Co-Dono da loja?\n\nCo-Donos têm o mesmo acesso de administração que o Dono (podem convidar, promover e remover colaboradores).`)) return;
    if (window._wsSetMemberRole) {
      const ok = await window._wsSetMemberRole(uid, 'co_owner');
      if (ok && window.toast) window.toast(`${name} agora é Co-Dono da loja!`);
    }
  };

  window.demoteWorkspaceMember = async function (uid, name) {
    if (!confirm(`Remover o cargo de Co-Dono de ${name}?\n\nA pessoa continuará na equipe como Colaborador.`)) return;
    if (window._wsSetMemberRole) {
      const ok = await window._wsSetMemberRole(uid, 'member');
      if (ok && window.toast) window.toast(`${name} voltou para Colaborador.`);
    }
  };

  window.removeWorkspaceMember = async function (uid, name) {
    if (!confirm(`Remover o acesso de ${name} à loja?\n\nEsta conta Google não conseguirá mais ver nem editar os dados da sua loja.`)) return;
    if (window._wsRemoveMember) {
      const ok = await window._wsRemoveMember(uid);
      if (ok && window.toast) window.toast(`Acesso de ${name} removido.`);
    }
  };

  window.leaveCurrentWorkspace = async function () {
    if (!confirm('Deseja sair desta equipe?\n\nVocê poderá entrar novamente depois usando um código de convite.')) return;
    if (window._wsLeaveWorkspace) {
      await window._wsLeaveWorkspace();
    }
  };

  // ---- Modal "Quem é você na equipe?" ----
  window.openWhoAreYouModal = function () {
    const modal = document.getElementById('whoAreYouModal');
    const list = document.getElementById('whoAreYouList');
    if (!modal || !list) return;

    const appState = window._getAppState ? window._getAppState() : null;
    const team = (appState && Array.isArray(appState.team)) ? appState.team.filter((m) => m.active !== false) : [];

    list.innerHTML = team.map((m) => `
      <button type="button" onclick="selectWhoAreYouMember('${escHtml(m.id)}')" class="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] flex items-center justify-between gap-2 text-left transition cursor-pointer">
        <div>
          <div class="text-xs font-extrabold">${escHtml(m.name)}</div>
          <div class="text-[11px] text-[var(--muted-foreground)]">${escHtml(m.role || 'Colaborador')}</div>
        </div>
        <span class="text-xs font-bold text-[var(--primary)]">Sou eu →</span>
      </button>
    `).join('');

    modal.classList.remove('hidden');
  };

  window.selectWhoAreYouMember = async function (teamMemberId) {
    const modal = document.getElementById('whoAreYouModal');
    if (modal) modal.classList.add('hidden');
    if (window._wsLinkTeamMemberId) {
      await window._wsLinkTeamMemberId(teamMemberId);
    }
    if (window.bindOperatorByMemberId) {
      window.bindOperatorByMemberId(teamMemberId);
    }
    if (window.toast) window.toast('Perfil vinculado com sucesso!');
  };

  window.createSelfTeamProfile = async function () {
    const modal = document.getElementById('whoAreYouModal');
    if (modal) modal.classList.add('hidden');
    const name = wsState.currentDisplayName || (wsState.currentEmail ? wsState.currentEmail.split('@')[0] : 'Colaborador');
    if (window.createAndBindTeamMemberForGoogleUser) {
      const newId = window.createAndBindTeamMemberForGoogleUser(name, wsState.currentEmail, isAdminRole(wsState.role));
      if (newId && window._wsLinkTeamMemberId) {
        await window._wsLinkTeamMemberId(newId);
      }
      if (window.toast) window.toast(`Perfil "${name}" criado e conectado!`);
    }
  };

  window.openWorkspaceAccessSection = function () {
    if (window.switchTab) window.switchTab('equipe');
    if (window.switchEquipeSubtab) window.switchEquipeSubtab('equipe');
    renderWorkspaceAccessCard();
  };
})();
