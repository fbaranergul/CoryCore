# CoryCore — Her Temiz Damla, Daha İyi Bir Gelecek

**CoryCore**, su kaynaklarındaki kirliliği azaltmak amacıyla kıyı ve sığ sularda çalışan amatör gönüllüleri (magnet fishing ve kıyı toplayıcıları) ile sertifikalı profesyonel dalgıçları akıllı toplama istasyonları, bilimsel su altı yaş analizi ve yerel kadın kooperatifi ödül ekonomisi etrafında bir araya getiren çevre ve sosyal etki platformudur.

---

## Temel Özellikler

- **Çift Rol & Güvenlik Mimarisi:** Kullanıcılar **Amatör Toplayıcı (Kıyı & Magnet Fishing)** veya **Profesyonel Dalgıç** olarak kayıt olur. Profesyonel dalgıçların lisans belgeleri en geç 3 iş günü içinde doğrulanana kadar yalnızca güvenli kıyı/sığ su alanlarına ve etkinliklerine erişim verilir. Jüri demosu için profil menüsünde tek tıkla **`Demo: Lisansı Onayla`** anahtarı ve **`Hızlı Demo Girişi`** bulunur.
- **Akıllı İstasyon QR + Bilimsel Aşınma Analizi + AI Tarama:** 4 adımlı **Ürün ekle** akışında istasyona QR ile bağlanılır; 5 atık türünden (*Plastik, Metal, Ahşap, Cam, Misina*) manuel seçim veya fotoğraf / 3 hazır örnek atık üzerinden **AI ile Tara** çalıştırılır. Plastiklerde *FTIR / Karbonil İndeksi*, metallerde *Oksit & Pas Kalınlığı*, ahşapta *Su Emme & Lif Yumuşaması*, cam/misinada *Yüzey Matlaşma / Tuz Aşınması* sensör göstergeleriyle su altı yaşı (`1–35 Yıl`) ve ekolojik risk orantılı **CoryCoin** canlı hesaplanır.
- **İstanbul İstasyon & Kirlilik Yoğunluğu Haritası (Leaflet.js + OpenStreetMap):** İki modlu interaktif haritada özel `assets/map-pin.svg` istasyon işaretçileri (`QR ile Bağlan` derin bağlantılı) ve 4 seviyeli özel kirlilik SVG pinleri (*Kritik, Yüksek, Orta, Düşük* — üzerinde beyaz CoryCore logosu ile) + ısı haritası yer alır.
- **CoryAI Öneri Motoru & Etkinlikler:** Kaşifin `localStorage.wasteLibrary` toplama geçmişi, önceki bölgeleri ve aktif rolüne göre güvenli İstanbul bölgelerini, hedef atıkları ve **Topluluk Etkinlikleri** arasından **"Sana Özel Dalış Noktası"** kartını ana sayfada canlı önerir.
- **Atık Kütüphanesi (Koleksiyon) & Otomatik Rozet Sistemi:** Toplanan her atık dijital koleksiyon kartı olarak arşivlenir; istasyon, tarih, bilimsel sensör ölçümü ve CoryCoin detayı incelenebilir. 6 otomatik rozet (*İlk Dalga, 10 Yıllık Kalıntı Avcısı, Metal Dedektifi, Kıyı Koruyucusu, Onaylı Derin Dalgıç, Kooperatif Destekçisi*) eylemlere göre anında açılır.
- **Kadın Kooperatifleri & Sosyal Etki Mağazası:** Kazanılan CoryCoin'ler yerel kadın kooperatifleri ve sıfır atık/dalış iş ortaklarında geçerli benzersiz dijital indirim kodlarına (`CORY-KADIN-XXXX`) dönüştürülür ve `Kuponlarım` sekmesinde saklanır.

---

## Kurulumsuz Çalıştırma

Proje sıfır derleme gerektiren saf **HTML5 + CSS3 + Vanilla JavaScript** ile geliştirilmiştir. Tüm veriler tarayıcının `localStorage` (`corycore_state_v1`) deposunda kalıcı olarak tutulur.

1. Depoyu indirin veya klonlayın:
   ```bash
   git clone https://github.com/fbaranergul/CoryCore.git
   cd CoryCore
   ```
2. Herhangi bir statik sunucuyla başlatın (veya doğrudan `index.html` dosyasını tarayıcıda açın):
   ```bash
   # Python ile
   python -m http.server 8765

   # veya Node.js ile
   npx serve . -l 8765
   ```
3. Tarayıcıda `http://localhost:8765/` adresine gidin ve **`Hızlı Demo Girişi`** ile tüm akışı anında deneyimleyin.

---

## Figma → Kod ve Sunum Renk Uyumu Süreci

- **Figma Ekran Sadakati (`Desktop 1–4`):** Sol-üst çift eksenli gradyan çerçeve, `Fredoka 700` yuvarlak kalın tipografi, asimetrik kemer köşeler (`40px 40px 16px 16px` / `34px 34px 14px 14px`), squircle sol menü (`54×54`, `20px`) + konuşma balonu tooltip'ler, **SketchyIcons** (`@sketchyicons/static`) ve fare giriş-çıkış koordinatına göre yayılan dinamik **Cursor-Origin Ink-Fill** mikro-etkileşimleri birebir uygulandı.
- **Sunum Slaydı Renk Harmanı:** Jüri sunumu ile web uygulaması arasında kesintisiz görsel bütünlük sağlamak amacıyla sert saf siyah yerine derin okyanus petrolü (`#0B4F5C`), yüksek kontrastlı alanlarda derin deniz laciverti (`#063744`), üst kenarda `#0F6E7D → #24B3A8 → #F9FCFB`, sol kenarda dengeli `#16D974 → #8CEFC0 → #F9FCFB` gradyanları, sıcak beyaz (`#F9FCFB`) zemin, deniz köpüğü (`#E4F5F2`) ikincil yüzeyler ve arka planda süzülen ambient balık katmanı eklendi.

---

## Yapay Zeka Kullanımı & Şeffaflık

- **Uygulama İçi AI Modülleri (Şeffaf Prototip Mimarisi):**
  - **AI Görsel Atık Tarama (`js/waste.js`):** Hackathon prototipi kapsamında cihazdan yüklenen fotoğrafları tarayıcı içinde sıkıştırıp dosya/görsel sezgisel sınıflandırmasıyla veya 3 hazır örnek atık üzerinden tarama simülasyonu gerçekleştirir; bilimsel yaş analizi ise deterministik malzeme aşınma eğrileriyle (FTIR/Karbonil, Oksit kalınlığı, Su Emme, Tuz Aşınması) şeffaf biçimde hesaplanır.
  - **CoryAI Bölge & Dalış Noktası Öneri Motoru (`js/recommendations.js`):** Dış sunucu veya kapalı kara kutu gerektirmeden kullanıcının yerel `wasteLibrary` geçmişini, ziyaret edilen bölgelerini, topluluk etkinliklerini ve rol güvenlik sınırlarını deterministik puanlama algoritmasıyla analiz eder.
  - **Referans Veri Şeffaflığı:** İstanbul istasyonları ve kirlilik yoğunluğu verileri prototip gösterimi amacıyla hazırlanmış olup harita üzerinde açıkça **`Örnek / Referans verisidir`** etiketiyle belirtilmiştir.
- **Geliştirme Sürecinde AI İş Birliği:** Tüm adım talimatları, mimari kararlar, görsel revizyonlar ve doğrulama kayıtları şeffaflık ilkesiyle [PROMPT_BOOK.md](PROMPT_BOOK.md) ve [ARCHITECTURE.md](ARCHITECTURE.md) dosyalarında belgelenmiştir.

---

## Proje Dokümantasyonu

- [ARCHITECTURE.md](ARCHITECTURE.md) — Dosya yapısı, modül API'leri, bilimsel puanlama formülleri ve `localStorage` veri şeması
- [PROMPT_BOOK.md](PROMPT_BOOK.md) — Adım 1'den Adım 5'e tüm görev talimatları ve tasarım karar kayıtları
