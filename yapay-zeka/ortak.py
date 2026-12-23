"""Tarayıcı ile sunucunun ortak parçaları: ayarlar, veritabanı, arama."""
import json, math, os, pathlib, re, sqlite3, datetime
import httpx, numpy as np

BURASI = pathlib.Path(__file__).resolve().parent
AYAR_YOLU = pathlib.Path(os.environ.get("IDIL_AYAR", BURASI / "ayar.json"))
AYAR = json.loads(AYAR_YOLU.read_text(encoding="utf-8"))

def baglan():
    v = sqlite3.connect(AYAR_YOLU.parent / AYAR["veritabani"], timeout=30)
    v.row_factory = sqlite3.Row
    v.executescript("""
    PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS sayfa(url TEXT PRIMARY KEY, tur TEXT, baslik TEXT, metin TEXT, tarih TEXT, iz TEXT, ilk TEXT, son TEXT, hata INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS kuyruk(url TEXT PRIMARY KEY, eklendi TEXT);
    CREATE TABLE IF NOT EXISTS tiklanan(anahtar TEXT PRIMARY KEY, url TEXT);
    CREATE TABLE IF NOT EXISTS bilgi(ad TEXT PRIMARY KEY, deger TEXT);
    CREATE TABLE IF NOT EXISTS parca(id INTEGER PRIMARY KEY, url TEXT REFERENCES sayfa(url) ON DELETE CASCADE, metin TEXT, vektor BLOB);
    CREATE INDEX IF NOT EXISTS parca_url ON parca(url);
    CREATE VIRTUAL TABLE IF NOT EXISTS ara USING fts5(baslik, metin, tokenize='unicode61 remove_diacritics 0');
    """)
    return v

def simdi(): return datetime.datetime.now().isoformat(timespec="seconds")

KATLA = str.maketrans("çğıöşüâîû", "cgiosuaiu")
def katla(s): return s.replace("İ", "i").replace("I", "ı").lower().translate(KATLA)
DUR = set("bir bu su o ve ile de da ki mi mu misin musun icin gibi ben sen biz siz bana beni benim var yok ne nasil nedir neler nelerdir nerede nereden nereye hangi kim kac acaba lutfen peki ya ama cok daha en her olarak olan olur zaman istiyorum lazim gerek hakkinda bilgi universite universitesi izmir demokrasi idu hocam merhaba".split())
EK = "lerimizin larimizin lerinden larindan lerimiz larimiz lerinin larinin lerine larina lerini larini lerin larin leri lari sinin sinda sinde ndan nden ler lar inin unun inda inde unda ini unu ina ine una dan den tan ten nin nun im um in un si su yi yu ya ye da de ta te i u a e".split()
def govde(k):
    for _ in range(2):
        for e in EK:
            if len(k) - len(e) >= 4 and k.endswith(e): k = k[:-len(e)]; break
    return k
def kelimeler(s): return re.findall(r"[a-z0-9]+", re.sub(r"['’]\w+", " ", katla(s)))
def govdele(s): return " ".join(govde(k) for k in kelimeler(s))

def bol(metin, boy=900):
    """Metni satır ve cümle sınırlarından, bir önceki parçanın sonunu tekrar ederek böler."""
    par, son = [], ""
    for s in re.split(r"\n+", metin):
        for c in ([s] if len(s) <= boy else re.split(r"(?<=[.!?;])\s+", s)):
            while len(c) > boy: par.append((son + "\n" + c[:boy]).strip()); son, c = "", c[boy:]
            if son and len(son) + len(c) > boy: par.append(son); son = son[-140:].split(" ", 1)[-1]
            son = (son + "\n" + c).strip()
    if son: par.append(son)
    return par

MADDE = re.compile(r"^\s*((?:(?:EK|GEÇİCİ|Ek|Geçici)\s+)?(?:MADDE|Madde)\s*\d+(?:\s*/\s*[A-ZÇĞİÖŞÜ])?)\s*[-–—:.(]", re.M)
def mevzuat_mi(m): return len(MADDE.findall(m)) >= 5
def madde_bol(metin, boy=1100):
    """Mevzuatı maddelerine ayırır; her parçanın başında madde numarası ve başlığı durur."""
    yer = [x.start() for x in MADDE.finditer(metin)]; par, bas_y = [], []
    for y in yer:                                       # maddenin başlığı kendisinden önceki kısa satırdır
        o = metin[:y].rstrip("\n"); s = o[o.rfind("\n") + 1:].strip()
        bas_y.append((len(o) - len(o[o.rfind("\n") + 1:]), s.rstrip(':')) if 3 < len(s) < 110 and not re.search(r"[.;,]$", s) else (y, ""))
    if bas_y and bas_y[0][0] > 40: par += bol(metin[:bas_y[0][0]], boy)
    for i, (b, ad) in enumerate(bas_y):
        son = bas_y[i + 1][0] if i + 1 < len(bas_y) else len(metin); g = metin[yer[i]:max(son, yer[i] + 1)].strip()
        no = MADDE.match(metin[yer[i]:]); no = no[1] if no else ""
        if not g: continue
        et = f"{no}{' – ' + ad if ad else ''}"
        for j, p in enumerate(bol(g, boy)): par.append((et + (" (devamı)" if j else "") + "\n" + p) if ad or j else p)
    return par

def gom(metinler, sorgu=False):
    """Anlam vektörleri. Gömme modeli yoksa None döner; arama kelimelerle sürer."""
    if not AYAR.get("gomme_modeli") or not metinler: return None
    if len(metinler) > 48:                              # uzun kanunlar parça parça gönderilir
        d = [gom(metinler[i:i + 48]) for i in range(0, len(metinler), 48)]
        return None if any(x is None for x in d) else np.vstack(d)
    try:
        r = httpx.post(AYAR["ollama"] + "/api/embed", json={"model": AYAR["gomme_modeli"], "input": metinler, "keep_alive": "24h"}, timeout=8 if sorgu else 180)
        r.raise_for_status(); a = np.asarray(r.json()["embeddings"], dtype=np.float32)
        return a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)
    except Exception as h:
        if not sorgu: print("  anlam vektörü alınamadı:", type(h).__name__)
        return None

def dizinle(v, url):
    s = v.execute("SELECT * FROM sayfa WHERE url=?", (url,)).fetchone()
    par = (madde_bol(s["metin"]) if s["tur"] == "belge" and mevzuat_mi(s["metin"]) else bol(temizle(v, s))) or [""]
    bas = s["baslik"] + (f" ({s['tarih']})" if s["tarih"] else "")
    vek = gom([bas + "\n" + p for p in par])
    with v:
        sil_parca(v, url)
        for i, p in enumerate(par):
            n = v.execute("INSERT INTO parca(url,metin,vektor) VALUES(?,?,?)", (url, p, vek[i].tobytes() if vek is not None else None)).lastrowid
            v.execute("INSERT INTO ara(rowid,baslik,metin) VALUES(?,?,?)", (n, govdele(s["baslik"]), govdele(p)))

def sil_parca(v, url):
    v.execute("DELETE FROM ara WHERE rowid IN (SELECT id FROM parca WHERE url=?)", (url,)); v.execute("DELETE FROM parca WHERE url=?", (url,))

_kalip = {}
def temizle(v, s):
    """Aynı sitede sayfaların çoğunda geçen satırları (menü, altbilgi) atar."""
    if s["tur"] in ("belge", "sss"): return s["metin"]
    ev = re.match(r"https?://[^/]+", s["url"]).group(0)
    if ev not in _kalip:
        say, n = {}, 0
        for r in v.execute("SELECT metin FROM sayfa WHERE url LIKE ? AND tur NOT IN ('belge','sss') LIMIT 400", (ev + "/%",)):
            n += 1
            for x in set(r["metin"].split("\n")): say[x] = say.get(x, 0) + 1
        _kalip[ev] = {x for x, k in say.items() if n >= 6 and k > n * .5}
    return "\n".join(x for x in s["metin"].split("\n") if x not in _kalip[ev])

# İngilizce soruların Türkçe kaynaklarda da bulunması için terim karşılıkları (anlam aramasına ek)
SOZLUK = {"final": "final yarıyıl sonu sınavı", "midterm": "vize ara sınav", "exam": "sınav", "resit": "bütünleme", "make-up": "mazeret bütünleme", "retake": "bütünleme", "registration": "kayıt", "register": "kayıt", "enrol": "kayıt", "course": "ders", "attendance": "devam", "absence": "devamsızlık", "scholarship": "burs", "tuition": "öğrenim ücreti", "fee": "ücret", "dormitory": "yurt", "accommodation": "yurt", "cafeteria": "yemekhane yemek", "food": "yemek", "library": "kütüphane", "thesis": "tez", "master": "yüksek lisans", "phd": "doktora", "doctora": "doktora", "graduate": "lisansüstü", "undergraduate": "lisans", "bachelor": "lisans", "associate": "ön lisans", "internship": "staj", "transfer": "yatay geçiş", "double major": "çift ana dal", "minor": "yan dal", "diploma": "diploma", "certificate": "belge", "transcript": "transkript", "graduation": "mezuniyet", "exempt": "muafiyet", "regulation": "yönetmelik", "directive": "yönerge", "law": "hukuk kanun", "discipline": "disiplin", "faculty": "fakülte", "department": "bölüm", "engineering": "mühendislik", "medicine": "tıp", "dentistry": "diş hekimliği", "nursing": "hemşirelik", "architecture": "mimarlık", "education": "eğitim", "health": "sağlık", "insurance": "sigorta", "professor": "öğretim üyesi", "lecturer": "öğretim", "staff": "personel", "dean": "dekan", "rector": "rektör", "head": "başkan", "advisor": "danışman", "supervisor": "danışman", "grade": "not", "appeal": "itiraz", "objection": "itiraz", "freeze": "kayıt dondurma", "suspend": "kayıt dondurma", "announcement": "duyuru", "deadline": "son başvuru", "application": "başvuru", "apply": "başvuru", "foreign": "yabancı uyruklu", "international": "uluslararası yabancı", "exchange": "değişim", "campus": "yerleşke kampüs", "bus": "otobüs", "club": "topluluk", "student": "öğrenci", "summer school": "yaz okulu", "preparatory": "hazırlık", "language": "dil", "seminar": "seminer", "conference": "konferans", "event": "etkinlik", "maximum": "azami", "duration": "süre", "semester": "yarıyıl", "grant": "hibe", "amount": "miktar tutar", "month": "ay aylık", "borrow": "ödünç", "book": "kitap", "loan": "ödünç", "year": "yıl", "week": "hafta haftalık", "hour": "saat", "price": "ücret", "gym": "fitness spor", "sport": "spor", "founded": "kuruldu kuruluş", "establish": "kuruldu kuruluş", "history": "tarihçe", "mission": "misyon", "vision": "vizyon", "phone": "telefon", "address": "adres", "contact": "iletişim", "secretary": "sekreter", "coordinator": "koordinatör", "disab": "engelli engelsiz", "blind": "görme engelli", "counsel": "danışmanlık psikolojik", "appointment": "randevu", "project": "proje", "research": "araştırma", "support": "destek", "limit": "limit üst", "schedule": "program", "timetable": "program", "panel": "panel", "artificial intelligence": "yapay zeka", "computer": "bilgisayar", "mathematics": "matematik", "psychology": "psikoloji", "economics": "iktisat", "business": "işletme", "fine arts": "güzel sanatlar", "vocational": "meslek", "vice": "yardımcı", "leave": "izin", "extend": "uzatma", "late": "gecik", "penalty": "ceza", "defend": "savunma", "defence": "savunma", "teaching": "öğretim", "open": "açık", "start": "başla", "center": "merkez", "centre": "merkez", "council": "konsey kurul", "senate": "senato", "quota": "kontenjan", "talent": "yetenek", "part-time": "kısmi zamanlı", "job": "iş"}
EN_DUR = set("the a an is are am was were be do does did can could may should would will i me my you your we our they it its this that there what when where which who how why much many long to of for in on at by from with about and or if have has had get need want please tell know any some".split())
def turkce_karsilik(s):
    h = " " + s.lower() + " "; return " ".join(t for e, t in SOZLUK.items() if re.search(r"\b" + re.escape(e), h))

class Arama:
    """Kelime araması ile anlam aramasını birleştirir."""
    def __init__(self): self.surum = None; self.idler = np.zeros(0, int); self.M = None
    def yukle(self, v):
        s = tuple(v.execute("SELECT count(vektor), coalesce(max(id),0), count(*) FROM parca").fetchone())
        if s == self.surum: return
        r = v.execute("SELECT id, vektor FROM parca WHERE vektor IS NOT NULL").fetchall()
        boy = {len(x["vektor"]) for x in r}
        if len(boy) == 1: self.idler = np.array([x["id"] for x in r]); self.M = np.frombuffer(b"".join(x["vektor"] for x in r), dtype=np.float32).reshape(len(r), -1)
        else: self.M = None
        self.surum = s
    def bul(self, v, soru, n=7, onceki="", dil="tr"):
        ing = dil == "en"
        self.yukle(v); puan, kel_n = {}, 0
        kel = [govde(k) for k in kelimeler(soru) if k not in DUR and len(k) > 1]
        if onceki and len(kel) < 3: kel += [govde(k) for k in kelimeler(onceki) if k not in DUR and len(k) > 1]
        if ing:
            s2 = soru + (" " + onceki if onceki and len(soru.split()) < 6 else "")
            tk = list(dict.fromkeys(govde(k) for k in kelimeler(turkce_karsilik(s2)))); kel = [k for k in kel if k not in EN_DUR]
        kel = list(dict.fromkeys(kel))
        for liste in ([kel, tk] if ing else [kel]):       # İngilizcede özgün sözcükler ve Türkçe karşılıkları ayrı aranır
            if not liste: continue
            q = " OR ".join(f'"{k}"*' if len(k) > 3 else f'"{k}"' for k in liste)
            for i, r in enumerate(v.execute("SELECT rowid FROM ara WHERE ara MATCH ? ORDER BY bm25(ara, 4.0, 1.0) LIMIT 60", (q,))): puan[r[0]] = max(puan.get(r[0], 0), 1 / (20 + i)); kel_n += 1
        yakin = 0.0
        if self.M is not None:
            w = gom([(onceki + " " if onceki and len(kel) < 6 else "") + soru], True)
            if w is not None and w.shape[1] == self.M.shape[1]:
                b = self.M @ w[0]; yakin = float(b.max())
                for i, j in enumerate(np.argsort(-b)[:40]): puan[int(self.idler[j])] = puan.get(int(self.idler[j]), 0) + 1 / (20 + i)
        if not puan or (not kel_n and yakin < .45): return []
        isr = ",".join("?" * len(puan)); bugun = datetime.date.today(); cik = []
        for r in v.execute(f"SELECT p.id,p.metin,p.url,s.baslik,s.tarih,s.tur FROM parca p JOIN sayfa s ON s.url=p.url WHERE p.id IN ({isr})", list(puan)):
            x = dict(r); k = puan[x["id"]]
            govd = set(govdele(x["baslik"] + " " + x["metin"]).split()); k *= .6 + .8 * max(len(set(L) & govd) / max(1, len(L)) for L in ([kel, tk] if ing else [kel]))
            if x["tur"] == "sss": k *= 1.25 if ("#en-" in x["url"]) == ing else .35 if not ing else .8
            if x["tarih"]:
                try: g = (bugun - datetime.date.fromisoformat(x["tarih"])).days; k *= 1 if "gov.tr" in x["url"] else 1.15 if g < 45 else 1 if g < 250 else .6
                except ValueError: pass
            x["puan"] = k; cik.append(x)
        cik.sort(key=lambda x: -x["puan"]); son, say = [], {}
        for x in cik:
            if ing and "#en-" in x["url"]:                 # hazır İngilizce yanıtlar özgün Türkçe kaynaklara yer bıraksın
                if say.get("en", 0) >= 3: continue
                say["en"] = say.get("en", 0) + 1
            if say.get(x["url"], 0) < (3 if x["tur"] == "belge" else 2) and x["puan"] > cik[0]["puan"] * .3: say[x["url"]] = say.get(x["url"], 0) + 1; son.append(x)
            if len(son) == n: break
        return son
