/* ==========================================================================
   CoryCore Fareye Duyarlı Dinamik (Cursor-Origin) Arkaplan Dolgu Motoru
   mouseenter / mouseleave koordinatlarına göre --mouse-x, --mouse-y, --fill-size
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const SELECTOR = '.cc-fill';

  function updateOrigin(el, event) {
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Elemanın en uzak köşesine kadar tam kaplama çapını hesapla
    const farthestX = Math.max(x, rect.width - x);
    const farthestY = Math.max(y, rect.height - y);
    const diameter = Math.ceil(Math.hypot(farthestX, farthestY) * 2.15);

    el.style.setProperty('--mouse-x', `${x}px`);
    el.style.setProperty('--mouse-y', `${y}px`);
    el.style.setProperty('--fill-size', `${diameter}px`);
  }

  function bindElement(el) {
    if (!el || el.dataset.ccFillBound === '1') return;
    el.dataset.ccFillBound = '1';

    el.addEventListener('mouseenter', (e) => {
      updateOrigin(el, e);
    });

    el.addEventListener('mouseleave', (e) => {
      updateOrigin(el, e);
    });
  }

  function bindAll(root = document) {
    if (!root || !root.querySelectorAll) return;
    if (root instanceof Element && root.matches(SELECTOR)) {
      bindElement(root);
    }
    root.querySelectorAll(SELECTOR).forEach(bindElement);
  }

  function init() {
    bindAll(document);

    // Dinamik eklenen kart/modal butonlarını otomatik bağla
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) {
              bindAll(node);
            }
          });
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  CoryCore.CursorFill = {
    init,
    bindAll,
    bindElement
  };
})(window);
