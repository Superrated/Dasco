# known-tempo records: 60 made-up patterns (straight, swing, half time, syncopated, four on the floor, no hats), plus the real ones played faster and slower
import numpy as np,json,os,scipy.io.wavfile as w
from scipy.signal import resample
sr=22050;r=np.random.default_rng(3);O='/tmp/rec/set';os.makedirs(O,exist_ok=True);T=26;man=[]
def hit(kind):
    q=np.arange(int(.25*sr))/sr
    if kind=='k':return .7*np.exp(-q*16)*np.sin(2*np.pi*(50*q+3*(1-np.exp(-q*40))))
    if kind=='s':return .4*np.exp(-q*22)*(r.normal(0,.7,len(q))+np.sin(2*np.pi*190*q))
    if kind=='h':return .12*np.exp(-q*60)*np.diff(r.normal(0,1,len(q)),prepend=0)
    if kind=='o':return .16*np.exp(-q*16)*np.diff(r.normal(0,1,len(q)),prepend=0)
def tone(m,d,a):
    q=np.arange(int(d*sr))/sr;f=440*2**((m-69)/12);return a*np.minimum(1,q/.004)*np.exp(-q*4/d*.6)*np.minimum(1,(d-q)/.01)*sum(np.sin(2*np.pi*f*j*q)/j for j in(1,2,3))
P={'four':('k...k...k...k...','....s.......s...','..o...o...o...o.','b.b.b.b.b.b.b.b.'),
'funk':('k..k..k...k.....','....s..s.s..s..s','hhhhhhhhhhhhhhhh','b..b..b...b..bb.'),
'rock':('k.......k.k.....','....s.......s...','h.h.h.h.h.h.h.h.','b...b...b.b.b...'),
'half':('k.........k.....','........s.......','h.h.h.h.h.h.h.h.','b.....b...b.....'),
'latin':('k..k..k...k.k...','...s..s....s..s.','h.hhh.hhh.hhh.hh','b..b..b...b.b...'),
'ride':('k.........k.....','....s.......s...','h...h.hhh...h.hh','b...b...b...b...')}
for i in range(60):
    nm=list(P)[i%6];k,s,h,ba=P[nm];bpm=float(np.round(r.uniform(82,150),1));sw=.5 if i%12<6 else float(r.uniform(.58,.67));dr=r.uniform(0,.006);x=np.zeros(sr*(T+2));t=r.uniform(0,1.5);st=60/bpm/4;n=0;bt=[]
    ch=r.permutation([45,50,43,41])
    while t<T:
        p=n%16
        if p%4==0:bt.append(round(t,4))
        sh=(sw-.5)*2*st if p%2 else 0;at=t+sh
        def add(z,g=1):
            j=int((at+r.normal(0,.003))*sr)
            if j>=0:x[j:j+len(z)]+=z[:len(x)-j]*g
        if k[p]=='k':add(hit('k'))
        if s[p]=='s':add(hit('s'),1 if p%8==4 else .6)
        if h[p] in 'ho':add(hit(h[p]))
        if ba[p]=='b':add(tone(ch[(n//16)%4],st*1.6,.25))
        if p in(0,6) or (nm=='four' and p%4==2):
            for m in(12,15,19):add(tone(ch[(n//16)%4]+m,st*2.4,.06))
        n+=1;t+=st*(1+dr*np.sin(n/40))
    x=np.tanh(x[:sr*T]);w.write(f'{O}/s{i}.wav',sr,(x/abs(x).max()*30000).astype('int16'));man.append([f's{i}',bpm,nm+(' swing' if sw>.5 else ''),bt])
for q,b in(('jazz',129.2),('drumbass',136.0),('indie',88.5),('disco',112.6),('ragtime',143.6)):
    s0,a=w.read(f'/tmp/rec/{q}.wav');a=a.astype('f');a=a.mean(1) if a.ndim>1 else a
    L=min(len(a),s0*30);a=a[(len(a)-L)//2:][:L]
    for f in(.88,.94,1,1.06,1.12):
        z=resample(a,int(L/f*sr/s0));w.write(f'{O}/{q}{f}.wav',sr,(z/abs(z).max()*30000).astype('int16'));man.append([f'{q}{f}',b*f,'real '+q])
json.dump(man,open(O+'/man.json','w'))
