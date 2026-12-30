(function () {
  if (window.__iduAsistan) return; window.__iduAsistan = true;
  var betik = document.currentScript, ayar = betik ? betik.dataset : {}, sayfa = ayar.mod === 'sayfa';
  var bilgi = /*BILGI*/null, motorlar = {}, dil = 'tr', motor, onceki = null, gecmis = [], yzAdres = ayar.yz ? new URL(ayar.yz.replace(/\/?$/, '/'), location.href).href : null, konusma = [], mesgul = null, AN = 'idu-asistan-sohbet';
  var METIN = {
    tr: { ac: 'İzmir Demokrasi Üniversitesi öğrenci asistanı', bas: 'İDÜ öğrenci asistanı', temizle: 'Sohbeti temizle', erisim: 'Erişilebilirlik ayarları', aoku: 'Yanıtları sesli oku', abuyuk: 'Büyük yazı', akarsit: 'Yüksek karşıtlık', adur: 'Hareketleri durdur', aacik: 'Açık renkli görünüm', sesYok: 'Bu cihazda Türkçe ses bulunamadı.', siz: 'Siz: ', bolGit: 'Sitesine git', bolHangi: 'Hangisini arıyorsunuz?', bolNot: 'Ders programı, hocalar ve duyurular bu sitede. İsterseniz sorunuzu burada da yazabilirsiniz, örneğin “{B} iletişim”.', dahaF: 'Devamını göster', dahaN: '{N} madde daha', paylas: 'Botu paylaş', payYanit: 'Yanıtı paylaş', payOldu: 'Bağlantı kopyalandı', payMetin: 'İzmir Demokrasi Üniversitesi hakkında ne merak ediyorsan {AD} yanıtlıyor:', paySoru: '{AD} bu soruyu yanıtladı:', yeniS: ' (yeni sekmede açılır)', kapat: 'Kapat', karsi: 'Hoş geldiniz! Size yardımcı olmak benim görevim.', dBos: 'Başka ne öğrenmek istersiniz?', dDusun: 'Hemen bakıyorum…', dBuldum: 'Buldum!', dYok: 'Bunu bulamadım…', dSec: 'Bunu mu sordunuz?', dBuradayim: 'Buradayım.', dYaz: 'Sizi dinliyorum.', oneri: 'Önerilen sorular', yaz: 'Sorunuzu yazın', soru: 'Sorunuz', sor: 'Sor', not: 'Yazdıklarınız bu cihazdan çıkmaz. Kesin bilgi için kaynak sayfaya bakın.', yznot: '{AD} bir yapay zekâdır, yanılabilir. Önemli bilgiyi kaynağından doğrulayın, kişisel bilgi yazmayın.', gecti: 'Geçti, ', suruyor: 'Şu anda sürüyor', bugun: 'Bugün', yarin: 'Yarın', kaldi: '{N} gün kaldı', kaynak: 'Kaynak: ', kaynaklar: 'Kaynaklar',
      acilB: 'Bunu yazmanız önemli.', acil: 'Ben bir yazılımım ve bu konuda size gereken desteği veremem, ama şu anda bir insanla konuşabilirsiniz.\n**Tehlikedeyseniz veya kendinize zarar vermekten korkuyorsanız 112’yi arayın.** Güvendiğiniz birini de yanınıza çağırın ve yalnız kalmayın.', acilL: '112’yi ara', yerleske: 'Yerleşke', birim: 'Birimin iletişim bilgileri kendi sayfasında. Santralden de bağlanabilirsiniz: 0232 299 00 00.', birimL: 'Birimin sayfası', rehber: 'Telefon rehberi', sss: 'Öğrenci İşleri, Sıkça Sorulan Sorular', uni: 'İzmir Demokrasi Üniversitesi', nazik: 'Saygılı bir dille konuşalım lütfen. Sorunuzun yanıtı:', zayif: 'Sorunuzun tamamını anlamadım, en yakın konu bu:', bittiT: 'Bu takvimdeki tarihler geçti. Yeni takvim için akademik takvim sayfasına bakın.', hangisi: 'Hangisini soruyorsunuz?', bunu: 'Bunu mu soruyorsunuz?', hicbiri: 'Hiçbiri değilse üniversiteye yazın', yok: 'Bunu bilmiyorum, sizi yanlış yönlendirmek de istemem. Ben yalnızca **idu.edu.tr** konusunda uzmanım, bir LLM (büyük dil modeli) değilim.\n**0232 299 00 00** numaralı telefondan üniversitemizle iletişime geçebilir veya sorunuzu e-postayla gönderebilirsiniz.', yokL: 'Bu soruyu e-postayla gönder', konu: 'Bilgi talebi', mailB: 'Merhaba,', mailS: 'Teşekkür ederim.', belge: 'Aradığınız belge:', belgeler: 'En yakın belgeler:', belgeN: 'Bağlayıcı olan, belgenin güncel metnidir.', sik: 'Sık sorulanlar', sirada: 'Akademik takvimde sırada', sesK: 'Hoş geldiniz! Ben {AD}. Size yardımcı olmak benim görevim.', sesA: 'Sesli karşılama', sesKapat: 'Sesi kapat', sesAc: 'Sesi aç', dinle: 'Dinle', durdur: 'Durdur', dusun: 'Düşünüyorum', bak: 'Kaynaklara bakıyorum', incele: 'Sorunuzu inceliyorum', resmi: 'Resmî kaynaklara bakıyorum', yedek: 'Yapay zekâya şu anda ulaşamadım. Hazır yanıtlarımdan bakıyorum:', supheli: 'Şu bilgiyi kaynakta doğrulayamadım: {X}. Kullanmadan önce kaynağa bakın.', genel: 'Bu genel bir yanıttır, üniversitenin kaynaklarına dayanmaz.', diger: 'EN', digerA: 'EN, switch to English', arsAra: 'Bütün sitede ara', arsHata: 'Site bilgilerine şu an ulaşamadım. İnternet bağlantınızı kontrol edip sayfayı yenileyin, sonra yeniden sorun.', etkB: 'Yaklaşan etkinlikler', etkBugun: 'Bugün', etkHafta: 'Bu hafta', etkSonra: 'Daha sonra', etkYok: 'Bu hafta için duyurulmuş bir etkinlik görünmüyor.', etkBasladi: ' (saati geçti)', etkEkle: 'Hatırlat, takvimime ekle', etkNot: 'Zile dokununca etkinlik takviminize eklenir, vakti gelince cihazınız bildirim verir.', etkAbone: 'Bütün etkinlikleri takvimime bağla', etkTum: 'Bütün etkinlikler', etkYarin: 'Yarın', kapatB: 'Kapat', arsBak: 'Bütün siteye bakıyorum', arsYakin: 'Tam yanıtını bulamadım. En yakın sayfalar:', arsKay: 'Sitede yazan, {T}', arsYil: 'Bu bilgi {Y} dönemine ait. Sitede daha yenisini bulamadım; güncel olmayabilir.', arsKaySiz: 'Sitede yazan:', arsEski: 'Bu bilgi eski tarihli, güncel olmayabilir.', arsDiger: 'İlgili diğer sayfalar', arsDil: '', arsListe: 'Tam liste ve iletişim bilgileri kaynak sayfada.' },
    en: { ac: 'İzmir Demokrasi University student assistant', bas: 'İDÜ student assistant', temizle: 'Clear chat', erisim: 'Accessibility settings', aoku: 'Read answers aloud', abuyuk: 'Large text', akarsit: 'High contrast', adur: 'Stop motion', aacik: 'Light colours', sesYok: 'No English voice was found on this device.', siz: 'You: ', bolGit: 'Go to its website', bolHangi: 'Which one are you looking for?', bolNot: 'Timetables, staff and announcements are on this site, mostly in Turkish. You can also ask me about it here.', dahaF: 'Show more', dahaN: '{N} more', paylas: 'Share the bot', payYanit: 'Share answer', payOldu: 'Link copied', payMetin: 'Ask {AD} anything about İzmir Demokrasi University:', paySoru: '{AD} answered this question:', yeniS: ' (opens in a new tab)', kapat: 'Close', karsi: 'Welcome! It is my job to help you.', dBos: 'What else would you like to know?', dDusun: 'Let me check…', dBuldum: 'Found it!', dYok: 'I could not find this…', dSec: 'Is this what you mean?', dBuradayim: 'I am here.', dYaz: 'I am listening.', oneri: 'Suggested questions', yaz: 'Type your question', soru: 'Your question', sor: 'Ask', not: 'What you type stays on this device. Check the source page for the final word.', yznot: '{AD} is an AI and can make mistakes. Check important details at the source, and do not share personal information.', gecti: 'Past, ', suruyor: 'Happening now', bugun: 'Today', yarin: 'Tomorrow', kaldi: 'In {N} days', kaynak: 'Source: ', kaynaklar: 'Sources',
      acilB: 'I am glad you wrote this.', acil: 'I am software and cannot give you the support you need, but you can talk to a person right now.\n**If you are in danger or afraid you might hurt yourself, call 112.** Ask someone you trust to come and be with you, and please do not stay alone.', acilL: 'Call 112', yerleske: 'Campus', birim: 'Contact details are on the unit’s own page, in Turkish. You can also call the switchboard: +90 232 299 00 00.', birimL: 'Open the page', rehber: 'Phone directory', sss: 'Student Affairs, FAQ (Turkish)', uni: 'İzmir Demokrasi University', nazik: 'Let us keep it respectful, please. Here is your answer:', zayif: 'I did not fully understand, but this is the closest topic:', bittiT: 'These dates have passed. See the academic calendar page for the new calendar.', hangisi: 'Which one do you mean?', bunu: 'Is this what you mean?', hicbiri: 'None of these? Write to the university', yok: 'I do not know the answer to this, and I would rather not guess. I only specialise in **idu.edu.tr**, and I am not an LLM (large language model).\nPlease call the university on **+90 232 299 00 00**, or send your question by email.', yokL: 'Send this question by email', konu: 'Information request', mailB: 'Hello,', mailS: 'Thank you.', belge: 'Here is the document:', belgeler: 'The closest documents:', belgeN: 'The document is in Turkish, and its current text is what counts.', sik: 'Common questions', sirada: 'Next in the academic calendar', sesK: 'Welcome! I am {AD}. It is my job to help you.', sesA: 'Spoken greeting', sesKapat: 'Turn sound off', sesAc: 'Turn sound on', dinle: 'Listen', durdur: 'Stop', dusun: 'Thinking', bak: 'Checking the sources', incele: 'Reading your question', resmi: 'Checking official sources', yedek: 'I cannot reach the AI right now. Here is what I have ready:', supheli: 'I could not confirm this in the source: {X}. Please check the source before you rely on it.', genel: 'This is a general answer and is not based on university sources.', diger: 'TR', digerA: 'TR, Türkçeye geç', arsAra: 'Search the whole site', arsHata: 'I could not reach the site data just now. Check your connection, reload the page and ask again.', etkB: 'Upcoming events', etkBugun: 'Today', etkHafta: 'This week', etkSonra: 'Later', etkYok: 'No events are announced for this week.', etkBasladi: ' (start time has passed)', etkEkle: 'Remind me, add to my calendar', etkNot: 'Tap the bell to add an event to your calendar. Your device will remind you.', etkAbone: 'Add all events to my calendar', etkTum: 'All events', etkYarin: 'Tomorrow', kapatB: 'Close', arsBak: 'Searching the whole site', arsYakin: 'I could not find an exact answer. The closest pages:', arsKay: 'From the website, {T}', arsYil: 'This information is for {Y}. I could not find a newer version on the website, so it may be out of date.', arsKaySiz: 'From the website:', arsEski: 'This is an older page and may be out of date.', arsDiger: 'Related pages', arsDil: 'The source is in Turkish.', arsListe: 'See the source page for the full list and contact details.' }
  };
  function T(k) { return METIN[dil][k].replace('{AD}', bilgi.ad); }
  var AYLAR = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  var AY = AYLAR.tr = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  function svg(ic, vb, k) { return '<svg viewBox="' + (vb || '0 0 24 24') + '" fill="none" stroke="currentColor" stroke-width="' + (k || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ic + '</svg>'; }
  var HOP = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>', SESAC = svg(HOP + '<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'), SESKAPA = svg(HOP + '<path d="M17 9.5l5 5M22 9.5l-5 5"/>');
  var PAY = svg('<path d="M8.3 10.7l7.400-4.200M8.3 13.3l7.4 4.2"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="5.2" r="2.7"/><circle cx="18" cy="18.8" r="2.7"/>');
  function kure(b) { return '<span class="kure">' + Maskot.svg(b) + '</span>'; }
  var HALKA = '<svg class="hal" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" stroke-dasharray="3 7"/><circle cx="100" cy="100" r="88" stroke-dasharray="60 34 12 32"/><circle cx="100" cy="100" r="80" stroke-dasharray="90 78"/></svg>';
  function el(ad, sn, ic) { var e = document.createElement(ad); if (sn) e.className = sn; if (ic != null) e.textContent = ic; return e; }
  function kacir(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function guvenli(u) { return /^(https?:|mailto:|tel:)/i.test(u) ? u : '#'; }
  function gizli(m) { return el('span', 'gz', m); } // yalnızca ekran okuyucuya
  function bag(ad, url) { var a = el('a', '', ad); a.href = guvenli(url); if (/^http/i.test(url)) { a.target = '_blank'; a.rel = 'noopener'; a.appendChild(gizli(T('yeniS'))); } return a; }

  var kok = el('div'); kok.id = 'idu-asistan'; var g = kok.attachShadow({ mode: 'open' });
  // yazı tipi gölge kökün dışında tanımlanmalı
  var yt = el('style'); yt.textContent = /*YAZI*/''; document.head.appendChild(yt);
  var st = el('style'); st.textContent = /*CSS*/'' + Maskot.css + Sahne.css; g.appendChild(st);
  var kap = el('div', 'kok'); g.appendChild(kap);
  kap.innerHTML = '<button class="ac" type="button" aria-haspopup="dialog">' + kure() + '<span class="ad"></span></button>' +
    '<section class="pn" role="dialog" aria-label="İzmir Demokrasi Üniversitesi öğrenci asistanı" hidden>' +
    '<header class="ust">' + Sahne.svg + Sahne.kule + HALKA + kure(true) +
    '<div class="cub"><button type="button" data-is="yeni" aria-label="Sohbeti temizle" title="Sohbeti temizle" hidden>' + svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>') + '</button>' +
    '<button type="button" data-is="paylas">' + PAY + '</button>' +
    '<button type="button" data-is="dil" class="dil"></button>' +
    '<button type="button" data-is="ses" aria-pressed="false" aria-label="Sesli karşılama">' + SESAC + '</button>' +
    '<button type="button" data-is="erisim" aria-expanded="false" aria-controls="ayr">' + svg('<circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><path d="M4.500 8.500l7.500 1.500 7.500-1.500M12 10v5M12 15l-3.500 6M12 15l3.500 6"/>'.replace(/500/g, '5')) + '</button>' +
    '<button type="button" data-is="kapat" aria-label="Kapat" title="Kapat">' + svg('<path d="M5 5l14 14M19 5L5 19"/>') + '</button></div>' +
    '<div class="ayr" id="ayr" role="group" hidden><h2></h2>' + ['oku', 'buyuk', 'karsit', 'dur', 'acik'].map(function (x) { return '<button type="button" role="switch" aria-checked="false" data-ay="' + x + '"><span></span></button>'; }).join('') + '<p role="status"></p></div>' +
    '<div class="kim"><h1 class="ad"></h1><p>Hoş geldiniz! Size yardımcı olmak benim görevim. Sorunuzu yazın, resmî kaynaklardan yanıtlayayım.</p></div></header>' +
    '<div class="ak" role="log" aria-live="polite" tabindex="-1"></div>' +
    '<footer class="alt"><ul class="tam" id="tam" role="listbox" aria-label="Önerilen sorular" hidden></ul>' +
    '<form class="yaz"><input type="text" maxlength="240" autocomplete="off" enterkeyhint="send" placeholder="Sorunuzu yazın" aria-label="Sorunuz" role="combobox" aria-expanded="false" aria-controls="tam" aria-autocomplete="list"><button type="submit" aria-label="Sor">' + svg('<path d="M4 12h15M13 6l6 6-6 6"/>', 0, 2.4) + '</button></form>' +
    '<small>Yazdıklarınız bu cihazdan çıkmaz. Kesin bilgi için kaynak sayfaya bakın.</small></footer></section>';
  var $ = function (s) { return g.querySelector(s); }, ac = $('.ac'), pn = $('.pn'), ak = $('.ak'), gir = $('input'), tam = $('.tam');
  var azHareket = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  function metin(y) { // **kalın**, - madde, 1. sıra
    var f = document.createDocumentFragment(), l = null;
    y.split('\n').forEach(function (s) {
      var m = s.match(/^(-|\d+\.) (.*)/), ic = kacir(m ? m[2] : s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(<strong>)?\bKuARK\b(<\/strong>)?/g, function (x, a, b) { return (a && !b ? a : '') + '<a class="ku" href="https://oyun.idu.edu.tr" target="_blank" rel="noopener" aria-label="KuARK' + T('yeniS') + '">KuARK</a>' + (b && !a ? b : ''); }), t = m && (m[1] === '-' ? 'UL' : 'OL');
      if (m) { if (!l || l.tagName !== t) { l = el(t); f.appendChild(l); } var li = el('li'); li.innerHTML = ic; l.appendChild(li); }
      else { l = null; var p = el('p'); p.innerHTML = ic; f.appendChild(p); }
    }); return f;
  }
  function aralik(x) {
    var a = x.b.split('-'), b = (x.s || x.b).split('-'), A = AYLAR[dil][a[1] - 1], B = AYLAR[dil][b[1] - 1];
    if (x.b === (x.s || x.b)) return +a[2] + ' ' + A; return a[1] === b[1] ? +a[2] + '–' + (+b[2]) + ' ' + A : +a[2] + ' ' + A + '–' + (+b[2]) + ' ' + B;
  }
  var UZUN = { tr: 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' '), en: 'January February March April May June July August September October November December'.split(' ') };
  function uzunTarih(x) { function u(t) { var a = t.split('-'); return +a[2] + ' ' + UZUN[dil][a[1] - 1] + ' ' + a[0]; } return !x.s || x.s === x.b ? u(x.b) + ': ' : dil === 'en' ? u(x.b) + ' to ' + u(x.s) + ': ' : u(x.b) + ' ile ' + u(x.s) + ' arası: '; }
  function tarihler(r) {
    var u = el('ul', 'tar'), ilk = true;
    r.forEach(function (y) {
      var li = el('li', y.durum === 'yakinda' ? (ilk ? 'yakin' : '') : y.durum); if (y.durum === 'yakinda') ilk = false;
      var kb = el('b', '', aralik(y.x)); kb.setAttribute('aria-hidden', 'true'); li.appendChild(kb); li.appendChild(gizli(uzunTarih(y.x))); li.appendChild(el('span', '', y.x.ad)); li.appendChild(gizli('. '));
      li.appendChild(el('i', '', y.durum === 'gecti' ? T('gecti') + y.x.b.slice(0, 4) : y.durum === 'simdi' ? (y.x.s ? T('suruyor') : T('bugun')) : y.kalan === 1 ? T('yarin') : T('kaldi').replace('{N}', y.kalan)));
      u.appendChild(li);
    }); return u;
  }
  function kaynak(k) { var p = el('p', 'kay', T('kaynak')); p.appendChild(bag(k[0], k[1])); return p; }
  function baglar(l) { var d = el('div', 'bag'); l.forEach(function (x) { d.appendChild(bag(x[0], x[1])); }); return d; }
  function sorular(ms, sn) { var d = el('div', sn || 'ilg'); ms.forEach(function (m) { var b = el('button', '', m.b); b.type = 'button'; b.onclick = function () { sor(m.b, m.id); }; d.appendChild(b); }); return d; }
  function tarihYaz(s) { var a = s.split('-'); return +a[2] + ' ' + AYLAR[dil][a[1] - 1] + ' ' + a[0]; }

  // yaklaşan etkinlikler: [gün, ad, adres, son gün, saat, yer]
  function gunu(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // takvime ekleme: Android'de Google Takvim açılır, öbürlerinde takvim dosyası; ikisi de vakti gelince bildirim verir
  var ANDROID = /Android/i.test(navigator.userAgent), ELMA = /iPhone|iPad|Macintosh/.test(navigator.userAgent), CAN = '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2 2 0 0 0 4 0"/>';
  function takvimAdresi(x) {
    if (!ANDROID) return arsiv.kok + 'etkinlik/' + x[6] + '.ics';
    var g = x[0].replace(/-/g, ''), t; function iki(n) { return ('0' + n).slice(-2); }
    if (x[4] && !x[3]) { var s = x[4].split('.'); t = g + 'T' + s[0] + s[1] + '00/' + g + 'T' + iki(Math.min(23, +s[0] + 2)) + s[1] + '00'; }
    else { var d = (x[3] || x[0]).split('-'); t = g + '/' + gunu(new Date(+d[0], d[1] - 1, +d[2] + 1)).replace(/-/g, ''); }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Europe%2FIstanbul&dates=' + t + '&text=' + encodeURIComponent(x[1]) + '&location=' + encodeURIComponent(x[5] || '') + '&details=' + encodeURIComponent(x[2]);
  }
  function hatirlat(x) { var a = bag('', takvimAdresi(x)); a.className = 'hat'; a.title = T('etkEkle'); a.textContent = ''; a.insertAdjacentHTML('beforeend', svg(CAN)); a.appendChild(gizli(T('etkEkle') + ': ' + x[1])); if (!ANDROID) a.removeAttribute('target'); return a; }
  function abone() { var k = arsiv.kok + 'etkinlikler.ics', w = k.replace(/^https?:/, 'webcal:'), a = el('a', '', T('etkAbone')), d = el('div', 'bag'); a.href = ELMA ? w : 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(w); if (!ELMA) { a.target = '_blank'; a.rel = 'noopener'; } d.appendChild(a); return d; }
  function etkinlikler(l, en) {
    var bu = new Date(), b = gunu(bu), p = new Date(bu); p.setDate(p.getDate() + (7 - p.getDay()) % 7); var pz = gunu(p), saat = ('0' + bu.getHours()).slice(-2) + '.' + ('0' + bu.getMinutes()).slice(-2), k = el('div');
    l = l.filter(function (x) { return (x[3] || x[0]) >= b; }); if (en) l = l.slice(0, en);
    var G = [['etkBugun', function (x) { return x[0] <= b; }], ['etkHafta', function (x) { return x[0] > b && x[0] <= pz; }], ['etkSonra', function (x) { return x[0] > pz; }]];
    if (!en && !l.some(function (x) { return x[0] <= pz; })) k.appendChild(el('p', '', T('etkYok')));
    G.forEach(function (g) {
      var y = l.filter(g[1]).slice(0, 12); if (!y.length) return; if (!en) k.appendChild(el('h3', '', T(g[0]))); var u = el('ul', 'tar etk');
      y.forEach(function (x) {
        var li = el('li', x[0] <= b ? 'simdi' : ''), ad = x[1].replace(/ (Düzenlen\S*|Gerçekleştirilecek)$/, ''), d = x[0].split('-'), gn = new Date(+d[0], d[1] - 1, +d[2]).toLocaleDateString(dil === 'en' ? 'en-GB' : 'tr-TR', { weekday: 'long' });
        li.appendChild(el('b', '', x[3] ? (+d[2]) + '–' + tarihYaz(x[3]).replace(/ \d{4}$/, '') : tarihYaz(x[0]).replace(/ \d{4}$/, ''))); var s = el('span'), a = bag(ad, x[2]); a.lang = 'tr'; s.appendChild(a); li.appendChild(s);
        li.appendChild(el('i', '', [gn + (x[4] ? ' ' + x[4] : ''), (x[5] || '').replace(/^İzmir Demokrasi Üniversitesi,? (?=\S)/, '')].filter(Boolean).join(', ') + (x[0] === b && x[4] && x[4] < saat ? T('etkBasladi') : ''))); if (x[6] && !(x[0] === b && x[4] && x[4] < saat)) li.appendChild(hatirlat(x)); u.appendChild(li);
      }); k.appendChild(u);
    });
    if (!en && l.length) { k.appendChild(el('p', 'not', T('etkNot'))); if (!ANDROID) k.appendChild(abone()); }
    return k;
  }
  function cevap(r, soru) {
    var c = el('div', 'c'), m = r.m; c.lang = dil; c.appendChild(gizli(bilgi.ad + ': '));
    if (r.tur === 'sohbet') { c.appendChild(metin(r.y)); if (r.l) c.appendChild(baglar(r.l)); }
    else if (r.tur === 'acil') {
      c.appendChild(el('h2', '', T('acilB')));
      c.appendChild(metin(T('acil')));
      c.appendChild(baglar([[T('acilL'), 'tel:112']]));
    } else if (r.tur === 'bolum') {
      c.appendChild(el('h2', '', r.ks.length > 1 ? T('bolHangi') : r.ks[0][0]));
      if (r.ks.length > 1) c.appendChild(sayfalar(r.ks)); else { c.appendChild(baglar([[T('bolGit'), r.ks[0][1]]])); c.appendChild(el('p', 'not', T('bolNot').replace('{B}', r.ks[0][0]))); }
    } else if (r.tur === 'birim') {
      var b = r.b; c.appendChild(el('h2', '', b[0]));
      c.appendChild(metin((b[2] ? T('yerleske') + ': **' + b[2] + '**\n' : '') + T('birim')));
      c.appendChild(baglar([[T('birimL'), b[1]], [T('rehber'), 'https://rehber.idu.edu.tr/']]));
      c.appendChild(kaynak(b[2] ? [T('sss'), 'https://oidb.idu.edu.tr/?department=1021&page=1348&menu=1525'] : [T('uni'), 'https://www.idu.edu.tr/']));
    } else if (r.tur === 'belge') {
      c.appendChild(el('p', '', T(r.d.length > 1 ? 'belgeler' : 'belge'))); c.appendChild(baglar(r.d)); c.appendChild(el('p', 'not', T('belgeN'))); c.appendChild(kaynak([T('uni'), 'https://www.idu.edu.tr/?page=1203']));
    } else if (r.tur === 'madde') {
      if (r.nazik) c.appendChild(el('p', 'not', T('nazik')));
      if (r.zayif) c.appendChild(el('p', 'not', T('zayif')));
      c.appendChild(el('h2', '', m.b)); c.appendChild(metin(m.y));
      if (m.t) {
        var t = motor.tarihler(m.t, new Date(), r.donem);
        if (t.length) c.appendChild(tarihler(t));
        if (!t.length || t.every(function (y) { return y.durum === 'gecti'; })) c.appendChild(el('p', '', T('bittiT')));
        c.appendChild(el('p', 'not', bilgi.takvim_not));
      }
      if (m.duyuru === 'etkinlik') { var ek = el('div'); c.appendChild(ek); if (arsiv) arsiv.hazir().then(function (x) { ek.appendChild(etkinlikler(x.yaklasan || [])); }).catch(function () { }); }
      else if (m.duyuru) { var u = el('ul', 'tar'), yazD = function (l) { u.textContent = ''; l.slice(0, 6).forEach(function (d) { var li = el('li'); li.appendChild(el('b', '', tarihYaz(d[0]))); var s = el('span'); s.appendChild(bag(d[1], d[2])).style.color = 'inherit'; li.appendChild(s); u.appendChild(li); }); }; yazD(bilgi.duyurular); c.appendChild(u);
        if (arsiv) arsiv.hazir().then(function (x) { var l = x.duyurular; if (l && l.length) yazD(l); }).catch(function () { }); }
      if (m.l) c.appendChild(baglar(m.l));
      var kn = m.n || (m.t && bilgi.takvim_kaynak); if (kn) c.appendChild(kaynak(kn));
      if (m.i) c.appendChild(sorular(m.i.map(function (i) { return motor.ara(i); }).filter(Boolean)));
      onceki = m.id;
    } else if (r.tur === 'secenek') {
      c.appendChild(el('p', '', T(r.ms.length > 1 ? 'hangisi' : 'bunu'))); c.appendChild(sorular(r.ms)); c.appendChild(insan(soru, T('hicbiri')));
    } else {
      c.appendChild(metin(T('yok')));
      c.appendChild(insan(soru, T('yokL'), true));
    }
    return c;
  }
  function insan(soru, ad, tel) { var l = [[ad, 'mailto:iletisim@idu.edu.tr?subject=' + encodeURIComponent(T('konu')) + '&body=' + encodeURIComponent(T('mailB') + '\n\n' + soru + '\n\n' + T('mailS'))]]; if (tel) l.unshift([dil === 'en' ? '+90 232 299 00 00' : '0232 299 00 00', 'tel:+902322990000']); return baglar(l); }

  function karsila() {
    ak.textContent = ''; pn.classList.remove('kucuk'); de('karsi'); $('[data-is=yeni]').hidden = true; onceki = null;
    var y = motor.tarihler(['*'], new Date()).slice(0, 3);
    ak.appendChild(el('h2', '', T('sik')));
    var u = el('ul', 'oner'); bilgi.oneriler.forEach(function (i) { var m = motor.ara(i); if (!m) return; var li = el('li'), b = el('button', '', m.b); b.type = 'button'; b.insertAdjacentHTML('beforeend', svg('<path d="M9 5l7 7-7 7"/>')); b.onclick = function () { sor(m.b, m.id); }; li.appendChild(b); u.appendChild(li); }); ak.appendChild(u);
    if (y.length) { ak.appendChild(el('h2', '', T('sirada'))); ak.appendChild(tarihler(y)); }
    if (arsiv) arsiv.hazir().then(function (x) { var l = (x.yaklasan || []).filter(function (e) { return (e[3] || e[0]) >= gunu(new Date()); }); if (!l.length || pn.classList.contains('kucuk') || ak.querySelector('.etk')) return; var e = ak.insertBefore(el('h2', '', T('etkB')), ak.firstChild), k = ak.insertBefore(etkinlikler(l, 2), e.nextSibling), h = el('button', 'tum', T('etkTum')); h.type = 'button'; h.onclick = function () { sor(motor.ara('etkinlik').b, 'etkinlik'); }; k.appendChild(h); ak.scrollTop = 0; }).catch(function () { });
    ak.scrollTop = 0;
  }
  // ---- ses: cihazın kendi Türkçe sesi ----
  var sesli = true, karsilandi = false, SS = window.speechSynthesis;
  try { sesli = localStorage.getItem('idu-asistan-ses') !== 'kapali'; } catch (e) { }
  function turkce(yerel) { var v = SS ? SS.getVoices().filter(function (x) { return x.lang.slice(0, 2).toLowerCase() === dil; }) : []; return v.filter(function (x) { return x.localService; })[0] || (yerel ? null : v[0]); }
  var KS = null; // karşılama: robot sesi kaydı, çalmazsa cihazın sesi
  function sus() { if (SS) SS.cancel(); if (KS) { KS.pause(); KS = null; } Maskot.konus(false); }
  function soyle(m, yerel, bitince) { // yerel: metin cihaz dışındaki bir ses hizmetine gitmesin
    var v = SS && turkce(yerel); if (!v) { if (bitince) bitince(); return false; } sus();
    var u = new SpeechSynthesisUtterance(m.replace(/İDÜ/g, 'İdü').replace(/\bNo:/g, dil === 'en' ? 'number ' : 'numara ').replace(/(\d)[–-](\d)/g, dil === 'en' ? '$1 to $2' : '$1 ile $2')); u.voice = v; u.lang = v.lang; u.rate = .97; u.pitch = .72;  // ne kadın ne erkek: tok ve sakin
   
    u.onstart = function () { Maskot.konus(true); }; u.onend = u.onerror = function () { Maskot.konus(false); if (bitince) bitince(); }; SS.speak(u); return true;
  }
  function karsilaSesli() {
    if (!sesli || karsilandi) return; try { if (sessionStorage.getItem('idu-asistan-karsilandi')) { karsilandi = true; return; } } catch (e) { }
    function oldu() { karsilandi = true; try { sessionStorage.setItem('idu-asistan-karsilandi', '1'); } catch (e) { } }
    function yedek() { if (!SS || karsilandi) return; function de() { if (!karsilandi && soyle(T('sesK'))) oldu(); } if (SS.getVoices().length) de(); else SS.addEventListener('voiceschanged', de, { once: true }); }
    sus(); var k = KS = new Audio(new URL('ses-' + dil + '.mp3', betik.src || location.href).href); k.volume = .85; k.onplaying = function () { Maskot.konus(true); }; k.onended = k.onpause = function () { Maskot.konus(false); }; k.onerror = function () { if (KS === k) { KS = null; yedek(); } };
    var o = k.play(); if (o && o.then) o.then(oldu, function (h) { if (h && h.name === 'NotSupportedError' && KS === k) { KS = null; yedek(); } });
  }
  function sesDugmesi() { var b = $('[data-is=ses]'); b.innerHTML = sesli ? SESAC : SESKAPA; b.setAttribute('aria-pressed', sesli); b.title = T(sesli ? 'sesKapat' : 'sesAc'); }
  function okunur(c) { if (c.ac) c.ac(); return [].filter.call(c.children, function (e) { return /^(H2|P|UL|OL)$/.test(e.tagName) && !/kay|not/.test(e.className) || /yzm/.test(e.className); }).map(function (e) { return e.innerText.trim().replace(/([^.?!:])$/, '$1.'); }).join(' '); }
  function okut(c) { if (!AYR.oku) return; var b = c.querySelector('.din'); if (b) b.click(); else soyle(okunur(c), true); }
  function dinlet(c) { // yanıtın altında "Dinle"
    if (!SS || !turkce(true)) return c; var b = el('button', 'din'); b.type = 'button'; b.innerHTML = SESAC + '<span>' + T('dinle') + '</span>';
    b.onclick = function () {
      var y = b.lastChild, dur = /^(Durdur|Stop)$/.test(y.textContent); [].forEach.call(ak.querySelectorAll('.din:not(.pay) span'), function (x) { x.textContent = T('dinle'); }); if (dur) return sus();
      var m = okunur(c);
      if (soyle(m, true, function () { y.textContent = T('dinle'); })) y.textContent = T('durdur');
    };
    c.appendChild(b); return c;
  }
  // ---- paylaşma: bağlantı botun kendi sayfasını açar; soru adresin # bölümünde durur, sunucuya gitmez ----
  function paylasAdres(soru, id) { var u = new URL(ayar.paylas || '.', betik && betik.src || location.href); u.search = ''; u.hash = soru ? 'soru=' + encodeURIComponent(soru) + (id ? '&konu=' + encodeURIComponent(id) : '') + (dil === 'en' ? '&dil=en' : '') : ''; return u.href.replace(/#$/, ''); }
  function kopyala(m) {
    function eski() { var t = el('textarea'); t.value = m; t.style.cssText = 'position:fixed;opacity:0'; pn.appendChild(t); t.select(); var o = false; try { o = document.execCommand('copy'); } catch (e) { } t.remove(); if (!o) window.prompt(T('payYanit'), m); }
    return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(m).catch(eski) : Promise.resolve(eski());
  }
  function paylas(metin, url, oldu) {
    function kop() { return kopyala(metin + '\n' + url).then(oldu); }
    if (!navigator.share) return kop();
    navigator.share({ title: bilgi.ad, text: metin, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') kop(); });
  }
  function paylasilir(c, soru, id) { // yanıtın altında "Yanıtı paylaş"
    var b = el('button', 'din pay'), y = el('span', '', T('payYanit')), u = paylasAdres(soru, id), m = soru + '\n' + T('paySoru'), d = dil; b.type = 'button'; b.innerHTML = PAY; b.appendChild(y); y.setAttribute('aria-live', 'polite');
    b.onclick = function () { paylas(m, u, function () { y.textContent = METIN[d].payOldu; setTimeout(function () { y.textContent = METIN[d].payYanit; }, 2500); }); };
    c.appendChild(b); return c;
  }
  function gelenSoru() { // paylaşılan bağlantıyla açıldıysa soruyu sorar
    if (!sayfa || !/^#soru=/.test(location.hash)) return; var p = new URLSearchParams(location.hash.slice(1)), s = (p.get('soru') || '').slice(0, 240).trim(), k = p.get('konu'); history.replaceState(null, '', location.pathname + location.search);
    if (!s) return; if (p.get('dil') === 'en' && dil !== 'en') dilSec('en'); else if (p.get('dil') !== 'en' && dil !== 'tr') dilSec('tr');
    sor(s, k && motor.ara(k) ? k : null);
  }
  var soz, balonE; // karakterin konuşma balonu
  function de(k, sonra) { clearTimeout(soz); balonE = balonE || $('.kim p'); balonE.textContent = T(k); if (sonra) soz = setTimeout(function () { de('dBos'); }, sonra); }
  function ifade(t) { de(t === 'acil' ? 'dBuradayim' : t === 'yok' ? 'dYok' : t === 'secenek' || t === 'hangi' ? 'dSec' : t === 'sohbet' ? 'dBos' : 'dBuldum', t === 'acil' ? 0 : 4200); if (t === 'acil') Maskot.durum('bos'); else if (t === 'yok') Maskot.durum('uzgun', 3500); else if (t === 'secenek') Maskot.durum('dusun', 1600); else Maskot.durum('mutlu', 2300); }
  // uzun yanıtın başı görünür, gerisi "Devamını göster" ile açılır
  function kisalt(c) {
    var P = [], n = 0, son = null, gz = []; [].forEach.call(c.children, function (e) { if (/^P$/.test(e.tagName) && !/kay|not|uyari/.test(e.className)) P.push(e); else if (/^(UL|OL)$/.test(e.tagName) && !e.classList.contains('tar')) [].push.apply(P, e.children); });
    P.forEach(function (e) { var u = e.textContent.length; if (n && n + u > 300 || gz.length) gz.push(e); else son = e; n += u; });
    if (!gz.length || gz.reduce(function (t, e) { return t + e.textContent.length; }, 0) < 130) return;
    gz.forEach(function (e) { e.hidden = true; }); [].forEach.call(c.querySelectorAll('ul,ol'), function (l) { if (l.children.length && [].every.call(l.children, function (x) { return x.hidden; })) { l.hidden = true; gz.push(l); } });
    var mn = gz.filter(function (e) { return e.tagName === 'LI'; }).length, b = el('button', 'daha', T('dahaF') + (mn ? ' (' + T('dahaN').replace('{N}', mn) + ')' : '')); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); var ust = son.closest('ul,ol') || son; c.insertBefore(b, ust.nextSibling);
    c.ac = function () { c.ac = null; gz.forEach(function (e) { e.hidden = false; e.classList.add('acildi'); }); b.remove(); };
    b.onclick = function () { var ilk = gz[0]; c.ac(); ilk.tabIndex = -1; ilk.focus({ preventScroll: true }); };
  }
  // yanıtı kelime kelime akıtır; metin DOM'da baştan tam olduğu için ekran okuyucu bölünmez
  function akit(c) {
    var g = 0;
    [].forEach.call(c.children, function (b) {
      if (!/^(H2|P|UL|OL)$/.test(b.tagName) || b.classList.contains('tar') || b.classList.contains('kay')) { b.classList.add('bel'); b.style.animationDelay = g + 'ms'; g += 70; return; }
      var t = document.createTreeWalker(b, 4), d = [], x; while ((x = t.nextNode())) d.push(x);
      [].forEach.call(b.querySelectorAll('li'), function (l) { l.classList.add('bel'); });
      d.forEach(function (n) {
        var f = document.createDocumentFragment(), li = n.parentNode.closest('li'); if (li && !li.style.animationDelay) li.style.animationDelay = g + 'ms';
        n.textContent.split(/(\s+)/).forEach(function (k) { if (!k.trim()) { f.appendChild(document.createTextNode(k)); return; } var e = el('span', 'kl', k); e.style.animationDelay = g + 'ms'; g += 24; f.appendChild(e); });
        n.parentNode.replaceChild(f, n);
      });
    });
  }
  // ---- yapay zekâ sunucusu ----
  function yzSor(soru, s) {
    var d = el('div', 'dus'); d.innerHTML = '<span>' + T('dusun') + '</span>'; ak.appendChild(d); pn.classList.add('dusunuyor'); Maskot.durum('dusun'); de('dDusun'); ak.scrollTop = ak.scrollHeight;
    var kes = new AbortController(), ilk = false, tam = '', c = null, govdeE, son = 0, bitti = false; mesgul = kes;
    var saat = setTimeout(function () { d.lastChild.textContent = T('bak'); }, 900), sinir = setTimeout(function () { if (!ilk) kes.abort(); }, 45000);
    function kapa() { clearTimeout(saat); clearTimeout(sinir); d.remove(); pn.classList.remove('dusunuyor'); if (mesgul === kes) mesgul = null; Maskot.durum('bos'); }
    function ciz(zorla) {
      var z = Date.now(); if (!zorla && z - son < 60) return; son = z;
      if (!c) { d.remove(); c = el('div', 'c yz'); c.lang = dil; c.appendChild(gizli(bilgi.ad + ': ')); c.setAttribute('aria-busy', 'true'); govdeE = el('div', 'akan'); c.appendChild(govdeE); ak.appendChild(c); ak.scrollTop = Math.max(0, s.offsetTop - ak.offsetTop - 14); }
      var g = tam; if (!bitti && (g.match(/\*\*/g) || []).length % 2) g = g.replace(/\*\*(?=[^*]*$)/, '').replace(/\*$/, ''); govdeE.textContent = ''; govdeE.appendChild(metin(g.replace(/\s*\[\d*(?:, ?\d+)*\]?(?=[\s.,;:!?]|$)/g, '').replace(/^\s*[*•] /gm, '- ').replace(/^#+ (.*)/gm, '**$1**').replace(/\n{2,}/g, '\n').trim()));
    }
    function yedek() { kapa(); if (kes.elle) return; if (c) c.remove(); var r = motor.sor(soru, onceki), y = cevap(r, soru); ifade(r.tur); y.insertBefore(el('p', 'not', T('yedek')), y.firstChild); ak.appendChild(y); ak.scrollTop = Math.max(0, s.offsetTop - ak.offsetTop - 14); }
    function olay(o) {
      if (o.tur === 'hata') throw 0;
      ilk = true;
      if (o.tur === 'parca') { tam += o.metin; ciz(); }
      if (o.tur === 'yok') { bitti = true; kapa(); ifade('yok'); var y = cevap({ tur: 'yok' }, soru); ak.appendChild(y); ak.scrollTop = Math.max(0, s.offsetTop - ak.offsetTop - 14); }
      if (o.tur === 'bitti') {
        bitti = true; ciz(true); kapa(); ifade('madde'); c.removeAttribute('aria-busy'); govdeE.className = 'yzm';
        if (o.supheli && o.supheli.length) c.insertBefore(el('p', 'uyari', T('supheli').replace('{X}', o.supheli.join(', '))), govdeE);
        if (o.kaynaklar && o.kaynaklar.length) { var k = el('div', 'kays'); k.appendChild(el('p', 'not', T('kaynaklar'))); o.kaynaklar.forEach(function (x) { var a = bag(x.baslik, x.url); if (x.tarih) a.appendChild(el('small', '', tarihYaz(x.tarih))); k.appendChild(a); }); c.appendChild(k); }
        else if (tam.length > 160) c.appendChild(el('p', 'not', T('genel')));
        ak.scrollTop = Math.max(0, s.offsetTop - ak.offsetTop - 14);
        dinlet(c); okut(c);
        konusma.push({ soru: soru, yanit: tam.slice(0, 2400) }); konusma = konusma.slice(-4); try { sessionStorage.setItem(AN + '-yz', JSON.stringify(konusma)); } catch (e) { }
      }
    }
    fetch(yzAdres + 'sor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dil: dil, soru: soru.slice(0, 300), gecmis: konusma.slice(-3) }), signal: kes.signal }).then(function (r) {
      if (!r.ok || !r.body) throw 0;
      var o = r.body.getReader(), cz = new TextDecoder(), t = '';
      return (function oku() { return o.read().then(function (p) { if (p.done) { if (!bitti) throw 0; return; } t += cz.decode(p.value, { stream: true }); var l = t.split('\n\n'); t = l.pop(); l.forEach(function (x) { if (x.indexOf('data: ') === 0) olay(JSON.parse(x.slice(6))); }); return oku(); }); })();
    }).catch(function () { if (!bitti) yedek(); });
  }
  // ---- bütün site: taranmış sayfaların dizini ----
  var arsiv = ayar.arsiv ? new Arsiv(new URL(ayar.arsiv, betik.src || location.href).href) : null, arsSon = '';
  function sayfalar(l) { var k = el('div', 'kays'); l.forEach(function (x) { var a = bag(Arsiv.tamAd(x[0], x[1]), x[1]); if (x[2]) a.appendChild(el('small', '', tarihYaz(x[2]))); k.appendChild(a); }); return k; }
  function arsivCevap(a, r, soru, kul) {
    var bos = a && kul && !a.coklu && !a.etiket && !a.liste && (function () { var l = a.satir.filter(function (x) { return x !== a.bas; }), h = Motor.katla([a.bas].concat(a.diger.map(function (d) { return d[0]; })).join(' ')); return l.every(function (x) { return x.length < 45 && !/[\d@:]/.test(x) && h.indexOf(Motor.katla(x).trim()) >= 0; }); })();
    if (bos) { r = { tur: 'yok' }; kul = false; }
    if (!a || !kul) {
      if (!/yok|secenek/.test(r.tur) && !r.zayif || !a || !bos && a.guven < (r.tur === 'yok' ? .45 : .8)) return cevap(r, soru);
      var y = el('div', 'c'); y.lang = dil; y.appendChild(gizli(bilgi.ad + ': ')); y.appendChild(el('p', '', T('arsYakin'))); y.appendChild(sayfalar([[a.bas, a.url, a.tarih]].concat(a.diger))); if (r.m || r.ms) y.appendChild(sorular(r.ms || [r.m])); y.appendChild(insan(soru, T('yokL'), true)); return y;
    }
    var c = el('div', 'c'); c.lang = dil; c.appendChild(gizli(bilgi.ad + ': ')); c.appendChild(el('p', 'not', a.tarih ? T('arsKay').replace('{T}', tarihYaz(a.tarih)) + ':' : T('arsKaySiz')));
    var h = el('h2', '', a.coklu ? a.bas : Arsiv.tamAd(a.bas, a.url)); h.lang = 'tr'; c.appendChild(h);
    var st = (a.etiket ? [a.etiket] : []).concat(a.satir.filter(function (x) { return x !== a.bas; })).map(function (x) { return x.replace(/\*/g, '').replace(/^[-•·]\s*/, '- '); });
    var kisa = st.length > 2 && st.every(function (x) { return x.length < 90; }), m = metin(st.map(function (x, i) { var v = x; a.bic.forEach(function (b) { if (v === x) v = x.replace(b, function (t) { return /kisi|sayi/.test(a.tur.join()) || !t.trim() ? t : '**' + t.trim() + '**' + (/\s$/.test(t) ? ' ' : ''); }); }); return v; }).join('\n'));
    [].forEach.call(m.children, function (e) { e.lang = 'tr'; if (kisa) e.classList.add('sik'); }); c.appendChild(m);
    if (a.liste) c.appendChild(el('p', 'not', T('arsListe')));
    if (a.eskiYil) c.appendChild(el('p', 'uyari', T('arsYil').replace('{Y}', a.eskiYil))); else if (a.gun > 400) c.appendChild(el('p', 'uyari', T('arsEski'))); if (T('arsDil')) c.appendChild(el('p', 'not', T('arsDil')));
    if (!a.coklu) c.appendChild(kaynak([Arsiv.tamAd(a.bas, a.url), a.url])); if (r.tur === 'birim') c.appendChild(baglar([[T('birimL'), r.b[1]]]));
    if (a.diger.length) { c.appendChild(el('p', 'not', T(a.coklu ? 'kaynaklar' : 'arsDiger'))); c.appendChild(sayfalar(a.diger)); } return c;
  }
  // {c: yanıt kutusu, t: maskotun ifadesi, b: soru siteden mi yanıtlandı, r: hazır konu sonucu}
  function siteSor(soru, onceki, butun) {
    var r0 = butun ? { tur: 'yok', butun: true } : Arsiv.duzelt(motor.sor(soru, onceki), soru, dil), o = arsSon;
    return arsiv.dene(function () { return butun ? arsiv.ara(soru, dil, o).then(function (x) { return { r: r0, x: x, kul: !!(x && x.tam) }; }) : arsiv.cevapla(soru, dil, o, motor, onceki); }).then(function (y) {
      var r = y.r, a = y.x; if (y.kul) arsSon = soru;
      return { c: arsivCevap(y.kul || r.tur === 'yok' || r.zayif || r.tur === 'secenek' ? a : null, r, soru, y.kul), t: y.kul ? 'madde' : r.zayif ? 'secenek' : r.tur, b: y.kul, r: r };
    }).catch(function () { var c = cevap(r0, soru); if (r0.tur === 'yok') { c.textContent = ''; c.appendChild(el('p', '', T('arsHata'))); } return { c: c, t: r0.tur, r: r0 }; });
  }
  function arsivDugme(c, soru) { var b = el('button', '', T('arsAra')), d = el('div', 'ilg'); b.type = 'button'; b.onclick = function () { if (!mesgul) { gecmis.push([soru, '*', dil]); yanitla(soru, '*'); } }; d.appendChild(b); c.appendChild(d); return c; }
  function yanitla(soru, id, don) {
    if (!pn.classList.contains('kucuk')) { ak.textContent = ''; pn.classList.add('kucuk'); $('[data-is=yeni]').hidden = false; }
    var s = el('div', 's', soru); s.lang = dil; s.insertBefore(gizli(T('siz')), s.firstChild); ak.appendChild(s);
    var butun = id === '*'; if (butun) id = null; var r = butun ? { tur: 'yok', butun: true } : id ? { tur: 'madde', m: motor.ara(id) } : Arsiv.duzelt(motor.sor(soru, onceki), soru, dil);
    if (don) { var yr = ak.appendChild(don.yanit ? eskiYz(don) : cevap(r, soru)); if (!don.yanit && arsiv && !id && r.tur !== 'bolum') siteSor(soru, onceki, butun).then(function (x) { if (yr.parentNode) yr.parentNode.replaceChild(x.c, yr); }); return; }
    if (yzAdres && !id && r.tur !== 'acil' && !r.sabit) return yzSor(r.temiz || soru, s);
    var d = el('div', 'dus'); d.innerHTML = '<span>' + T('incele') + '</span>'; ak.appendChild(d); pn.classList.add('dusunuyor'); Maskot.durum('dusun'); de('dDusun'); ak.scrollTop = ak.scrollHeight;
    var sohbet = r.tur === 'sohbet' || r.tur === 'acil' || r.tur === 'bolum';
    if (!sohbet && !azHareket) setTimeout(function () { d.lastChild.textContent = T('resmi'); }, 450);
    var sure = azHareket ? 0 : sohbet ? 450 : 950, t0 = Date.now(), ars = arsiv && !id && !sohbet && r.tur !== 'bolum';
    function goster(c, tur, dinle, dugme) { d.remove(); pn.classList.remove('dusunuyor'); ifade(tur); if (r.tur !== 'acil') kisalt(c); if (!azHareket && r.tur !== 'acil') akit(c); if (dinle) { dinlet(c); paylasilir(c, soru, id && id !== '*' ? id : null); } if (dugme && r.tur === 'madde') arsivDugme(c, soru); ak.appendChild(c); ak.scrollTop = Math.max(0, s.offsetTop - ak.offsetTop - 14); okut(c); }
    if (ars) { d.lastChild.textContent = T('arsBak'); var bek = mesgul = { abort: function () { bek.iptal = true; mesgul = null; } }; siteSor(soru, onceki, butun).then(function (x) { setTimeout(function () { if (bek.iptal) return; mesgul = null; r = x.r; goster(x.c, x.t, x.b || /madde|birim/.test(r.tur), !x.b && !butun); }, Math.max(0, sure - (Date.now() - t0))); }); return; }
    setTimeout(function () { goster(cevap(r, soru), r.zayif || r.ks && r.ks.length > 1 ? 'secenek' : r.tur, /madde|birim|bolum/.test(r.tur)); }, sure);
  }
  function eskiYz(k) { var c = el('div', 'c yz'); c.appendChild(metin(k.yanit.replace(/\s*\[\d+\]/g, '').replace(/^\s*[*•] /gm, '- ').replace(/\n{2,}/g, '\n'))); return c; }
  function dilKur(d) { dil = d; motor = motorlar[d]; bilgi = motor.bilgi; }
  function dilSec(d) { // düğmelerin ve sabit metinlerin dili
    dilKur(d); sus(); try { localStorage.setItem('idu-asistan-dil', d); } catch (e) { } metinler();
  }
  function metinler() {
    kap.lang = dil; pn.setAttribute('aria-label', T('ac')); de(pn.classList.contains('kucuk') ? 'dBos' : 'karsi'); if (sayfa) { document.title = bilgi.ad + ', ' + T('bas'); document.documentElement.lang = dil; }
    [['yeni', 'temizle'], ['erisim', 'erisim'], ['kapat', 'kapat'], ['paylas', 'paylas'], ['dil', 'digerA']].forEach(function (x) { var b = $('[data-is=' + x[0] + ']'); b.title = T(x[1]); b.setAttribute('aria-label', T(x[1])); });
    var b = $('[data-is=dil]'); b.textContent = T('diger'); b.lang = dil === 'tr' ? 'en' : 'tr'; $('[data-is=ses]').setAttribute('aria-label', T('sesA')); sesDugmesi();
    $('.ayr h2').textContent = T('erisim'); $('.ayr').setAttribute('aria-label', T('erisim')); [].forEach.call(g.querySelectorAll('[data-ay]'), function (b) { b.firstChild.textContent = T('a' + b.dataset.ay); });
    gir.placeholder = T('yaz'); gir.setAttribute('aria-label', T('soru')); tam.setAttribute('aria-label', T('oneri')); $('form button').setAttribute('aria-label', T('sor')); $('.alt small').textContent = T(yzAdres ? 'yznot' : 'not');
  }
  function dilBul(s) { // önce sözcüklere, kararsızsa hangi dilde yanıt bulunduğuna bakar
    var d = AsistanMotor.dilBul(s), o = dil === 'tr' ? 'en' : 'tr'; if (d) return d;
    return motor.sor(s).tur === 'yok' && motorlar[o].sor(s).tur !== 'yok' ? o : dil;
  }
  function sor(soru, id) { soru = soru.trim(); if (!soru || mesgul) return; if (!id) { var yd = dilBul(soru); if (yd !== dil) dilSec(yd); } oneriKapat(); gir.value = ''; gecmis.push([soru, id || null, dil]); try { sessionStorage.setItem(AN, JSON.stringify(gecmis.slice(-12))); } catch (e) { } yanitla(soru, id); }

  // yazarken öneri
  var secili = -1, liste = [];
  function oneriKapat() { tam.hidden = true; secili = -1; liste = []; gir.setAttribute('aria-expanded', 'false'); gir.removeAttribute('aria-activedescendant'); }
  function oneriSec(n) { secili = n; [].forEach.call(tam.children, function (l, i) { l.setAttribute('aria-selected', i === n); }); if (n >= 0) gir.setAttribute('aria-activedescendant', 'tam' + n); else gir.removeAttribute('aria-activedescendant'); }
  gir.addEventListener('focus', function () { Maskot.izle(4, 7); });
  document.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') Maskot.noktayaBak(e.clientX, e.clientY); }, { passive: true });
  gir.addEventListener('input', function () {
    Maskot.izle(Math.min(9, gir.value.length * .7 - 9), 7); if (pn.classList.contains('kucuk') && gir.value.length === 1) de('dYaz');
    liste = motor.oner(gir.value, yzAdres ? 2 : 3); tam.textContent = ''; if (!liste.length) return oneriKapat();
    liste.forEach(function (m, i) { var li = el('li', '', m.b); li.id = 'tam' + i; li.setAttribute('role', 'option'); li.onmousedown = function (e) { e.preventDefault(); }; li.onclick = function () { sor(m.b, m.id); }; tam.appendChild(li); });
    tam.hidden = false; gir.setAttribute('aria-expanded', 'true'); oneriSec(-1);
  });
  gir.addEventListener('keydown', function (e) {
    if (tam.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = liste.length; oneriSec(e.key === 'ArrowDown' ? (secili + 1) % n : (secili <= 0 ? n : secili) - 1); }
    else if (e.key === 'Escape') { e.stopPropagation(); oneriKapat(); }
  });
  gir.addEventListener('blur', oneriKapat);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); if (secili >= 0) sor(liste[secili].b, liste[secili].id); else sor(gir.value); });

  function goster(a) { if (!a) sus(); pn.hidden = !a; ac.hidden = a || sayfa; if (a) { if (!sayfa) { pn.classList.add('gir'); Maskot.durum('mutlu', 1300); } if (window.innerWidth > 560) gir.focus(); else ak.focus({ preventScroll: true }); } else ac.focus(); }
  // bot kapalıyken bugünün ya da yarının etkinliği düğmenin üstünde bir kez görünür
  function bildir() {
    if (sayfa || !arsiv) return;
    fetch(arsiv.kok + 'etkinlik.json').then(function (r) { return r.json(); }).then(function (l) {
      var n = new Date(), b = gunu(n), y = gunu(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)), sa = ('0' + n.getHours()).slice(-2) + '.' + ('0' + n.getMinutes()).slice(-2), gor = ''; try { gor = localStorage.getItem('idu-asistan-etkinlik') || ''; } catch (e) { }
      var x = l.filter(function (e) { return (e[0] === b && (!e[4] || e[4] > sa) || e[0] === y) && gor.indexOf(e[6] + b) < 0; })[0]; if (!x || !pn.hidden) return;
      try { localStorage.setItem('idu-asistan-etkinlik', (gor + ' ' + x[6] + b).slice(-300)); } catch (e) { }
      var k = el('div', 'bil'), a = el('button', 'bila'), c = el('button', 'bilk'); k.setAttribute('role', 'status'); a.type = c.type = 'button'; a.appendChild(el('b', '', T(x[0] === b ? 'etkBugun' : 'etkYarin') + (x[4] ? ' ' + x[4] : ''))); a.appendChild(el('span', '', x[1])); c.setAttribute('aria-label', T('kapatB')); c.innerHTML = svg('<path d="M6 6l12 12M18 6L6 18"/>');
      c.onclick = function () { k.remove(); }; a.onclick = function () { k.remove(); goster(true); sor(motor.ara('etkinlik').b, 'etkinlik'); }; k.appendChild(a); k.appendChild(c); kap.insertBefore(k, ac);
    }).catch(function () { });
  }
  ac.onclick = function () { var k = $('.bil'); if (k) k.remove(); goster(true); karsilaSesli(); };
  // kendi sayfasında tarayıcı, ilk dokunuştan önce sese izin vermez
  if (sayfa) document.addEventListener('click', function (e) { if (!(e.composedPath && e.composedPath().some(function (x) { return x.dataset && x.dataset.is === 'ses'; }))) karsilaSesli(); }, { once: true });
  function tema(t) { kok.dataset.tema = t; }
  // ---- erişilebilirlik ayarları ----
  var AYR = { oku: false, buyuk: false, karsit: false, dur: false, acik: false };
  function ayarAc(a) { $('.ayr').hidden = !a; $('[data-is=erisim]').setAttribute('aria-expanded', a); if (a) $('[data-ay]').focus(); }
  function ayarUygula() {
    ['buyuk', 'karsit', 'dur'].forEach(function (x) { if (AYR[x]) kok.dataset[x] = ''; else delete kok.dataset[x]; }); tema(AYR.acik ? 'acik' : 'koyu'); Maskot.dur(AYR.dur); if (AYR.dur) azHareket = true;
    [].forEach.call(g.querySelectorAll('[data-ay]'), function (b) { b.setAttribute('aria-checked', !!AYR[b.dataset.ay]); });
  }
  g.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ay]'); if (!a) { if (!e.target.closest('.ayr,[data-is=erisim]') && !$('.ayr').hidden) ayarAc(false); return; }
    var x = a.dataset.ay, n = $('.ayr p'); n.textContent = '';
    if (x === 'oku' && !AYR.oku && !(SS && turkce(true))) { n.textContent = T('sesYok'); return; }
    AYR[x] = !AYR[x]; if (x === 'dur' && !AYR.dur) azHareket = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); if (x === 'oku' && !AYR.oku) sus();
    ayarUygula(); try { localStorage.setItem('idu-asistan-erisim', JSON.stringify(AYR)); } catch (h) { }
  });
  $('.ayr').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); ayarAc(false); $('[data-is=erisim]').focus(); } });
  g.addEventListener('click', function (e) {
    var b = e.target.closest('[data-is]'); if (!b) return;
    if (b.dataset.is === 'kapat') goster(false);
    if (b.dataset.is === 'yeni') { gecmis = []; konusma = []; if (mesgul) { mesgul.elle = true; mesgul.abort(); } try { sessionStorage.removeItem(AN); sessionStorage.removeItem(AN + '-yz'); } catch (x) { } karsila(); gir.focus(); }
    if (b.dataset.is === 'paylas') { paylas(T('payMetin'), paylasAdres(), function () { clearTimeout(soz); balonE = balonE || $('.kim p'); balonE.textContent = T('payOldu'); soz = setTimeout(function () { de('karsi'); }, 2500); }); return; }
    if (b.dataset.is === 'dil') { dilSec(dil === 'tr' ? 'en' : 'tr'); oneriKapat(); if (!gecmis.length) karsila(); return; }
    if (b.dataset.is === 'ses') { sesli = !sesli; try { localStorage.setItem('idu-asistan-ses', sesli ? 'acik' : 'kapali'); } catch (x) { } sesDugmesi(); if (sesli) { karsilandi = false; try { sessionStorage.removeItem('idu-asistan-karsilandi'); } catch (x) { } karsilaSesli(); } else { karsilandi = true; sus(); } }
    if (b.dataset.is === 'erisim') ayarAc($('.ayr').hidden);
  });
  pn.addEventListener('keydown', function (e) {
    if (sayfa) return; if (e.key === 'Escape') return goster(false);
    if (e.key === 'Tab') { var o = [].filter.call(pn.querySelectorAll('button,a,input'), function (x) { return x.offsetParent; }), i = o[0], s = o[o.length - 1]; if (e.shiftKey && g.activeElement === i) { e.preventDefault(); s.focus(); } else if (!e.shiftKey && g.activeElement === s) { e.preventDefault(); i.focus(); } }
  });

  function baslat() {
    motorlar = { tr: new AsistanMotor(bilgi), en: new AsistanMotor.En(bilgi.en) }; var ilkDil = ayar.dil || (/^en/i.test(document.documentElement.lang) ? 'en' : 'tr'); try { ilkDil = localStorage.getItem('idu-asistan-dil') || ilkDil; } catch (e) { } dilKur(ilkDil === 'en' ? 'en' : 'tr'); [].forEach.call(g.querySelectorAll('.ad'), function (e) { e.textContent = bilgi.ad; }); AYR.acik = ayar.tema === 'acik' || ayar.tema === 'oto' && !!window.matchMedia && !matchMedia('(prefers-color-scheme:dark)').matches; AYR.karsit = !!(window.matchMedia && matchMedia('(prefers-contrast:more)').matches);
    try { var ka = JSON.parse(localStorage.getItem('idu-asistan-erisim')); if (ka) Object.keys(AYR).forEach(function (x) { if (x in ka) AYR[x] = !!ka[x]; }); } catch (e) { }
    document.body.appendChild(kok); Maskot.basla(g); ayarUygula(); metinler(); (function vakit() { $('.ust').dataset.vakit = ayar.vakit || Sahne.vakit(new Date()); var n = new Date(), dk = n.getMinutes(); $('.k-dk').style.transform = 'rotate(' + dk * 6 + 'deg)'; $('.k-sa').style.transform = 'rotate(' + (n.getHours() % 12 * 30 + dk / 2) + 'deg)'; setTimeout(vakit, (61 - n.getSeconds()) * 1000); })(); if (sayfa) { pn.classList.add('sayfa'); $('[data-is=kapat]').hidden = true; }
    karsila();
    try { gecmis = JSON.parse(sessionStorage.getItem(AN)) || []; } catch (e) { gecmis = []; }
    if (yzAdres) { try { konusma = JSON.parse(sessionStorage.getItem(AN + '-yz')) || []; } catch (e) { konusma = []; } }
    var sd = dil; gecmis.forEach(function (x) { dilKur(x[2] === 'en' ? 'en' : 'tr'); yanitla(x[0], x[1] === '*' || x[1] && motor.ara(x[1]) ? x[1] : null, (yzAdres && !x[1] && konusma.filter(function (k) { return k.soru === x[0]; })[0]) || true); }); dilKur(sd);
    if (gecmis.length) setTimeout(function () { ak.scrollTop = ak.scrollHeight; }, 0);
    if (sayfa) { goster(true); gelenSoru(); window.addEventListener('hashchange', gelenSoru); } else if (location.hash === '#idubot') goster(true); /* afişteki karekod */ else setTimeout(bildir, 1500);
  }
  // yanındaki bilgi.json güncellenmişse onu kullan; okunamazsa gömülü bilgiyle çalış
  var yol = betik && /^https?:/.test(betik.src) ? new URL('bilgi.json', betik.src).href : null;
  function hazir() { if (document.body) baslat(); else document.addEventListener('DOMContentLoaded', baslat); }
  if (!yol) hazir(); else {
    var k = window.AbortController && new AbortController(), z = setTimeout(function () { if (k) k.abort(); }, 2500);
    fetch(yol, { cache: 'no-cache', signal: k && k.signal }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (b) { if (b && b.maddeler && b.takvim && b.en) bilgi = b; }).catch(function () { }).then(function () { clearTimeout(z); hazir(); });
  }
})();
