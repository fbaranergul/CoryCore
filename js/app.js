/* ==========================================================================
   CoryCore Ana Uygulama Başlatıcısı (App Bootstrap)
   Reaktif Canlı Bakiye Sayacı, Minimal Ana Sayfa & Modül Orkestrasyonu
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  let displayedCoin = null;
  let coinAnimFrame = null;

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
    }, 3000);
  }

  /**
   * Sağ üst CoryCoin bakiyesini canlı ve animasyonlu olarak günceller.
   */
  function updateCoinDisplay(targetValue) {
    const coinEl = document.getElementById('nav-coin-value');
    const pillEl = document.getElementById('nav-coin-pill');
    if (!coinEl) return;

    const target = Number(targetValue) || 0;

    if (displayedCoin === null || displayedCoin === target) {
      displayedCoin = target;
      coinEl.textContent = String(target);
      return;
    }

    const start = displayedCoin;
    const diff = target - start;
    const duration = 520;
    const startTime = performance.now();

    if (coinAnimFrame) cancelAnimationFrame(coinAnimFrame);

    if (pillEl) {
      pillEl.classList.remove('is-bumping');
      void pillEl.offsetWidth;
      pillEl.classList.add('is-bumping');
      setTimeout(() => pillEl.classList.remove('is-bumping'), 500);
    }

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(start + diff * eased);
      coinEl.textContent = String(current);
      if (t < 1) {
        coinAnimFrame = requestAnimationFrame(step);
      } else {
        displayedCoin = target;
        coinEl.textContent = String(target);
      }
    }

    coinAnimFrame = requestAnimationFrame(step);
  }

  function syncUI(state) {
    const user = CoryCore.State.getCurrentUser();
    const isAuth = Boolean(user);

    const welcomeView = document.getElementById('view-welcome');
    const appShell = document.getElementById('view-app');

    if (welcomeView) welcomeView.classList.toggle('is-hidden', isAuth);
    if (appShell) appShell.classList.toggle('is-hidden', !isAuth);

    if (!isAuth) {
      displayedCoin = null;
      document.title = 'CoryCore — Hoş Geldin!';
      return;
    }

    const summary = CoryCore.State.getUserAccessSummary(user);

    updateCoinDisplay(user.coryCoin);

    const userNameEl = document.getElementById('nav-user-name');
    if (userNameEl) userNameEl.textContent = user.username;

    // Ana Sayfa tek satırlık ultra sade yetki hapı
    const rolePill = document.getElementById('home-role-pill');
    const rolePillText = document.getElementById('home-role-pill-text');
    const rolePillIcon = document.getElementById('home-role-pill-icon');
    if (rolePill && rolePillText) {
      rolePill.className = `cc-home-role-pill cc-home-role-pill--${summary.level} cc-fill cc-fill--ink`;
      rolePillText.textContent = summary.pillLabel;
      if (rolePillIcon) {
        CoryCore.Icons.renderIcon(
          rolePillIcon,
          summary.level === 'pending' ? 'shield-alert' : 'shield-check'
        );
      }
      CoryCore.CursorFill?.bindElement(rolePill);
    }

    // Koleksiyon, Harita / CoryAI ve Etkinlikleri canlı senkronize et
    CoryCore.Waste?.renderCollectionGrid(state);
    CoryCore.Map?.sync();
    CoryCore.Community?.render(state);

    // Aktif sekmeyi koru
    CoryCore.Router.renderActiveTab(state.activeTab || 'home');
  }

  function bindQuickActions() {
    document.getElementById('app-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      CoryCore.Router.navigate('home');
    });

    document.getElementById('nav-coin-pill')?.addEventListener('click', () => {
      CoryCore.Router.navigate('shop');
    });

    document.getElementById('home-role-pill')?.addEventListener('click', () => {
      CoryCore.Auth.openProfileModal();
    });

    document.getElementById('action-add-waste')?.addEventListener('click', () => {
      CoryCore.Waste.openModal();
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
    CoryCore.CursorFill.init();
    CoryCore.Auth.init();
    CoryCore.Router.init();
    CoryCore.Waste.init();
    CoryCore.Map.init();
    CoryCore.Community.init();
    bindQuickActions();

    CoryCore.State.subscribe(syncUI);
    syncUI(CoryCore.State.getState());
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
