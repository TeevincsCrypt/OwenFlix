"""Original score and sound design for the film, synthesised from scratch (no samples, nothing to license).
usage: python3 scripts/score.py   -> public/audio/score.mp3, public/audio/bed.mp3"""
import numpy as np, subprocess, os, wave
SR=44100; D=90; N=SR*D; rs=np.random.default_rng(7)
dry=np.zeros((N+SR*8,2)); wet=np.zeros_like(dry)
hz=lambda m:440*2**((m-69)/12)
def put(x,t,g=1,pan=0,send=.3):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:len(dry)-i]; st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g
    dry[i:i+len(x)]+=st; wet[i:i+len(x)]+=st*send
T=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)),len(x))
def env(d,a,r):
    t=T(d); return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def pad(notes,t,d,g,bright=900,a=2.,r=2.):
    x=T(d+r); 
    for n in notes:
        for det,p in((-.07,-.6),(.0,0),(.08,.6)):
            f=hz(n+det); ph=rs.random()*6.28; s=sum(np.sin(2*np.pi*f*k*x+ph*k)/k*np.exp(-(f*k)/bright) for k in range(1,12))
            put(s*env(d+r,a,r)*(1+.15*np.sin(2*np.pi*.13*x+ph)),t,g/len(notes)/3,p,.6)
def sub(t,n,d,g=.5): x=T(d); put(np.tanh(1.4*np.sin(2*np.pi*hz(n)*x))*env(d,.02,min(.4,d*.5)),t,g,0,.03)
def boom(t,g=1.,d=3.5):
    x=T(d); f=36+70*np.exp(-x*9); put(np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*1.5)),t,g*.75,0,.25)
    put(band(rs.standard_normal(len(x)),60,2600)*np.exp(-x*5),t,g*.45,0,.9); put(band(rs.standard_normal(len(x)),2500,9000)*np.exp(-x*22),t,g*.3,.0,.8)
def whoosh(c,d,g=.3,lo=200,hi=5000,pan=(-.7,.7)):
    x=T(d); n=rs.standard_normal(len(x)); u=x/d; e=np.where(u<.55,(u/.55)**2.4,((1-u)/.45)**1.5); a=band(n,lo,lo*4)*(1-u); b=band(n,lo*3,hi)*np.sin(np.pi*u); s=(a+b)*e; k=len(s)//8
    for i in range(8): 
        w=np.zeros_like(s); w[i*k:(i+1)*k]=1; w=np.convolve(w[::64],np.ones(24)/24,'same').repeat(64)[:len(s)]; w=np.pad(w,(0,len(s)-len(w))); put(s*w,c-d*.55,g,pan[0]+(pan[1]-pan[0])*i/7,.45)
def rise(t1,d,g=.3):
    x=T(d); u=x/d; f=110*2**(u*2.5); s=band(rs.standard_normal(len(x)),400,7000)*u**3+.5*sum(np.sin(2*np.pi*np.cumsum(f*k)/SR) for k in(1,1.5,2.02))*u**2.5*.5; put(s,t1-d,g,0,.4)
def bell(t,n,g=.2,pan=0,d=3.): x=T(d); f=hz(n); put(sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((1,1,1.6),(2.0,.5,2.6),(2.76,.32,4),(5.4,.16,8)))*np.minimum(1,x/.003),t,g,pan,.7)
def pluck(t,n,g,pan,br=.5): x=T(.5); f=hz(n); put(sum(np.sin(2*np.pi*f*k*x)/k*np.exp(-x*(7+k*(6-5*br))) for k in range(1,8))*np.minimum(1,x/.002),t,g,pan,.4)
def kick(t,g=.6): x=T(.4); put(np.sin(2*np.pi*np.cumsum(46+120*np.exp(-x*38))/SR)*np.exp(-x*8),t,g,0,.05)
def hat(t,g=.06,pan=.2): x=T(.09); put(band(rs.standard_normal(len(x)),6000,14000)*np.exp(-x*60),t,g,pan,.2)
def clap(t,g=.2): x=T(.35); put(band(rs.standard_normal(len(x)),900,5000)*np.exp(-x*16),t,g,0,.7)
def tick(t,n,g=.05,pan=0): x=T(.06); put(np.sin(2*np.pi*hz(n)*x)*np.exp(-x*70),t,g,pan,.5)
def grains(t0,t1,n,g=.03,lo=84,hi=108):
    for _ in range(n): u=rs.random(); tick(t0+(t1-t0)*u,rs.choice([84,87,91,94,96,99,103,106]),g*rs.random(),rs.random()*1.8-.9)

# D minor world: i - VI - III - VII, resolving to a suspended major at the mark.
CH=[[50,57,62,65,69],[46,53,58,65,70],[53,57,60,65,72],[48,55,60,64,67]]; RT=[26,22,29,24]
# 0-6 awakening: heartbeat locked to the light's pulse
pad([38,50],0,7,.35,300,3,1.5)
for k in range(5): t=.533+1.208*k; sub(t-.05,26,.5,.25+.07*k); sub(t+.16,26,.35,.14+.04*k)
grains(1.5,6,50); whoosh(5.7,3.,.22,150,3000); rise(6,2.4,.3)
# 6 the mark
boom(6,1.05); pad([50,57,62,69],6,4,.55,1300,.05,2.5); bell(6.02,81,.2,-.3); bell(6.5,86,.15,.3); bell(7.,88,.12,0); sub(6,26,4,.4)
grains(8.6,12.6,260,.045); whoosh(10.6,2.2,.28); whoosh(12.,1.6,.2); rise(12,2,.2)
# 12-26 flight
for i,t in enumerate(np.arange(12,26,3.5)): pad(CH[i%4],t,3.5,.5,1100+i*250,.6,1.2); sub(t,RT[i%4],3.3,.36)
A=[0,2,4,1,3,2,4,3]
def arp(t0,t1,g0,g1,step=.25,shift=12,br0=.2,br1=.8,bar=3.5,start=12):
    for k,t in enumerate(np.arange(t0,t1,step)): u=(t-t0)/(t1-t0); c=CH[int((t-start)/bar)%4]; pluck(t,c[A[k%8]]+shift+(12 if k%16>11 else 0),g0+(g1-g0)*u,.7*np.sin(k*1.1),br0+(br1-br0)*u)
arp(13,26,.07,.15)
boom(12,.55); 
for t in np.arange(16,25.6,1): kick(t,.38)
for t in np.arange(19,25.6,.5): hat(t+.25,.05)
for t,g in((13.8,.3),(15.6,.22),(18.9,.34),(19.8,.3),(22.6,.25),(24.1,.24)): whoosh(t,1.3,g)
grains(22.2,24.5,60,.05); whoosh(25.9,2.6,.42,120,6000); rise(26.2,2,.22)
# 26-43 exchange: machine
boom(26.3,.6)
for i,t in enumerate(np.arange(26,34,4)): pad(CH[(i+1)%4],t,4,.42,900,.5,1); sub(t,RT[(i+1)%4],3.8,.34)
arp(26,33.5,.1,.17,.25,12,.4,.9,4,22)
for t in np.arange(26,33.4,.5): kick(t,.42); hat(t+.25,.06,-.3)
for t in np.arange(27.9,32.8,.245): tick(t,74+int((t-27.9)*3),.09,np.sin(t*3)*.6)       # tunnel frames
for k in range(28): tick(31.4+2.7*(1-(1-k/28)**.5),62,.13,(-1)**k*.5)                    # ratchet accelerating
rise(34.1,2.6,.42); whoosh(33.9,1.6,.3)
boom(34.1,1.1); [bell(34.12+j*.09,n,.19,(-1)**j*.5) for j,n in enumerate([74,81,86,90,93])]; grains(34.1,37,150,.05)
for i,t in enumerate((34.1,38.2)): pad([[55,62,67,71,74],[53,60,65,69,72]][i],t,4.1,.6,1700,.05,1.2); sub(t,[31,29][i],3.9,.42)
for t in np.arange(35,41.4,.5): kick(t,.5); hat(t+.25,.07)
for t in np.arange(35.5,41.4,1): clap(t,.17)
for k,t in enumerate(np.arange(35,41.8,.25)): c=[55,62,67,71,74] if t<38.2 else [53,60,65,69,72]; pluck(t,c[A[k%8]]+12,.16,.7*np.sin(k),.9)
boom(35.4,.5,2); boom(38.5,.55,2); whoosh(37.8,.9,.2); whoosh(41.7,1.,.2); whoosh(43,2.6,.42,100,5000)
# 43-60 city: dead air, then switched on district by district
pad([38,45,50],43,3,.4,350,.6,1); sub(43,26,2.2,.3)
def buzz(t,d,g): x=T(d); s=np.sign(np.sin(2*np.pi*50*x))*.5+np.sign(np.sin(2*np.pi*100.7*x))*.3; put(band(s*(.6+.4*(rs.random(len(x)//900+1)>.4).repeat(900)[:len(x)]),90,3800)*env(d,.01,d*.7),t,g,-.35,.4)
boom(45.4,.9); buzz(45.3,2.4,.16); [bell(45.45+k*.05,86+k*2,.06,rs.random()-.5,.8) for k in range(8)]
boom(48.3,.6); [bell(48.3+k*.42,81-(k%2)*5,.13/(1+k*.3),.5-(k%3)*.4,1.6) for k in range(6)]
boom(50.8,.6); [tick(50.8+k*.045,rs.choice([74,77,81,86,89,93]),.12,rs.random()*1.8-.9) for k in range(48)]; whoosh(51.2,1.4,.2)
boom(53.,.6); [bell(53+k*.07,[69,74,77,81,86,89,93][k],.1,(k-3)/4,1.4) for k in range(7)]
for i,t in enumerate(np.arange(45.5,58,3.125)): pad(CH[i%4],t,3.1,.42+.06*i,1000+i*380,.3,1); sub(t,RT[i%4],3,.4)
arp(47,58.2,.09,.2,.25,12,.3,1,3.125,45.5)
for t in np.arange(47.5,57.6,.5): kick(t,.5); hat(t+.25,.075)
for t in np.arange(49,57.6,1): clap(t,.18)
for t in np.arange(53.5,57.6,.25): hat(t+.125,.04,-.4)
boom(55,.7); whoosh(54.3,1.3,.25); boom(56.7,.6,2); whoosh(58.6,2.4,.45,120,7000); rise(59.8,2.4,.36); grains(57.7,59.6,160,.05); whoosh(60.1,1.5,.3)
# 60-75 device: space and detail
boom(60.2,.7)
for i,t in enumerate(np.arange(60.2,75,3.75)): pad(CH[i%4],t,3.75,.42,900+150*i,1,1.6); sub(t,RT[i%4],3.4,.28)
for k,t in enumerate(np.arange(62,75,.5)): c=CH[int((t-60.2)/3.75)%4]; pluck(t,c[A[k%8]]+24,.085,.7*np.sin(k*1.3),.7)
for i in range(5): t=65.6+i*.45; whoosh(t,.6,.13,500,7000); bell(t+.35,[74,77,81,84,89][i],.13,(-1)**i*.5,1.5)
for t in np.arange(68,74.6,1): kick(t,.32)
whoosh(63,2.4,.16); whoosh(74.4,1.8,.26)
# 75-82 the pull-back, then stillness
pad([46,53,58,62,69],75.2,3,.55,1500,.8,.9); sub(75.2,22,2.8,.38); pad([48,55,60,64,72],78.2,2.4,.6,1900,.4,.5); sub(78.2,24,2.3,.4); arp(75.5,80.5,.12,.17,.25,24,.5,1,2.6,75.2); whoosh(80.,2.6,.24)
bell(81.2,93,.1,0,2.)
rise(84.2,2.3,.6); grains(82,84.2,260,.05); whoosh(84,2.2,.4,150,8000)
# 84.2 the mark
boom(84.2,1.35,5); pad([38,50,57,62,66,69,74],84.2,4.2,.95,2300,.03,1.6); sub(84.2,26,4.6,.55)
for j,(t,n) in enumerate(((84.25,74),(84.25,86),(85.3,81),(85.7,86),(86.1,90))): bell(t,n,.24,(j%3-1)*.35,3.4)

def reverb(w,sec,dec):
    x=T(sec); L=len(w)+len(x); n=1<<int(np.ceil(np.log2(L))); out=np.zeros((len(w),2))
    for c in(0,1): ir=band(rs.standard_normal(len(x)),180,6500)*np.exp(-x*dec)*np.minimum(1,x/.012); ir/=np.sqrt((ir**2).sum()); out[:,c]=np.fft.irfft(np.fft.rfft(w[:,c],n)*np.fft.rfft(ir,n),n)[:len(w)]
    return out
def write(m,name):
    os.makedirs('public/audio',exist_ok=True); p=f'/tmp/{name}.wav'; w=wave.open(p,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m,-1,1)*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','192k',f'public/audio/{name}.mp3'],check=True); os.remove(p)
m=(dry+reverb(wet,4,1.7)*.8)[:N]; still=np.ones(N); t=np.arange(N)/SR; still-=.75*np.clip((t-80.6)/.5,0,1)*np.clip((82.2-t)/.4,0,1); still*=np.clip((90-t)/1.2,0,1); m*=still[:,None]
m/=np.percentile(np.abs(m),99.7); m=np.tanh(m*.95)*.89; write(m,'score')
rms=[20*np.log10(np.sqrt((m[int(a*SR):int((a+5)*SR)]**2).mean())+1e-9) for a in range(0,90,5)]; print('rms/5s',np.round(rms,1),'peak',np.abs(m).max().round(3))
# Seamless ambient bed for the interactive mode: tails wrap around to the start.
B=32*SR; dry[:]=0; wet[:]=0
for i in range(4): pad(CH[i],i*8,8,.5,700,2.5,3); sub(i*8,RT[i],7.6,.16)
for k in range(40): bell(rs.random()*32,rs.choice([74,77,81,86,89]),.035,rs.random()*1.6-.8)
b=dry+reverb(wet,4,1.2); o=b[:B].copy(); o[:len(b)-B if len(b)-B<B else B]+=b[B:2*B]; o/=np.abs(o).max()/.6; write(o,'bed')
