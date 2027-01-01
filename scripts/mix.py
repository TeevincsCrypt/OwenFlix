"""Builds the film's sound from real audio files, cut to the same beat grid as the picture (src/edit.json).
  audio/source/music.mp3   the soundtrack      audio/source/sfx/*   CC0 effects (see CREDITS.md)
Writes two separate stems for the site and a mastered mix for the film.   usage: python3 scripts/mix.py"""
import json, subprocess, os, glob, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); E=json.load(open('src/edit.json')); BEAT=E['beat']; SR=48000; D=E['beats']*BEAT; N=int(SR*D)
def load(p,ch=2):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True); assert not r.returncode,(p,r.stderr[-300:])
    return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(np.float64)
def filt(x,lo=0,hi=1e9):
    F=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR)[:,None]; g=1/(1+(f/hi)**6)
    if lo: g=g*(1-1/(1+(f/lo)**4))
    return np.fft.irfft(F*g,len(x),axis=0)
rs=np.random.default_rng(4)
def verb(x,sec,dec,lo=200,hi=6000):
    n=int(sec*SR); ir=filt(rs.standard_normal((n,2)),lo,hi)*np.exp(-np.arange(n)/SR*dec)[:,None]; ir/=np.sqrt((ir**2).sum(0)); L=1<<int(np.ceil(np.log2(len(x)+n)))
    return np.fft.irfft(np.fft.rfft(np.repeat(x,2,1) if x.shape[1]==1 else x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)]
# ---------------------------------------------------------------- effects, placed in beats
cache={}
def snd(n):
    if n not in cache:
        x=load(glob.glob(f'audio/source/sfx/{n}.*')[0]); x=x/np.abs(x).max(); e=np.abs(x).max(1); cache[n]=(x,int(np.argmax(e>.3)))
    return cache[n]
def pitch(x,r):  # r<1 slower and lower, like tape
    if r==1: return x
    i=np.arange(0,len(x)-1,r); return np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
def grit(x,k): return np.tanh(x*(1+k*9))/np.tanh(1+k*9)
def crush(x,h): return np.round(np.repeat(x[::h],h,0)[:len(x)]*24)/24
sfx=np.zeros((N+SR*8,2)); send=np.zeros_like(sfx); log=[]
def hit(t,n,g=1.,r=1.,k=0.,pan=0.,s=.12,lo=0,hi=0,h=0,end=False):
    """Lands the attack of the file (not its first sample) exactly on t; end=True lands its tail there."""
    x,a=snd(n); x=pitch(x,r); a=int(a/r)
    if h: x=crush(x,h)
    if k: x=grit(x,k)
    if lo or hi: x=filt(x,lo,hi or 1e9)
    i=int(t*SR)-(len(x) if end else a); 
    if i<0: x=x[-i:]; i=0
    x=x*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414*g; sfx[i:i+len(x)]+=x; send[i:i+len(x)]+=x*s; log.append((round(t,2),n))
def at(b,*a,**k): hit(b*BEAT,*a,**k)
# one bar of tension
for b,g in((0,.3),(1,.36),(2,.42),(3,.5)): at(b,'bass-808-short',g,.8,.2)
for i in range(4): at(3+i/4,'impactMetal_light_000',.16+.06*i,1+.15*i,.3,(-1)**i*.5)
at(3.97,'digital-power-up',.45,.95,.4,end=True)
# logo on the drop
at(4,'cinematic-slam-massive',1,.95,.35,s=.2); at(4,'boom-drop-strong',.8,1,.3); at(4,'impactMetal_heavy_002',.55,.6,.4,s=.35)
at(7,'explosionCrunch_003',.8,.85,.6,s=.15); at(7,'digital-corrupt',.55,.9,.5,h=5); at(7,'impactGlass_heavy_002',.35,.7,.3)
at(8,'cinematic-drum-big',.55,1.1,.3); at(9,'impactPlate_heavy_001',.3,.8,.4,.4); at(10,'lowFrequency_explosion_001',.55,1,.3); at(10,'mechanical-lock-heavy',.45,.7,.3)
# gate run: metal in eighths, opening up
for i in range(4): at(10.5+i/2,['impactMetal_heavy_003','impactPlate_heavy_001'][i%2],.28+.07*i,.8+.06*i,.4,(-1)**i*.6)
at(12,'cinematic-slam-big',.7,1.05,.35); at(13,'impactPunch_heavy_001',.35,.7,.4); at(14,'explosionCrunch_001',.65,.85,.55); at(14,'digital-glitch-clear',.4,.65,.5,.3)
at(15,'cinematic-drum-big',.65,1.05,.3); at(16,'impactPunch_heavy_001',.35,.75,.4); at(17,'digital-scramble',.4,.9,.45,h=4); at(17,'impactGlass_heavy_002',.35,.8,.2)
for i in range(6): at(18.5+i/4,'impactMetal_light_000',.18+.06*i,.9+.1*i,.4,(-1)**i*.5)
at(19.97,'digital-power-up',.5,1.15,.5,end=True); at(20,'cinematic-drum-massive',1,1,.35,s=.2); at(20,'boom-drop-strong',.75,1.1,.3); at(20,'impactMetal_heavy_003',.45,.65,.4)
# tunnel: mechanical latches, eighths into sixteenths
at(20.5,'money-coin-drop',.3,.8)
for i in range(6): at(21+i/2,'mechanical-latch-heavy',.34+.03*i,.75+.04*i,.35,(-1)**i*.6)
for i in range(8): at(24+i/4,'mechanical-latch-heavy',.4+.03*i,.9+.06*i,.4,(-1)**i*.6)
at(22,'impact-heavy-hard',.5,.8,.3); at(24,'cinematic-drum-big',.55,1.1,.3); at(25,'mechanical-ratchet-heavy',.45,1.1,.4); at(25.97,'digital-power-up',.55,1.2,.5,end=True)
# USDT becomes naira
at(26,'cinematic-slam-massive',1.05,1,.4,s=.2); at(26,'boom-drop-strong',.85,1.05,.3); at(26,'digital-breach',.55,.8,.6,h=3); at(26,'money-coin-drop',.65,.75,.1,s=.3)
at(27,'cinematic-drum-big',.75,1.05,.35); at(27,'impactMetal_heavy_003',.45,.7,.4); at(30,'cinematic-slam-big',.85,1,.35); at(30,'impactMetal_heavy_002',.48,.62,.4)
at(28.5,'impactPunch_heavy_001',.35,.7,.4); at(31.5,'impactPunch_heavy_001',.35,.7,.4); at(33,'digital-glitch-clear',.45,.7,.5); at(34.5,'lowFrequency_explosion_001',.5,1,.3); at(35.97,'digital-power-up',.5,.9,.5,end=True)
# the city comes on, harder each time
at(36,'cinematic-thunder-big',.8,1.1,.35); at(36,'cinematic-slam-massive',.9,1.05,.35); at(36,'digital-static',.45,.7,.5,-.4); at(36.5,'digital-static',.28,1,.5,.5)
at(38,'boom-hit-strong',.85,.95,.35); at(38,'impactMetal_heavy_003',.45,.8,.4); at(40,'cinematic-drum-massive',.8,1.1,.35); at(40,'digital-corrupt',.3,1,.4,.3,h=4); at(42,'cinematic-slam-big',.9,1.05,.35); at(42,'digital-interference',.34,.9,.45,.3)
for i,b in enumerate((37,37.5,39,39.5,41,41.5,43)): at(b,['impactPunch_heavy_001','impactPlate_heavy_001'][i%2],.34+.03*i,.75+.1*(i%2),.4,(-1)**i*.4)
at(44,'cinematic-metal-massive',.7,1,.3,s=.2); at(44,'boom-drop-strong',.7,1.15,.3); at(46,'cinematic-slam-massive',.95,1.1,.4); at(46,'impactMetal_heavy_002',.5,.6,.4); at(48,'explosionCrunch_003',.75,.75,.55); at(48.5,'explosionCrunch_001',.55,.9,.5,-.4); at(49,'cinematic-metal-big',.85,.9,.4); at(49,'mechanical-lock-heavy',.6,.6,.3)
# interface: clean and sharp
at(50,'boom-hit-strong',.65,1,.15)
for i in range(6): at(52+i/2,'click-latch-firm',.6,1,0,(-1)**i*.45,s=.2); at(52+i/2,'impactGlass_light_000',.32,1+.05*i,0,(-1)**i*.45,s=.25); at(52+i/2,'impact-deep-hard',.34,1,.2)
for i in range(4): at(56+i/4,'mechanical-latch-heavy',.34,1.2,.3,(-1)**i*.5)
at(57,'bass-sub-drop-medium',.7,1.1); at(58,'lowFrequency_explosion_001',.5,1,.2); at(58.5,'mechanical-ratchet-heavy',.4,1.2,.3)
# power cut, held breath, then the biggest hit of the film on the second drop
at(60,'digital-power-down',.55,.95,.35); at(60,'mechanical-switch-heavy',.7,.6,.2); at(62,'mechanical-ratchet-heavy',.4,.9,.4); at(63,'mechanical-ratchet-heavy',.5,1.25,.4); at(63.97,'digital-power-up',.6,1,.5,end=True)
for i in range(4): at(63+i/4,'impactMetal_light_000',.2+.08*i,.9+.15*i,.4,(-1)**i*.5)
for n,g,r,k in(('cinematic-slam-massive',1.2,.9,.4),('boom-drop-strong',1.1,.9,.35),('cinematic-drum-massive',.9,.95,.3),('bass-sub-drop-long',.7,1,0)): at(64,n,g,r,k,s=.2)
at(64,'cinematic-metal-massive',1,.75,.25,s=.4); at(64,'impactBell_heavy_002',.55,.25,.15,s=.7); at(66,'impact-heavy-hard',.45,.8,.3); at(68,'cinematic-slam-big',.75,.95,.35); at(68,'impactMetal_heavy_002',.4,.6,.4); at(70,'impact-heavy-hard',.5,.75,.35)
tt=np.arange(N)/SR; end=np.clip((D-tt)/.7,0,1)[:,None]; sfx=filt((sfx+verb(send,2,2.8,150,7000)*.8)[:N]*end,28); sfx/=np.percentile(np.abs(sfx).max(1),99.9); sfx=np.tanh(sfx*1.1)*.8
# ---------------------------------------------------------------- music: cut on the bar, each join on a hit
m=load('audio/source/music.mp3'); music=np.zeros((N,2)); X=int(.008*SR); S=E['music']
for i,s in enumerate(S):
    a=int(s['at']*BEAT*SR); b=int(S[i+1]['at']*BEAT*SR) if i+1<len(S) else N; f=int(s['from']*SR); o=min(X,a); seg=m[f-o:f+b-a+X].copy(); g=np.ones(len(seg)); g[:o]=np.linspace(0,1,o) if o else 1; g[-X:]*=np.linspace(1,0,X); seg=(seg*g[:,None])[:N-a+o]; music[a-o:a-o+len(seg)]+=seg
dip=np.ones(N)
for b,s in E['hits']: # a short gap in the music under the big hits makes them punch through
    if s>=.8: i=int(b*BEAT*SR); n=int(.22*SR); dip[i:i+n]=np.minimum(dip[i:i+n],(1-.35*min(s,1)*np.linspace(1,0,n))[:N-i])
music*=end*dip[:,None]; music*=.2/np.sqrt((music**2).mean()); music=np.tanh(music*1.1)/1.1
# ---------------------------------------------------------------- output
os.makedirs('public/audio',exist_ok=True); os.makedirs('renders',exist_ok=True)
def enc(x,n): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','192k',f'public/audio/{n}.mp3'],input=np.clip(x,-1,1).astype(np.float32).tobytes(),check=True)
SFX=.62; enc(music,'music'); enc(sfx*SFX,'effects')
for n,f,g in(('tick','click-latch-firm',.3),('pulse','impact-deep-hard',.6)): enc(snd(f)[0]*g,n)
big=[h[0] for h in E['hits'] if h[1]>=.5 and h[0]<66]; scene={k[0]:k[1] for k in E['keys']}
json.dump(dict(tracks=['music','effects'],cues=[[scene[b],round(b*BEAT,3)] for b in big if b in scene],loop=[4*BEAT,60*BEAT]),open('public/audio/manifest.json','w'))
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','volume=1.5dB,aresample=192000,alimiter=limit=0.58:attack=1:release=50:level=false,aresample=48000','-c:a','pcm_s24le','renders/mix.wav'],input=(music+sfx*SFX).astype(np.float32).tobytes(),check=True)
print(f'{D:.1f}s, {len(log)} hits, effects {20*np.log10(np.sqrt((sfx**2).mean())*SFX/.2):+.1f} dB against music')
