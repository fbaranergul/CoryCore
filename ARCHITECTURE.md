# CoryCore — Mimari Dokümantasyon (ARCHITECTURE)

## 1. Genel Bakış
CoryCore, kurulum veya derleme adımı gerektirmeyen, modüler **HTML5 + CSS3 + Vanilla JavaScript** tabanlı bir Tek Sayfa Uygulamasıdır (SPA). Tüm kullanıcı, rol, lisans doğrulama ve bakiye verileri tarayıcının `localStorage` deposunda kalıcı olarak saklanır.

---

## 2. Dosya ve Klasör Yapısı

```text
CoryCore/
├── index.html              # SPA giriş noktası: Karşılama Ekranı, Ana İskelet, 5 Sekme ve Modallar
├── assets/
│   ├── logo.svg            # CoryCore ana marka logosu (beyaz balık & hilal SVG)
│   └── map-pin.svg         # Akıllı istasyon harita pini SVG
├── css/
│   ├── tokens.css          # Renk paleti, gradyanlar, tipografi, radius, gölge ve z-index token'ları
│   └── style.css           # Navbar, L-çerçeve, sidebar + konuşma balonu tooltip, modallar ve <768px mobil düzen
├── js/
│   ├── icons.js            # SketchyIcons (@sketchyicons/static CDN) yükleyici ve SVG önbelleği
│   ├── state.js            # Merkezi uygulama durumu (Store) ve localStorage kalıcılık katmanı
│   ├── router.js           # 5 sekme arası SPA yönlendirici ve sekme yaşam döngüsü kancaları
│   ├── auth.js             # Giriş/Kayıt, çift rol, dalış lisansı belge yükleme, profil ve jüri demo anahtarı
│   └── app.js              # Uygulama başlatıcı, üst bar aksiyonları, ana sayfa özetleri ve toast sistemi
├── PROMPT_BOOK.md          # Adım bazlı görev ve karar kaydı
└── ARCHITECTURE.md         # Teknik mimari ve modül referansı
```

---

## 3. Modüller ve Fonksiyon Açıklamaları

Tüm modüller `window.CoryCore` global ad alanı altında izole biçimde (IIFE) tanımlanır ve yüklenme sırası `index.html` içinde `defer` ile garanti edilir:

### 3.1 `js/icons.js` (`CoryCore.Icons`)
- `CDN_BASE`: `https://cdn.jsdelivr.net/npm/@sketchyicons/static@latest/icons`
- `fetchIcon(name)`: Belirtilen Lucide/SketchyIcons adını jsDelivr üzerinden çeker, `DOMParser` ile temizler, `stroke/fill` değerlerini `currentColor` yapar ve `Map` içinde önbelleğe alır. Ağ erişimi yoksa dahili yedek SVG döndürür.
- `renderIcon(element, nameOverride)`: Tek bir DOM düğümüne ilgili ikonu işler.
- `hydrateAll(root)`: Verilen kök içindeki tüm `[data-icon]` etiketlerini paralel olarak yükler.

### 3.2 `js/state.js` (`CoryCore.State`)
- `STORAGE_KEY`: `corycore_state_v1`
- `ROLE_TYPES`: `AMATEUR` (`'amateur'`), `PRO` (`'pro'`)
- `LICENSE_STATUS`: `NONE` (`'none'`), `PENDING` (`'pending'`), `VERIFIED` (`'verified'`)
- `getState()` / `setState(updater)`: Merkezi durumu okur/günceller, `localStorage`'a yazar ve abonelere (`subscribe`) bildirir.
- `getCurrentUser()` / `updateCurrentUser(updater)`: Oturum açmış kullanıcıyı döndürür veya günceller.
- `getUserAccessSummary(user)`: Kullanıcının rolüne ve lisans doğrulama durumuna göre güvenlik yetki metnini (`Yalnızca Kıyı / Sığ Su` vs `Derin Su & Kıyı Yetkisi`) üretir.
- `reloadFromStorage()`: Üst bardaki **Sistemi Yenile** aksiyonu için durumu depodan yeniden okur ve tüm aboneleri tazeler.

### 3.3 `js/router.js` (`CoryCore.Router`)
- `VALID_TABS`: `['home', 'map', 'community', 'collection', 'shop']`
- `navigate(tabName, options)`: Sayfa yenilenmeden ilgili `[data-page]` bölümünü görünür yapar, sol sidebar aktifliğini ve URL hash'ini günceller.
- `registerTabHook(tabName, callback)`: Adım 2, 3 ve 4'te eklenecek harita, koleksiyon, topluluk/AI ve mağaza modüllerinin kendi sekmeleri açıldığında otomatik çalışmasını sağlayan genişletme kancasıdır.

### 3.4 `js/auth.js` (`CoryCore.Auth`)
- `openAuthModal(mode)` / `closeAuthModal()`: Giriş Yap / Kayıt Ol modalını yönetir.
- `handleRegisterSubmit(event)`: Kullanıcı bilgilerini ve rol seçimini doğrular. `Profesyonel Dalgıç` seçildiğinde dalış lisansı belge yükleme alanını zorunlu kılar ve kullanıcıyı `pending` lisans durumuyla kaydeder.
- `handleLoginSubmit(event)`: Kayıtlı kullanıcıları kullanıcı adı veya e-posta ile doğrular.
- `quickDemoLogin()`: Jüri ve hızlı test için önceden tanımlı demo profiline (`deniz_dalgic`, `12345` CoryCoin, bekleyen Pro Dalgıç lisansı) tek tıkla giriş yapar.
- `openProfileModal()` / `toggleDemoLicenseApproval(isApproved)` / `toggleDemoRole()`: Profil modalında lisans uyarı banner'ını, tek tıkla **Demo: Lisansı Onayla** anahtarını, rol geçişini ve çıkış işlemini yönetir.

### 3.5 `js/app.js` (`CoryCore`)
- `toast(message, type)`: Sağ altta (mobilde alt menünün üstünde) kısa durum bildirimleri gösterir.
- `syncUI(state)`: `State.subscribe` dinleyicisidir; oturum durumuna göre Karşılama Ekranı (`#view-welcome`) ile Ana Uygulama (`#view-app`) arasında geçiş yapar, üst bar CoryCoin/kullanıcı rozetini ve Ana Sayfa yetki/istatistik özetini günceller.
- `handleSystemRefresh()`: Yenile ikonunu döndürür, depodan durumu tazeler ve ikonları senkronize eder.
- `bootstrap()`: DOM yüklendiğinde tüm alt modülleri sırasıyla başlatır.

---

## 4. Veri Şeması (`localStorage`)

```json
{
  "version": 1,
  "session": { "isAuthenticated": true, "currentUserId": "usr_demo_cory" },
  "activeTab": "home",
  "users": [
    {
      "id": "usr_demo_cory",
      "username": "deniz_dalgic",
      "email": "demo@corycore.org",
      "role": "pro",
      "licenseStatus": "pending",
      "licenseFileName": "TSSF_CMAS_2Yildiz_Lisans.pdf",
      "coryCoin": 12345,
      "stats": { "cleanedItems": 18, "totalWeightKg": 14.6, "badgesCount": 4 }
    }
  ],
  "wasteCollection": [],
  "stations": [],
  "communityEvents": [],
  "coupons": [],
  "badges": [],
  "aiContext": { "lastAnalysis": null, "coryAiHistory": [] }
}
```

---

## 5. Adım 2–4 Genişletme Noktaları
- **Harita & QR Akıllı İstasyon (Adım 2):** Yeni `js/stations.js` ve `js/collection.js` dosyaları `CoryCore.Router.registerTabHook('map', ...)` ve `'collection'` kancalarına bağlanarak mevcut placeholder kaplarını dinamik olarak dolduracaktır.
- **AI Atık Analiz Asistanı & CoryAI Danışmanı (Adım 2–3):** `js/ai.js` modülü `state.aiContext` ve `getUserAccessSummary(user)` verilerini kullanarak rol bazlı (sığ su vs onaylı derin su) güvenlik önerileri üretecektir.
- **Mağaza & Kooperatif Kuponları (Adım 4):** `js/shop.js` modülü `updateCurrentUser` üzerinden CoryCoin bakiyesini düşüp `state.coupons` dizisine dijital indirim kuponları ekleyecektir.


---

## 6. Adım 1.5 Görsel Revizyon ve Cartoony Mikro-Etkileşim Katmanı
- **Tasarım Token'ları (`css/tokens.css`):**
  - Çift eksenli Figma renkleri (`--cc-teal-top: #1D9A94`, `--cc-turquoise: #5CD6C8`, `--cc-green: #1AE86D`, `--cc-green-soft: #8CF5B5`, `--cc-green-fill: #00D964`, `--cc-ink: #111827`).
  - Asimetrik köşe token'ları (`--cc-radius-arch-outer: 40px 40px 16px 16px`, `--cc-radius-arch-card: 34px 34px 14px 14px`, `--cc-radius-tooltip: 24px`).
  - Yaylı animasyon eğrisi (`--cc-spring: cubic-bezier(0.34, 1.56, 0.64, 1)`).
- **Mikro-Etkileşim Deseni (`css/style.css`):**
  - Tüm kart ve butonlarda `position: relative; overflow: hidden` ile kırpılmış `::before` katmanı kullanılır; böylece buton boyutları değişmeden ve layout kayması oluşmadan sıvı yükselme (`.cc-home-action-card`), merkezden dairesel yayılma (`.cc-nav-btn`, `.cc-pill--icon-only`) veya soldan sağa dolma (`.cc-pill`, `.cc-stat-card`, `.cc-status-card__cta`, `.cc-welcome-btn`) efektleri uygulanır.
  - Tüm etkileşimli elemanlarda tıklama anı geri bildirimi `:active { transform: scale(0.96); }` ile standardize edilmiştir.


---

## 7. Adım 2 — Fareye Duyarlı Dolgu Motoru, Bilimsel Yaş/Token Formülü ve `wasteLibrary`

### 7.1 `js/cursor-fill.js` (`CoryCore.CursorFill`)
- `.cc-fill` sınıfına sahip tüm etkileşimli elemanlara `mouseenter` ve `mouseleave` dinleyicileri bağlar ve `MutationObserver` ile dinamik oluşturulan modal/kart elemanlarını otomatik kapsar.
- Fare giriş ve çıkış anında elemanın yerel koordinatları (`--mouse-x`, `--mouse-y`) ve en uzak köşeye olan hipotenüs çapı (`--fill-size = ceil(hypot(max(x, w-x), max(y, h-y)) * 2.15)`) hesaplanarak `::before` dairesel dolgusunun köşelerde boşluk bırakmadan tam kaplaması ve çıkış noktasına doğru geri çekilmesi sağlanır.

### 7.2 `js/waste.js` (`CoryCore.Waste`)
- **4 Adımlı Akıllı İstasyon Sihirbazı:**
  1. `triggerQRScan()` / `connectStation(stationId)`: Kullanıcının `canAccessDeepWater()` yetkisine göre İstanbul istasyonlarını filtreler (onaysız/amatör kullanıcılar derin su istasyonlarında kilitlenir).
  2. `runAIScan()` / `selectManualType(typeId)`: Cihazdan yüklenen fotoğrafı `canvas` üzerinde sıkıştırarak (`maxDim: 360px`, `localStorage` dostu) veya 3 hazır örnek SVG görseliyle AI tarama animasyonunu çalıştırıp tür ve aşınma oranını doldurur.
  3. `calculateScientificScore(typeId, metricPercent)`:
     - `estimatedYears = Math.max(1, Math.min(35, Math.round((metricPercent / 100) * profile.maxYears)))`
     - `coryCoin = Math.round((profile.baseCoin + estimatedYears * 7.5) * profile.riskMultiplier)`
  4. `handleConfirmDeposit()`: `CoryCore.State.addWasteItem(record)` çağrısıyla `wasteLibrary` dizisine kalıcı kayıt ekler, sağ üstteki CoryCoin sayacını `requestAnimationFrame` animasyonuyla reaktif olarak yükseltir ve `renderCollectionGrid()` ile Koleksiyon (`Desktop - 3`) sekmesini anında günceller.

### 7.3 Güncellenen `localStorage` Şeması (`wasteLibrary`)
```json
{
  "id": "wst_1765710000000",
  "title": "Yosunlu PET Şişe",
  "type": "plastic",
  "typeLabel": "Plastik",
  "stationName": "Kadıköy Sahil #04",
  "metricLabel": "FTIR / Karbonil İndeksi",
  "metricPercent": 84,
  "metricDisplay": "0.84 CI (%84)",
  "estimatedYears": 29,
  "coryCoin": 359,
  "photoDataUrl": "data:image/...",
  "analyzedByAI": true,
  "createdAt": "2026-12-14T11:18:00.000Z"
}
```


---

## 8. Adım 3 — Harita, Kirlilik Yoğunluğu, CoryAI Öneri Algoritması ve Etkinlikler

### 8.1 `js/map.js` (`CoryCore.Map`)
- **Harita Motoru:** `Leaflet 1.9.4` + `OpenStreetMap` karoları + `leaflet.heat 0.2.0`.
- **İki Katmanlı Görünüm (`setMode`):**
  - `stations`: `assets/map-pin.svg` tabanlı özel `L.divIcon` işaretçileri; `canAccessDeepWater()` kontrolüyle derin su istasyonlarında kilit rozeti gösterir. Pin tıklandığında açılan yüzen kartta `CoryCore.Waste.openModalWithStation(stationId)` derin bağlantısı bulunur.
  - `heatmap`: `L.heatLayer` + şiddet renkli (`#EF4444`, `#F97316`, `#EAB308`, `#1AE86D`) tıklanabilir `L.circle` / `L.circleMarker` yoğunluk katmanı. Gizli tuvalde (`offsetWidth === 0`) `IndexSizeError` oluşmaması için görünürlük koruması (`isMapVisible` + `needsLayerSync`) barındırır.
- **`flyToZone(zoneId)`:** CoryAI öneri kartlarından çağrıldığında haritayı hedef koordinata `map.flyTo` ile kaydırır ve bölge detay kartını açar.

### 8.2 `js/recommendations.js` (`CoryCore.Recommendations`)
- **Skorlama Algoritması (`computeRecommendations`):**
  1. `wasteLibrary` içindeki baskın atık türü (`topType`) ve ziyaret edilmiş istasyonlar (`visitedStationIds`) çıkarılır.
  2. `pollutionZones` dizisi aktif rol güvenliğine göre filtrelenir (onaysız/amatör için derin su bölgeleri elenir).
  3. Her güvenli bölge şu ağırlıklarla puanlanır: `kirlilik yoğunluğu × 25` + `baskın atık türü eşleşmesi (+45)` + `henüz ziyaret edilmemiş bölge (+18)` + `onaylı Pro derin su bonusu (+30)`.
  4. En yüksek puanlı 3 bölge + baskın atık türüne uygun 3 hedef atık/ekipman kartı canlı render edilir.

### 8.3 `js/community.js` (`CoryCore.Community`)
- `state.communityEvents` ve `state.joinedEventIds` üzerinden filtreleme (`Tümü`, `Amatör Açık`, `Pro Dalgıç`, `Katıldıklarım`), güvenli rol bazlı katılım (`toggleJoinEvent`) ve yeni etkinlik / kirlilik ihbarı oluşturma (`createCommunityEvent`) akışını yönetir. Yeni oluşturulan kirlilik ihbarları ilgili İstanbul semt koordinatıyla `state.pollutionZones` dizisine de otomatik eklenir.


---

## 9. Adım 4 — Ambient Balıklar, Özel Kirlilik SVG Haritası, Rozet Motoru ve Kadın Kooperatifleri Mağazası

### 9.1 Marka Harmanı ve Ambient Balık Katmanı (`css/tokens.css`, `css/style.css`)
- Yeni renk token'ları: `--cc-ocean: #0B4F5C`, `--cc-ocean-deep: #073842`, `--cc-ocean-soft: #E9F5F6`, `--cc-warm-white: #FAFDFB`.
- `.cc-ambient-fish`: `position: fixed; z-index: 1; pointer-events: none;` katmanı içinde 6 farklı boyut ve hızda `translate3d` GPU animasyonlu balık SVG'si bulunur.

### 9.2 Özel Kirlilik SVG İşaretçileri (`js/map.js`)
- `POLLUTION_PIN_URLS` eşlemesi `encodeURI(...)` kullanarak `assets/kırmızıKirli.svg` (Kritik), `assets/turuncuKirli.svg` (Yüksek), `assets/sarıKirli.svg` (Orta) ve `assets/yesilKirli.svg` (Düşük) dosyalarını `L.icon({ iconSize: [38, 53], iconAnchor: [19, 53] })` olarak yükler.

### 9.3 `js/badges.js` (`CoryCore.Badges`)
- `BADGE_DEFINITIONS` içindeki 6 rozet her durum değişikliğinde `evaluate(state)` ile hesaplanır; yeni açılan rozetlerde anlık toast bildirimi tetiklenir.
- `openWasteDetail(wasteId)`: `state.wasteLibrary` içindeki seçilen atık için fotoğraf/ikon, istasyon, tarih, bilimsel sensör ölçümü, su altı yaşı ve CoryCoin ödülünü dijital koleksiyon modalında açar.

### 9.4 `js/shop.js` (`CoryCore.Shop`)
- `SHOP_CATALOG`: 8 ödül kartı (4 Kadın Kooperatifi, Sıfır Atık, Dalış Ekipmanı, Kıyı Ekipmanı, Doğa Katkısı).
- `handlePurchase(itemId)` → `CoryCore.State.redeemShopItem(item, code)`: Yeterli bakiye kontrolü yapar, bakiyeyi canlı düşürür, `CORY-<PREFIX>-<4 HANE>` kodunu `state.coupons` dizisine (`localStorage`) kaydeder ve kopyalanabilir dijital kupon modalını açar.


---

## 10. Adım 5 — Sunum Renk Sistemi, Etkinlik Tabanlı Öneri ve `L.divIcon` Kirlilik Pin Mimarisi

### 10.1 Sunum Uyumlu Renk Token'ları (`css/tokens.css`)
- `--cc-ocean` / `--cc-ink`: `#0B4F5C` (ana başlıklar ve metinler)
- `--cc-deep-navy`: `#063744` (yüksek kontrastlı koyu butonlar, koleksiyon kart üstleri, ana sayfa dalış öneri kartı)
- `--cc-teal-top` → `--cc-turquoise` → `--cc-warm-white`: `#0F6E7D → #24B3A8 → #F9FCFB` (üst bar gradyanı)
- `--cc-green` → `--cc-green-soft` → `--cc-warm-white`: `#16D974 → #8CEFC0 → #F9FCFB` (sol kenar ve mobil alt menü fade-out)
- `--cc-surface-soft` / `--cc-ocean-soft`: `#E4F5F2` (ikincil kart ve rozet yüzeyleri)

### 10.2 Etkinlik Tabanlı Dalış Noktası Önerisi (`js/recommendations.js` → `recommendDiveEvent`)
- **Güvenlik Filtresi:** `!CoryCore.State.canAccessDeepWater()` ise yalnızca `roleScope !== 'pro'` (Sığ Su / Amatör Açık) topluluk etkinlikleri aday havuzuna alınır.
- **Puanlama:** Baskın atık türü eşleşmesi (`+45`), geçmişte ziyaret edilen semt eşleşmesi (`+24`), onaylı Pro derin su önceliği (`+28`), henüz katılınmamış olma (`+14`) ve organize etkinlik türü (`+8`).
- Ana sayfadaki `#home-dive-rec` kartı `Haritada Gör` (`CoryCore.Map.flyToEventSpot`) ve `Etkinliğe Katıl` (`CoryCore.State.toggleJoinEvent`) aksiyonlarıyla tam reaktif çalışır.

### 10.3 `L.divIcon` Kirlilik Pin Logo Katmanı & Resize Koruması (`js/map.js`)
- Her kirlilik noktası `.cc-pollution-pin-wrap` (`40×56px`) içinde alt katmanda `encodeURI`-korumalı renkli pin SVG (`kırmızıKirli.svg`, `turuncuKirli.svg`, `sarıKirli.svg`, `yesilKirli.svg`) ve üst merkezde (`top: 7px; width: 25px; height: 25px`) beyaz `assets/logo.svg` katmanıyla çizilir.
- `L.HeatLayer.prototype._redraw` üzerine eklenen sıfır boyut tuval koruması (`width === 0 || height === 0` kontrolü) ile mobil/masaüstü pencere yeniden boyutlandırmalarında dahi konsol hatası oluşmaz.


---

## 11. Adım 6 (Final) — Okyanus-Turkuaz Cila, Sıvı Sayfa Geçişi, Popup'sız Giriş/Hesap ve AI OCR Mimarisi

### 11.1 `js/ocr.js` (`CoryCore.OCR`)
- **Hibrit Client-Side OCR:** `Tesseract.js v5` CDN üzerinden yüklenir.
- `scanCertificateFile(file)`: Yüklenen görselde `4.5s` zaman aşımı korumasıyla `Tesseract.recognize(file, 'eng')` çalıştırır; çıkarılan metinden kurum (`TSSF / CMAS / PADI / SSI / NAUI`), belge numarası ve geçerlilik yılını düzenli ifadelerle ayrıştırır. Ağ yavaşlığı veya PDF yüklemesi durumunda kesintisiz akıllı yedek sonucunu döner.
- `scanSampleCertificate()`: Jüri demosu için örnek CMAS/TSSF sertifikası üzerinde tek tıkla tarama ve ön denetim sonucu (`%97 Güven`) üretir.

### 11.2 Popup'sız Giriş/Kayıt ve Sağ Üst Morphing Hesap Menüsü (`js/auth.js`)
- **Sayfa İçi Auth (`setWelcomeMode`):** Karşılama ekranının sağındaki `#welcome-card-shell` konteyneri `welcome` ↔ `login` ↔ `register` durumları arasında modal açmadan anında dönüşür; `Profesyonel Dalgıç` seçilince AI OCR bölümü kart içinde açılır.
- **Sağ Üst Morphing Kart (`openAccountMenu` / `closeAccountMenu`):** `#account-morph-card` bileşeni CSS `grid-template-rows: 0fr → 1fr` ve genişlik geçişiyle üst bardaki hap rozetten yuvarlak menü kartına dönüşür; dışarı tıklandığında veya `Escape` ile pürüzsüzce eski hap boyutuna kapanır.

### 11.3 Sıvı Dolgu Sayfa Geçişi (`js/router.js`) & Çok Katmanlı Su Altı Zemini (`css/style.css`)
- **Sayfa Geçişi (`runLiquidTransition`):** `#page-wipe-overlay` `175ms` dalgalı dolum + içerik değişimi + `195ms` boşaltım (`370ms` toplam) ile sekmeler arası akıcı geçiş sağlar; hızlı ardışık tıklamalarda önceki zamanlayıcıları temizler.
- **Zemin Katman Hiyerarşisi:**
  - `z-index: 0`: `.cc-underwater-bg` (düşük opaklıklı su altı fotoğrafı) + `.cc-app-frame-bg` (çift eksenli okyanus-turkuaz kenar gradyanı)
  - `z-index: 1`: `.cc-bg-watermark-logo` (sağ altta `scaleX(-1)` yarı opak büyük logo) + `.cc-ambient-fish` (14 yüzen balık)
  - `z-index: 10`: `.cc-main` (ana içerik)
  - `z-index: 25`: `.cc-page-wipe` (sıvı geçiş perdesi)
  - `z-index: 30 / 45`: `.cc-sidebar` ve `.cc-navbar` (üstte sabit navigasyon & morphing hesap menüsü)
- **Stok Fotoğraf Yedekliliği:** `js/shop.js`, `js/waste.js` ve `js/state.js` içindeki tüm Unsplash stok görselleri okunabilirlik scrim'i (`object-fit: cover`) ve `onerror` çevrimdışı SVG yedekleriyle korunur.
