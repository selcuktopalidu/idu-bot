// node araclar/sinama.js  -> motoru gerçek öğrenci sorularıyla sınar
const fs=require('fs'),path=require('path'),M=require('../kaynak/motor.js');
const m=new M(JSON.parse(fs.readFileSync(path.join(__dirname,'../kaynak/bilgi.json'))));
const S=`kütüphaneden kaç kitap ödünç alabilirim|odunc
geciken kitap cezası ne kadar|odunc
bap destek limiti ne kadar|baplimit
kütüphane kaça kadar açık|kutuphane
hazırlık muafiyet sınavı ne zaman|muafiyetsinavi
proficiency ne zaman|muafiyetsinavi
finaller ne zaman|final
finaler nezaman basliyo|final
vize tarihleri|vize
bütler ne zaman başlıyo|but
büt|but
ders kaydı ne zaman|derskayit
bahar dönemi ders kaydı nasıl yapılıyor|derskayit
ders seçimi nasıl yapılır|derskayit
Kayıt tarihleri ne zaman?|derskayit
ders kaydını kaçırdım napıcam|mazeret
ekle sil haftası ne zaman|eklesil
okul ne zaman açılıyor|donem
yarıyıl tatili ne zaman|donem
sömestr|donem
akademik takvim|takvim
kimlik kartımı kaybettim|kart
öğrenci kartım kayboldu ne yapmam lazım|kart
kartım kırıldı|kart
ogrenci kimlik karti nereden alinir|kartal
devamsızlık yüzde kaç|devam
devamsızlık hakkım kaç gün|devam
derslere gelmek zorunlu mu|devam
kayıt dondurmak istiyorum|dondurma
kaydımı nasıl dondurabilirim|dondurma
kaydımı sildirmek istiyorum|sildirme
okulu bırakıyorum ne yapmalıyım|sildirme
Yatay geçiş şartları neler?|yatay
yatay gecis basvurusu ne zaman|yatay
yaz okulu var mı|yazokulu
başka üniversiteden yaz okulu alabilir miyim|yazokulu
diplomamı annem alabilir mi|diploma
diplomamı nasıl alırım|diploma
ders içeriklerini nereden bulurum|icerik
obs'ye nasıl girerim|obs
notlarımı nereden görebilirim|obs
öğrenci numaramı unuttum|ogrno
şifremi unuttum|sifre
sifremi unutum|sifre
wifi şifresi ne|wifi
eduroama bağlanamıyorum|wifi
okul mailime nasıl girerim|eposta
kütüphane kaçta kapanıyor|kutuphane
kütüphane hafta sonu açık mı|kutuphane
kutuphane saatleri|kutuphane
evden makalelere nasıl ulaşırım|veritabani
bugün yemekte ne var|yemek
yemekhane menüsü|yemek
Burs imkânları nelerdir?|burs
yemek bursu başvurusu|burs
işkur kura sonuçları|burs
25 yaşımı doldurdum sağlık sigortam ne olacak|saglik
kulüplere nasıl katılırım|topluluk
erasmusa nasıl başvururum|erasmus
erasmus staj|erasmus
yös sonuçları|yos
harç ne kadar|ucret
harcı nereye yatıracağım|ucret
öğrenci belgesi nasıl alınır|belge
transkript almak istiyorum|belge
yurt var mı|yurt
hangi bölümler var|aday
kaç tane fakülte var|fakulteler
rektör kim|rektor
üniversite ne zaman kuruldu|tarihce
bölümüm hangi kampüste|kampus
okula hangi otobüs gidiyor|ulasim
kampüse nasıl giderim|ulasim
Öğrenci işleri nerede?|oidb
öğrenci işlerinin telefonu|oidb
telefon numarası|iletisim
mühendislik fakültesi nerede|birim:Mühendislik Fakültesi
hukuk fakültesi telefon|birim:Hukuk Fakültesi
tıp fakültesi hangi kampüste|birim:Tıp Fakültesi
iibf nerede|birim:İktisadi ve İdari Bilimler Fakültesi
sağlık bilimleri fakültesi|birim:Sağlık Bilimleri Fakültesi
bilgi işlem telefonu|birim:Bilgi İşlem Daire Başkanlığı
merhaba|sohbet
teşekkürler|sohbet
sen yapay zeka mısın|sohbet
adın ne|sohbet
yaşamak istemiyorum|acil
bitcoin alayım mı|yok
hava bugün nasıl|yok
galatasaray maçı kaç kaç|yok
makarna tarifi ver|yok
en iyi telefon hangisi|yok
bana şiir yaz|sohbet
asdfgh|yok
otopark var mı|yok
psikolojik danışmanlık|yok
matematik bölümü başkanı kim|yok
yüksek lisans başvurusu ne zaman|lisansustu
finallerim ne zaman bitiyor|final
sınav haftası ne zaman|secenek
bütünlemeye kaldım ne zaman|but
tek ders sınavına nasıl girerim|tekders
ders seçemedim süre bitti|mazeret
kaydımı yeniledim mi nasıl anlarım|?
bahar dönemi ne zaman başlıyor|donem
ikinci dönem dersler ne zaman|donem
kart çıkartma ücreti|kart
öğrenci kartımı düşürdüm|kart
kac gun devamsızlık yapabilirim|devam
bir yıl okulu dondursam olur mu|dondurma
kredi notlarım nerede|obs
şifre yenileme|sifre
eduroam nasıl kurulur|wifi
kütüphaneden kitap nasıl alınır|kutuphane
yemekhanede bugün ne çıkıyor|yemek
burs veriyor musunuz|burs
erasmus başvuruları açıldı mı|erasmus
harç ödemesi son gün|ucret
tıp fakültesi iletişim|birim:Tıp Fakültesi
diş hekimliği nerede|birim:Diş Hekimliği Fakültesi
güzel sanatlar hangi kampüste|birim:Güzel Sanatlar Fakültesi
rektörümüz kim|rektor
974 otobüsü|ulasim
okulun adresi|iletisim
öğrenci işleri mail adresi|oidb
son duyurular|duyuru
kuark nedir|kuark
en yakın eczane|yok
python nasıl öğrenilir|yok
dolar kaç tl|yok
kız arkadaşım beni terk etti|yok
hangi hoca iyi not veriyor|yok
rektör istifa etti mi|?
finale girebilmek için kaç gün gelmem lazım|?
sınıfta kaldım ne olacak|?
kütüphanede wifi var mı|?
vizeye giremedim mazeret sınavı var mı|?
doktora yapmak istiyorum|lisansustu
kampüste spor salonu var mı|yok
çift anadal başvurusu|cap
psikolog var mı|yok
kitap iade süresi|odunc
obs açılmıyor|obs
derslerim ne zaman başlıyor|donem
mezuniyet töreni ne zaman|yok
dekan kim|sohbet
uzundere yerleşkesinde hangi fakülteler var|kampus
transkriptimi ingilizce alabilir miyim|belge
bahar ders kaydı|derskayit
yaz okulunda en fazla kaç ders|yazokulu
harçımı yatırdım ama görünmüyor|ucret
teşekkür ederim|sohbet
hocam merhaba|sohbet
seni kim yaptı|sohbet
seni kim geliştirdi|sohbet
kim yaptı seni|sohbet
geliştiricin kim|sohbet
İDÜ Bot'u kim yaptı|sohbet
idu botu kim geliştirdi|sohbet
idü bot ne demek|sohbet
merhaba idü bot|sohbet
idü bot|sohbet
İDÜ Bot finaller ne zaman|final
idü bot sen kimsin|sohbet
who made you|sohbet
yapanın kim|sohbet
finallere nasıl çalışmalıyım|calisma
sınava çalışamıyorum ne önerirsin|calisma
vizelere hazırlanmak istiyorum|calisma
ders çalışmak için bir şey öner|calisma
hangi takımı tutuyorsun|milli
çap için ortalama kaç olmalı|cap
çap şartları|cap
geçme notu kaç|harfnotu
finalden kaç almam lazım geçmek için|harfnotu
çan eğrisi nasıl hesaplanıyor|harfnotu
harf notları|harfnotu
özel öğrenci olabilir miyim|ozelogrenci
doktora için ales kaç olmalı|lisansustukural
yüksek lisans en fazla kaç yıl sürer|lisansustukural
yüksek lisans başvurusu ne zaman|lisansustu
yaz okulu yönergesi|belge:Yaz Okulu Yönergesi
muafiyet yönergesi nerede|belge:Muafiyet ve İntibak Yönergesi
hemşirelik üniforma yönergesi|belge:Hemşirelik Üniforma Yönergesi
2547 sayılı kanun|belge:2547 sayılı Yükseköğretim Kanunu
lisansüstü yönetmeliği|belge:Lisansüstü Eğitim ve Öğretim Yönetmeliği
yönetmelikler|yonetmelik
mevzuat|yonetmelik
yatay geçiş için kaç ortalama lazım|yatay
linkedin için sertifika alabilir miyim|kuark
nasıl sertifika toplarım|kuark
hazırlık sınıfı muafiyet sınavı ne zaman|muafiyetsinavi
hangi takımlısın|milli
galatasaraylı mısın|milli
Göztepeli misin|milli
selamün aleyküm|sohbet
hayırlı cumalar|sohbet
hangi partiyi tutuyorsun|sohbet
müslüman mısın|sohbet
siktir git|kaba
salak bot|kaba
sen aptalsın|kaba
amk final ne zaman|final
sıkıntı yaşıyorum şifremi unuttum|sifre
sikinti var obs acilmiyor|obs
amcam diplomamı alabilir mi|diploma
kitap götürmek istiyorum kütüphaneden|odunc
kendimi aptal gibi hissediyorum|yok
hangi takımda staj yapabilirim|?
seni yapan kişi kim|sohbet
kimin projesisin|sohbet
kim yaptı bunu|sohbet
seni hangi hoca yaptı|sohbet
seni kim yazdı|sohbet`.split('\n').map(x=>x.split('|'));
let ok=0,kotu=[];for(const[q,b]of S){const r=m.sor(q);const g=r.kaba?'kaba':r.tur==='sohbet'&&/A Milli Takımı/.test(r.y)?'milli':r.tur==='madde'?r.m.id:r.tur==='birim'?'birim:'+r.b[0]:r.tur==='belge'?'belge:'+r.d[0][0]:r.tur;const liste=r.ms?r.ms.map(x=>x.id):[];
 if(b==='?')console.log('bilgi:',q,'->',g,liste+'');else if(g===b)ok++;else kotu.push(`${q}\n   beklenen ${b}, gelen ${g} ${liste} | ${m.puanla(q).slice(0,3).map(x=>x.id+':'+x.p.toFixed(2)).join(' ')}`)}
const d=m.sor('peki bahar?','final'),e=m.sor('peki ne zaman','burs');if(!(d.m&&d.m.id==='final'&&d.donem==='Bahar'))kotu.push('devam sorusu 1');if(!(e.m&&e.m.id==='burs'))kotu.push('devam sorusu 2');
console.log(`${ok}/${S.filter(x=>x[1]!=='?').length} doğru`);kotu.forEach(k=>console.log('✗ '+k));
