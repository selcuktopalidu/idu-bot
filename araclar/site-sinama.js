// node araclar/site-sinama.js yayin/bellek  -> gerçek site diziniyle soruları yanıtlar, ekrandaki yanıtı yazar
const fs = require('fs'), P = require('path'), K = P.join(__dirname, '..'), B = process.argv[2] || P.join(K, 'yayin/bellek');
const A = require('../kaynak/arsiv.js'), M = require('../kaynak/motor.js');
const soz = fs.readFileSync(P.join(K, 'yapay-zeka/ortak.py'), 'utf8').match(/^SOZLUK = (\{.*\})$/m)[1]; A.sozluk(JSON.parse(soz));
const bilgi = JSON.parse(fs.readFileSync(P.join(K, 'yayin/bilgi.json'))), tr = new M(bilgi), en = new M.En(bilgi.en);
const a = new A('x'); a.getir = async y => JSON.parse(fs.readFileSync(P.join(B, y)));
(async () => {
  let say = {}, no = 0;
  for (let q of fs.readFileSync(P.join(__dirname, 'site-sorulari.txt'), 'utf8').split('\n')) {
    q = q.trim(); if (!q || q[0] === '#') continue; let dil = 'tr'; if (q.startsWith('EN ')) { dil = 'en'; q = q.slice(3); }
    const r = (dil === 'en' ? en : tr).sor(q);
    const bak = /yok|secenek|belge/.test(r.tur) || r.zayif || r.tur === 'madde' && !A.kapsar(q, dil, JSON.stringify(r.m)) || r.tur === 'birim' && A.coz(q, dil).tur.length > 0;
    const x = bak ? await a.ara(q, dil) : null, kul = !!(x && x.tam) && !(r.tur === 'madde' && !r.zayif && x.guven < (dil === 'en' ? .62 : .9));
    const s = kul ? 'SİTE' : r.tur === 'madde' ? (r.zayif ? 'HAZIR?' : 'HAZIR') : r.tur === 'yok' ? 'YOK' : r.tur.toUpperCase(); say[s] = (say[s] || 0) + 1;
    console.log(`#${++no} ${q}\n   ${s}` + (kul ? ` ${x.guven.toFixed(2)} [${x.bas.slice(0, 80)}] ${x.tarih} ${x.url.slice(8, 90)}\n   > ${x.satir.join(' / ').slice(0, 330)}` : ` ${r.m ? r.m.b : r.b ? r.b[0] : r.ms ? r.ms.map(m => m.b).join(' | ') : ''}` + (x ? `\n   (aday ${x.guven.toFixed(2)} [${x.bas.slice(0, 70)}] ${x.satir.join(' / ').slice(0, 150)})` : '')));
  }
  console.log(say);
})();
