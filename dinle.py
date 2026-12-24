import subprocess
from sesrob import *
s=open('/home/claude/t/rs/anlat.py').read(); a=s.index('import subprocess,difflib'); exec(s[a:s.index('AY=')])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/home/claude/gonder/IDU-Bot-Rektor-tanitim.mp4','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
for i in(0,1,2): print(duy(x[i*20*16000:(i*20+22)*16000].astype(np.float64),16000))
