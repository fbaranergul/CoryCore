/* ==========================================================================
   CoryCore Ana Uygulama Başlatıcısı (App Bootstrap)
   Görünüm Senkronizasyonu, Üst Bar Aksiyonları ve Ana Sayfa Özet Kartları
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  /**
   * Kullanıcıya kısa bildirim (Toast) gösterir.
   */
  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `cc-toast cc-toast--${type}`;
    el.setAttribute('role', 'status');
    el.textContent = message;

    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 200ms ease, transform 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  /**
   * Uygulamanın kimlik durumuna göre Karşılama Ekranı <-> Ana Uygulama geçişini
   * ve üst bar / ana sayfa dinamik verilerini senkronize eder.
   */
  function syncUI(state) {
    const user = CoryCore.State.getCurrentUser();
    const isAuth = Boolean(user);

    const welcomeView = document.getElementById('view-welcome');
    const appShell = document.getElementById('view-app');

    if (welcomeView) welcomeView.classList.toggle('is-hidden', isAuth);
    if (appShell) appShell.classList.toggle('is-hidden', !isAuth);

    if (!isAuth) {
      document.title = 'CoryCore — Hoş Geldin!';
      return;
    }

    const summary = CoryCore.State.getUserAccessSummary(user);

    // Üst bar CoryCoin ve Kullanıcı profil rozeti
    const coinEl = document.getElementById('nav-coin-value');
    const userNameEl = document.getElementById('nav-user-name');
    const roleDotEl = document.getElementById('nav-user-role-dot');

    if (coinEl) coinEl.textContent = String(user.coryCoin);
    if (userNameEl) userNameEl.textContent = user.username;
    if (roleDotEl) {
      roleDotEl.className = `cc-user-role-dot cc-user-role-dot--${summary.level}`;
      roleDotEl.title = summary.shortBadge;
    }

    // Ana Sayfa yetki durumu kartı
    renderHomeAccessCard(user, summary);

    // Ana Sayfa 3'lü mini istatistik özeti
    const statCoin = document.getElementById('home-stat-coin');
    const statCleaned = document.getElementById('home-stat-cleaned');
    const statZone = document.getElementById('home-stat-zone');
    const statBadgesSub = document.getElementById('home-stat-badges-sub');

    if (statCoin) statCoin.textContent = user.coryCoin.toLocaleString('tr-TR');
    if (statCleaned) statCleaned.textContent = `${user.stats?.cleanedItems ?? 0} Atık`;
    if (statZone) statZone.textContent = summary.zoneLabel;
    if (statBadgesSub) {
      statBadgesSub.textContent = `${user.stats?.badgesCount ?? 1} Rozet · ${(user.stats?.totalWeightKg ?? 0).toFixed(1)} kg`;
    }

    // Aktif sekmeyi koru
    CoryCore.Router.renderActiveTab(state.activeTab || 'home');
  }

  function renderHomeAccessCard(user, summary) {
    const card = document.getElementById('home-access-card');
    if (!card) return;

    const variantClass =
      summary.level === 'pending'
        ? 'cc-status-card--warning'
        : summary.level === 'verified'
          ? 'cc-status-card--success'
          : 'cc-status-card--info';

    const iconName = summary.level === 'pending' ? 'shield-alert' : 'shield-check';
    const ctaText =
      summary.level === 'pending'
        ? 'Lisans / Demo Onay'
        : 'Profil & Yetki';

    card.className = `cc-status-card ${variantClass}`;
    card.innerHTML = `
      <div class="cc-status-card__main">
        <span class="cc-status-card__badge-icon">
          <span class="cc-icon cc-icon--md" data-icon="${iconName}"></span>
        </span>
        <div>
          <div class="cc-status-card__title">${summary.roleLabel} · ${summary.zoneLabel}</div>
          <p class="cc-status-card__desc">${summary.message}</p>
        </div>
      </div>
      <button type="button" class="cc-status-card__cta" id="home-access-cta">${ctaText}</button>
    `;

    card.querySelector('#home-access-cta')?.addEventListener('click', () => {
      CoryCore.Auth.openProfileModal();
    });

    CoryCore.Icons.hydrateAll(card);
  }

  /**
   * Üst bardaki Sistemi Yenile (refresh-cw) aksiyonu
   */
  function handleSystemRefresh() {
    const btn = document.getElementById('nav-refresh-btn');
    if (btn) {
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
      setTimeout(() => btn.classList.remove('is-spinning'), 600);
    }

    CoryCore.State.reloadFromStorage();
    CoryCore.Icons.hydrateAll();
    toast('Sistem verileri ve CoryCoin bakiyesi yenilendi.', 'success');
  }

  /**
   * Ana Sayfa 3 büyük aksiyon kartı + üst bar kısayolları
   */
  function bindQuickActions() {
    document.getElementById('nav-refresh-btn')?.addEventListener('click', handleSystemRefresh);

    document.getElementById('app-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      CoryCore.Router.navigate('home');
    });

    document.getElementById('action-add-waste')?.addEventListener('click', () => {
      CoryCore.Router.navigate('collection');
      toast('QR İstasyon & FTIR/AI Atık Ekleme modülü Adım 2’de aktif olacak.', 'info');
    });

    document.getElementById('action-find-station')?.addEventListener('click', () => {
      CoryCore.Router.navigate('map');
    });

    document.getElementById('action-spend-coin')?.addEventListener('click', () => {
      CoryCore.Router.navigate('shop');
    });
  }

  function bootstrap() {
    CoryCore.toast = toast;
    CoryCore.Icons.hydrateAll();
    CoryCore.Auth.init();
    CoryCore.Router.init();
    bindQuickActions();

    CoryCore.State.subscribe(syncUI);
    syncUI(CoryCore.State.getState());
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
