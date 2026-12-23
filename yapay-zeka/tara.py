#!/usr/bin/env python3
"""İDÜ sitelerini gezer, sayfaları ve belgeleri asistanın belleğine alır.

  python3 tara.py --tam     bütün site (ilk kurulumda ve haftada bir)
  python3 tara.py           yalnızca yeni ve değişen içerik (yarım saatte bir)
"""
import argparse, collections, hashlib, io, json, re, shutil, subprocess, sys, tempfile, threading, time, pathlib, urllib.parse as U
try: import fcntl
except ImportError: fcntl = None                    # Windows
import httpx
from playwright.sync_api import sync_playwright
import ortak
from ortak import AYAR, baglan, simdi, dizinle, sil_parca

KIMLIK = "Mozilla/5.0 (compatible; IDU-Asistan/1.0; +https://www.idu.edu.tr)"
TUT = {"department", "page", "detailType", "detail", "type", "id", "p", "count"}
AY = {a: i + 1 for i, a in enumerate("ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık".split())}
BELGE, GORSEL = (".pdf", ".docx", ".doc", ".xlsx"), (".jpg", ".jpeg", ".png")

def dis_mevzuat(p, ev):
    """İDÜ sayfalarının bağlantı verdiği kanun ve yönetmelikler. Bu sitelerde başka sayfaya geçilmez."""
    q = dict(U.parse_qsl(p.query))
    if "mevzuat.gov.tr" in ev:
        if q.get("MevzuatNo", "").isdigit(): return f"https://{ev}/MevzuatMetin/{q.get('MevzuatTur', '1')}.{q.get('MevzuatTertip', '5')}.{q['MevzuatNo']}.pdf"
        return f"https://{ev}{p.path}" if p.path.lower().endswith(".pdf") else None
    return f"https://{ev}{p.path}" if re.search(r"/eskiler/.+\.(htm|pdf)$", p.path) and "ilan" not in p.path.lower() else None

def disarida(u): return U.urlsplit(u).hostname in AYAR.get("dis_mevzuat", [])

def duzelt(u, kok=None):
    try: p = U.urlsplit(U.urljoin(kok or "", u.strip()))
    except ValueError: return None
    ev = (p.hostname or "").lower()
    if p.scheme in ("http", "https") and ev in AYAR.get("dis_mevzuat", []): return dis_mevzuat(p, ev)
    if any(p.path.endswith("/" + b) for b in AYAR.get("gecersiz_belgeler", [])): return None
    if p.scheme not in ("http", "https") or not (ev == AYAR["alan"] or ev.endswith("." + AYAR["alan"])): return None
    if any(ev.startswith(h) for h in AYAR["haric_adresler"]) or any(h in p.path.lower() for h in AYAR["haric_yollar"]): return None
    if re.search(r"\.(zip|rar|xls|pptx?|mp4|mp3|gif|svg|css|js|ico|webp|ics|exe)$", p.path, re.I): return None
    if ev == AYAR["alan"] and "." in ev: ev = "www." + ev
    q = {k: x for k, x in U.parse_qsl(p.query) if k in TUT}
    if "tum-haber" in p.path and q.get("page", "1").isdigit() and int(q.get("page", 1)) > AYAR["liste_sayfa_siniri"]: return None
    if set(q) == {"department"}: q = {}          # birimin ana sayfası
    sema = "http" if p.port and p.port not in (80, 443) else "https"
    return U.urlunsplit((sema, ev + (f":{p.port}" if p.port and p.port not in (80, 443) else ""), p.path.replace("//", "/") or "/", U.urlencode(sorted(q.items())), ""))

def tur_bul(u):
    y = U.urlsplit(u)
    if disarida(u): return "belge"
    if y.path.lower().endswith(BELGE): return "belge"
    if "count=" in y.query: return "liste"          # birimlerin duyuru ve haber arşivi
    if "detailType=" in y.query or "duyuru-haber" in y.path: return "duyuru"
    return "liste" if "tum-haber" in y.path or not y.query and y.path == "/" else "sayfa"

def tarih_bul(m):
    b = re.search(r"\b(\d{1,2})\.(\d{1,2})\.(20\d\d)\b", m[:600]); c = re.search(r"\b(\d{1,2}) (\w+) (20\d\d)\b", m[:600])
    try:
        if c and c[2].lower().replace("i̇", "i") in AY and (not b or c.start() < b.start()): return f"{c[3]}-{AY[c[2].lower()]:02d}-{int(c[1]):02d}"
        if b and int(b[2]) <= 12: return f"{b[3]}-{int(b[2]):02d}-{int(b[1]):02d}"
    except (KeyError, ValueError): pass
    return ""

def toparla(m, sinir=120000):
    m = re.sub(r"\b[1-9]\d{10}\b", "[numara gizlendi]", m.replace("\xa0", " "))
    s = [re.sub(r"[ \t]+", " ", x).strip() for x in m.split("\n")]
    return "\n".join(x for x in s if len(x) > 1)[:sinir]

def kisi_listesi(m):
    """Yerleştirme ve sınav sonucu gibi ad listeleri: içerik alınmaz, yalnızca başlık ve bağlantı tutulur."""
    s = m.split("\n")
    n = sum(bool(re.search(r"\d{1,3}\*{3,}|\*{4,}\d|\[numara gizlendi\]|\w{1,2}\*{2,}", x) or re.match(r"^\d{0,4}\W*(\d{5,12}\W+)?[A-ZÇĞİÖŞÜ]{2,}( [A-ZÇĞİÖŞÜ]{2,}){1,3}\b.*(\d|ASIL|ASİL|YEDEK|KAZANDI|BAŞARI)", x)) for x in s)
    return n >= 12 and n > len(s) * .25

def ocr(veri, uzanti):
    if not shutil.which("tesseract"): return ""
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d); f = d / ("g" + uzanti); f.write_bytes(veri); res = [f]
        try:
            if uzanti == ".pdf": subprocess.run(["pdftoppm", "-r", "170", "-l", "12", "-gray", "-png", f, d / "s"], timeout=180, check=True); res = sorted(d.glob("s*.png"))
            return "\n".join(subprocess.run(["tesseract", r, "-", "-l", "tur"], capture_output=True, text=True, timeout=120).stdout for r in res)
        except Exception: return ""

def eski_word(veri):
    """.doc: antiword, olmazsa catdoc."""
    with tempfile.NamedTemporaryFile(suffix=".doc") as f:
        f.write(veri); f.flush()
        for k in (["antiword", "-w", "0", "-m", "UTF-8.txt", f.name], ["catdoc", "-w", "-d", "utf-8", f.name]):
            if not shutil.which(k[0]): continue
            r = subprocess.run(k, capture_output=True, timeout=60); m = r.stdout.decode("utf-8", "ignore")
            if r.returncode == 0 and len(m.strip()) > 80: return m
    raise RuntimeError("Word belgesi okunamadı (antiword/catdoc)")

def tablo_oku(veri):
    """.xlsx: her satır "sütun başlığı: değer" biçiminde, ders ve sınav programları aranabilsin diye."""
    import openpyxl
    o = openpyxl.load_workbook(io.BytesIO(veri), read_only=True, data_only=True); cik = []
    for sf in o.worksheets:
        cik.append(sf.title)
        for i, r in enumerate(sf.iter_rows(values_only=True)):
            h = [str(x).strip() for x in r if x is not None and str(x).strip()]
            if h: cik.append(" | ".join(dict.fromkeys(h)))
            if i > 3000: break
    return "\n".join(cik)

def belge_oku(veri, u):
    if u.lower().endswith(".xlsx"): return tablo_oku(veri)
    if u.lower().endswith(".doc") and veri[:2] != b"PK": return eski_word(veri)
    if u.lower().endswith((".docx", ".doc")):
        import zipfile
        x = zipfile.ZipFile(io.BytesIO(veri)).read("word/document.xml").decode("utf-8", "ignore")
        import html; return html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"</w:p>|<w:br/>", "\n", x)))
    import pypdf
    o = pypdf.PdfReader(io.BytesIO(veri)); m = "\n".join((s.extract_text() or "") for s in o.pages[:400])
    return m if len(m.strip()) > 80 else ocr(veri, ".pdf")

AL = r"""() => {
  document.querySelectorAll('details').forEach(d => d.open = true);
  const bag = [...document.querySelectorAll('a[href]')].map(a => [a.getAttribute('href'), (a.innerText || a.title || '').trim().slice(0, 160)]);
  const at = [...document.querySelectorAll('header,footer,nav,[role=contentinfo],[role=banner],[role=navigation],script,style,noscript,.modal,.cky-consent-container')];
  const eski = at.map(e => [e, e.style.display]); at.forEach(e => e.style.display = 'none');
  const metin = document.body.innerText; eski.forEach(([e, d]) => e.style.display = d);
  const h = [...document.querySelectorAll('h1,h2,h3,h4')].map(e => e.innerText.trim()).filter(t => t.length > 5);
  const g = [...document.querySelectorAll('img')].map(i => i.closest('a')?.href || i.src).filter(s => /upload\/(duyuru|haber|sayfa|etkinlik)/i.test(s));
  return {metin, baslik: document.title, h, bag, g};
}"""
TARIHLI = r"""() => { document.querySelectorAll('[data-idil]').forEach(e => e.removeAttribute('data-idil'));
  const t = e => (e.innerText || '').trim().replace(/\s+/g, ' '), d = /^\d\d\.\d\d\.20\d\d ?\S.{5,}/; let n = 0;
  return [...document.querySelectorAll('body *')].filter(e => !e.closest('a[href]') && d.test(t(e)) && t(e).length < 320 && ![...e.children].some(c => d.test(t(c))))
    .map(e => { e.setAttribute('data-idil', n++); return t(e); }); }"""

class Gezgin:
    def __init__(s, v, tarayici):
        s.v, s.http = v, httpx.Client(headers={"User-Agent": KIMLIK}, follow_redirects=True, timeout=40)
        s.sekme = tarayici.new_page(user_agent=KIMLIK); s.sekme.route("**/*", lambda r: r.abort() if r.request.resource_type in ("media", "font", "image") else r.continue_())
        s.sekme.on("dialog", lambda d: d.dismiss()); s.degisen, s.say, s.hatali = set(), 0, collections.Counter()

    def ac(s, u):
        r = s.sekme.goto(u, wait_until="domcontentloaded", timeout=40000)
        if r and r.status in (404, 410): raise FileNotFoundError(u)
        if r and r.status >= 400: raise RuntimeError(f"HTTP {r.status}")
        once, es = -1, 0                                   # içerik sonradan yükleniyor: metin durulana kadar bekle
        for _ in range(20):
            s.sekme.wait_for_timeout(350); b = s.sekme.evaluate("document.body.innerText.length + document.links.length")
            es = es + 1 if b == once else 0; once = b
            if es >= 3: break

    def ekle(s, bag, kok):
        yeni = 0
        for h in bag:
            u = duzelt(h, kok)
            if u and not u.lower().endswith(GORSEL) and not s.v.execute("SELECT 1 FROM sayfa WHERE url=?", (u,)).fetchone():
                yeni += s.v.execute("INSERT OR IGNORE INTO kuyruk VALUES(?,?)", (u, simdi())).rowcount
        s.v.commit(); return yeni

    def yaz(s, u, tur, baslik, metin, tarih):
        metin = toparla(metin, 900000 if tur == "belge" else 120000)
        # birim sayfalarındaki akademik ve idari kadro kamuya açık görev bilgisidir; süzgeç duyuru ve belgeler içindir
        if tur in ("duyuru", "belge") and not ortak.mevzuat_mi(metin) and kisi_listesi(metin): metin = "Bu bir kişi listesidir (yerleştirme, sınav veya değerlendirme sonucu). İçeriği gizlilik için alınmadı; listeye bağlantıdan bakılır."
        iz = hashlib.sha256((baslik + metin).encode()).hexdigest()[:24]; e = s.v.execute("SELECT iz FROM sayfa WHERE url=?", (u,)).fetchone(); z = simdi()
        with s.v:
            if e: s.v.execute("UPDATE sayfa SET tur=?,baslik=?,metin=?,tarih=?,iz=?,son=?,hata=0 WHERE url=?", (tur, baslik, metin, tarih, iz, z, u))
            else: s.v.execute("INSERT INTO sayfa(url,tur,baslik,metin,tarih,iz,ilk,son) VALUES(?,?,?,?,?,?,?,?)", (u, tur, baslik, metin, tarih, iz, z, z))
        if not e or e["iz"] != iz: s.degisen.add(u)

    def sayfa(s, u):
        time.sleep(AYAR["istek_arasi_saniye"]); s.say += 1; tur = tur_bul(u)
        try:
            if tur == "belge" and not u.lower().endswith(".htm"):
                with s.http.stream("GET", u) as r:
                    if r.status_code in (404, 410): raise FileNotFoundError(u)
                    r.raise_for_status(); veri = b""
                    for k in r.iter_bytes():
                        veri += k
                        if len(veri) > 25_000_000: raise RuntimeError("dosya çok büyük")
                m = belge_oku(veri, u); ad = s.v.execute("SELECT deger FROM bilgi WHERE ad=?", ("ad:" + u,)).fetchone()
                ilk = next((x.strip() for x in m.split("\n") if len(x.strip()) > 12), "")
                s.yaz(u, tur, (ad["deger"] if ad else ilk or pathlib.PurePosixPath(u).stem.replace("_", " "))[:200], m, "")
            else:
                s.ac(u); d = s.sekme.evaluate(AL); m = d["metin"]
                if re.search(r"Server Error in '/' Application|resource cannot be found", m): raise FileNotFoundError(u)
                bas = d["baslik"].split(" | ")[0].strip(); bas = d["h"][0] if d["h"] and (len(bas) < 6 or bas == "İzmir Demokrasi Üniversitesi") else bas
                if tur == "duyuru" and len(toparla(m)) < 900:       # içeriği afiş görselinde olan duyurular
                    for g in dict.fromkeys(d["g"][:3]):
                        gu = U.urljoin(u, g)
                        if duzelt(gu) and gu.lower().split("?")[0].endswith(GORSEL):
                            try: m += "\n" + ocr(s.http.get(gu).content, pathlib.PurePosixPath(U.urlsplit(gu).path).suffix.lower())
                            except Exception: pass
                if disarida(u):                                    # Resmî Gazete: adı İDÜ'deki bağlantıdan, tarihi adresten
                    ad = s.v.execute("SELECT deger FROM bilgi WHERE ad=?", ("ad:" + u,)).fetchone(); t = re.search(r"/(20\d\d)(\d\d)(\d\d)", u)
                    s.yaz(u, tur, (ad["deger"] if ad else bas)[:200], m, "-".join(t.groups()) if t else ""); return True
                for h, ad in d["bag"]:
                    b = duzelt(h, u)
                    if b and (b.lower().endswith(BELGE) or disarida(b)): s.v.execute("INSERT OR REPLACE INTO bilgi VALUES(?,?)", ("ad:" + b, f"{ad}, {bas}" if len(ad) > 8 and "tıkla" not in ad.lower() else bas))
                s.yaz(u, tur, bas[:200], m, tarih_bul(m) if tur == "duyuru" else ""); s.ekle([h for h, _ in d["bag"]], u)
                if tur == "liste": s.tikla(u); s.arsiv(u, m)
        except FileNotFoundError:
            with s.v: sil_parca(s.v, u); s.v.execute("DELETE FROM sayfa WHERE url=?", (u,))
        except Exception as h:
            s.hatali[U.urlsplit(u).hostname] += 1; print("  açılamadı:", u, str(h).splitlines()[0][:90])
            s.v.execute("UPDATE sayfa SET hata=hata+1 WHERE url=?", (u,)); s.v.commit(); return False
        return True

    def arsiv(s, u, metin):
        """"Tüm duyurular / haberler" düğmelerinin açtığı arşivler ve bütün sayfaları."""
        p = U.urlsplit(u); q = dict(U.parse_qsl(p.query))
        if "count" in q:
            n = re.search(r"\b(\d{1,4}) sayfa\b", metin); n = min(int(n[1]), AYAR["liste_sayfa_siniri"]) if n else 1
            if TAM and q["count"] == "1": s.ekle([U.urlunsplit(p._replace(query=U.urlencode(sorted({**q, "count": i}.items())))) for i in range(2, n + 1)], u)
            return
        a = "arsiv:" + u; e = s.v.execute("SELECT deger FROM bilgi WHERE ad=?", (a,)).fetchone(); bul = json.loads(e["deger"]) if e else []
        if not e:
            dug = s.sekme.locator("button, a:not([href]), [role=button]", has_text=re.compile(r"^\W*tüm\b", re.I))
            for i in range(min(dug.count(), 6)):
                try:
                    once = s.sekme.url; dug.nth(i).click(timeout=4000); s.sekme.wait_for_timeout(1200); y = duzelt(s.sekme.url)
                    if s.sekme.url != once:
                        if y: bul.append(y)
                        s.ac(u)
                except Exception: pass
            s.v.execute("INSERT OR REPLACE INTO bilgi VALUES(?,?)", (a, json.dumps(bul)))
        s.v.executemany("INSERT OR IGNORE INTO kuyruk VALUES(?,?)", [(b, simdi()) for b in bul]); s.v.commit()

    def tikla(s, u):
        """Birim sitelerinde duyurular bağlantı değil, tıklanan kutu: adresi tıklayarak öğrenilir, bir kez."""
        ev = U.urlsplit(u).netloc; konu = s.sekme.evaluate(TARIHLI); tarih = {}
        for i, t in enumerate(konu):
            a = ev + "|" + t
            if s.v.execute("SELECT 1 FROM tiklanan WHERE anahtar=?", (a,)).fetchone(): continue
            try:
                e = s.sekme.evaluate(TARIHLI)
                if i >= len(e) or e[i] != t: s.ac(u); e = s.sekme.evaluate(TARIHLI)
                if t not in e: continue
                once = s.sekme.url; s.sekme.locator(f'[data-idil="{e.index(t)}"]').click(timeout=4000)
                for _ in range(16):
                    if s.sekme.url != once: break
                    s.sekme.wait_for_timeout(250)
                y = duzelt(s.sekme.url)
                if s.sekme.url != once and y and y != u:
                    s.v.execute("INSERT OR REPLACE INTO tiklanan VALUES(?,?)", (a, y)); s.v.commit(); s.ekle([y], u)
                if s.sekme.url != once: s.ac(u)
            except Exception as h: print("  duyuru açılamadı:", t[:70], str(h).splitlines()[0][:60]); s.ac(u)
        for t in konu:                                  # listedeki yayın tarihi, sayfa içindeki tarihlerden güvenilirdir
            r = s.v.execute("SELECT url FROM tiklanan WHERE anahtar=?", (ev + "|" + t,)).fetchone()
            if r: s.v.execute("INSERT OR REPLACE INTO bilgi VALUES(?,?)", ("tarih:" + r["url"], f"{t[6:10]}-{t[3:5]}-{t[:2]}"))
        s.v.commit()

def sss_al(v, g):
    """Elle hazırlanmış yanıtlar (kaynak/bilgi.json) da belleğe girer."""
    yol = ortak.BURASI.parent / "kaynak/bilgi.json"
    if not yol.exists(): return
    b = json.loads(yol.read_text(encoding="utf-8")); T = {x["id"]: x for x in b["takvim"]}; var = set()
    for m in b["maddeler"]:
        if m.get("gizli") or m.get("duyuru"): continue
        t = "\n".join(f"{x['ad']}: {x['b']}" + (f" ile {x['s']} arası" if x.get("s") else "") for x in (T.values() if m.get("t") == ["*"] else [T[i] for i in m.get("t", [])]))
        k = m.get("n") or b["takvim_kaynak"]; u = k[1] + "#" + m["id"]; var.add(u)
        g.yaz(u, "sss", m["b"], "\n".join([" / ".join(m.get("s", [])), m["y"].replace("**", ""), t]), "")
    ey = ortak.BURASI.parent / "kaynak/bilgi-en.json"
    e = json.loads(ey.read_text(encoding="utf-8")) if ey.exists() else {"maddeler": []}
    for m in e["maddeler"]:                             # İngilizce hazır yanıtlar
        if m.get("duyuru"): continue
        t = "\n".join(f"{e['takvim'][i]}: {T[i]['b']}" + (f" to {T[i]['s']}" if T[i].get("s") else "") for i in (T if m.get("t") == ["*"] else m.get("t", [])) if i in T)
        k = m.get("n") or e["takvim_kaynak"]; u = k[1] + "#en-" + m["id"]; var.add(u)
        g.yaz(u, "sss", m["b"], "\n".join([" / ".join(m.get("s", [])), m["y"].replace("**", ""), t]), "")
    for r in v.execute("SELECT url FROM sayfa WHERE tur='sss'").fetchall():
        if r["url"] not in var:
            with v: sil_parca(v, r["url"]); v.execute("DELETE FROM sayfa WHERE url=?", (r["url"],))

TAM = False
def calis(tam, dakika=0):
    global TAM; TAM = tam; bitis = time.time() + dakika * 60 if dakika else float("inf")
    v = baglan()
    with sync_playwright() as p:
        t = p.chromium.launch(); g = Gezgin(v, t); sss_al(v, g)
        bas = [duzelt(u) for u in AYAR["baslangic"]]; bas = [u for u in bas if u]
        suren = v.execute("SELECT 1 FROM bilgi WHERE ad='tam_suruyor'").fetchone()
        once = [] if tam and suren else bas if tam or not v.execute("SELECT 1 FROM sayfa WHERE tur='liste'").fetchone() else \
            list(dict.fromkeys(bas + [r["url"] for r in v.execute("SELECT url FROM sayfa WHERE tur='duyuru' AND tarih>=date('now','-21 day') AND son<datetime('now','localtime','-20 hour') ORDER BY son LIMIT 40")]))
        gorulen = set()
        for u in once:
            if time.time() > bitis: break
            gorulen.add(u); g.sayfa(u); v.execute("DELETE FROM kuyruk WHERE url=?", (u,)); v.commit()
        if tam and not suren: v.executemany("INSERT OR IGNORE INTO kuyruk VALUES(?,?)", [(r["url"], simdi()) for r in v.execute("SELECT url FROM sayfa WHERE tur NOT IN ('sss')").fetchall() if r["url"] not in gorulen]); v.commit()
        if tam: v.execute("INSERT OR REPLACE INTO bilgi VALUES('tam_suruyor',?)", (simdi(),)); v.commit()
        sinir = AYAR["en_cok_sayfa"] if tam else 250
        t.close()
    kilit, durum, hepsi, t0 = threading.Lock(), {"say": g.say, "calisan": 0}, [g], time.time()
    def isci():                                             # her işçinin kendi tarayıcısı ve veritabanı bağlantısı var
        w = baglan()
        with sync_playwright() as p:
            t = p.chromium.launch(); y = Gezgin(w, t); hepsi.append(y)
            while time.time() < bitis:
                with kilit:
                    if durum["say"] >= sinir: break
                    r = w.execute(f"SELECT url FROM kuyruk ORDER BY (url LIKE '%duyuru%' OR url LIKE '%detail%') {'ASC' if tam else 'DESC'}, eklendi LIMIT 1").fetchone()   # tam taramada önce bilgi sayfaları
                    if r:
                        w.execute("DELETE FROM kuyruk WHERE url=?", (r["url"],)); w.commit()
                        if r["url"] in gorulen: continue
                        gorulen.add(r["url"]); durum["calisan"] += 1; durum["say"] += 1; n = durum["say"]
                    elif not durum["calisan"]: break
                if not r: time.sleep(1); continue           # kuyruk boş ama başka işçi yeni bağlantı bulabilir
                try: y.sayfa(r["url"])
                except Exception as h: w.rollback(); print("  atlandı:", r["url"], str(h)[:90])
                finally:
                    with kilit: durum["calisan"] -= 1
                if n % 50 == 0: print(f"  {n} sayfa gezildi, sayfa başına {(time.time() - t0) / max(1, n - g.say):.1f} sn")
            t.close()
        w.close()
    L = [threading.Thread(target=isci) for _ in range(AYAR.get("isci", 1))]
    for x in L: x.start()
    for x in L: x.join()
    if tam and time.time() < bitis and durum["say"] < sinir and not v.execute("SELECT 1 FROM kuyruk").fetchone():
        v.execute("DELETE FROM bilgi WHERE ad='tam_suruyor'"); v.execute("INSERT OR REPLACE INTO bilgi VALUES('tam_bitti',?)", (str(time.time()),)); v.commit()
    g.degisen = set().union(*(x.degisen for x in hepsi)); g.hatali = sum((x.hatali for x in hepsi), collections.Counter()); g.say = durum["say"]
    for b in AYAR.get("gecersiz_belgeler", []):          # sonradan geçersiz sayılan belgeler bellekten de çıkar
        for r in v.execute("SELECT url FROM sayfa WHERE url LIKE ?", ("%/" + b,)).fetchall():
            with v: sil_parca(v, r["url"]); v.execute("DELETE FROM sayfa WHERE url=?", (r["url"],))
    v.execute("UPDATE sayfa SET tarih=(SELECT deger FROM bilgi WHERE ad='tarih:'||url) WHERE EXISTS(SELECT 1 FROM bilgi WHERE ad='tarih:'||url)"); v.commit()
    # vektörü eksik kalanlar da yeniden denenir
    if AYAR.get("gomme_modeli"): g.degisen |= {r["url"] for r in v.execute("SELECT DISTINCT url FROM parca WHERE vektor IS NULL")}
    g.degisen |= {r["url"] for r in v.execute("SELECT url FROM sayfa WHERE url NOT IN (SELECT url FROM parca)")}
    for u in g.degisen:
        if v.execute("SELECT 1 FROM sayfa WHERE url=?", (u,)).fetchone():
            try: dizinle(v, u)
            except Exception as h: v.rollback(); print("  dizinlenemedi:", u, repr(h)[:120])
    v.execute("INSERT OR REPLACE INTO bilgi VALUES('son_tarama',?)", (simdi(),)); v.commit()
    n = v.execute("SELECT count(*) FROM sayfa").fetchone()[0]
    print(f"{simdi()}  {g.say} sayfa gezildi, {len(g.degisen)} yeni veya değişen, bellekte {n} sayfa, sırada {v.execute('SELECT count(*) FROM kuyruk').fetchone()[0]}, hata {dict(g.hatali)}")

if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("--tam", action="store_true"); a.add_argument("--dakika", type=int, default=0, help="bu süre dolunca kaldığı yeri saklayıp durur"); a.add_argument("--oto", action="store_true", help="haftada bir tam, arada hızlı tarama; yarım kalan tam taramayı sürdürür"); a = a.parse_args()
    kilit = open(ortak.AYAR_YOLU.parent / ".tarama.kilit", "w")
    try: fcntl and fcntl.flock(kilit, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: sys.exit("Başka bir tarama sürüyor.")
    if a.oto:
        b = dict(tuple(x) for x in baglan().execute("SELECT ad,deger FROM bilgi WHERE ad IN ('tam_suruyor','tam_bitti')"))
        a.tam = "tam_suruyor" in b or time.time() - float(b.get("tam_bitti", 0)) > 7 * 86400
    calis(a.tam, a.dakika)
