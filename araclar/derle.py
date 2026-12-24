#!/usr/bin/env python3
"""kaynak/ klasöründen yayin/asistan.js dosyasını üretir.  Kullanım: python3 araclar/derle.py"""
import base64, json, pathlib
K = pathlib.Path(__file__).resolve().parent.parent
k, y = K / "kaynak", K / "yayin"
y.mkdir(exist_ok=True)
oku = lambda p: (k / p).read_text(encoding="utf-8")
bilgi = json.loads(oku("bilgi.json"))
en = json.loads(oku("bilgi-en.json")); T = {x["id"]: x for x in bilgi["takvim"]}
eksik = [i for i in T if i not in en["takvim"]]; assert not eksik, f"İngilizcesi eksik takvim: {eksik}"
B = {b[0]: b for b in bilgi["birimler"]}
bilgi["en"] = {"ad": bilgi["ad"], "ad_anlam": en["ad_anlam"], "takvim_kaynak": en["takvim_kaynak"], "takvim_not": en["takvim_not"], "oneriler": en["oneriler"], "maddeler": en["maddeler"], "duyurular": bilgi["duyurular"],
    "takvim": [{**x, "ad": en["takvim"][x["id"]], "d": {"Güz": "Fall", "Bahar": "Spring"}.get(x.get("d"), x.get("d"))} for x in bilgi["takvim"]],
    "birimler": [[v[0], B[k_][1], v[2], v[1]] for k_, v in en["birimler"].items() if k_ in B], "mevzuat": [[a, m[1]] for a, m in zip(en["mevzuat"], bilgi["mevzuat"], strict=True)]}
idler = [m["id"] for m in bilgi["maddeler"]]
assert len(idler) == len(set(idler)), "Aynı id iki kez kullanılmış"
for m in en["maddeler"]:
    for i in m.get("i", []): assert i in [x["id"] for x in en["maddeler"]], f'en {m["id"]}: "{i}" yok'
    for t in m.get("t", []): assert t == "*" or t in T, f'en {m["id"]}: "{t}" takvimde yok'
for m in bilgi["maddeler"]:
    for i in m.get("i", []): assert i in idler, f'{m["id"]}: "{i}" diye bir konu yok'
    for t in m.get("t", []): assert t == "*" or t in [x["id"] for x in bilgi["takvim"]], f'{m["id"]}: "{t}" takvimde yok'
yazi = ""
for ad, ar in (("temel", "U+0000-00FF,U+2000-206F"), ("ek", "U+0100-0130,U+0132-024F"), ("noktasiz", "U+0131")):
    b = base64.b64encode((k / f"yazi-{ad}.woff2").read_bytes()).decode()
    yazi += f'@font-face{{font-family:"Mona IDU";font-weight:200 900;font-stretch:75% 125%;font-display:swap;unicode-range:{ar};src:url(data:font/woff2;base64,{b}) format("woff2")}}'
js = oku("arayuz.js").replace("/*BILGI*/null", json.dumps(bilgi, ensure_ascii=False, separators=(",", ":"))).replace("/*YAZI*/''", json.dumps(yazi, ensure_ascii=False)).replace("/*CSS*/''", json.dumps(oku("arayuz.css"), ensure_ascii=False))
import re, ast
soz = ast.literal_eval(re.search(r"^SOZLUK = (\{.*\})$", (K / "yapay-zeka/ortak.py").read_text(encoding="utf-8"), re.M)[1])
ars = oku("arsiv.js").replace("/*SOZLUK*/{}", json.dumps(soz, ensure_ascii=False, separators=(",", ":")))
assert "(function (kok, yap)" in ars; ars = ars.replace("(function (kok, yap)", "var Arsiv;(function (kok, yap)").replace("else kok.Arsiv = yap();", "else Arsiv = yap();")
cikti = "/* İDÜ öğrenci asistanı. Selçuk Topal, selcuk.topal@idu.edu.tr. Yazı tipi: Mona Sans, SIL OFL 1.1 */\n(function(){var module;" + oku("motor.js") + "\n" + ars + "\n" + oku("maskot.js").split("if (typeof module")[0] + "\n" + oku("sahne.js") + "\n" + js + "\n})();\n"
(y / "asistan.js").write_text(cikti, encoding="utf-8")
(y / "bilgi.json").write_text(json.dumps(bilgi, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
simge = K / "logo/idu-bot-logo.svg"
if simge.exists(): (y / "logo.svg").write_text(simge.read_text(encoding="utf-8"), encoding="utf-8")
ADRES = "https://selcuktopalidu.github.io/idu-bot/"  # WhatsApp önizlemesi tam adres ister; bot taşınırsa burası değişir
BAS = '<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>İDÜ öğrenci asistanı</title>\n<meta name="description" content="İzmir Demokrasi Üniversitesi öğrenci asistanı">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="tr_TR">\n<meta property="og:site_name" content="İzmir Demokrasi Üniversitesi">\n<meta property="og:title" content="İDÜ Bot: Sorunu sor, yanıtını al">\n<meta property="og:description" content="Sınavlar, burslar, kayıt, yemekhane, etkinlikler. Resmî kaynağıyla, günün her saati.">\n<meta property="og:url" content="' + ADRES + '">\n<meta property="og:image" content="' + ADRES + 'paylas.jpg">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="İDÜ Bot">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" type="image/svg+xml" href="logo.svg">\n<meta name="theme-color" content="#0c1246">\n<style>html,body{margin:0;height:100%;background:#0c1246}</style>\n</head>\n<body>\n'
(y / "index.html").write_text(BAS + '<script src="asistan.js?v=' + __import__("hashlib").md5(cikti.encode()).hexdigest()[:8] + '" data-mod="sayfa" data-arsiv="bellek/"></script>\n</body>\n</html>\n', encoding="utf-8")
(K / "onizleme.html").write_text(BAS + '<script data-mod="sayfa">' + cikti.replace("</script", "<\\/script") + "</script>\n</body>\n</html>\n", encoding="utf-8")
print("tamam:", len(idler), "Türkçe,", len(en["maddeler"]), "İngilizce konu,", (y / "asistan.js").stat().st_size // 1024, "KB")
