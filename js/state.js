/* ==========================================================================
   CoryCore Merkezi Durum Yönetimi (State Store) ve localStorage Kalıcılığı
   Adım 2–4 (QR İstasyon, AI Analiz, CoryAI, Harita, Koleksiyon, Mağaza) Hazır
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

  /**
   * Varsayılan başlangıç durumu ve jüri demosu için hazır kullanıcı
   */
  function createDefaultState() {
    return {
      version: 1,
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
            cleanedItems: 18,
            totalWeightKg: 14.6,
            badgesCount: 4
          },
          createdAt: new Date().toISOString()
        }
      ],
      // Adım 2, 3 ve 4 modülleri için önceden tanımlı veri alanları
      wasteCollection: [],
      stations: [],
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
      return {
        ...defaults,
        ...parsed,
        session: { ...defaults.session, ...(parsed.session || {}) },
        aiContext: { ...defaults.aiContext, ...(parsed.aiContext || {}) },
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : defaults.users
      };
    } catch {
      return createDefaultState();
    }
  }

  function persist(nextState) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Depolama kotası veya gizli mod sınırlaması durumunda bellek içi çalışmaya devam et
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

  /**
   * Kullanıcının güncel yetki ve güvenlik özetini döndürür.
   */
  function getUserAccessSummary(user) {
    if (!user) return null;

    if (user.role === ROLE_TYPES.PRO) {
      if (user.licenseStatus === LICENSE_STATUS.VERIFIED) {
        return {
          roleLabel: 'Profesyonel Dalgıç',
          shortBadge: 'Pro Dalgıç · Onaylı',
          zoneLabel: 'Derin Su & Kıyı Yetkisi',
          level: 'verified',
          title: 'Profesyonel Dalgıç Yetkisi Onaylandı',
          message: 'Dalış lisansınız doğrulandı. Hem güvenli kıyı/sığ sularda hem de sertifikalı derin su istasyonlarında tam yetkiyle işlem yapabilirsiniz.'
        };
      }
      return {
        roleLabel: 'Profesyonel Dalgıç',
        shortBadge: 'Pro Dalgıç · Onay Bekliyor',
        zoneLabel: 'Yalnızca Kıyı / Sığ Su',
        level: 'pending',
        title: 'Lisans Doğrulaması Bekleniyor',
        message: 'Lisans Doğrulaması Bekleniyor (En geç 3 iş günü — Şu an yalnızca kıyı/sığ su yetkisi aktif)'
      };
    }

    return {
      roleLabel: 'Amatör Toplayıcı',
      shortBadge: 'Amatör · Kıyı & Magnet',
      zoneLabel: 'Kıyı & Sığ Su Alanları',
      level: 'amateur',
      title: 'Amatör Toplayıcı Yetkisi Aktif',
      message: 'Güvenli kıyı şeridi, iskele çevresi ve sığ su alanlarında magnet fishing ve kıyı temizliği yapabilirsiniz.'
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

  function reloadFromStorage() {
    state = loadState();
    state.lastSyncedAt = new Date().toISOString();
    persist(state);
    notify();
    return state;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  CoryCore.State = {
    STORAGE_KEY,
    ROLE_TYPES,
    LICENSE_STATUS,
    getState,
    getCurrentUser,
    getUserAccessSummary,
    setState,
    updateCurrentUser,
    reloadFromStorage,
    subscribe
  };
})(window);
