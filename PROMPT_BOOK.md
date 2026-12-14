# CoryCore — Prompt Book & Jüri Şeffaflık Kaydı

Bu doküman, **CoryCore Web Uygulaması**'nın tasarımından final sunumuna kadar geçen 6 geliştirme aşamasını, verilen görev talimatlarını, tasarım/mühendislik kararlarını ve ekip tarafından yapılan **insan yönlendirmesi / görsel denetim müdahalelerini** kronolojik ve denetlenebilir biçimde kayıt altına alır.

---

## Genel Mimari ve Etik İlkeler
- **Teknoloji Tercihi:** Sıfır derleme hatası ve her cihazda anında çalıştırılabilirlik için saf **HTML5 + CSS3 + Vanilla JavaScript** ve tarayıcı `localStorage` kalıcılığı seçildi.
- **İnsan Odaklı Güvenlik:** Amatör gönüllülerin ve henüz uzman onayı almamış dalgıçların tehlikeli derinliklere yönlendirilmesini önleyen sıkı **sığ su koruması** tüm harita, QR, etkinlik ve öneri katmanlarında zorunlu tutuldu.
- **Şeffaflık:** Prototip harita verileri açıkça **`Örnek / Referans verisidir`** olarak etiketlendi; AI OCR ve CoryAI öneri mantığı kapalı sistem yerine denetlenebilir istemci tarafı kurallarla kuruldu.

---

## Adım 1 — İskelet, Tasarım Sistemi ve Giriş/Rol Akışı
- **Hedef:** Figma ekranlarına (`Desktop 1–4`) sadık kalarak L-çerçeveli gradyan tasarımı, `Fredoka` + `Plus Jakarta Sans` tipografisini, **SketchyIcons** (`@sketchyicons/static`) CDN yükleyicisini, 5 sekmeli SPA yönlendirmesini ve çift rollü giriş/kayıt akışını kurmak.
- **Yapılanlar:** `index.html`, `css/tokens.css`, `css/style.css`, `js/icons.js`, `js/state.js`, `js/router.js`, `js/auth.js`, `js/app.js` oluşturuldu; `Assets/` klasörü GitHub Pages uyumu için küçük harfli `assets/` olarak standartlaştırıldı.
- **İnsan Müdahalesi:** Tarayıcı doğrulamasında üst kenar gradyanının sol yeşil şeritle kesişiminde görülen ince beyaz çizgi fark edilerek şeffaf alpha maske ile eksiz hale getirildi.

## Adım 1.5 — Görsel Cila, Asimetrik Köşeler ve Cartoony Mikro-Etkileşimler
- **Hedef:** Figma sanat dilini yakalamak için standart yuvarlak köşeler yerine asimetrik kemer köşeler (`40px 40px 16px 16px` / `34px 34px 14px 14px`), çift eksenli petrol-turkuaz / bahar yeşili gradyanlar ve yukarı zıplamasız arkaplan dolgulu (`cubic-bezier`) hover animasyonları uygulamak.
- **İnsan Müdahalesi:** `390px` mobil tarayıcı testinde yakalanan üst bar yatay taşması ve kaydırma sırasındaki logo okunabilirliği rozet ölçüleri sıkılaştırılarak giderildi.

## Adım 2 — Arayüz Sadeleştirme, Fareye Duyarlı Dolgu + QR İstasyon & Bilimsel-AI Analiz
- **Hedef:** Gereksiz yenileme butonunu, profil durum noktasını ve gri SaaS alt metinlerini kaldırıp sezgisel arayüze geçmek; `js/cursor-fill.js` ile fare giriş-çıkış koordinatından yayılan dinamik dolgu motoru ve 4 adımlı **Ürün ekle** (`js/waste.js`) modülünü kurmak.
- **Yapılanlar:**
  - Sağ üst bar 2 sade rozete indirildi; CoryCoin artışı `requestAnimationFrame` ile canlı animasyonlu hale getirildi; sol menü squircle (`54×54`, `20px`) formuna çekildi.
  - 4 adımlı akış: QR istasyon bağlantısı → 5 manuel tür / AI görsel tarama (fotoğraf + 3 örnek) → bilimsel sensör çubukları (**FTIR/Karbonil, Oksit/Pas, Su Emme, Matlaşma, Tuz Aşınması**) & canlı yaş/CoryCoin hesaplama → `localStorage.wasteLibrary` kaydı ve canlı `Desktop - 3` Koleksiyon ızgarası.
- **İnsan Müdahalesi:** `waves.svg` CDN 404 isteği tespit edilerek `compass` ikonuyla değiştirildi.

## Adım 3 — İkon Titreme Düzeltmesi, Mobil Fade-Out + İstanbul Haritası, CoryAI & Etkinlikler
- **Hedef:** Hover anındaki ikon titremesini kaldırmak, mobil alt menüyü aşağıdan yukarıya yeşil fade-out ile yumuşatmak, Leaflet.js + `leaflet.heat` çift görünümlü İstanbul haritasını, CoryAI öneri motorunu (`js/recommendations.js`) ve Etkinlikler (`js/community.js`) sekmesini kurmak.
- **İnsan Müdahalesi:** Gizli harita sekmesinde `leaflet-heat` `0px` tuval kaynaklı `IndexSizeError` tarayıcı testinde yakalanarak görünürlük ve `_redraw` korumasıyla çözüldü; mobil harita sekme düğmesinin satır kırması tek satıra sabitlendi.

## Adım 4 — Afiş Tasarım Harmanı, Yüzen Balıklar, Özel Kirlilik SVG'leri, Rozetler & Kooperatif Mağazası
- **Hedef:** Marka afişindeki derin okyanus mavisi (`#0B4F5C`) ve sıcak beyaz (`#FAFDFB`) tonlarını harmanlamak, arka plana düşük CPU'lu yüzen balıklar eklemek, özel kirlilik SVG dosyalarını (`kırmızıKirli.svg`, `turuncuKirli.svg`, `sarıKirli.svg`, `yesilKirli.svg`) haritaya bağlamak, dijital koleksiyon detay modalını, 6 otomatik rozeti (`js/badges.js`) ve Kadın Kooperatifleri mağazasını (`js/shop.js`) tamamlamak.
- **İnsan Müdahalesi:** Yerel klasör denetimiyle `yesilKirli.svg` dosya adındaki Türkçe karakter farkı önceden yakalandı; yerel sunucuya UTF-8 URL çözümleme eklendi.

## Adım 5 — Sunum Renk Uyumu, "Hoş Geldin Kaşif!", Etkinlik Tabanlı Dalış Önerisi & Pin Logo Düzeltmesi
- **Hedef:** Jüri sunumuyla birebir renk bütünlüğü (`#0B4F5C`, `#063744`, `#0F6E7D → #24B3A8`, `#16D974 → #8CEFC0`), ana sayfada **"Hoş geldin Kaşif!"** + rol güvenli **"Sana Özel Dalış Noktası"** öneri kartı ve kirlilik pinlerinin üzerinde eksik kalan beyaz CoryCore logosunun düzeltilmesi.
- **İnsan Müdahalesi:** Boş kirlilik pin SVG'lerinin neden logosuz göründüğü kök neden analiziyle tespit edilerek `L.divIcon` çift katmanlı pin (alt: renkli kirlilik SVG, üst merkez: beyaz `assets/logo.svg`) mimarisine geçildi ve 9/9 pin tarayıcı ekran görüntüsüyle doğrulandı.

## Adım 6 (Final) — Okyanus Turkuazı Cila, Hover Kontrast Düzeltmesi, Stok Fotoğraflar, Dolgu Geçişi, Popup'sız Giriş/Hesap & AI OCR
- **Hedef:** Final jüri sunumu öncesinde tüm görsel pürüzleri gidermek, jenerik popup'ları Figma tasarımındaki akışkan sayfa içi bileşenlere dönüştürmek, **Tesseract.js AI OCR** sertifika denetimini ve görselli `README.md` vitrinini tamamlamak.
- **Yapılanlar & İnsan Müdahaleleri:**
  1. **Okyanus-Turkuaz Renk Kaydırması:** Parlak yeşil tonları serin okyanus turkuazına (`#00C8A8`, `#0ABAB5`, `#12B89A`) çekildi.
  2. **Hover Kontrast Düzeltmesi:** Tüm `.cc-fill` elemanlarında içerik katmanı `z-index: 2` ile garantiye alındı, koyu/turkuaz dolguda `#FFFFFF`, beyaz dolguda `#0B4F5C` kuralı zorunlu kılındı; testte yakalanan hesap menüsü avatar ikonu çakışması ve kısa beyaz geçiş parlaması CSS özgüllüğü ve `45ms` renk gecikmesiyle tamamen çözüldü.
  3. **Stok Fotoğraflar & Zengin Su Altı Atmosferi:** 8 mağaza kartı ve örnek/koleksiyon atık kartları okunabilirlik scrim'li `object-fit: cover` stok fotoğraflara (+ çevrimdışı SVG yedeklerine) kavuştu; zemine düşük opaklıklı okyanus fotoğrafı, sağ alta yatay çevrilmiş (`scaleX(-1)`) büyük CoryCore logosu ve **14 adet yüzen balık** eklendi.
  4. **Sayfa Geçiş Dolgusu (`<400ms`):** `js/router.js` içine `370ms` toplam süreli sıvı dolgu-boşaltma sekme geçişi eklendi.
  5. **Popup'sız Giriş/Kayıt & Morphing Hesap Menüsü:** Ortadaki tüm giriş/kayıt/profil modalları kaldırıldı; sağ üstteki `kullanıcıadı` hapı aşağı doğru genişleyen yuvarlak hesap menüsüne (Referans 1), karşılama ekranı ise sayfa içi hap formlu giriş/kayıt konteynerine (Referans 2 — `Desktop - 5`) dönüştürüldü.
  6. **AI OCR Sertifika Denetimi (`js/ocr.js`):** Profesyonel Dalgıç kaydında ve hesap yükseltmesinde **Tesseract.js v5** tabanlı hibrit OCR belgedeki kurum, lisans numarası, geçerlilik yılı ve güven skorunu tarar; 3 iş günü uzman onayı kuralını ve tek tıkla jüri demo onayını sunar.
  7. **Görselli README & Dokümantasyon Denetimi:** Canlı tarayıcıdan 4 gerçek ekran görüntüsü `docs/screenshots/` altına kaydedilip kullanıcı deneyimi odaklı `README.md`, `PROMPT_BOOK.md` ve `ARCHITECTURE.md` final haline getirildi.
