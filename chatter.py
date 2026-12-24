import torch,soundfile as sf,time,sys
from metin import C
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m=ChatterboxMultilingualTTS.from_pretrained(device='cpu');j=int(sys.argv[1])
for n in range(11):
    for i,(k,d,x) in enumerate(C):
        if i%6!=j:continue
        torch.manual_seed(500+n*17);t=time.time();w=m.generate(x,language_id=d,exaggeration=.4,cfg_weight=.5,temperature=.7);sf.write(f'cikti/{k}-{n}.wav',w.squeeze().numpy(),m.sr);print(k,n,round(time.time()-t),flush=True)
