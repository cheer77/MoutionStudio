import numpy as np,subprocess as sp,os,json
from pathlib import Path
project=json.loads(Path('job.json').read_text())
cfg=project['style']['audio']
total=project['total']*1600
source=project['project']['source']
sr=48000
def ff(args,buf=None):
 return sp.check_output(['ffmpeg','-v','error']+args,input=buf)
x=np.frombuffer(ff(['-i',source,'-vn','-ar','48000','-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)
# Favour the cleaner channel for handling noise, keep the direct speech centred.
left=cfg['left']
v=(x[:,0]*left+x[:,1]*(1-left)).astype('<f4')
raw=['-ar','48000','-ac','1','-f','f32le','-i','-']
v=np.frombuffer(ff(raw+['-af',f"highpass=f={cfg['highpass']}:p=2,adeclick=w=30:o=75:t={cfg['declick']},lowpass=f=15900",'-f','f32le','-'],v.tobytes()),'<f4')
N=1536;hop=240;win=np.sqrt(np.hanning(N));pad=np.pad(v,N)
out=np.zeros_like(pad,dtype=float);wt=out.copy()
freq=np.fft.rfftfreq(N,1/sr)
# Project room tone in seconds, or estimate from low-energy spectral bins.
room=project['project'].get('room',[0,len(v)/sr])
first,last=[round(t*sr) for t in room]
assert 0<=first<last<=len(v) and last-first>=N, 'Invalid room interval'
noise=np.percentile([abs(np.fft.rfft(v[i:i+N]*win)) for i in range(first,last-N+1,max(hop,(last-first)//1500))],50 if 'room' in project['project'] else 8,0)
late=np.zeros_like(freq);prev=np.ones_like(freq)
hits=project['project'].get('hits',[])
for i in range(0,len(pad)-N,hop):
 t=(i-N/2)/sr
 z=np.fft.rfft(pad[i:i+N]*win);a=abs(z)
 # Short frequency-dependent attenuation to retain the upper consonants during impacts.
 for lo,hi,amount in hits:
  if lo-.022<t<hi+.048:
   env=np.interp(t,[lo-.022,lo,hi,hi+.048],[0,1,1,0])
   z*=10**(-env*amount*np.interp(freq,[0,1200,4200,9600],[1,.95,.56,.27])/20)
 a=abs(z)
 gain=np.sqrt(np.clip(1-cfg["noise"]*(noise/(a+1e-8))**2,.26,1))
 tail=np.clip(late/(a+.00001)-.8,0,1)
 gain*=1-cfg["tail"]*tail
 gain=np.convolve(np.pad(gain,3,mode='edge'),np.ones(7)/7,'valid')
 prev=.58*prev+.42*gain
 late=.938*late+.062*a
 out[i:i+N]+=np.fft.irfft(z*prev)*win;wt[i:i+N]+=win**2
clean=(out/np.maximum(wt,1e-7))[N:-N]
pieces=[]
for c in project['project']['scenes']:
 start=c['src']*1600;end=start+c['voiceFrames']*1600
 if end>len(clean)+1600: raise ValueError('Audio outside source')
 if start==end:
  pieces.append(np.zeros(c['n']*1600));continue
 chunk=np.pad(clean[start:end],(0,max(0,end-len(clean))))
 blocks=chunk[:len(chunk)//960*960].reshape(-1,960)
 rms=np.sqrt((blocks**2).mean(1))
 db=20*np.log10(1e-8+rms)
 gain=np.clip(-27-np.percentile(db,83),-4,9)
 # Soft downward expansion in the gaps only.
 env=np.convolve(np.pad(np.clip((db+54)/11,0,1),3,mode='edge'),np.ones(7)/7,'valid')
 chunk*=10**((gain-5*(1-np.interp(np.arange(len(chunk)),np.arange(len(db))*960+480,env)))/20)
 chunk[:384]*=np.linspace(0,1,384);chunk[-576:]*=np.linspace(1,0,576)
 pieces.append(np.pad(chunk,(0,(c['n']-c['voiceFrames'])*1600)))
speech=np.concatenate(pieces)
low,mid,high=cfg['eq']
ratio,target,peak=cfg['ratio'],cfg['target'],cfg['truePeak']
eq=f'equalizer=f=240:t=q:w=1:g={low},equalizer=f=540:t=q:w=1.6:g={mid},equalizer=f=3100:t=q:w=1.15:g={high},acompressor=threshold=0.05:ratio={ratio}:attack=10:release=145:makeup=2.2,pan=stereo|c0=c0|c1=c0,loudnorm=I={target}:LRA=5:TP={peak},aresample=48000,apad=whole_len={total},atrim=end_sample={total}'
ff(raw+['-af',eq,'-y','-c:a','pcm_f32le','speech.wav'],speech.astype('<f4').tobytes())
