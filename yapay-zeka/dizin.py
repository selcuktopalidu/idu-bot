#!/usr/bin/env python3
"""Taranan siteden, sunucusuz çalışan arama dizini üretir. Ekran kartı ve veritabanı gerekmez;
çıktı yalnızca .json dosyalarıdır ve herhangi bir web sunucusundan yayınlanır.

  IDIL_AYAR=ayar-dizin.json python3 dizin.py ../yayin/bellek
"""
import collections, json, math, pathlib, re, shutil, sys, time
import ortak
from ortak import baglan, govde, kelimeler, DUR

# duyurunun yayımlandığı an, içindeki tarihlerle karışmasın
YAYIN = re.compile(r"^[ \t]*(\d{1,2} (Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık) 20\d\d|\d\d[./]\d\d[./]20\d\d)[ ,|-]*(\d\d[:.]\d\d([:.]\d\d)?)?[ \t]*$\n?", re.M | re.I)

def oncelik(u, r):                                     # eski rapor ve boş formlar güncel sayfaların önüne geçmesin
    if r["tur"] != "belge": return .75 if re.search(r"[?&]type=1(&|$)|detailType=news|//bulten\.", u) else 1
    if "mevzuat.gov.tr" in u: return .5
    a = ortak.katla(r["baslik"] + " " + u.rsplit("/", 1)[-1])
    return .5 if re.search(r"rapor|bidr|gorev tanim|_gt_|is akis|faaliyet", a) else .6 if re.search(r"form|dilekce|tutanak|beyan|\bkanun", a) else .85

def birlestir(m):                                          # PDF'te satır sonunda bölünen cümleler
    m = re.sub(r"\((\d+)\s*\n\s*(\d+)\)", r"(\1\2)", m)
    return re.sub(r"(?<![.:;!?\n])[ \t]*\n[ \t]*(?=[a-zçğıöşü(])(?![a-zçğıöşü0-9]{1,2}[).-])(?!\(\d+\) [A-ZÇĞİÖŞÜ])", " ", m)

def calis(cikis, v=None):
    v = v or baglan(); cikis = pathlib.Path(cikis); surum = time.strftime("%y%m%d%H%M%S"); d = cikis / surum; d.mkdir(parents=True)
    sayfa = {r["url"]: r for r in v.execute("SELECT url,baslik,tarih,tur FROM sayfa WHERE tur NOT IN ('sss','liste')")}
    satir = [{"url": r["url"], "metin": YAYIN.sub("", birlestir(r["metin"]) if sayfa[r["url"]]["tur"] == "belge" else r["metin"]).strip()} for r in v.execute("SELECT url,metin FROM parca ORDER BY url,id") if r["url"] in sayfa]
    satir = [r for r in satir if len(r["metin"]) > 25]
    agir, boy, dag = [], [], collections.Counter()
    for r in satir:                                        # başlık ve madde adı metinden ağır basar
        c = collections.Counter(); m = r["metin"]; ilk = m.split("\n", 1)[0] if len(m.split("\n", 1)[0]) < 120 else ""
        for x, k in ((m, 1), (sayfa[r["url"]]["baslik"], 3), (ilk, 1.5)):
            for w in kelimeler(x):
                if w not in DUR and (len(w) > 1 or w.isdigit()): c[govde(w)] += k
        boy.append(sum(c.values())); c["zz" + (re.match(r"https?://([^./]+)\.idu\.edu\.tr", r["url"]) or ["", ""])[1]] = 1      # hangi birimin sitesi
        if sayfa[r["url"]]["tur"] == "sayfa": c["zysayfa"] = 1
        agir.append(c); dag.update(c.keys())
    N, ort = len(satir), sum(boy) / max(1, len(boy)); ters = collections.defaultdict(list); one = {u: oncelik(u, r) for u, r in sayfa.items()}
    for i, c in enumerate(agir):
        for t, f in c.items(): ters[t].append((i, one[satir[i]["url"]] * f * 2.2 / (f + 1.2 * (.3 + .7 * boy[i] / ort))))
    kova = collections.defaultdict(dict)
    for t, l in ters.items():
        l.sort(key=lambda x: -x[1]); duz = []
        for i, s in l[:None if t[:2] in ("zz", "zy") else 2500]: duz += [i, round(s * 100)]
        kova[t[:2]][t] = [round(math.log(1 + (N - dag[t] + .5) / (dag[t] + .5)), 2)] + duz
    yaz = lambda ad, x: (d / f"{ad}.json").write_text(json.dumps(x, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    adlar = []
    for a, x in sorted(kova.items()):                      # büyük kovalar üç harfe bölünür
        if len(json.dumps(x)) < 160_000: adlar.append(a); yaz("k-" + a, x); continue
        alt = collections.defaultdict(dict)
        for t, l in x.items(): alt[(t + "_")[:3]][t] = l
        for b, y in alt.items(): adlar.append(b); yaz("k-" + b, y)
    G = 24
    for g in range(0, N, G):
        p = satir[g:g + G]; ur = list(dict.fromkeys(r["url"] for r in p))
        yaz(f"p-{g // G}", {"s": [[u, sayfa[u]["baslik"], sayfa[u]["tarih"] or "", sayfa[u]["tur"]] for u in ur], "p": [[ur.index(r["url"]), r["metin"]] for r in p]})
    ust = {"surum": surum, "tarih": time.strftime("%Y-%m-%dT%H:%M"), "sayfa": len(sayfa), "parca": N, "grup": G, "kova": adlar, "azami": round(math.log(1 + N + .5), 2)}
    (cikis / "dizin.yeni").write_text(json.dumps(ust, separators=(",", ":")), encoding="utf-8"); (cikis / "dizin.yeni").replace(cikis / "dizin.json")
    for e in sorted(x for x in cikis.iterdir() if x.is_dir() and re.fullmatch(r"\d{12}", x.name))[:-2]: shutil.rmtree(e)   # açık sayfalar için bir önceki sürüm kalır
    print(f"dizin: {len(sayfa)} sayfa, {N} parça, {len(ters)} kök, {sum(f.stat().st_size for f in d.iterdir()) / 1e6:.1f} MB")

if __name__ == "__main__": calis(sys.argv[1] if len(sys.argv) > 1 else ortak.BURASI.parent / "yayin/bellek")
