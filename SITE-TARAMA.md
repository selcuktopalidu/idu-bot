# Bütün siteyi bilen bot, ekran kartı olmadan

Selçuk Topal, selcuk.topal@idu.edu.tr

1. `tara.py` idu.edu.tr ve birim sitelerini gezer: sayfalar, bütün eski duyurular, haberler, etkinlikler, kadro sayfaları, PDF, Word ve Excel belgeleri, afiş görselleri, mevzuat.
2. `dizin.py` toplanan metinden küçük `.json` dosyalarından oluşan bir arama dizini çıkarır (`yayin/bellek`).
3. Bot soruyu ziyaretçinin tarayıcısında arar, en uygun bölümü ve kaynağını gösterir. Sürekli çalışan bir sunucu gerekmez.

Bot cümle uydurmaz; sitede geçen cümleyi gösterir. Uygun bölüm bulamazsa en yakın sayfaları verir.

## Çalıştırma

- **Windows:** `tara-dizinle.bat` dosyasına çift tıklayın (Python 3.10 veya üstü kurulu olmalı).
- **Linux, macOS:** `./tara-dizinle.sh`

Bitince `yayin` klasörünü `/asistan/` olarak sunucuya koyun. Kendi sayfası hazırdır; başka sayfalara eklerken:

    <script src="/asistan/asistan.js" data-arsiv="/asistan/bellek/" defer></script>

İlk tarama bütün siteyi gezer ve saatler sürebilir. `--dakika 60` eklenirse o süre dolunca durur; sonraki çalıştırma kaldığı yerden sürer. Sonrakiler yeni duyuruları alır, haftada bir her şeyi yeniden denetler.

## Sürekli güncel tutma

- **Bilgi İşlem sunucusu:** `23 3 * * * /yol/idu-asistan/tara-dizinle.sh --dakika 300`
- **GitHub:** depoya koyun, Settings, Pages bölümünde kaynağı "GitHub Actions" seçin. `.github/workflows/tara.yml` her gece 03.23'te bir kez tarar ve botu yayınlar. Site yurt dışından gelen bağlantıları engelliyorsa bu yol çalışmaz.

## Alınmayanlar

EBYS, OBS, e-posta gibi giriş isteyen sistemler; robots.txt ile kapatılan bölümler; yerleştirme ve sınav sonucu gibi kişi listelerinin içeriği (bot yalnız sayfanın bağlantısını verir).

Hız, sayfa sınırı ve hariç adresler: `yapay-zeka/ayar-dizin.json`.
Ekran kartı gelince aynı tarama `yapay-zeka/KURULUM.md` ile dil modeline bağlanır.
