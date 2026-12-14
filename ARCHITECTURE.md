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
