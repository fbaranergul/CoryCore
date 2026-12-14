/* ==========================================================================
   CoryCore Popup'sız Giriş/Kayıt (Desktop - 5), AI OCR & Morphing Hesap Menüsü
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  let welcomeMode = 'welcome'; // 'welcome' | 'login' | 'register'
  let pendingOcrResult = null;
  let isAccountOpen = false;

  function qs(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     BÖLÜM 1: SAYFA İÇİ GİRİŞ & KAYIT (Desktop - 5 — Popup'sız Morph)
     ------------------------------------------------------------------------ */
  function showInlineError(message) {
    const box = qs('inline-auth-error');
    if (!box) return;
    if (!message) {
      box.textContent = '';
      box.classList.add('is-hidden');
      return;
    }
    box.textContent = message;
    box.classList.remove('is-hidden');
  }

  function setWelcomeMode(mode) {
    welcomeMode = ['welcome', 'login', 'register'].includes(mode) ? mode : 'welcome';
    showInlineError('');

    const heading = qs('welcome-heading');
    const shell = qs('welcome-card-shell');
    const panelWelcome = qs('panel-welcome-choice');
    const panelLogin = qs('form-login');
    const panelRegister = qs('form-register');

    if (heading) {
      heading.textContent =
        welcomeMode === 'login'
          ? 'Giriş Yap'
          : welcomeMode === 'register'
            ? 'Kayıt Ol'
            : "CoryCore'a hoş geldin!";
    }

    if (shell) {
      shell.classList.toggle('is-expanded', welcomeMode === 'register');
    }

    panelWelcome?.classList.toggle('is-hidden', welcomeMode !== 'welcome');
    panelLogin?.classList.toggle('is-hidden', welcomeMode !== 'login');
    panelRegister?.classList.toggle('is-hidden', welcomeMode !== 'register');

    if (welcomeMode === 'login') {
      setTimeout(() => qs('login-identifier')?.focus(), 60);
    } else if (welcomeMode === 'register') {
      syncInlineOcrVisibility();
      setTimeout(() => qs('register-username')?.focus(), 60);
    }
  }

  function syncInlineOcrVisibility() {
    const selectedRole = document.querySelector('input[name="register-role"]:checked')?.value;
    const ocrSection = qs('register-ocr-section');
    if (!ocrSection) return;
    const isPro = selectedRole === CoryCore.State.ROLE_TYPES.PRO;
    ocrSection.classList.toggle('is-hidden', !isPro);
    if (isPro) {
      renderOcrStatus('register-ocr-status', pendingOcrResult, false);
    }
  }

  function renderOcrStatus(targetId, result, isScanning) {
    const el = qs(targetId);
    if (!el) return;

    if (isScanning) {
      el.innerHTML = `
        <div class="cc-ocr-scan-stage is-scanning">
          <img class="cc-ocr-scan-thumb" src="${CoryCore.OCR.SAMPLE_CERT_PREVIEW}" alt="Sertifika" />
          <div>
            <div style="font-family:var(--cc-font-display);font-weight:700;font-size:0.9rem;color:#7AE6D4;">AI OCR Tarama...</div>
            <div style="font-family:var(--cc-font-display);font-size:0.76rem;opacity:0.85;">Tesseract.js · Belge Analizi</div>
          </div>
          <div class="cc-scan-laser"></div>
        </div>
      `;
      return;
    }

    if (!result) {
      el.innerHTML = '';
      return;
    }

    el.innerHTML = `
      <div class="cc-ocr-result-card">
        <div class="cc-ocr-result-grid">
          <span class="cc-ocr-chip">${escapeHtml(result.agency)}</span>
          <span class="cc-ocr-chip">${escapeHtml(result.licenseNo)}</span>
          <span class="cc-ocr-chip">Geçerlilik: ${escapeHtml(result.validUntil)}</span>
          <span class="cc-ocr-chip">${escapeHtml(result.statusLabel)} · %${result.confidence}</span>
        </div>
        <div class="cc-ocr-rule">${escapeHtml(result.safetyRule)}</div>
      </div>
    `;
  }

  async function runRegisterOcrFile(file) {
    showInlineError('');
    renderOcrStatus('register-ocr-status', null, true);
    pendingOcrResult = await CoryCore.OCR.scanCertificateFile(file);
    renderOcrStatus('register-ocr-status', pendingOcrResult, false);
    CoryCore.toast(`AI OCR: ${pendingOcrResult.agency} doğrulandı!`, 'success');
  }

  async function runRegisterOcrSample() {
    showInlineError('');
    renderOcrStatus('register-ocr-status', null, true);
    pendingOcrResult = await CoryCore.OCR.scanSampleCertificate();
    renderOcrStatus('register-ocr-status', pendingOcrResult, false);
    CoryCore.toast(`AI OCR Ön Denetim Başarılı (%${pendingOcrResult.confidence})`, 'success');
  }

  function handleRegisterSubmit(event) {
    event.preventDefault();
    showInlineError('');

    const username = (qs('register-username')?.value || '').trim();
    const email = (qs('register-email')?.value || '').trim().toLowerCase();
    const password = (qs('register-password')?.value || '').trim();
    const role = document.querySelector('input[name="register-role"]:checked')?.value || CoryCore.State.ROLE_TYPES.AMATEUR;

    if (username.length < 3) {
      showInlineError('Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }
    if (!email.includes('@')) {
      showInlineError('Geçerli bir e-posta girin.');
      return;
    }
    if (password.length < 4) {
      showInlineError('Şifre en az 4 karakter olmalıdır.');
      return;
    }

    const { ROLE_TYPES, LICENSE_STATUS } = CoryCore.State;

    if (role === ROLE_TYPES.PRO && !pendingOcrResult) {
      showInlineError('Dalış sertifikanızı AI OCR ile tarayın veya örnek sertifika ile test edin.');
      return;
    }

    const state = CoryCore.State.getState();
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === email || u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      showInlineError('Bu kullanıcı zaten kayıtlı.');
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
      licenseFileName: role === ROLE_TYPES.PRO ? pendingOcrResult.fileName : '',
      ocrResult: role === ROLE_TYPES.PRO ? pendingOcrResult : null,
      licenseSubmittedAt: role === ROLE_TYPES.PRO ? new Date().toISOString() : null,
      coryCoin: 250,
      stats: { cleanedItems: 0, totalWeightKg: 0, badgesCount: 1 },
      createdAt: new Date().toISOString()
    };

    CoryCore.State.setState({
      users: [...state.users, newUser],
      session: { isAuthenticated: true, currentUserId: newUser.id },
      activeTab: 'home'
    });

    event.target.reset();
    pendingOcrResult = null;
    renderOcrStatus('register-ocr-status', null, false);
    setWelcomeMode('welcome');
    CoryCore.Router.navigate('home', { silent: true });

    if (role === ROLE_TYPES.PRO) {
      CoryCore.toast('AI OCR ön denetimi tamamlandı — Uzman onayına kadar sığ su aktif.', 'warning');
    } else {
      CoryCore.toast(`Hoş geldin ${username}! (+250 CoryCoin)`, 'success');
    }
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    showInlineError('');

    const identifier = (qs('login-identifier')?.value || '').trim().toLowerCase();
    const password = (qs('login-password')?.value || '').trim();
    const state = CoryCore.State.getState();

    const matchedUser = state.users.find(
      (u) =>
        (u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier) &&
        u.password === password
    );

    if (!matchedUser) {
      showInlineError('Kullanıcı adı/e-posta veya şifre hatalı.');
      return;
    }

    CoryCore.State.setState({
      session: { isAuthenticated: true, currentUserId: matchedUser.id }
    });

    event.target.reset();
    setWelcomeMode('welcome');
    CoryCore.Router.navigate(state.activeTab || 'home', { silent: true });
    CoryCore.toast(`Hoş geldin, ${matchedUser.username}!`, 'success');
  }

  function quickDemoLogin() {
    const state = CoryCore.State.getState();
    const demoUser = state.users.find((u) => u.id === 'usr_demo_cory') || state.users[0];

    CoryCore.State.setState({
      session: { isAuthenticated: true, currentUserId: demoUser.id },
      activeTab: 'home'
    });

    setWelcomeMode('welcome');
    CoryCore.Router.navigate('home', { silent: true });
    CoryCore.toast('Hızlı Demo Girişi yapıldı!', 'success');
  }

  /* ------------------------------------------------------------------------
     BÖLÜM 2: SAĞ ÜST MORPHING HESAP MENÜSÜ (Referans Görsel 1 — Popup'sız)
     ------------------------------------------------------------------------ */
  function openAccountMenu() {
    const user = CoryCore.State.getCurrentUser();
    if (!user) return;
    renderAccountMenu(user);
    isAccountOpen = true;
    const card = qs('account-morph-card');
    if (card) {
      card.classList.add('is-open');
      card.setAttribute('aria-hidden', 'false');
      card.parentElement?.classList.add('is-open');
    }
    qs('account-trigger-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeAccountMenu() {
    isAccountOpen = false;
    const card = qs('account-morph-card');
    if (card) {
      card.classList.remove('is-open');
      card.setAttribute('aria-hidden', 'true');
      card.parentElement?.classList.remove('is-open');
    }
    qs('account-trigger-btn')?.setAttribute('aria-expanded', 'false');
  }

  function toggleAccountMenu() {
    if (isAccountOpen) closeAccountMenu();
    else openAccountMenu();
  }

  function renderAccountMenu(user = CoryCore.State.getCurrentUser()) {
    const body = qs('account-morph-inner');
    if (!body || !user) return;

    const panelName = qs('account-panel-username');
    if (panelName) panelName.textContent = user.username;

    const state = CoryCore.State.getState();
    const summary = CoryCore.State.getUserAccessSummary(user);
    const { ROLE_TYPES, LICENSE_STATUS } = CoryCore.State;
    const isPro = user.role === ROLE_TYPES.PRO;
    const isVerified = isPro && user.licenseStatus === LICENSE_STATUS.VERIFIED;

    const unlockedBadges = CoryCore.Badges ? CoryCore.Badges.getUnlockedCount(state) : 0;
    const totalBadges = CoryCore.Badges ? CoryCore.Badges.BADGE_DEFINITIONS.length : 6;
    const couponsCount = (state.coupons || []).length;

    const statusRowClass = isVerified
      ? 'cc-account-row cc-account-row--verified'
      : isPro
        ? 'cc-account-row cc-account-row--warning'
        : 'cc-account-row';

    const ocrTag = user.ocrResult
      ? `${escapeHtml(user.ocrResult.agency)} · ${escapeHtml(user.ocrResult.licenseNo)}`
      : user.licenseFileName
        ? escapeHtml(user.licenseFileName)
        : '';

    body.innerHTML = `
      <div class="${statusRowClass}">
        <span>${escapeHtml(summary.shortBadge)}</span>
        ${
          isPro && !isVerified
            ? `<span style="font-size:0.74rem;line-height:1.3;">AI OCR ön denetimi tamamlandı — 3 iş günü uzman onayına kadar sığ su aktif</span>`
            : ''
        }
        ${ocrTag && isPro ? `<span style="font-size:0.74rem;opacity:0.85;">${ocrTag}</span>` : ''}
      </div>

      ${
        isPro
          ? `
        <div class="cc-account-row">
          <span>Demo: Uzman Onayı</span>
          <label class="cc-switch" aria-label="Demo: Uzman Onayını Tamamla">
            <input type="checkbox" id="account-demo-approve" ${isVerified ? 'checked' : ''} />
            <span class="cc-switch__slider"></span>
          </label>
        </div>
        <button type="button" id="account-switch-role" class="cc-account-row cc-fill cc-fill--ink">
          <span>Demo: Amatör Role Geç</span>
          <span class="cc-icon cc-icon--xs" data-icon="compass"></span>
        </button>
      `
          : `
        <button type="button" id="account-upgrade-ocr" class="cc-account-row cc-fill cc-fill--green">
          <span>Pro Dalgıç · AI OCR Testi</span>
          <span class="cc-icon cc-icon--xs" data-icon="anchor"></span>
        </button>
      `
      }

      <div class="cc-account-stats-row">
        <button type="button" id="account-go-badges" class="cc-account-stat-btn cc-fill cc-fill--ink">
          <span class="cc-icon cc-icon--xs" data-icon="award"></span>
          <span>${unlockedBadges}/${totalBadges} Rozet</span>
        </button>
        <button type="button" id="account-go-coupons" class="cc-account-stat-btn cc-fill cc-fill--ink">
          <span class="cc-icon cc-icon--xs" data-icon="ticket"></span>
          <span>${couponsCount} Kupon</span>
        </button>
      </div>

      <button type="button" id="account-logout-btn" class="cc-account-logout-btn cc-fill cc-fill--danger">
        <span class="cc-icon cc-icon--sm" data-icon="log-out"></span>
        <span>Çıkış Yap</span>
      </button>
    `;

    body.querySelector('#account-demo-approve')?.addEventListener('change', (e) => {
      toggleDemoLicenseApproval(e.target.checked);
    });

    body.querySelector('#account-switch-role')?.addEventListener('click', () => {
      toggleDemoRole();
    });

    body.querySelector('#account-upgrade-ocr')?.addEventListener('click', async () => {
      CoryCore.toast('AI OCR ile örnek CMAS sertifikası taranıyor...', 'info');
      const ocr = await CoryCore.OCR.scanSampleCertificate();
      CoryCore.State.updateCurrentUser({
        role: ROLE_TYPES.PRO,
        licenseStatus: LICENSE_STATUS.PENDING,
        licenseFileName: ocr.fileName,
        ocrResult: ocr
      });
      renderAccountMenu();
      CoryCore.toast(`AI OCR Başarılı (${ocr.agency}) — Sığ su aktif, uzman onayı bekleniyor.`, 'success');
    });

    body.querySelector('#account-go-badges')?.addEventListener('click', () => {
      closeAccountMenu();
      CoryCore.Router.navigate('collection');
      setTimeout(() => CoryCore.Badges?.setSubTab('badges'), 210);
    });

    body.querySelector('#account-go-coupons')?.addEventListener('click', () => {
      closeAccountMenu();
      CoryCore.Router.navigate('shop');
      setTimeout(() => CoryCore.Shop?.setShopTab('coupons'), 210);
    });

    body.querySelector('#account-logout-btn')?.addEventListener('click', logout);

    CoryCore.Icons.hydrateAll(body);
    CoryCore.CursorFill?.bindAll(body);
  }

  function toggleDemoLicenseApproval(isApproved) {
    const { LICENSE_STATUS } = CoryCore.State;
    const updated = CoryCore.State.updateCurrentUser({
      licenseStatus: isApproved ? LICENSE_STATUS.VERIFIED : LICENSE_STATUS.PENDING
    });
    if (updated) {
      renderAccountMenu(updated);
      CoryCore.toast(
        isApproved ? 'Uzman onayı tamamlandı — Derin Su aktif!' : 'Uzman onayı bekleniyor — Sığ su aktif.',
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
      licenseStatus: nextRole === ROLE_TYPES.PRO ? LICENSE_STATUS.PENDING : LICENSE_STATUS.NONE
    });

    if (updated) {
      renderAccountMenu(updated);
      CoryCore.toast(
        nextRole === ROLE_TYPES.PRO ? 'Rol: Profesyonel Dalgıç' : 'Rol: Amatör Toplayıcı',
        'info'
      );
    }
  }

  function logout() {
    closeAccountMenu();
    CoryCore.State.setState({
      session: { isAuthenticated: false, currentUserId: null }
    });
    setWelcomeMode('welcome');
    CoryCore.toast('Çıkış yapıldı.', 'info');
  }

  function init() {
    // Sayfa içi Giriş / Kayıt tetikleyicileri
    document.querySelectorAll('[data-open-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setWelcomeMode(btn.getAttribute('data-open-auth'));
      });
    });

    document.querySelectorAll('[data-quick-demo]').forEach((btn) => {
      btn.addEventListener('click', quickDemoLogin);
    });

    // Rol seçimi -> AI OCR panelini göster/gizle
    document.querySelectorAll('input[name="register-role"]').forEach((radio) => {
      radio.addEventListener('change', syncInlineOcrVisibility);
    });

    // AI OCR dosya yükleme & örnek CMAS/PADI testi
    qs('register-license-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) runRegisterOcrFile(file);
    });

    qs('btn-ocr-sample')?.addEventListener('click', runRegisterOcrSample);

    qs('form-login')?.addEventListener('submit', handleLoginSubmit);
    qs('form-register')?.addEventListener('submit', handleRegisterSubmit);

    // Sağ üst hesap paneli aç/kapa
    qs('account-trigger-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAccountMenu();
    });

    qs('account-panel-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAccountMenu();
    });

    document.addEventListener('click', (e) => {
      if (!isAccountOpen) return;
      const card = qs('account-morph-card');
      const isExternalTrigger = e.target.closest?.('#home-role-pill, #map-drawer-unlock, #map-drawer-route');
      if (card && !card.contains(e.target) && !isExternalTrigger) {
        closeAccountMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAccountMenu();
      }
    });

    setWelcomeMode('welcome');
  }

  CoryCore.Auth = {
    init,
    setWelcomeMode,
    openAccountMenu,
    closeAccountMenu,
    renderAccountMenu,
    openProfileModal: openAccountMenu,
    quickDemoLogin,
    toggleDemoLicenseApproval,
    logout
  };
})(window);
