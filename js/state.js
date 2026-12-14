/* ==========================================================================
   CoryCore Merkezi Durum Yönetimi (State Store) ve localStorage Kalıcılığı
   Adım 3: İstanbul İstasyonları, Kirlilik Yoğunluğu, Etkinlikler & Katılım
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const STORAGE_KEY = 'corycore_state_v1';

  const ROLE_TYPES = {
    AMATEUR: 'amateur',
    PRO: 'pro'
  };

  const LICENSE_STATUS = {
    NONE: 'none',
    PENDING: 'pending',
    VERIFIED: 'verified'
  };

  // İstanbul Akıllı İstasyonları (Gerçek koordinatlar + doluluk + baskın atık)
  const DEFAULT_STATIONS = [
    {
      id: 'st_kadikoy_04',
      name: 'Kadıköy Sahil #04',
      district: 'Kadıköy',
      lat: 40.9906,
      lng: 29.0235,
      zone: 'shallow',
      zoneLabel: 'Kıyı / Sığ Su',
      fillRate: 62,
      dominantWaste: 'metal',
      dominantLabel: 'Metal & Plastik',
      avgAge: 14
    },
    {
      id: 'st_karakoy_02',
      name: 'Karaköy Rıhtım #02',
      district: 'Beyoğlu',
      lat: 41.0226,
      lng: 28.9765,
      zone: 'shallow',
      zoneLabel: 'Kıyı / Sığ Su',
      fillRate: 78,
      dominantWaste: 'metal',
      dominantLabel: 'Yoğun Metal',
      avgAge: 21
    },
    {
      id: 'st_besiktas_07',
      name: 'Beşiktaş Sahil #07',
      district: 'Beşiktaş',
      lat: 41.0418,
      lng: 29.0075,
      zone: 'shallow',
      zoneLabel: 'Kıyı / Sığ Su',
      fillRate: 48,
      dominantWaste: 'plastic',
      dominantLabel: 'Plastik & Cam',
      avgAge: 15
    },
    {
      id: 'st_zeytinburnu_09',
      name: 'Zeytinburnu Kıyı #09',
      district: 'Zeytinburnu',
      lat: 40.9862,
      lng: 28.9052,
      zone: 'shallow',
      zoneLabel: 'Kıyı / Sığ Su',
      fillRate: 71,
      dominantWaste: 'plastic',
      dominantLabel: 'Yoğun Plastik',
      avgAge: 22
    },
    {
      id: 'st_buyukcekmece_12',
      name: 'Büyükçekmece Sahil #12',
      district: 'Büyükçekmece',
      lat: 41.0165,
      lng: 28.5842,
      zone: 'shallow',
      zoneLabel: 'Kıyı / Sığ Su',
      fillRate: 54,
      dominantWaste: 'line',
      dominantLabel: 'Plastik & Misina',
      avgAge: 17
    },
    {
      id: 'st_adalar_11',
      name: 'Adalar Dalış #11',
      district: 'Adalar',
      lat: 40.8695,
      lng: 29.1275,
      zone: 'deep',
      zoneLabel: 'Derin Su',
      fillRate: 41,
      dominantWaste: 'line',
      dominantLabel: 'Hayalet Ağ & Misina',
      avgAge: 26
    },
    {
      id: 'st_sariyer_15',
      name: 'Sarıyer Boğaz #15',
      district: 'Sarıyer',
      lat: 41.1672,
      lng: 29.0572,
      zone: 'deep',
      zoneLabel: 'Derin Su',
      fillRate: 35,
      dominantWaste: 'plastic',
      dominantLabel: 'Derin Plastik & Metal',
      avgAge: 24
    }
  ];

  // Bölgesel Kirlilik Yoğunluğu Noktaları (Heatmap + Tıklanabilir Bölgeler)
  const DEFAULT_POLLUTION_ZONES = [
    {
      id: 'pz_halic',
      name: 'Haliç Kıyısı',
      lat: 41.0285,
      lng: 28.958,
      severity: 'critical',
      severityLabel: 'Kritik',
      intensity: 0.96,
      radius: 1700,
      dominantWaste: 'metal',
      dominantLabel: 'Yoğun Metal',
      avgAge: 22,
      zone: 'shallow',
      stationId: 'st_karakoy_02'
    },
    {
      id: 'pz_zeytinburnu',
      name: 'Zeytinburnu Sahil',
      lat: 40.9862,
      lng: 28.9052,
      severity: 'critical',
      severityLabel: 'Kritik',
      intensity: 0.9,
      radius: 1600,
      dominantWaste: 'plastic',
      dominantLabel: 'Plastik & Ambalaj',
      avgAge: 21,
      zone: 'shallow',
      stationId: 'st_zeytinburnu_09'
    },
    {
      id: 'pz_buyukcekmece',
      name: 'Büyükçekmece Koyu',
      lat: 41.0165,
      lng: 28.5842,
      severity: 'high',
      severityLabel: 'Yüksek',
      intensity: 0.8,
      radius: 2100,
      dominantWaste: 'line',
      dominantLabel: 'Plastik & Misina',
      avgAge: 17,
      zone: 'shallow',
      stationId: 'st_buyukcekmece_12'
    },
    {
      id: 'pz_adalar',
      name: 'Büyükada Güney',
      lat: 40.858,
      lng: 29.126,
      severity: 'high',
      severityLabel: 'Yüksek',
      intensity: 0.84,
      radius: 1900,
      dominantWaste: 'line',
      dominantLabel: 'Hayalet Ağ',
      avgAge: 26,
      zone: 'deep',
      stationId: 'st_adalar_11'
    },
    {
      id: 'pz_kadikoy',
      name: 'Kadıköy Kurbağalıdere',
      lat: 40.9865,
      lng: 29.0335,
      severity: 'high',
      severityLabel: 'Yüksek',
      intensity: 0.78,
      radius: 1500,
      dominantWaste: 'metal',
      dominantLabel: 'Metal & Ahşap',
      avgAge: 15,
      zone: 'shallow',
      stationId: 'st_kadikoy_04'
    },
    {
      id: 'pz_sariyer',
      name: 'Sarıyer Açıkları',
      lat: 41.1672,
      lng: 29.0572,
      severity: 'medium',
      severityLabel: 'Orta',
      intensity: 0.64,
      radius: 1800,
      dominantWaste: 'plastic',
      dominantLabel: 'Sürüklenen Plastik',
      avgAge: 24,
      zone: 'deep',
      stationId: 'st_sariyer_15'
    },
    {
      id: 'pz_besiktas',
      name: 'Beşiktaş İskele',
      lat: 41.0418,
      lng: 29.0075,
      severity: 'medium',
      severityLabel: 'Orta',
      intensity: 0.58,
      radius: 1300,
      dominantWaste: 'glass',
      dominantLabel: 'Cam & Plastik',
      avgAge: 14,
      zone: 'shallow',
      stationId: 'st_besiktas_07'
    },
    {
      id: 'pz_bebek',
      name: 'Bebek Sahil',
      lat: 41.0766,
      lng: 29.0434,
      severity: 'low',
      severityLabel: 'Düşük',
      intensity: 0.34,
      radius: 1200,
      dominantWaste: 'wood',
      dominantLabel: 'Kıyı Ahşap & Cam',
      avgAge: 6,
      zone: 'shallow',
      stationId: 'st_besiktas_07'
    }
  ];

  function createSeedEvents() {
    return [
      {
        id: 'evt_kadikoy_magnet',
        kind: 'event',
        title: 'Kadıköy Sahil Magnet Buluşması',
        region: 'Kadıköy',
        dateTime: '20 Ara · 10:00',
        participants: 24,
        roleScope: 'amateur',
        bonusCoin: 150,
        wasteType: 'metal'
      },
      {
        id: 'evt_halic_metal',
        kind: 'event',
        title: 'Haliç Kıyı Metal Temizliği',
        region: 'Karaköy / Haliç',
        dateTime: '22 Ara · 09:30',
        participants: 19,
        roleScope: 'amateur',
        bonusCoin: 180,
        wasteType: 'metal'
      },
      {
        id: 'evt_adalar_ghostnet',
        kind: 'event',
        title: 'Büyükada Hayalet Ağ Dalışı',
        region: 'Adalar',
        dateTime: '24 Ara · 08:30',
        participants: 11,
        roleScope: 'pro',
        bonusCoin: 420,
        wasteType: 'line'
      },
      {
        id: 'evt_buyukcekmece_shore',
        kind: 'event',
        title: 'Büyükçekmece Kıyı Gönüllüleri',
        region: 'Büyükçekmece',
        dateTime: '27 Ara · 11:00',
        participants: 31,
        roleScope: 'amateur',
        bonusCoin: 160,
        wasteType: 'plastic'
      },
      {
        id: 'evt_sariyer_deep',
        kind: 'event',
        title: 'Sarıyer Boğaz Dip Taraması',
        region: 'Sarıyer',
        dateTime: '29 Ara · 09:00',
        participants: 8,
        roleScope: 'pro',
        bonusCoin: 380,
        wasteType: 'plastic'
      }
    ];
  }

  const SEED_WASTE_PHOTOS = {
    wst_seed_1: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=640&q=80',
    wst_seed_2: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=640&q=80',
    wst_seed_3: 'https://images.unsplash.com/photo-1484291470158-b8f8d608850d?auto=format&fit=crop&w=640&q=80'
  };

  function createSeedWasteLibrary() {
    return [
      {
        id: 'wst_seed_1',
        title: 'Yosunlu PET Şişe',
        type: 'plastic',
        typeLabel: 'Plastik',
        icon: 'cup-soda',
        stationId: 'st_kadikoy_04',
        stationName: 'Kadıköy Sahil #04',
        metricLabel: 'FTIR / Karbonil',
        metricPercent: 74,
        metricDisplay: '0.74 CI',
        estimatedYears: 26,
        coryCoin: 326,
        photoDataUrl: SEED_WASTE_PHOTOS.wst_seed_1,
        analyzedByAI: true,
        createdAt: '2026-12-10T10:20:00.000Z'
      },
      {
        id: 'wst_seed_2',
        title: 'Paslı Demir Parça',
        type: 'metal',
        typeLabel: 'Metal',
        icon: 'wrench',
        stationId: 'st_karakoy_02',
        stationName: 'Karaköy Rıhtım #02',
        metricLabel: 'Oksit / Pas',
        metricPercent: 68,
        metricDisplay: '3.4 mm',
        estimatedYears: 19,
        coryCoin: 209,
        photoDataUrl: SEED_WASTE_PHOTOS.wst_seed_2,
        analyzedByAI: true,
        createdAt: '2026-12-12T14:40:00.000Z'
      },
      {
        id: 'wst_seed_3',
        title: 'Eski Balık Misinası',
        type: 'line',
        typeLabel: 'Misina',
        icon: 'scissors',
        stationId: 'st_besiktas_07',
        stationName: 'Beşiktaş Sahil #07',
        metricLabel: 'Tuz Aşınması',
        metricPercent: 60,
        metricDisplay: '%60',
        estimatedYears: 18,
        coryCoin: 289,
        photoDataUrl: SEED_WASTE_PHOTOS.wst_seed_3,
        analyzedByAI: false,
        createdAt: '2026-12-13T16:15:00.000Z'
      }
    ];
  }

  function createDefaultState() {
    return {
      version: 3,
      session: {
        isAuthenticated: false,
        currentUserId: null
      },
      activeTab: 'home',
      users: [
        {
          id: 'usr_demo_cory',
          username: 'deniz_dalgic',
          fullName: 'Deniz Yılmaz',
          email: 'demo@corycore.org',
          password: 'demo',
          role: ROLE_TYPES.PRO,
          licenseStatus: LICENSE_STATUS.PENDING,
          licenseFileName: 'TSSF_CMAS_2Yildiz_Lisans.pdf',
          licenseSubmittedAt: new Date().toISOString(),
          coryCoin: 12345,
          stats: {
            cleanedItems: 3,
            totalWeightKg: 4.8,
            badgesCount: 4
          },
          createdAt: new Date().toISOString()
        }
      ],
      wasteLibrary: createSeedWasteLibrary(),
      stations: DEFAULT_STATIONS,
      pollutionZones: DEFAULT_POLLUTION_ZONES,
      communityEvents: createSeedEvents(),
      joinedEventIds: ['evt_kadikoy_magnet'],
      coupons: [],
      badges: [
        { id: 'bdg_first_step', title: 'İlk Kıyı Temizliği', earned: true },
        { id: 'bdg_magnet', title: 'Magnet Avcısı', earned: true },
        { id: 'bdg_coop', title: 'Yerel Destekçi', earned: true },
        { id: 'bdg_eco_guard', title: 'Su Koruyucusu', earned: true }
      ],
      aiContext: {
        lastAnalysis: null,
        coryAiHistory: []
      },
      lastSyncedAt: new Date().toISOString()
    };
  }

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultState();
        persist(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();

      const rawLibrary = Array.isArray(parsed.wasteLibrary)
        ? parsed.wasteLibrary
        : (Array.isArray(parsed.wasteCollection) && parsed.wasteCollection.length > 0
          ? parsed.wasteCollection
          : defaults.wasteLibrary);

      // Eski boş fotoğraflı örnek kayıtları gerçek stok fotoğraflarla zenginleştir
      const existingLibrary = rawLibrary.map((w) => {
        if (!w.photoDataUrl && SEED_WASTE_PHOTOS[w.id]) {
          return { ...w, photoDataUrl: SEED_WASTE_PHOTOS[w.id] };
        }
        return w;
      });

      // Koordinatsız eski istasyon listesini güncel koordinatlı İstanbul ağıyla yükselt
      const hasCoords = Array.isArray(parsed.stations) && parsed.stations.length >= 6 && typeof parsed.stations[0]?.lat === 'number';
      const stations = hasCoords ? parsed.stations : DEFAULT_STATIONS;

      const hasLowZone = Array.isArray(parsed.pollutionZones) && parsed.pollutionZones.some((z) => z.severity === 'low');
      const pollutionZones = Array.isArray(parsed.pollutionZones) && parsed.pollutionZones.length > 0
        ? (hasLowZone ? parsed.pollutionZones : [...parsed.pollutionZones, DEFAULT_POLLUTION_ZONES[DEFAULT_POLLUTION_ZONES.length - 1]])
        : DEFAULT_POLLUTION_ZONES;

      const communityEvents = Array.isArray(parsed.communityEvents) && parsed.communityEvents.length > 0
        ? parsed.communityEvents
        : createSeedEvents();

      const joinedEventIds = Array.isArray(parsed.joinedEventIds)
        ? parsed.joinedEventIds
        : defaults.joinedEventIds;

      return {
        ...defaults,
        ...parsed,
        version: 3,
        session: { ...defaults.session, ...(parsed.session || {}) },
        aiContext: { ...defaults.aiContext, ...(parsed.aiContext || {}) },
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : defaults.users,
        stations,
        pollutionZones,
        communityEvents,
        joinedEventIds,
        wasteLibrary: existingLibrary
      };
    } catch {
      return createDefaultState();
    }
  }

  function persist(nextState) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Depolama kotası aşılırsa bellek içi devam et
    }
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error('[CoryCore.State] Dinleyici hatası:', err);
      }
    });
  }

  function getState() {
    return state;
  }

  function getCurrentUser() {
    if (!state.session.isAuthenticated || !state.session.currentUserId) {
      return null;
    }
    return state.users.find((u) => u.id === state.session.currentUserId) || null;
  }

  function canAccessDeepWater(user = getCurrentUser()) {
    return Boolean(user && user.role === ROLE_TYPES.PRO && user.licenseStatus === LICENSE_STATUS.VERIFIED);
  }

  function getUserAccessSummary(user) {
    if (!user) return null;

    if (user.role === ROLE_TYPES.PRO) {
      if (user.licenseStatus === LICENSE_STATUS.VERIFIED) {
        return {
          roleLabel: 'Profesyonel Dalgıç',
          shortBadge: 'Pro Dalgıç · Onaylı',
          pillLabel: 'Pro Dalgıç · Derin Su Aktif',
          zoneLabel: 'Derin Su & Kıyı',
          level: 'verified',
          message: 'Lisans Onaylandı — Derin Su & Pro Dalgıç Yetkisi Aktif'
        };
      }
      return {
        roleLabel: 'Profesyonel Dalgıç',
        shortBadge: 'Pro Dalgıç · Onay Bekliyor',
        pillLabel: 'Kıyı / Sığ Su · Lisans Bekliyor',
        zoneLabel: 'Kıyı / Sığ Su',
        level: 'pending',
        message: 'Lisans Doğrulaması Bekleniyor (En geç 3 iş günü — Şu an yalnızca kıyı/sığ su yetkisi aktif)'
      };
    }

    return {
      roleLabel: 'Amatör Toplayıcı',
      shortBadge: 'Amatör · Kıyı & Magnet',
      pillLabel: 'Amatör · Kıyı / Sığ Su',
      zoneLabel: 'Kıyı / Sığ Su',
      level: 'amateur',
      message: 'Amatör Toplayıcı — Kıyı & Sığ Su Yetkisi Aktif'
    };
  }

  function setState(updater) {
    const patch = typeof updater === 'function' ? updater(state) : updater;
    state = {
      ...state,
      ...patch,
      lastSyncedAt: new Date().toISOString()
    };
    persist(state);
    notify();
    return state;
  }

  function updateCurrentUser(updater) {
    const current = getCurrentUser();
    if (!current) return null;

    const patch = typeof updater === 'function' ? updater(current) : updater;
    const updatedUser = { ...current, ...patch };
    const nextUsers = state.users.map((u) => (u.id === current.id ? updatedUser : u));

    setState({ users: nextUsers });
    return updatedUser;
  }

  function addWasteItem(item) {
    const user = getCurrentUser();
    if (!user) return null;

    const record = {
      id: `wst_${Date.now()}`,
      userId: user.id,
      createdAt: new Date().toISOString(),
      ...item
    };

    const nextUsers = state.users.map((u) => {
      if (u.id !== user.id) return u;
      return {
        ...u,
        coryCoin: (u.coryCoin || 0) + (record.coryCoin || 0),
        stats: {
          ...(u.stats || { cleanedItems: 0, totalWeightKg: 0, badgesCount: 1 }),
          cleanedItems: ((u.stats && u.stats.cleanedItems) || 0) + 1
        }
      };
    });

    setState({
      users: nextUsers,
      wasteLibrary: [record, ...(state.wasteLibrary || [])],
      aiContext: {
        ...state.aiContext,
        lastAnalysis: record.analyzedByAI ? record : state.aiContext.lastAnalysis
      }
    });

    return record;
  }

  function toggleJoinEvent(eventId) {
    const target = (state.communityEvents || []).find((e) => e.id === eventId);
    if (!target) return { ok: false, reason: 'not_found' };

    const isJoined = (state.joinedEventIds || []).includes(eventId);

    // Onaysız veya Amatör kullanıcı derin su (Pro) etkinliğine katılamaz
    if (!isJoined && target.roleScope === 'pro' && !canAccessDeepWater()) {
      return { ok: false, reason: 'pro_required' };
    }

    const nextJoined = isJoined
      ? state.joinedEventIds.filter((id) => id !== eventId)
      : [...state.joinedEventIds, eventId];

    const nextEvents = state.communityEvents.map((evt) => {
      if (evt.id !== eventId) return evt;
      return {
        ...evt,
        participants: Math.max(1, (evt.participants || 1) + (isJoined ? -1 : 1))
      };
    });

    setState({
      joinedEventIds: nextJoined,
      communityEvents: nextEvents
    });

    return { ok: true, joined: !isJoined, event: target };
  }

  function createCommunityEvent(payload) {
    const record = {
      id: `evt_${Date.now()}`,
      kind: payload.kind || 'event',
      title: payload.title,
      region: payload.region,
      dateTime: payload.dateTime || 'Yakında',
      participants: 1,
      roleScope: payload.roleScope || 'amateur',
      bonusCoin: payload.kind === 'report' ? 90 : (payload.roleScope === 'pro' ? 320 : 140),
      wasteType: payload.wasteType || 'plastic'
    };

    const nextJoined = [...(state.joinedEventIds || []), record.id];
    const nextEvents = [record, ...(state.communityEvents || [])];

    // Kirlilik ihbarı ise harita yoğunluk noktalarına da ekle
    let nextZones = state.pollutionZones || DEFAULT_POLLUTION_ZONES;
    if (record.kind === 'report' && payload.coords) {
      const wasteLabels = {
        plastic: 'Plastik İhbarı',
        metal: 'Metal İhbarı',
        wood: 'Ahşap İhbarı',
        glass: 'Cam İhbarı',
        line: 'Misina İhbarı'
      };
      nextZones = [
        {
          id: `pz_rep_${Date.now()}`,
          name: `${record.region} (İhbar)`,
          lat: payload.coords.lat,
          lng: payload.coords.lng,
          severity: 'high',
          severityLabel: 'Yeni İhbar',
          intensity: 0.85,
          radius: 1350,
          dominantWaste: record.wasteType,
          dominantLabel: wasteLabels[record.wasteType] || 'Kıyı İhbarı',
          avgAge: 12,
          zone: record.roleScope === 'pro' ? 'deep' : 'shallow',
          stationId: payload.stationId || 'st_kadikoy_04'
        },
        ...nextZones
      ];
    }

    setState({
      communityEvents: nextEvents,
      joinedEventIds: nextJoined,
      pollutionZones: nextZones
    });

    return record;
  }

  function redeemShopItem(item, code) {
    const user = getCurrentUser();
    if (!user) return { ok: false, reason: 'no_user' };
    if ((user.coryCoin || 0) < item.price) {
      return { ok: false, reason: 'insufficient' };
    }

    const coupon = {
      id: `cpn_${Date.now()}`,
      itemId: item.id,
      title: item.title,
      partner: item.partner,
      price: item.price,
      icon: item.icon,
      code,
      createdAt: new Date().toISOString()
    };

    const nextUsers = state.users.map((u) => {
      if (u.id !== user.id) return u;
      return {
        ...u,
        coryCoin: Math.max(0, (u.coryCoin || 0) - item.price)
      };
    });

    setState({
      users: nextUsers,
      coupons: [coupon, ...(state.coupons || [])]
    });

    return { ok: true, coupon };
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  CoryCore.State = {
    STORAGE_KEY,
    ROLE_TYPES,
    LICENSE_STATUS,
    DEFAULT_STATIONS,
    DEFAULT_POLLUTION_ZONES,
    getState,
    getCurrentUser,
    canAccessDeepWater,
    getUserAccessSummary,
    setState,
    updateCurrentUser,
    addWasteItem,
    toggleJoinEvent,
    createCommunityEvent,
    redeemShopItem,
    subscribe
  };
})(window);
