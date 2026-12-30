/* Yanıt motoru. Tarayıcıda çalışır; hiçbir sunucuya soru göndermez. */
(function (kok, yap) { var M = yap(''); M.En = yap('en'); M.dilBul = M.En.dilBul; if (typeof module === 'object' && module.exports) module.exports = M; else kok.AsistanMotor = M; })(typeof self !== 'undefined' ? self : this, function (DIL) {
  var EN = DIL === 'en';
  var KATLA = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  function katla(s) { return (EN ? String(s).replace(/İ/g, 'i').toLowerCase() : String(s).toLocaleLowerCase('tr')).replace(/[çğıöşüâîû]/g, function (c) { return KATLA[c]; }).replace(/i̇/g, 'i'); }
  var DUR = {};
  'bir bu su o ve ile de da ki mi mu misin musun icin gibi ben sen biz siz bana beni benim bizim sizin var yok ne nasil nedir neler nelerdir nerede nereden nereye hangi kim kac acaba lutfen peki ya ama cok daha en her sey olarak olan olur oluyor yapabilirim yapmaliyim yapilir yapilirim yaparim yapiyorum istiyorum istiyoruz lazim gerek gerekiyor alabilir alabilirim bilgi hakkinda soyler soyle ogrenmek universite universitesi universitenin okul okulu okulun idu izmir demokrasi hocam zaman nezaman tane bugun baslar basliyor basliyo baslayacak alirim almak alinir almam nereye yapicam napicam yapcam soyleyin soyleyebilir gorebilirim bulurum bulabilirim giderim ulasirim ulasabilirim sonuclari sonuclar sonucu olacak yani sadece hala artik simdi tam bilen selam merhaba'.split(' ').forEach(function (k) { DUR[k] = 1; });
  if (EN) { DUR = {}; 'a an the i im ive id me my mine you your we our they their it its is are am was were be been being do does did can could may might should would will shall must have has had to of for in on at by from with about into as and or but if so than then that this these those there here what when where which who whom whose how why please tell show give want need like know get got find let some any much many more most also just very really hello hi hey thanks thank university uni idu izmir demokrasi s t re ll d m not no yes'.split(' ').forEach(function (k) { DUR[k] = 1; }); }
  // "ne zaman", "nerede" gibi soru tipleri ayrıca tutulur
  var ES = { finaller: 'final', finali: 'final', vize: 'vize', vizeler: 'vize', but: 'butunleme', butler: 'butunleme', kaydi: 'kayit', kaydim: 'kayit', kaydimi: 'kayit', kaydini: 'kayit', kaydet: 'kayit', wifi: 'internet', wi: 'internet', mail: 'eposta', maili: 'eposta', mailim: 'eposta', email: 'eposta', emaili: 'eposta', posta: 'eposta', harc: 'ucret', harci: 'ucret', harclar: 'ucret', tel: 'telefon', numarasi: 'numara', numaram: 'numara', numarami: 'numara', kutuphanesi: 'kutuphane', kampusu: 'kampus', yerleske: 'kampus', yerleskesi: 'kampus', kulup: 'topluluk', kulupler: 'topluluk', kulubu: 'topluluk', kulubune: 'topluluk', parola: 'sifre', yemekhane: 'yemek', menu: 'yemek', donem: 'donem', secimi: 'kayit', somestr: 'tatil', somestir: 'tatil', yarkiyil: 'tatil', kitabi: 'kitap', kitabim: 'kitap', resmimi: 'fotograf', resim: 'fotograf', kayboldu: 'kayip', kaybettim: 'kayip', kaybetmek: 'kayip', yitirdim: 'kayip', kirildi: 'kirik', okulum: 'kampus', fakultesi: 'fakulte', fakultem: 'fakulte', fakulteler: 'fakulte', bolumum: 'bolum', bolumu: 'bolum', bolumler: 'bolum', transkripti: 'transkript', transkriptimi: 'transkript', devamsizligim: 'devamsizlik', devamsizlik: 'devam', devamsizligi: 'devam', otobusle: 'otobus', gidecegim: 'gelirim', giderim: 'gelirim', gidilir: 'gelirim', gelinir: 'gelirim', ulasim: 'ulasim', sigortam: 'sigorta', rektorumuz: 'rektor' };
  var EK = ['lerimizin', 'larimizin', 'lerinden', 'larindan', 'lerimiz', 'larimiz', 'lerinin', 'larinin', 'lerine', 'larina', 'lerini', 'larini', 'lerin', 'larin', 'leri', 'lari', 'imizi', 'umuzu', 'inden', 'indan', 'undan', 'sinin', 'sina', 'sine', 'sini', 'sinda', 'sinde', 'ndan', 'nden', 'ler', 'lar', 'imin', 'umun', 'imi', 'umu', 'ima', 'ime', 'uma', 'inin', 'unun', 'inda', 'inde', 'unda', 'ini', 'unu', 'ina', 'ine', 'una', 'dan', 'den', 'tan', 'ten', 'nin', 'nun', 'dir', 'tir', 'lik', 'im', 'um', 'in', 'un', 'si', 'su', 'yi', 'yu', 'ya', 'ye', 'da', 'de', 'ta', 'te', 'i', 'u', 'a', 'e'];
  var ESEN = { finals: 'final', midterms: 'midterm', exams: 'exam', examination: 'exam', faculties: 'faculty', programmes: 'program', programme: 'program', programs: 'program', libraries: 'library', fees: 'fee', enrollment: 'enrol', enrolment: 'enrol', enroll: 'enrol', registering: 'register', registration: 'register', registered: 'register', dorms: 'dormitory', dorm: 'dormitory', dormitories: 'dormitory', housing: 'accommodation', scholarships: 'scholarship', exchange: 'erasmus', autumn: 'fall', term: 'semester', canteen: 'cafeteria', masters: 'master', doctoral: 'phd', doctorate: 'phd', classes: 'class', courses: 'course', regulations: 'regulation', rules: 'rule', applying: 'apply', application: 'apply', applications: 'apply', buses: 'bus', studies: 'study', studying: 'study', photo: 'picture' };
  function govdeEn(k) {
    if (ESEN[k]) return ESEN[k]; var e = k.length > 5 && /ies$/.test(k) ? k.slice(0, -3) + 'y' : k.length > 6 && /ing$/.test(k) ? k.slice(0, -3) : k.length > 5 && /(sses|shes|ches|xes)$/.test(k) ? k.slice(0, -2) : k.length > 5 && /ed$/.test(k) ? k.slice(0, -2) : k.length > 3 && /[^s]s$/.test(k) ? k.slice(0, -1) : k;
    return ESEN[e] || e;
  }
  function govde(k) {
    if (EN) return govdeEn(k);
    if (ES[k]) return ES[k];
    for (var tur = 0; tur < 2; tur++) for (var i = 0; i < EK.length; i++) {
      var e = EK[i]; if (k.length - e.length >= 4 && k.slice(-e.length) === e) { k = k.slice(0, -e.length); break; }
    }
    return ES[k] || k;
  }
  function parcala(s) { return katla(EN ? String(s).replace(/e-mail/gi, 'email') : s).replace(/e-?\s?posta/g, 'eposta').replace(/wi-?\s?fi/g, 'wifi').replace(/e-devlet/g, 'edevlet').replace(/['’`]\S*/g, ' ').split(/[^a-z0-9]+/).filter(Boolean); }
  function terimler(s) { return parcala(s).filter(function (k) { return !DUR[k] && (k.length > 1); }).map(govde); }
  function uzaklik(a, b) { // tek adım sınırlı Damerau-Levenshtein
    var n = a.length, m = b.length; if (Math.abs(n - m) > 2) return 9;
    var d = []; for (var i = 0; i <= n; i++) { d[i] = [i]; for (var j = 1; j <= m; j++) d[i][j] = i ? 0 : j; }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[n][m];
  }
  function esle(a, b) {
    if (a === b) return 1;
    var k = Math.min(a.length, b.length);
    if (k >= 4 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return Math.abs(a.length - b.length) <= 3 ? .9 : .7;
    if (/\d/.test(a + b)) return 0;
    if (k >= 6 && a[0] === b[0] && !(a === 'kayit' && b === 'kayip') && !(a === 'kayip' && b === 'kayit')) { var u = uzaklik(a, b); if (u === 1) return .8; if (u === 2 && k >= 7) return .65; }
    return 0;
  }

  var HAFIF = /^(yapma|yapil|baglan|kapan|acik|acil|goster|gor|yatir|cekil|cikar|doldur|calis|gir|gitm|gidiy|gelm|yaz$|yazd|bul|basvur|ilgili|konu|bolum$|sure|son$|gun$|yil$|kur$|kurul|yenile|kredi|odeme|odem|mumkun|yardim|annem|babam|arkadas|yasim|ogrenci$)/;

  if (EN) HAFIF = /^(open|use|go|take|make|help|start|begin|student|year|number|work|long|change|new|online|info|date|time|day|class|course|international|another|date|list|name|office|free)/;

  var GENEL = EN ? /^(regulation|directive|rule|law|education|exam|and|link|pdf|document|text)/ : /^(yonetmel|yonerge|kanun|esas|egitim|ogretim|sinav|sayili|ogrenci$|ders$|diger|uygulama|link|belge$|metin|metn|madde)/;
  function Motor(bilgi) {
    this.bilgi = bilgi; var self = this; this.df = {}; this.N = 0;
    this.kayit = bilgi.maddeler.map(function (m) {
      var v = [m.b].concat(m.s || []).map(terimler), torba = {};
      v.concat((m.k || []).map(terimler)).forEach(function (t) { t.forEach(function (x) { torba[x] = 1; }); });
      Object.keys(torba).forEach(function (x) { self.df[x] = (self.df[x] || 0) + 1; }); self.N++;
      var anahtar = {}; (m.k || []).forEach(function (k) { var t = terimler(k); if (t.length === 1) anahtar[t[0]] = 1; });
      return { m: m, capa: m.c || [], anahtar: anahtar, v: v, torba: Object.keys(torba), ham: [m.b].concat(m.s || []).map(function (s) { return parcala(s).join(' '); }) };
    });
    this.mevzuat = (bilgi.mevzuat || []).map(function (x) { return { d: x, t: terimler(x[0]).filter(function (t) { return !GENEL.test(t); }) }; });
    this.birim = (bilgi.birimler || []).map(function (b) { return { b: b, t: terimler(b[3]), ad: terimler(b[0]) }; });
  }
  // "yaz okulu yönergesi" gibi adıyla sorulan belgeler
  Motor.prototype.belgeBul = function (soru, h) {
    if (!(EN ? /\b(regulations?|directives?|legislation|law)\b/ : /yonerge|yonetmeli|mevzuat|kanun|uygulama esas/).test(h)) return null;
    var q = terimler(soru).filter(function (t) { return !GENEL.test(t) && !/^mevzuat|^legislation/.test(t); }); if (!q.length) return null;
    var c = this.mevzuat.map(function (r) { var n = 0; q.forEach(function (t) { n += Math.max.apply(0, r.t.map(function (x) { return esle(t, x); }).concat(0)); }); return { d: r.d, p: n / q.length + n / (r.t.length || 1) / 10 }; }).filter(function (x) { return x.p > .6; }).sort(function (a, b) { return b.p - a.p; });
    return c.length ? c.filter(function (x) { return c[0].p - x.p < .25; }).slice(0, 4).map(function (x) { return x.d; }) : null;
  };
  Motor.prototype.idf = function (t) { return Math.log(1 + (this.N + 1) / ((this.df[t] || .35) + .5)); };
  Motor.prototype.puanla = function (soru) {
    var self = this, q = terimler(soru), ham = parcala(soru).join(' ');
    if (!q.length) return this.kayit.filter(function (r) { return r.ham.indexOf(ham) >= 0; }).map(function (r) { return { id: r.m.id, p: 1, m: r.m }; });
    var w = q.map(function (t) { return self.idf(t) * (HAFIF.test(t) ? .35 : 1); }), top = w.reduce(function (a, b) { return a + b; }, 0);
    return this.kayit.map(function (r) {
      if (r.ham.indexOf(ham) >= 0) return { id: r.m.id, p: 1.2, m: r.m };
      var kap = 0; q.forEach(function (t, i) { var en = 0; r.torba.forEach(function (x) { en = Math.max(en, esle(t, x)); }); kap += en * w[i]; }); kap /= top;
      if (!kap) return { id: r.m.id, p: 0, m: r.m };
      var enV = 0; r.v.forEach(function (v) {
        if (!v.length) return; var a = 0, b = 0, bt = 0;
        q.forEach(function (t, i) { var e = 0; v.forEach(function (x) { e = Math.max(e, esle(t, x)); }); a += e * w[i]; });
        v.forEach(function (x) { var e = 0, xi = self.idf(x); q.forEach(function (t) { e = Math.max(e, esle(t, x)); }); b += e * xi; bt += xi; });
        var P = a / top, R = b / bt; if (P + R) enV = Math.max(enV, 2 * P * R / (P + R));
      });
      var anh = kap > .5 && q.some(function (t) { return Object.keys(r.anahtar).some(function (x) { return esle(t, x) >= .8; }); }) ? .12 : 0;
      return { id: r.m.id, p: .5 * kap + .5 * enV + anh, m: r.m };
    }).filter(function (x) { return x.p > .12; }).sort(function (a, b) { return b.p - a.p; });
  };
  Motor.prototype.capaBul = function (soru, p) {
    var q = parcala(soru).filter(function (t) { return !DUR[t]; }).map(function (t) { return [t, ES[t] || govde(t)]; }), en = [];
    this.kayit.forEach(function (r) {
      var n = 0; r.capa.forEach(function (c, i) { var h = c[0] === '~' ? .5 : 1; c = c.replace('~', ''); if (c.indexOf(' ') > 0 ? parcala(soru).join(' ').indexOf(c) >= 0 : q.some(function (t) { return t[0].indexOf(c) === 0 || t[1] === c; })) n += h; });
      if (n) { var x = p.filter(function (y) { return y.m === r.m; })[0]; en.push({ m: r.m, n: n + (x ? x.p : 0) / 2 }); }
    });
    en.sort(function (a, b) { return b.n - a.n; });
    if (!en.length || en[0].n < .6 || (en[1] && en[0].n - en[1].n < .04)) return null;
    var pp = p.filter(function (y) { return y.m === en[0].m; })[0];
    return { m: en[0].m, zayif: !pp || pp.p < .45 };
  };
  Motor.prototype.birimBul = function (soru) {
    var q = terimler(soru).filter(function (t) { return t !== 'bolum' && t !== 'department'; }), ham = parcala(soru); if (!q.length) return null;
    var ipucu = EN ? /facult|school|department|phone|contact|where|website|address|email|campus/.test(ham.join(' ')) : /fakulte|yuksekokul|enstitu|baskanlig|koordinator|musavir|merkez|telefon|iletisim|nerede|hangi kampus|hangi yerleske|site|adres|bolum|eposta/.test(ham.join(' '));
    var en = null; this.birim.forEach(function (r) {
      var n = 0, kalan = 0; q.forEach(function (t) {
        var h = Math.max.apply(0, r.t.concat(r.ad).map(function (x) { return x === 'faculty' || x === 'school' || x === 'fakulte' || x === 'baskanlig' || x === 'daire' ? 0 : esle(t, x); }).concat(0));
        if (h >= .7) n += h; else if (!/^(faculty|school|phone|contact|address|website|email|located|fakulte|telefon|iletis|adres|kampus|site|web|sayfa|yuksekok|baskan|daire|eposta|numara|enstitu|merkez|koordinator|gelirim)/.test(t)) kalan++;
      });
      if (n && !kalan && (ipucu || q.length === n || n >= 2) && (!en || n > en.n)) en = { n: n, b: r.b };
    });
    return en && en.b;
  };
  // konularda geçen bütün sözler; yazım düzeltmede "bilinen söz" sayılır
  Motor.prototype.sozler = function () { if (this._soz) return this._soz; var v = this._soz = {}; this.kayit.forEach(function (r) { r.ham.concat(r.m.k || []).forEach(function (h) { parcala(h).forEach(function (w) { v[w] = 1; }); }); }); this.birim.forEach(function (b) { parcala(b.b[0] + ' ' + b.b[3]).forEach(function (w) { v[w] = 1; }); }); Object.keys(DUR).forEach(function (w) { v[w] = 1; }); return v; };
  Motor.prototype.ara = function (id) { for (var i = 0; i < this.kayit.length; i++) if (this.kayit[i].m.id === id) return this.kayit[i].m; };
  Motor.prototype.oner = function (parca, n) {
    if (katla(parca).trim().length < 2) return [];
    var son = katla(parca).trim(), g = {}, cik = [];
    this.kayit.forEach(function (r) { if (!r.m.gizli && katla(r.m.b).indexOf(son) >= 0) { g[r.m.id] = 1; cik.push(r.m); } });
    var kel = parcala(parca), sk = kel[kel.length - 1] || '';
    if (sk.length >= 3) this.kayit.forEach(function (r) { if (!r.m.gizli && !g[r.m.id] && r.ham.some(function (h) { return h.split(' ').some(function (x) { return x.indexOf(sk) === 0; }) && kel.every(function (k) { return h.indexOf(k.slice(0, 4)) >= 0; }); })) { g[r.m.id] = 1; cik.push(r.m); } });
    if (cik.length < (n || 3)) this.puanla(parca).slice(0, 3).forEach(function (x) { if (x.p > .4 && !g[x.id] && !x.m.gizli) { g[x.id] = 1; cik.push(x.m); } });
    return cik.slice(0, n || 3);
  };
  // 4. alan "sabit": yapay zekâ açıkken de yanıt buradan verilir
  var SOHBET = [
    [/^(selamun aleykum|selamunaleykum|selamin aleykum|sa|s a|esselamu aleykum)( AD)?$/, 'Aleyküm selam, hoş geldiniz! Size nasıl yardımcı olabilirim?', null, 1],
    [/(hangi|ne) takim(i|li|lisin|lisiniz|dansin)?$|(hangi|ne) takimi (tut|sev|destekl)|takim tut|tuttugun takim|(goztepe|karsiyaka|altay|altinordu|milli takim|fenerbahce|galatasaray|besiktas|trabzonspor|fener|cimbom)li? ?(mi|mu)(sin|sun|yiz)?$|en buyuk takim/, '**Türkiye A Milli Takımı**! Hepimizin takımı. Bütün kulüplere ve taraftarlarına da saygım sonsuz.', null, 1],
    [/^(allah razi olsun|allah razi olsun senden|allah sizden razi olsun)/, 'Allah sizden de razı olsun.', null, 1],
    [/^hayirli (cumalar|kandiller|ramazanlar|bayramlar)|^(iyi|mutlu) bayramlar|^bayram(iniz|in) (kutlu|mubarek)/, 'Teşekkür ederim, sizin için de hayırlı ve güzel olsun.', null, 1],
    [/^(kolay gelsin|iyi calismalar|hayirli isler)$/, 'Teşekkür ederim, size de kolay gelsin.', null, 1],
    [/(hangi din|dinin ne|dinin var mi|musluman misin|allah var mi|tanri var mi|allaha inan|hangi mezhep|mezhebin)/, 'Ben bir yazılımım, bir inancım yok; bütün inançlara ve inananlara saygı duyarım. İnanç konularında görüş bildirmem. Dinî bir sorunuz varsa Diyanet İşleri Başkanlığına veya güvendiğiniz bir din görevlisine danışabilirsiniz.', null, 1],
    [/(hangi parti|kime oy|oy ver|hangi siyasi|siyasi gorus|sagci misin|solcu musun)/, 'Siyasi konularda taraf tutmam ve görüş bildirmem. Üniversiteyle ilgili sorularınızda yardımcı olmaktan mutluluk duyarım.', null, 1],
    [/^(merhaba|selam|slm|mrb|hey|iyi gunler|gunaydin|iyi aksamlar|iyi geceler|merhabalar)( AD)?$/, 'Merhaba! Ders kaydı, sınav tarihleri, kampüsler veya öğrenci işleriyle ilgili sorunuzu yazabilirsiniz.'],
    [/^(cok )?(tesekkur\w*|sagol\w*|sag ol\w*|eyvallah|tsk|tskler)( ederim| ederiz)?( AD)?$/, 'Rica ederim. Başka bir sorunuz olursa buradayım.'],
    [/^(gorusuruz|hosca kal\w*|bay bay|bye|kendine iyi bak)$/, 'Görüşmek üzere, kolay gelsin.'],
    [/^(nasilsin|naber|ne haber|nasil gidiyor)$/, 'İyiyim, sağ olun. Size nasıl yardımcı olayım?'],
    [/(adin(iz)? ne|ismin(iz)? ne|sen kimsin|siz kimsiniz|kimsin|AD ne demek|neden AD|AD (nedir|kim|kimdir)|AD ne anlama|adinin anlami|adin nereden)/, 'Ben {AD}, İzmir Demokrasi Üniversitesinin dijital öğrenci asistanıyım. {ANLAM} Yalnızca idu.edu.tr konusunda uzmanım ve bir LLM (büyük dil modeli) değilim.'],
    [/(insan misin|robot musun|bot musun|yapay zeka mi(sin|siniz)|gercek misin|chat ?gpt|\bgpt\b|gemini|\bllm\b|dil model\w* mi|hangi model|modelin ne|halusinasyon|uyduruyor musun|uydurur musun|yanilir misin|guvenilir misin|(sana|cevaplarina|yanitlarina) guven\w*)/, 'Ben yalnızca **idu.edu.tr** konusunda uzmanım ve bir LLM (büyük dil modeli) değilim.\nLLM’ler halüsinasyon üretebilir, yani olmayan bir bilgiyi doğruymuş gibi yazabilir. Ben yanıt uydurmam: üniversitemizin sayfalarında yazanı bulur, kaynağını gösteririm.\nYine de yanlış sayfayı seçebilirim veya sayfadaki bilgi eskimiş olabilir. Önemli konularda kaynak sayfaya bakın.', null, 1],
    [/((yapan|gelistiren|tasarlayan|kodlayan|ureten)(in|iniz)? kim|kimin (eseri|projesi|urunu|yapimi)|(seni|sizi) (yapan|gelistiren|yaratan|tasarlayan|hangi hoca)|kimin projesi\w*|(kim|kimler) (yapmis|yapti)( bu botu| bunu)?$|(seni|sizi|AD|bu botu|bu asistani|bunu) kim(ler)? (yapti|yapmis|yazdi|gelistirdi|gelistirmis|uretti|kodladi|tasarladi|programladi|olusturdu|yaratti|hazirladi|kurdu)|kim(ler)? (tarafindan )?(seni |sizi |AD )?(yapildin|gelistirildin|yapti|yapmis|yazdi|gelistirdi|gelistirmis|uretti|kodladi|tasarladi|programladi|olusturdu|yaratti|hazirladi|kurdu)( seni| sizi| AD)?$|(gelistiricin|yapimcin|yaraticin|sahibin|mucidin|programcin|yazarin)(iz)?( kim)?|who (made|created|built|developed) you)/, 'Rektörümüz Prof. Dr. Selim Karahasanoğlu’nun vizyonu ve Bilgi İşlem Daire Başkanlığının (BİDB) teknik desteğiyle beni **Prof. Dr. Selçuk Topal** geliştirdi.\nİzmir Demokrasi Üniversitesi, Matematik Bölümü.', [['Prof. Dr. Selçuk Topal', 'https://www.linkedin.com/in/selcuktopal80']], 1],
    [/(siir (yaz|oku)|sarki (soyle|yaz)|fikra anlat|masal anlat|hikaye yaz|tarif ver|odevimi? (yap|yaz)|(tezimi?|makalemi?|projemi?) yaz|kod yaz|film oner|dizi oner)/, 'Bunu yapamam. Ben yalnızca üniversiteyle ilgili soruları resmî kaynaklardan yanıtlıyorum: ders kaydı, sınav tarihleri, birimler, burslar gibi.', null, 1],
    [/^(dekan|bolum baskani|dekanimiz|bolum baskanimiz|dekan yardimcisi|bolum baskan yardimcisi|fakulte sekreteri)( kim(dir)?)?$/, 'Hangi birimi soruyorsunuz? Adıyla birlikte yazarsanız söyleyeyim. Örneğin “Tıp Fakültesi dekanı kim” ya da “Matematik bölüm başkanı kim”.', null, 1],
    [/^(ders|haftalik ders|sinav|vize|final|ara sinav) program(i|lari)( (nerede|ne|nasil))?$/, 'Hangi bölümün programını soruyorsunuz? Bölümün adıyla birlikte yazarsanız sayfasını bulurum. Örneğin “Psikoloji ders programı” ya da “Mimarlık sınav programı”.', null, 1],
    [/^(danismanim|danisman hocam|benim danismanim|danismanimi|danisman hocami)( kim(dir)?| (nasil|nereden) (ogrenirim|ogrenebilirim|bulurum))?$/, 'Danışmanınızın kim olduğunu ben göremiyorum. Bölüm sekreterliğiniz söyleyebilir. Bölümünüzün adını yazarsanız iletişim bilgisini bulayım.', null, 1],
    [/^staj( (yapmak istiyorum|basvurusu|nasil yapilir|bilgileri|yonergesi|yonetmeligi|kurallari|sartlari|formu|formlari|belgeleri|evraklari|defteri))?( (nedir|ne|nerede|neler|nasil))?$/, 'Staj kuralları bölüme göre değişiyor. Bölümünüzün adıyla birlikte yazın, sayfasını bulayım. Örneğin “İnşaat Mühendisliği staj” ya da “Hemşirelik staj”.', null, 1],
    [/^(kpss|ales|yks|tyt|ayt|dgs|yds|e yds|tus|dus)( (sinavi|sinavlari))?( (ne zaman|basvurusu|basvurulari|sonuclari|tarihi|tarihleri|nedir))*$/, 'Bu sınavı ÖSYM yapıyor. Başvuru, sınav ve sonuç tarihlerini ÖSYM’nin sitesinden öğrenebilirsiniz.', [['ÖSYM', 'https://www.osym.gov.tr']], 1],
    [/(neler? yapabilirsin|ne ise yararsin|nasil yardimci olursun|neler biliyorsun|yardim et$|^yardim$)/, 'Akademik takvim, ders kaydı, kampüsler, kimlik kartı, burs ve yemekhane duyuruları, kütüphane, Erasmus ve birimlerin iletişim bilgilerini sorabilirsiniz.']
  ];
  if (EN) SOHBET = [
    [/^(hello|hi|hey|good (morning|afternoon|evening|day)|greetings|hiya)( there)?( AD)?$/, 'Hello and welcome! Ask me about course registration, exam dates, campuses, international admissions or student services.'],
    [/^(selam|selamun aleykum|selamunaleykum|salam|as salamu alaykum|assalamu alaikum|assalamualaikum)/, 'Wa alaykum as-salam, and welcome! How can I help you?', null, 1],
    [/^(many |ok |okay |great |perfect )?(thanks|thank you|thx|cheers)( so much| very much| a lot| AD)*$/, 'You are welcome. I am here if you have another question.'],
    [/^(bye|goodbye|see you|good night|take care)( later| AD)?$/, 'Goodbye, and good luck with your studies.'],
    [/^(how are you|how is it going|whats up|what s up|how do you do)( doing)?( today)?( AD)?$/, 'I am well, thank you. How can I help you?'],
    [/((who|which professor) (made|created|built|developed|designed|programmed|wrote|coded|trained) (you|AD|this|this bot)|(who is|who s|whos) your (creator|developer|maker|author|owner)|your (creator|developer|maker)$|who (is|are) behind (you|this))/, 'I was developed by **Prof. Dr. Selçuk Topal**, Department of Mathematics, İzmir Demokrasi University, with the vision of our Rector, Prof. Dr. Selim Karahasanoğlu, and the technical support of the IT Department (BİDB).', [['Prof. Dr. Selçuk Topal', 'https://www.linkedin.com/in/selcuktopal80']], 1],
    [/((which|what) (football |soccer )?(team|club) (do|are) you|your (favou?rite )?(football |soccer )?team|do you support (goztepe|karsiyaka|altay|fenerbahce|galatasaray|besiktas|trabzonspor)|are you a (goztepe|fenerbahce|galatasaray|besiktas))/, '**The Türkiye national team**, of course! I have great respect for all the clubs and their fans.', null, 1],
    [/(your religion|are you (a )?(muslim|christian|jewish|atheist)|do you believe in|does god exist|is there a god)/, 'I am software, so I have no faith of my own, and I respect every belief and every believer. For religious questions, please ask a religious authority you trust.', null, 1],
    [/(which party|who (should|do) (i|you) vote|are you (left|right) wing|political (view|opinion)|do you support (the )?(government|opposition))/, 'I do not take sides or share opinions on politics. I am happy to help with questions about the university.', null, 1],
    [/(what is your name|whats your name|who are you|what are you$|your name|what is AD$|introduce yourself|why AD)/, 'I am **{AD}**, the digital student assistant of İzmir Demokrasi University. {ANLAM} I only specialise in idu.edu.tr, and I am not an LLM (large language model).'],
    [/(are you (a |an )?(human|robot|bot|real|ai|person|chat ?gpt|gpt|llm|language model)|is this (a |an )?(bot|human|person|ai|llm)|which model|hallucinat|do you make things up|can i trust (you|your answers)|are you reliable)/, 'I only specialise in **idu.edu.tr**, and I am not an LLM (large language model).\nLLMs can hallucinate, which means they may state something untrue as if it were a fact. I do not make up answers: I find what the pages of the university say and show you the source.\nI can still pick the wrong page, or the page itself may be out of date, so please check the source for anything important.', null, 1],
    [/(what can you do|how can you help|what do you know|^help$|^help me$|what can i ask)/, 'You can ask me about the academic calendar, course registration, exams, campuses, student cards, scholarships, the library, Erasmus, international admissions, regulations and contact details.'],
    [/(do you speak english|can (you|i|we) (speak|talk|chat|write|ask).* (in )?english|english please)/, 'Yes. Ask your question in English and I will answer in English. Many of the source pages are in Turkish.']
  ];
  // Kaba sözler tam sözcük olarak aranır; "sıkıntı", "götürmek", "amca" gibi sözcükler takılmaz
  var KABA = {}; 'amk aq amq amına amına siktir siktirgit siktirin sikeyim sikerim sikiyim sikik sikim orospu orospuçocuğu oç piç piçler yarrak yarak yavşak göt götveren ibne pezevenk kahpe kaltak gavat dalyarak şerefsiz haysiyetsiz'.split(' ').forEach(function (k) { KABA[k] = 1; });
  var HAFIFKABA = /^(sen |siz |cok |tam bir |ne kadar )*(aptal|salak|gerizekali|geri zekali|mal|ahmak|beyinsiz|dangalak|ezik|embesil)(sin|siniz|san)?( bot| AD| herif)*$/;
  if (EN) { KABA = {}; 'fuck fucking fucker fucked shit bullshit bitch bastard asshole cunt dick dickhead whore slut motherfucker'.split(' ').forEach(function (k) { KABA[k] = 1; }); HAFIFKABA = /^(you |are |re |a |an |such |so |very |really )*(stupid|idiot|dumb|moron|useless|garbage|trash|loser)( bot| AD| thing)*$/; }
  var ACIL = /(kill myself|suicid|want to die|end my life|hurt myself|harm myself|self harm|(don|dont|do not|no longer) want to live|intihar|kendimi oldur|olmek istiyorum|yasamak istemiyorum|canima kiy|kendime zarar|hayatima son)/;
  // sonuç: {tur:'madde'|'sohbet'|'birim'|'secenek'|'acil'|'yok', ...}
  Motor.prototype.sor = function (soru, onceki) {
    var soru0 = soru;
    var h = parcala(soru).join(' ').replace(EN ? /^(excuse me|sorry|please) | (please|sir|professor)$/g : /^(hocam|pardon|sey) | (hocam)$/g, '');
    var self = this, ad = katla(this.bilgi.ad || ''), adE = ad && new RegExp('(^| )' + ad + '(y?[iiu]|y?[ae]|n?in|n?un)?(?= |$)', 'g');
    if (adE) { h = h.replace(adE, '$1AD'); soru = h.replace(/^AD | AD$/g, '').replace(/\bAD\b/g, '').trim() || soru; if (h !== 'AD') h = h.replace(/^AD (?!(ne|kim|nedir)\b)/, ''); }
    if (h === 'AD') h = 'merhaba';
    if (!h) return { tur: 'yok' };
    if (ACIL.test(h)) return { tur: 'acil' };
    var ham = (EN ? String(soru0).toLowerCase() : String(soru0).toLocaleLowerCase('tr')).split(/[^a-zçğıöşüâîû]+/), temiz = ham.filter(function (k) { return k && !KABA[k]; });
    if (temiz.length < ham.filter(Boolean).length || HAFIFKABA.test(h)) {
      // sözün içinde gerçek bir soru varsa yine yardım et
      if (temiz.length && !HAFIFKABA.test(h)) { var t = this.sor(temiz.join(' '), onceki); if (t.tur === 'madde' || t.tur === 'birim') { t.nazik = true; t.temiz = temiz.join(' '); return t; } }
      return { tur: 'sohbet', sabit: true, kaba: true, y: EN ? 'Something may have upset you, but let us keep it respectful. Tell me what went wrong and I will try to help.' : 'Canınızı sıkan bir şey olmuş olabilir, yine de birbirimize saygılı bir dille seslenelim. Sorununuzu anlatırsanız çözmenize yardımcı olmak isterim.' };
    }
    for (var i = 0; i < SOHBET.length; i++) if (SOHBET[i][0].test(h)) return { tur: 'sohbet', y: SOHBET[i][1].replace('{AD}', self.bilgi.ad).replace('{ANLAM}', self.bilgi.ad_anlam || ''), l: SOHBET[i][2], sabit: !!SOHBET[i][3] };
    var donem = EN ? (/\bspring/.test(h) ? 'Spring' : /\b(fall|autumn)/.test(h) ? 'Fall' : null) : /\bbahar/.test(h) ? 'Bahar' : /\bguz/.test(h) ? 'Güz' : null;
    if (EN && /\b(exam|final|midterm|test)/.test(h) && /\b(study|studying|prepare|preparing|revise|preparation|practice)\b/.test(h) && !/\bwhen\b/.test(h) && this.ara('calisma')) return { tur: 'madde', m: this.ara('calisma') };
    if (!EN && /(sinav|final|vize|but)\w*/.test(h) && /\b(calis|hazirlan|hazirlik)/.test(h) && !/ne zaman|muafiyet|saat|hazirlik (sinif|atlama)/.test(h) && this.ara('calisma')) return { tur: 'madde', m: this.ara('calisma') };
    if (!EN && /\btip\b/.test(h) && /\b(final|finaller|but|butunleme|butunlemeler|akademik takvim|takvim\w*|dersler|sinav takvim\w*|donem)\b/.test(h) && !/ders program|kurul|yonerge|gecme|mufredat|uzmanlik|dekan|koordinator/.test(h) && this.ara('tiptakvim')) return { tur: 'madde', m: this.ara('tiptakvim'), p: 1 };
    var bb = this.belgeBul(soru, h); if (bb) return { tur: 'belge', d: bb };
    var p = this.puanla(soru), b = this.birimBul(soru);
    if (b && (!p[0] || p[0].p < 1)) return { tur: 'birim', b: b };
    // kısa devam sorusu: "peki bahar için?", "ne zaman?"
    if (onceki) {
      var q = terimler(soru).filter(function (t) { return !/^(bahar|guz|donem|yariyil|spring|fall|semester)/.test(t); });
      if (!q.length) { var o = this.ara(onceki); if (o && (donem || EN && /\b(when|where|how|what about)\b/.test(h) || /^(peki|ya)?\s*(ne zaman|nerede|nasil|kac|nereden)/.test(h))) return { tur: 'madde', m: o, donem: donem }; }
    }
    if (p[0] && p[0].p >= .56) {
      if (p[1] && p[0].p < .62) { var c0 = this.capaBul(soru, p); if (c0 && c0.m === p[0].m) return { tur: 'madde', m: c0.m, donem: donem }; }
      if (p[1] && p[0].p < .8 && p[0].p - p[1].p < .05) return { tur: 'secenek', ms: p.slice(0, 3).filter(function (x) { return p[0].p - x.p < .12 && !x.m.gizli; }).map(function (x) { return x.m; }) };
      return { tur: 'madde', m: p[0].m, donem: donem, p: p[0].p };
    }
    // tek güçlü ipucu ("harç", "eduroam") cümlenin geri kalanı tanınmasa da konuyu belirler
    var c = this.capaBul(soru, p);
    if (c) return { tur: 'madde', m: c.m, donem: donem, zayif: c.zayif };
    var yakin = p.filter(function (x) { return x.p >= .44 && !x.m.gizli; }).slice(0, 3).map(function (x) { return x.m; });
    return yakin.length ? { tur: 'secenek', ms: yakin, zayif: true } : { tur: 'yok' };
  };
  Motor.prototype.tarihler = function (ids, bugun, donem) {
    var t = this.bilgi.takvim, g = gun(bugun);
    var r = t.filter(function (x) { return ids[0] === '*' || ids.indexOf(x.id) >= 0; }).map(function (x) {
      var b = gun(x.b), s = gun(x.s || x.b);
      return { x: x, b: b, s: s, durum: g > s ? 'gecti' : g >= b ? 'simdi' : 'yakinda', kalan: b - g };
    }).sort(function (a, b) { return a.b - b.b; });
    if (donem && r.some(function (y) { return y.x.d === donem; })) r = r.filter(function (y) { return y.x.d === donem; });
    if (ids[0] === '*') r = r.filter(function (y) { return y.durum !== 'gecti'; }).slice(0, 6);
    return r;
  };
  function gun(s) { if (s instanceof Date) return Math.floor(Date.UTC(s.getFullYear(), s.getMonth(), s.getDate()) / 864e5); var a = s.split('-'); return Math.floor(Date.UTC(+a[0], a[1] - 1, +a[2]) / 864e5); }
  var ENS = {}, TRS = {}; 'the what when where how is are do does can could i my you your who which there for to of and please hello hi hey thanks thank need want have apply am if about with from it this that much many time should will would tell me a an'.split(' ').forEach(function (k) { ENS[k] = 1; });
  'ne nasil nerede nereden kim mi mu midir misin musun ve icin bir var yok nedir zaman benim ben sen kac hangi olur ile bu su o da de peki merhaba selam lazim istiyorum gerekiyor'.split(' ').forEach(function (k) { TRS[k] = 1; });
  // dönen: 'tr', 'en' ya da belirsizse ''
  Motor.dilBul = function (s) {
    var t = String(s).replace(/İDÜ|İzmir|Karabağlar|Göztepe|Üçkuyular|Şirinyer|Kemalpaşa|Topal|Selçuk/gi, ' '); if (/[çğışöüÇĞİŞÖÜ]/.test(t)) { if (!/\b(the|what|when|where|how|is|are|can)\b/i.test(t)) return 'tr'; }
    var e = 0, r = 0; t.toLowerCase().split(/[^a-zçğıöşü]+/).forEach(function (k) { if (ENS[k]) e++; if (TRS[k]) r++; }); return e > r ? 'en' : r > e ? 'tr' : '';
  };
  Motor.katla = katla; Motor.terimler = terimler;
  return Motor;
});
