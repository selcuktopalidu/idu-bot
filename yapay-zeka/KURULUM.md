# Yapay zekâ sunucusu

Selçuk Topal, selcuk.topal@idu.edu.tr

Açık kaynak bir dil modeli üniversitenin kendi sunucusunda çalışır. API ücreti yoktur, sorular dışarı gönderilmez.

- **tara.py** İDÜ sitelerini gezer: sayfalar, duyurular, PDF ve Word belgeleri, afiş görsellerindeki yazılar. Yarım saatte bir yeni içeriği, pazar gecesi bütün siteyi tarar.
- Kanun, yönetmelik ve yönergeleri madde madde okur (PDF, .docx, .doc). İDÜ sayfalarının bağlantı verdiği Resmî Gazete ve mevzuat.gov.tr metinlerini de alır.
- **sunucu.py** soruyla ilgili bölümleri bulur, dil modeline verir ve yanıtı kaynağıyla döndürür.

## Gerekenler

| | En az | Önerilen |
|---|---|---|
| İşletim sistemi | Ubuntu 22.04 | Ubuntu 24.04 |
| Ekran kartı | 12 GB bellekli NVIDIA | 24 GB bellekli NVIDIA |
| Bellek | 16 GB | 32 GB |
| Boş disk | 40 GB | 80 GB |

Ekran kartı olmadan da çalışır, ancak yanıtlar ana sayfa için fazla yavaş kalır.

## Kurulum

1. [Ollama](https://ollama.com/download/linux) programını kurun.
2. Paketi sunucuya açıp çalıştırın:

       sudo bash yapay-zeka/kur.sh asistan.idu.edu.tr

3. asistan.idu.edu.tr adresini bu sunucuya yönlendirin ve HTTPS sertifikasını tanımlayın.
4. idu.edu.tr şablonunda `</body>` etiketinden önce şu satırı ekleyin:

       <script src="https://asistan.idu.edu.tr/asistan.js" data-yz="https://asistan.idu.edu.tr/" defer></script>

İlk tarama birkaç saat sürebilir. Sunucu kapanırsa asistan hazır yanıtlarıyla çalışmayı sürdürür.

## Ayarlar (ayar.json)

- `model`: dil modeli. Kart küçükse `gemma4:e4b`, 24 GB ise `gemma4:31b` denenebilir. Model adını Ollama kitaplığından doğrulayın.
- `baslangic`, `haric_adresler`: taranacak ve taranmayacak siteler.
- `gecersiz_belgeler`: yürürlükten kalktığı hâlde sitede duran belgelerin dosya adları. Buraya yazılan belge okunmaz ve bellekten silinir.
- `dis_mevzuat`: mevzuat okunabilecek dış siteler. Sunucunun bu adreslere çıkışı açık olmalı.
- `eszamanli_yanit`: aynı anda üretilen yanıt sayısı.
- `yanitsiz_sorulari_kaydet`: açılırsa yanıtlanamayan sorular kişi bilgisi olmadan yanitsiz.txt dosyasına yazılır. Açmadan önce aydınlatma metnine ekleyin.

Değişiklikten sonra: `sudo systemctl restart idu-asistan`

## Diller

Türkçe ve İngilizce. Ziyaretçi İngilizce yazınca asistan kendiliğinden İngilizceye geçer; üstteki EN/TR düğmesiyle de değişir. İngilizce sayfada baştan İngilizce açmak için betik satırına `data-dil="en"` ekleyin. İngilizce hazır yanıtlar `kaynak/bilgi-en.json` dosyasındadır.

## Bilerek dışarıda bırakılanlar

Telefon rehberi, EBYS, e-posta ve öğrenci bilgi sistemi taranmaz. Kişi listesi içeren sonuç duyurularının yalnızca başlığı ve bağlantısı tutulur, 11 haneli numaralar gizlenir.
