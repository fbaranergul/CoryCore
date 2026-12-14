/* ==========================================================================
   CoryCore SketchyIcons Yükleyici (@sketchyicons/static CDN + Önbellek)
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const CDN_BASE = 'https://cdn.jsdelivr.net/npm/@sketchyicons/static@latest/icons';
  const svgCache = new Map();
  const pendingRequests = new Map();

  // Çevrimdışı veya ağ kesintisi durumunda arayüzün kırılmaması için temiz yedek SVG'ler
  const FALLBACK_SVGS = {
    house: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6.5h5V21"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5z"/><path d="M9 4v13.5"/><path d="M15 6.5V20"/></svg>',
    'message-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.7 8.7 0 0 1-3.8-.9L3 21l1.9-5.4A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5h4v14H4z"/><path d="M10 19V5h4v14h-4z"/><path d="M16 5.5l4.5 13-3.2 1.1-4.5-13L16 5.5z"/></svg>',
    'shopping-cart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 4h3l2.2 11h10.8l2-7.5H6.2"/></svg>',
    fish: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c3-5 8.5-6 13.5 0-5 6-10.5 5-13.5 0z"/><path d="M6.5 12L3 8.5v7L6.5 12z"/><circle cx="15.5" cy="11.5" r="0.8" fill="currentColor"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/></svg>',
    'user-plus': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8" r="3.8"/><path d="M3 19.5a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6"/><path d="M16 11h6"/></svg>',
    'log-in': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/><path d="M10 16l4-4-4-4"/><path d="M14 12H3"/></svg>',
    'log-out': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M16 16l4-4-4-4"/><path d="M20 12H9"/></svg>',
    'refresh-cw': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4v5h-5"/><path d="M3 20v-5h5"/><path d="M20.4 9A9 9 0 0 0 5.6 5.6L3 9"/><path d="M3.6 15a9 9 0 0 0 14.8 3.4L21 15"/></svg>',
    'shield-check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    'shield-alert': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="M12 8v4"/><circle cx="12" cy="15.5" r="0.7" fill="currentColor"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8-4.7-1.7 4.7-1.7L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 14l-1.5 7 5-2.5 5 2.5-1.5-7"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
    waves: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>',
    anchor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2.2"/><path d="M12 7.8V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M9 11h6"/></svg>'
  };

  /**
   * CDN'den gelen ham SVG metnini güvenli ve currentColor uyumlu hale getirir.
   */
  function normalizeSvg(rawSvg) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg || doc.querySelector('parsererror')) {
      return null;
    }

    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    // Renk mirasını sağlamak için stroke/fill özniteliklerini currentColor yap
    const elements = [svg, ...svg.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse')];
    elements.forEach((el) => {
      const stroke = el.getAttribute('stroke');
      if (stroke && stroke !== 'none') {
        el.setAttribute('stroke', 'currentColor');
      }
      const fill = el.getAttribute('fill');
      if (fill && fill !== 'none' && fill !== 'transparent') {
        el.setAttribute('fill', 'currentColor');
      }
    });

    if (!svg.getAttribute('stroke')) {
      svg.setAttribute('stroke', 'currentColor');
    }

    return svg.outerHTML;
  }

  /**
   * SketchyIcons CDN üzerinden SVG yükler ve önbelleğe alır.
   */
  async function fetchIcon(name) {
    if (svgCache.has(name)) {
      return svgCache.get(name);
    }

    if (pendingRequests.has(name)) {
      return pendingRequests.get(name);
    }

    const request = fetch(`${CDN_BASE}/${encodeURIComponent(name)}.svg`, { mode: 'cors' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        const normalized = normalizeSvg(text);
        if (!normalized) throw new Error('Invalid SVG');
        svgCache.set(name, normalized);
        return normalized;
      })
      .catch(() => {
        const fallback = FALLBACK_SVGS[name] || FALLBACK_SVGS.sparkles;
        svgCache.set(name, fallback);
        return fallback;
      })
      .finally(() => {
        pendingRequests.delete(name);
      });

    pendingRequests.set(name, request);
    return request;
  }

  /**
   * Tek bir DOM öğesine SketchyIcons SVG'sini yerleştirir.
   */
  async function renderIcon(element, nameOverride) {
    if (!element) return;
    const iconName = nameOverride || element.getAttribute('data-icon');
    if (!iconName) return;

    element.setAttribute('data-icon', iconName);
    // İlk boyama sırasında anında görünmesi için yedek varsa koy, ardından CDN sürümüyle güncelle
    if (!element.innerHTML.trim() && FALLBACK_SVGS[iconName]) {
      element.innerHTML = FALLBACK_SVGS[iconName];
    }

    const svgMarkup = await fetchIcon(iconName);
    if (element.getAttribute('data-icon') === iconName) {
      element.innerHTML = svgMarkup;
    }
  }

  /**
   * Belirtilen kök (varsayılan: document) içindeki tüm [data-icon] öğelerini yükler.
   */
  async function hydrateAll(root = document) {
    const nodes = Array.from(root.querySelectorAll('[data-icon]'));
    await Promise.all(nodes.map((node) => renderIcon(node)));
  }

  CoryCore.Icons = {
    CDN_BASE,
    fetchIcon,
    renderIcon,
    hydrateAll
  };
})(window);
