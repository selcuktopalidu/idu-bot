/* Bütün siteden yanıt: dizini parça parça indirir, en uygun bölümü bulur, soruyu karşılayan cümleleri seçer.
   Model kullanmaz ve metin üretmez; gösterdiği her cümle sitede geçen cümledir. */
(function (kok, yap) { if (typeof module === 'object' && module.exports) module.exports = yap(); else kok.Arsiv = yap(); }(typeof self !== 'undefined' ? self : this, function () {
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  function katla(s) { return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[çğıöşüâîû]/g, function (h) { return HARF[h]; }); }
  var DUR = {}; 'bir bu su o ve ile de da ki mi mu misin musun icin gibi ben sen biz siz bana beni benim var yok ne nasil nedir neler nelerdir nerede nereden nereye hangi kim kac acaba lutfen peki ya ama cok daha en her olarak olan olur zaman istiyorum lazim gerek hakkinda bilgi universite universitesi izmir demokrasi idu hocam merhaba'.split(' ').forEach(function (k) { DUR[k] = 1; });
  // yalnız soruda anlam taşımayan sözler
  var SORUDA = {}; 'kimdir kimler nereye nerde neresi kacta kacinci midir mudur mum miyim musunuz misiniz oluyor olacak olabilir olmali yapilir yapiliyor yapmali yapabilirim alabilirim edebilirim bulabilirim ogrenebilirim ogrenmek soyler soyle anlat goster ver verir istiyoruz gerekiyor gerekli bizim sizin bunun bununla ilgili dair kadar sonra once simdi artik tane adi adresi ismi universitenin universitemiz okul okulun okulda a an the is are am was were do does did can could will would should i me my you your we our it its this that what when where which who whom how why much many of to for in on at by from with about and or if have has get need want please tell know any some there universitys university'.split(' ').forEach(function (k) { SORUDA[k] = 1; });
  var EK = 'lerimizin larimizin lerinden larindan lerimiz larimiz lerinin larinin lerine larina lerini larini lerin larin leri lari sinin sinda sinde ndan nden ler lar inin unun inda inde unda ini unu ina ine una dan den tan ten nin nun im um in un si su yi yu ya ye da de ta te i u a e'.split(' ');
  function govde(k) { for (var t = 0; t < 2; t++) for (var i = 0; i < EK.length; i++) { var e = EK[i]; if (k.length - e.length >= 4 && k.slice(-e.length) === e) { k = k.slice(0, -e.length); break; } } return k; }
  function kelimeler(s) { return katla(s).replace(/['’][a-z0-9_]+/g, ' ').match(/[a-z0-9]+/g) || []; }
  // aynı şeyi anlatan sözler; soruda soldaki geçince sağdakiler de aranır
  var ES = { telefon: 'iletisim dahili santral', mail: 'eposta posta', eposta: 'mail', iletisim: 'telefon eposta', ucret: 'harc katki', harc: 'ucret katki', hoca: 'prof ogretim akademik', hocalar: 'akademik prof ogretim kadro', kadro: 'personel akademik', vize: 'ara', but: 'butunleme', yemek: 'yemekhane menu', yemekhane: 'yemek', kulup: 'topluluk', topluluk: 'kulup', psikolog: 'psikolojik danismanlik', psikologla: 'psikolojik danismanlik', spor: 'fitness tesis', part: 'kismi', yari: 'kismi', salonda: 'derslik salon', hibesi: 'hibe', doktor: 'saglik', kurucu: 'kurmak', kulubu: 'topluluk', servis: 'ring otobus ulasim', ring: 'servis otobus', yurt: 'barinma', kontenjan: 'sayisi', staj: 'uygulama', mezuniyet: 'mezun diploma', diploma: 'mezuniyet', kampus: 'yerleske', yerleske: 'kampus', bina: 'yerleske blok', sekreter: 'sekreterlik', dilekce: 'form basvuru', form: 'dilekce belge', etkinlik: 'seminer konferans', seminer: 'konferans etkinlik', burs: 'destek', engelli: 'engelsiz', kayit: 'kaydi', proje: 'arastirma', dekan: 'dekanlik', kuruldu: 'kurulus tarihce', kurulus: 'tarihce kuruldu', saat: 'saatleri', sinav: 'sinavlar', muafiyet: 'intibak', cap: 'cift anadal', bologna: 'paketi' };
  var CEVIR = /*SOZLUK*/{};
  function uzaklik1(a, b) { // tek harf hatası
    if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i, i + 2) === (b[i + 1] || '') + (b[i] || '') && a.slice(i + 2) === b.slice(i + 2);
  }
  var AYLAR = 'ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık';
  var TUR = [ // soru türü, sorudaki ipucu, yanıtta aranan biçim
    ['zaman', /\b(ne zaman|kacta|saat kac|hangi gun|hangi tarih|tarih\w*|son gun|son basvuru|kac gibi|when|deadline|what time|dates?)\b/, new RegExp('\\b\\d{1,2}([.]|\\s*[-–]\\s*\\d{1,2})?\\s*(' + AYLAR + ')\\b|\\b\\d{1,2}[./]\\d{1,2}[./]20\\d\\d|\\b\\d{1,2}[.:]\\d{2}\\b|\\b(19|20)\\d\\d yılı|\\b(\\d+|bir|iki|üç|dört|beş|altı|yedi|on|on beş|otuz) (iş )?(gün|hafta|ay|yarıyıl)( |$)|(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık) ay', 'i')],
    ['kisi', /\b(kim|kimdir|kimler|who|hocasi|hocalari|baskani|dekani|muduru|sekreteri|koordinatoru|danismani|sorumlusu)\b/, /\b(Prof|Doç|Dr|Öğr|Arş|Uzm|Yrd)\.\s?|\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]+ [A-ZÇĞİÖŞÜ]{2,}\b/],
    ['posta', /\b(e ?posta\w*|mail\w*|email)\b/, /[\w.+-]+@[\w-]+\.[\w.]+/],
    ['tel', /\b(telefon\w*|numara\w*|dahili|phone|fax|faks)\b/, /(\(?0?\s?232\)?[\s\d]{7,}|\b299 ?\d\d ?\d\d|dahili|\b\d{3} \d{2} \d{2}\b)/i],
    ['para', /\b(ucret\w*|kac (tl|lira|para)|fiyat\w*|ne kadar|harc\w*|fee|cost|price)\b/, /\d[\d.,]*\s?(TL|₺|lira|avro|euro|€|\$|USD)/i],
    ['sayi', /\b(kac|kacinci|en az|en fazla|yuzde|how (many|much|long))\b/, /\d|(^|\s)(iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz)\s/i],
    ['yer', /\b(nerede|nereye|nerde|neresi|adres\w*|hangi (kampus|salon|derslik|amfi|bina|kat)\w*|where|address)\b/, /\b(yerleşke|kampüs|kat\b|blok|cad\.|cadde|bulvar|mah\.|mahalle|sokak|bina|oda|salon|No:|amfi|[A-Z]-\d{3})/i]];

  function Arsiv(adres) { this.kok = adres.replace(/\/?$/, '/'); this.dosya = {}; this.ust = null; }
  Arsiv.katla = katla; Arsiv.govde = govde; Arsiv.kelimeler = kelimeler;
  Arsiv.prototype.al = function (ad) {
    var s = this; if (!this.dosya[ad]) this.dosya[ad] = this.getir(ad === 'dizin' ? 'dizin.json' : this.ust.surum + '/' + ad + '.json', ad === 'dizin').catch(function (h) { delete s.dosya[ad]; throw h; });
    return this.dosya[ad];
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
    var t = TUR.filter(function (x) { return x[1].test(h); }).slice(0, 2);
    return { q: q, tur: t, h: h, en: dil === 'en' };
  }

  Arsiv.prototype.ara = function (soru, dil, onceki) {
    var s = this, c = coz(soru, dil, onceki); if (!c.q.length) return Promise.resolve(null);
    return this.hazir().then(function () {
      var ad = {}; c.q.forEach(function (o) { [o.k].concat(o.es).forEach(function (k) { s.kovalar(k).forEach(function (a) { ad[a] = 1; }); }); });
      return Promise.all(Object.keys(ad).map(function (a) { return s.al('k-' + a).then(function (x) { ad[a] = x; }); })).then(function () { return ad; });
    }).then(function (ad) {
      var puan = {}, top = 0;
      c.q.forEach(function (o, n) {
        o.kabul = {}; var en = 0;
        function kat(k, agirlik, idf0) { // kökün kendisi, uzantıları; hiçbiri yoksa tek harf hatası
          s.kovalar(k).forEach(function (a) {
            var K = ad[a], bul = []; if (K[k]) bul.push([k, 1]);
            if (k.length >= 4) for (var t in K) if (t !== k && (t.indexOf(k) === 0 && t.length - k.length < 6 && !/(^[dt]$|d[iu]|t[iu]|m[iu]s|acak|ecek|m[ae]k|yor)$/.test(t.slice(k.length)) || k.indexOf(t) === 0 && t.length >= 4 && k.length - t.length < 4)) bul.push([t, .75]);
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
      var enIdf = Math.max.apply(null, c.q.map(function (o) { return o.idf; })); c.q.forEach(function (o) { if (!o.az && !o.ek) o.idf = Math.max(o.idf, enIdf * .5); top += o.idf; });
      var l = Object.keys(puan).map(function (i) { var p = puan[i], kp = 0; c.q.forEach(function (o, n) { kp += o.idf * (p.v[n] || 0); }); kp = Math.min(1, kp / top); return { i: +i, kap: kp, p: p.t * (.25 + kp * kp) }; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 26);
      if (!l.length) return null;
      return Promise.all(l.map(function (x) { return s.al('p-' + Math.floor(x.i / s.ust.grup)).then(function (g) { var r = g.p[x.i % s.ust.grup]; x.s = g.s[r[0]]; x.m = r[1]; }); })).then(function () { return sec(l, c); });
    });
  };

  function gecen(satir, q) { var g = kelimeler(satir).map(govde), v = {}; q.forEach(function (o, n) { g.forEach(function (k) { if (o.kabul[k]) v[n] = Math.max(v[n] || 0, o.kabul[k]); }); }); return v; }
  function cumleler(m) {
    var c = []; m.split('\n').forEach(function (s) {
      if (s.length < 170) return c.push(s);
      s.replace(/([^\s.]{3,}|\d{4}|\))([.!?;])\s+(?=[A-ZÇĞİÖŞÜ“"(])/g, function (t, a, b) { return /^(Prof|Doç|Öğr|Gör|Arş|Uzm|Yrd|Mah|Cad|Sok|Tel)$/.test(a) ? t : a + b + '\u0001'; }).split('\u0001').forEach(function (x) { c.push(x.trim()); });
    }); return c.filter(function (x) { return x; });
  }
  function sec(l, c) {
    var bugun = Date.now(), yil = new Date().getFullYear(), eskiSoru = c.h.match(/ (20[01]\d|202\d) /);
    var taban = Math.max.apply(null, c.q.map(function (o) { return o.idf; })) * .5, tk = 0; function yk(o) { return o.az || o.ek ? o.idf : Math.max(o.idf, taban); } c.q.forEach(function (o) { tk += yk(o); });
    l.forEach(function (x) {
      var bs = gecen(x.s[1], c.q), bp = 0, tp = 0; c.q.forEach(function (o, n) { tp += o.idf; bp += o.idf * (bs[n] || 0); }); x.bas = bp / tp; x.p *= 1 + .5 * x.bas;
      if (x.s[2]) { var g = (bugun - Date.parse(x.s[2])) / 864e5; x.gun = g; if (!eskiSoru) x.p *= g < 60 ? 1.15 : g < 330 ? 1 : g < 700 ? .72 : .5; }
      if (x.s[3] === 'sayfa') x.p *= 1.12; else if (/[?&]type=1(&|$)/.test(x.s[0])) x.p *= .65; // haberler bilgi sayfalarından sonra gelir
      // cümle penceresi
      var S = cumleler(x.m), V = S.map(function (t) { return gecen(t, c.q); }), en = null;
      var T = S.map(function (t) { return c.tur.some(function (u) { return u[2].test(t); }); });
      var kisi = c.tur.length && c.tur[0][0] === 'kisi', adOnce = T[0]; // kadro sayfasında önce ad mı, görev mi yazılıyor
      for (var i = 0; i < S.length; i++) {
        var v = {}, u = 0, tt = false, kv = 0;
        for (var j = i; j < S.length && j < i + 5; j++) {
          u += S[j].length; if (u > 620 && j > i) break; for (var n in V[j]) v[n] = Math.max(v[n] || 0, V[j][n]); tt = tt || T[j];
          var k = 0; c.q.forEach(function (o, n) { k += Math.max(v[n] || 0, (bs[n] || 0) * .96) * yk(o); }); kv = k / tk; k = kv + (c.tur.length ? (tt ? .3 : 0) : 0) - (j - i) * .035 - (u > 380 ? .05 : 0) - (kisi && T[i] !== adOnce && S[i].length < 90 ? .12 : 0);
          if (!en || k > en.k + 1e-6) en = { k: k, a: i, b: j, t: tt, kv: kv };
        }
      }
      x.pen = en; x.son = x.p * (.35 + Math.max(0, en.k)); x.S = S; x.T = T;
    });
    l.sort(function (a, b) { return b.son - a.son; });
    var b = l[0], e = b.pen, a = e.a, z = e.b;
    // başlık satırı tek başına kaldıysa altındaki içeriği de al
    while (z + 1 < b.S.length && b.S.slice(a, z + 1).join(' ').length < (e.t ? 24 : 110)) z++;
    var parca = b.S.slice(a, z + 1), etiket = /^(EK |GEÇİCİ )?MADDE \d+[^\n]{0,110}$/i.test(b.S[0]) && a > 0 ? b.S[0] : '';
    var gor = {}, diger = []; gor[b.s[0]] = 1; gor[b.s[1]] = 1;
    l.slice(1).forEach(function (x) { if (diger.length < 3 && !gor[x.s[0]] && !gor[x.s[1]] && x.son > b.son * .35 && x.kap > .55) { gor[x.s[0]] = gor[x.s[1]] = 1; diger.push([x.s[1], x.s[0], x.s[2]]); } });
    var bic = c.tur.length ? c.tur.map(function (t) { return t[2]; }) : [];
    return { guven: b.kap, tam: b.kap >= (c.tur.length ? .6 : .66) && e.kv >= (c.en ? .6 : .66) && (!c.tur.length || e.t), bas: b.s[1], url: b.s[0], tarih: b.s[2], gun: b.gun, etiket: etiket, satir: parca, tur: c.tur.map(function (t) { return t[0]; }), bic: bic, diger: diger, eksik: c.q.filter(function (o) { return !Object.keys(o.kabul).length && !o.ek; }).length };
  }
  // hazır bir yanıt sorudaki bütün konu sözlerini karşılıyor mu
  Arsiv.kapsar = function (soru, dil, yazi) { var v = {}; kelimeler(yazi).forEach(function (w) { v[govde(w)] = 1; }); v = Object.keys(v); return coz(soru, dil).q.every(function (o) { return o.az || [o.k].concat(o.es).some(function (k) { return v.some(function (t) { return t === k || k.length > 3 && t.indexOf(k) === 0 || t.length > 3 && k.indexOf(t) === 0; }); }); }); };
  Arsiv.coz = coz; Arsiv.sozluk = function (x) { if (x) CEVIR = x; return CEVIR; };
  return Arsiv;
}));
