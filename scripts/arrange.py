"""Finds the strongest moments in the soundtrack and edits it so they land on the film's five big cues.
Cuts are made on the beat and hidden under an impact; an uncut section is always preferred when it is nearly as strong.
usage: python3 scripts/arrange.py audio/source/music.mp3   -> audio/arrangement.json (hand-editable)"""
import sys, json, subprocess, numpy as np
SR=22050; H=512; FR=SR/H
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32); L=len(x)/SR
n=len(x)//H-3; S=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,2048)[::H][:n]*np.hanning(2048),axis=1)); n=len(S)
flux=np.maximum(0,np.diff(np.log1p(S*8),axis=0,prepend=np.log1p(S[:1]*8))).mean(1); low=S[:,1:14].mean(1); full=S.mean(1); tt=np.arange(n)/FR
f=flux-np.convolve(flux,np.ones(43)/43,'same'); ac=np.correlate(f,f,'full')[n-1:]; lags=np.arange(int(FR*60/180),int(FR*60/80)); lag=lags[np.argmax([ac[l]+.5*ac[2*l]+.25*ac[4*l] for l in lags])]
P=np.linspace(lag-.9,lag+.9,91); sc=lambda p,o:f[np.minimum(n-1,np.round(np.arange(o,n-1,p)).astype(int))].mean()
beat,off=max(((p,o) for p in P for o in np.arange(0,p,1)),key=lambda q:sc(*q)); beats=np.arange(off,n-1,beat)
c1,c2=np.cumsum(np.r_[0,low]),np.cumsum(np.r_[0,full]); W=int(2*FR); avg=lambda c,a,b:(c[min(n,max(0,b))]-c[min(n,max(0,a))])/max(1,min(n,b)-max(0,a))
def power(k): k=int(round(k)); return avg(c1,k,k+W)/c1[-1]*n*.6+avg(c2,k,k+W)/c2[-1]*n*.4+.8*max(0,avg(c1,k,k+W)-avg(c1,k-W,k))/c1[-1]*n+.25*f[max(0,k-1):k+2].max()/f.std()/4
def snap(k): k=int(round(k)); a=max(0,k-3); return (a+int(np.argmax(f[a:k+4])))/FR
cand=[(snap(b),power(b)) for b in beats]; mx=max(p for _,p in cand); cand=[(t,p/mx) for t,p in cand]
CUES=[(6.0,1.0,'logo reveal'),(26.3,.8,'portal'),(34.1,1.2,'USDT to naira'),(45.4,1.1,'city activation'),(84.2,1.6,'final reveal')]; END=90
best=None  # DP: strength at each cue, minus a charge for every edit
prev=[(p*CUES[0][1]-(.35 if t<6 else 0),[t]) for t,p in cand]
for i in range(1,len(CUES)):
    gap=CUES[i][0]-CUES[i-1][0]; w=CUES[i][1]; ok=[(s,pt) for s,pt in prev if pt[-1]+gap<=L]
    assert ok,'track too short for this film: use a longer version'
    top=max(ok,key=lambda q:q[0]); cur=[]
    for t,p in cand:
        cont=[q for q in ok if abs(q[1][-1]+gap-t)<.06]; o=[(top[0]-.3,top[1])]+([max(cont,key=lambda q:q[0])] if cont else []); s,pt=max(o,key=lambda q:q[0]); cur.append((s+p*w,pt+[t]))
    prev=cur
s,pt=max((q for q in prev if q[1][-1]+END-84.2<=L+1),key=lambda q:q[0]); sec=[]
for i,(c,_,name) in enumerate(CUES):
    if i==0: 
        a=pt[0]-6; sec.append(dict(at=0 if a>=0 else round(-a,3),until=6.0,**{'from':round(max(0,a),3)},note='opening'))
    sec.append(dict(at=c,until=CUES[i+1][0] if i<4 else END,**{'from':round(pt[i],3)},note=name))
out=[sec[0]]
for z in sec[1:]:
    q=out[-1]
    if abs(q['from']+z['at']-q['at']-z['from'])<.06: q['until']=z['until']; q['note']+=' + '+z['note']
    else: out.append(z)
out[0]['db']=-4 if out[0]['until']==6.0 else 0
bs=beat/FR; g=[z for z in out if z['at']<=45.4<z['until']][0]; k0=snap(beats[np.argmin(abs(beats/FR-(g['from']+45.4-g['at'])))])-g['from']+g['at']
json.dump(dict(bpm=round(60/bs,2),beat=round(bs,4),city_grid=round(k0,3),sections=out),open('audio/arrangement.json','w'),indent=1)
print(f'{L:.1f}s, {60/bs:.1f} bpm, strongest moments:',[round(t,2) for t,p in sorted(cand,key=lambda q:-q[1])[:6]]); [print(z) for z in out]
