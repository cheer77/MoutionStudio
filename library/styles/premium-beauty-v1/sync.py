"""Compare active speech with the original and report masking risks."""
import json, sys, subprocess
from pathlib import Path
import numpy as np

def samples(file):
    buf = subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',file,
                                   '-vn','-ar','12000','-ac','1','-f','f32le','-'])
    return np.frombuffer(buf,dtype='<f4')

def levels(x):
    blocks = x[:len(x)//1200*1200].reshape(-1,1200)
    return 10*np.log10(1e-12+np.mean(blocks**2,axis=1))

job = json.loads(Path('job.json').read_text())
ref = samples(job['project']['source'])
mix = samples(sys.argv[1])
assert np.isfinite(mix).all() and abs(len(mix)-job['total']*400)<400
report = {'lag_ms':[], 'min_voice_margin_db':None}
if Path('effects.wav').exists():
    voice,fx = levels(samples('speech.wav')),levels(samples('effects.wav'))
    if (voice>-34).any():
        report['min_voice_margin_db'] = round(float((voice-fx)[voice>-34].min()),2)

for c in job['project']['scenes']:
    start,at,n = (400*c[key] for key in ('src','at','voiceFrames'))
    length = min(n,24000)
    center = (n-length)//2
    a = ref[start+center+600:start+center+length-600]
    b = mix[at+center:at+center+length]
    lag = None
    if length>=3600 and a.size and np.mean(a*a)>1e-6:
        corr = np.correlate(b,a,'valid')
        peak = int(np.argmax(corr))
        # Skip ambiguous periodic signals and weak matches.
        others = np.delete(corr,np.arange(max(0,peak-60),min(len(corr),peak+61)))
        if corr[peak]>1.15*others.max() and corr[peak]>.25*np.linalg.norm(a)*np.linalg.norm(b):
            lag = round((peak-600)/12,2)
    report['lag_ms'].append(lag)
Path(Path(sys.argv[1]).stem+'-sync.json').write_text(json.dumps(report,indent=2))
print(report)
assert all(x is None or abs(x)<1000/30 for x in report['lag_ms']), 'Check speech synchronization'
