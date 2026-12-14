/* ==========================================================================
   CoryCore Adım 2 Modülü: Akıllı İstasyon QR + AI Tarama + Bilimsel Yaş Analizi
   ========================================================================== */

(function (global) {
  'use strict';

  const CoryCore = (global.CoryCore = global.CoryCore || {});

  // Bilimsel aşınma profilleri ve ekolojik risk çarpanları
  const WASTE_PROFILES = {
    plastic: {
      id: 'plastic',
      label: 'Plastik',
      defaultTitle: 'PET Plastik Atık',
      icon: 'cup-soda',
      metricLabel: 'FTIR / Karbonil İndeksi',
      maxYears: 35,
      baseCoin: 30,
      riskMultiplier: 1.45,
      formatMetric: (pct) => `${(pct / 100).toFixed(2)} CI (%${pct})`
    },
    metal: {
      id: 'metal',
      label: 'Metal',
      defaultTitle: 'Paslı Metal Parça',
      icon: 'wrench',
      metricLabel: 'Oksit & Pas Kalınlığı',
      maxYears: 28,
      baseCoin: 25,
      riskMultiplier: 1.25,
      formatMetric: (pct) => `${(pct * 0.05).toFixed(1)} mm (%${pct})`
    },
    wood: {
      id: 'wood',
      label: 'Ahşap',
      defaultTitle: 'Aşınmış Ahşap Parça',
      icon: 'trees',
      metricLabel: 'Su Emme & Lif Yumuşaması',
      maxYears: 18,
      baseCoin: 18,
      riskMultiplier: 0.95,
      formatMetric: (pct) => `%${pct}`
    },
    glass: {
      id: 'glass',
      label: 'Cam',
      defaultTitle: 'Matlaşmış Cam Şişe',
      icon: 'wine',
      metricLabel: 'Yüzey Matlaşma',
      maxYears: 32,
      baseCoin: 20,
      riskMultiplier: 1.1,
      formatMetric: (pct) => `%${pct}`
    },
    line: {
      id: 'line',
      label: 'Misina',
      defaultTitle: 'Balıkçı Misinası',
      icon: 'scissors',
      metricLabel: 'Tuz Aşınması',
      maxYears: 30,
      baseCoin: 40,
      riskMultiplier: 1.65,
      formatMetric: (pct) => `%${pct}`
    }
  };

  function svgToDataUrl(svg) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  // Hackathon demosu için 3 hazır görsel örnek atık kartı (çevrimdışı uyumlu SVG illüstrasyonlar)
  const AI_SAMPLES = [
    {
      id: 'sample_metal',
      label: 'Paslı Metal',
      title: 'Paslı Demir Çapa',
      type: 'metal',
      metricPercent: 78,
      photoDataUrl: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1A2E35"/><stop offset="100%" stop-color="#0E171D"/></linearGradient></defs><rect width="240" height="160" fill="url(#bg)"/><circle cx="52" cy="36" r="24" fill="#24DEF2" opacity="0.14"/><circle cx="195" cy="128" r="34" fill="#1AE86D" opacity="0.12"/><g stroke="#D96B27" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="120" cy="40" r="14" stroke="#E8893C"/><line x1="120" y1="54" x2="120" y2="124"/><line x1="92" y1="74" x2="148" y2="74"/><path d="M74 102c8 22 28 32 46 32s38-10 46-32"/></g><circle cx="116" cy="90" r="5" fill="#8C3B14"/><circle cx="132" cy="118" r="6" fill="#8C3B14"/><circle cx="96" cy="116" r="4" fill="#F29E4C"/></svg>'
      )
    },
    {
      id: 'sample_bottle',
      label: 'Yosunlu Şişe',
      title: 'Yosunlu PET Şişe',
      type: 'plastic',
      metricPercent: 84,
      photoDataUrl: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F2D33"/><stop offset="100%" stop-color="#091A1E"/></linearGradient></defs><rect width="240" height="160" fill="url(#bg)"/><path d="M98 30h44v12l12 18v66c0 10-8 16-18 16h-32c-10 0-18-6-18-16V60l12-18V30z" fill="#7DE8F2" opacity="0.82" stroke="#D8FAF5" stroke-width="5"/><rect x="104" y="20" width="32" height="12" rx="4" fill="#00E5C8"/><path d="M88 84c14-10 26 8 40-2s18-8 26 4v38c0 10-8 16-18 16h-32c-10 0-18-6-18-16V84z" fill="#18A857" opacity="0.85"/><circle cx="106" cy="108" r="6" fill="#00F56B" opacity="0.7"/><circle cx="132" cy="96" r="8" fill="#0E6B3A" opacity="0.8"/></svg>'
      )
    },
    {
      id: 'sample_wood',
      label: 'Aşınmış Tahta',
      title: 'Aşınmış İskele Tahtası',
      type: 'wood',
      metricPercent: 66,
      photoDataUrl: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E2826"/><stop offset="100%" stop-color="#101715"/></linearGradient></defs><rect width="240" height="160" fill="url(#bg)"/><path d="M36 62l156-22 14 48-152 34-18-60z" fill="#9E7348" stroke="#C79B6B" stroke-width="5" stroke-linejoin="round"/><path d="M56 76l116-18M64 94l112-22M78 106l82-18" stroke="#634224" stroke-width="4" stroke-linecap="round"/><path d="M148 84c14-4 28 2 40-8l8 16-44 10-4-18z" fill="#16A35A" opacity="0.82"/></svg>'
      )
    }
  ];

  let wizard = createInitialWizardState();

  function createInitialWizardState() {
    return {
      step: 1, // 1: QR, 2: Tür/AI, 3: Analiz, 4: Onay
      isScanningQR: false,
      isScanningAI: false,
      scanningPreviewUrl: '',
      station: null,
      type: 'plastic',
      title: WASTE_PROFILES.plastic.defaultTitle,
      metricPercent: 65,
      photoDataUrl: '',
      analyzedByAI: false,
      lastSavedRecord: null
    };
  }

  /**
   * Bilimsel yaş ve CoryCoin formülü
   */
  function calculateScientificScore(typeId, metricPercent) {
    const profile = WASTE_PROFILES[typeId] || WASTE_PROFILES.plastic;
    const clamped = Math.max(10, Math.min(100, Number(metricPercent) || 50));
    const estimatedYears = Math.max(1, Math.min(35, Math.round((clamped / 100) * profile.maxYears)));
    const coryCoin = Math.round((profile.baseCoin + estimatedYears * 7.5) * profile.riskMultiplier);

    return {
      profile,
      metricPercent: clamped,
      metricDisplay: profile.formatMetric(clamped),
      estimatedYears,
      coryCoin
    };
  }

  function qs(id) {
    return document.getElementById(id);
  }

  function openModal() {
    wizard = createInitialWizardState();
    const backdrop = qs('waste-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    renderWizard();
  }

  /**
   * Haritadaki bir istasyondan "QR ile Bağlan" tıklandığında o istasyonu seçili açar
   */
  function openModalWithStation(stationId) {
    const stations = getAccessibleStations();
    const chosen = stations.find((s) => s.id === stationId);
    if (!chosen) {
      openModal();
      return;
    }
    if (chosen.locked) {
      CoryCore.toast('Derin su istasyonu için onaylı Pro Dalgıç lisansı gerekir.', 'warning');
      return;
    }

    wizard = createInitialWizardState();
    wizard.station = chosen;
    wizard.step = 2;

    const backdrop = qs('waste-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    renderWizard();
    CoryCore.toast(`${chosen.name} QR bağlandı!`, 'success');
  }

  function closeModal() {
    const backdrop = qs('waste-modal-backdrop');
    if (backdrop) backdrop.classList.add('is-hidden');
    document.body.style.overflow = '';
  }

  function getAccessibleStations() {
    const stations = CoryCore.State.getState().stations || CoryCore.State.DEFAULT_STATIONS;
    const allowDeep = CoryCore.State.canAccessDeepWater();
    return stations.map((st) => ({
      ...st,
      locked: st.zone === 'deep' && !allowDeep
    }));
  }

  function connectStation(stationId, autoAdvance = false) {
    const stations = getAccessibleStations();
    const chosen = stations.find((s) => s.id === stationId);
    if (!chosen) return;
    if (chosen.locked) {
      CoryCore.toast('Derin su istasyonu için onaylı Pro Dalgıç lisansı gerekir.', 'warning');
      return;
    }

    wizard.station = chosen;
    if (autoAdvance) {
      wizard.step = 2;
    }
    renderWizard();
  }

  function triggerQRScan() {
    if (wizard.isScanningQR) return;
    wizard.isScanningQR = true;
    renderWizard();

    const accessible = getAccessibleStations().filter((s) => !s.locked);
    const targetStation = accessible[0] || getAccessibleStations()[0];

    setTimeout(() => {
      wizard.isScanningQR = false;
      wizard.station = targetStation;
      wizard.step = 2;
      renderWizard();
      CoryCore.toast(`${targetStation.name} bağlandı!`, 'success');
    }, 680);
  }

  function selectManualType(typeId) {
    const profile = WASTE_PROFILES[typeId];
    if (!profile) return;
    wizard.type = typeId;
    wizard.title = profile.defaultTitle;
    wizard.metricPercent = 60;
    wizard.photoDataUrl = '';
    wizard.analyzedByAI = false;
    wizard.step = 3;
    renderWizard();
  }

  function runAIScan({ photoDataUrl, type, title, metricPercent }) {
    if (wizard.isScanningAI) return;
    wizard.isScanningAI = true;
    wizard.scanningPreviewUrl = photoDataUrl;
    renderWizard();

    setTimeout(() => {
      const profile = WASTE_PROFILES[type] || WASTE_PROFILES.plastic;
      wizard.isScanningAI = false;
      wizard.scanningPreviewUrl = '';
      wizard.type = profile.id;
      wizard.title = title || profile.defaultTitle;
      wizard.metricPercent = metricPercent;
      wizard.photoDataUrl = photoDataUrl;
      wizard.analyzedByAI = true;
      wizard.step = 3;
      renderWizard();
      CoryCore.toast(`AI Tanıdı: ${wizard.title}`, 'success');
    }, 950);
  }

  function classifyUploadedFilename(filename) {
    const lower = (filename || '').toLowerCase();
    if (/metal|pas|demir|capa|çapa|kutu|teneke|iron|steel/.test(lower)) {
      return { type: 'metal', title: 'Paslı Metal Atık', metricPercent: 76 };
    }
    if (/ahsap|ahşap|tahta|odun|wood|plank/.test(lower)) {
      return { type: 'wood', title: 'Aşınmış Ahşap', metricPercent: 64 };
    }
    if (/cam|glass|kavanoz/.test(lower)) {
      return { type: 'glass', title: 'Matlaşmış Cam', metricPercent: 70 };
    }
    if (/misina|ag|ağ|ip|line|net/.test(lower)) {
      return { type: 'line', title: 'Eski Misina', metricPercent: 72 };
    }
    return { type: 'plastic', title: 'Aşınmış Plastik Şişe', metricPercent: 80 };
  }

  function compressImageFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => callback(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function handleConfirmDeposit() {
    const calc = calculateScientificScore(wizard.type, wizard.metricPercent);
    const station = wizard.station || getAccessibleStations().find((s) => !s.locked);

    const record = CoryCore.State.addWasteItem({
      title: (wizard.title || calc.profile.defaultTitle).trim(),
      type: calc.profile.id,
      typeLabel: calc.profile.label,
      icon: calc.profile.icon,
      stationId: station.id,
      stationName: station.name,
      metricLabel: calc.profile.metricLabel,
      metricPercent: calc.metricPercent,
      metricDisplay: calc.metricDisplay,
      estimatedYears: calc.estimatedYears,
      coryCoin: calc.coryCoin,
      photoDataUrl: wizard.photoDataUrl || '',
      analyzedByAI: wizard.analyzedByAI
    });

    wizard.lastSavedRecord = record;
    wizard.step = 4;
    renderWizard();
    CoryCore.toast(`+${calc.coryCoin} CoryCoin kazanıldı!`, 'success');
  }

  function renderStepper() {
    const steps = [
      { n: 1, label: 'QR' },
      { n: 2, label: 'Tür / AI' },
      { n: 3, label: 'Analiz' },
      { n: 4, label: 'Onay' }
    ];

    return `
      <div class="cc-stepper">
        ${steps
          .map((s) => {
            const cls =
              wizard.step === s.n
                ? 'is-active'
                : wizard.step > s.n && wizard.step < 4
                  ? 'is-done'
                  : '';
            return `<button type="button" class="cc-step-pill ${cls}" data-jump-step="${s.n}">${s.n}. ${s.label}</button>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderStep1QR() {
    const stations = getAccessibleStations();
    const scanCls = wizard.isScanningQR ? 'is-scanning' : '';

    return `
      <div class="cc-wizard-panel">
        <div class="cc-qr-stage">
          <div class="cc-qr-viewport ${scanCls}">
            <div class="cc-qr-corners"></div>
            <div class="cc-scan-laser"></div>
            <span class="cc-icon cc-icon--hero" data-icon="qr-code"></span>
          </div>
          <button type="button" id="btn-qr-scan" class="cc-qr-btn cc-fill cc-fill--ink">
            <span class="cc-icon cc-icon--md" data-icon="qr-code"></span>
            <span>${wizard.isScanningQR ? 'Bağlanıyor...' : 'İstasyon QR Okut'}</span>
          </button>
        </div>

        <div class="cc-station-grid">
          ${stations
            .map((st) => {
              const selectedCls = wizard.station?.id === st.id ? 'is-selected' : '';
              const lockedCls = st.locked ? 'is-locked' : 'cc-fill cc-fill--ink';
              return `
                <button type="button" class="cc-station-chip ${selectedCls} ${lockedCls}" data-station-id="${st.id}">
                  <span>${st.name}</span>
                  <span class="cc-station-chip__tag">
                    ${st.locked ? '<span class="cc-icon cc-icon--xs" data-icon="lock"></span>' : st.zoneLabel}
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderStep2TypeAndAI() {
    if (wizard.isScanningAI) {
      return `
        <div class="cc-wizard-panel">
          <div class="cc-ai-scanning-box is-scanning">
            <div class="cc-ai-scanning-preview">
              <img src="${wizard.scanningPreviewUrl}" alt="AI Tarama Önizleme" />
              <div class="cc-scan-laser"></div>
            </div>
            <div class="cc-ai-scanning-label">AI Aşınma &amp; Tür Analizi...</div>
          </div>
        </div>
      `;
    }

    const typeList = Object.values(WASTE_PROFILES);

    return `
      <div class="cc-wizard-panel">
        <div class="cc-ai-panel">
          <div class="cc-ai-top-row">
            <label for="ai-photo-input" class="cc-ai-upload-btn cc-fill cc-fill--white">
              <span class="cc-icon cc-icon--md" data-icon="camera"></span>
              <span>AI ile Tara</span>
            </label>
            <input id="ai-photo-input" type="file" accept="image/*" class="sr-only" />
          </div>

          <div class="cc-ai-samples">
            ${AI_SAMPLES.map(
              (sample) => `
              <button type="button" class="cc-sample-card cc-fill cc-fill--ink" data-sample-id="${sample.id}">
                <img src="${sample.photoDataUrl}" alt="${sample.label}" class="cc-sample-card__thumb" />
                <span class="cc-sample-card__label">${sample.label}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div class="cc-waste-type-grid">
          ${typeList
            .map(
              (t) => `
            <button type="button" class="cc-waste-type-card cc-fill cc-fill--ink ${wizard.type === t.id ? 'is-selected' : ''}" data-waste-type="${t.id}">
              <span class="cc-icon cc-icon--lg" data-icon="${t.icon}"></span>
              <span>${t.label}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderStep3Analysis() {
    const calc = calculateScientificScore(wizard.type, wizard.metricPercent);
    const stationName = wizard.station?.name || 'Kadıköy Sahil #04';

    return `
      <div class="cc-wizard-panel">
        <div class="cc-analysis-header">
          <div class="cc-analysis-thumb">
            ${
              wizard.photoDataUrl
                ? `<img src="${wizard.photoDataUrl}" alt="${escapeAttr(wizard.title)}" />`
                : `<span class="cc-icon cc-icon--lg" data-icon="${calc.profile.icon}"></span>`
            }
          </div>
          <div class="cc-analysis-meta">
            <input
              id="waste-title-input"
              type="text"
              class="cc-analysis-name-input"
              value="${escapeAttr(wizard.title)}"
              maxlength="28"
              aria-label="Atık Adı"
            />
            <div class="cc-analysis-tags">
              <span class="cc-mini-tag">
                <span class="cc-icon cc-icon--xs" data-icon="map-pin"></span>
                <span>${stationName}</span>
              </span>
              <span class="cc-mini-tag">${calc.profile.label}</span>
              ${wizard.analyzedByAI ? '<span class="cc-mini-tag cc-mini-tag--ai">AI Tarandı</span>' : ''}
            </div>
          </div>
        </div>

        <div class="cc-sensor-card">
          <div class="cc-sensor-row">
            <span class="cc-sensor-label">${calc.profile.metricLabel}</span>
            <span id="sensor-metric-value" class="cc-sensor-value">${calc.metricDisplay}</span>
          </div>
          <div class="cc-sensor-bar">
            <div id="sensor-bar-fill" class="cc-sensor-bar__fill" style="width: ${calc.metricPercent}%"></div>
          </div>
          <input
            id="sensor-slider"
            type="range"
            min="10"
            max="100"
            value="${calc.metricPercent}"
            class="cc-sensor-slider"
            aria-label="${calc.profile.metricLabel}"
          />
        </div>

        <div class="cc-result-grid">
          <div class="cc-result-card cc-result-card--age">
            <span class="cc-result-card__label">Su Altı Yaşı</span>
            <span id="calc-age-value" class="cc-result-card__value">${calc.estimatedYears} Yıl</span>
          </div>
          <div class="cc-result-card cc-result-card--coin">
            <span class="cc-result-card__label">CoryCoin Ödülü</span>
            <span class="cc-result-card__value">
              <span class="cc-icon cc-icon--lg" data-icon="fish"></span>
              <span id="calc-coin-value">+${calc.coryCoin}</span>
            </span>
          </div>
        </div>

        <div class="cc-wizard-actions">
          <button type="button" id="btn-step-back" class="cc-btn-back cc-fill cc-fill--ink">
            <span class="cc-icon cc-icon--sm" data-icon="arrow-left"></span>
            <span>Geri</span>
          </button>
          <button type="button" id="btn-confirm-deposit" class="cc-submit-btn cc-fill cc-fill--green">
            <span class="cc-icon cc-icon--md" data-icon="fish"></span>
            <span>İstasyona Bırak &amp; CoryCoin Kazan</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderStep4Success() {
    const rec = wizard.lastSavedRecord;
    if (!rec) return '';

    return `
      <div class="cc-wizard-panel">
        <div class="cc-success-stage">
          <span class="cc-success-badge">
            <span class="cc-icon cc-icon--xl" data-icon="check"></span>
          </span>
          <div class="cc-success-coin">
            <span class="cc-icon cc-icon--lg" data-icon="fish"></span>
            <span>+${rec.coryCoin}</span>
          </div>
          <div class="cc-success-pills">
            <span class="cc-success-pill">${escapeHtml(rec.title)}</span>
            <span class="cc-success-pill">${rec.estimatedYears} Yıl</span>
            <span class="cc-success-pill">${escapeHtml(rec.stationName)}</span>
          </div>
        </div>

        <div class="cc-wizard-actions">
          <button type="button" id="btn-add-another" class="cc-btn-outline cc-fill cc-fill--ink" style="flex:1;">
            <span class="cc-icon cc-icon--sm" data-icon="plus"></span>
            <span>Yeni Atık Ekle</span>
          </button>
          <button type="button" id="btn-go-collection" class="cc-submit-btn cc-fill cc-fill--green" style="flex:1;">
            <span class="cc-icon cc-icon--sm" data-icon="library"></span>
            <span>Koleksiyon</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderWizard() {
    const body = qs('waste-modal-body');
    if (!body) return;

    let stepHtml = '';
    if (wizard.step === 1) stepHtml = renderStep1QR();
    else if (wizard.step === 2) stepHtml = renderStep2TypeAndAI();
    else if (wizard.step === 3) stepHtml = renderStep3Analysis();
    else stepHtml = renderStep4Success();

    body.innerHTML = renderStepper() + stepHtml;
    bindWizardEvents(body);
    CoryCore.Icons.hydrateAll(body);
    CoryCore.CursorFill?.bindAll(body);
  }

  function bindWizardEvents(root) {
    root.querySelectorAll('[data-jump-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.getAttribute('data-jump-step'));
        if (target < wizard.step && wizard.step < 4) {
          wizard.step = target;
          renderWizard();
        }
      });
    });

    root.querySelector('#btn-qr-scan')?.addEventListener('click', triggerQRScan);

    root.querySelectorAll('[data-station-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        connectStation(btn.getAttribute('data-station-id'), true);
      });
    });

    root.querySelectorAll('[data-sample-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sample = AI_SAMPLES.find((s) => s.id === btn.getAttribute('data-sample-id'));
        if (sample) runAIScan(sample);
      });
    });

    root.querySelector('#ai-photo-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const guess = classifyUploadedFilename(file.name);
      compressImageFile(file, (dataUrl) => {
        runAIScan({
          photoDataUrl: dataUrl,
          type: guess.type,
          title: guess.title,
          metricPercent: guess.metricPercent
        });
      });
    });

    root.querySelectorAll('[data-waste-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectManualType(btn.getAttribute('data-waste-type'));
      });
    });

    root.querySelector('#waste-title-input')?.addEventListener('input', (e) => {
      wizard.title = e.target.value;
    });

    root.querySelector('#sensor-slider')?.addEventListener('input', (e) => {
      wizard.metricPercent = Number(e.target.value);
      const calc = calculateScientificScore(wizard.type, wizard.metricPercent);
      const metricEl = root.querySelector('#sensor-metric-value');
      const barEl = root.querySelector('#sensor-bar-fill');
      const ageEl = root.querySelector('#calc-age-value');
      const coinEl = root.querySelector('#calc-coin-value');

      if (metricEl) metricEl.textContent = calc.metricDisplay;
      if (barEl) barEl.style.width = `${calc.metricPercent}%`;
      if (ageEl) ageEl.textContent = `${calc.estimatedYears} Yıl`;
      if (coinEl) coinEl.textContent = `+${calc.coryCoin}`;
    });

    root.querySelector('#btn-step-back')?.addEventListener('click', () => {
      wizard.step = 2;
      renderWizard();
    });

    root.querySelector('#btn-confirm-deposit')?.addEventListener('click', handleConfirmDeposit);

    root.querySelector('#btn-add-another')?.addEventListener('click', () => {
      const lastStation = wizard.station;
      wizard = createInitialWizardState();
      wizard.station = lastStation;
      wizard.step = 2;
      renderWizard();
    });

    root.querySelector('#btn-go-collection')?.addEventListener('click', () => {
      closeModal();
      CoryCore.Router.navigate('collection');
    });
  }

  /**
   * Koleksiyon sekmesini (Figma Desktop - 3) localStorage.wasteLibrary verisiyle canlı çizer
   */
  function renderCollectionGrid(state = CoryCore.State.getState()) {
    const grid = qs('collection-grid');
    if (!grid) return;

    const items = state.wasteLibrary || [];

    const addTileHtml = `
      <button type="button" id="collection-add-waste" class="cc-collection-add-card cc-fill cc-fill--green">
        <div class="cc-collection-add-card__top">
          <span class="cc-icon cc-icon--hero" data-icon="plus"></span>
        </div>
        <div class="cc-collection-add-card__bar">Ürün ekle</div>
      </button>
    `;

    const cardsHtml = items
      .map(
        (item) => `
      <button type="button" class="cc-collection-card" data-waste-detail="${item.id}" title="${escapeAttr(item.stationName)} · ${escapeAttr(item.metricLabel)}: ${escapeAttr(item.metricDisplay)}">
        <div class="cc-collection-card__media">
          ${
            item.photoDataUrl
              ? `<img src="${item.photoDataUrl}" alt="${escapeAttr(item.title)}" />`
              : `<span class="cc-icon cc-icon--hero" data-icon="${item.icon || 'sparkles'}"></span>`
          }
          ${item.analyzedByAI ? '<span class="cc-collection-card__ai-tag">AI</span>' : ''}
          <span class="cc-collection-card__age">${item.estimatedYears} Yıl</span>
        </div>
        <div class="cc-collection-card__footer">
          <span class="cc-collection-card__name">${escapeHtml(item.title)}</span>
          <span class="cc-collection-card__coin">
            <span class="cc-icon cc-icon--xs" data-icon="fish"></span>
            <span>${item.coryCoin}</span>
          </span>
        </div>
      </button>
    `
      )
      .join('');

    grid.innerHTML = addTileHtml + cardsHtml;
    grid.querySelector('#collection-add-waste')?.addEventListener('click', openModal);
    grid.querySelectorAll('[data-waste-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        CoryCore.Badges?.openWasteDetail(btn.getAttribute('data-waste-detail'));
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

  function escapeAttr(text) {
    return escapeHtml(text).replace(/'/g, '&#39;');
  }

  function init() {
    qs('waste-modal-close')?.addEventListener('click', closeModal);
    qs('waste-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    CoryCore.Router.registerTabHook('collection', () => {
      renderCollectionGrid();
    });

    renderCollectionGrid();
  }

  CoryCore.Waste = {
    WASTE_PROFILES,
    AI_SAMPLES,
    calculateScientificScore,
    openModal,
    openModalWithStation,
    closeModal,
    renderCollectionGrid,
    init
  };
})(window);
