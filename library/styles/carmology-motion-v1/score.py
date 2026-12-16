import numpy as np,json,subprocess as sp,sys,os
from pathlib import Path
p=Path(sys.argv[1])
cfg=json.loads((p/'src/edit.json').read_text())
src=cfg['source']
os.chdir(p/'work')
sp.run(['ffmpeg','-y','-loglevel','error','-i',str(Path('../../..')/src),'-af','highpass=f=82,adeclick=t=3,afftdn=nr=7:nf=-43,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=0.07:ratio=2:attack=12:release=145','-ar','48000','-ac','1','-f','f32le','voice.raw'],check=True)
v=np.fromfile('voice.raw','f')
n=round(len(v)/1600)
keep=np.ones(n,bool)
for a,b in cfg['cuts']:keep[round(a*30):round(b*30)]=0
idx=np.where(keep)[0]
def tm(t):return np.searchsorted(idx,round(t*30))/30
panels=[(tm(a),tm(b),x,y) for a,b,x,y in cfg['panels']]
L=len(idx)/30
print(L,panels)
lines=[l.split(' ',1) for l in open('../src/story.txt').read().splitlines()]
with open('timeline','w') as f:
 print(cfg['brand'],cfg['year'],L,file=f)
 for j,i in enumerate(idx):
  t=j/30
  a,s=next((a,s) for a,s in reversed(lines) if float(a)<=i/30+.11)
  k,u,r,x,y=next(((k,t-a,b-t,x,y) for k,(a,b,x,y) in enumerate(panels,1) if a<=t<b),(0,0,0,'-','-'))
  print(i,t,k,u,r,x,y,t-tm(float(a))+.11, sum(i>=round(b*30) for _,b in cfg['cuts']),s,file=f)
N=len(idx)*1600
voice=np.pad(v,(0,3200))[:n*1600].reshape(-1,1600)[idx].flatten()
for j in np.where(np.diff(idx)>1)[0]:
 i=(j+1)*1600
 voice[i-384:i+384]*=abs(np.arange(-384,384)/384)
voice*=.099/np.std(voice)
music=np.zeros((N,2))
rng=np.random.default_rng(42)
def note(at,d,m,g,pan=0,mode=0):
 i=round(at*48000)
 if i>=N:return
 t=np.arange(min(round(d*48000),N-i))/48000
 w=2*np.pi*440*2**((m-69)/12)*t
 z=np.sin(w+.36*np.sin(2*w)*np.exp(-7*t))
 env=np.minimum(t/(.18 if mode==1 else .009),1)*np.exp(-t*4/d)
 if mode==2:z=np.sin(w+12*(1-np.exp(-34*t)))
 if mode==3:z=np.convolve(rng.normal(size=len(t)),np.ones(24)/5,'same');env=np.sin(np.pi*t/d)**3
 music[i:i+len(t)]+=np.outer(z*env*g,[1-pan,1+pan])
for b in range(int(L*1.8)+1):
 c=[[50,57,60,65,69],[46,53,57,62,65],[53,60,64,69,72],[48,55,62,64,67]][b//8%4]
 t=b/1.8
 if b%4==0:
  for j,m in enumerate(c):note(t,3.8,m,.011,.42*(-1)**j,1)
  note(t,1.9,c[0]-12,.035)
 if b%4 in (0,2) and not 36<t<38:note(t,.33,34,.046,0,2)
 if b>6:note(t+.278,.092,0,.012,.3,3)
 if b%8 in (0,3,5,6) or 20<t<32:
  m=c[[3,1,2,4,1,3,2,1][b%8]]+12
  note(t,.86,m,.017,-.25);note(t+.416,.7,m,.006,.6)
for a,b,*_ in panels+[(.4,L-1.3)]:
 for t in (a+.34,b-.28):
  note(max(0,t-.42),.72,0,.018,0,3);note(t,1.7,81,.016,.35);note(t+.116,1.4,88,.009,-.4);note(t,.55,38,.04,0,2)
music*=np.minimum(1,np.arange(N)[::-1]/45000)[:,None]
voice.astype('f').tofile('dry')
music.astype('f').tofile('bed')
