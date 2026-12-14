/* ==========================================================================
   CoryCore Kimlik Doğrulama, Çift Rol (Amatör / Pro Dalgıç) ve Profil Akışı
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  let activeAuthMode = 'login';
  let uploadedLicenseFileName = '';

  function qs(id) {
    return document.getElementById(id);
  }

  function showFormError(message) {
    const box = qs('auth-error');
    if (!box) return;
    if (!message) {
      box.textContent = '';
      box.classList.add('is-hidden');
      return;
    }
    box.textContent = message;
    box.classList.remove('is-hidden');
  }

  function openAuthModal(mode = 'login') {
    activeAuthMode = mode === 'register' ? 'register' : 'login';
    uploadedLicenseFileName = '';

    const backdrop = qs('auth-modal-backdrop');
    if (!backdrop) return;

    syncAuthModalMode();
    showFormError('');
    backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';

    const focusEl = activeAuthMode === 'login' ? qs('login-identifier') : qs('register-username');
    if (focusEl) setTimeout(() => focusEl.focus(), 60);
  }

  function closeAuthModal() {
    const backdrop = qs('auth-modal-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
    showFormError('');
  }

  function syncAuthModalMode() {
    const isRegister = activeAuthMode === 'register';

    const title = qs('auth-modal-title');
    if (title) title.textContent = isRegister ? 'Kayıt Ol' : 'Giriş Yap';

    const tabLogin = qs('tab-btn-login');
    const tabRegister = qs('tab-btn-register');
    if (tabLogin) tabLogin.classList.toggle('is-active', !isRegister);
    if (tabRegister) tabRegister.classList.toggle('is-active', isRegister);

    const loginForm = qs('form-login');
    const registerForm = qs('form-register');
    if (loginForm) loginForm.classList.toggle('is-hidden', isRegister);
    if (registerForm) registerForm.classList.toggle('is-hidden', !isRegister);

    syncLicenseFieldVisibility();
  }

  function syncLicenseFieldVisibility() {
    const selectedRole = document.querySelector('input[name="register-role"]:checked')?.value;
    const licenseBox = qs('register-license-section');
    if (!licenseBox) return;
    licenseBox.classList.toggle('is-hidden', selectedRole !== CoryCore.State.ROLE_TYPES.PRO);
  }

  function handleRegisterSubmit(event) {
    event.preventDefault();
    showFormError('');

    const username = (qs('register-username')?.value || '').trim();
    const email = (qs('register-email')?.value || '').trim().toLowerCase();
    const password = (qs('register-password')?.value || '').trim();
    const role = document.querySelector('input[name="register-role"]:checked')?.value || CoryCore.State.ROLE_TYPES.AMATEUR;

    if (username.length < 3) {
      showFormError('Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }
    if (!email.includes('@')) {
      showFormError('Geçerli bir e-posta girin.');
      return;
    }
    if (password.length < 4) {
      showFormError('Şifre en az 4 karakter olmalıdır.');
      return;
    }

    const { ROLE_TYPES, LICENSE_STATUS } = CoryCore.State;

    if (role === ROLE_TYPES.PRO && !uploadedLicenseFileName) {
      showFormError('Dalış lisansı belgenizi yükleyin.');
      return;
    }

    const state = CoryCore.State.getState();
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === email || u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      showFormError('Bu kullanıcı zaten kayıtlı.');
      return;
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      username,
      fullName: username,
      email,
      password,
      role,
      licenseStatus: role === ROLE_TYPES.PRO ? LICENSE_STATUS.PENDING : LICENSE_STATUS.NONE,
      licenseFileName: role === ROLE_TYPES.PRO ? uploadedLicenseFileName : '',
      licenseSubmittedAt: role === ROLE_TYPES.PRO ? new Date().toISOString() : null,
      coryCoin: 250,
      stats: {
        cleanedItems: 0,
        totalWeightKg: 0,
        badgesCount: 1
      },
      createdAt: new Date().toISOString()
    };

    CoryCore.State.setState({
      users: [...state.users, newUser],
      session: {
        isAuthenticated: true,
        currentUserId: newUser.id
      },
      activeTab: 'home'
    });

    event.target.reset();
    uploadedLicenseFileName = '';
    const fileLabel = qs('license-file-status');
    if (fileLabel) fileLabel.textContent = '';

    closeAuthModal();
    CoryCore.Router.navigate('home', { silent: true });

    if (role === ROLE_TYPES.PRO) {
      CoryCore.toast('Lisans doğrulaması bekleniyor (Kıyı/Sığ Su aktif).', 'warning');
    } else {
      CoryCore.toast(`Hoş geldin ${username}! (+250 CoryCoin)`, 'success');
    }
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    showFormError('');

    const identifier = (qs('login-identifier')?.value || '').trim().toLowerCase();
    const password = (qs('login-password')?.value || '').trim();
    const state = CoryCore.State.getState();

    const matchedUser = state.users.find(
      (u) =>
        (u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier) &&
        u.password === password
    );

    if (!matchedUser) {
      showFormError('Bilgiler hatalı.');
      return;
    }

    CoryCore.State.setState({
      session: {
        isAuthenticated: true,
        currentUserId: matchedUser.id
      }
    });

    event.target.reset();
    closeAuthModal();
    CoryCore.Router.navigate(state.activeTab || 'home', { silent: true });
    CoryCore.toast(`Hoş geldin, ${matchedUser.username}!`, 'success');
  }

  function quickDemoLogin() {
    const state = CoryCore.State.getState();
    const demoUser = state.users.find((u) => u.id === 'usr_demo_cory') || state.users[0];

    CoryCore.State.setState({
      session: {
        isAuthenticated: true,
        currentUserId: demoUser.id
      },
      activeTab: 'home'
    });

    closeAuthModal();
    CoryCore.Router.navigate('home', { silent: true });
    CoryCore.toast('Demo girişi yapıldı!', 'success');
  }

  function logout() {
    CoryCore.State.setState({
      session: {
        isAuthenticated: false,
        currentUserId: null
      }
    });
    closeProfileModal();
    CoryCore.toast('Çıkış yapıldı.', 'info');
  }

  function openProfileModal() {
    const user = CoryCore.State.getCurrentUser();
    if (!user) return;
    renderProfileModal(user);
    const backdrop = qs('profile-modal-backdrop');
    if (backdrop) backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeProfileModal() {
    const backdrop = qs('profile-modal-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function renderProfileModal(user) {
    const summary = CoryCore.State.getUserAccessSummary(user);
    const { ROLE_TYPES, LICENSE_STATUS } = CoryCore.State;

    const nameEl = qs('profile-username');
    const roleBadgeEl = qs('profile-role-badge');
    const bannerEl = qs('profile-license-banner');
    const toggleRow = qs('demo-approve-row');
    const toggleInput = qs('demo-approve-toggle');
    const switchRoleBtn = qs('btn-switch-demo-role');

    if (nameEl) nameEl.textContent = user.username;
    if (roleBadgeEl) roleBadgeEl.textContent = summary.shortBadge;

    if (bannerEl) {
      bannerEl.className = 'cc-license-banner';
      if (summary.level === 'pending') {
        bannerEl.classList.add('cc-license-banner--pending');
        bannerEl.textContent = summary.message;
      } else if (summary.level === 'verified') {
        bannerEl.classList.add('cc-license-banner--verified');
        bannerEl.textContent = summary.message;
      } else {
        bannerEl.classList.add('cc-license-banner--amateur');
        bannerEl.textContent = summary.message;
      }
    }

    const isPro = user.role === ROLE_TYPES.PRO;
    if (toggleRow) toggleRow.classList.toggle('is-hidden', !isPro);
    if (toggleInput) toggleInput.checked = isPro && user.licenseStatus === LICENSE_STATUS.VERIFIED;

    if (switchRoleBtn) {
      switchRoleBtn.textContent = isPro
        ? 'Demo: Amatör Toplayıcı'
        : 'Demo: Profesyonel Dalgıç';
    }
  }

  function toggleDemoLicenseApproval(isApproved) {
    const { LICENSE_STATUS } = CoryCore.State;
    const updated = CoryCore.State.updateCurrentUser({
      licenseStatus: isApproved ? LICENSE_STATUS.VERIFIED : LICENSE_STATUS.PENDING
    });
    if (updated) {
      renderProfileModal(updated);
      CoryCore.toast(
        isApproved ? 'Lisans onaylandı — Derin Su aktif!' : 'Lisans bekliyor — Kıyı/Sığ Su aktif.',
        isApproved ? 'success' : 'warning'
      );
    }
  }

  function toggleDemoRole() {
    const user = CoryCore.State.getCurrentUser();
    if (!user) return;
    const { ROLE_TYPES, LICENSE_STATUS } = CoryCore.State;
    const nextRole = user.role === ROLE_TYPES.PRO ? ROLE_TYPES.AMATEUR : ROLE_TYPES.PRO;

    const updated = CoryCore.State.updateCurrentUser({
      role: nextRole,
      licenseStatus: nextRole === ROLE_TYPES.PRO ? LICENSE_STATUS.PENDING : LICENSE_STATUS.NONE,
      licenseFileName: nextRole === ROLE_TYPES.PRO ? (user.licenseFileName || 'TSSF_Demo_Lisans.pdf') : ''
    });

    if (updated) {
      renderProfileModal(updated);
      CoryCore.toast(
        nextRole === ROLE_TYPES.PRO ? 'Rol: Profesyonel Dalgıç' : 'Rol: Amatör Toplayıcı',
        'info'
      );
    }
  }

  function init() {
    document.querySelectorAll('[data-open-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openAuthModal(btn.getAttribute('data-open-auth'));
      });
    });

    document.querySelectorAll('[data-quick-demo]').forEach((btn) => {
      btn.addEventListener('click', quickDemoLogin);
    });

    qs('tab-btn-login')?.addEventListener('click', () => {
      activeAuthMode = 'login';
      syncAuthModalMode();
      showFormError('');
    });
    qs('tab-btn-register')?.addEventListener('click', () => {
      activeAuthMode = 'register';
      syncAuthModalMode();
      showFormError('');
    });

    document.querySelectorAll('input[name="register-role"]').forEach((radio) => {
      radio.addEventListener('change', syncLicenseFieldVisibility);
    });

    qs('register-license-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      const statusEl = qs('license-file-status');
      if (file) {
        uploadedLicenseFileName = file.name;
        if (statusEl) statusEl.textContent = file.name;
      } else {
        uploadedLicenseFileName = '';
        if (statusEl) statusEl.textContent = '';
      }
    });

    qs('form-login')?.addEventListener('submit', handleLoginSubmit);
    qs('form-register')?.addEventListener('submit', handleRegisterSubmit);

    qs('auth-modal-close')?.addEventListener('click', closeAuthModal);
    qs('auth-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeAuthModal();
    });

    qs('nav-profile-btn')?.addEventListener('click', openProfileModal);
    qs('profile-modal-close')?.addEventListener('click', closeProfileModal);
    qs('profile-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeProfileModal();
    });

    qs('demo-approve-toggle')?.addEventListener('change', (e) => {
      toggleDemoLicenseApproval(e.target.checked);
    });

    qs('btn-switch-demo-role')?.addEventListener('click', toggleDemoRole);
    qs('btn-logout')?.addEventListener('click', logout);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAuthModal();
        closeProfileModal();
      }
    });
  }

  CoryCore.Auth = {
    init,
    openAuthModal,
    closeAuthModal,
    openProfileModal,
    closeProfileModal,
    quickDemoLogin,
    toggleDemoLicenseApproval,
    logout
  };
})(window);
