"""Checks the finished audio files: hits land on their moments, nothing clips, narration sits clear, loudness is right.
usage: python3 scripts/audio-test.py"""
import json, subprocess, sys, re, os, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); SR=48000; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('PASS' if v else 'FAIL',n,x)
def load(p,ch=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
man=json.load(open('public/audio/manifest.json')); fx=load('public/audio/effects.mp3'); H=96
e=np.sqrt(np.convolve(fx**2,np.ones(H)/H,'same')[::H]); fr=SR/H
KEY={'logo reveal':6,'particle explosion':8.7,'portal':26.3,'USDT to naira':34.1,'zero conversion':35.32,'zero withdrawal':38.42,'electricity':45.4,'airtime':48.3,'data':50.8,'tv + internet':53,'all lit':55,'one place':56.68,'interface':66,'final logo':84.2}
for n,t in KEY.items():
    i=int(t*fr); before=e[i-60:i-15].max(); w=e[i-15:i+60]; k=int(np.argmax(w>before+.35*(w.max()-before))); d=(k-15)/fr*1000
    ok(f'{n} at {t}s',abs(d)<=45 and w.max()>before*1.15,f'attack {d:+.0f} ms, {20*np.log10(w.max()/max(before,1e-4)):+.1f} dB over what precedes it')
ok('stillness before the finale',np.sqrt((fx[int(81.5*SR):int(82*SR)]**2).mean())<.03)
for f in man['tracks']: x=load(f'public/audio/{f}.mp3',2); ok(f'{f}: 90 s, no clipping',abs(len(x)/2/SR-90)<.1 and np.abs(x).max()<.995,f'{len(x)/2/SR:.2f}s peak {np.abs(x).max():.2f}')
ok('narration clear of music and effects',min(man['clear'])>=4 and np.median(man['clear'])>=6,f"lowest {min(man['clear'])} dB, middle {np.median(man['clear']):.1f} dB")
r=subprocess.run(['ffmpeg','-i','renders/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr[-700:]; I=float(re.search(r'I:\s+(-[\d.]+)',r)[1]); P=float(re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
ok('film loudness',-17<=I<=-13,f'{I} LUFS'); ok('film true peak',P<=-1,f'{P} dBFS'); sys.exit(bool(bad))
