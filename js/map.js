/* ==========================================================================
   CoryCore İstanbul İstasyon & Kirlilik Yoğunluğu Haritası (Leaflet.js)
   Görünüm 1: İstasyonlar (map-pin.svg) | Görünüm 2: Kirlilik Heatmap
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  const ISTANBUL_CENTER = [41.0082, 28.9784];
  // assets/ klasöründeki birebir özel kirlilik SVG dosya adları
  const POLLUTION_PIN_URLS = {
    critical: encodeURI('assets/kırmızıKirli.svg'),
    high: encodeURI('assets/turuncuKirli.svg'),
    medium: encodeURI('assets/sarıKirli.svg'),
    low: encodeURI('assets/yesilKirli.svg')
  };

  let mapInstance = null;
  let stationsLayer = null;
  let heatmapLayer = null;
  let pollutionCirclesLayer = null;
  let currentMode = 'stations'; // 'stations' | 'heatmap'
  let needsLayerSync = false;

  function isMapVisible() {
    const el = document.getElementById('istanbul-map');
    return Boolean(el && el.offsetWidth > 0 && el.offsetHeight > 0);
  }

  function ensureMap() {
    const el = document.getElementById('istanbul-map');
    if (!el || typeof global.L === 'undefined' || !isMapVisible()) return null;

    if (!mapInstance) {
      mapInstance = global.L.map(el, {
        center: ISTANBUL_CENTER,
        zoom: 10,
        zoomControl: true
      });

      global.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18
      }).addTo(mapInstance);

      stationsLayer = global.L.layerGroup();
      pollutionCirclesLayer = global.L.layerGroup();

      mapInstance.on('click', closeDrawer);
      renderLayers();
    }

    // Sekme görünür olduktan sonra Leaflet boyutunu senkronize et ve bekleyen katmanları çiz
    setTimeout(() => {
      if (!mapInstance || !isMapVisible()) return;
      mapInstance.invalidateSize();
      if (needsLayerSync) {
        needsLayerSync = false;
        renderLayers();
      }
    }, 80);

    return mapInstance;
  }

  function createPinIcon(isLocked) {
    const lockBadge = isLocked
      ? '<span class="cc-map-pin-lock"><span class="cc-icon cc-icon--xs" data-icon="lock"></span></span>'
      : '';

    return global.L.divIcon({
      className: 'cc-leaflet-pin-icon',
      html: `<div class="cc-map-pin-wrap ${isLocked ? 'is-locked' : ''}"><img src="assets/map-pin.svg" alt="İstasyon" />${lockBadge}</div>`,
      iconSize: [38, 52],
      iconAnchor: [19, 52]
    });
  }

  function renderStationsLayer() {
    if (!mapInstance || !stationsLayer) return;
    stationsLayer.clearLayers();

    const state = CoryCore.State.getState();
    const stations = state.stations || CoryCore.State.DEFAULT_STATIONS;
    const allowDeep = CoryCore.State.canAccessDeepWater();

    stations.forEach((st) => {
      const isLocked = st.zone === 'deep' && !allowDeep;
      const marker = global.L.marker([st.lat, st.lng], {
        icon: createPinIcon(isLocked),
        title: st.name
      });

      marker.on('click', (e) => {
        global.L.DomEvent.stopPropagation(e);
        openStationDrawer(st, isLocked);
      });

      marker.addTo(stationsLayer);
    });

    setTimeout(() => {
      const mapEl = document.getElementById('istanbul-map');
      if (mapEl) CoryCore.Icons.hydrateAll(mapEl);
    }, 30);
  }

  function renderPollutionLayer() {
    if (!mapInstance || !pollutionCirclesLayer) return;
    pollutionCirclesLayer.clearLayers();

    if (heatmapLayer && mapInstance.hasLayer(heatmapLayer)) {
      mapInstance.removeLayer(heatmapLayer);
      heatmapLayer = null;
    }

    const state = CoryCore.State.getState();
    const zones = state.pollutionZones || CoryCore.State.DEFAULT_POLLUTION_ZONES;

    // 1) Gerçek leaflet.heat katmanı (yumuşak termal yayılım)
    if (typeof global.L.heatLayer === 'function') {
      const heatPoints = [];
      zones.forEach((z) => {
        heatPoints.push([z.lat, z.lng, z.intensity]);
        heatPoints.push([z.lat + 0.008, z.lng + 0.009, z.intensity * 0.72]);
        heatPoints.push([z.lat - 0.007, z.lng - 0.008, z.intensity * 0.68]);
        heatPoints.push([z.lat + 0.005, z.lng - 0.01, z.intensity * 0.62]);
      });

      heatmapLayer = global.L.heatLayer(heatPoints, {
        radius: 36,
        blur: 26,
        maxZoom: 13,
        gradient: {
          0.25: '#1AE86D',
          0.55: '#EAB308',
          0.78: '#F97316',
          1.0: '#EF4444'
        }
      });
    }

    // 2) L.divIcon Kirlilik Pin İşaretçisi: Alt katmanda renkli kirlilik SVG + merkezde beyaz CoryCore logosu
    zones.forEach((z) => {
      const iconUrl = POLLUTION_PIN_URLS[z.severity] || POLLUTION_PIN_URLS.high;
      const pollutionIcon = global.L.divIcon({
        className: 'cc-leaflet-pin-icon',
        html: `
          <div class="cc-pollution-pin-wrap">
            <img class="cc-pollution-pin-bg" src="${iconUrl}" alt="${escapeHtml(z.severityLabel)}" />
            <img class="cc-pollution-pin-logo" src="assets/logo.svg" alt="CoryCore" />
          </div>
        `,
        iconSize: [40, 56],
        iconAnchor: [20, 56]
      });

      const marker = global.L.marker([z.lat, z.lng], {
        icon: pollutionIcon,
        title: `${z.name} — ${z.severityLabel}`
      });

      marker.on('click', (e) => {
        global.L.DomEvent.stopPropagation(e);
        openPollutionDrawer(z);
      });

      marker.addTo(pollutionCirclesLayer);
    });
  }

  function renderLayers() {
    if (!mapInstance) return;
    if (!isMapVisible()) {
      needsLayerSync = true;
      return;
    }

    const mapSize = mapInstance.getSize();
    if (!mapSize || mapSize.x === 0 || mapSize.y === 0) {
      mapInstance.invalidateSize();
    }

    renderStationsLayer();
    renderPollutionLayer();

    const legend = document.getElementById('map-heat-legend');

    if (currentMode === 'stations') {
      if (heatmapLayer && mapInstance.hasLayer(heatmapLayer)) mapInstance.removeLayer(heatmapLayer);
      if (mapInstance.hasLayer(pollutionCirclesLayer)) mapInstance.removeLayer(pollutionCirclesLayer);
      if (!mapInstance.hasLayer(stationsLayer)) stationsLayer.addTo(mapInstance);
      if (legend) legend.classList.add('is-hidden');
    } else {
      if (mapInstance.hasLayer(stationsLayer)) mapInstance.removeLayer(stationsLayer);
      const validSize = mapInstance.getSize();
      if (heatmapLayer && validSize && validSize.x > 0 && validSize.y > 0) {
        heatmapLayer.addTo(mapInstance);
      }
      if (!mapInstance.hasLayer(pollutionCirclesLayer)) pollutionCirclesLayer.addTo(mapInstance);
      if (legend) legend.classList.remove('is-hidden');
    }
  }

  function setMode(mode) {
    currentMode = mode === 'heatmap' ? 'heatmap' : 'stations';

    const btnStations = document.getElementById('btn-map-stations');
    const btnHeatmap = document.getElementById('btn-map-heatmap');
    if (btnStations) btnStations.classList.toggle('is-active', currentMode === 'stations');
    if (btnHeatmap) btnHeatmap.classList.toggle('is-active', currentMode === 'heatmap');

    closeDrawer();
    ensureMap();
    renderLayers();
  }

  function openStationDrawer(st, isLocked) {
    const drawer = document.getElementById('map-drawer');
    if (!drawer) return;

    const actionBtnHtml = isLocked
      ? `<button type="button" id="map-drawer-unlock" class="cc-submit-btn cc-fill cc-fill--green">
           <span class="cc-icon cc-icon--sm" data-icon="lock"></span>
           <span>Sığ Su Koruması · Profilde Onayla</span>
         </button>`
      : `<button type="button" id="map-drawer-qr" class="cc-submit-btn cc-fill cc-fill--green">
           <span class="cc-icon cc-icon--sm" data-icon="qr-code"></span>
           <span>QR ile Bağlan</span>
         </button>`;

    drawer.innerHTML = `
      <div class="cc-map-drawer__top">
        <span class="cc-map-drawer__title">${escapeHtml(st.name)}</span>
        <button type="button" id="map-drawer-close" class="cc-modal__close cc-fill cc-fill--ink" aria-label="Kapat">
          <span class="cc-icon cc-icon--xs" data-icon="x"></span>
        </button>
      </div>
      <div class="cc-map-drawer__chips">
        <span class="cc-map-chip ${st.zone === 'deep' ? 'cc-map-chip--dark' : ''}">${st.zoneLabel}</span>
        <span class="cc-map-chip">${escapeHtml(st.dominantLabel)}</span>
        <span class="cc-map-chip">~${st.avgAge} Yıl</span>
      </div>
      <div class="cc-fill-bar-wrap">
        <span class="cc-fill-bar-label">Doluluk %${st.fillRate}</span>
        <div class="cc-fill-bar-track">
          <div class="cc-fill-bar-val" style="width:${st.fillRate}%"></div>
        </div>
      </div>
      ${actionBtnHtml}
    `;

    drawer.classList.remove('is-hidden');

    drawer.querySelector('#map-drawer-close')?.addEventListener('click', closeDrawer);
    drawer.querySelector('#map-drawer-qr')?.addEventListener('click', () => {
      CoryCore.Waste?.openModalWithStation(st.id);
    });
    drawer.querySelector('#map-drawer-unlock')?.addEventListener('click', () => {
      CoryCore.Auth?.openProfileModal();
    });

    CoryCore.Icons.hydrateAll(drawer);
    CoryCore.CursorFill?.bindAll(drawer);
  }

  function openPollutionDrawer(z) {
    const drawer = document.getElementById('map-drawer');
    if (!drawer) return;

    const stations = CoryCore.State.getState().stations || CoryCore.State.DEFAULT_STATIONS;
    const nearest = stations.find((s) => s.id === z.stationId) || stations[0];
    const isLocked = z.zone === 'deep' && !CoryCore.State.canAccessDeepWater();

    const severityCls =
      z.severity === 'critical'
        ? 'cc-map-chip--critical'
        : z.severity === 'high'
          ? 'cc-map-chip--high'
          : 'cc-map-chip--medium';

    drawer.innerHTML = `
      <div class="cc-map-drawer__top">
        <span class="cc-map-drawer__title">${escapeHtml(z.name)}</span>
        <button type="button" id="map-drawer-close" class="cc-modal__close cc-fill cc-fill--ink" aria-label="Kapat">
          <span class="cc-icon cc-icon--xs" data-icon="x"></span>
        </button>
      </div>
      <div class="cc-map-drawer__chips">
        <span class="cc-map-chip ${severityCls}">${escapeHtml(z.severityLabel)}</span>
        <span class="cc-map-chip">${escapeHtml(z.dominantLabel)}</span>
        <span class="cc-map-chip cc-map-chip--dark">~${z.avgAge} Yıl</span>
      </div>
      <button type="button" id="map-drawer-route" class="cc-submit-btn cc-fill cc-fill--green">
        <span class="cc-icon cc-icon--sm" data-icon="${isLocked ? 'lock' : 'qr-code'}"></span>
        <span>${isLocked ? 'Pro Dalgıç Gerekli · Profil' : `${nearest.name} · QR Bağlan`}</span>
      </button>
    `;

    drawer.classList.remove('is-hidden');
    drawer.querySelector('#map-drawer-close')?.addEventListener('click', closeDrawer);
    drawer.querySelector('#map-drawer-route')?.addEventListener('click', () => {
      if (isLocked) {
        CoryCore.Auth?.openProfileModal();
      } else {
        CoryCore.Waste?.openModalWithStation(nearest.id);
      }
    });

    CoryCore.Icons.hydrateAll(drawer);
    CoryCore.CursorFill?.bindAll(drawer);
  }

  function closeDrawer() {
    const drawer = document.getElementById('map-drawer');
    if (drawer) drawer.classList.add('is-hidden');
  }

  /**
   * CoryAI öneri kartına tıklanınca haritayı o noktaya odaklar (map.flyTo)
   */
  function flyToZone(zoneId) {
    const zones = CoryCore.State.getState().pollutionZones || CoryCore.State.DEFAULT_POLLUTION_ZONES;
    const z = zones.find((item) => item.id === zoneId);
    if (!z) return;

    ensureMap();
    if (currentMode !== 'heatmap') {
      setMode('heatmap');
    }

    if (mapInstance) {
      mapInstance.flyTo([z.lat, z.lng], 13, { duration: 0.85 });
    }
    openPollutionDrawer(z);
  }

  /**
   * Ana Sayfa "Sana Özel Dalış Noktası" kartından Haritada Gör tıklandığında odaklanır
   */
  function flyToEventSpot(rec) {
    if (!rec) return;
    ensureMap();
    if (rec.zoneId) {
      flyToZone(rec.zoneId);
      return;
    }
    if (mapInstance && typeof rec.lat === 'number' && typeof rec.lng === 'number') {
      mapInstance.flyTo([rec.lat, rec.lng], 13, { duration: 0.85 });
    }
  }

  function sync() {
    if (mapInstance) {
      renderLayers();
    }
    CoryCore.Recommendations?.render();
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function init() {
    // Gizli sekmede pencere yeniden boyutlanınca leaflet.heat 0px canvas hatasını önle
    if (global.L && global.L.HeatLayer && global.L.HeatLayer.prototype && !global.L.HeatLayer.prototype._ccSafePatched) {
      const origRedraw = global.L.HeatLayer.prototype._redraw;
      global.L.HeatLayer.prototype._redraw = function () {
        if (!this._canvas || this._canvas.width === 0 || this._canvas.height === 0) return;
        return origRedraw.apply(this, arguments);
      };
      global.L.HeatLayer.prototype._ccSafePatched = true;
    }

    document.getElementById('btn-map-stations')?.addEventListener('click', () => setMode('stations'));
    document.getElementById('btn-map-heatmap')?.addEventListener('click', () => setMode('heatmap'));

    CoryCore.Router.registerTabHook('map', () => {
      ensureMap();
      CoryCore.Recommendations?.render();
    });

    CoryCore.Recommendations?.render();
  }

  CoryCore.Map = {
    init,
    setMode,
    sync,
    flyToZone,
    flyToEventSpot,
    closeDrawer
  };
})(window);
