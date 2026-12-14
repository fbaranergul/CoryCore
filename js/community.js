/* ==========================================================================
   CoryCore Etkinlikler & Topluluk Modülü (js/community.js)
   Toplu Temizlik Hareketleri, Rol Güvenliği, Katılım Kalıcılığı & İhbar Modalı
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const REGION_COORDS = {
    Kadıköy: { lat: 40.9906, lng: 29.0235, stationId: 'st_kadikoy_04' },
    'Karaköy / Haliç': { lat: 41.0285, lng: 28.958, stationId: 'st_karakoy_02' },
    Beşiktaş: { lat: 41.0418, lng: 29.0075, stationId: 'st_besiktas_07' },
    Zeytinburnu: { lat: 40.9862, lng: 28.9052, stationId: 'st_zeytinburnu_09' },
    Büyükçekmece: { lat: 41.0165, lng: 28.5842, stationId: 'st_buyukcekmece_12' },
    Adalar: { lat: 40.8695, lng: 29.1275, stationId: 'st_adalar_11' },
    Sarıyer: { lat: 41.1672, lng: 29.0572, stationId: 'st_sariyer_15' }
  };

  let activeFilter = 'all'; // 'all' | 'amateur' | 'pro' | 'joined'
  let createKind = 'event'; // 'event' | 'report'

  function qs(id) {
    return document.getElementById(id);
  }

  function openCreateModal() {
    createKind = 'event';
    syncCreateKindTabs();
    const backdrop = qs('event-modal-backdrop');
    if (backdrop) backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    qs('event-title-input')?.focus();
  }

  function closeCreateModal() {
    const backdrop = qs('event-modal-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function syncCreateKindTabs() {
    const isReport = createKind === 'report';
    qs('tab-kind-event')?.classList.toggle('is-active', !isReport);
    qs('tab-kind-report')?.classList.toggle('is-active', isReport);

    const submitLabel = qs('event-submit-label');
    if (submitLabel) {
      submitLabel.textContent = isReport ? 'İhbarı Yayınla' : 'Etkinliği Yayınla';
    }
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    const title = (qs('event-title-input')?.value || '').trim();
    const region = qs('event-region-select')?.value || 'Kadıköy';
    const dateTime = (qs('event-date-input')?.value || '').trim() || 'Hafta Sonu · 10:00';
    const roleScope = qs('event-role-select')?.value || 'amateur';
    const wasteType = qs('event-waste-select')?.value || 'plastic';

    if (title.length < 3) {
      CoryCore.toast('Lütfen kısa bir başlık girin.', 'warning');
      return;
    }

    const regionInfo = REGION_COORDS[region] || REGION_COORDS.Kadıköy;

    CoryCore.State.createCommunityEvent({
      kind: createKind,
      title,
      region,
      dateTime,
      roleScope,
      wasteType,
      coords: { lat: regionInfo.lat, lng: regionInfo.lng },
      stationId: regionInfo.stationId
    });

    e.target.reset();
    closeCreateModal();
    CoryCore.toast(
      createKind === 'report' ? 'Kirlilik ihbarı haritaya ve akışa eklendi!' : 'Etkinlik oluşturuldu!',
      'success'
    );
  }

  function render(state = CoryCore.State.getState()) {
    const grid = qs('events-grid');
    if (!grid) return;

    const events = state.communityEvents || [];
    const joinedIds = state.joinedEventIds || [];
    const allowDeep = CoryCore.State.canAccessDeepWater();

    const filtered = events.filter((evt) => {
      if (activeFilter === 'amateur') return evt.roleScope === 'amateur';
      if (activeFilter === 'pro') return evt.roleScope === 'pro';
      if (activeFilter === 'joined') return joinedIds.includes(evt.id);
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="cc-placeholder-box" style="grid-column: 1 / -1;">
          <span class="cc-icon cc-icon--xl" data-icon="calendar"></span>
          <span class="cc-placeholder-badge">Etkinlik Bulunamadı</span>
        </div>
      `;
      CoryCore.Icons.hydrateAll(grid);
      return;
    }

    grid.innerHTML = filtered
      .map((evt) => {
        const isJoined = joinedIds.includes(evt.id);
        const isPro = evt.roleScope === 'pro';
        const isLocked = isPro && !allowDeep && !isJoined;
        const isReport = evt.kind === 'report';

        const roleTagClass = isReport
          ? 'cc-event-role-tag--report'
          : isPro
            ? 'cc-event-role-tag--pro'
            : 'cc-event-role-tag--amateur';

        const roleTagText = isReport
          ? 'Kirlilik İhbarı'
          : isPro
            ? 'Pro Dalgıç'
            : 'Amatör Açık';

        const btnClass = isJoined
          ? 'cc-event-join-btn is-joined cc-fill cc-fill--ink'
          : 'cc-event-join-btn cc-fill cc-fill--green';

        const btnIcon = isJoined ? 'check' : isLocked ? 'lock' : 'plus';
        const btnLabel = isJoined ? 'Katıldın' : isLocked ? 'Pro Lisans Gerekli' : 'Katıl';

        return `
          <article class="cc-event-card ${isReport ? 'cc-event-card--report' : ''}">
            <div class="cc-event-card__top">
              <span class="cc-event-role-tag ${roleTagClass}">${roleTagText}</span>
              <span class="cc-event-bonus">
                <span class="cc-icon cc-icon--xs" data-icon="fish"></span>
                <span>+${evt.bonusCoin}</span>
              </span>
            </div>

            <h3 class="cc-event-card__title">${escapeHtml(evt.title)}</h3>

            <div class="cc-event-meta">
              <span class="cc-event-meta__chip">
                <span class="cc-icon cc-icon--xs" data-icon="map-pin"></span>
                <span>${escapeHtml(evt.region)}</span>
              </span>
              <span class="cc-event-meta__chip">
                <span class="cc-icon cc-icon--xs" data-icon="clock"></span>
                <span>${escapeHtml(evt.dateTime)}</span>
              </span>
              <span class="cc-event-meta__chip">
                <span class="cc-icon cc-icon--xs" data-icon="users"></span>
                <span>${evt.participants}</span>
              </span>
            </div>

            <button type="button" class="${btnClass}" data-join-event="${evt.id}">
              <span class="cc-icon cc-icon--sm" data-icon="${btnIcon}"></span>
              <span>${btnLabel}</span>
            </button>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-join-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-join-event');
        const res = CoryCore.State.toggleJoinEvent(id);
        if (!res.ok && res.reason === 'pro_required') {
          CoryCore.toast('Güvenli Sığ Su Koruması: Derin su etkinliği için onaylı Pro Dalgıç lisansı gerekir.', 'warning');
          return;
        }
        if (res.ok) {
          CoryCore.toast(
            res.joined ? `${res.event.title} etkinliğine katıldın!` : 'Katılım iptal edildi.',
            res.joined ? 'success' : 'info'
          );
        }
      });
    });

    CoryCore.Icons.hydrateAll(grid);
    CoryCore.CursorFill?.bindAll(grid);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function init() {
    document.querySelectorAll('[data-event-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-event-filter') || 'all';
        document.querySelectorAll('[data-event-filter]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        render();
      });
    });

    qs('btn-open-create-event')?.addEventListener('click', openCreateModal);
    qs('event-modal-close')?.addEventListener('click', closeCreateModal);
    qs('event-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeCreateModal();
    });

    qs('tab-kind-event')?.addEventListener('click', () => {
      createKind = 'event';
      syncCreateKindTabs();
    });
    qs('tab-kind-report')?.addEventListener('click', () => {
      createKind = 'report';
      syncCreateKindTabs();
    });

    qs('form-create-event')?.addEventListener('submit', handleCreateSubmit);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCreateModal();
    });

    CoryCore.Router.registerTabHook('community', () => render());
    render();
  }

  CoryCore.Community = {
    init,
    render,
    openCreateModal,
    closeCreateModal
  };
})(window);
