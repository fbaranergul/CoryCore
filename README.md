<div align="center">

# 🌊 CoryCore https://fbaranergul.github.io/CoryCore/#home
### *Her temiz damla, daha iyi bir gelecek*

[![HTML5](https://img.shields.io/badge/HTML5-Zero_Build-0B4F5C?style=for-the-badge&logo=html5&logoColor=white)](#kurulumsuz-calistirma)
[![CSS3](https://img.shields.io/badge/CSS3-Ocean_UI-0ABAB5?style=for-the-badge&logo=css3&logoColor=white)](#ekran-goruntuleri)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS-Modular_SPA-00C8A8?style=for-the-badge&logo=javascript&logoColor=063744)](#30-saniyede-corycore-deneyimi)
[![AI OCR](https://img.shields.io/badge/Tesseract.js-AI_OCR-063744?style=for-the-badge&logo=tesseract&logoColor=white)](#yapay-zeka-kullanimi-ve-seffaflik)

**Su altı ve kıyı temizliğini akıllı istasyonlar, bilimsel yaş analizi, AI doğrulama ve yerel kadın kooperatifi ödülleriyle buluşturan çevre & sosyal etki platformu.**

</div>

---

## ✨ 30 Saniyede CoryCore Deneyimi

| Adım | Ne Yaparsın? | Seni Ne Karşılar? |
| :--- | :--- | :--- |
| **1. 🤿 Güvenli Giriş** | **Amatör Toplayıcı** veya **Profesyonel Dalgıç** olarak kayıt ol | Pro Dalgıç sertifikası **AI OCR (Tesseract.js)** ile ön denetimden geçer; 3 iş günü uzman onayına kadar güvenli sığ su yetkisi aktiftir. |
| **2. 📡 İstasyon & AI Analiz** | Akıllı istasyona **QR ile bağlan**, atığını tara | Plastikte **FTIR**, metalde **Oksit**, ahşapta **Su Emme** ölçümüyle su altı yaşı (`1–35 Yıl`) ve **CoryCoin** canlı hesaplanır. |
| **3. 🗺️ Harita & CoryAI** | İstanbul istasyonlarını ve kirlilik yoğunluğunu keşfet | **CoryAI**, toplama geçmişine ve rolüne göre güvenli bölgeleri ve **Sana Özel Dalış Noktasını** canlı önerir. |
| **4. 🧺 Kooperatif Ödülleri** | Kazandığın **CoryCoin**'leri mağazada harca | Yerel kadın kooperatiflerinde geçerli benzersiz dijital indirim kuponu (`CORY-KADIN-XXXX`) anında üretilir ve rozetler açılır. |

---

## 📸 Ekran Görüntüleri

### 🏠 Ana Sayfa & Sana Özel Dalış Noktası
Su altı arka planı, süzülen 14 balık, hızlı aksiyonlar, canlı etki sayaçları ve topluluk etkinliklerinden rol güvenli dalış noktası önerisi:

![CoryCore Ana Sayfa](docs/screenshots/home.png)

### 🗺️ İstanbul Kirlilik Yoğunluğu Haritası & CoryAI
Özel renkli kirlilik pinleri (merkezinde beyaz CoryCore logosuyla), termal yoğunluk katmanı, referans veri etiketi ve `map.flyTo` destekli CoryAI bölge önerileri:

![CoryCore Harita ve Kirlilik Yoğunluğu](docs/screenshots/map-pollution.png)

### 🔐 Popup'sız Giriş / Kayıt & AI OCR Sertifika Denetimi
Sayfa içi akışkan kayıt kartı ve Profesyonel Dalgıçlar için tek tıkla test edilebilen **Tesseract.js + CoryAI OCR** sertifika taraması:

![CoryCore Kayıt ve AI OCR](docs/screenshots/auth-ocr.png)

### 🛍️ Kadın Kooperatifleri Mağazası & Dijital Kuponlar
Yerel kalkınmayı destekleyen stok fotoğraflı ödül vitrini, canlı bakiye güncellemesi ve kopyalanabilir dijital indirim kodları:

![CoryCore Mağaza ve Kadın Kooperatifleri](docs/screenshots/shop.png)

---

## 🚀 Kurulumsuz Çalıştırma

Derleme, paket kurulumu veya API anahtarı gerektirmez — tüm veriler tarayıcıdaki `localStorage` (`corycore_state_v1`) deposunda kalıcıdır.

```bash
git clone https://github.com/fbaranergul/CoryCore.git
cd CoryCore
python -m http.server 8765
```

Ardından tarayıcıda **`http://localhost:8765/`** adresini açın ve **`Hızlı Demo Girişi`** ile tüm akışı tek tıkla deneyin.

> 💡 **Jüri Hızlı Test İpucu:** Sağ üstteki kullanıcı adına tıklayarak açılan hesap menüsünden **`Demo: Uzman Onayı`** anahtarını açıp kapatabilir, derin su erişimi ve **Sana Özel Dalış Noktası** önerisinin canlı değişimini anında gözlemleyebilirsiniz.

---

## 🤖 Yapay Zeka Kullanımı ve Şeffaflık

- **🔍 AI OCR Sertifika Ön Denetimi (`js/ocr.js`):** İstemci tarafında **Tesseract.js v5** ile yüklenen dalış sertifikası görselinden kurum (`CMAS/TSSF/PADI/SSI`), belge numarası ve geçerlilik yılı çıkarılır; yavaş ağ/PDF senaryoları için şeffaf yedek akış mevcuttur. Kesin derin su yetkisi her zaman insan uzman onayına (en geç 3 iş günü) bağlıdır.
- **🧪 AI Atık Tarama & Bilimsel Yaş Analizi (`js/waste.js`):** Fotoğraf veya örnek atıklar üzerinden tarama simülasyonu çalışır; su altı yaşı ve CoryCoin ödülü kapalı kara kutu yerine belgelenmiş deterministik malzeme aşınma formülleriyle hesaplanır.
- **🧭 CoryAI Bölge & Etkinlik Öneri Motoru (`js/recommendations.js`):** Kullanıcının yerel `wasteLibrary` geçmişini ve güvenlik rolünü tarayıcı içinde şeffaf puanlama katsayılarıyla eşleştirir.
- **📍 Referans Veri Şeffaflığı:** Haritadaki istasyon ve kirlilik yoğunluğu noktaları prototip gösterim verisidir ve arayüzde açıkça **`Örnek / Referans verisidir`** rozetiyle etiketlenmiştir.

---

## 📚 Jüri & Geliştirici Dokümantasyonu

- 📖 [**PROMPT_BOOK.md**](PROMPT_BOOK.md) — Adım 1'den Adım 6'ya tüm geliştirme adımları, insan tasarım müdahaleleri ve etik AI kayıtları
- 🏗️ [**ARCHITECTURE.md**](ARCHITECTURE.md) — Modüler dosya mimarisi, veri şeması, OCR / öneri / yaş analizi formülleri
