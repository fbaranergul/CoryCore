/* ==========================================================================
   CoryAI Akıllı Bölge & Hedef Ürün Öneri Motoru (js/recommendations.js)
   wasteLibrary + Aktif Dalış Rolü + Geçmiş İstasyonlara Göre Canlı Öneri
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const WASTE_LABELS = {
    plastic: 'Plastik',
    metal: 'Metal',
    wood: 'Ahşap',
    glass: 'Cam',
    line: 'Misina'
  };

  // Topluluk etkinlik bölgeleri -> harita odak koordinatları ve eşleşen kirlilik/istasyon noktası
  const REGION_LOOKUP = {
    'Kadıköy': { lat: 40.9906, lng: 29.0235, zoneId: 'pz_kadikoy', stationId: 'st_kadikoy_04' },
    'Karaköy / Haliç': { lat: 41.0285, lng: 28.958, zoneId: 'pz_halic', stationId: 'st_karakoy_02' },
    'Beşiktaş': { lat: 41.0418, lng: 29.0075, zoneId: 'pz_besiktas', stationId: 'st_besiktas_07' },
    'Zeytinburnu': { lat: 40.9862, lng: 28.9052, zoneId: 'pz_zeytinburnu', stationId: 'st_zeytinburnu_09' },
    'Büyükçekmece': { lat: 41.0165, lng: 28.5842, zoneId: 'pz_buyukcekmece', stationId: 'st_buyukcekmece_12' },
    'Adalar': { lat: 40.8695, lng: 29.1275, zoneId: 'pz_adalar', stationId: 'st_adalar_11' },
    'Sarıyer': { lat: 41.1672, lng: 29.0572, zoneId: 'pz_sariyer', stationId: 'st_sariyer_15' }
  };

  const TARGET_CATALOG = {
    metal: [
      { title: 'Paslı Demir / Çapa', icon: 'wrench', badge: '+260', action: 'waste' },
      { title: 'Neodimyum Mıknatıs', icon: 'anchor', badge: 'Kıyı Seti', action: 'shop' },
      { title: 'Kooperatif Eldiven', icon: 'shopping-cart', badge: '450', action: 'shop' }
    ],
    plastic: [
      { title: 'Eski PET · FTIR', icon: 'cup-soda', badge: '+340', action: 'waste' },
      { title: 'Kıyı Toplama Filesi', icon: 'shopping-cart', badge: '380', action: 'shop' },
      { title: 'Geri Dönüşüm Kuponu', icon: 'fish', badge: 'Mağaza', action: 'shop' }
    ],
    line: [
      { title: 'Hayalet Ağ & Misina', icon: 'scissors', badge: '+410', action: 'waste' },
      { title: 'Su Altı Ağ Kesici', icon: 'anchor', badge: 'Pro Ekipman', action: 'shop' },
      { title: 'Kooperatif Çanta', icon: 'shopping-cart', badge: '520', action: 'shop' }
    ],
    wood: [
      { title: 'İskele Tahtası', icon: 'trees', badge: '+185', action: 'waste' },
      { title: 'Kıyı Kıskacı', icon: 'wrench', badge: 'Kıyı Seti', action: 'shop' },
      { title: 'Yerel Kooperatif', icon: 'shopping-cart', badge: '300', action: 'shop' }
    ],
    glass: [
      { title: 'Matlaşmış Cam Şişe', icon: 'wine', badge: '+230', action: 'waste' },
      { title: 'Kesilmez Eldiven', icon: 'shield-check', badge: 'Güvenlik', action: 'shop' },
      { title: 'Kooperatif İndirim', icon: 'shopping-cart', badge: '350', action: 'shop' }
    ]
  };

  /**
   * Kullanıcının koleksiyonunu ve rolünü analiz eder
   */
  function analyzeUserProfile(state) {
    const library = state.wasteLibrary || [];
    const allowDeep = CoryCore.State.canAccessDeepWater();

    const typeCounts = {};
    const visitedStationIds = new Set();
    const visitedRegions = new Set();

    library.forEach((item) => {
      const t = item.type || 'plastic';
      typeCounts[t] = (typeCounts[t] || 0) + 1;
      if (item.stationId) visitedStationIds.add(item.stationId);
      if (item.stationName) {
        Object.keys(REGION_LOOKUP).forEach((reg) => {
          const shortKey = reg.split('/')[0].trim().toLowerCase();
          if (item.stationName.toLowerCase().includes(shortKey)) {
            visitedRegions.add(reg);
          }
        });
      }
    });

    let topType = allowDeep ? 'line' : 'metal';
    let topCount = -1;
    Object.entries(typeCounts).forEach(([t, count]) => {
      if (count > topCount) {
        topType = t;
        topCount = count;
      }
    });

    return {
      topType,
      topTypeLabel: WASTE_LABELS[topType] || 'Plastik',
      visitedStationIds,
      visitedRegions,
      allowDeep,
      totalCollected: library.length
    };
  }

  /**
   * Kaşifin toplama geçmişi ve kullanıcı rolüne göre Topluluk Etkinliklerinden
   * en uygun dalış / temizlik noktasını seçer (Ana Sayfa "Sana Özel Dalış Noktası")
   */
  function recommendDiveEvent(state = CoryCore.State.getState()) {
    const profile = analyzeUserProfile(state);
    const events = state.communityEvents || [];
    const joinedIds = state.joinedEventIds || [];

    // Güvenlik Kuralı: Amatör veya onaysız Pro yalnızca Sığ Su / Amatör Açık etkinlikleri görür
    const eligible = events.filter((evt) => profile.allowDeep || evt.roleScope !== 'pro');
    if (eligible.length === 0) return null;

    const scored = eligible
      .map((evt) => {
        let score = 10;
        const reasons = [];
        const isJoined = joinedIds.includes(evt.id);

        if (evt.wasteType === profile.topType) {
          score += 45;
          reasons.push(`${profile.topTypeLabel} Geçmişin`);
        }

        if (profile.visitedRegions.has(evt.region)) {
          score += 24;
          reasons.push('Tanıdık Bölge');
        }

        if (profile.allowDeep && evt.roleScope === 'pro') {
          score += 28;
          reasons.push('Pro Derin Su');
        }

        if (!isJoined) {
          score += 14;
        }

        if (evt.kind === 'event') {
          score += 8;
        }

        const spot = REGION_LOOKUP[evt.region] || REGION_LOOKUP['Kadıköy'];
        return {
          event: evt,
          score,
          isJoined,
          matchReason: reasons[0] || (evt.roleScope === 'pro' ? 'Pro Dalgıç' : 'Sığ Su Uygun'),
          roleLabel: evt.roleScope === 'pro' ? 'Pro Dalgıç' : 'Sığ Su',
          lat: spot.lat,
          lng: spot.lng,
          zoneId: spot.zoneId,
          stationId: spot.stationId
        };
      })
      .sort((a, b) => b.score - a.score);

    return scored[0] || null;
  }

  /**
   * Rol ve geçmiş koleksiyona göre en uyumlu 3 İstanbul bölgesini skorlar
   */
  function computeRecommendations(state) {
    const profile = analyzeUserProfile(state);
    const zones = state.pollutionZones || CoryCore.State.DEFAULT_POLLUTION_ZONES;

    const safeZones = zones.filter((z) => profile.allowDeep || z.zone !== 'deep');

    const scored = safeZones
      .map((z) => {
        let score = Math.round((z.intensity || 0.5) * 25);
        let reasonTag = z.dominantLabel;

        if (z.dominantWaste === profile.topType) {
          score += 45;
          reasonTag = `Benzer ${profile.topTypeLabel}`;
        }
        if (!profile.visitedStationIds.has(z.stationId)) {
          score += 18;
        }
        if (profile.allowDeep && z.zone === 'deep') {
          score += 30;
          reasonTag = `Derin Su · ${z.dominantLabel}`;
        }

        const estCoin = CoryCore.Waste
          ? CoryCore.Waste.calculateScientificScore(z.dominantWaste, Math.min(95, Math.round((z.avgAge / 30) * 100))).coryCoin
          : 220;

        return {
          ...z,
          score,
          reasonTag,
          estCoin
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const targets = TARGET_CATALOG[profile.topType] || TARGET_CATALOG.plastic;

    return {
      profile,
      regions: scored,
      targets
    };
  }

  function render(state = CoryCore.State.getState()) {
    const container = document.getElementById('coryai-panel');
    if (!container) return;

    const { profile, regions, targets } = computeRecommendations(state);
    const roleTag = profile.allowDeep ? 'Pro Dalgıç · Derin & Kıyı' : 'Kıyı & Magnet Fishing';

    container.innerHTML = `
      <div class="cc-coryai-header">
        <span class="cc-coryai-brand">
          <span class="cc-icon cc-icon--sm" data-icon="sparkles"></span>
          <span>CoryAI Öneri</span>
        </span>
        <span class="cc-coryai-profile-pill">${roleTag} · Baskın: ${profile.topTypeLabel}</span>
      </div>

      <div class="cc-coryai-grid">
        ${regions
          .map(
            (r) => `
          <button type="button" class="cc-rec-card cc-fill cc-fill--ink" data-fly-zone="${r.id}">
            <div class="cc-rec-card__head">
              <span class="cc-rec-card__title">${escapeHtml(r.name)}</span>
              <span class="cc-rec-card__badge">~${r.avgAge} Yıl</span>
            </div>
            <div class="cc-rec-card__meta">
              <span class="cc-rec-card__tag">${escapeHtml(r.reasonTag)}</span>
              <span class="cc-rec-card__tag">
                <span class="cc-icon cc-icon--xs" data-icon="fish"></span>
                <span>+${r.estCoin}</span>
              </span>
            </div>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="cc-coryai-targets">
        ${targets
          .map(
            (t) => `
          <button type="button" class="cc-target-card cc-fill cc-fill--green" data-target-action="${t.action}">
            <span class="cc-target-card__left">
              <span class="cc-icon cc-icon--md" data-icon="${t.icon}"></span>
              <span class="cc-target-card__name">${escapeHtml(t.title)}</span>
            </span>
            <span class="cc-target-card__val">${escapeHtml(t.badge)}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-fly-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zoneId = btn.getAttribute('data-fly-zone');
        CoryCore.Map?.flyToZone(zoneId);
      });
    });

    container.querySelectorAll('[data-target-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-target-action');
        if (action === 'waste') {
          CoryCore.Waste?.openModal();
        } else {
          CoryCore.Router?.navigate('shop');
        }
      });
    });

    CoryCore.Icons.hydrateAll(container);
    CoryCore.CursorFill?.bindAll(container);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  CoryCore.Recommendations = {
    REGION_LOOKUP,
    analyzeUserProfile,
    computeRecommendations,
    recommendDiveEvent,
    render
  };
})(window);
