import re,sys,time,json,io,zipfile,subprocess,collections,html
from urllib.parse import urljoin,urldefrag,urlparse
import httpx
H='eski.idu.edu.tr'; T0=time.time(); SURE=100*60
c=httpx.Client(verify=False,timeout=25,follow_redirects=True,headers={'User-Agent':'IDU-Bot tarayici'})
CEP=re.compile(r"(?<![\d.])(?:\+?90|0)?[ \t]?\(?0?5[0-6]\d\)?[ \t-]?\d{3}[ \t-]?\d{2}[ \t-]?\d{2}(?!\d)")
AD=r"[A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü]+(?:[ \n]+[A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü]+){1,3}"
OG=re.compile(r"(?<!\d)[12]\d{7,10}(?!\d)[ |\n\t]*"+AD+"|"+AD+r"\d{0,3}[ |\n\t]+[12]\d{7,10}(?!\d)")
IB=re.compile(r"TR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}")
def tc(s):
    a=[*map(int,s)]; return a[0] and (sum(a[0:9:2])*7-sum(a[1:8:2]))%10==a[9] and sum(a[:10])%10==a[10]
def pdf(b):
    m=subprocess.run(['pdftotext','-layout','-l','40','-','-'],input=b,capture_output=True,timeout=60).stdout.decode('utf8','ignore')
    if len(m.strip())>30: return m
    import tempfile,glob,os
    with tempfile.TemporaryDirectory() as d:
        open(d+'/a.pdf','wb').write(b); subprocess.run(['pdftoppm','-r','170','-gray','-l','4','-png',d+'/a.pdf',d+'/s'],timeout=90,capture_output=True)
        m=''.join(subprocess.run(['tesseract',f,'-','-l','tur'],capture_output=True,timeout=90,env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout.decode('utf8','ignore') for f in sorted(glob.glob(d+'/s*.png')))
    say['ocr']+=1; return m
def belge(u,b):
    try:
        if b[:4]==b'%PDF': return pdf(b)
        if b[:4]==b'\xd0\xcf\x11\xe0': return subprocess.run(['xls2csv' if '.xls' in u.lower() else 'catdoc','-d','utf-8','/dev/stdin'],input=b,capture_output=True,timeout=60).stdout.decode('utf8','ignore')
        if b[:2]==b'PK':
            z=zipfile.ZipFile(io.BytesIO(b)); return ' '.join(re.sub(r'<[^>]+>',' ',re.sub(r'</w:(p|tc)>|</si>','\n',z.read(n).decode('utf8','ignore'))) for n in z.namelist() if re.search(r'word/document|sharedStrings|sheet\d+\.xml',n))
    except Exception as e: return ''
    return ''
gor,k,say,cik={'https://'+H+'/'},collections.deque(['https://'+H+'/']),collections.Counter(),[]; bel=[]
def is_(u):
    for n in range(3):
        try: r=c.get(u); break
        except Exception as e: r=None; time.sleep(2+3*n)
    if r is None: say['hata']+=1; return
    time.sleep(.25); say[str(r.status_code)]+=1
    if r.status_code!=200 or urlparse(str(r.url)).hostname!=H: say['disari']+=1; return
    ct=r.headers.get('content-type','')
    if 'html' in ct:
        say['sayfa']+=1; t=r.text; m=html.unescape(re.sub(r'<[^>]+>','\n',re.sub(r'(?s)<(script|style).*?</\1>','',t)))
        for h in re.findall(r'''href=["']([^"'#]+)''',t):
            v=urldefrag(urljoin(str(r.url),html.unescape(h)))[0].replace('http://'+H,'https://'+H)
            if urlparse(v).hostname==H and v not in gor and len(gor)<25000 and not re.search(r'(?i)\.(jpe?g|png|gif|svg|webp|css|js|mp4|zip|rar|ico|woff2?)(\?|$)|wp-admin|wp-login|wp-json|/feed|replytocom|xmlrpc|share=',v):
                gor.add(v); (k.appendleft if re.search(r'(?i)\.(pdf|docx?|xlsx?)$',v) else k.append)(v)
        tur='sayfa'
    else: say['belge']+=1; m=belge(u,r.content); tur='belge'; say['metinsiz']+=len(m)<30; bel.append(u)
    n=dict(cep=len(set(CEP.findall(m))),ogr=len(set(OG.findall(m))),tc=sum(bool(tc(x)) for x in set(re.findall(r'(?<!\d)\d{11}(?!\d)',m))),iban=len(set(IB.findall(m))),gizli=len(re.findall(r'\b(HİZMETE ÖZEL|GİZLİ|KİŞİYE ÖZEL)\b',m)),maas=len(re.findall(r'(?i)maaş bordro|disiplin cezası (al|ver)|sağlık raporu',m)))
    if any(n.values()): cik.append([tur,u,n,m[:160] if tur=='belge' else m.strip()[:80]])
from concurrent.futures import ThreadPoolExecutor,wait,FIRST_COMPLETED
with ThreadPoolExecutor(3) as ex:
    F=set()
    while (k or F) and time.time()-T0<SURE:
        while k and len(F)<3: F.add(ex.submit(is_,k.popleft()))
        b,F=wait(F,timeout=20,return_when=FIRST_COMPLETED)
        for x in b:
            if x.exception(): say['istisna']+=1
        if sum(say.values())%300<3: print(int(time.time()-T0),dict(say),len(k),flush=True)
json.dump(dict(say=say,sira=len(k),gor=len(gor),cik=cik,bel=bel[:3000]),open('/tmp/s.json','w'),ensure_ascii=False); print(dict(say),'sırada',len(k),'bulgu',len(cik))
