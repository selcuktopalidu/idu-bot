import soundfile as sf
from metin import A
from supertonic import TTS
t=TTS(auto_download=True);print(t.sample_rate)
for v in('M1','M2','M3','M4','M5','F1','F2','F3'):
    try:
        w,d=t.synthesize(A,voice_style=t.get_voice_style(voice_name=v),lang='tr',total_steps=10,speed=1.0);sf.write(f'cikti/super-{v}.wav',w.squeeze(),t.sample_rate);print(v,d,flush=True)
    except Exception as e:print(v,repr(e))
