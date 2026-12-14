/* ==========================================================================
   CoryCore Mağaza & Kadın Kooperatifleri Ödül Sistemi (js/shop.js)
   Stok Fotoğraflı Vitrin, Canlı CoryCoin Harcama & Dijital Kupon Üretimi
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  function makeFallbackSvg(colorA, colorB, emoji) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${colorA}"/><stop offset="100%" stop-color="${colorB}"/></linearGradient></defs><rect width="400" height="280" fill="url(#g)"/><circle cx="200" cy="130" r="56" fill="#FFFFFF" opacity="0.14"/><text x="200" y="148" text-anchor="middle" font-size="48">${emoji}</text></svg>`
    )}`;
  }

  const SHOP_CATALOG = [
    {
      id: 'shop_kadikoy_coop',
      title: 'Kadıköy Kadın Kooperatifi %25',
      partner: 'Kadın Kooperatifi',
      price: 450,
      prefix: 'KADIN',
      icon: 'heart',
      imageUrl: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#0B4F5C', '#00C8A8', '🏺')
    },
    {
      id: 'shop_sariyer_soap',
      title: 'Sarıyer Doğal Sabun Seti',
      partner: 'Kadın Kooperatifi',
      price: 600,
      prefix: 'SABUN',
      icon: 'sparkles',
      imageUrl: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#0D6B7D', '#12B89A', '🧼')
    },
    {
      id: 'shop_bogaz_tote',
      title: 'Boğaz Kadın Üreticileri Bez Çanta',
      partner: 'Kadın Kooperatifi',
      price: 350,
      prefix: 'CANTA',
      icon: 'shopping-bag',
      imageUrl: 'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#063744', '#0ABAB5', '👜')
    },
    {
      id: 'shop_adalar_jam',
      title: 'Adalar Kadın Emeği Reçel Paketi',
      partner: 'Kadın Kooperatifi',
      price: 520,
      prefix: 'ADALAR',
      icon: 'award',
      imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#0B4F5C', '#24B3A8', '🍯')
    },
    {
      id: 'shop_steel_bottle',
      title: 'Sıfır Atık Çelik Matara',
      partner: 'Sıfır Atık',
      price: 900,
      prefix: 'MATARA',
      icon: 'cup-soda',
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#063744', '#00C8A8', '💧')
    },
    {
      id: 'shop_dive_gear',
      title: 'Dalış Ekipmanı %15 Kuponu',
      partner: 'Dalış Ekipmanı',
      price: 1200,
      prefix: 'DALIS',
      icon: 'anchor',
      imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#063744', '#0D6B7D', '🤿')
    },
    {
      id: 'shop_magnet_kit',
      title: 'Magnet Fishing Seti %20',
      partner: 'Kıyı Ekipmanı',
      price: 850,
      prefix: 'MAGNET',
      icon: 'wrench',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#0B4F5C', '#0ABAB5', '🧲')
    },
    {
      id: 'shop_coral_gift',
      title: 'Deniz Çayırı & Mercan Bağışı',
      partner: 'Doğa Katkısı',
      price: 300,
      prefix: 'MERCAN',
      icon: 'trees',
      imageUrl: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=640&q=80',
      fallbackUrl: makeFallbackSvg('#063744', '#12B89A', '🪸')
    }
  ];

  let activeShopTab = 'catalog';
  let activeCouponCode = '';

  function generateCouponCode(prefix) {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `CORY-${prefix}-${num}`;
  }

  function setShopTab(tab) {
    activeShopTab = tab === 'coupons' ? 'coupons' : 'catalog';

    const btnCatalog = document.getElementById('tab-shop-catalog');
    const btnCoupons = document.getElementById('tab-shop-coupons');
    const catalogGrid = document.getElementById('shop-grid');
    const couponsGrid = document.getElementById('coupons-grid');

    if (btnCatalog) btnCatalog.classList.toggle('is-active', activeShopTab === 'catalog');
    if (btnCoupons) btnCoupons.classList.toggle('is-active', activeShopTab === 'coupons');
    if (catalogGrid) catalogGrid.classList.toggle('is-hidden', activeShopTab !== 'catalog');
    if (couponsGrid) couponsGrid.classList.toggle('is-hidden', activeShopTab !== 'coupons');

    render();
  }

  function handlePurchase(itemId) {
    const item = SHOP_CATALOG.find((i) => i.id === itemId);
    if (!item) return;

    const code = generateCouponCode(item.prefix);
    const res = CoryCore.State.redeemShopItem(item, code);

    if (!res.ok) {
      if (res.reason === 'insufficient') {
        CoryCore.toast(`Yetersiz bakiye (${item.price} CoryCoin gerekli).`, 'warning');
      }
      return;
    }

    openCouponModal(res.coupon);
    CoryCore.toast(`Kupon hazır: ${res.coupon.code}`, 'success');
  }

  function openCouponModal(coupon) {
    activeCouponCode = coupon.code;
    const backdrop = document.getElementById('coupon-modal-backdrop');
    const titleEl = document.getElementById('coupon-modal-title');
    const partnerEl = document.getElementById('coupon-modal-partner');
    const codeEl = document.getElementById('coupon-modal-code');
    const copyLabel = document.getElementById('coupon-copy-label');

    if (titleEl) titleEl.textContent = coupon.title;
    if (partnerEl) partnerEl.textContent = coupon.partner;
    if (codeEl) codeEl.textContent = coupon.code;
    if (copyLabel) copyLabel.textContent = 'Kodu Kopyala';

    if (backdrop) backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCouponModal() {
    const backdrop = document.getElementById('coupon-modal-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  async function copyCode(code, feedbackBtn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = code;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      if (feedbackBtn) {
        const original = feedbackBtn.textContent;
        feedbackBtn.textContent = 'Kopyalandı!';
        setTimeout(() => {
          feedbackBtn.textContent = original;
        }, 1600);
      }
      CoryCore.toast(`${code} kopyalandı!`, 'success');
    } catch {
      CoryCore.toast(`Kod: ${code}`, 'info');
    }
  }

  function render(state = CoryCore.State.getState()) {
    const coupons = state.coupons || [];

    const countEl = document.getElementById('shop-coupon-count');
    if (countEl) countEl.textContent = String(coupons.length);

    const catalogGrid = document.getElementById('shop-grid');
    if (catalogGrid) {
      catalogGrid.innerHTML = SHOP_CATALOG.map(
        (item) => `
        <article class="cc-shop-card">
          <div class="cc-shop-card__top">
            <img
              class="cc-shop-card__photo"
              src="${item.imageUrl}"
              alt="${escapeAttr(item.title)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${item.fallbackUrl}'"
            />
            <div class="cc-shop-card__scrim" aria-hidden="true"></div>
            <span class="cc-shop-card__partner">${item.partner}</span>
            <h3 class="cc-shop-card__title">${item.title}</h3>
          </div>
          <button type="button" class="cc-shop-card__btn cc-fill cc-fill--ink" data-buy-item="${item.id}">
            <span class="cc-icon cc-icon--sm" data-icon="fish"></span>
            <span>${item.price} · Harca</span>
          </button>
        </article>
      `
      ).join('');

      catalogGrid.querySelectorAll('[data-buy-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          handlePurchase(btn.getAttribute('data-buy-item'));
        });
      });

      CoryCore.Icons.hydrateAll(catalogGrid);
      CoryCore.CursorFill?.bindAll(catalogGrid);
    }

    const couponsGrid = document.getElementById('coupons-grid');
    if (couponsGrid) {
      if (coupons.length === 0) {
        couponsGrid.innerHTML = `
          <div class="cc-placeholder-box" style="grid-column: 1 / -1;">
            <span class="cc-icon cc-icon--xl" data-icon="ticket"></span>
            <span class="cc-placeholder-badge">Henüz Kupon Yok</span>
          </div>
        `;
      } else {
        couponsGrid.innerHTML = coupons
          .map(
            (cpn) => `
          <article class="cc-coupon-card">
            <div class="cc-coupon-card__top">
              <span class="cc-coupon-card__title">${escapeHtml(cpn.title)}</span>
              <span class="cc-mini-tag">${escapeHtml(cpn.partner)}</span>
            </div>
            <div class="cc-coupon-code-box">${escapeHtml(cpn.code)}</div>
            <button type="button" class="cc-submit-btn cc-fill cc-fill--green" data-copy-coupon="${escapeAttr(cpn.code)}">
              <span class="cc-icon cc-icon--sm" data-icon="copy"></span>
              <span>Kodu Kopyala</span>
            </button>
          </article>
        `
          )
          .join('');

        couponsGrid.querySelectorAll('[data-copy-coupon]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const labelSpan = btn.querySelector('span:last-child');
            copyCode(btn.getAttribute('data-copy-coupon'), labelSpan);
          });
        });
      }

      CoryCore.Icons.hydrateAll(couponsGrid);
      CoryCore.CursorFill?.bindAll(couponsGrid);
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
    document.getElementById('tab-shop-catalog')?.addEventListener('click', () => setShopTab('catalog'));
    document.getElementById('tab-shop-coupons')?.addEventListener('click', () => setShopTab('coupons'));

    document.getElementById('coupon-modal-close')?.addEventListener('click', closeCouponModal);
    document.getElementById('coupon-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeCouponModal();
    });
    document.getElementById('btn-copy-modal-coupon')?.addEventListener('click', () => {
      copyCode(activeCouponCode, document.getElementById('coupon-copy-label'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCouponModal();
    });

    CoryCore.Router.registerTabHook('shop', () => render());
    render();
  }

  CoryCore.Shop = {
    SHOP_CATALOG,
    setShopTab,
    handlePurchase,
    openCouponModal,
    closeCouponModal,
    render,
    init
  };
})(window);
