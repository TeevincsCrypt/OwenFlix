"""Builds the film's sound from real audio files: three separate stems plus a mastered film mix.
  audio/source/voice/NN.wav   narration phrases (replace with a studio recording, same names)
  audio/source/sfx/*          CC0 effects (see CREDITS.md)
  audio/source/music.*        the soundtrack. Optional until supplied; never substituted.
usage: python3 scripts/mix.py"""
import sys, json, subprocess, os, glob, numpy as np
SR=48000; D=90; N=SR*D; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.chdir(ROOT)
def load(p,ch=2):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True); assert not r.returncode,(p,r.stderr[-300:])
    return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(np.float64)
def filt(x,lo=0,hi=1e9):
    F=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR)[:,None]; g=1/(1+(f/hi)**6)
    if lo: g=g*(1-1/(1+(f/lo)**4))
    return np.fft.irfft(F*g,len(x),axis=0)
# ---------------------------------------------------------------- voice
VOICE=[(1.2,'00'),(3.3,'01'),(9.0,'02'),(13.6,'03'),(31.55,'04'),(35.45,'05'),(38.75,'06'),(46.25,'07'),(48.95,'08'),(51.55,'09'),(53.5,'10'),(61.4,'11'),(63.2,'12'),(68.3,'13'),(85.75,'14'),(87.42,'15')]
voice=np.zeros((N,1)); talk=[]
for t,f in VOICE:
    y=load(f'audio/source/voice/{f}.wav',1); i=int(t*SR); y=y[:N-i]; voice[i:i+len(y)]+=y; talk.append([round(t,2),round(t+len(y)/SR-.06,2)])
for a,b in zip(talk,talk[1:]): assert a[1]<=b[0]+.02,('narration overlaps',a,b)
def ff(x,chain):
    ch=x.shape[1]; r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-af',chain,'-f','f32le','-ar',str(SR),'-ac',str(ch),'-'],input=x.astype(np.float32).tobytes(),capture_output=True); assert not r.returncode,r.stderr[-400:]
    return np.frombuffer(r.stdout,np.float32).reshape(-1,ch).astype(np.float64)[:N]
voice=ff(voice,'highpass=f=70,equalizer=f=130:t=q:w=1:g=2.5,equalizer=f=320:t=q:w=1.2:g=-2.5,equalizer=f=3400:t=q:w=1:g=3,equalizer=f=9500:t=h:w=4000:g=1.5,deesser=i=0.3,acompressor=threshold=-24dB:ratio=3.5:attack=6:release=120:makeup=2')
rs=np.random.default_rng(4)
def verb(x,sec,dec,lo=200,hi=6000):
    n=int(sec*SR); ir=filt(rs.standard_normal((n,2)),lo,hi)*np.exp(-np.arange(n)/SR*dec)[:,None]; ir/=np.sqrt((ir**2).sum(0)); L=1<<int(np.ceil(np.log2(len(x)+n)))
    return np.fft.irfft(np.fft.rfft(np.repeat(x,2,1) if x.shape[1]==1 else x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)]
for a,b in talk: # even out quiet phrases, keeping some of the natural light and shade
    i,j=int(a*SR),int(b*SR); g=np.clip((np.sqrt(np.mean([(voice[int(c*SR):int(d*SR)]**2).mean() for c,d in talk]))/np.sqrt((voice[i:j]**2).mean()))**.8,.7,1.8); voice[i:j+int(.06*SR)]*=g
act=np.concatenate([voice[int(a*SR):int(b*SR)] for a,b in talk]); voice*=.13/np.sqrt((act**2).mean()); voice=np.repeat(voice,2,1)*.7071*1.2+verb(voice,1.4,4.5,300,5000)*.07; voice=np.tanh(voice*.95)
# ---------------------------------------------------------------- effects
DUCK_MUSIC,DUCK_FX=9,12 # dB while someone speaks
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
BEAT=.5
music_file=next(iter(sorted(glob.glob('audio/source/music.*'))),None); A='audio/arrangement.json'
if music_file and (not os.path.exists(A) or os.path.getmtime(A)<os.path.getmtime(music_file)): subprocess.run([sys.executable,'scripts/arrange.py',music_file],check=True)
arr=json.load(open(A)) if music_file else {}
# 0-6 the pulse of the light
for i in range(5): hit(.533+1.208*i,'bass-808-short',.3+.07*i,.85,.15)
hit(5.95,'digital-power-up',.34,.8,.35,end=True); hit(5.98,'mechanical-lock-heavy',.4,.8,.2)
# 6.0 logo reveal
hit(6,'cinematic-slam-massive',.95,.9,.3,s=.3); hit(6,'boom-drop-strong',.85,.9,.25); hit(6,'impactMetal_heavy_002',.6,.6,.35,s=.4); hit(6,'bass-sub-drop-long',.6); hit(6.75,'cinematic-drum-big',.42)
# 8.7 particle explosion
hit(8.7,'explosionCrunch_003',.7,.8,.6,s=.2); hit(8.7,'digital-corrupt',.62,.8,.5,h=5); hit(8.72,'impactGlass_heavy_002',.4,.7,.3); hit(9.25,'digital-glitch-clear',.36,.7,.4,.5); hit(9.7,'digital-scramble',.26,.8,.4,-.4,h=4)
# 10-12.9 the world assembles
for i,t in enumerate((10.5,10.8,11.05,11.25,11.42)): hit(t,'impactPlate_heavy_001',.24+.06*i,.7+.04*i,.3,(-1)**i*.5)
hit(11.6,'cinematic-metal-big',.6,.85,.25,s=.25); hit(12.9,'lowFrequency_explosion_001',.55,.9,.3); hit(12.92,'mechanical-lock-heavy',.5,.7,.3)
# 15-26 every gate the camera passes is a drum hit; density rises on its own as the flight accelerates
GATES=[15.14,15.63,16.17,16.83,18.56,19.01,19.37,19.76,20.16,20.57,21.25,22.91,23.43,23.93,24.58,25.22,25.97]
for i,t in enumerate(GATES):
    u=i/16; hit(t,'impact-deep-hard',.42+.34*u,.85,.4); hit(t,['impactMetal_heavy_002','impactPlate_heavy_001','impactMetal_heavy_003'][i%3],.26+.2*u,.72+.1*(i%3),.4,(-1)**i*.55,s=.22)
hit(17.0,'cinematic-drum-big',.55); hit(18.45,'explosionCrunch_001',.6,.8,.55); hit(18.45,'digital-glitch-clear',.4,.6,.5,.3)
hit(20.95,'cinematic-drum-big',.6); hit(22.35,'digital-scramble',.42,.75,.45,h=4); hit(22.9,'impactGlass_heavy_002',.35,.8,.2)
hit(24.9,'bass-sub-drop-medium',.7); hit(26.3,'cinematic-drum-massive',.9,.9,.3,s=.25); hit(26.3,'lowFrequency_explosion_001',.6,.8,.3)
# 28.8-31.4 tunnel frames, each a mechanical latch
RINGS=[28.84,29.02,29.18,29.33,29.48,29.61,29.74,29.87,29.99,30.12,30.24,30.36,30.48,30.6,30.73,30.85,30.98,31.11,31.25,31.39]
hit(27.9,'mechanical-lock-heavy',.55,.75,.3); hit(27.92,'money-coin-drop',.3,.8)
for i,t in enumerate(RINGS): hit(t,'mechanical-latch-heavy',.3+.012*i,.7+.02*i,.35,np.sin(i*1.1)*.6); (i%4==0) and hit(t,'impact-heavy-hard',.45,.8,.3)
hit(32.6,'mechanical-ratchet-heavy',.4,.8,.3); hit(33.15,'mechanical-ratchet-heavy',.46,1.,.35); hit(33.55,'mechanical-ratchet-heavy',.5,1.25,.4); hit(34.02,'digital-power-up',.5,1.,.5,end=True)
# 34.1 USDT becomes naira
hit(34.1,'cinematic-slam-massive',1.,.95,.35,s=.25); hit(34.1,'boom-drop-strong',.9,1.,.3); hit(34.1,'digital-breach',.55,.7,.6,h=3); hit(34.12,'money-coin-drop',.7,.75,.1,s=.4); hit(34.35,'money-coin-spin',.34,.9,0,.3,s=.3)
hit(35.32,'cinematic-drum-big',.75,1.,.3); hit(35.32,'impactMetal_heavy_003',.45,.7,.4); hit(38.42,'cinematic-drum-big',.8,.92,.3); hit(38.42,'impactMetal_heavy_002',.48,.62,.4)
hit(41.5,'digital-glitch-clear',.4,.7,.5); hit(42,'bass-sub-drop-medium',.6); hit(43.5,'lowFrequency_explosion_001',.6,.7,.3)
# 45.4-59 the city: each district is louder than the last
hit(45.4,'cinematic-thunder-big',.8,1.,.3); hit(45.4,'cinematic-slam-big',.75,1.,.3); hit(45.42,'digital-static',.42,.7,.5,-.4); hit(45.9,'digital-static',.25,1.,.5,-.5)
hit(48.3,'boom-hit-strong',.8,.9,.3); hit(48.3,'impactMetal_heavy_003',.4,.8,.3); hit(48.45,'digital-radio',.2,1.,.3,.4)
hit(50.8,'cinematic-drum-massive',.75,1.05,.3); hit(50.85,'digital-hacker',.26,1.,.35); hit(53,'cinematic-slam-big',.8,1.,.3); hit(53.05,'digital-interference',.34,.8,.45,.3)
hit(55,'cinematic-metal-massive',.7,.9,.25,s=.25); hit(55,'boom-drop-strong',.8,1.1,.3); hit(56.68,'cinematic-slam-massive',.85,1.1,.35); hit(56.68,'impactMetal_heavy_002',.5,.6,.4)
G0=arr.get('city_grid',45.4); B=arr.get('beat',BEAT); j=0; t=G0+B*4
while t<57.4:
    u=(t-47)/10.4
    if all(abs(t-c)>.12 for c in(48.3,50.8,53,55,56.68)):
        if j%2==0: hit(t,'impactPunch_heavy_001',.36+.3*u,.7,.4)
        elif u>.2: hit(t,'impactPlate_heavy_001',.2+.2*u,1.1,.4,.35)
        if u>.55: hit(t+B/2,'impactMetal_light_000',.2+.12*u,1.2,.3,-.5)
    t+=B; j+=1
hit(57.75,'explosionCrunch_003',.7,.6,.5); hit(58.3,'explosionCrunch_001',.55,.75,.5,-.4); hit(58.75,'explosionCrunch_003',.5,.9,.5,.4); hit(59.35,'cinematic-metal-big',.8,.8,.35); hit(59.36,'mechanical-lock-heavy',.6,.6,.3)
# 60-75 interface: sharp and clean, no distortion
hit(60.3,'boom-hit-strong',.7,.9,.1); hit(63.05,'mechanical-switch-heavy',.4); 
for i in range(6):
    t=66.0+.4*i; hit(t,'click-latch-firm',.46,1.,0,(-1)**i*.45,s=.2); hit(t+.02,'digital-blip-clear',.24,.85+.07*i,0,(-1)**i*.45,s=.3); hit(t,'impactGlass_light_000',.2,1.+.05*i,0,(-1)**i*.45,s=.3)
hit(66,'impact-deep-hard',.4); hit(66.4,'impact-deep-hard',.42)
for i in range(6): hit(73.3+.12*i,'click-latch-firm',.34,1.2,0,(-1)**i*.5)
hit(74.5,'digital-scan-clear',.36); hit(75.0,'bass-sub-drop-long',.75,.95); hit(76.2,'lowFrequency_explosion_001',.5,.75,.2)
# 80.5 power cut, stillness, then everything converges
hit(80.45,'digital-power-down',.5,.75,.35); hit(80.6,'mechanical-switch-heavy',.6,.6,.2)
hit(82.15,'digital-decrypt',.34,.7,.4,h=3); hit(83.2,'mechanical-ratchet-heavy',.42,.8,.4); hit(83.7,'mechanical-ratchet-heavy',.52,1.15,.4); hit(84.12,'digital-power-up',.55,.95,.5,end=True)
# 84.2 the mark: massive impact, then metal ringing out
for n,g,r,k in(('cinematic-slam-massive',1.1,.85,.4),('boom-drop-strong',1.05,.85,.35),('cinematic-drum-massive',.9,.9,.3),('bass-sub-drop-long',.8,.9,0)): hit(84.2,n,g,r,k,s=.25)
hit(84.2,'cinematic-metal-massive',.95,.7,.2,s=.5); hit(84.2,'impactBell_heavy_002',.6,.25,.15,s=.8); hit(84.22,'impactBell_heavy_002',.4,.375,.1,.4,s=.8); hit(87.05,'impact-heavy-hard',.3,.8,.2)
sfx=(sfx+verb(send,3.2,1.9,150,7000)*.9)[:N]; q=np.ones(N); tt=np.arange(N)/SR; q-=.85*np.clip((tt-81.1)/.35,0,1)*np.clip((82.1-tt)/.1,0,1); q*=np.clip((90-tt)/.8,0,1); sfx=filt(sfx*q[:,None],26)
sfx/=np.percentile(np.abs(sfx).max(1),99.9); sfx=np.tanh(sfx*1.05)*.86
# ---------------------------------------------------------------- ducking (also shipped to the browser)
def duck(db,att=.12,rel=.45):
    e=np.zeros(N)
    for a,b in talk: e=np.maximum(e,np.clip((tt-(a-att))/att,0,1)*np.clip((b+rel-tt)/rel,0,1))
    return 10**(-db*e/20)
# ---------------------------------------------------------------- music
music=None
if music_file:
    m=load(music_file); music=np.zeros((N,2)); X=int(.02*SR)
    for s in arr['sections']:
        a,b,f=int(s['at']*SR),int(min(D,s['until'])*SR),int(s['from']*SR); seg=m[max(0,f-X):f+b-a+X]; o=min(X,f); g=np.ones(len(seg)); g[:X]=np.linspace(0,1,X)
        n=min(X,len(seg)); g[-n:]*=np.linspace(1,0,n); i=max(0,a-o); seg=(seg*g[:,None]*10**(s.get('db',0)/20))[:N-i]; music[i:i+len(seg)]+=seg
        assert f+b-a<=len(m)+SR,('music section runs past the end of the track',s)
    music*=q[:,None]; music*=.15/np.sqrt((music**2).mean()+1e-9)
os.makedirs('public/audio',exist_ok=True)
def enc(x,n):
    r=subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','192k',f'public/audio/{n}.mp3'],input=np.clip(x,-1,1).astype(np.float32).tobytes(),capture_output=True); assert not r.returncode,r.stderr
enc(voice,'voice'); enc(sfx,'effects')
for n,f,g in(('tick','click-latch-firm',.35),('pulse','impact-deep-hard',.7)): enc(snd(f)[0]*g,n)
if music is not None: enc(music,'music')
elif os.path.exists('public/audio/music.mp3'): os.remove('public/audio/music.mp3')
CUES=[6,8.7,11.6,18.45,26.3,34.1,35.32,38.42,45.4,48.3,50.8,53,55,56.68,57.75,59.35,66,75,84.2] # moments the interactive site fires on scroll
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
while True: # duck only as far as this particular track needs for every phrase to be clear
    bed=sfx*duck(DUCK_FX)[:,None]*.8+(music*duck(DUCK_MUSIC)[:,None] if music is not None else 0)
    clear=[round(float(db(voice[int(a*SR):int(b*SR)])-db(bed[int(a*SR):int(b*SR)])),1) for a,b in talk]
    if min(clear)>=4 or DUCK_MUSIC>=16: break
    DUCK_MUSIC+=1
json.dump(dict(clear=clear,cues=CUES,hits=sorted(log),tracks=['voice','effects']+(['music'] if music is not None else []),talk=talk,duck=dict(music=DUCK_MUSIC,effects=DUCK_FX)),open('public/audio/manifest.json','w'),separators=(',',':'))
mix=voice+bed
os.makedirs('renders',exist_ok=True); subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=14,aresample=48000','-c:a','pcm_s24le','renders/mix.wav'],input=mix.astype(np.float32).tobytes(),check=True)
print('music:',music_file or 'MISSING (add audio/source/music.mp3)'); print('voice over everything else, dB:',clear); print('music dips',DUCK_MUSIC,'dB, hits',len(log))
