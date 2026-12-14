# CoryCore — Prompt Book

Bu dosya, CoryCore Web Uygulaması geliştirme sürecinde verilen tüm adım talimatlarını, alınan tasarım/mimari kararlarını ve tamamlanan çıktıları kayıt altına alır.

---

## ADIM 1 — İskelet, Tasarım Sistemi ve Giriş/Rol Akışı

### Tarih
14 Aralık 2026

### Adım Talimatı Özeti
1. **Proje Vizyonu ve Konusu:**
   - Su kaynaklarındaki kirliliği azaltmak için amatör gönüllüleri (kıyı & magnet fishing) ve sertifikalı profesyonel dalgıçları bir araya getiren çevre ve sosyal etki platformu.
   - Çift rol & güvenlik modeli: Profesyonel dalgıçların lisans belgeleri en geç 3 iş günü içinde doğrulanana kadar yalnızca güvenli kıyı/sığ su yetkisi aktif olur.
   - Akıllı istasyonlar (QR), bilimsel atık yaş analizi (plastik FTIR/karbonil indeksi, metal oksit/pas kalınlığı, ahşap su emme/lif yumuşama), CoryCoin ödüllendirmesi, kadın kooperatifleri kupon mağazası ve Adım 2–3'te eklenecek AI modülleri için modüler altyapı.
2. **Tasarım Dili ve Hizalama:**
   - Saf **HTML5 + CSS3 + Vanilla JavaScript**, `localStorage` kalıcılığı.
   - 4 Figma ekranına (`Desktop - 1..4`) sadık: sol kenar ve üst bar boyunca bulanık kenarlı parlak yeşil (`#00F56B`) → turkuaz (`#00C9B7`) L-çerçeve ve temiz beyaz çalışma alanı.
   - `Fredoka` + `Plus Jakarta Sans` tipografi, yüksek kontrast siyah/beyaz hap butonlar, `border-radius: 20px–28px` yuvarlak kart dili.
   - Tüm arayüz ikonları **SketchyIcons** (`@sketchyicons/static` jsDelivr CDN); logo `assets/logo.svg`, harita pini `assets/map-pin.svg`.
   - Sabit `72px` üst bar, `84px` sol sidebar + 5 yuvarlak beyaz ikon ve sağında üçgen ok uçlu konuşma balonu tooltip, `<768px` mobil ekranlarda sabit alt menü.
3. **Adım 1 Ekranları:**
   - **Karşılama, Giriş ve Kayıt Ekranı (`Desktop - 2`):** Sol büyük beyaz logo, sağda "CoryCore'a hoş geldin!" + yeşil hap konteyner içinde beyaz **Giriş Yap** + siyah **Kayıt Ol**, **Hızlı Demo Girişi**, Amatör Toplayıcı / Profesyonel Dalgıç rol seçimi, Profesyonel Dalgıç seçilince dalış lisansı belge yükleme alanı, bekleyen doğrulama uyarısı ve profil menüsünde tek tıkla **"Demo: Lisansı Onayla"** anahtarı.
   - **Ana Uygulama İskeleti (`Desktop - 1`):** 5 sekme arasında sayfa yenilenmeden SPA geçişi, Ana Sayfa'da "Ne yapmak istersin?" + 3 eşit kart (**Ürün ekle**, **İstasyon Bul**, **CoryCoin Harca**) + altında yetki durumu ve mini istatistik özeti; diğer 4 sekme için temiz yer tutucu kaplar.
4. **Dokümantasyon ve GitHub:**
   - `PROMPT_BOOK.md` ve `ARCHITECTURE.md` oluşturma, yerel doğrulama ve `main` dalına commit/push.

### Alınan Teknik Kararlar ve Yapılanlar
- **Çapraz Platform Varlık Yönetimi:** Mevcut `Assets/` klasörü küçük harfli `assets/` olarak standartlaştırıldı (`assets/logo.svg`, `assets/map-pin.svg`) ki hem Windows hem Linux/GitHub Pages ortamlarında 404 oluşmasın.
- **SketchyIcons CDN Yükleyicisi (`js/icons.js`):** `@sketchyicons/static@latest/icons/<ikon>.svg` üzerinden SVG'leri asenkron çeker, bellek içi önbelleğe alır (`Map`), renklerin beyaz/siyah butonlara otomatik uyum sağlaması için `currentColor` normalizasyonu uygular ve çevrimdışı yedek SVG desteği barındırır.
- **Sıfır Derleme & Çift Mod Uyumluluğu:** ES modül CORS engeline takılmamak için klasik `defer` script yüklemesi ve `window.CoryCore` ad alanı tercih edildi; uygulama hem yerel sunucuda hem de doğrudan `index.html` açılarak çalışır.
- **Kalıcı State ve Modüler Genişleme (`js/state.js`):** Tüm oturum, kullanıcılar, rol, lisans durumu, CoryCoin ve istatistik verileri `corycore_state_v1` anahtarıyla `localStorage`'a yazılır. Adım 2–4 için `wasteCollection`, `stations`, `communityEvents`, `coupons`, `badges` ve `aiContext` alanları şemaya eklendi.
- **Jüri Demo Akışı:** Tek tıkla **Hızlı Demo Girişi**, başlangıçta `12345` CoryCoin ve `Profesyonel Dalgıç (Lisans Doğrulaması Bekleniyor)` durumuyla açılır; profil modalındaki **Demo: Lisansı Onayla** anahtarıyla derin su yetkisine geçiş canlı gösterilebilir.

### Oluşturulan / Güncellenen Dosyalar
- `index.html`
- `css/tokens.css`
- `css/style.css`
- `js/icons.js`
- `js/state.js`
- `js/router.js`
- `js/auth.js`
- `js/app.js`
- `assets/logo.svg` & `assets/map-pin.svg`
- `PROMPT_BOOK.md`
- `ARCHITECTURE.md`

### Sonraki Adımlar (Onay Bekleniyor)
- **Adım 2:** İnteraktif İstanbul Akıllı İstasyon Haritası, QR kod ile istasyon bağlantısı, bilimsel yaş analizi (FTIR/oksit/lif) ile atık ekleme akışı ve Atık Kütüphanesi (Koleksiyon) kartları.
- **Adım 3:** Görsel destekli AI Atık/Aşınma Asistanı, rol bazlı güvenlik öneren CoryAI Danışmanı ve Toplu Temizlik Etkinlikleri sayfası.
- **Adım 4:** Kadın Kooperatifleri & Anlaşmalı Mağaza ekranı, CoryCoin → dijital indirim kuponu dönüşümü ve Rozet Sistemi.
