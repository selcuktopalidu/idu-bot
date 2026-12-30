#!/usr/bin/env python3
"""Taranan siteden, sunucusuz çalışan arama dizini üretir. Ekran kartı ve veritabanı gerekmez;
çıktı yalnızca .json dosyalarıdır ve herhangi bir web sunucusundan yayınlanır.

  IDIL_AYAR=ayar-dizin.json python3 dizin.py ../yayin/bellek
"""
import collections, datetime, hashlib, json, math, pathlib, re, shutil, sys, time
import ortak
from ortak import baglan, govde, kelimeler, DUR

# duyurunun yayımlandığı an, içindeki tarihlerle karışmasın
YAYIN = re.compile(r"^[ \t]*(\d{1,2} (Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık) 20\d\d|\d\d[./]\d\d[./]20\d\d)[ ,|-]*(\d\d[:.]\d\d([:.]\d\d)?)?[ \t]*$\n?", re.M | re.I)

def oncelik(u, r):                                     # eski rapor ve boş formlar güncel sayfaların önüne geçmesin
    if r["tur"] != "belge": return .75 if re.search(r"[?&]type=1(&|$)|detailType=news|//bulten\.", u) else 1
    if "mevzuat.gov.tr" in u: return .5
    a = ortak.katla(r["baslik"] + " " + u.rsplit("/", 1)[-1])
    return .5 if re.search(r"rapor|bidr|gorev tanim|_gt_|is akis|faaliyet", a) else .6 if re.search(r"form|dilekce|tutanak|beyan|\bkanun", a) else .85

CEP = re.compile(r"(?<![\d.])(?:\+?90|0)?[ \t]?\(?0?5[0-6]\d\)?[ \t-]?\d{3}[ \t-]?\d{2}[ \t-]?\d{2}(?!\d)")
OZELPOSTA = re.compile(r"[\w.+-]+@(?:gmail|hotmail|outlook|icloud|yahoo|yandex|windowslive|live|std\.idu)\.[\w. ]{2,7}\w", re.I)
AD = r"[A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü]+(?:[ \n]+[A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü]+){1,3}"
OGRENCI = re.compile(r"(?<!\d)[12]\d{7,10}(?!\d)[ |\n\t]*" + AD + r"|" + AD + r"\d{0,3}[ |\n\t]+[12]\d{7,10}(?!\d)")
def liste_mi(m): return len(set(OGRENCI.findall(m))) >= 3  # öğrenci adı ve numarası yazan liste: dizine hiç girmez
SIFREKURAL = re.compile(r"[^\n]*(?:T\.?C\.?[ ]?K[İIi]ML[İIi]K[ ]?(?:NO)?[ ]?[İIi]DU|(?<!\d)\d{11}[ ]?[İIi]DU@|varsay[ıi]lan [şs]ifre)[^\n]*", re.I)   # varsayılan şifre kuralı
def gizle(m): return SIFREKURAL.sub("", OZELPOSTA.sub("", CEP.sub("", m)))      # cep telefonu ve kişisel e-posta dizine girmez

def birlestir(m):                                          # PDF'te satır sonunda bölünen cümleler
    m = re.sub(r"\((\d+)\s*\n\s*(\d+)\)", r"(\1\2)", m)
    return re.sub(r"(?<![.:;!?\n])[ \t]*\n[ \t]*(?=[a-zçğıöşü(])(?![a-zçğıöşü0-9]{1,2}[).-])(?!\(\d+\) [A-ZÇĞİÖŞÜ])", " ", m)

UNVAN = {"profdr": (5, "Prof. Dr."), "docdr": (4, "Doç. Dr."), "drogruyesi": (3, "Dr. Öğr. Üyesi"), "ogrgordr": (2, "Öğr. Gör. Dr."), "arsgordr": (2, "Arş. Gör. Dr."), "ogrgor": (1, "Öğr. Gör."), "arsgor": (1, "Arş. Gör.")}
KISI = re.compile(r"(Prof\.? ?Dr\.?|Doç\.? ?Dr\.?|Dr\.? ?Öğr\.? ?Üyesi|Öğr\.? ?Gör\.? ?Dr\.?|Öğr\.? ?Gör\.?|Arş\.? ?Gör\.? ?Dr\.?|Arş\.? ?Gör\.?)[ \t]+((?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+|[A-ZÇĞİÖŞÜ]{2,})(?:[ \t]+(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+|[A-ZÇĞİÖŞÜ]{2,})){1,3})")

def unvanlar(v):                                           # unvanı sayfadan sayfaya değişen kişiler: kadro sayfasındaki en yüksek unvan geçerlidir
    kadro, hep = {}, collections.defaultdict(set)
    for r in v.execute("SELECT baslik,metin FROM sayfa WHERE tur='sayfa' AND url LIKE '%idu.edu.tr%'"):
        k = re.search(r"kadro|akademik personel", ortak.katla(r["baslik"]))
        for u, a in KISI.findall(r["metin"]):
            a = " ".join(ortak.katla(a).split()); u = UNVAN.get(re.sub(r"[ .]", "", ortak.katla(u)))
            if not u: continue
            hep[a].add(u[1])
            if k and u > kadro.get(a, (0, "")): kadro[a] = u
    return {a: u[1] for a, u in sorted(kadro.items()) if len(hep[a]) > 1}

ADSATIR = re.compile(r"^((?:(?:Prof|Doç|Dr|Öğr|Arş|Gör|Üyesi|Uzm|Av)(?![a-zçğıöşü])\.? ?)*)((?:[A-ZÇĞİÖŞÜ][a-zçğıöşüA-ZÇĞİÖŞÜ.-]+ ){1,3}[A-ZÇĞİÖŞÜ-]{2,})$")

def kisiler(v, unvan):                                     # kadro sayfalarından ad, birim, e-posta ve telefon rehberi
    k = {}
    for r in v.execute("SELECT url,baslik,metin FROM sayfa WHERE tur='sayfa' AND url LIKE '%idu.edu.tr%' ORDER BY url"):
        b = ortak.katla(r["baslik"])
        if not re.search(r"kadro|personel|yonetim|dekan|baskan|mudur", b) or "english" in b: continue
        L = [x.strip() for x in r["metin"].split("\n") if x.strip()]
        for i, x in enumerate(L):
            m = ADSATIR.match(x)
            if not m or re.search(r"(ABD|Bölüm|Fakülte|Kurul|Anabilim|Dalı|Üniversite|Daire|Komisyon|Koordinat|Enstitü|Yüksekokul|Merkez|TEKNİKER|SERVİS|AKADEMİK|PERSONEL)", x): continue
            blok = []
            for y in L[i + 1:i + 6]:
                if ADSATIR.match(y): break
                if not re.match(r"(YÖK|Google|ORCID|Scopus|Web of|-0$|Geri$|İleri$)", y) and len(y) < 110: blok.append(y)
            mail = any(re.search(r"@", y) for y in blok); ad = " ".join(ortak.katla(m[2]).split())
            if mail and not any(t[:4] in re.sub(r"[^a-z]", "", " ".join(y.split("@")[0].lower() for y in blok if "@" in y)) for t in ad.split() if len(t) > 1):
                blok = [y for y in blok if "@" not in y and not re.search(r"\d{3}[ -]?\d\d", y)]; mail = False       # başkasının adresi araya girmiş olabilir
            puan = (4 if mail else 0) + (1 if re.search("kadro|personel", b) else 0) + len(blok) * .1
            if not mail and not re.search(r"dekan|mudur|baskan|sekreter|koordinator|memur|sef|bashekim", ortak.katla(" ".join(blok))): continue
            if ad not in k or puan > k[ad][0]: k[ad] = (puan, [" ".join(((unvan.get(ad) or m[1].strip()) + " " + m[2]).split())] + blok[:5], r["baslik"], r["url"])
    return {a: list(x[1:]) for a, x in sorted(k.items())}

AYLAR = {a: i + 1 for i, a in enumerate("ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik".split())}
GUNAY = re.compile(r"(?<![\d.])(\d{1,2})(?:\s*(?:[-–,]|ve|ile)\s*(\d{1,2}))?\s+(" + "|".join(AYLAR) + r")\b(?:\s+(20\d\d))?|(?<!\d)(\d{1,2})[./](\d{1,2})[./](20\d\d)")
SAAT = re.compile(r"(?<![\d./])([01]?\d|2[0-3])[.:]([0-5]\d)(?![\d./]|\s*(?:tl|tarih))")
YER = re.compile(r"^(?:[-*•]\s*)?(?:yer|yeri|mekan|adres|salon|platform)\s*[:;]\s*(.{4,110})$", re.I | re.M)
SALON = re.compile(r"[^\n.;:]*?((?:Rektörlük|Uzundere|Kemalpaşa|Konak|Üçkuyular|Prof\. Dr\. Fuat Sezgin|Konferans|Mavi|Fuaye|Amfi|Derslik)[^\n;:]{0,70}?(?:Salonu|Alanı|Amfisi|Sahası|Merkezi|Atölyesi|Binası|Derslik[^\n]{0,12}))", re.M)
ETKIN = re.compile(r"seminer|konferans|soylesi|sergi|konser|panel|calistay|turnuva|senlik|atolye|webinar|sempozyum|kongre|toren|bulusma|bilim kafe|bilim cafe|tanitim gunu|kariyer gun|oryantasyon|gosteri|film|tiyatro|dinleti|bilgilendirme toplanti|etkinli|gunleri\b|festival|fuari\b")

MANSET = re.compile(r"^[ \t]*(.{6,110}?)[ \t]+(\d{1,2}) (" + "|".join("Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()) + r") (20\d\d)[’'](?:da|de|ta|te)\b.{0,20}$", re.M)      # birim sayfasının üstündeki kayan başlık

def etkinlikler(v, bugun=None):                            # duyurulardaki etkinliklerin günü, saati ve yeri; geçmişler yazılmaz
    bugun = bugun or datetime.date.today(); l, gor = [], set()
    for r in v.execute("SELECT url,baslik,tarih,metin FROM sayfa WHERE tur='duyuru' AND url LIKE '%idu.edu.tr%' AND tarih>? ORDER BY tarih DESC, url DESC", ((bugun - datetime.timedelta(120)).isoformat(),)):
        b = " ".join(r["baslik"].split()); kb = ortak.katla(b); ana = re.search(r"//www\.idu.*type=2(&|$)", r["url"])
        if len(b) < 10 or kb == "izmir demokrasi universitesi" or re.search(r"[?&]type=1(&|$)|detailType=news", r["url"]) or not (ana or ETKIN.search(kb)): continue
        if re.search(r"gerceklestirildi|duzenlendi|yapildi|sonuc|kabul|basladi|iptal|ertelen|alim|ilan|sinav|ders program|burs|teslim|kayit", kb): continue
        ilan = datetime.date.fromisoformat(r["tarih"][:10]); m = MANSET.sub(lambda x: x[0] if ortak.katla(x[1]).strip(" |") in kb else "", YAYIN.sub("", r["metin"], count=1))[:3000]; km = ortak.katla(m); g = []
        for x in GUNAY.finditer(km):
            if re.search(r"(son|basvuru|kayit)[^\n]{0,40}$", km[max(0, x.start() - 45):x.start()]) or re.match(r"[^\n]{0,25}(kadar|son)", km[x.end():]): continue
            try:
                y = int(x[4] or x[7] or 0); a = AYLAR.get(x[3]) or int(x[6]); d1 = int(x[1] or x[5]); d2 = int(x[2] or d1)
                if not y: y = ilan.year + (datetime.date(ilan.year, a, d1) < ilan - datetime.timedelta(20))
                bas, son = datetime.date(y, a, d1), datetime.date(y, a, d2)
            except (ValueError, TypeError): continue
            if ilan - datetime.timedelta(3) <= bas <= ilan + datetime.timedelta(150) and son >= bas:
                once, son2 = km[max(0, x.start() - 25):x.start()], km[x.end():x.end() + 45]
                dv = re.match(r"\s*(20\d\d)?\s*[-–]\s*\d{1,2}\s+[a-z]+", km[x.end():]) or x[2]
                gn = re.match(r"\W*(pazartesi|sali|carsamba|persembe|cumartesi|cuma|pazar)\b", son2); GN = ["pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi", "pazar"]
                if gn and GN.index(gn[1]) not in (bas.weekday(), son.weekday()) or not (x[4] or x[7] or gn or ana or dv): continue      # gün adı tutmuyorsa tarih yanlış okunmuştur
                p = 3 * bool(re.search(r"tarih\w*\s*[:;]?\s*$", once)) + 1.5 * bool(re.match(r"\W*(pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar)", son2)) + bool(SAAT.search(son2)) + 2 * bool(dv) - 2 * (x[0] in kb)
                g.append((bas, son, x.end(), p))
        if not g: continue
        sec = max(range(len(g)), key=lambda n: (g[n][3], -n)); bas, son, i, _ = g[sec]
        if sec and re.fullmatch(r"\W*(20\d\d)?\s*(\w+)?\s*[-–]\s*\d{1,2}\s+\w+(\s+20\d\d)?", km[g[sec - 1][2]:i]) and g[sec - 1][0] < bas: bas = g[sec - 1][0]
        for z in g[sec + 1:sec + 3]:                                   # "20 Nisan – 15 Mayıs"
            if re.fullmatch(r"\s*(20\d\d)?\s*[-–]\s*\d{1,2}\s+\w+(\s+20\d\d)?", km[i:z[2]]) and z[0] > son: son = z[0]
        if son < bugun or bas > bugun + datetime.timedelta(90): continue
        st = next((z for z in SAAT.finditer(km, i, i + 250) if 8 <= int(z[1]) <= 22), None) or re.search(r"saat\w*\s*[:;]?\s*(0?[89]|1\d|2[0-2])[.:]([0-5]\d)", km); yr = YER.search(m); yr = yr[1] if yr else (SALON.search(m) or ["", ""])[1]
        an = re.sub(r"\b(duzenlen\w+|gerceklestiril\w+|baslikli|davetlisiniz|konferansi\w*)\b|[^a-z0-9 ]", "", kb).strip()
        if an in gor: continue
        gor.add(an); l.append([bas.isoformat(), b[:150], r["url"], son.isoformat() if son > bas else "", f"{int(st[1]):02d}.{st[2]}" if st else "", " ".join((yr or "").split()).strip(" .,*")[:110]])
    for r in v.execute("SELECT url,metin FROM sayfa WHERE tur IN ('sayfa','duyuru') AND url LIKE '%idu.edu.tr%' AND metin LIKE '%' || ? || '%'", (str(bugun.year),)):
        for x in MANSET.finditer(r["metin"][:4000]):
            try: d = datetime.date(int(x[4]), AYLAR[ortak.katla(x[3])], int(x[2]))
            except ValueError: continue
            if bugun <= d <= bugun + datetime.timedelta(90) and re.search(ETKIN.pattern , ortak.katla(x[1])) and not any(y[1] == x[1].strip(" |-") for y in l): l.append([d.isoformat(), x[1].strip(" |-"), re.match(r"https?://[^/]+/", r["url"])[0], "", "", ""])
    l.sort(key=lambda x: (x[0], x[4], "//www." not in x[2])); tek = []
    for x in l:                                            # aynı etkinliği hem ana site hem fakülte duyurur
        k = {w[:6] for w in ortak.katla(x[1]).split() if len(w) > 4}
        if not any(y[0] == x[0] and (y[4] == x[4] or not x[4]) and len(k & {w[:6] for w in ortak.katla(y[1]).split() if len(w) > 4}) >= min(3, max(1, len(k))) for y in tek): tek.append(x)
    return [[x[0], re.sub(r" (Düzenlen\S*|Gerçekleştirilecek)$", "", x[1]), *x[2:], hashlib.md5(x[2].encode()).hexdigest()[:8]] for x in tek[:40]]

def ics(l):                                                # etkinliklerin takvim dosyası: bir gün ve bir saat önce hatırlatır
    k = lambda t: re.sub(r"([\\,;])", r"\\\1", t).replace("\n", "\\n"); T = lambda d: d.replace("-", "")
    def kat(x):                                            # satır en çok 75 bayt
        b, o = x.encode(), []
        while len(b) > 73:
            n = 73
            while b[n] & 0xC0 == 0x80: n -= 1
            o.append(b[:n]); b = b[n:]
        return "\r\n ".join(y.decode() for y in o + [b])
    c = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IDU//IDU Bot//TR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:İDÜ Etkinlikleri", "X-WR-TIMEZONE:Europe/Istanbul", "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H"]
    for g, ad, url, son, saat, yer, no in l:
        c += ["BEGIN:VEVENT", f"UID:{no}@idu-bot", "DTSTAMP:" + time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())]
        if saat and not son:                               # Türkiye bütün yıl UTC+3
            b = datetime.datetime.fromisoformat(g + "T" + saat.replace(".", ":")) - datetime.timedelta(hours=3); c += [f"DTSTART:{b:%Y%m%dT%H%M%SZ}", f"DTEND:{b + datetime.timedelta(hours=2):%Y%m%dT%H%M%SZ}"]; ALR = ["-P1D", "-PT1H"]
        else: c += ["DTSTART;VALUE=DATE:" + T(g), f"DTEND;VALUE=DATE:{datetime.date.fromisoformat(son or g) + datetime.timedelta(1):%Y%m%d}"]; ALR = ["-PT15H"]
        c += ["SUMMARY:" + k(ad)] + (["LOCATION:" + k(yer)] if yer else []) + ["DESCRIPTION:" + k((f"Başlangıç: {saat}\n" if saat else "") + "Duyuru: " + url), "URL:" + url]
        for a in ALR: c += ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + k(ad), "TRIGGER:" + a, "END:VALARM"]
        c.append("END:VEVENT")
    return "\r\n".join(kat(x) for x in c + ["END:VCALENDAR"]) + "\r\n"

def takvim_yaz(cikis, l):
    d = cikis / "etkinlik"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    for x in l: (d / (x[6] + ".ics")).write_bytes(ics([x]).encode())
    (cikis / "etkinlikler.ics").write_bytes(ics(l).encode()); (cikis / "etkinlik.json").write_text(json.dumps(l, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

def sonlar(v, kosul):                                      # her gece yenilenen "son duyurular" ve "etkinlikler"
    gor, l = set(), []
    for r in v.execute("SELECT url,baslik,tarih FROM sayfa WHERE tur='duyuru' AND tarih<=? AND tarih>'2000' ORDER BY tarih DESC, url DESC", (time.strftime("%Y-%m-%d"),)):
        b = " ".join(r["baslik"].split()); k = ortak.katla(b)
        if re.search(kosul, r["url"]) and len(b) > 9 and k != "izmir demokrasi universitesi" and k not in gor: gor.add(k); l.append([r["tarih"], b[:140], r["url"]])
        if len(l) == 8: break
    return l

def calis(cikis, v=None):
    v = v or baglan(); cikis = pathlib.Path(cikis); surum = time.strftime("%y%m%d%H%M%S"); d = cikis / surum; d.mkdir(parents=True)
    sayfa = {r["url"]: r for r in v.execute("SELECT url,baslik,tarih,tur FROM sayfa WHERE tur NOT IN ('sss','liste')")}
    satir = [{"url": r["url"], "metin": YAYIN.sub("", birlestir(r["metin"]) if sayfa[r["url"]]["tur"] == "belge" else r["metin"]).strip()} for r in v.execute("SELECT url,metin FROM parca ORDER BY url,id") if r["url"] in sayfa]
    listeler = {r["url"] for r in v.execute("SELECT url,metin FROM sayfa WHERE url LIKE '%idu.edu.tr%'") if liste_mi(r["metin"])}; print("öğrenci listesi olduğu için alınmayan:", len(listeler))
    sayfa = {u: r for u, r in sayfa.items() if u not in listeler}; satir = [{"url": r["url"], "metin": gizle(r["metin"]) if "idu.edu.tr" in r["url"] else r["metin"]} for r in satir if r["url"] not in listeler]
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
        yaz(f"p-{g // G}", {"s": [[u, sayfa[u]["baslik"], (sayfa[u]["tarih"] or "") if (sayfa[u]["tarih"] or "") <= time.strftime("%Y-%m-%d") else "", sayfa[u]["tur"]] for u in ur], "p": [[ur.index(r["url"]), r["metin"]] for r in p]})
    ilk, evler = {}, collections.defaultdict(list)            # birimlerin sayfa listesi: başlık, adres, ilk parça
    for i, r in enumerate(satir): ilk.setdefault(r["url"], i)
    for u, i in ilk.items():
        m = re.match(r"https?://([^./]+)\.idu\.edu\.tr", u)
        if m and sayfa[u]["tur"] == "sayfa" and "contb.aspx" not in u: evler[m[1]].append([sayfa[u]["baslik"], u, i])
    yaz("sayfalar", evler); yaz("kisiler", kisiler(v, unvanlar(v)))
    ust = {"surum": surum, "tarih": time.strftime("%Y-%m-%dT%H:%M"), "sayfa": len(sayfa), "parca": N, "grup": G, "unvan": unvanlar(v), "duyurular": sonlar(v, r"//www\.idu.*type=0(&|$)|//(oidb|sksdb)\..*detailType=announcement"), "etkinlikler": sonlar(v, r"//www\.idu.*type=2(&|$)"), "yaklasan": etkinlikler(v), "kova": adlar, "azami": round(math.log(1 + N + .5), 2)}
    takvim_yaz(cikis, ust["yaklasan"])
    (cikis / "dizin.yeni").write_text(json.dumps(ust, separators=(",", ":")), encoding="utf-8"); (cikis / "dizin.yeni").replace(cikis / "dizin.json")
    for e in sorted(x for x in cikis.iterdir() if x.is_dir() and re.fullmatch(r"\d{12}", x.name))[:-2]: shutil.rmtree(e)   # açık sayfalar için bir önceki sürüm kalır
    print("unvan farkı:", len(ust["unvan"])); [print("  ", *x) for x in ust["duyurular"] + ["-"] + ust["yaklasan"]]; print(f"dizin: {len(sayfa)} sayfa, {N} parça, {len(ters)} kök, {sum(f.stat().st_size for f in d.iterdir()) / 1e6:.1f} MB")

if __name__ == "__main__": calis(sys.argv[1] if len(sys.argv) > 1 else ortak.BURASI.parent / "yayin/bellek")
