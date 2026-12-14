/* ==========================================================================
   CoryCore Merkezi Durum Yönetimi (State Store) ve localStorage Kalıcılığı
   Adım 2: wasteLibrary, Akıllı İstasyonlar ve Reaktif Bakiye Güncellemesi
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

  const DEFAULT_STATIONS = [
    { id: 'st_kadikoy_04', name: 'Kadıköy Sahil #04', district: 'Kadıköy', zone: 'shallow', zoneLabel: 'Kıyı · Sığ Su' },
    { id: 'st_karakoy_02', name: 'Karaköy İskele #02', district: 'Beyoğlu', zone: 'shallow', zoneLabel: 'Kıyı · Sığ Su' },
    { id: 'st_besiktas_07', name: 'Beşiktaş Sahil #07', district: 'Beşiktaş', zone: 'shallow', zoneLabel: 'Kıyı · Sığ Su' },
    { id: 'st_adalar_11', name: 'Adalar Dalış #11', district: 'Adalar', zone: 'deep', zoneLabel: 'Derin Su · Pro' },
    { id: 'st_sariyer_15', name: 'Sarıyer Boğaz #15', district: 'Sarıyer', zone: 'deep', zoneLabel: 'Derin Su · Pro' }
  ];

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
        photoDataUrl: '',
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
        stationName: 'Karaköy İskele #02',
        metricLabel: 'Oksit / Pas',
        metricPercent: 68,
        metricDisplay: '3.4 mm',
        estimatedYears: 19,
        coryCoin: 209,
        photoDataUrl: '',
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
        photoDataUrl: '',
        analyzedByAI: false,
        createdAt: '2026-12-13T16:15:00.000Z'
      }
    ];
  }

  function createDefaultState() {
    return {
      version: 2,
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
      communityEvents: [],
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

      // Eski wasteCollection kaydını wasteLibrary alanına geçir
      const existingLibrary = Array.isArray(parsed.wasteLibrary)
        ? parsed.wasteLibrary
        : (Array.isArray(parsed.wasteCollection) && parsed.wasteCollection.length > 0
          ? parsed.wasteCollection
          : defaults.wasteLibrary);

      return {
        ...defaults,
        ...parsed,
        version: 2,
        session: { ...defaults.session, ...(parsed.session || {}) },
        aiContext: { ...defaults.aiContext, ...(parsed.aiContext || {}) },
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : defaults.users,
        stations: Array.isArray(parsed.stations) && parsed.stations.length > 0 ? parsed.stations : DEFAULT_STATIONS,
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

  /**
   * Yeni atık kaydını wasteLibrary'ye ekler ve CoryCoin bakiyesini canlı günceller.
   */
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

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  CoryCore.State = {
    STORAGE_KEY,
    ROLE_TYPES,
    LICENSE_STATUS,
    DEFAULT_STATIONS,
    getState,
    getCurrentUser,
    canAccessDeepWater,
    getUserAccessSummary,
    setState,
    updateCurrentUser,
    addWasteItem,
    subscribe
  };
})(window);
