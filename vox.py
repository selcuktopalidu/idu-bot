import soundfile as sf,time,torch
from metin import A
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained('openbmb/VoxCPM2',load_denoiser=False)
T={'spiker':'A calm professional Turkish male news anchor, clear Istanbul accent, warm, elegant, refined, medium pace','nazik':'A friendly polite futuristic AI assistant, gender-neutral young voice, clear standard Istanbul Turkish, precise articulation, calm and elegant'}
for k,d in T.items():
    for s in(1,2):
        torch.manual_seed(s);t=time.time();w=m.generate(text=f'({d}){A}',cfg_value=2.0,normalize=False,inference_timesteps=10);sf.write(f'cikti/vox-{k}{s}.wav',w,m.tts_model.sample_rate);print(k,s,time.time()-t,flush=True)
