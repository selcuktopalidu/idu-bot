#!/usr/bin/env python3
"""Taranan sayfalarda güncelliğini yitirmiş veya hatalı olabilecek yerleri arar.
IDIL_AYAR=yapay-zeka/ayar-dizin.json python3 araclar/site-denetim.py"""
import collections, datetime, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "yapay-zeka"))
from ortak import baglan, katla
v = baglan(); H = [dict(r) for r in v.execute("SELECT url,tur,baslik,metin,tarih FROM sayfa WHERE tur NOT IN ('sss','liste') AND url LIKE '%idu.edu.tr%'")]
S = [r for r in H if r["tur"] == "sayfa"]; D = [r for r in H if r["tur"] == "duyuru"]; B = [r for r in H if r["tur"] == "belge"]
ev = lambda u: re.sub(r"https?://", "", u).split(".")[0]; bas = lambda t: print("\n### " + t)
print("sayfa", len(S), "duyuru", len(D), "belge", len(B))

bas("GÜN TARİH UYUŞMAZLIĞI")
AY = "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık".split(); GUN = "pazartesi salı çarşamba perşembe cuma cumartesi pazar".split(); n = 0
kucuk = lambda s: s.replace("İ", "i").replace("I", "ı").lower()
for r in D + S + B:
    for m in re.finditer(r"(?<![\d.–-])(\d{1,2})\s+(" + "|".join(AY) + r")\s+(20\d\d)[ ,()]{1,3}(" + "|".join(GUN) + r")\b", kucuk(r["metin"])):
        try: g = GUN[datetime.date(int(m[3]), AY.index(m[2]) + 1, int(m[1])).weekday()]
        except ValueError: g = "böyle bir tarih yok"
        if g != m[4] and int(m[3]) >= 2026 and n < 60: n += 1; print("-", m[0], "| doğrusu", g, "|", r["tur"], r["tarih"], r["baslik"][:70], r["url"])

bas("ROL ÇELİŞKİLERİ (canlı sayfalar)")
AD = re.compile(r"(?:(?:Prof|Doç|Dr|Öğr|Arş|Üyesi|Gör)[. ]+)+(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]*\.? )*[A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ]+(?: [A-ZÇĞİÖŞÜ]{2,}){0,2}")
ROL = re.compile(r"^(dekan( v\.?| vekili)?|mudur( v\.?| vekili)?|bolum baskani|fakulte sekreteri|yuksekokul sekreteri|enstitu sekreteri|rektor|genel sekreter|daire baskani|koordinator)$")
c = collections.defaultdict(lambda: collections.defaultdict(set))
for r in S:
    L = [x.strip() for x in r["metin"].split("\n") if x.strip()]
    for i, x in enumerate(L):
        k = katla(x).strip(" :.")
        if not ROL.match(k): continue
        for j in (i - 1, i + 1):
            if 0 <= j < len(L) and len(L[j]) < 70 and AD.search(L[j]): c[(ev(r["url"]), re.sub(r" v\.?$| vekili$", "", k))][katla(AD.search(L[j])[0])].add(r["url"]); break
    if re.search(r"(dekan|müdür|başkan|rektör)[ıiuü]?n? mesaj", kucuk(r["baslik"])):
        a = [AD.search(x)[0] for x in L if len(x) < 70 and AD.search(x)]
        if a: print("MESAJ", ev(r["url"]), r["baslik"][:40], a[-1], r["url"])
for (e, k), a in sorted(c.items()):
    if len(a) > 1 and k != "bolum baskani": print("-", e, k, "|", " ; ".join(f"{x} <{sorted(u)[0]}> x{len(u)}" for x, u in a.items()))

bas("ESKİ REKTÖR ADLARI (tarihsiz sayfalarda)")
for r in S:
    for m in re.finditer(r"[^\n]{0,60}(Tunçsiper|TUNÇSİPER)[^\n]{0,60}", r["metin"]): print("-", r["baslik"][:60], "|", m[0].strip(), "|", r["url"]); break

bas("ESKİ YIL (sayfadaki en yeni yıl geride)")
for r in S:
    y = [int(x) for x in re.findall(r"\b(20[12]\d)\b", r["baslik"] + "\n" + r["metin"])]
    if y and max(y) < 2026 and re.search(r"program|takvim|plan|ücret|harç|kontenjan|sınav|kurul|komisyon|kadro|personel|kılavuz|başvuru|rapor|istatistik|sayı|hedef|organizasyon|menü|ders", kucuk(r["baslik"])): print("-", max(y), r["baslik"][:75], "|", len(r["metin"]), "|", r["url"])

bas("BOŞ VEYA HAZIRLANAN")
for r in S:
    m = re.search(r"[^\n]{0,50}(lorem ipsum|yapım aşamasında|hazırlanıyor|hazırlanmaktadır|yakında eklenecek|güncellenecektir|güncellenmektedir|içerik girilecek|under construction|coming soon|deneme sayfa)[^\n]{0,50}", r["metin"], re.I)
    if m: print("-", r["baslik"][:60], "|", m[0].strip(), "|", r["url"])
k = [r for r in S if len(re.sub(r"\s+", "", r["metin"])) < 45]; print("çok kısa sayfa sayısı", len(k)); [print("  .", r["baslik"][:60], "|", r["metin"].strip().replace("\n", " / ")[:60], "|", r["url"]) for r in k[:60]]

bas("GELECEK VEYA BOZUK TARİH")
bugun = datetime.date.today().isoformat()
for r in D:
    if r["tarih"] and r["tarih"] > bugun: print("- ileri tarihli duyuru", r["tarih"], r["baslik"][:80], r["url"])
for r in D + S:
    for m in re.finditer(r"[^\n]{0,40}\b(20[3-9]\d|2[1-9]\d\d|202\d-20(?:1\d|2[0-4]))\s*(yılı|eğitim|akademik|güz|bahar)[^\n]{0,30}", r["metin"], re.I): print("- tuhaf yıl", m[0].strip()[:110], "|", r["tur"], r["url"]); break

bas("KAPANMIŞ KURUM VE ESKİ ADLAR")
for ad, p in (("Başbakanlık", r"\bBaşbakanlı[kğ]"), ("Kalkınma Bakanlığı", r"Kalkınma Bakanlığı"), ("Gençlik ve Spor/ÖYP", r"\bÖYP\b"), ("Fen/Sosyal Bilimler Enstitüsü Müdürlüğü", r"(Fen|Sosyal|Sağlık) Bilimleri? Enstitüsü"), ("Orman ve Su İşleri", r"Orman ve Su İşleri"), ("Maliye Bakanlığı", r"\bMaliye Bakanlığı"), ("UBYS/OBS eski", r"proliz|obs\.idu"), ("MERNİS eski", r"Bakanlar Kurulu")):
    a = [r for r in S if re.search(p, r["metin"])]; print("-", ad, len(a)); [print("   ", r["baslik"][:55], "|", re.search(r"[^\n]{0,50}" + p + r"[^\n]{0,40}", r["metin"])[0].strip(), "|", r["url"]) for r in a[:12]]

bas("YAZIM (seyrek ama çok geçen bir söze bir harf uzak)")
say, yer = collections.Counter(), {}
for r in S + D:
    for w in set(re.findall(r"[a-zçğıöşü]{6,}", kucuk(re.sub(r"\S+[@/]\S+", " ", r["baslik"] + "\n" + r["metin"])))): say[w] += 1; yer.setdefault(w, r)
sik = {w for w, a in say.items() if a > 60}; kom = collections.defaultdict(set)
for w in sik:
    for i in range(len(w)): kom[w[:i] + w[i + 1:]].add(w)
def yakin(w):
    y = set(kom.get(w, ()))
    for i in range(len(w)):
        s = w[:i] + w[i + 1:]
        if s in sik: y.add(s)
        for x in kom.get(s, ()):
            if len(x) == len(w) and (sum(a != b for a, b in zip(x, w)) == 1 or sorted(x) == sorted(w)): y.add(x)
    return y
A = []
for w, a in say.items():
    if a > 6 or w in sik: continue
    for x in yakin(w):
        if x[:3] == w[:3] or x[-3:] == w[-3:]:
            f = next((i for i, (p, q) in enumerate(zip(w, x)) if p != q), min(len(w), len(x)))
            if f < min(len(w), len(x)) - 3 and say[x] > 60 * a: A.append((say[x] / a, w, x, a)); break
A.sort(reverse=True); print(len(A)); [print(f"{w}>{x} x{a} {yer[w]['tur'][0]} {yer[w]['url'].replace('https://','').replace('idu.edu.tr/','')}") for _, w, x, a in A[:330]]
bas("BİLİNEN YANLIŞLAR")
for p in "yanlız herkez birşey herşey hiçbirşey şöför kordinat kordinas proğram döküman orjinal insiyatif müracat ünversite üniverste üniversitemz ögrenci öğreci demokrasİ' laboratuar labaratuvar ekip man tesfik teşfik egitim fakultesi yüksekokolu akedemik akadamik bilgisyar müfredad kayıd şart name süpriz tiyotro kirbit uluslarası uluslarası uluslar arası".split():
    a = [r for r in S + D if re.search(r"\b" + re.escape(p), kucuk(r["baslik"] + " " + r["metin"]))]
    if a: print("-", p, len(a), "|", " , ".join(r["url"] for r in a[:4]))
bas("BAŞLIKTA AYNI SAYFADA FARKLI YIL")
for r in D:
    b = set(re.findall(r"20\d\d-20\d\d", r["baslik"].replace("–", "-"))); m = set(re.findall(r"20\d\d-20\d\d", r["metin"].replace("–", "-")))
    if b and m and not b & m and (r["tarih"] or "") > "2026-06": print("-", b, m, r["tarih"], r["baslik"][:80], r["url"])

# araclar/denetim-bak.txt: "adres parçası | aranacak ifade" satırları için çevresindeki metni yazar
f = pathlib.Path(__file__).with_name("denetim-bak.txt")
if f.exists():
    bas("BAKILACAK YERLER")
    for l in f.read_text(encoding="utf-8").splitlines():
        if "|" not in l: continue
        a, p = (x.strip() for x in l.split("|", 1)); R = [r for r in H if a == "*" or r["url"].endswith(a) or (a[-1] == "*" and a[:-1] in r["url"])]
        print(f"\n[{a} | {p}] {len(R)}"); n = 0
        for r in R:
            if p.isdigit(): print(r["baslik"], "|", r["tarih"], "|", r["url"], "\n", r["metin"][:int(p)].replace("\n", " / ")); continue
            for m in re.finditer(r"[^\n]{0,90}(?:" + p + r")[^\n]{0,110}", r["baslik"] + "\n" + r["metin"], re.I):
                n += 1; print("  >", m[0].strip(), "|", r["url"] if a == "*" or a[-1] == "*" else "")
                break
            if n > 14: break

bas("UNVAN UYUŞMAZLIĞI")
UN = re.compile(r"(Prof\.? ?Dr\.?|Doç\.? ?Dr\.?|Dr\.? ?Öğr\.? ?Üyesi|Öğr\.? ?Gör\.? ?Dr\.?|Öğr\.? ?Gör\.?|Arş\.? ?Gör\.? ?Dr\.?|Arş\.? ?Gör\.?)[ \t]+((?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+|[A-ZÇĞİÖŞÜ]{2,})(?:[ \t]+(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+|[A-ZÇĞİÖŞÜ]{2,})){1,3})")
SAY = re.compile(r"kurul|komisyon|yönetim|kadro|personel|koordinatör|başkan|dekan|müdür|ekip|üyeler|temsilci")
c = collections.defaultdict(lambda: collections.defaultdict(list))
for r in S:
    b = kucuk(r["baslik"])
    if not SAY.search(b) or "english" in b or re.search(r"rapor|proje|karar|tutanak|yönetmeli|yönerge", b): continue
    for m in UN.finditer(r["metin"]):
        c[" ".join(katla(m[2]).split())][re.sub(r"[ .]", "", katla(m[1]))].append((r["baslik"], r["url"], m[2]))
for ad, a in sorted(c.items()):
    if len(a) > 1:
        for u, l in a.items():
            for p, q, z in dict.fromkeys(l): print("UU\t" + "\t".join((ad, z.replace("\t", " "), u, p, q)))

bas("BOŞ SAYFA KONTROLÜ")
import httpx
for r in k:
    if not re.search("agizdis|eduroam|uzem", r["url"]): continue
    try:
        h = httpx.get(r["url"], follow_redirects=True, timeout=40, verify=False).text
        m = re.search(r"<article.*?</article>", h, re.S); a = m[0] if m else ""
        print("BB", len(re.findall(r"<(?:img|iframe|embed|object|video)", a)), len(re.findall(r"<a ", a)), len(re.sub(r"<[^>]+>|\\s", "", a)), bool(m), r["url"])
    except Exception as e: print("BB hata", e, r["url"])
