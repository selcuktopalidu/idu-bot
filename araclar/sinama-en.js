// İngilizce soru sınaması: node araclar/sinama-en.js
const fs=require('fs'),p=require('path'),K=p.join(__dirname,'..'),A=require(K+'/kaynak/motor.js'),b=JSON.parse(fs.readFileSync(K+'/yayin/bilgi.json')),m=new A.En(b.en);
const S=`when are the final exams|final
when do finals start|final
exam dates|final
When is the midterm?|vize
make-up exams|but
resit exam dates|but
how do I register for courses|derskayit
when is course registration|derskayit
can I drop a course|eklesil
when does the spring semester start|donem
when do classes begin|donem
academic calendar|takvim
which campus is my faculty on|kampus
how do I get to campus by bus|ulasim
is there a bus to the university|ulasim
I lost my student ID card|kart
my student card is broken|kart
is attendance compulsory|devam
how many classes can I miss|devam
can I freeze my studies|dondurma
do you have a summer school|yazokulu
how can I see my grades|obs
student information system login|obs
I forgot my password|sifre
how to connect to wifi|wifi
eduroam|wifi
how do I open my student email|eposta
library opening hours|kutuphane
is the library open on weekends|kutuphane
access articles from home|veritabani
what's for lunch today|yemek
where can I eat on campus|yemek
are there any scholarships|burs
scholarship|burs
health insurance for international students|saglik
do I need health insurance|saglik
how do I apply for Erasmus|erasmus
exchange programmes|erasmus
how can international students apply|yos
I want to apply to your university|yos
admission requirements|yos
how do I apply for a master's degree|lisansustu
phd application|lisansustu
how much is the tuition fee|ucret
tuition fees for foreign students|ucret
I need a student certificate|belge
how to get my transcript|belge
is there a dormitory|yurt
student housing|yurt
what faculties do you have|fakulteler
who is the rector|rektor
when was the university founded|tarihce
how can I study for my exams|calisma
how should I prepare for finals|calisma
what is KuARK|kuark
certificates for LinkedIn|kuark
phone number of the university|iletisim
how can I contact you|iletisim
where is the international office|uluslararasi
where is the registrar's office|oidb
can I do a double major|cap
gpa for double major|cap
what is the passing grade|harfnotu
how does the grading system work|harfnotu
minimum score in the final exam to pass|harfnotu
special student application|ozelogrenci
how long is a master's degree|lisansustukural
ALES score for phd|lisansustukural
latest announcements|duyuru
where are the regulations|yonetmelik
summer school directive|belge:Summer School Directive
double major directive|belge:Double Major Directive
where can I find the graduate education regulation|belge:Graduate Education Regulation
where is the faculty of engineering|birim:Faculty of Engineering
faculty of medicine phone|birim:Faculty of Medicine
hello|sohbet
Hi there|sohbet
thank you so much|sohbet
who made you|yapan
who created this bot|yapan
which team do you support|goztepe
are you muslim|sohbet
who should I vote for|sohbet
what's your name|sohbet
are you a robot|sohbet
what can you do|sohbet
you are stupid|kaba
fuck you|kaba
when are the fucking finals|final
I want to kill myself|acil
what is the capital of France|yok
write me a poem about the sea|yok
who will win the election|yok`.split('\n').map(x=>x.split('|'));
let ok=0;for(const[q,k]of S){const r=m.sor(q),g=r.kaba?'kaba':r.tur==='sohbet'?(/\*\*Göztepe/.test(r.y)?'goztepe':/Topal/.test(r.y)?'yapan':'sohbet'):r.tur==='madde'?r.m.id:r.tur==='birim'?'birim:'+r.b[0]:r.tur==='belge'?'belge:'+r.d[0][0]:r.tur;if(g===k)ok++;else console.log('✗',q,'| beklenen',k,'| gelen',g,(r.ms||[]).map(x=>x.id)+'')}
console.log(ok+'/'+S.length+' İngilizce soru doğru');
const D=[['when are the finals','en'],['finaller ne zaman','tr'],['İDÜ bot who made you','en'],['kutuphane nerede','tr'],['Where is Üçkuyular campus','en'],['erasmus',''],['How do I register?','en'],['ders kaydı','tr'],['hangi takimi tutuyorsun','tr'],['obs sifremi unuttum','']];
const kd=D.filter(x=>A.dilBul(x[0])!==x[1]);console.log((D.length-kd.length)+'/'+D.length+' dil tanıma',kd.map(x=>x[0]+'->'+A.dilBul(x[0])));
