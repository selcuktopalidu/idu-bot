import torch,soundfile as sf,time
from metin import A
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
m=ChatterboxMultilingualTTS.from_pretrained(device='cpu')
for n,(e,c) in enumerate([(.4,.5),(.35,.2),(.5,.0)]):
    torch.manual_seed(7+n);t=time.time();w=m.generate(A,language_id='tr',exaggeration=e,cfg_weight=c,temperature=.7);sf.write(f'cikti/chatter{n}.wav',w.squeeze().numpy(),m.sr);print(n,time.time()-t,flush=True)
