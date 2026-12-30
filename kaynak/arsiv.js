/* Bütün siteden yanıt: dizini parça parça indirir, en uygun bölümü bulur, soruyu karşılayan cümleleri seçer.
   Model kullanmaz ve metin üretmez; gösterdiği her cümle sitede geçen cümledir. */
(function (kok, yap) { if (typeof module === 'object' && module.exports) module.exports = yap(); else kok.Arsiv = yap(); }(typeof self !== 'undefined' ? self : this, function () {
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  function katla(s) { return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[çğıöşüâîû]/g, function (h) { return HARF[h]; }); }
  var DUR = {}; 'bir bu su o ve ile de da ki mi mu misin musun icin gibi ben sen biz siz bana beni benim var yok ne nasil nedir neler nelerdir nerede nereden nereye hangi kim kac acaba lutfen peki ya ama cok daha en her olarak olan olur zaman istiyorum lazim gerek hakkinda bilgi universite universitesi izmir demokrasi idu hocam merhaba'.split(' ').forEach(function (k) { DUR[k] = 1; });
  // yalnız soruda anlam taşımayan sözler
  var SORUDA = {}; 'kimdir kimler nereye nerde neresi kacta kacinci midir mudur mum miyim musunuz misiniz oluyor olacak olabilir olmali yapilir yapiliyor yapmali yapabilirim alabilirim edebilirim bulabilirim ogrenebilirim ogrenmek soyler soyle anlat hangileri hangisi liste listesi listele list goster ver verir istiyoruz gerekiyor gerekli kimlerden olusuyor kapsaminda bizim sizin bunun bununla ilgili dair kadar sonra once simdi artik tane adi adresi ismi universitenin universitemiz okul okulun okulda a an the is are am was were do does did can could will would should i me my you your we our it its this that what when where which who whom how why much many of to for in on at by from with about and or if have has get need want please tell know any some there universitys university'.split(' ').forEach(function (k) { SORUDA[k] = 1; });
  var EK = 'lerimizin larimizin lerinden larindan lerimiz larimiz lerinin larinin lerine larina lerini larini lerin larin leri lari sinin sinda sinde ndan nden ler lar inin unun inda inde unda ini unu ina ine una dan den tan ten nin nun im um in un si su yi yu ya ye da de ta te i u a e'.split(' ');
  function govde(k) { for (var t = 0; t < 2; t++) for (var i = 0; i < EK.length; i++) { var e = EK[i]; if (k.length - e.length >= 4 && k.slice(-e.length) === e) { k = k.slice(0, -e.length); break; } } return k; }
  function kelimeler(s) { return katla(s).replace(/['’][a-z0-9_]+/g, ' ').match(/[a-z0-9]+/g) || []; }
  // aynı şeyi anlatan sözler; soruda soldaki geçince sağdakiler de aranır
  var ES = { telefon: 'iletisim dahili santral', mail: 'eposta posta', eposta: 'mail', iletisim: 'telefon eposta', ucret: 'harc katki', harc: 'ucret katki', hoca: 'prof ogretim akademik', hocalar: 'akademik prof ogretim kadro', doktor: 'hekim', doktorlari: 'hekim', hekim: 'doktor', kadro: 'personel akademik', vize: 'ara', but: 'butunleme', yemek: 'yemekhane menu', yemekhane: 'yemek', kulup: 'topluluk', topluluk: 'kulup', psikolog: 'psikolojik danismanlik', psikologla: 'psikolojik danismanlik', spor: 'fitness tesis', part: 'kismi', yari: 'kismi', salonda: 'derslik salon', hibesi: 'hibe', kurucu: 'kurmak', kulubu: 'topluluk', servis: 'ring otobus ulasim', ring: 'servis otobus', yurt: 'barinma', kontenjan: 'sayisi', staj: 'uygulama', mezuniyet: 'mezun diploma', diploma: 'mezuniyet', kampus: 'yerleske', yerleske: 'kampus', bina: 'yerleske blok', sekreter: 'sekreterlik', dilekce: 'form basvuru', form: 'dilekce belge', etkinlik: 'seminer konferans', seminer: 'konferans etkinlik', burs: 'destek', engelli: 'engelsiz', kayit: 'kaydi', proje: 'arastirma', dekan: 'dekanlik', kuruldu: 'kurulus tarihce', kurulus: 'tarihce kuruldu', saat: 'saatleri', sinav: 'sinavlar', muafiyet: 'intibak', izni: 'izin', cap: 'cift anadal', bologna: 'paketi' };
  var CEVIR = /*SOZLUK*/{};
  function uzaklik1(a, b) { // tek harf hatası
    if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i, i + 2) === (b[i + 1] || '') + (b[i] || '') && a.slice(i + 2) === b.slice(i + 2);
  }
  var AYLAR = 'ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık';
  var TUR = [ // soru türü, sorudaki ipucu, yanıtta aranan biçim
    ['kurulus', /\b(kuruldu|kurulmus\w*|kurulus (yili|tarihi)|founded|established)\b/, /(19|20)\d\d[^\n]{0,90}(kurul(du|mu|an)|öğrenci al|eğitime başla|founded|established)|(kurul(du|mu|an)|founded|established)[^\n]{0,90}(19|20)\d\d/i],
    ['zaman', /\b(ne zaman|kacta|saat kac|hangi gun|hangi tarih|tarih\w*|son gun|son basvuru|kac gibi|when|deadline|what time|dates?)\b/, new RegExp('\\b\\d{1,2}([.]|\\s*[-–]\\s*\\d{1,2})?\\s*(' + AYLAR + ')\\b|\\b\\d{1,2}[./]\\d{1,2}[./]20\\d\\d|\\b([01]?\\d|2[0-3])[.:][0-5]\\d\\b|\\b(19|20)\\d\\d yılı|(\\d+\\)?|iki|üç|dört|beş|altı|yedi|on|on beş|otuz) (iş )?(gün|hafta|ay|yıl) (içinde|sonra|önce)|(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık) ay', 'i')],
    ['sure', /\b(sure\w*|kac (is gunu|gun\w*|hafta|ay|yil|yariyil|donem)|how long|how many (days|weeks|years|semesters))\b/, /(\d+\)?|(^|\s)(bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz)( iki| beş)?)\s?(\(\d+\) )?(iş )?(gün|hafta|ay|yıl|yarıyıl|dönem|days|weeks)/i],
    ['kisi', /\b(kim|kimdir|kimler|who|hocasi|hocalari|baskani|dekani|muduru|sekreteri|koordinatoru|danismani|sorumlusu)\b/, /\b(Prof|Doç|Dr|Öğr|Arş|Uzm|Yrd)\.\s?|\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]+ [A-ZÇĞİÖŞÜ]{2,}\b/],
    ['posta', /\b(e ?posta\w*|mail\w*|email)\b/, /[\w.+-]+@[\w-]+\.[\w.]+/],
    ['tel', /\b(telefon\w*|numara\w*|dahili|phone|fax|faks)\b/, /((\+90\s?)?\(?0?\s?232\)?[\s\d]{7,}|\b299 ?\d\d ?\d\d|dahili|\b\d{3} \d{2} \d{2}\b)/i],
    ['para', /\b(ucret\w*|kac (tl|lira|para)|fiyat\w*|ne kadar|harc\w*|fee|cost|price)\b/, /\d[\d.,]*\s?(TL|₺|lira|avro|euro|€|\$|USD)/i],
    ['sayi', /\b(kac|kacinci|sayisi|en az|en fazla|yuzde|how (many|much|long))\b/, /\d|(^|\s)(iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz)\s/i],
    ['yer', /\b(nerede|nereye|nerde|neresi|adres\w*|hangi (kampus|salon|derslik|amfi|bina|kat)\w*|where|address)\b/, /\b(yerleşke|kampüs|kat\b|blok|cad\.|cadde|bulvar|mah\.|mahalle|sokak|bina|oda|salon|No:|amfi|[A-Z]-\d{3})/i]];

  // soruda geçen birim ve sitesi; soru o birimin sayfalarında öncelikle aranır
  var BIRIM = [['agizdis', '(agiz (ve )?)?dis( sagligi| hekimligi)? hastane(si\\w*)?|(dental|dentistry) (hospital|clinic)'], ['dis', 'dis hekimligi( fakultesi)?'], ['egitim', 'egitim fakultesi'], ['fef', 'fen ?(ve )?edebiyat( fakultesi)?|fef'], ['gsf', 'guzel sanatlar( fakultesi)?|gsf'], ['hukuk', 'hukuk fakultesi'], ['iibf', 'iktisadi ve idari bilimler( fakultesi)?|iibf'], ['mimarlik', 'mimarlik fakultesi'], ['muhendislik', 'muhendislik fakultesi'], ['sbf', 'saglik bilimleri fakultesi|sbf'], ['ftr', 'ftr|fizyoterapi( ve rehabilitasyon)?( bolumu)?'], ['tip', 'tip fakultesi|tip( fakultesi)?(?= (donem|akademik|fakulte|final|vize|butunleme|takvim|ders|sinav|dekan))'],
    ['lisansustu', '(lisansustu( egitim)?|fen bilimleri|sosyal bilimler|saglik bilimleri) enstitu(su)?|enstitu(su)?'], ['ydyo', 'yabanci diller( yuksekokulu)?|ydyo'], ['shmyo', 'saglik hizmetleri( meslek)?( yuksekokulu)?|shmyo'], ['myo', 'meslek yuksekokulu|myo'], ['bidb', 'bilgi islem( daire(si)?)?( baskanligi)?|bidb'], ['pdb', 'personel daire(si)?( baskanligi)?|pdb'], ['oidb', 'ogrenci isleri( daire(si)?)?( baskanligi)?|oidb'], ['sksdb', 'saglik kultur( ve)? spor( daire(si)?)?( baskanligi)?|sks'], ['kutuphane', 'kutuphane\\w*( daire(si)?)?( baskanligi)?|library'], ['international', 'uluslararasi( iliskiler)? ofis\\w*|erasmus|international office'], ['bap', 'bap|bilimsel arastirma projeleri'], ['kalite', 'kalite koordinatorlugu|kalite'], ['idusem', 'surekli egitim( merkezi)?|idusem'], ['engelsiz', 'engelsiz( universite| kampus)?|engelli (ogrenci )?birimi'], ['yapiisleri', 'yapi isleri'], ['imid', 'idari ve mali isler'], ['strateji', 'strateji gelistirme'],
    ['muhendislik', 'faculty of engineering|engineering faculty'], ['hukuk', 'faculty of law|law faculty'], ['tip', 'faculty of medicine'], ['fef', 'faculty of (arts|science)\\w*'], ['dis', 'faculty of dentistry'], ['mimarlik', 'faculty of architecture'], ['egitim', 'faculty of education'], ['oidb', 'student affairs']];
  'beslenme hemsirelik psikoloji sosyoloji tarih arkeoloji matematik iktisat isletme maliye hukuk endustri insaat makine mimarlik peyzaj'.split(' ').forEach(function (k) { BIRIM.push([k, k + '\\w*( ve \\w+)?( muhendisligi| mimarligi| bolumu| fakultesi)*(?= (haftalik )?ders program)']); });
  [['arkeoloji', 'arkeoloji'], ['ide', 'ingiliz dili( ve edebiyati)?'], ['matematik', 'matematik'], ['psikoloji', 'psikoloji'], ['sosyoloji', 'sosyoloji'], ['tde', 'turk dili ve edebiyati|edebiyat bolumu'], ['gts', 'geleneksel turk sanatlari'], ['iktisat', 'iktisat'], ['iky', 'insan kaynaklari( yonetimi)?'], ['isletme', 'isletme'], ['maliye', 'maliye'], ['sbky', 'siyaset bilimi( ve kamu yonetimi)?|kamu yonetimi'], ['uli', 'uluslararasi iliskiler(?! (ofis|koord))'], ['ybs', 'yonetim bilisim( sistemleri)?|ybs'], ['peyzaj', 'peyzaj( mimarligi)?'], ['sbp', 'sehir ve bolge planlama|sehir planlama'], ['bme', 'biyomedikal muhendisligi|biyomedikal'], ['eem', 'elektrik( elektronik)?( muhendisligi)?'], ['endustri', 'endustri( muhendisligi)?'], ['insaat', 'insaat( muhendisligi)?'], ['makine', 'makine( muhendisligi)?'], ['beslenme', 'beslenme( ve diyetetik)?'], ['hemsirelik', 'hemsirelik'], ['imo', '(ilkogretim )?matematik ogretmenligi'], ['oko', 'okul oncesi( ogretmenligi)?'], ['ydi', 'ingilizce ogretmenligi'], ['pdr', '(rehberlik ve )?psikolojik danismanlik|pdr'], ['sporbilimleri', 'spor bilimleri|egzersiz ve spor( bilimleri)?'], ['grafik', 'grafik( tasarim(i)?)?'], ['muzikoloji', 'muzik bolumu|muzik'], ['tarih', 'tarih(?= bolumu)|tarih(?= (misyon|vizyon|hakkinda|ogrenci|mezun|tamamlanan|devam|dis paydas|ders|sinav|lisans|yuksek|doktora|genel|bolum|degisim|erasmus|stratejik|akademik|hocalari|iletisim|yonetimi|kalite|komisyon|staj))'],
    ['idusem', 'surekli egitim'], ['tto', 'teknoloji transfer( (merkezi|ofisi))?|tto'], ['imidb', 'idari ve mali isler( daire(si)?)?( baskanligi)?'], ['strateji', 'strateji gelistirme( daire(si)?)?( baskanligi)?'], ['yapiisleri', 'yapi isleri( ve teknik)?( daire(si)?)?( baskanligi)?'], ['hukukmusavirligi', 'hukuk musavirligi'], ['idudilmer', 'dil egitimi( merkezi)?|dilmer'], ['otizm', 'otizm( merkezi)?'], ['aida', 'aida|yapay zeka( ve veri analitigi)? merkezi|yapay zeka ve veri analitigi'], ['idukaum', 'kadin ve aile( calismalari)?( merkezi)?'], ['idubam', 'balkan arastirmalari( merkezi)?'], ['idubas', 'beyin arastirmalari( merkezi)?'], ['cesra', 'enerji calismalari( merkezi)?'], ['surcam', 'surdurulebilirlik merkezi'], ['isg', 'is sagligi ve guvenligi( koordinatorlugu)?'], ['engelsizidukoordinatorlugu', 'engelsiz( idu)? koordinatorlugu|engelsiz idu( koordinatoru)?|engelli ogrenci (birimi|koordinatorlugu)'], ['donersermaye', 'doner sermaye'], ['icdenetim', 'ic denetim( birimi)?'], ['basin', 'basin ve halkla iliskiler'], ['uzem', 'uzaktan egitim merkezi|uzem']].forEach(function (b) { BIRIM.push(b); });
  BIRIM.forEach(function (b) { b[1] = new RegExp(' (' + b[1] + ')(?= )'); });
  // yanıtı sitede olmayan, sık sorulan konular: yakın belge gösterilmez, "bilmiyorum" denip telefon verilir
  var BILINMEZ = / ((mescit|mescid|kantin|otopark|kres)\w* |(psikolog|psikologla|psikologu|psikolojik (danis|destek)\w*) (\w+ )*(var|randevu\w*|nerede|nasil|birim\w*|merkez\w*|gorusmek|istiyorum|hizmeti) |(yemek|yemekhane)\w* (\w+ )?(ucret\w*|fiyat\w*|kac (tl|lira|para)|ne kadar) |(prayer room|parking|car park|canteen|nursery|kindergarten|day ?care|psychologist|counsell?ing) |(cafeteria|lunch|meal)\w* (price|cost|fee)\w* |how much (is|are|does|do) (the |a )?(cafeteria|lunch|meal|food))/;
  var ROLLER = [['sekreter', 'sekreter|secretary'], ['koordinator', 'koordinator|coordinator'], ['dekan', 'dekan|dean'], ['mudur', 'mudur|director'], ['baskan', 'baskan|head|chair'], ['rektor', 'rektor|rector'], ['bashekim', 'bashekim']];
  // akademik unvanlı ad veya soyadı büyük harfle yazılmış ad
  var UNVAN = '(?:Prof|Doç|Dr|Öğr|Arş|Uzm|Yrd|Gör|Üyesi|Av)[. ]+', AD = new RegExp('(?:' + UNVAN + ')+(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]*\\.? )*(?:[A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ-]+)(?: [A-ZÇĞİÖŞÜ]{2,}){0,2}|(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+ ){1,3}[A-ZÇĞİÖŞÜ]{2,}(?: [A-ZÇĞİÖŞÜ]{2,})?(?![a-zçğıöşü])');
  function isim(t) { var m = t.match(AD); return m && !/(ABD|Bölüm|Fakülte|Kurul|Anabilim|Dalı|Başkan|Dekan|Müdür|Üniversite|Daire|Rektör|Komisyon|İDÜ|Koordinat|Enstitü|Yüksekokul|Merkez)/.test(m[0]) ? m[0].trim() : ''; }

  var FIILEK = /(^[dt]$|d[iu]|t[iu]|m[iu]s|acak|ecek|m[ae]k|yor)$/;
  function Arsiv(adres) { this.kok = adres.replace(/\/?$/, '/'); this.dosya = {}; this.ust = null; }
  var ADLAR = { agizdis: 'Ağız ve Diş Sağlığı Hastanesi', dis: 'Diş Hekimliği Fakültesi', egitim: 'Eğitim Fakültesi', fef: 'Fen-Edebiyat Fakültesi', gsf: 'Güzel Sanatlar Fakültesi', hukuk: 'Hukuk Fakültesi', iibf: 'İktisadi ve İdari Bilimler Fakültesi', mimarlik: 'Mimarlık Fakültesi', muhendislik: 'Mühendislik Fakültesi', sbf: 'Sağlık Bilimleri Fakültesi', tip: 'Tıp Fakültesi', lisansustu: 'Lisansüstü Eğitim Enstitüsü', ydyo: 'Yabancı Diller Yüksekokulu', shmyo: 'Sağlık Hizmetleri MYO', myo: 'Meslek Yüksekokulu', bidb: 'Bilgi İşlem Daire Başkanlığı', pdb: 'Personel Daire Başkanlığı', oidb: 'Öğrenci İşleri Daire Başkanlığı', sksdb: 'Sağlık, Kültür ve Spor Daire Başkanlığı', kutuphane: 'Kütüphane', international: 'Uluslararası İlişkiler Ofisi', bap: 'BAP Koordinatörlüğü', kalite: 'Kalite Koordinatörlüğü', idusem: 'Sürekli Eğitim Merkezi', matematik: 'Matematik Bölümü', psikoloji: 'Psikoloji Bölümü', sosyoloji: 'Sosyoloji Bölümü', eem: 'Elektrik-Elektronik Mühendisliği', bme: 'Biyomedikal Mühendisliği', endustri: 'Endüstri Mühendisliği', hemsirelik: 'Hemşirelik Bölümü', ftr: 'Fizyoterapi ve Rehabilitasyon Bölümü', beslenme: 'Beslenme ve Diyetetik Bölümü', isletme: 'İşletme Bölümü', iktisat: 'İktisat Bölümü', peyzaj: 'Peyzaj Mimarlığı Bölümü', idudilmer: 'Dil Eğitimi Merkezi (DİLMER)', tto: 'Teknoloji Transfer Merkezi', arkeoloji: 'Arkeoloji Bölümü', ide: 'İngiliz Dili ve Edebiyatı Bölümü', tarih: 'Tarih Bölümü', tde: 'Türk Dili ve Edebiyatı Bölümü', gts: 'Geleneksel Türk Sanatları Bölümü', iky: 'İnsan Kaynakları Yönetimi Bölümü', maliye: 'Maliye Bölümü', sbky: 'Siyaset Bilimi ve Kamu Yönetimi Bölümü', uli: 'Uluslararası İlişkiler Bölümü', ybs: 'Yönetim Bilişim Sistemleri Bölümü', sbp: 'Şehir ve Bölge Planlama Bölümü', insaat: 'İnşaat Mühendisliği', makine: 'Makine Mühendisliği', imo: 'İlköğretim Matematik Öğretmenliği', oko: 'Okul Öncesi Öğretmenliği', ydi: 'İngilizce Öğretmenliği', pdr: 'Rehberlik ve Psikolojik Danışmanlık', sporbilimleri: 'Spor Bilimleri', grafik: 'Grafik Tasarımı Bölümü', muzikoloji: 'Müzik Bölümü', strateji: 'Strateji Geliştirme Daire Başkanlığı', yapiisleri: 'Yapı İşleri ve Teknik Daire Başkanlığı', imidb: 'İdari ve Mali İşler Daire Başkanlığı', hukukmusavirligi: 'Hukuk Müşavirliği', otizm: 'Otizm Merkezi', aida: 'Yapay Zekâ ve Veri Analitiği Merkezi (AIDA)', idukaum: 'Kadın ve Aile Çalışmaları Merkezi', idubam: 'Balkan Araştırmaları Merkezi', idubas: 'Beyin Araştırmaları Merkezi', cesra: 'Enerji Çalışmaları Merkezi', surcam: 'Sürdürülebilirlik Merkezi', isg: 'İş Sağlığı ve Güvenliği Koordinatörlüğü', engelsizidukoordinatorlugu: 'Engelsiz İDÜ Koordinatörlüğü', donersermaye: 'Döner Sermaye İşletmesi', icdenetim: 'İç Denetim Birimi', basin: 'Basın ve Halkla İlişkiler', uzem: 'Uzaktan Eğitim Merkezi', eduroam: 'eduroam', adayogrenci: 'Aday Öğrenci', kvkk: 'Kişisel Verileri Koruma', www: 'İzmir Demokrasi Üniversitesi' };
  // "İletişim", "Yönetim" gibi başlıklar tek başına anlaşılmaz: hangi birimin sayfası olduğu eklenir
  Arsiv.ev = function (url) { var m = String(url).match(/^https?:\/\/([^.\/]+)\.idu\.edu\.tr/); return m ? ADLAR[m[1]] || m[1] + '.idu.edu.tr' : ''; };
  Arsiv.tamAd = function (bas, url) { var e = Arsiv.ev(url), a = katla(bas); return !e || bas.length > 60 || a.indexOf(katla(e).slice(0, 9)) >= 0 || e === ADLAR.www && bas.length > 34 ? bas : bas + ', ' + e; };
  Arsiv.katla = katla; Arsiv.govde = govde; Arsiv.kelimeler = kelimeler;
  Arsiv.prototype.al = function (ad) {
    var s = this, D = this.dosya; if (!D[ad]) D[ad] = this.getir(ad === 'dizin' ? 'dizin.json' + (this.yeni || '') : this.ust.surum + '/' + ad + '.json', ad === 'dizin').catch(function (h) { delete D[ad]; if (s.dosya === D) s.kopuk = true; throw h; });
    return D[ad];
  };
  // site güncellenirken açık kalan sayfa silinmiş dosyaları arar: dizin tazelenip soru bir kez daha denenir
  Arsiv.prototype.dene = function (is) {
    var s = this; function tur() { s.kopuk = false; return Promise.resolve().then(is); }
    function taze() { s.dosya = {}; s.yeni = '?' + Date.now(); return tur().then(function (y) { if (s.kopuk) throw new Error('kopuk'); return y; }); }
    return tur().then(function (y) { return s.kopuk ? taze() : y; }, taze);
  };
  Arsiv.prototype.getir = function (yol, taze) { return fetch(this.kok + yol, { cache: taze ? 'no-cache' : 'force-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
  Arsiv.prototype.hazir = function () { var s = this; return this.al('dizin').then(function (u) { s.ust = u; s.kova = {}; u.kova.forEach(function (k) { s.kova[k] = 1; }); return u; }); };
  Arsiv.prototype.kovalar = function (k) { var s = this, a = k.slice(0, 2), b = (k + '_').slice(0, 3); if (this.kova[a]) return [a]; if (k.length > 2) return this.kova[b] ? [b] : []; return Object.keys(this.kova).filter(function (x) { return x.slice(0, 2) === a; }).slice(0, 3); };

  // sorunun aranacak sözleri: [kök, ağırlık, hangi soru sözünün karşılığı]
  // çekimli fiiller konuyu değil isteği anlatır; az sayılır
  var FIIL = /(iyorum|iyoruz|iyor|uyor|uyorum|[iu]r[iu]m|ar[iu]m|er[iu]m|ecegim|acagim|ecegiz|acagiz|meliyim|maliyim|melidir|malidir|abilir|ebilir|[ae]biliyor|iliyor|iniyor|ilir|inir|nur|lur)$/;
  var FIILK = {}; 'girilir alinir verilir yapilir calisir acilir acilacak kapanir biter baslar baslayacak edilir olunur gerekir gecmek almak vermek yapmak kurmak gormek gorusmek bulmak gitmek girmek katilmak ulasmak acik kapali time long'.split(' ').forEach(function (k) { FIILK[k] = 1; });
  function coz(soru, dil, onceki) {
    var h = ' ' + kelimeler(soru).join(' ') + ' ', q = [], var_ = {};
    kelimeler(soru).forEach(function (w) {
      if (DUR[w] || SORUDA[w] || (w.length < 2 && !/\d/.test(w))) return; w = w.replace(/^(.{4,})[dt][ae]ki(ler)?$/, '$1'); if (/^(salon|derslik|amfi|sinif)(da|de|ta|te)$/.test(w)) return; var g = govde(w); if (var_[g]) return; var_[g] = 1;
      var o = { k: g, es: [] }; (ES[w] || ES[g] || '').split(' ').forEach(function (e) { if (e) o.es.push(govde(e)); });
      if (dil === 'en') { o.en = 1; Object.keys(CEVIR).forEach(function (e) { if (e.indexOf(' ') < 0 && w.indexOf(e) === 0 && w.length - e.length < 5) kelimeler(CEVIR[e]).forEach(function (x) { o.es.push(govde(x)); }); }); }
      if (/^\d$/.test(w) || FIILK[w] || w.length > 5 && FIIL.test(w)) o.az = 1;
      q.push(o);
    });
    if (dil === 'en') Object.keys(CEVIR).forEach(function (e) { if (e.indexOf(' ') > 0 && h.indexOf(' ' + e) >= 0) { var ks = e.split(' ').map(govde); q.forEach(function (o) { if (ks.indexOf(o.k) >= 0) o.es = kelimeler(CEVIR[e]).map(govde); }); } });
    if (onceki && q.length < 2) kelimeler(onceki).forEach(function (w) { var g = govde(w); if (!DUR[w] && !SORUDA[w] && w.length > 1 && !var_[g]) { var_[g] = 1; q.push({ k: g, es: [], ek: 1 }); } });
    var t = TUR.filter(function (x) { return x[1].test(h); }).slice(0, 2); if (t[0] && t[0][0] === 'kurulus') t = [t[0]];
    var bir = null; BIRIM.forEach(function (b) { var m = h.match(b[1]); if (!m) return; var g = m[1].length - (/^(kalite|bap|erasmus|hukuk|muzik|enstitu)$/.test(m[1]) ? 4 : 0); if (!bir || g > bir.g) bir = { ev: b[0], soz: m[1], g: g }; });
    var yer = -1, rol = null; ROLLER.forEach(function (x) { var m, re = new RegExp(' (' + x[1] + ')(?!l[iu][gk])', 'g'); while ((m = re.exec(h))) if (m.index > yer) { yer = m.index; rol = x[0]; } });
    var kisiMi = t.some(function (x) { return x[0] === 'kisi'; }) || rol && q.length < 7 && !/ (gorev|yetki|secim|atama|nasil|mesaj)/.test(h);
    if (rol && !kisiMi) rol = null;
    if (rol) q.forEach(function (o) { if (new RegExp('^(' + ROLLER.filter(function (x) { return x[0] === rol; })[0][1] + ')').test(o.k)) o.rol = 1; else if (/^yardimc|^vice/.test(o.k)) o.yard = 1; });
    if (bir) { var bk = kelimeler(bir.soz).map(govde); q.forEach(function (o) { if (bk.indexOf(o.k) >= 0) o.b = 1; }); }
    else if (/ (universite(miz|nin|si)?\w*|university) /.test(h)) bir = { ev: 'www', soz: / (misyon|vizyon)/.test(h) ? h.match(/ (universit\w*) /)[1] : '' };
    if (!bir && / uyeleri /.test(h) && !/ (fakulte|bolum|enstitu|yuksekokul|merkez)/.test(h)) bir = { ev: 'www', soz: '' };
    var onc = h.match(/ (\S+) universitesi/); // başka bir üniversitenin kişileri
    return { soru: soru, q: q, tur: t, h: h, en: dil === 'en', birim: bir, rol: rol, yard: / yardimci| vice /.test(h), cok: / kimler |kimlerden |lari |leri |hocalar/.test(h), hoca: / (hoca|hekimler|doktorlar\w* |dis hekimleri|ogretim (uye|eleman)|akademik (kadro|personel)|academic staff|professors)/.test(h), uye: / uyeleri | members | kimlerden olus/.test(h), dis: / ataturk kim|vize almadan| alo 182| randevu 182|gece kulub|bitcoin|ulkeye gidil| (sifremi soyle|sorularini ver)/.test(h) || / (belediye|cumhurbaskan\w*|vali|bakan|basbakan|muhtar)\w* .*(kim|kimdir) | (maasi?|maaslari|kac yasinda|cep telefonu|ev adresi|evli mi) /.test(h) || onc && !/^(demokrasi|idu|izmir|engelsiz|cocuk|bizim|hangi|devlet|partner|anlasmali|bir)$/.test(onc[1]) && / (menu\w*|yemekhane\w*|kutuphane\w*|kacta|taban|puan\w*|nerede|dekani|baskani) /.test(h) || (function () { var f = h.match(/ (\S+) (fakultesi|fakultesinin) /); return f && !/^(hekimligi|egitim|edebiyat|sanatlar|hukuk|bilimler|bilimleri|mimarlik|muhendislik|tip|hangi|her|diger|bir|baska|yeni|dis|fen|universite|universitesi)$/.test(f[1]) && ![ 'hekimligi', 'egitim', 'edebiyat', 'sanatlar', 'hukuk', 'bilimler', 'bilimleri', 'mimarlik', 'muhendislik'].some(function (x) { return uzaklik1(f[1], x); }) && / (nerede|adres\w*|telefon\w*|dekan\w*|hoca\w*|program\w*|var mi) /.test(h); })() || BILINMEZ.test(h) && !/ (bolum\w*|program\w*|lisans\w*|baskan\w*|hoca\w*|burs\w*|ucretsiz|yonerge\w*|topluluk\w*|toplulugu|degree|master\w*) /.test(h) || / en (iyi|kotu|kolay|zor|guzel|yakisikli|sevilen) .*(hoca|ogretmen|dekan|akademisyen)/.test(h) || onc && t.some(function (x) { return x[0] === 'kisi'; }) && !/^(demokrasi|idu|izmir|engelsiz|cocuk|bizim|hangi)$/.test(onc[1]) };
  }

  // aynı kişi bir sayfada eski unvanıyla kalmış olabilir: kadro sayfalarındaki en yüksek unvan yazılır
  var UNV = /((?:(?:Prof|Doç|Dr|Öğr|Arş|Gör|Üyesi)(?![a-zçğıöşüA-ZÇĞİÖŞÜ])[. ]*)+)((?:[A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ]+[ \t]+){1,4}[A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ]+)/g;
  Arsiv.unvanla = function (t, tab) { return tab ? t.replace(UNV, function (h, u, a) { var w = a.split(/\s+/), k = w.map(katla); for (var n = w.length; n > 1; n--) { var y = tab[k.slice(0, n).join(' ')]; if (y) return y + ' ' + a; } return h; }) : t; };
  Arsiv.prototype.ara = function (soru, dil, onceki) {
    var s = this; return this.ara0(soru, dil, onceki).then(function (y) { if (y && s.ust && s.ust.unvan) y.satir = y.satir.map(function (t) { return Arsiv.unvanla(t, s.ust.unvan); }); return y; });
  };
  Arsiv.prototype.ara0 = function (soru, dil, onceki) {
    var s = this, c = coz(soru, dil, onceki); if (!c.q.length || c.dis) return Promise.resolve(null);
    if (c.tur.some(function (t) { return /tel|posta|yer/.test(t[0]); })) c.q.push({ k: govde('iletisim'), es: [], gizli: 1, ek: 1 });
    if (c.tur.some(function (t) { return t[0] === 'tel'; })) c.q = c.q.filter(function (o) { return !/^numar/.test(o.k) || c.q.filter(function (z) { return !z.gizli; }).length < 2; });
    return this.hazir().then(function () {
      var ad = {}; c.q.forEach(function (o) { [o.k].concat(o.es).forEach(function (k) { s.kovalar(k).forEach(function (a) { ad[a] = 1; }); }); });
      if (c.birim) s.kovalar('zz' + c.birim.ev).forEach(function (a) { ad[a] = 1; });
      c.kisi = c.tur.some(function (t) { return /kisi|tel|posta/.test(t[0]); }) || / (hangi|ne) (bolum|birim)/.test(c.h) || kelimeler(soru).length < 4; if (c.rol || c.hoca || c.uye || c.kisi) s.kovalar('zysayfa').forEach(function (a) { ad[a] = 1; });
      return Promise.all(Object.keys(ad).map(function (a) { return s.al('k-' + a).then(function (x) { ad[a] = x; }); })).then(function () { return ad; });
    }).then(function (ad) {
      if (!c.birim || !c.birim.soz || c.en) return ad;
      return s.al('sayfalar').then(function (P) { var x = P[c.birim.ev] && sayfaBul(P[c.birim.ev], c, soru); if (!x) return ad;
        return s.al('p-' + Math.floor(x[2] / s.ust.grup)).then(function (g) { var q = g.p[x[2] % s.ust.grup], S = cumleler(q[1]).filter(function (t) { return t !== x[0] && !/^(Geri|İleri|\d+|YÖK Akademik|Google Akademik)$/.test(t); }), st = [], u = 0; for (var i = 0; i < S.length && (u < 420 || !i); i++) { st.push(S[i].length > 600 ? S[i].slice(0, 600) + '…' : S[i]); u += S[i].length; if (st.length > 11) break; }
          var oy = ogrYili(st.join(' ')); if (oy && oy.son >= buYil()) oy = null; ad[/ (ders|sinav|final|vize) program/.test(c.h) ? 'yedek' : 'sayfa'] = { kesin: true, guven: 1, tam: true, bas: x[0], url: x[1], tarih: '', etiket: '', satir: st, tur: [], bic: [], diger: [], eksik: 0, eskiYil: oy && !/ 20[12]\d /.test(c.h) ? oy.ad : '' }; return ad; });
      }).catch(function () { return ad; });
    }).then(function (ad) {
      if (c.rol || c.hoca || c.uye || !(c.kisi || / (hangi|ne) (bolum|birim)/.test(c.h))) return ad;
      return s.al('kisiler').then(function (R) { var x = rehberBul(R, c); if (x) ad.sayfa = kisiYanit(x.k); return ad; }).catch(function () { return ad; });
    }).then(function (ad) {
      if (ad.sayfa) return ad.sayfa;
      var puan = {}, top = 0;
      c.q.forEach(function (o, n) {
        o.kabul = {}; var en = 0;
        function kat(k, agirlik, idf0) { // kökün kendisi, uzantıları; hiçbiri yoksa tek harf hatası
          s.kovalar(k).forEach(function (a) {
            var K = ad[a], bul = []; if (K[k]) bul.push([k, 1]);
            if (k.length >= 4) for (var t in K) if (t !== k && (t.indexOf(k) === 0 && t.length - k.length < 6 && !FIILEK.test(t.slice(k.length)) || k.indexOf(t) === 0 && t.length >= 4 && k.length - t.length < 4 && !FIILEK.test(k.slice(t.length)))) bul.push([t, .75]);
            if (k.length === 3) for (t in K) if (/^(dir|lar|ler|in|un|im|da|de|a|e|i|u)$/.test(t.slice(3)) && t.indexOf(k) === 0) bul.push([t, .8]);
            if (!bul.length && k.length >= 5 && !/\d/.test(k)) for (t in K) if (t.length >= 4 && uzaklik1(k, t)) bul.push([t, .6]);
            bul.sort(function (x, y) { return y[1] - x[1] || K[y[0]].length - K[x[0]].length; }).slice(0, 14).forEach(function (b) {
              var l = K[b[0]], w = agirlik * b[1]; o.kabul[b[0]] = Math.max(o.kabul[b[0]] || 0, w); if (b[1] === 1 || !en) en = Math.max(en, idf0 ? 0 : l[0]);
              for (var i = 1; i < l.length; i += 2) { var p = puan[l[i]] || (puan[l[i]] = { t: 0, k: {} }), v = l[i + 1] / 100 * l[0] * w; if (v > (p.k[n] || 0)) { p.t += v - (p.k[n] || 0); p.k[n] = v; } (p.v || (p.v = {}))[n] = Math.max(p.v[n] || 0, w); }
            });
          });
        }
        function yumusat(k, a, x) { kat(k, a, x); var y = { g: 'k', k: 'g', b: 'p', p: 'b', d: 't', t: 'd' }[k.slice(-1)]; if (y && k.length > 3) kat(k.slice(0, -1) + y, a * .99, x); }
        yumusat(o.k, 1);
        o.es.forEach(function (e) { yumusat(e, o.en ? .95 : .8, !o.en); });
        o.idf = (en || s.ust.azami * (o.en ? .6 : .8)) * (o.ek ? .4 : o.az && c.q.length > 1 ? .2 : 1);
      });
      // çok geçen bir söz de sorunun parçasıdır; eksikliği güveni düşürmeli
      var enIdf = Math.max.apply(null, c.q.map(function (o) { return o.idf; })); c.q.forEach(function (o) { if (o.gizli) o.idf = 0; else if (!o.az && !o.ek) o.idf = Math.max(o.idf, enIdf * .5); top += o.idf; });
      if (c.birim) s.kovalar('zz' + c.birim.ev).forEach(function (a) { var l = ad[a]['zz' + c.birim.ev] || []; for (var i = 1; i < l.length; i += 2) if (puan[l[i]]) puan[l[i]].ev = 1; });
      if (c.rol || c.hoca || c.uye || c.kisi) s.kovalar('zysayfa').forEach(function (a) { var l = (ad[a] || {}).zysayfa || []; for (var i = 1; i < l.length; i += 2) if (puan[l[i]]) puan[l[i]].sy = 1; });
      var l0 = Object.keys(puan).map(function (i) { var p = puan[i], kp = 0; c.q.forEach(function (o, n) { kp += o.idf * Math.max(p.v[n] || 0, p.ev && o.b ? 1 : 0); }); kp = Math.min(1, kp / top); return { i: +i, kap: kp, ev: p.ev, p: p.t * (.25 + kp * kp) * (p.ev ? 1.7 : 1) * (p.sy ? (c.rol || c.hoca || c.uye ? 2.2 : 1) : 1), sy: p.sy }; });
      l0.sort(function (a, b) { return b.p - a.p; }); var l = l0.slice(0, c.rol || c.hoca || c.uye ? 60 : 40), ekl = c.kisi && !c.rol && !c.hoca && !c.uye ? l0.slice(40).filter(function (x) { return x.sy && x.kap > .3; }).sort(function (a, b) { return b.kap - a.kap || b.p - a.p; }).slice(0, 10) : [];
      if (!l.length) return null;
      return Promise.all(l.concat(ekl).map(function (x) { return s.al('p-' + Math.floor(x.i / s.ust.grup)).then(function (g) { var r = g.p[x.i % s.ust.grup]; x.s = g.s[r[0]]; x.m = r[1]; }); })).then(function () { var y = sec(l, c, ekl); return ad.yedek && (!y || !y.tam || y.guven < .75 || y.eskiYil) ? ad.yedek : y; });
    });
  };

  // metindeki en yeni öğretim yılı (2024-2025 gibi) veya dönem (2021-2025 planı); yoksa 0
  function ogrYili(t) { var en = null; String(t).replace(/(?:^|[^\d.])(20[12]\d)\s?[-–\/]\s?(20[12]\d)(?!\d)/g, function (h, a, b) { a = +a; b = +b; if (b > a && b - a < 6 && (!en || b > en.son)) en = { son: b - a > 1 ? b + 1 : b, ad: a + '-' + b }; }); return en; }
  function buYil() { var d = new Date(); return d.getFullYear() + (d.getMonth() >= 8 ? 1 : 0); }
  // "makine mühendisliği misyonu": birimin sitesinde başlığı sorulana uyan sayfa. Başlıkta sayılmayan sözler:
  var BASDUR = /^(bolum|fakult|birim|idu|ile|ilgili|bilgi|dokuman|yuksekok|enstitu|merkez|program|genel|ve|islem|hk|universite|izmir|demokras|haftalik|donem|lisans)/;
  var SAYFAES = [[/ (hoca\w*|(akademik )?kadro\w*|ogretim (uye|eleman)\w*|akademisyen\w*|akademik personel\w*) /, /akademik (kadro|personel)/], [/ (erasmus|degisim) /, /degisim program/], [/ (mufredat\w*|ders plan\w*|ders icerik\w*|dersleri neler) /, /ders plan|mufredat/], [/ (hakkinda|tanitim\w*|genel bilgi\w*) /, /^genel bilgi|hakkinda$|hakkimizda|tanitim/], [/ (iletisim\w*|telefon\w*|adres\w*|nerede|e ?posta\w*|mail\w*) /, /^iletisim|^contact/], [/ (yonetimi|yonetim|yoneticileri) /, /^(merkez |fakulte |yuksekokul |bolum |enstitu )?yonetimi?$|bolum yonetimi/], [/ (yuksek lisans)\w* /, /^yuksek lisans program/], [/ doktora\w* /, /^doktora program/], [/ (misyon\w*) /, /(^|[^o])misyon/], [/ (vizyon\w*) /, /vizyon/], [/ ders program\w* /, /ders program/], [/ sinav program\w* /, /sinav program/], [/ staj\w* /, /staj/], [/ laboratuva?r\w* /, /laboratuva?r/], [/ form(lar|u|lari)? /, /form(lar|u)?(?![a-z])/], [/ idari personel\w* /, /idari personel/], [/ (organizasyon|teskilat) sema\w* /, /organizasyon|teskilat/], [/ kalite komisyon\w* /, /kalite komisyon/], [/ komisyon\w* /, /komisyon/], [/ (dis )?paydas\w* /, /paydas/], [/ stratejik (hedef|plan)\w* /, /stratejik/], [/ tamamlanan proje\w* /, /tamamlanan/], [/ devam eden proje\w* /, /devam eden proje/], [/ aday ogrenci\w* /, /aday ogrenci/], [/ tarihce\w* /, /tarihce/]];
  function sayfaBul(L, c, soru) {
    var h = c.h, kal = c.h.replace(' ' + c.birim.soz + ' ', ' '), en = null; if (kal === h && c.birim.soz) kal = h.replace(' ' + c.birim.soz, ' ');
    var es = SAYFAES.filter(function (x) { return x[0].test(' ' + kal.trim() + ' '); }), sz = kal.split(' ').filter(function (w) { return w && !DUR[w] && !SORUDA[w] && !/^(koordinator\w*|baskanlig\w*|daire\w*|merkez\w*|ofis\w*|birimi|musavirlig\w*|bolumu?|bolumunun|bolumunde|fakultesi\w*|programi|sayfasi|sitesi|web|tum|acik)$/.test(w); }).map(govde).filter(function (k) { return k.length > 1; });
    if (!sz.length && !es.length || c.rol) return null;
    // tanınan kalıbın dışında kalan söz varsa bu bir sayfa adı değildir
    var art = ' ' + kal.trim() + ' '; es.forEach(function (x) { art = art.replace(x[0], ' '); }); if (es.length && art.split(' ').filter(function (w) { return w.length > 2 && !DUR[w] && !SORUDA[w] && !/^(koordinator|baskanlig|daire|merkez|ofis|birim|bolum|program|sayfa|bilgi|dokuman|neler|fakulte|ogrenci|anlasma)/.test(w); }).length) es = [];
    if (!sz.length && !es.length) return null;
    L.forEach(function (x) {
      var b = katla(x[0]), bk = kelimeler(x[0]).map(govde), bn = bk.filter(function (k) { return !BASDUR.test(k) && !DUR[k]; }), ortak = function (k) { return bk.some(function (t) { return t === k || k.length > 3 && t.indexOf(k) === 0 && t.length - k.length < 5 || t.length > 3 && k.indexOf(t) === 0; }); };
      var tam = sz.filter(ortak).length, p = 0; if (sz.length && tam === sz.length) p = 2 + tam / Math.max(tam, bn.length); else if (es.length) { var e = es[0]; if (e[1].test(b)) p = 1.5 + 1 / (1 + bn.length); }
      if (!p) return; if (/ingilizce$|english/.test(b)) p -= .6; p -= x[0].length / 400; if (!en || p > en.p) en = { p: p, x: x };
    });
    return en && en.p > 1.4 ? en.x : null;
  }
  // "Ayşe Yılmaz mail adresi": kadro sayfasında adın geçtiği satır ve altındaki bilgiler
  var KISIDIS = /^(e?mails?|contact|phone|number|department|address|teacher|professor|bolum\w*|birim\w*|calis\w*|mail\w*|posta\w*|eposta\w*|adres\w*|telefon\w*|numara\w*|tel|dahili\w*|oda\w{0,3}|ofis\w*|unvan\w*|gorev\w*|hoca\w{0,3}|iletisim\w*|bilgi\w*|prof|doc|dr|ogr|gor|ars|uyesi|fakulte\w*|sayin|bey|hanim|gorusmek)$/;
  function kisiBul(l, c) {
    var ad = kelimeler(c.soru).filter(function (w) { return !DUR[w] && !SORUDA[w] && !KISIDIS.test(w) && w.length > 1; }), en = null; if (!ad.length || ad.length > 5) return null;
    l.forEach(function (x) {
      var S = x.m.split('\n').map(function (t) { return t.trim(); }).filter(Boolean), kadro = /kadro|personel/.test(katla(x.s[1])), sy = x.s[3] === 'sayfa';
      if (!sy) return; S.forEach(function (t, i) {
        if (t.length > 75) return; var k = kelimeler(t); if (!ad.every(function (w) { return k.indexOf(w) >= 0; }) || !isim(t) && !/^[A-ZÇĞİÖŞÜ][^,;:]*$/.test(t)) return;
        var n = kelimeler(t.replace(/(Prof|Doç|Dr|Öğr|Arş|Gör|Üyesi|Uzm|Av)[. ]+/g, ' ')).length; if (ad.length < 2 && n > 3 || ad.length < n - 1) return;
        var j = i + 1; while (j < S.length && j < i + 5 && !isim(S[j])) j++; var B = S.slice(i, j).filter(function (y) { return !/^(YÖK|Google|ORCID|Scopus|Web of|-0$|Geri|İleri)/.test(y); });
        if (i && !kadro && !isim(S[i - 1]) && S[i - 1].length < 70 && /baskan|dekan|mudur|sekreter|koordinator|rektor/.test(katla(S[i - 1])) && B.length < 2) B.unshift(S[i - 1]);
        var mail = B.some(function (y) { return /@/.test(y); }), p = (mail ? 2 : 0) + (kadro ? 1 : 0) + B.length * .1 + (x.ev ? .5 : 0); if (!en || p > en.p) en = { p: p, x: x, st: B, mail: mail };
      });
    });
    return en;
  }
  function DL1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); }
  // kişi rehberi: adın sözleri kadro listesinde aranır, her sözde bir harf hatası hoş görülür
  var FAKBOL = /^(dis|egitim|fef|gsf|hukuk|iibf|mimarlik|muhendislik|sbf|tip|matematik|psikoloji|sosyoloji|eem|bme|endustri|hemsirelik|ftr|beslenme|isletme|iktisat|peyzaj|arkeoloji|ide|tarih|tde|gts|iky|maliye|sbky|uli|ybs|sbp|insaat|makine|imo|oko|ydi|pdr|sporbilimleri|grafik|muzikoloji)$/;
  function kisiYanit(x) { return { kesin: true, kisi: true, guven: 1, tam: true, bas: x[1], url: x[2], tarih: '', etiket: '', satir: x[0], tur: ['kisi'], bic: [], diger: x[3] || [], coklu: !!x[3], eksik: 0 }; }
  function rehberBul(R, c) {
    if (!R.__soz) { var Z = {}; for (var z in R) z.split(' ').forEach(function (w) { Z[w] = 1; }); Object.defineProperty(R, '__soz', { value: Z }); }
    var kel = c.birim && c.birim.soz ? kelimeler(c.h.replace(c.birim.soz, ' ')) : kelimeler(c.soru); function ayik(k, g) { return k.filter(function (w) { return !DUR[w] && !SORUDA[w] && (!KISIDIS.test(w) || g && R.__soz[w]) && w.length > 1; }); }
    var ipucu = c.tur.some(function (t) { return /kisi|tel|posta|yer/.test(t[0]); }) || / (hangi|ne) (bolum|birim)|unvani/.test(c.h);
    function ara(T) {
      if (!T.length || T.length > 5 || T.length > 4 && !ipucu) return null; var en = null, esit = 0;
      for (var a in R) { var N = a.split(' '), kul = {}, p = 0, hata = 0, ok = T.every(function (w) { for (var i = 0; i < N.length; i++) if (!kul[i] && N[i] === w) { kul[i] = 1; p += 1; return true; } for (i = 0; i < N.length; i++) if (!kul[i] && w.length > 3 && N[i].length > 2 && DL1(w, N[i])) { kul[i] = 1; p += .7; hata++; return true; } return false; });
        if (!ok || hata > (T.length > 2 ? 2 : 1) || T.length === 1 && (hata || !ipucu || !/ (hoca\w*|bey|hanim|mail\w*|e?posta\w*|email|telefon\w*|kim|kimdir|who) /.test(c.h) || !kul[N.length - 1])) continue; p -= (N.length - T.length) * .1; if (en && Math.abs(p - en.p) < .01) esit++; else if (!en || p > en.p) { en = { p: p, a: a }; esit = 0; } }
      return en && !(esit && (T.length === 1 || en.p < T.length - .2)) ? { k: R[en.a], net: T.length > 1 } : null;
    }
    function cogul(T) {
      if (T.length !== 1 || kelimeler(c.soru).length > 1 && !/ (hoca\w*|bey|hanim) | kim(dir)? /.test(c.h) || !R.__soz[T[0]]) return null; var L = []; for (var a in R) if (a.split(' ').indexOf(T[0]) >= 0) L.push(R[a]);
      return !L.length || L.length > 8 ? null : { net: true, k: L.length < 2 ? L[0] : [L.map(function (x) { return [x[0][0]].concat(x[0].filter(function (y) { return /@/.test(y); })).join(', '); }), 'Bu adla ' + L.length + ' kişi var', L[0][2], L.map(function (x) { return [x[0][0] + ': ' + x[1], x[2], '']; })] };
    }
    var H = kelimeler(c.soru).filter(function (w) { return w.length > 1 && (R.__soz[w] || !DUR[w] && !SORUDA[w] && !KISIDIS.test(w)); }); return H.length > 1 && ara(H) || ara(ayik(kelimeler(c.soru))) || ara(ayik(kelimeler(c.soru), 1)) || ara(ayik(kel)) || cogul(ayik(kelimeler(c.soru)));
  }
  function gecen(satir, q) { var g = kelimeler(satir).map(govde), v = {}; q.forEach(function (o, n) { g.forEach(function (k) { if (o.kabul[k]) v[n] = Math.max(v[n] || 0, o.kabul[k]); }); }); return v; }
  function cumleler(m) {
    var c = []; m.split('\n').forEach(function (s) {
      if (s.length < 170) return c.push(s);
      s.replace(/([^\s.]{3,}|\d{4}|\))([.!?;])\s+(?=[A-ZÇĞİÖŞÜ“"(])/g, function (t, a, b) { return /^(Prof|Doç|Öğr|Gör|Arş|Uzm|Yrd|Mah|Cad|Sok|Tel)$/.test(a) ? t : a + b + '\u0001'; }).split('\u0001').forEach(function (x) { c.push(x.trim()); });
    }); return c.filter(function (x) { return x && !/…{3}|\.{8}|_{5}|^(Yayın Tarihi|Doküman No|Rev\. ?No|Sayfa Sayısı|FORMCHECKBOX)/.test(x); });
  }
  // "... başkanı kim": görevle adın yan yana yazıldığı yeri bulur
  function rolBul(l, c) {
    var ROL = new RegExp('(^|[^a-z])(' + c.rol + ')(?!l[iu][gk])'), nit = c.q.filter(function (o) { return !o.rol && !o.yard && !o.az && !/^bolum|^fakul|^daire$/.test(o.k); }), hep = [];
    function ort(t, x) { if (!nit.length) return 1; var v = gecen(t, c.q), b = gecen(x.s[1], c.q), a = 0, tp = 0; c.q.forEach(function (o, n) { if (nit.indexOf(o) < 0) return; tp += o.idf; a += o.idf * Math.max(v[n] || 0, b[n] || 0, x.ev && o.b ? 1 : 0); }); return a / tp; }
    l.forEach(function (x) {
      var S = x.m.split('\n').map(function (t) { return t.trim(); }).filter(Boolean), I = S.map(function (t) { return t.length < 170 ? isim(t) : ''; }), K = S.map(function (t) { var k = katla(t); return t.length < 170 && ROL.test(k) && /yardimci/.test(k) === c.yard && !/gorev tanimi|gorevleri|sekreterya|danismani/.test(k); });
      var ilkAd = I.findIndex(Boolean), ilkRol = S.findIndex(function (t) { return t.length < 90 && /(dekan|mudur|baskan|koordinator|sekreter|rektor|bashekim)(?!l[iu][gk])/.test(katla(t)); }), adOnce = ilkAd >= 0 && ilkAd < ilkRol, say = 0;
      var ek = (x.ev ? 1 : c.birim && c.birim.ev !== 'www' ? -.6 : 0) + (x.s[3] === 'sayfa' ? .5 : 0) - (/type=1(&|$)|detailType=news/.test(x.s[0]) ? 1 : 0) + (/yonetim|baskan|mudur|dekan|personel|rektor|sekreter/.test(katla(x.s[1])) ? .5 : 0) - (/kurul|komisyon|paydas/.test(katla(x.s[1])) ? .6 : 0) - (x.gun > 400 ? .8 : 0) - (x.s[3] === 'belge' ? 1.6 : 0);
      K.forEach(function (k, i) {
        if (!k) return; var j = I[i] ? i : -1, p = 3; if (j < 0) { p = 2.6; var o = I[i - 1] && S[i - 1].length < 90, n = I[i + 1] && S[i + 1].length < 90; j = o && n ? (adOnce ? i - 1 : i + 1) : o ? i - 1 : n ? i + 1 : adOnce && I[i - 2] ? i - 2 : -1; if (j === i - 2) p = 2.3; }
        if (j < 0) return; var a = Math.min(i, j), b = Math.max(i, j), or = ort(S.slice(a, b + 1).join(' '), x); if (or < .72) return; say++;
        if (/ mimarlik/.test(c.h) && !/peyzaj/.test(c.h) && /peyzaj/.test(katla(S[i] + ' ' + (/bolum/.test(c.h) && !/mimarlik/.test(katla(S[i])) ? x.s[0] : '')))) return;
        var kt = katla(S[i]), ilkR = kt.match(/(dekan|mudur|baskan|koordinator|sekreter|rektor|bashekim)(?!l[iu][gk])/); if (ilkR && !new RegExp(c.rol).test(ilkR[0])) p -= .9; if (/ bolum/.test(c.h)) p += /anabilim|abd/.test(kt) ? -.6 : /bolum/.test(kt) ? .3 : 0;
        var fz = kelimeler(S[i].replace(I[i] || '~', ' ')).filter(function (w) { return w.length > 3 && !/^(prof|dekan|mudur|baskan|vekil|koordinator|sekreter|rektor|fakulte|bolum|izmir|demokrasi|universite|dogrudan|anabilim|dali)/.test(w); }), gf = gecen(fz.join(' '), c.q); if (nit.length) p -= Math.max(0, fz.length - Object.keys(gf).length) * .22;
        hep.push({ x: x, p: p + ek + or, ad: I[j], satir: S.slice(a, b + 1), or: or });
      });
      if (!say && ROL.test(katla(x.s[1])) && !c.yard) { var j = I.findIndex(function (a, i) { return a && S[i].length < 70; }); if (j >= 0 && ort('', x) >= .72) hep.push({ x: x, p: 2.9 + ek, ad: I[j], satir: [S[j]], or: 1 }); }
    });
    hep.sort(function (a, b) { return b.p - a.p; }); return hep;
  }
  // "... hocaları kimler": kadro sayfasından adlar
  function kadroBul(l, c) {
    var nit = c.q.filter(function (o) { return !o.az && !/^bolum|^fakul|^hoca|^ogretim|^akadem|^kadro|^person|^uye|^hekim|^doktor|^olus/.test(o.k); }), en = null;
    l.forEach(function (x) {
      var ktb = katla(x.s[1]); if (c.uye) { var bg = gecen(x.s[1], c.q); if (!nit.length || !nit.every(function (o) { return bg[c.q.indexOf(o)] || x.ev && o.b; }) || !c.birim && !/\/\/www\./.test(x.s[0]) && !/fakul|enstitu|yuksekokul/.test(c.h) && en) return; } else if (!/akademik (personel|kadro)|ogretim (uye|eleman)|academic|hekimlerimiz/.test(ktb)) return; var S = x.m.split('\n').map(function (t) { return t.trim(); }).filter(Boolean), ad = [];
      S.forEach(function (t, i) { var a = t.length < 90 && isim(t); if (!a) return; var j = i + 1; while (j < S.length && j < i + 4 && !isim(S[j])) j++; var v = gecen(S.slice(i, j).join(' '), c.q), b = gecen(x.s[1], c.q); if (nit.every(function (o) { var n = c.q.indexOf(o); return v[n] || b[n] || x.ev && o.b; }) && !ad.some(function (z) { return z.slice(-12) === a.slice(-12); })) ad.push(a); });
      if (!ad.length) return; if (en && en.x.s[0] === x.s[0]) ad.forEach(function (a) { if (!en.ad.some(function (z) { return z.slice(-12) === a.slice(-12); })) en.ad.push(a); }); else if (!en || (c.birim ? x.ev && !en.x.ev || !(en.x.ev && !x.ev) && ad.length > en.ad.length + 2 : /\/\/www\./.test(x.s[0]) && !/\/\/www\./.test(en.x.s[0]) || ad.length > en.ad.length + 2 && !/\/\/www\./.test(en.x.s[0]))) en = { x: x, ad: ad };
    }); return en;
  }
  function sec(l, c, ekl) {
    var bugun = Date.now(), yil = new Date().getFullYear(), eskiSoru = c.h.match(/ (20[01]\d|202\d) /);
    var taban = Math.max.apply(null, c.q.map(function (o) { return o.idf; })) * .5, tk = 0; function yk(o) { return o.az || o.ek ? o.idf : Math.max(o.idf, taban); } c.q.forEach(function (o) { tk += yk(o); });
    l.forEach(function (x) {
      var bs = gecen(x.s[1], c.q), bp = 0, tp = 0; c.q.forEach(function (o, n) { tp += o.idf; bp += o.idf * Math.max(bs[n] || 0, x.ev && o.b ? 1 : 0); }); x.bas = bp / tp; x.p *= 1 + .8 * x.bas; if (c.tur.some(function (t) { return /tel|posta|yer/.test(t[0]); }) && /iletisim|contact/.test(katla(x.s[1])) && (!c.birim || x.ev)) { x.p *= 2; x.ilet = 1; }
      if (x.s[2]) { var g = (bugun - Date.parse(x.s[2])) / 864e5; x.gun = g; if (!eskiSoru) x.p *= g < 60 ? 1.15 : g < 330 ? 1 : g < 700 ? .72 : .5; }
      if (x.bas > .98 && c.q.length > 1) x.p *= 1.35; var oy = ogrYili(x.s[1]) || ogrYili(x.m) || ogrYili(x.s[0].split('/').pop()); if (oy && !eskiSoru) x.p *= [1, .8, .62, .5][Math.max(0, Math.min(3, buYil() - oy.son))]; if (/ (bugun|yarin|bu hafta|bu ay|yaklasan|today|this week) /.test(c.h) && !(x.gun < 21)) x.p *= .3;
      var bt = katla(x.s[1] + ' ' + x.s[0].split('/').pop());
      if (x.s[3] === 'belge') { x.p *= .85; x.rapor = /rapor|bidr|gorev tanim|_gt_|is akis|faaliyet/.test(bt) && !/ (rapor|gorev|is akis|faaliyet|degerlendirme)/.test(c.h);
        if (x.rapor) x.p *= .75; else if (/form|dilekce|tutanak|beyan|ek-\d/.test(bt) && !/ (form|dilekce|belge|tutanak|beyan)/.test(c.h)) x.p *= .7; else if (/ kanun/.test(' ' + bt) && !/ (kanun|madde|mevzuat)/.test(c.h)) x.p *= .7;
        var by = bt.match(/20[12]\d/g); if (by && +by[by.length - 1] < yil - 1 && !eskiSoru) x.p *= .7; }
      var bk = katla(x.s[1]); if (/ ders program/.test(c.h)) x.p *= /ders program|course schedule/.test(bk) ? (x.s[3] === 'belge' ? .9 : 1.7) : .4;
      if (/ yonetim(i|inde|de)? /.test(c.h) && /^(merkez |fakulte |yuksekokul |bolum |enstitu )?yonetim/.test(bk)) x.p *= 1.7;
      if (c.tur.some(function (t) { return t[0] === 'zaman'; }) && /[?&]type=2(&|$)/.test(x.s[0]) && x.gun > 40) x.p *= .4; // geçmiş etkinlik
      if (x.s[3] === 'sayfa') x.p *= 1.12; else if (/[?&]type=1(&|$)|detailType=news|bulten\./.test(x.s[0])) x.p *= .65; // haberler bilgi sayfalarından sonra gelir
      if (/kurulu|komisyon|paydas/.test(katla(x.s[1])) && !/ (kurul|komisyon|paydas|uye)/.test(c.h)) x.p *= .55; if (c.en && /signature|name-surname/i.test(x.m)) x.p *= .02; if (/\/\/international\./.test(x.s[0]) && !x.ev) x.p *= .7;
      if (/mevzuat\.gov\.tr/.test(x.s[0]) && !/ (kanun|madde|mevzuat|yonetmelik|law|regulation)/.test(c.h)) x.p *= .5;
      if (c.birim && !x.ev && !/\/\/www\./.test(x.s[0])) x.p *= c.birim.ev === 'www' ? .6 : .75;
      // cümle penceresi
      var S = cumleler(x.m); if (!S.length) S = [x.s[1]]; var V = S.map(function (t) { return gecen(t, c.q); }), en = null;
      var T = S.map(function (t) { return c.tur.some(function (u) { return u[2].test(t); }); });
      var YL = S.map(ogrYili), enY = Math.max.apply(null, YL.map(function (y) { return y ? y.son : 0; }));
      var kisi = c.tur.length && c.tur[0][0] === 'kisi', adOnce = T[0]; // kadro sayfasında önce ad mı, görev mi yazılıyor
      for (var i = 0; i < S.length; i++) {
        var v = {}, u = 0, tt = false, kv = 0;
        for (var j = i; j < S.length && j < i + 5; j++) {
          u += S[j].length; if (u > 620 && j > i) break; for (var n in V[j]) v[n] = Math.max(v[n] || 0, V[j][n]); tt = tt || T[j];
          var k = 0; c.q.forEach(function (o, n) { k += Math.max(v[n] || 0, (bs[n] || 0) * .96, x.ev && o.b ? .9 : 0) * yk(o); }); kv = k / tk; k = kv + (c.tur.length ? (tt ? .3 : 0) : 0) - (j - i) * .035 - (u > 380 ? .05 : 0) + (S[j].length > 80 && !c.tur.length ? .06 : 0) - (kisi && T[i] !== adOnce && S[i].length < 90 ? .12 : 0) - (YL[i] && !eskiSoru ? Math.min(4, enY - YL[i].son) * .1 : 0);
          if (!en || k > en.k + 1e-6) en = { k: k, a: i, b: j, t: tt, kv: kv };
        }
      }
      x.pen = en; x.son = x.p * (.35 + Math.max(0, en.k)); x.S = S; x.T = T;
    });
    l.sort(function (a, b) { return b.son - a.son; });
    function digerleri(b) { var gor = {}, d = []; gor[b.s[0]] = gor[b.s[1]] = 1; l.forEach(function (x) { if (d.length < 3 && !gor[x.s[0]] && !gor[x.s[1]] && x.son > l[0].son * .35 && x.kap > .55) { gor[x.s[0]] = gor[x.s[1]] = 1; d.push([x.s[1], x.s[0], x.s[2]]); } }); return d; }
    Arsiv.iz = l;
    if (!c.rol && !c.hoca && !c.uye) { var ks = kisiBul(l.concat(ekl || []), c); if (ks && (ks.mail || ks.p > 1 || !c.tur.some(function (t) { return /tel|posta/.test(t[0]); }))) return { kesin: true, kisi: true, guven: 1, tam: true, bas: ks.x.s[1], url: ks.x.s[0], tarih: ks.x.s[2], gun: ks.x.gun, etiket: '', satir: ks.st, tur: ['kisi'], bic: [], diger: digerleri(ks.x), eksik: 0 }; }
    if (c.rol || (c.hoca || c.uye) && c.cok) {
      var R = c.rol ? rolBul(l, c) : [], kd = c.rol ? null : kadroBul(l, c), sn = null;
      if (R.length) {
        var y = R[0], st = y.satir; if (c.cok && c.yard) { var gr = {}; st = []; y.x.m.split('\n').forEach(function (t) { var a = t.length < 70 && isim(t); if (a && !gr[a] && st.length < 8 && new RegExp(c.rol).test(katla(y.x.s[1]))) { gr[a] = 1; st.push('- ' + a); } }); R.filter(function (z) { return z.x.s[0] === y.x.s[0]; }).forEach(function (z) { if (!gr[z.ad] && st.length < 8) { gr[z.ad] = 1; st.push('- ' + z.ad); } }); }
        sn = { x: y.x, st: st };
      } else if (kd) sn = { x: kd.x, st: kd.ad.slice(0, 12).map(function (a) { return '- ' + a; }), var_: kd.ad.length > 11 };
      if (sn) return { guven: 1, tam: true, bas: sn.x.s[1], url: sn.x.s[0], tarih: sn.x.s[2], gun: sn.x.gun, etiket: '', satir: sn.st, tur: ['kisi'], bic: [], diger: digerleri(sn.x), eksik: 0, liste: !!kd };
      if (c.rol) return { guven: Math.min(.6, l[0].kap), tam: false, bas: l[0].s[1], url: l[0].s[0], tarih: l[0].s[2], satir: [], tur: ['kisi'], bic: [], diger: digerleri(l[0]), eksik: 1 };
    }
    var b = l[0], e = b.pen, a = e.a, z = e.b;
    // başlık satırı tek başına kaldıysa altındaki içeriği de al
    while (z + 1 < b.S.length && b.S.slice(a, z + 1).join(' ').length < (e.t ? 24 : 110)) z++;
    if (/ (neler|nelerdir|hangi|hangileri|which|list) /.test(c.h)) { while (z + 1 < b.S.length && b.S.slice(a, z + 2).join(' ').length < 620) z++; while (a > 0 && b.S.slice(a - 1, z + 1).join(' ').length < 620) a--; }
    var parca = b.S.slice(a, z + 1), etiket = /^(EK |GEÇİCİ )?MADDE \d+[^\n]{0,110}$/i.test(b.S[0]) && a > 0 ? b.S[0] : '';
    var diger = digerleri(b);
    var bic = c.tur.length ? c.tur.map(function (t) { return t[2]; }) : [];
    // sözler cevapta yan yana mı: "kariyer günü" ile "kariyer ... bir gün" ayrılsın
    var oz = c.q.filter(function (o) { return !o.az && !o.ek && !(b.ev && o.b); }), mt = kelimeler(b.s[1] + ' . ' + parca.join(' ')).map(govde), yk2 = 0, cift = 0;
    function yerler(o) { var y = []; mt.forEach(function (k, i) { if (o.kabul[k]) y.push(i); }); return y; }
    var Y = oz.map(yerler); for (var q1 = 0; oz.length > 1 && q1 < oz.length; q1++) { cift++; if (Y.some(function (B, q2) { return q2 !== q1 && Y[q1].some(function (x) { return B.some(function (y) { return x !== y && Math.abs(x - y) <= (c.en ? 8 : 6); }); }); })) yk2++; }
    // "kaç öğrenci": sayı, sorulan şeyin hemen önünde olmalı
    var kacUygun = true, ks = c.h.match(/ (?:kac|how many) (\S+)/) || c.h.match(/ (\S+) sayisi /); if (ks && c.tur.length && !/^(tl|lira|para|gibi|almak|almali\w*|olmali|gerek\w*|al\w*|puan\w*)$/.test(ks[1])) { var kg = govde(ks[1]), ksoz = kelimeler(parca.join(' ')), SAY = /^(\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|yuz|bin)$/, hd = c.q.filter(function (o) { return o.k === kg; })[0]; kacUygun = ksoz.some(function (w, i) { var g = govde(w); return (g === kg || g.indexOf(kg) === 0 || hd && hd.kabul[g]) && ksoz.slice(Math.max(0, i - 3), i).some(function (z) { return SAY.test(z) && !/^20[012]\d$/.test(z); }); }); }
    var tamMi0 = true, gv = b.kap * (cift ? yk2 / cift >= .5 ? 1 : yk2 ? .85 : .6 : 1); if (oz.length === 1 && c.q.length > 1 && !(b.bas > 0) && !(b.ev && c.tur.length)) gv *= .7; if (b.ilet && e.t) { var ilk = kelimeler(b.s[1] + ' ' + b.S.join(' ') + ' ' + (Arsiv.ev(b.s[0]) || '')).map(govde), eks = c.q.filter(function (o) { return !o.az && !o.ek && !(b.ev && o.b) && !/^(mail|post|epost|telefon|numar|adr|iletisim|yer|santral|dahil)/.test(o.k) && !ilk.some(function (k) { return o.kabul[k] === 1 || k === o.k; }); }); if (!eks.length) gv = Math.max(gv, .85); else { gv = Math.min(gv, .6); tamMi0 = false; } }
    if (/ (bolum\w*|fakulte\w*|muhendisligi|program\w*) var mi /.test(c.h) && b.bas < .7) { var nq = c.q.filter(function (o) { return !o.az; }); if (!b.S.some(function (t) { if (t.length > 90) return false; var v = gecen(t, c.q); return nq.every(function (o) { return v[c.q.indexOf(o)]; }); })) gv *= .6; }
    if (b.rapor) gv *= .85;
    // "mescit var mı": söz bir belgenin içinde geçiyor diye "var" denmez, konusu o olan sayfa aranır
    var nd = c.q.filter(function (o) { return !o.az && !o.b && !o.ek; }).sort(function (x, y) { return y.idf - x.idf; }); var satirda = nd.length && b.s[3] !== 'belge' && b.S.some(function (t) { if (t.length > 160) return false; var v = gecen(t, c.q); return nd.every(function (o) { return v[c.q.indexOf(o)]; }) && (t.length < 60 && (/ var mi | hangi /.test(c.h) || b.ev && / (misyon|vizyon)/.test(c.h)) || c.tur.length && e.t); });
    if (!satirda && nd.length > 1 && c.tur.length && e.t && b.s[3] !== 'belge') satirda = b.S.some(function (t) { if (t.length > 200) return false; var v = gecen(b.s[1] + ' ' + t, c.q), v2 = gecen(t, c.q), z = nd.filter(function (o) { return v[c.q.indexOf(o)]; }).length; return z / nd.length >= .6 && nd.some(function (o) { return v2[c.q.indexOf(o)]; }); });
    if (!satirda && nd.length < 3 && (!(b.bas > .3) || nd[0] && !gecen(b.s[1], c.q)[c.q.indexOf(nd[0])]) && !(b.ev && c.tur.length) && !b.ilet) { gv = Math.min(gv, .6); tamMi = false; }
    var gecti = / var mi(dir)? | is there | are there /.test(c.h) && !(b.bas > .45) && !(b.s[3] !== 'belge' && b.S.some(function (t) { var v = t.length < 60 && gecen(t, c.q); return v && c.q.every(function (o, n) { return o.az || o.ek || v[n]; }); })) && c.q.filter(function (o) { return !o.az && !o.b && !o.ek; }).length < 3; if (gecti) gv = Math.min(gv, b.s[3] === 'belge' ? .4 : .6);
    var ey = !eskiSoru && c.tur.every(function (t) { return t[0] !== 'kurulus'; }) && ogrYili(parca.join(' ')) || !eskiSoru && (ogrYili(b.s[1]) || ogrYili(b.s[0].split('/').pop())) || null; if (ey && ey.son >= buYil()) ey = null; var tamMi = gv >= (c.en ? .6 : .7); if (ey) gv = Math.min(gv, .59);
    return { eskiYil: ey ? ey.ad : '', guven: gv, tam: tamMi && tamMi0 && !gecti && !(/ basl(iyor|ar|ayacak|angic)/.test(c.h) && !/başl/i.test(parca.join(' ')) && /bit(iş|er|iyor)/i.test(parca.join(' '))) && (b.ilet && tamMi0 || e.kv >= (c.en ? .6 : .69)) && (!c.tur.length || e.t) && kacUygun, bas: b.s[1], url: b.s[0], tarih: b.s[2], gun: b.gun, etiket: etiket, satir: parca, tur: c.tur.map(function (t) { return t[0]; }), bic: bic, diger: diger, basOran: b.bas, eksik: c.q.filter(function (o) { return !Object.keys(o.kabul).length && !o.ek; }).length };
  }
  // hazır yanıt varken siteye bakılsın mı: bakılmayacaksa null, bakılacaksa sitedeki yanıtın aşması gereken güven
  Arsiv.esik = function (r, soru, dil) {
    if (r.tur === 'belge' && /(yonetmeli|yonerge)\w*\W*$/.test(katla(soru)) || r.tur === 'madde' && r.p >= 1) return null; if (/yok|secenek|belge/.test(r.tur) || r.zayif) return .01; var c = coz(soru, dil);
    if (r.tur === 'birim') return c.tur.length || c.rol || c.q.some(function (o) { return !o.b; }) ? .01 : null;
    if (r.tur !== 'madde') return null; if (r.m.id === 'eposta' && !/ (ogrenci\w*|universite\w*|okul\w*|sifre\w*|office|teams|student|university) /.test(c.h) && c.q.some(function (o) { return !/^(mail|post|epost|adr|email)/.test(o.k); })) { r.zayif = true; return .01; } if (c.rol && !/kim/.test(katla(r.m.b))) { r.eksik = true; return .01; }
    var t0 = c.tur.length ? c.tur[0][0] : ''; if (r.m.t && r.m.id !== 'takvim' && / (program(i|lari)|mazeret\w*|sonuc\w*) /.test(c.h) && c.q.length > 2) return .7; if (r.m.duyuru || r.m.t && (!t0 || t0 === 'zaman')) return null;
    if (t0 && !/^(kisi|yer)$/.test(t0)) { var kp = Arsiv.kapsar(soru, dil, r.m.b + ' ' + r.m.y); if (!kp || !c.tur.some(function (t) { return t[2].test(r.m.y.replace(/\*\*/g, '')); })) { var on = c.q.filter(function (o) { return !o.az; }), kac = on.filter(function (o) { return Arsiv.kapsar(o.k, dil, r.m.b + ' ' + r.m.y); }).length; if (on.length > 1 && kac / on.length >= .6 && kac >= on.length - 1 && c.tur.some(function (t) { return t[2].test(r.m.y.replace(/\*\*/g, '')); })) return null; r.eksik = !kp; return .7; } }
    return Arsiv.kapsar(soru, dil, [r.m.b, (r.m.s || []).join(' '), (r.m.k || []).join(' '), r.m.y].join(' ')) ? null : dil === 'en' ? .62 : .9;
  };
  // hazır yanıtın bu soruya uymadığı bilinen durumlar
  // yalnızca bir birimin adı yazıldıysa doğrudan sitesi verilir; ad birden çok birime uyuyorsa seçenek sunulur
  var ADBUL = {}, CATAL = { hukuk: 'hukuk hukukmusavirligi', muhendislik: 'muhendislik bme eem endustri insaat makine', ogretmenlik: 'imo oko ydi pdr', edebiyat: 'tde ide fef', ingilizce: 'ydi ide ydyo', saglik: 'sbf shmyo tip dis sksdb', dis: 'dis agizdis', spor: 'sporbilimleri sksdb', sanat: 'gsf gts grafik muzikoloji', tasarim: 'grafik gsf mimarlik', mimarlik: 'mimarlik peyzaj sbp', enstitu: 'lisansustu fbe sbe', 'dil': 'ydyo idudilmer ide tde', yuksekokul: 'myo shmyo ydyo', 'meslek yuksekokulu': 'myo shmyo', engelli: 'engelsizidukoordinatorlugu', egitim: 'egitim idusem uzem', law: 'hukuk hukukmusavirligi', engineering: 'muhendislik bme eem endustri insaat makine', health: 'sbf shmyo tip dis' };
  var ESAD = { matematik: 'mathematics|math', psikoloji: 'psychology', sosyoloji: 'sociology', tarih: 'history', arkeoloji: 'archaeology', tde: 'turk dili|turk dili ve edebiyati|turkoloji|turkish language and literature', ide: 'ingiliz dili|english language and literature', gts: 'geleneksel turk sanatlari', iktisat: 'economics|ekonomi', iky: 'insan kaynaklari|human resources management', isletme: 'business administration|business', maliye: 'public finance', sbky: 'siyaset bilimi|kamu yonetimi|political science', uli: 'uluslararasi iliskiler|international relations', ybs: 'ybs|yonetim bilisim|management information systems', peyzaj: 'peyzaj|landscape architecture', sbp: 'sehir planlama|sehir ve bolge planlama|city and regional planning', bme: 'biyomedikal|biomedical engineering', eem: 'elektrik|elektronik|elektrik elektronik|eem|electrical engineering|electrical and electronics engineering', endustri: 'endustri|industrial engineering', insaat: 'insaat|civil engineering', makine: 'makine|makina|makina muhendisligi|mechanical engineering', beslenme: 'beslenme|diyetetik|nutrition and dietetics|nutrition', hemsirelik: 'nursing', ftr: 'ftr|fizyoterapi|physiotherapy|physiotherapy and rehabilitation', imo: 'matematik ogretmenligi|ilkogretim matematik', oko: 'okul oncesi|preschool teaching', ydi: 'ingilizce ogretmenligi|english language teaching', pdr: 'pdr|rehberlik|psikolojik danismanlik', sporbilimleri: 'egzersiz ve spor bilimleri|sports sciences', grafik: 'grafik|grafik tasarim', muzikoloji: 'muzik|muzikoloji|music', tip: 'tip|medicine|faculty of medicine', fef: 'fef|fen edebiyat', iibf: 'iibf|iktisadi ve idari bilimler', gsf: 'gsf|guzel sanatlar|fine arts', sbf: 'sbf|saglik bilimleri', myo: 'myo', shmyo: 'shmyo|saglik hizmetleri|saglik hizmetleri meslek yuksekokulu', ydyo: 'ydyo|yabanci diller', bidb: 'bidb|bilgi islem', pdb: 'pdb|personel daire baskanligi', sksdb: 'sks|sksdb|saglik kultur spor|saglik kultur ve spor', bap: 'bap|bilimsel arastirma projeleri', idusem: 'idusem|sem|surekli egitim', uzem: 'uzem', tto: 'tto', aida: 'aida|yapay zeka merkezi', kalite: 'kalite', lisansustu: 'lisansustu|lisansustu egitim', agizdis: 'dis hastanesi|agiz ve dis sagligi hastanesi', dis: 'dis hekimligi|dentistry', yapiisleri: 'yapi isleri', strateji: 'strateji gelistirme', imidb: 'idari ve mali isler', otizm: 'otizm', donersermaye: 'doner sermaye', basin: 'basin yayin|halkla iliskiler', hukuk: 'faculty of law', muhendislik: 'faculty of engineering', mimarlik: 'faculty of architecture', egitim: 'faculty of education' };
  function sadeAd(t) { return katla(t).replace(/[^a-z0-9]+/g, ' ').replace(/ (bolumu|bolum|fakultesi|fakulte|department|faculty)$/, '').trim(); }
  Object.keys(ADLAR).forEach(function (k) { if (/^(www|eduroam|kvkk|adayogrenci|oidb|kutuphane|international)$/.test(k)) return; ADBUL[katla(ADLAR[k]).replace(/[^a-z0-9]+/g, ' ').trim()] = k; var q = sadeAd(ADLAR[k]); if (!CATAL[q] && !ADBUL[q]) ADBUL[q] = k; });
  Object.keys(ESAD).forEach(function (k) { ESAD[k].split('|').forEach(function (a) { ADBUL[a] = k; }); });
  ADLAR.fbe = ADLAR.fbe || 'Fen Bilimleri Enstitüsü'; ADLAR.sbe = ADLAR.sbe || 'Sosyal Bilimler Enstitüsü';
  Arsiv.bolum = function (soru) {
    var t = katla(soru).replace(/['’]\S*/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(idu|izmir demokrasi universitesi) /, '').replace(/ (web )?(sitesi|sitesine|sayfasi|sayfasini|linki|linkini|link|website|site|page)( (nerede|ne|nedir|ver|verir misin|lazim|ac|goster))?$/, '').replace(/^(the )?(department of|dept of) /, '').trim();
    if (!t || t.length > 60) return null; var k = CATAL[t] ? CATAL[t].split(' ') : null, a = ADBUL[t] || ADBUL[sadeAd(t)]; if (!k && !a) return null;
    return { tur: 'bolum', ks: (k || [a]).map(function (x) { return [ADLAR[x], 'https://' + x + '.idu.edu.tr/']; }) };
  };
  Arsiv.duzelt = function (r, soru, dil) { var bl = !r.sabit && r.tur !== 'acil' && r.tur !== 'sohbet' && Arsiv.bolum(soru); if (bl) return bl; return /madde|birim|secenek/.test(r.tur) && coz(soru, dil).dis ? { tur: 'yok', dis: true } : r.tur === 'madde' && r.m.id === 'lisansustu' && (/ (misyon|vizyon)/.test(' ' + katla(soru)) || /yuksekokul/.test(katla(soru)) && !/lisans|doktora|tez/.test(katla(soru))) ? { tur: 'yok' }: r.tur === 'madde' && r.m.id === 'eskirektor' && !/eski|kurucu|ilk|onceki|kimdi\b|tuncsiper|bedriye|former|first|previous|founding/.test(katla(soru)) ? { tur: 'yok' } : r.tur === 'madde' && r.m.id === 'mazeret' && / sinav| vize| final/.test(' ' + katla(soru)) ? { tur: 'yok' } : r.tur === 'madde' && r.m.id === 'ozelogrenci' && (/yetenek|kalem|egitim|hukuk/.test(katla(soru)) || !/oze|misafir|special|visiting|guest/.test(katla(soru))) ? { tur: 'yok' } : r.tur === 'madde' && r.m.id === 'ogrno' && !/numara|\bno/.test(katla(soru)) ? { tur: 'yok' } : r.tur === 'madde' && r.m.id === 'saglik' && /staj/.test(katla(soru)) ? { tur: 'yok' } : r; };
  // hazır bir yanıt sorudaki bütün konu sözlerini karşılıyor mu
  Arsiv.kapsar = function (soru, dil, yazi) { var v = {}; kelimeler(yazi).forEach(function (w) { v[govde(w)] = 1; }); v = Object.keys(v); return coz(soru, dil).q.every(function (o) { return o.az || [o.k].concat(o.es).some(function (k) { return v.some(function (t) { return t === k || k.length > 3 && t.indexOf(k) === 0 || t.length > 3 && k.indexOf(t) === 0 && k.length - t.length < 3; }); }); }); };
  // yazım düzeltme: sitede de konularda da geçmeyen söz, bir harf uzağındaki bilinen söze çevrilir
  Arsiv.prototype.yazim = function (soru, motor) {
    var s = this, W = kelimeler(soru), bil = motor.sozler(), B = s.birSoz || (s.birSoz = {});
    if (!B.hazir) { B.hazir = 1; BIRIM.forEach(function (b) { b[1].source.replace(/[a-z]{5,}/g, function (w) { B[w] = 1; }); }); 'bolumu bolum baskani baskan dekani dekan muduru mudur koordinatoru sekreteri hocalari kimdir misyonu vizyonu misyon vizyon akademik kadrosu kadro personel telefon numarasi adresi iletisim programi program bilgileri laboratuvarlari komisyonu komisyonlari yonetimi formlari projeleri anlasmalari hakkinda faaliyet raporu stratejik hedefleri organizasyon semasi yuksek lisans doktora calisiyor birimde bolumde eposta fakultesi fakulte bilimleri merkezi muhendisligi hemsirelik tasarimi egitimi hastanesi enstitusu koordinatorlugu baskanligi dairesi'.split(' ').forEach(function (w) { B[w] = 1; }); }
    var su = W.filter(function (w) { return w.length > 3 && !/\d|[iu]yor/.test(w) && !DUR[w] && !SORUDA[w] && !bil[w] && !B[w]; }); if (!su.length) return Promise.resolve(soru);
    return s.hazir().then(function () { return Promise.all(su.map(function (w) { var g = govde(w); return Promise.all(s.kovalar(g).slice(0, 1).map(function (a) { return s.al('k-' + a); })).then(function (K) { K = K[0] || {}; var d = K[g] ? K[g].length / 2 : 0; if (d >= 12) return null; var en = null;
      [bil, B].forEach(function (V, n) { for (var v in V) if (v.length > 3 && DL1(w, v)) { var p = 3 + (v[0] === w[0] ? 1 : 0) + v.length / 100; if (!en || p > en.p) en = { p: p, w: v }; } });
      if (!en && d >= 2) return null; if (!en && w.length > 4) for (var t in K) if (t.length > 3 && t[0] === g[0] && K[t].length >= 4 && (DL1(g, t) || t.length > 5 && w.length - t.length < 4 && (DL1(w.slice(0, t.length), t) || DL1(w.slice(0, t.length + 1), t)))) { var q = Math.min(2, K[t].length / 2000); if (!en || q > en.p) en = { p: q, w: t }; }
      return en && [w, en.w]; }); })); }).then(function (D) { var y = W.slice(), n = 0; D.forEach(function (d) { if (d) { n++; y = y.map(function (w) { return w === d[0] ? d[1] : w; }); } }); return n ? y.join(' ') : soru; }).catch(function () { return soru; });
  };
  // bir soruya hazır konudan mı, sitedeki sayfadan mı yanıt verileceğine karar verilen tek yer
  Arsiv.prototype.cevapla = function (soru, dil, onceki, motor, oncekiId) {
    var y0 = soru.replace(/^\s*((merhaba(lar)?|selam|iyi (günler|akşamlar)|günaydın|hocam|pardon|hi|hello|hey)[\s,.!]+)+(?=\S{2})/i, ''), s = this; if (y0.split(/\s+/).length > 0 && y0.length > 2) soru = y0;
    var r = Arsiv.duzelt(motor.sor(soru, oncekiId), soru, dil), S = soru;
    var cy = coz(soru, dil); if (dil !== 'en' && !cy.dis && / (nerede|nerde|neresi|nerededir|hangi (kampus|yerleske)\w*) /.test(cy.h) && !/adres|telefon|mail|posta|dekan|hoca|sekreter|personel|sinav|oda|lab|form|staj|hastane|merkez|mudur|baskan/.test(cy.h) && (/ (fakulte|bolum|muhendisli|hekimli|ogretmenli)\w*| hukuk (nerede|hangi)/.test(cy.h) || cy.birim && FAKBOL.test(cy.birim.ev)) && motor.ara('kampus')) return Promise.resolve({ r: { tur: 'madde', m: motor.ara('kampus') }, x: null, kul: false, soru: soru });
    if (/sohbet|acil/.test(r.tur)) return Promise.resolve({ r: r, x: null, kul: false, soru: soru });
    var c0 = coz(soru, dil), kisiMi = !c0.dis && !c0.rol && (!c0.hoca || / hoca\w* /.test(c0.h) && !c0.birim && kelimeler(soru).length < 5) && !c0.uye && (kelimeler(soru).length < 5 || / kim(dir)? /.test(c0.h) || / (hangi|ne) (bolum|birim)/.test(c0.h) || c0.tur.some(function (t) { return /tel|posta/.test(t[0]); }));
    if (kisiMi) return this.hazir().then(function () { return s.al('kisiler'); }).then(function (R) { return rehberBul(R, c0); }).catch(function () { return null; }).then(function (k) { return k && (k.net || !r.m || r.m.id === 'eposta' || r.m.id === 'iletisim') ? { r: r, x: kisiYanit(k.k), kul: true, soru: soru } : s.cevapla1(soru, dil, onceki, motor, oncekiId, r); });
    return this.cevapla1(soru, dil, onceki, motor, oncekiId, r);
  };
  Arsiv.prototype.cevapla1 = function (soru, dil, onceki, motor, oncekiId, r) {
    var s = this, S = soru;
    if (/sohbet|acil/.test(r.tur) || r.tur === 'madde' && r.p >= 1 || r.donem && !/program|mazeret|sonuç|sonuc|yerleştirme|başvuru|ilan/i.test(soru)) return Promise.resolve({ r: r, x: null, kul: false, soru: soru });
    return this.yazim(soru, motor).then(function (y) {
      if (y !== soru) { var r2 = Arsiv.duzelt(motor.sor(y, oncekiId), y, dil); if (!/sohbet|acil/.test(r2.tur)) { r = r2; S = y; } if (r.tur === 'madde' && r.p >= 1) return { r: r, x: null, kul: false, soru: S }; }
      var es = Arsiv.esik(r, S, dil), c = coz(S, dil), n = c.q.filter(function (o) { return !o.az && !o.ek; }).length, uz = es == null && r.tur === 'madde' && n >= 3 && !c.dis, bir = es == null && c.birim && c.birim.soz && c.birim.ev !== 'www' && !r.dis && !(r.m && r.m.t);
      if (es == null && !uz && !bir) return { r: r, x: null, kul: false, soru: S };
      return s.ara(S, dil, onceki).then(function (x) {
        var kul = !!(x && x.tam) && (es != null && x.guven >= es || x.kesin && (!x.kisi || es != null || /@/.test(x.satir.join(' ')) && !r.m) || uz && x.basOran >= .9 && x.gun < 200);
        if (kul && / (kuruldu|kurulmus)/.test(c.h) && !/\b(19|20)\d\d\b/.test(x.satir.join(' '))) { kul = false; x.tam = false; x.guven = Math.min(x.guven, .4); }
        if (!kul && r.eksik && r.tur === 'madde') r.zayif = true; return { r: r, x: x, kul: kul, soru: S };
      });
    });
  };
  Arsiv.coz = coz; Arsiv.sozluk = function (x) { if (x) CEVIR = x; return CEVIR; };
  return Arsiv;
}));
