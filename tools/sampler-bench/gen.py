import numpy as np, scipy.io.wavfile as w
sr=44100; bpm=112.6; cents=28; T=64; n=int(sr*T); x=np.zeros(n+sr); r=np.random.default_rng(5)
start=2.37; tune=2**(cents/1200)
mf=lambda m:440*2**((m-69)/12)*tune
# A minor disco: Am7 Dm7 G F  (one bar each); piano stabs, octave bass, strings, four on the floor
ch=[(45,[57,60,64,67]),(50,[57,60,62,65]),(43,[55,59,62,65]),(41,[57,60,64,65])]
t=start; beat=60/bpm; k=0
def add(at,s):
    i=int(at*sr)
    if i+len(s)<len(x): x[i:i+len(s)]+=s
def env(d,a=.003,dec=3): 
    m=int(d*sr); q=np.arange(m)/sr; return q,np.minimum(1,q/a)*np.exp(-q*dec)*np.minimum(1,(d-q)/.01)
while t<T-1:
    b=k%16; root,notes=ch[(k//4)%4]; jit=lambda:r.normal(0,.004)
    q,e=env(.25,.001,14); add(t,.55*e*np.sin(2*np.pi*(52*q+4*(1-np.exp(-q*35)))))
    if k%2: q,e=env(.18,.001,24); add(t+jit(),.32*e*(r.normal(0,1,len(q))*.7+np.sin(2*np.pi*190*q)))
    for h in (0,.5): 
        q,e=env(.09 if h==0 else .2,.001,45 if h==0 else 16); z=r.normal(0,1,len(q)); add(t+h*beat+jit(),.09*(1+h)*e*np.diff(z,prepend=0))
    for h,o in ((0,0),(.5,12)):
        q,e=env(.24,.004,5); f=mf(root+o); add(t+h*beat+jit(),.24*e*sum(np.sin(2*np.pi*f*j*q)/j for j in(1,2,3)))
    for h in ((.5,) if k%4!=3 else (.25,.75)):
        q,e=env(.22,.002,9)
        for m in notes: add(t+h*beat+jit(),.06*e*sum(np.sin(2*np.pi*mf(m)*j*q)/j**1.3 for j in(1,2,3,4,5)))
    if k%4==0:
        q=np.arange(int(4*beat*sr))/sr; e=np.minimum(1,q/.15)*np.minimum(1,(4*beat-q)/.1)
        for m in notes[1:]: add(t,.03*e*sum(np.sin(2*np.pi*mf(m+12)*(1+d)*j*q)/j for j in(1,2,3) for d in(-.003,.003)))
    k+=1; t+=beat*(1+.0008*np.sin(k/9))
x=x[:n]+r.normal(0,.0012,n); x=np.tanh(x*1.1); x/=abs(x).max()/.9
w.write('disco.wav',sr,(x*32767).astype('int16'))
