"""Checks the finished audio: hits land on the beat grid of the picture, nothing clips, loudness is right.
usage: python3 scripts/audio-test.py"""
import json, subprocess, sys, re, os, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); SR=48000; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('PASS' if v else 'FAIL',n,x)
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
E=json.load(open('src/edit.json')); D=E['beats']*E['beat']; man=json.load(open('public/audio/manifest.json')); H=96; fr=SR/H
def onset(x,t): # strongest jump in level near t
    e=np.sqrt(np.convolve((x**2).mean(1),np.ones(H)/H,'same')[::H]); i=int(t*fr); w=e[i-20:i+30]; r=w[6:]-w[:-6]; k=int(np.argmax(r>.5*r.max()))+3; return (k-20)/fr*1000, w.max()/max(e[i-50:i-12].mean(),1e-4)
fx=load('public/audio/effects.mp3')
for b,s in E['hits']:
    if s>=.8: d,g=onset(fx,b*E['beat']); ok(f'hit at beat {b} ({b*E["beat"]:.1f}s)',abs(d)<=40 and g>1.3,f'{d:+.0f} ms, {20*np.log10(g):+.0f} dB')
mu=load('public/audio/music.mp3'); X=np.fft.rfft(mu.mean(1)); f=np.fft.rfftfreq(len(mu),1/SR); lo=np.fft.irfft(X*((f>35)&(f<130)),len(mu)); e=np.sqrt(np.add.reduceat(lo**2,np.arange(0,len(lo),240))/240); r=np.maximum(0,e[3:]-e[:-3]); r[:int(2.2*200)]=0; r[36*200:int(38.3*200)]=0; p=120
ph=np.array([r[a::p].mean() for a in range(p)]); k=int(np.argmax(ph)); k=(k+60)%120-60; ok('music kicks sit on the picture beat',abs(k)*5<=40,f'{k*5:+d} ms')
for n in man['tracks']: x=load(f'public/audio/{n}.mp3'); ok(f'{n}: full length, no clipping',abs(len(x)/SR-D)<.1 and np.abs(x).max()<.995,f'{len(x)/SR:.2f}s peak {np.abs(x).max():.2f}')
r=subprocess.run(['ffmpeg','-i','renders/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr[-700:]; I=float(re.search(r'I:\s+(-[\d.]+)',r)[1]); P=float(re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
ok('film loudness',-14.5<=I<=-11,f'{I} LUFS'); ok('film true peak',P<=-1,f'{P} dBFS'); sys.exit(bool(bad))
