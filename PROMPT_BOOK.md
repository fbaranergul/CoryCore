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


---

## ADIM 1.5 — Görsel Revizyon ve Cartoony Mikro-Etkileşimler

### Tarih
14 Aralık 2026

### Adım Talimatı Özeti
Mevcut çalışan hiçbir JS fonksiyonu, state yapısı veya SPA yönlendirmesi değiştirilmeden yalnızca CSS token ve mikro-etkileşim katmanı orijinal Figma sanat diline birebir uyarlandı:
1. **Asimetrik Kemer Köşeler (Squircle / Arch):** Ana aksiyon dış kutusu `40px 40px 16px 16px`, içteki 3 aksiyon kartı `34px 34px 14px 14px`, konuşma balonu tooltip `24px` ve belirgin gölgeli forma çekildi. İç kartlar kareye yakın kompakt orana getirildi, ikonlar kalın konturlu `48px` boyutuna yükseltildi.
2. **Çift Eksenli Gradyan & Renk Uyumu:** Sol üst köşedeki aşırı neon yeşil patlaması giderildi. Üst bar derin turkuaz-petrol tonundan (`#1D9A94` → `#5CD6C8` → saydam) beyaza, sol sidebar ise canlı bahar yeşilinden (`#1AE86D` → `#8CF5B5` → saydam) beyaza yumuşakça eritildi. Ana aksiyon dış kutusuna `#00E5C8` → `#00E66B`, iç 3 karta ise buz turkuazından beyaza (`#D8FAF5` → `#F7FEFC`) gradyan uygulandı. Başlıklarda `Fredoka 700` ve `-0.02em` harf aralığı kullanıldı.
3. **Cartoony Arkaplan Dolgulu Hover Animasyonları:** Yukarı zıplama (`translateY(-...)`) ve genel büyüme (`scale(1.03)`) animasyonları tamamen kaldırıldı. Yerine `cubic-bezier(0.34, 1.56, 0.64, 1)` yaylı eğriyle çalışan arkaplan dolgu (`::before`) animasyonları eklendi:
   - İçteki 3 aksiyon kartı: Alttan dalgalı/yuvarlak sıvı gibi yükselerek koyu mürekkep siyahına (`#111827`) doluyor, ikon/yazı beyaza dönüyor, `:active` ile `scale(0.96)` göçüyor.
   - Sol sidebar yuvarlak ikonları: Merkezden dışa doğru yeşil-turkuaz gradyanlı daire yayılıyor, ikon beyazlaşıyor ve `rotate(-8deg)` çizgi film sekmesi yapıyor.
   - Üst sağ rozetler ve alt istatistik kartları: Soldan sağa veya merkezden yayılan renk dolgusuyla (siyah veya canlı zümrüt yeşili) yüksek kontrastlı dolum uygulandı.
4. **Mobil Üst Bar Düzeltmesi (`390px`):** Canlı tarayıcı doğrulamasında yakalanan dar mobil ekran yatay taşma ve kaydırma sırasındaki okunabilirlik sorunu, sıkılaştırılmış rozet ölçüleri ve yumuşak üst bar arka plan gradyanıyla giderildi.

### Güncellenen Dosyalar
- `css/tokens.css`
- `css/style.css`
- `PROMPT_BOOK.md`
- `ARCHITECTURE.md`


---

## ADIM 2 — Görsel Sadeleştirme, Dinamik Fare Dolgulu Hover + QR İstasyon, Bilimsel Aşınma Analizi ve AI Atık Tarama

### Tarih
14 Aralık 2026

### Yapılan Arayüz Temizliği ve Tasarım Düzeltmeleri
1. **Sağ Üst Bar Sadeleştirme:** Yenileme (`refresh-cw`) butonu ve kullanıcı adı rozetindeki sarı/yeşil durum noktası tamamen kaldırıldı. Sağ üstte yalnızca `[fish CoryCoin]` ve `[user kullanıcıadı]` hap rozetleri bırakıldı; bakiye değişikliklerinde `requestAnimationFrame` tabanlı canlı sayı artışı ve kısa nabız (`is-bumping`) animasyonu eklendi.
2. **Squircle Sol Sidebar:** Sol menüdeki 5 buton tam daireden çıkarılarak Figma tasarımındaki yumuşak squircle formuna (`54px × 54px`, `border-radius: 20px`) getirildi.
3. **Minimal & Sezgisel UI:** Ana sayfadaki uzun sarı uyarı kutusu ve 3 SaaS istatistik kartı kaldırılarak tek satırlık sade yetki hapına indirgendi. Tüm sayfalarda ve modallarda gereksiz gri alt metinler ve uzun paragraflar temizlendi.
4. **Fareye Duyarlı (Cursor-Origin) Dinamik Dolgu (`js/cursor-fill.js`):** Sabit yönlü dolgu animasyonları kaldırıldı. Tüm `.cc-fill` buton, sidebar ve kartlarında `mouseenter` / `mouseleave` koordinatlarından `--mouse-x`, `--mouse-y` ve en uzak köşe çapı (`--fill-size`) hesaplanarak farenin girdiği noktadan yayılan ve çıktığı noktaya çekilen (`cubic-bezier(0.34, 1.4, 0.64, 1)`) cartoony dolgu efekti eklendi.

### Adım 2 Fonksiyonel Modül: "Ürün ekle" (`js/waste.js`) & Canlı Koleksiyon
1. **Adım A — İstasyon QR Bağlantısı:** Animasyonlu QR tarama kutusu ve tek tıkla **"İstasyon QR Okut"** akışı eklendi. Rol *Amatör* veya onaysız *Profesyonel Dalgıç* ise yalnızca kıyı/sığ su istasyonları (`Kadıköy Sahil #04`, `Karaköy İskele #02`, `Beşiktaş Sahil #07`) açılır; derin su istasyonları (`Adalar Dalış #11`, `Sarıyer Boğaz #15`) lisans onaylanana kadar kilitli görünür.
2. **Adım B — Manuel Tür Seçimi & AI Görsel Tarama:** 5 büyük SketchyIcons kartı (**Plastik**, **Metal**, **Ahşap**, **Cam**, **Misina**) ve **"AI ile Tara"** (cihazdan gerçek fotoğraf yükleme + 3 hazır örnek atık kartı: *Paslı Metal*, *Yosunlu Şişe*, *Aşınmış Tahta*) eklendi. Tarama animasyonu sonrası tür ve aşınma metriği otomatik doldurulur.
3. **Adım C — Bilimsel Su Altı Yaş Analizi & Canlı CoryCoin:**
   - **Plastik:** `FTIR / Karbonil İndeksi` (`maxYears: 35`, `baseCoin: 30`, `riskMultiplier: 1.45`)
   - **Metal:** `Oksit & Pas Kalınlığı` (`maxYears: 28`, `baseCoin: 25`, `riskMultiplier: 1.25`)
   - **Ahşap:** `Su Emme & Lif Yumuşaması` (`maxYears: 18`, `baseCoin: 18`, `riskMultiplier: 0.95`)
   - **Cam:** `Yüzey Matlaşma` (`maxYears: 32`, `baseCoin: 20`, `riskMultiplier: 1.10`)
   - **Misina:** `Tuz Aşınması` (`maxYears: 30`, `baseCoin: 40`, `riskMultiplier: 1.65`)
   - Formül: `estimatedYears = max(1, round((metricPercent / 100) * maxYears))` ve `coryCoin = round((baseCoin + estimatedYears * 7.5) * riskMultiplier)`.
4. **Adım D — Onay & Canlı Senkronizasyon:** **"İstasyona Bırak & CoryCoin Kazan"** aksiyonu bakiyeyi animasyonlu artırır, atığı `localStorage` içindeki `wasteLibrary` dizisine kaydeder ve Figma `Desktop - 3` düzenindeki Koleksiyon ızgarasını canlı günceller.

### Eklenen / Güncellenen Dosyalar
- `js/cursor-fill.js` (yeni)
- `js/waste.js` (yeni)
- `index.html`, `css/tokens.css`, `css/style.css`, `js/icons.js`, `js/state.js`, `js/auth.js`, `js/app.js`
- `PROMPT_BOOK.md`, `ARCHITECTURE.md`


---

## ADIM 3 — İkon Titreme Düzeltmesi, Mobil Bottom Bar Fade-Out + İstanbul İstasyon & Kirlilik Haritası, CoryAI Öneri Motoru ve Etkinlikler

### Tarih
14 Aralık 2026

### Yapılan Görsel Düzeltmeler
1. **İkon Titreme (Jitter) Düzeltmesi:** Sol sidebar ve kartlardaki SketchyIcons ikonlarından `rotate`/`scale` hover animasyonları tamamen kaldırıldı; `.cc-icon` ve `svg` üzerine `transform: translateZ(0); backface-visibility: hidden;` uygulanarak yalnızca fareye duyarlı `::before` dolgu katmanının genişlemesi sağlandı.
2. **Mobil Alt Menü (`<768px`) Yeşil Fade-Out:** Keskin alt bar ve gölge kaldırıldı; aşağıdan yukarıya beyaza/şeffafa eriyen `linear-gradient(0deg, #1AE86D 0%, rgba(140, 245, 181, 0.85) 55%, rgba(255, 255, 255, 0) 100%)` gradyanı üzerinde yüzen beyaz squircle butonlar eklendi.

### Haritalar Sekmesi (`js/map.js`) & CoryAI Öneri Motoru (`js/recommendations.js`)
1. **Çift Görünümlü İstanbul Haritası (Leaflet.js + OpenStreetMap + `leaflet.heat`):**
   - **`İstasyonlar` Görünümü:** 7 İstanbul noktası (*Kadıköy, Karaköy/Haliç, Beşiktaş, Zeytinburnu, Büyükçekmece, Adalar, Sarıyer*) üzerinde özel `assets/map-pin.svg` işaretçileri. Amatör/onaysız Pro kullanıcılar derin su istasyonlarını kilitli görür; pine tıklanınca doluluk oranı, derinlik etiketi ve doğrudan o istasyonla Adım 2 analizini başlatan **`QR ile Bağlan`** butonu açılır.
   - **`Kirlilik Yoğunluğu` Görünümü:** `leaflet.heat` termal katmanı + tıklanabilir çok katmanlı yoğunluk daireleri + 4 seviyeli lejant (*Kritik, Yüksek, Orta, Düşük*). Kirlilik bölgesine tıklandığında baskın atık türü, tahmini ortalama yaş ve istasyon/QR bağlantısı açılır.
2. **CoryAI Akıllı Bölge & Hedef Ürün Öneri Paneli:**
   - `localStorage.wasteLibrary` koleksiyonunu, aktif dalış rolünü ve geçmiş ziyaret edilen istasyonları analiz ederek rol güvenliğine uygun 3 İstanbul bölgesini skorlayıp önerir; kartlara tıklandığında harita `map.flyTo(...)` ile o noktaya odaklanır.
   - Altında baskın atık türüne göre 3 hedef atık/ekipman kartı sunar; yeni atık eklendiğinde veya rol değiştiğinde canlı yenilenir.

### Etkinlikler & Topluluk Sekmesi (`js/community.js`)
- İstanbul toplu temizlik etkinlikleri (`Amatör Açık` / `Pro Dalgıç` rozeti, bonus CoryCoin, katılımcı sayısı, filtreler ve `localStorage` kalıcılı **`Katıl` / `Katıldın`** düğmesi) eklendi. Onaysız kullanıcılar derin su etkinliklerine katılmak istediğinde güvenli sığ su uyarısı alır.
- **`+ Etkinlik / İhbar`** modalı ile yeni topluluk etkinliği veya doğrudan haritanın kirlilik katmanına da yansıyan yeni **Kirlilik İhbarı** oluşturma akışı eklendi.

### Eklenen / Güncellenen Dosyalar
- `js/recommendations.js` (yeni)
- `js/map.js` (yeni)
- `js/community.js` (yeni)
- `index.html`, `css/style.css`, `js/icons.js`, `js/state.js`, `js/waste.js`, `js/app.js`
- `PROMPT_BOOK.md`, `ARCHITECTURE.md`


---

## ADIM 4 — Tasarım Harmanı, Yüzen Arka Plan Balıkları, Özel Kirlilik SVG'leri + Koleksiyon/Rozetler ve Kadın Kooperatifleri Mağazası

### Tarih
14 Aralık 2026

### Yapılan Yenilikler
1. **Marka Afişi Renk Harmanı & Yüzen Balıklar:**
   - Marka afişindeki derin okyanus/petrol mavisi (`#0B4F5C`) ve sıcak beyaz (`#FAFDFB`) tonları mevcut yeşil-turkuaz tasarım diline, başlıklara, vizyon kartına, rozet çerçevelerine ve mağaza kartlarına harmanlandı.
   - İçerik alanının arkasına (`z-index: 1`, `pointer-events: none`) düşük CPU tüketimli CSS `@keyframes` (`translate3d`) ile sağdan sola ve soldan sağa süzülen 6 adet yarı saydam (`opacity: 0.08–0.12`) minimal balık SVG animasyonu eklendi.
2. **Ana Sayfa Zenginleştirme (2 Kompakt Satır):**
   - **Üst Satır (Vizyon & Etki Kartı):** *"Her temiz damla, daha iyi bir gelecek"* sloganı, canlı `Toplam Atık`, `Temizlenen Yıl` ve `Aktif Rozet` sayaçları + tek tıkla rol/lisans hapı.
   - **Alt Satır (Son Eklenenler & Hızlı Öneri Şeridi):** Son toplanan 2 atık kartı (tıklandığında Koleksiyon detay modalını açar) ve CoryAI'ın rol bazlı 1 yakın bölge önerisi (tıklandığında Harita'yı o bölgeye odaklar).
3. **Haritalar Güncellemesi (Özel Kirlilik SVG'leri + Referans Etiketi):**
   - `Kirlilik Yoğunluğu` görünümünde renkli noktalar yerine `assets/` klasöründeki özel SVG işaretçileri (`kırmızıKirli.svg`, `turuncuKirli.svg`, `sarıKirli.svg`, `yesilKirli.svg`) Leaflet `L.icon` olarak eşleştirildi; `Bebek Sahil` (`Düşük`) noktası eklenerek 4 seviyenin tamamı haritada gösterildi.
   - Harita çerçevesine her iki görünümde de görünen **`Örnek / Referans verisidir`** hap etiketi eklendi.
4. **Koleksiyon Detay Kartı & Otomatik Rozet Motoru (`js/badges.js`):**
   - `Atıklarım` / `Rozetlerim` alt sekmeleri eklendi. Herhangi bir atık kartına tıklandığında istasyon, tarih, bilimsel ölçüm (FTIR / Oksit / Su Emme), su altı yaşı ve CoryCoin ödülünü gösteren dijital koleksiyon detay modalı açılır.
   - 6 otomatik rozet (*İlk Dalga, 10 Yıllık Kalıntı Avcısı, Metal Dedektifi, Kıyı Koruyucusu, Onaylı Derin Dalgıç, Kooperatif Destekçisi*) canlı değerlendirilir ve yeni rozet açıldığında bildirim verilir.
5. **Mağaza & Kadın Kooperatifleri (`js/shop.js`):**
   - Kadın kooperatifleri ve sıfır atık / dalış iş ortaklarına ait 8 ödül kartı (`Desktop - 3` kart düzeni), canlı CoryCoin düşümü, benzersiz dijital indirim kodu üretimi (`CORY-KADIN-XXXX`), tek tıkla kopyalanabilen kupon modalı ve `localStorage` kalıcılı **`Kuponlarım`** sekmesi eklendi.

### Eklenen / Güncellenen Dosyalar
- `assets/kırmızıKirli.svg`, `assets/turuncuKirli.svg`, `assets/sarıKirli.svg`, `assets/yesilKirli.svg`
- `js/badges.js` (yeni)
- `js/shop.js` (yeni)
- `index.html`, `css/tokens.css`, `css/style.css`, `js/icons.js`, `js/state.js`, `js/waste.js`, `js/map.js`, `js/app.js`
- `PROMPT_BOOK.md`, `ARCHITECTURE.md`


---

## ADIM 5 — Sunum Renk Uyumu, "Hoş Geldin Kaşif!", Etkinlik Tabanlı Dalış Noktası Önerisi ve Kirlilik Pin Logo Düzeltmesi

### Tarih
14 Aralık 2026

### Yapılan Final Cila ve Bugfix'ler
1. **Sunum Slaydıyla Renk ve Ton Uyumu (`css/tokens.css`, `css/style.css`):**
   - Ana metin ve başlıklarda sert siyah yerine derin okyanus petrolü (`#0B4F5C`), yüksek kontrastlı butonlar ve koleksiyon kart üstlerinde derin deniz laciverti (`#063744`) uygulandı.
   - Üst bar `#0F6E7D → #24B3A8 → #F9FCFB`, sol kenar ve mobil alt bar `#16D974 → #8CEFC0 → #F9FCFB` geçişine çekildi; zemin `#F9FCFB`, ikincil kart/rozet yüzeyleri `#E4F5F2` deniz köpüğü tonuna sabitlendi.
   - Cursor-origin dolgu renkleri koyu petrol (`#0B4F5C`) ve canlı CoryCore yeşili (`#16D974`) ile harmonize edildi.
2. **Ana Sayfa "Hoş geldin Kaşif!" Karşılaması (`index.html`):**
   - Ana sayfanın en üstüne derin okyanus petrolü renginde **"Hoş geldin Kaşif!"** karşılaması ve hemen altına **"Ne yapmak istersin?"** hiyerarşisi eklendi.
3. **Etkinlik Tabanlı Canlı "Sana Özel Dalış Noktası" Önerisi (`js/recommendations.js`, `js/app.js`, `js/map.js`):**
   - `recommendDiveEvent(state)` fonksiyonu kaşifin `wasteLibrary` toplama geçmişini (baskın atık türü + geçmiş bölgeler) ve aktif rol güvenlik kuralını analiz ederek Topluluk Etkinlikleri arasından en uygun dalış/temizlik noktasını seçer (Amatör veya onaysız Pro kullanıcıya asla derin su etkinliği önerilmez).
   - Ana sayfada **`Haritada Gör`** (`CoryCore.Map.flyToEventSpot`) ve **`Etkinliğe Katıl`** / **`Katıldın`** aksiyonlarını içeren canlı kart eklendi.
4. **Kirlilik Haritası Pin Logo Hatası Düzeltmesi (`js/map.js`, `css/style.css`):**
   - Kirlilik yoğunluğu pinleri `L.divIcon` yapısına geçirilerek alt katmanda `encodeURI(...)` ile yüklenen renkli kirlilik SVG'si (`kırmızıKirli.svg`, `turuncuKirli.svg`, `sarıKirli.svg`, `yesilKirli.svg`), tam merkez üstünde ise `assets/logo.svg` (beyaz CoryCore logosu, `25×25px`) taşmadan ve 0×404 ile hizalandı.
   - Gizli sekmede pencere yeniden boyutlandırmasında `leaflet-heat` `0px` tuval hatasını engelleyen `_redraw` koruması eklendi.
5. **Jüriye Hazır Dokümantasyon:** `README.md`, `PROMPT_BOOK.md` ve `ARCHITECTURE.md` final sunuma uygun biçimde güncellendi.
