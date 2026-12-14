/* ==========================================================================
   CoryCore Rozet Motoru & Dijital Koleksiyon Detay Kartı (js/badges.js)
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const BADGE_DEFINITIONS = [
    {
      id: 'first_wave',
      title: 'İlk Dalga',
      icon: 'sparkles',
      requirement: '1+ Atık',
      check: (state) => (state.wasteLibrary || []).length >= 1
    },
    {
      id: 'decade_hunter',
      title: '10 Yıllık Kalıntı Avcısı',
      icon: 'clock',
      requirement: '10+ Yıl Atık',
      check: (state) => (state.wasteLibrary || []).some((w) => (w.estimatedYears || 0) >= 10)
    },
    {
      id: 'metal_detective',
      title: 'Metal Dedektifi',
      icon: 'wrench',
      requirement: 'Metal Atık',
      check: (state) => (state.wasteLibrary || []).some((w) => w.type === 'metal')
    },
    {
      id: 'shore_guardian',
      title: 'Kıyı Koruyucusu',
      icon: 'shield-check',
      requirement: '4+ Atık / Etkinlik',
      check: (state) =>
        (state.wasteLibrary || []).length >= 4 || (state.joinedEventIds || []).length >= 2
    },
    {
      id: 'verified_pro_diver',
      title: 'Onaylı Derin Dalgıç',
      icon: 'anchor',
      requirement: 'Pro Lisans',
      check: () => CoryCore.State.canAccessDeepWater()
    },
    {
      id: 'coop_supporter',
      title: 'Kooperatif Destekçisi',
      icon: 'heart',
      requirement: '1+ Kupon',
      check: (state) => (state.coupons || []).length >= 1
    }
  ];

  let activeSubTab = 'items'; // 'items' | 'badges'
  let previouslyUnlockedIds = null;

  function evaluate(state = CoryCore.State.getState()) {
    return BADGE_DEFINITIONS.map((def) => ({
      ...def,
      unlocked: Boolean(def.check(state))
    }));
  }

  function getUnlockedCount(state = CoryCore.State.getState()) {
    return evaluate(state).filter((b) => b.unlocked).length;
  }

  function setSubTab(tab) {
    activeSubTab = tab === 'badges' ? 'badges' : 'items';

    const btnItems = document.getElementById('tab-col-items');
    const btnBadges = document.getElementById('tab-col-badges');
    const itemsGrid = document.getElementById('collection-grid');
    const badgesGrid = document.getElementById('badges-grid');

    if (btnItems) btnItems.classList.toggle('is-active', activeSubTab === 'items');
    if (btnBadges) btnBadges.classList.toggle('is-active', activeSubTab === 'badges');
    if (itemsGrid) itemsGrid.classList.toggle('is-hidden', activeSubTab !== 'items');
    if (badgesGrid) badgesGrid.classList.toggle('is-hidden', activeSubTab !== 'badges');

    if (activeSubTab === 'badges') {
      renderBadges();
    }
  }

  function renderBadges(state = CoryCore.State.getState()) {
    const evaluated = evaluate(state);
    const unlockedIds = evaluated.filter((b) => b.unlocked).map((b) => b.id);

    // Yeni açılan rozet varsa kutlama bildirimi göster
    if (previouslyUnlockedIds !== null) {
      evaluated.forEach((b) => {
        if (b.unlocked && !previouslyUnlockedIds.includes(b.id)) {
          CoryCore.toast(`Yeni Rozet Açıldı: ${b.title}!`, 'success');
        }
      });
    }
    previouslyUnlockedIds = unlockedIds;

    const countEl = document.getElementById('col-badge-count');
    if (countEl) {
      countEl.textContent = `${unlockedIds.length}/${evaluated.length}`;
    }

    const grid = document.getElementById('badges-grid');
    if (!grid) return;

    grid.innerHTML = evaluated
      .map(
        (b) => `
        <article class="cc-badge-card ${b.unlocked ? 'is-unlocked' : 'is-locked'}">
          <span class="cc-badge-icon-ring">
            <span class="cc-icon cc-icon--lg" data-icon="${b.icon}"></span>
          </span>
          <h3 class="cc-badge-card__title">${b.title}</h3>
          <span class="cc-badge-pill">${b.unlocked ? 'Kazanıldı' : b.requirement}</span>
        </article>
      `
      )
      .join('');

    CoryCore.Icons.hydrateAll(grid);
  }

  /**
   * Dijital Koleksiyon Kartı Detay Modalı
   */
  function openWasteDetail(wasteId) {
    const state = CoryCore.State.getState();
    const item = (state.wasteLibrary || []).find((w) => w.id === wasteId);
    if (!item) return;

    const backdrop = document.getElementById('waste-detail-backdrop');
    const titleEl = document.getElementById('waste-detail-title');
    const bodyEl = document.getElementById('waste-detail-body');
    if (!backdrop || !bodyEl) return;

    if (titleEl) titleEl.textContent = item.title;

    const dateStr = formatDateTr(item.createdAt);

    bodyEl.innerHTML = `
      <div class="cc-detail-hero">
        ${
          item.photoDataUrl
            ? `<img src="${item.photoDataUrl}" alt="${escapeAttr(item.title)}" />`
            : `<span class="cc-icon cc-icon--hero" data-icon="${item.icon || 'sparkles'}"></span>`
        }
        ${item.analyzedByAI ? '<span class="cc-collection-card__ai-tag">AI</span>' : ''}
        <span class="cc-collection-card__age">${item.estimatedYears} Yıl</span>
      </div>

      <div class="cc-detail-grid">
        <div class="cc-detail-tile">
          <span class="cc-detail-tile__label">İstasyon</span>
          <span class="cc-detail-tile__val">${escapeHtml(item.stationName || 'İstanbul')}</span>
        </div>
        <div class="cc-detail-tile">
          <span class="cc-detail-tile__label">Tarih</span>
          <span class="cc-detail-tile__val">${dateStr}</span>
        </div>
        <div class="cc-detail-tile">
          <span class="cc-detail-tile__label">${escapeHtml(item.metricLabel || 'Bilimsel Ölçüm')}</span>
          <span class="cc-detail-tile__val">${escapeHtml(item.metricDisplay || `%${item.metricPercent || 60}`)}</span>
        </div>
        <div class="cc-detail-tile">
          <span class="cc-detail-tile__label">Tür · Su Altı Yaşı</span>
          <span class="cc-detail-tile__val">${escapeHtml(item.typeLabel || 'Atık')} · ${item.estimatedYears} Yıl</span>
        </div>
      </div>

      <div class="cc-detail-reward">
        <span class="cc-icon cc-icon--lg" data-icon="fish"></span>
        <span>+${item.coryCoin} CoryCoin</span>
      </div>
    `;

    backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    CoryCore.Icons.hydrateAll(bodyEl);
  }

  function closeWasteDetail() {
    const backdrop = document.getElementById('waste-detail-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function formatDateTr(iso) {
    try {
      return new Date(iso).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return 'Bugün';
    }
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(text) {
    return escapeHtml(text).replace(/'/g, '&#39;');
  }

  function init() {
    document.getElementById('tab-col-items')?.addEventListener('click', () => setSubTab('items'));
    document.getElementById('tab-col-badges')?.addEventListener('click', () => setSubTab('badges'));

    document.getElementById('waste-detail-close')?.addEventListener('click', closeWasteDetail);
    document.getElementById('waste-detail-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeWasteDetail();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeWasteDetail();
    });

    renderBadges();
  }

  CoryCore.Badges = {
    BADGE_DEFINITIONS,
    evaluate,
    getUnlockedCount,
    setSubTab,
    renderBadges,
    openWasteDetail,
    closeWasteDetail,
    init
  };
})(window);
