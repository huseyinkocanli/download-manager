# 🚀 Akıllı İndirme Yöneticisi

Chrome için gelişmiş indirme yönetim eklentisi. Chrome Downloads API ile entegre çalışan, akıllı özellikler ve profesyonel kullanıcı deneyimi sunan kapsamlı indirme yöneticisi.

## ✨ Öne Çıkan Özellikler

### 🎯 **Gelişmiş İndirme Yönetimi**
- **Chrome Downloads API** entegrasyonu
- **Gerçek zamanlı hız hesaplama** ve ilerleme takibi
- **Otomatik yeniden deneme** (yapılandırılabilir)
- **İptal/Duraklat/Devam ettir** kontrolleri
- **Öncelik sistemi** (Yüksek/Normal/Düşük)
- **Toplu işlemler** desteği

### 🔗 **Akıllı Link Yakalama**
- **25+ dosya türü** otomatik algılama
- **Kullanıcı onayı** ile güvenli indirme
- **Sağ tık menü** entegrasyonu
- **Sayfa içi widget'lar** ve bildirimler
- **Link toplayıcı** (harvester) özelliği

### 📊 **Kapsamlı Analytics**
- **5 ana sekme**: İndirmeler, Analytics, Araçlar, Güvenlik, Ayarlar
- **Detaylı istatistikler**: Günlük/saatlik trendler
- **Kategori dağılımı** analizi (Chart.js)
- **Hız geçmişi** ve performans metrikleri
- **Export/Import** özellikleri (JSON, CSV)

### 🎨 **Modern UI/UX**
- **3 tema seçeneği**: Açık, Koyu, Mavi
- **Responsive tasarım** ve animasyonlar
- **Arama ve filtreleme** özellikleri
- **Sürüklenebilir widget'lar**
- **Gerçek zamanlı güncellemeler**

### 🛠️ **Gelişmiş Araçlar**
- **Manuel indirme**: URL girme
- **Toplu indirme**: Çoklu URL desteği
- **Zamanlanmış indirme**: Tarih/saat belirleme
- **QR kod oluşturucu**
- **Link toplayıcı** (sayfa tarama)
- **Gelişmiş arama** özellikleri

### 🛡️ **Güvenlik & Gizlilik**
- **Blacklist/Whitelist** domain yönetimi
- **Duplicate detection** (tekrar algılama)
- **Hash doğrulama** desteği
- **Gizlilik modu**
- **Güvenlik istatistikleri**

### 📱 **Sayfa İçi Widget'lar**
- **Sürüklenebilir widget** tasarımı
- **Gerçek zamanlı ilerleme** gösterimi
- **Kategori etiketleri** ve ikonlar
- **Hızlı erişim** butonları

## 🎯 **Desteklenen Dosya Türleri**

| Kategori | Uzantılar |
|----------|-----------|
| 🖼️ **Görsel** | jpg, jpeg, png, gif, bmp, svg, webp, ico, tiff |
| 🎬 **Video** | mp4, avi, mkv, mov, wmv, flv, webm, m4v, 3gp |
| 🎵 **Ses** | mp3, wav, flac, aac, ogg, m4a, wma, opus |
| 📄 **Belge** | pdf, doc, docx, txt, rtf, odt, xls, xlsx, ppt, pptx |
| 📦 **Arşiv** | zip, rar, 7z, tar, gz, bz2, xz, cab |
| 💿 **Yazılım** | exe, msi, deb, rpm, dmg, pkg, app, apk |
| 💻 **Kod** | js, html, css, php, py, java, cpp, c, h |
| 📚 **E-kitap** | epub, mobi, azw, azw3, fb2 |

## 🚀 **Kurulum**

### Manuel Kurulum
1. Bu repository'yi indirin veya klonlayın
2. Chrome'da `chrome://extensions/` sayfasını açın
3. Sağ üst köşeden "Geliştirici modu"nu aktif edin
4. "Paketlenmemiş uzantı yükle" butonuna tıklayın
5. İndirdiğiniz klasörü seçin

### Gereksinimler
- Chrome 88+ (Manifest V3 desteği)
- Minimum 50MB boş alan
- İnternet bağlantısı (Chart.js ve QR kod için)

## 📖 **Kullanım**

### **Otomatik İndirme**
1. Herhangi bir indirme linkine tıklayın
2. Açılan dialog'da dosya adını düzenleyin
3. İndirme seçeneklerini belirleyin
4. "İndir" butonuna tıklayın
5. Sayfa içi widget'ta ilerlemeyi takip edin

### **Manuel İndirme**
1. Eklenti popup'ını açın
2. "Araçlar" sekmesine gidin
3. "Manuel İndirme" bölümüne URL girin
4. Dosya adını belirleyin (opsiyonel)
5. "İndirmeyi Başlat" butonuna tıklayın

### **Toplu İndirme**
1. "Araçlar" sekmesindeki "Toplu İndirme" bölümüne gidin
2. Her satıra bir URL yazın
3. Eşzamanlı indirme sayısını ayarlayın
4. "Toplu İndirme Başlat" butonuna tıklayın

### **Zamanlanmış İndirme**
1. "Araçlar" sekmesinde "Zamanlanmış İndirme" bölümüne gidin
2. URL ve dosya adını girin
3. Tarih ve saat seçin
4. "Zamanla" butonuna tıklayın

### **Link Toplama**
1. Herhangi bir sayfada sayfa içi widget'ı açın
2. "Linkler" butonuna tıklayın
3. Bulunan indirilebilir linkleri seçin
4. "Seçilenleri İndir" ile toplu indirme başlatın

## ⚙️ **Ayarlar**

### **Tema & Görünüm**
- ☀️ Açık tema
- 🌙 Koyu tema  
- 🔵 Mavi tema

### **Bildirimler**
- ✅ Tamamlanma bildirimleri
- ❌ Hata bildirimleri
- ⚡ Hız uyarıları
- � Stes bildirimleri
- 📧 Email bildirimleri
- 🔗 Webhook bildirimleri

### **İndirme Yöneticisi**
- � Akıllı tindirme yöneticisi
- 📱 Sayfa widget'ları
- ⚡ Otomatik başlatma
- 🧠 Akıllı zamanlama
- 🔢 Maksimum eşzamanlı indirme (1-20)
- 🔄 Otomatik yeniden deneme (0-10)
- ⏱️ Timeout süresi (10-300 saniye)

### **Otomasyon & AI**
- 🏷️ Akıllı dosya adlandırma
- 🏷️ Otomatik etiketleme
- 📂 Akıllı klasörleme
- 📊 Tahmine dayalı analitik

### **Güvenlik**
- 🚫 Blacklist kontrolü
- ✅ Whitelist kontrolü
- 🔄 Duplicate detection
- 🛡️ Virüs tarama
- 🔐 Hash doğrulama
- 👤 Gizlilik modu

### **Gelişmiş**
- 🌐 Bant genişliği sınırı (KB/s)
- 📦 Chunk boyutu (MB)
- 🤖 User Agent seçimi
- 💾 Veri yönetimi

## 🔧 **Teknik Detaylar**

### **Teknolojiler**
- **Manifest V3** - En yeni Chrome extension standardı
- **Chrome Downloads API** - Native indirme yönetimi
- **Chrome Storage API** - Veri saklama
- **Chrome Notifications API** - Sistem bildirimleri
- **Chart.js** - İstatistik grafikleri
- **QRCode.js** - QR kod oluşturma

### **Mimari**
- **Background Service Worker** - Ana işlem yönetimi
- **Content Script** - Sayfa etkileşimi
- **Popup Interface** - Kullanıcı arayüzü
- **Context Menus** - Sağ tık menü entegrasyonu

### **Performans**
- **Gerçek zamanlı güncelleme** - 3 saniyede bir
- **Eşzamanlı sınır** - Yapılandırılabilir (1-20)
- **Otomatik yeniden deneme** - Hata durumunda
- **Bellek optimizasyonu** - Efficient data structures

### **Güvenlik**
- **Domain kontrolü** - Blacklist/Whitelist
- **URL doğrulama** - Geçersiz linkler engellenir
- **Duplicate detection** - Tekrar indirme önleme
- **Hash verification** - Dosya bütünlüğü kontrolü
- **Minimal permissions** - Güvenlik odaklı izinler

## 📈 **Analytics & İstatistikler**

### **Ana Metrikler**
- 📊 Toplam indirme sayısı
- 💾 Toplam indirilen boyut  
- ⚡ Ortalama indirme hızı
- ✅ Başarı oranı (%)
- 🔄 Aktif indirme sayısı

### **Detaylı Analizler**
- 📈 Günlük indirme trendi
- 🕐 Saatlik dağılım grafiği
- 📂 Kategori dağılımı (pie chart)
- 🏆 En çok indirilen dosya türleri
- 📊 Hız geçmişi ve performans

### **Export Seçenekleri**
- 📄 JSON export
- 📊 CSV export  
- 💾 Tam veri export/import

## 🛡️ **Güvenlik Özellikleri**

### **Domain Yönetimi**
- 🚫 Blacklist - Yasaklı domain listesi
- ✅ Whitelist - İzin verilen domain listesi
- 📊 Güvenlik istatistikleri

### **Dosya Güvenliği**
- 🔄 Duplicate detection
- 🛡️ Virüs tarama desteği
- 🔐 Hash doğrulama
- 👤 Gizlilik modu

## 🐛 **Bilinen Sınırlamalar**

- Chrome'un varsayılan indirme shelf'ini programatik olarak gizleyemez (Manifest V3 kısıtı)
- Bant genişliği sınırlaması Chrome API seviyesinde tam olarak uygulanamaz
- Varsayılan indirme konumu Chrome ayarlarından değiştirilebilir
- Content script bazı sitelerde CSP (Content Security Policy) nedeniyle kısıtlanabilir
- QR kod ve Chart.js için internet bağlantısı gereklidir

## 🤝 **Katkıda Bulunma**

1. Repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📝 **Lisans**

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakın.

## � **Peroje Yapısı**

```
├── manifest.json          # Extension manifest (V3)
├── background.js          # Service worker (ana işlem)
├── popup.html            # Popup arayüzü
├── popup.js              # Popup JavaScript
├── popup.css             # Popup stilleri
├── themes.css            # Tema stilleri
├── content_script.js     # Sayfa etkileşimi
├── content_style.css     # Content script stilleri
├── icons/                # Extension ikonları
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon512.png
└── README.md             # Bu dosya
```

## 🔄 **Sürüm Geçmişi**

### V4.0 (Mevcut)
- Manifest V3 tam uyumluluğu
- 5 sekmeli gelişmiş arayüz
- Güvenlik ve analytics özellikleri
- QR kod ve link harvester
- Tema sistemi

### V3.0 ULTIMATE
- Kapsamlı özellik seti
- Gelişmiş widget sistemi
- Otomasyon özellikleri

## 🙏 **Teşekkürler**

- **Chart.js** - İstatistik grafikleri için
- **QRCode.js** - QR kod oluşturma için
- **Chrome Extensions API** - Platform desteği için
- **Chrome Downloads API** - Native indirme yönetimi için

---

**🚀 Akıllı İndirme Yöneticisi V4.0 ile indirmelerinizi profesyonel seviyede yönetin!**