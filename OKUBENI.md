# İDÜ Bot, İDÜ öğrenci asistanı

Selçuk Topal, selcuk.topal@idu.edu.tr

İDÜ Bot, üniversiteyle ilgili soruları, resmî sayfalardan derlenmiş bilgiyle yanıtlar. Üç biçimde çalışır:

- **Yapay zekâ ile:** üniversitenin sunucusundaki açık kaynak dil modeli bütün siteyi bilerek yanıtlar. Kurulum: `yapay-zeka/KURULUM.md`
- **Bütün siteyi bilerek, ekran kartı olmadan:** site taranır, arama dizini çıkarılır, bot yanıtı ziyaretçinin tarayıcısında bulur. Kurulum: `SITE-TARAMA.md`
- **Tek başına:** aşağıdaki gibi yalnızca `yayin` klasörüyle, hazır yanıtlarla çalışır.

## Siteye ekleme

1. `yayin` klasörünü sunucuya koyun, örneğin `/asistan/`.
2. Sayfaların sonuna, `</body>` etiketinden önce şu satırı ekleyin:

       <script src="/asistan/asistan.js" defer></script>

Sağ altta "İDÜ Bot" düğmesi çıkar. `yayin/index.html` asistanın kendi sayfasıdır.
Asistan Türkçe ve İngilizce yanıt verir; soruyu İngilizce yazınca kendiliğinden İngilizceye geçer. İngilizce sayfada `data-dil="en"` ekleyin. İngilizce yanıtlar `kaynak/bilgi-en.json` dosyasındadır; sınamak için `node araclar/sinama-en.js`.

Görünüm koyu açılır. Açık görünüm için `data-tema="acik"`, cihaz ayarına uyması için `data-tema="oto"` ekleyin.

## Adını değiştirme

`kaynak/bilgi.json` dosyasının başındaki `ad` ve `ad_anlam` satırlarını değiştirip `python3 araclar/derle.py` çalıştırın.

## Bilgi ekleme ve düzeltme

`kaynak/bilgi.json` içinde her satır bir konudur:

| Alan | Anlamı |
|---|---|
| `id` | Konunun kısa adı, her konuda farklı |
| `b` | Başlık, yani soru |
| `s` | Aynı sorunun başka söylenişleri |
| `k` | Anahtar kelimeler |
| `c` | Tek başına konuyu belirleyen kelime başları (küçük harf, Türkçe karaktersiz; zayıf ipucunun başına `~`) |
| `y` | Yanıt. `\n` yeni satır, `- ` madde, `1. ` adım, `**kalın**` |
| `t` | Gösterilecek takvim satırları |
| `l` | Düğmeler: ad ve adres |
| `n` | Kaynak: ad ve adres |
| `i` | İlgili konular |

Değişiklikten sonra:

    python3 araclar/derle.py      # yayin klasörünü yeniler
    node araclar/sinama.js        # soruların doğru konuya gittiğini sınar

## Duyuruları otomatik güncelleme

`araclar/guncelle.py` her sabah çalıştırılmak üzere hazırlandı; kurulum satırları dosyanın başında. Öğrenci İşleri ile Sağlık, Kültür ve Spor duyurularını alır. Bir kaynak sayfa değişirse yanıtı kendisi değiştirmez, hangi sayfanın değiştiğini yazar.

## Her yıl yapılacak

Yeni akademik takvim çıkınca `bilgi.json` içindeki `takvim`, `takvim_kaynak` ve yıl geçen yanıtları (yatay geçiş, ücret, sağlık primi, YÖS, hazırlık) güncelleyin.

Yazı tipi Mona Sans, SIL Open Font License 1.1 (`kaynak/YAZI-TIPI-LISANSI.txt`).

## Görünüm

Arka plandaki İzmir Körfezi günün saatine göre gündüz, akşam veya gece olur; sabitlemek için `data-vakit="aksam"` (gunduz, gece) ekleyin. Karakter `kaynak/maskot.js`, sahne `kaynak/sahne.js` dosyasındadır; ikisi de bu proje için sıfırdan çizildi.

## Erişilebilirlik

Ekran okuyucular (NVDA, JAWS, VoiceOver, TalkBack) ve yalnız klavye kullanımı gözetilerek hazırlandı. Üstteki insan simgeli düğmede yanıtları sesli okuma, büyük yazı, yüksek karşıtlık, hareketleri durdurma ve açık görünüm ayarları bulunur; seçimler cihazda saklanır. Cihazın kendi hareket ve karşıtlık tercihlerine de uyar.

## Üniversite amblemi

Robotun göğsündeki yuvada varsayılan olarak "İDÜ" yazar. Resmî amblemi göstermek için kare, tercihen saydam zeminli dosyayı `kaynak/amblem.png` adıyla koyup `python3 araclar/derle.py` çalıştırın. Hazır yayında dosyayı `asistan.js` dosyasının yanına `amblem.png` adıyla eklemek yeterlidir. Amblem değiştirilmeden, daire içinde gösterilir.
