#!/usr/bin/env python3
"""İDÜ sayfalarından son duyuruları alır, kaynak sayfalar değiştiyse haber verir.

Kurulum (bir kez):  pip install playwright && playwright install chromium
Elle çalıştırma:    python3 araclar/guncelle.py
Her sabah 06.17:    17 6 * * * cd /yol/idu-asistan && python3 araclar/guncelle.py >> guncelle.log 2>&1

Duyuru alınamazsa eldeki duyurular korunur; asistan hiçbir zaman boş kalmaz.
"""
import datetime, hashlib, json, pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright

K = pathlib.Path(__file__).resolve().parent.parent
BILGI, IZ = K / "kaynak/bilgi.json", K / "kaynak/sayfa-izleri.json"
DUYURU = ["https://oidb.idu.edu.tr/", "https://sksdb.idu.edu.tr/"]
AL = r"""() => [...document.querySelectorAll('body *')].map(e => [e, (e.innerText || '').trim().replace(/\s+/g, ' ')])
  .filter(([e, t]) => /^\d\d\.\d\d\.20\d\d ?\S.{8,}/.test(t) && t.length < 320
    && ![...e.children].some(c => /^\d\d\.\d\d\.20\d\d ?\S/.test((c.innerText || '').trim().replace(/\s+/g, ' '))))
  .map(([e, t]) => t)"""

def baslik(s):  # TAMAMI BÜYÜK yazılmış başlıkları okunur hale getir
    if s != s.replace("i", "İ").upper(): return s
    k = s.replace("İ", "i").replace("I", "ı").lower()
    return ("İ" if k[0] == "i" else k[0].upper()) + k[1:]

def yaz(yol, d):
    o = []
    for a, v in d.items():
        if isinstance(v, list) and v and isinstance(v[0], (dict, list)):
            o.append(f" {json.dumps(a)}: [\n" + ",\n".join("  " + json.dumps(x, ensure_ascii=False) for x in v) + "\n ]")
        else: o.append(f" {json.dumps(a)}: {json.dumps(v, ensure_ascii=False)}")
    gecici = yol.with_suffix(".yeni"); gecici.write_text("{\n" + ",\n".join(o) + "\n}\n", encoding="utf-8"); gecici.replace(yol)

def main(adresler):
    bilgi = json.loads(BILGI.read_text(encoding="utf-8"))
    izler = json.loads(IZ.read_text(encoding="utf-8")) if IZ.exists() else {}
    yeni, basarisiz, degisen = [], [], []
    with sync_playwright() as p:
        t = p.chromium.launch(); s = t.new_page()
        def ac(u):
            s.goto(u, timeout=30000, wait_until="domcontentloaded"); s.wait_for_timeout(3000)
        for u in adresler:
            try:
                ac(u); bulunan = s.evaluate(AL)
                if not bulunan: raise RuntimeError("duyuru bulunamadı")
                for x in bulunan:
                    g, a, y = x[:10].split("."); yeni.append([f"{y}-{a}-{g}", baslik(x[10:].strip()), u])
            except Exception as h:
                basarisiz.append(u); print("alınamadı:", u, str(h).splitlines()[0])
                yeni += [d for d in bilgi["duyurular"] if d[2] == u]
        if adresler == DUYURU:
            for u in sorted({m["n"][1] for m in bilgi["maddeler"] if "page=" in m.get("n", ["", ""])[1]} | {bilgi["takvim_kaynak"][1]}):
                try:
                    ac(u); iz = hashlib.sha256(re.sub(r"\s+", " ", s.inner_text("body")).encode()).hexdigest()[:16]
                    if izler.get(u, iz) != iz: degisen.append(u)
                    izler[u] = iz
                except Exception as h: print("bakılamadı:", u, str(h).splitlines()[0])
        t.close()
    bilgi["duyurular"] = [list(x) for x in sorted({tuple(d) for d in yeni}, reverse=True)][:12] or bilgi["duyurular"]
    if len(basarisiz) < len(adresler): bilgi["guncelleme"] = datetime.date.today().isoformat()
    yaz(BILGI, bilgi); IZ.write_text(json.dumps(izler, indent=1), encoding="utf-8")
    subprocess.run([sys.executable, str(K / "araclar/derle.py")], check=True)
    print(datetime.datetime.now().strftime("%d.%m.%Y %H:%M"), len(bilgi["duyurular"]), "duyuru")
    for u in degisen: print("BU SAYFA DEĞİŞTİ, yanıtı gözden geçirin:", u)

if __name__ == "__main__": main(sys.argv[1:] or DUYURU)
