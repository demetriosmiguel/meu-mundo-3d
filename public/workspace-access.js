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
    pendingRequests: [],
    currentUid: null,
    currentEmail: '',
    currentDisplayName: '',
    linkedTeamMemberId: null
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
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">👑 Dono (Admin)</span>';
    }
    if (role === 'co_owner') {
      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">👑 Co-Dono (Admin)</span>';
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
    const pendingCount = Array.isArray(wsState.pendingRequests) ? wsState.pendingRequests.length : 0;
    const pendingTag = (isAdminRole(wsState.role) && pendingCount > 0) ? ` • 🔔 ${pendingCount}` : '';
    if (wsState.role === 'owner') {
      lbl.textContent = `🏠 ${store} • Dono${pendingTag}`;
    } else if (wsState.role === 'co_owner') {
      lbl.textContent = `👑 ${store} • Co-Dono${pendingTag}`;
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
            <h2 class="text-sm font-extrabold">🔐 Acesso Google da Equipe &amp; Aprovações</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Entre com sua conta Google autorizada para gerenciar o acesso da equipe 3DEMIX.</p>
          </div>
          <button type="button" onclick="handleAuthButton()" class="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer whitespace-nowrap">Entrar com Google</button>
        </div>`;
      return;
    }

    const canManage = isAdminRole(wsState.role);
    const members = Array.isArray(wsState.members) ? wsState.members : [];
    const pending = Array.isArray(wsState.pendingRequests) ? wsState.pendingRequests : [];

    // Sort: owner first, co_owner second, then members alphabetically
    const roleOrder = { owner: 0, co_owner: 1, member: 2 };
    const sortedMembers = [...members].sort((a, b) => {
      const ra = roleOrder[a.role] ?? 3;
      const rb = roleOrder[b.role] ?? 3;
      if (ra !== rb) return ra - rb;
      return String(a.displayName || a.email || '').localeCompare(String(b.displayName || b.email || ''), 'pt-BR');
    });

    const securityBanner = canManage ? `
      <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">🔒 Aprovação Obrigatória Ativa</div>
          <p class="text-[11px] text-[var(--muted-foreground)]">Nenhuma conta Google consegue acessar o painel nem criar outra loja sem a sua aprovação manual abaixo. Envie o link do painel para um novo colaborador solicitar acesso.</p>
        </div>
        <button type="button" onclick="copyPanelAccessLink()" class="px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer whitespace-nowrap shrink-0">📋 Copiar Link do Painel</button>
      </div>` : `
      <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">🤝 Acesso autorizado à loja ${escHtml(wsState.storeName || '3DEMIX')}</div>
          <p class="text-[11px] text-[var(--muted-foreground)]">Todas as tarefas, pedidos, estoque, vitrine e crachás estão sincronizados em tempo real com a equipe.</p>
        </div>
        <button type="button" onclick="leaveCurrentWorkspace()" class="px-3 py-2 rounded-xl text-xs font-bold bg-[var(--background)] text-[var(--error)] border border-[var(--border)] hover:border-[var(--error)] cursor-pointer shrink-0">Sair desta equipe</button>
      </div>`;

    const pendingSection = canManage && pending.length > 0 ? `
      <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-extrabold text-amber-800 dark:text-amber-200">🔔 Solicitações de Acesso Pendentes (${pending.length})</div>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">Ação necessária</span>
        </div>
        <div class="space-y-2">
          ${pending.map((req) => {
            const label = req.displayName || (req.email ? req.email.split('@')[0] : 'Usuário');
            return `
              <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="min-w-0">
                  <div class="text-xs font-extrabold truncate">${escHtml(label)}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)] truncate">${escHtml(req.email || req.uid)}</div>
                  ${req.note ? `<div class="text-[11px] text-[var(--foreground)] mt-1 bg-[var(--background)] px-2 py-1 rounded-lg border border-[var(--border)]">💬 ${escHtml(req.note)}</div>` : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button type="button" onclick="approvePendingAccess('${escHtml(req.uid)}','member','${escHtml(label)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 text-white hover:opacity-90 cursor-pointer">✅ Aprovar (Colaborador)</button>
                  <button type="button" onclick="approvePendingAccess('${escHtml(req.uid)}','co_owner','${escHtml(label)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-purple-600 text-white hover:opacity-90 cursor-pointer">👑 Co-Dono</button>
                  <button type="button" onclick="rejectPendingAccess('${escHtml(req.uid)}','${escHtml(label)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-500/15 text-[var(--error)] hover:bg-red-500/25 cursor-pointer">🚫 Recusar</button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>` : '';

    const membersHtml = sortedMembers.length ? sortedMembers.map((m) => {
      const mEmail = String(m.email || '').trim().toLowerCase();
      const isPrimaryOwner = m.uid === wsState.storeUid || m.role === 'owner' || mEmail === 'monicadeandradealves@gmail.com';
      const isMe = m.uid === wsState.currentUid;
      const nameLabel = m.displayName || (m.email ? m.email.split('@')[0] : 'Membro');
      let actions = '';
      if (canManage && !isPrimaryOwner) {
        const promoBtn = m.role === 'co_owner'
          ? `<button type="button" onclick="demoteWorkspaceMember('${escHtml(m.uid)}','${escHtml(nameLabel)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">⬇️ Tirar Co-Dono</button>`
          : `<button type="button" onclick="promoteWorkspaceMember('${escHtml(m.uid)}','${escHtml(nameLabel)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:opacity-90 cursor-pointer">👑 Promover a Co-Dono</button>`;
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
          <p class="text-xs text-[var(--muted-foreground)]">Aprove novas contas, controle quem tem acesso ao painel e defina o nível de permissão de cada pessoa.</p>
        </div>
      </div>
      ${securityBanner}
      ${pendingSection}
      <div class="space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Contas Google com Acesso Aprovado (${sortedMembers.length})</div>
        <div class="space-y-2">${membersHtml}</div>
      </div>
    `;
  }

  // ---- Modal de Aprovação Obrigatória ----
  window.openAccessApprovalModal = function (userInfo, reqStatus = null) {
    const modal = document.getElementById('accessApprovalModal');
    if (!modal) return;
    const nameEl = document.getElementById('approvalUserName');
    const emailEl = document.getElementById('approvalUserEmail');
    const pendingBox = document.getElementById('approvalStatusPending');
    const rejectedBox = document.getElementById('approvalStatusRejected');
    const formEl = document.getElementById('approvalRequestForm');
    const errEl = document.getElementById('approvalError');

    if (nameEl) nameEl.textContent = (userInfo && userInfo.displayName) || 'Usuário Google';
    if (emailEl) emailEl.textContent = (userInfo && userInfo.email) || '';
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }

    const isPending = reqStatus === 'pending';
    const isRejected = reqStatus === 'rejected';
    if (pendingBox) pendingBox.classList.toggle('hidden', !isPending);
    if (rejectedBox) rejectedBox.classList.toggle('hidden', !isRejected);
    if (formEl) formEl.classList.toggle('hidden', isPending);

    modal.classList.remove('hidden');
  };

  window.closeAccessApprovalModal = function () {
    const modal = document.getElementById('accessApprovalModal');
    if (modal) modal.classList.add('hidden');
  };

  window.submitAccessApprovalRequest = async function (event) {
    if (event) event.preventDefault();
    const noteEl = document.getElementById('approvalNoteInput');
    const errEl = document.getElementById('approvalError');
    const btn = document.getElementById('btnApprovalSubmit');
    const note = String(noteEl?.value || '').trim();
    if (errEl) errEl.classList.add('hidden');
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando solicitação...'; }
    try {
      const res = await window._wsSubmitAccessRequest(note);
      if (!res?.ok) {
        if (errEl) {
          errEl.textContent = res?.error || 'Não foi possível enviar a solicitação. Tente novamente.';
          errEl.classList.remove('hidden');
        }
      } else {
        window.openAccessApprovalModal({ displayName: wsState.currentDisplayName, email: wsState.currentEmail }, 'pending');
        if (window.toast) window.toast('Solicitação enviada! Aguarde a aprovação do administrador.');
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '📩 Solicitar Acesso ao Administrador'; }
    }
  };

  window.approvePendingAccess = async function (requesterUid, role, label) {
    const roleLabel = role === 'co_owner' ? 'Co-Dono (Administrador)' : 'Colaborador';
    if (!confirm(`Aprovar acesso de "${label}" ao painel da 3DEMIX como ${roleLabel}?`)) return;
    const ok = await window._wsApproveAccessRequest(requesterUid, role);
    if (ok && window.toast) window.toast(`✅ Acesso de ${label} aprovado como ${roleLabel}!`);
  };

  window.rejectPendingAccess = async function (requesterUid, label) {
    if (!confirm(`Recusar a solicitação de acesso de "${label}"?`)) return;
    const ok = await window._wsRejectAccessRequest(requesterUid);
    if (ok && window.toast) window.toast(`🚫 Solicitação de ${label} recusada.`);
  };

  window.copyPanelAccessLink = async function () {
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      if (window.toast) window.toast(`Link do Painel copiado: ${url}`);
    } catch {
      if (window.toast) window.toast(`Link do Painel: ${url}`);
    }
  };

  // ---- Ações de Convite & Cargos (legado mantido para retrocompatibilidade) ----
  window.copyTeamInviteCode = async function () {
    await window.copyPanelAccessLink();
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
