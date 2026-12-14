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

    // Ana Sayfa vizyon/etki kartı, hesap menüsü ve tüm modülleri canlı senkronize et
    renderHomeHighlights(state, summary);
    CoryCore.Auth?.renderAccountMenu(user);
    CoryCore.Waste?.renderCollectionGrid(state);
    CoryCore.Badges?.renderBadges(state);
    CoryCore.Map?.sync();
    CoryCore.Community?.render(state);
    CoryCore.Shop?.render(state);

    // Aktif sekmeyi koru
    CoryCore.Router.renderActiveTab(state.activeTab || 'home');
  }

  function renderHomeHighlights(state, summary) {
    const library = state.wasteLibrary || [];
    const totalYears = library.reduce((sum, item) => sum + (Number(item.estimatedYears) || 0), 0);
    const unlockedBadges = CoryCore.Badges ? CoryCore.Badges.getUnlockedCount(state) : 0;
    const totalBadges = CoryCore.Badges ? CoryCore.Badges.BADGE_DEFINITIONS.length : 6;

    const elWaste = document.getElementById('home-counter-waste');
    const elYears = document.getElementById('home-counter-years');
    const elBadges = document.getElementById('home-counter-badges');

    if (elWaste) elWaste.textContent = `${library.length} Atık`;
    if (elYears) elYears.textContent = `${totalYears} Yıl`;
    if (elBadges) elBadges.textContent = `${unlockedBadges}/${totalBadges} Rozet`;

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

    // Orta Satır: Kaşifin geçmişi ve rolüne göre Topluluk Etkinliklerinden "Sana Özel Dalış Noktası"
    renderHomeDiveRec(state);

    // Alt Satır: Son 2 Atık + 1 CoryAI Bölge Önerisi
    const quickRow = document.getElementById('home-quick-row');
    if (!quickRow) return;

    const recentItems = library.slice(0, 2);
    const recData = CoryCore.Recommendations ? CoryCore.Recommendations.computeRecommendations(state) : null;
    const topRegion = recData?.regions?.[0];

    const recentHtml = recentItems
      .map(
        (item) => `
      <button type="button" class="cc-mini-card cc-fill cc-fill--ink" data-home-waste="${item.id}">
        <div class="cc-mini-card__top">
          <span class="cc-mini-card__tag">${item.estimatedYears} Yıl</span>
          <span class="cc-icon cc-icon--sm" data-icon="${item.icon || 'sparkles'}"></span>
        </div>
        <span class="cc-mini-card__title">${escapeHtml(item.title)}</span>
        <div class="cc-mini-card__foot">
          <span>${escapeHtml(item.typeLabel || 'Atık')}</span>
          <span style="display:inline-flex;align-items:center;gap:4px;">
            <span class="cc-icon cc-icon--xs" data-icon="fish"></span>+${item.coryCoin}
          </span>
        </div>
      </button>
    `
      )
      .join('');

    const aiCardHtml = topRegion
      ? `
      <button type="button" class="cc-mini-card cc-mini-card--ai cc-fill cc-fill--ink" data-home-zone="${topRegion.id}">
        <div class="cc-mini-card__top">
          <span class="cc-mini-card__tag">
            <span class="cc-icon cc-icon--xs" data-icon="sparkles"></span>
            <span>CoryAI</span>
          </span>
          <span class="cc-icon cc-icon--sm" data-icon="map-pin"></span>
        </div>
        <span class="cc-mini-card__title">${escapeHtml(topRegion.name)}</span>
        <div class="cc-mini-card__foot">
          <span>${escapeHtml(topRegion.reasonTag)}</span>
          <span>~${topRegion.avgAge} Yıl</span>
        </div>
      </button>
    `
      : '';

    quickRow.innerHTML = recentHtml + aiCardHtml;

    quickRow.querySelectorAll('[data-home-waste]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-home-waste');
        CoryCore.Router.navigate('collection');
        CoryCore.Badges?.setSubTab('items');
        setTimeout(() => CoryCore.Badges?.openWasteDetail(id), 120);
      });
    });

    quickRow.querySelector('[data-home-zone]')?.addEventListener('click', (e) => {
      const zoneId = e.currentTarget.getAttribute('data-home-zone');
      CoryCore.Router.navigate('map');
      setTimeout(() => CoryCore.Map?.flyToZone(zoneId), 140);
    });

    CoryCore.Icons.hydrateAll(quickRow);
    CoryCore.CursorFill?.bindAll(quickRow);
  }

  /**
   * Ana Sayfa "Sana Özel Dalış Noktası" kartını topluluk etkinlikleri + geçmişe göre canlı çizer
   */
  function renderHomeDiveRec(state) {
    const host = document.getElementById('home-dive-rec');
    if (!host || !CoryCore.Recommendations?.recommendDiveEvent) return;

    const rec = CoryCore.Recommendations.recommendDiveEvent(state);
    if (!rec || !rec.event) {
      host.innerHTML = '';
      return;
    }

    const evt = rec.event;
    const joinBtnCls = rec.isJoined
      ? 'cc-home-dive-btn cc-home-dive-btn--join is-joined cc-fill cc-fill--ink'
      : 'cc-home-dive-btn cc-home-dive-btn--join cc-fill cc-fill--white';

    host.innerHTML = `
      <article class="cc-home-dive-card">
        <div class="cc-home-dive-card__top">
          <span class="cc-home-dive-badge">
            <span class="cc-icon cc-icon--xs" data-icon="sparkles"></span>
            <span>Sana Özel Dalış Noktası</span>
          </span>
          <span class="cc-home-dive-match">${escapeHtml(rec.matchReason)}</span>
        </div>

        <div class="cc-home-dive-card__main">
          <div class="cc-home-dive-card__info">
            <h2 class="cc-home-dive-card__title">${escapeHtml(evt.title)}</h2>
            <div class="cc-home-dive-chips">
              <span class="cc-home-dive-chip">
                <span class="cc-icon cc-icon--xs" data-icon="map-pin"></span>
                <span>${escapeHtml(evt.region)}</span>
              </span>
              <span class="cc-home-dive-chip">
                <span class="cc-icon cc-icon--xs" data-icon="clock"></span>
                <span>${escapeHtml(evt.dateTime)}</span>
              </span>
              <span class="cc-home-dive-chip">
                <span class="cc-icon cc-icon--xs" data-icon="${evt.roleScope === 'pro' ? 'anchor' : 'compass'}"></span>
                <span>${rec.roleLabel}</span>
              </span>
              <span class="cc-home-dive-chip cc-home-dive-chip--coin">
                <span class="cc-icon cc-icon--xs" data-icon="fish"></span>
                <span>+${evt.bonusCoin}</span>
              </span>
            </div>
          </div>

          <div class="cc-home-dive-actions">
            <button type="button" id="home-dive-map-btn" class="cc-home-dive-btn cc-home-dive-btn--map cc-fill cc-fill--ink">
              <span class="cc-icon cc-icon--sm" data-icon="map"></span>
              <span>Haritada Gör</span>
            </button>
            <button type="button" id="home-dive-join-btn" class="${joinBtnCls}">
              <span class="cc-icon cc-icon--sm" data-icon="${rec.isJoined ? 'check' : 'plus'}"></span>
              <span>${rec.isJoined ? 'Katıldın' : 'Etkinliğe Katıl'}</span>
            </button>
          </div>
        </div>
      </article>
    `;

    host.querySelector('#home-dive-map-btn')?.addEventListener('click', () => {
      CoryCore.Router.navigate('map');
      setTimeout(() => CoryCore.Map?.flyToEventSpot(rec), 140);
    });

    host.querySelector('#home-dive-join-btn')?.addEventListener('click', () => {
      const res = CoryCore.State.toggleJoinEvent(evt.id);
      if (!res.ok && res.reason === 'pro_required') {
        CoryCore.toast('Derin su etkinliği için onaylı Pro Dalgıç lisansı gerekir.', 'warning');
        return;
      }
      if (res.ok) {
        CoryCore.toast(
          res.joined ? `${evt.title} etkinliğine katıldın!` : 'Katılım iptal edildi.',
          res.joined ? 'success' : 'info'
        );
      }
    });

    CoryCore.Icons.hydrateAll(host);
    CoryCore.CursorFill?.bindAll(host);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bindQuickActions() {
    document.getElementById('app-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      CoryCore.Router.navigate('home');
    });

    document.getElementById('nav-coin-pill')?.addEventListener('click', () => {
      CoryCore.Router.navigate('shop');
    });

    document.getElementById('home-role-pill')?.addEventListener('click', (e) => {
      e.stopPropagation();
      CoryCore.Auth.openAccountMenu();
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
    CoryCore.Badges.init();
    CoryCore.Map.init();
    CoryCore.Community.init();
    CoryCore.Shop.init();
    bindQuickActions();

    CoryCore.State.subscribe(syncUI);
    syncUI(CoryCore.State.getState());
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
