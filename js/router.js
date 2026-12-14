/* ==========================================================================
   CoryCore SPA Sekme Yönlendiricisi (Router)
   5 Sol Menü Sekmesi Arasında Sayfa Yenilenmeden Geçiş ve Hook Sistemi
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const VALID_TABS = ['home', 'map', 'community', 'collection', 'shop'];

  const TAB_META = {
    home: { label: 'Ana Sayfa', title: 'CoryCore — Ana Sayfa' },
    map: { label: 'Haritalar', title: 'CoryCore — En Yakın İstasyonlar' },
    community: { label: 'Etkinlikler', title: 'CoryCore — Etkinlikler & Topluluk' },
    collection: { label: 'Koleksiyon', title: 'CoryCore — Atık Kütüphanesi' },
    shop: { label: 'Mağaza', title: 'CoryCore — Mağaza & Kooperatifler' }
  };

  // Adım 2–4 modüllerinin sekme açıldığında tetiklenebilmesi için kanca haritası
  const tabHooks = new Map();

  function registerTabHook(tabName, callback) {
    if (!VALID_TABS.includes(tabName) || typeof callback !== 'function') return;
    if (!tabHooks.has(tabName)) {
      tabHooks.set(tabName, new Set());
    }
    tabHooks.get(tabName).add(callback);
  }

  function getTabFromHash() {
    const hash = (global.location.hash || '').replace('#', '').trim().toLowerCase();
    return VALID_TABS.includes(hash) ? hash : null;
  }

  function renderActiveTab(tabName) {
    const targetTab = VALID_TABS.includes(tabName) ? tabName : 'home';

    // Sayfa bölümlerini değiştir
    document.querySelectorAll('[data-page]').forEach((section) => {
      const isMatch = section.getAttribute('data-page') === targetTab;
      section.classList.toggle('is-hidden', !isMatch);
    });

    // Sol menü (ve mobil alt menü) aktif durumlarını güncelle
    document.querySelectorAll('[data-nav-item]').forEach((item) => {
      const isMatch = item.getAttribute('data-nav-item') === targetTab;
      item.classList.toggle('is-active', isMatch);
      const btn = item.querySelector('.cc-nav-btn');
      if (btn) {
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
      }
    });

    const meta = TAB_META[targetTab];
    if (meta) {
      document.title = meta.title;
    }

    // Sekme kancalarını çalıştır
    const hooks = tabHooks.get(targetTab);
    if (hooks) {
      hooks.forEach((fn) => fn(targetTab));
    }
  }

  function navigate(tabName, options = {}) {
    const targetTab = VALID_TABS.includes(tabName) ? tabName : 'home';
    const { updateHash = true, silent = false } = options;

    CoryCore.State.setState({ activeTab: targetTab });
    renderActiveTab(targetTab);

    if (updateHash && global.location.hash !== `#${targetTab}`) {
      try {
        global.history.replaceState(null, '', `#${targetTab}`);
      } catch {
        global.location.hash = targetTab;
      }
    }

    if (!silent) {
      global.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function init() {
    document.querySelectorAll('[data-nav-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav-target');
        navigate(target);
      });
    });

    global.addEventListener('hashchange', () => {
      const hashTab = getTabFromHash();
      if (hashTab && CoryCore.State.getCurrentUser()) {
        navigate(hashTab, { updateHash: false });
      }
    });

    const initialTab = getTabFromHash() || CoryCore.State.getState().activeTab || 'home';
    renderActiveTab(initialTab);
  }

  CoryCore.Router = {
    VALID_TABS,
    TAB_META,
    init,
    navigate,
    renderActiveTab,
    registerTabHook
  };
})(window);
