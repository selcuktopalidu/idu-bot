# İDÜ Bot

İzmir Demokrasi Üniversitesi web sitesinin soru yanıt asistanı.
Geliştiren: Prof. Dr. Selçuk Topal, selcuk.topal@idu.edu.tr

Canlı: https://selcuktopalidu.github.io/idu-bot/

## Siteye ekleme

Sayfaların ortak şablonunda `</body>` etiketinden hemen önce şu satır yeterlidir:

```html
<script src="https://selcuktopalidu.github.io/idu-bot/asistan.js" data-arsiv="bellek/" defer></script>
```

Bütün sayfalarda sağ altta "İDÜ Bot" düğmesi çıkar. Sunucu, veritabanı veya kurulum gerekmez. Bot burada güncellendikçe sitede de güncellenir.

Önce tek bir sayfada deneyip sonra ortak şablona eklemeniz önerilir. Kaldırmak için satırı silmek yeterlidir.

Sitede içerik güvenlik politikası (CSP) varsa `script-src` ve `connect-src` listelerine `https://selcuktopalidu.github.io` ekleyin; satır içi stil için `style-src 'unsafe-inline'`, yazı tipi için `font-src data:` gerekir.

## Paylaşma

Açılıştaki paylaş simgesi ve yanıtların altındaki "Yanıtı paylaş" düğmesi, `asistan.js` dosyasının bulunduğu klasördeki bot sayfasının bağlantısını gönderir. Başka bir sayfa isterseniz satıra `data-paylas="https://…/"` ekleyin. WhatsApp önizlemesi tam adres ister, bot taşınırsa `araclar/derle.py` içindeki `ADRES` değerini değiştirip betiği yeniden çalıştırın.

## Kendi alan adıyla

`bot.idu.edu.tr` için `selcuktopalidu.github.io` hedefli bir CNAME kaydı açılır, ardından depo sahibinin Settings, Pages bölümünde bu adı "Custom domain" alanına yazması gerekir.

## Tamamen kendi sunucunuzda

1. Depoyu indirin, `./tara-dizinle.sh` çalıştırın (Python 3.10 ve üstü). Betik siteyi tarar ve `yayin/bellek` dizinini üretir. Bu dizin depoda bulunmaz.
2. `yayin` klasörünü yayınlayın, örneğin `/asistan/`.
3. Şablona ekleyin: `<script src="/asistan/asistan.js" data-arsiv="bellek/" defer></script>`
4. Günlük güncelleme için cron: `23 3 * * * /yol/idu-bot/tara-dizinle.sh --dakika 300`

Ayrıntılar: [SITE-TARAMA.md](SITE-TARAMA.md)

## Nasıl çalışır

- Herkese açık idu.edu.tr sayfaları her gün 14.00’te bir kez taranır ve bir arama dizini çıkarılır. robots.txt kurallarına uyulur; giriş isteyen sistemler (OBS, EBYS, e-posta) taranmaz.
- Soru, ziyaretçinin tarayıcısında yanıtlanır. Yazılanlar cihazdan çıkmaz, kayıt tutulmaz, çerez kullanılmaz.
- Dosyalar GitHub'dan yüklendiği için ziyaretçinin IP adresini GitHub görür.
- Bot metin üretmez; sitede yazanı kaynağıyla gösterir. Yanılabilir, bağlayıcı olan kaynak sayfadır.
- Türkçe ve İngilizce yanıt verir. Klavye ve ekran okuyucuyla kullanılabilir.

İçerik düzenleme ve geliştirme: [OKUBENI.md](OKUBENI.md)
