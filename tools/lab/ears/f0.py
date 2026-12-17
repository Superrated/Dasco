import numpy as np, sys
exec(open('tools/lab/ears/spec.py').read().split('files=')[0])
NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
x,sr=load(sys.argv[1]); hop=240; N=2048
fmin,fmax=float(sys.argv[2]),float(sys.argv[3])
res=[]
for i in range(0,len(x)-N,hop):
    w=x[i:i+N]
    if np.sqrt((w**2).mean())<0.003: res.append(None); continue
    # YIN difference function
    tmax=int(sr/fmin); tmin=int(sr/fmax)
    d=np.array([((w[:N-tmax]-w[t:t+N-tmax])**2).sum() for t in range(tmin,tmax)])
    cum=np.cumsum(d)/np.arange(1,len(d)+1); dn=d/(cum+1e-12)
    k=np.argmax(dn<0.15) if (dn<0.15).any() else None
    if k is None: res.append(None); continue
    while k+1<len(dn) and dn[k+1]<dn[k]: k+=1
    if 0<k<len(d)-1:
        a,b,c=d[k-1],d[k],d[k+1]; p=0.5*(a-c)/(a-2*b+c+1e-12)
    else: p=0
    f0=sr/(tmin+k+p); res.append(f0)
# segment into notes: runs of frames within 60 cents of each other
cents=[None if f is None else 1200*np.log2(f/440)+6900 for f in res]
notes=[];cur=[]
for i,c in enumerate(cents):
    if c is not None and cur and abs(c-cur[-1][1])<60: cur.append((i,c))
    else:
        if len(cur)>=6: notes.append(cur)
        cur=[(i,c)] if c is not None else []
if len(cur)>=6: notes.append(cur)
attack=[];sus=[];spread=[];rows=[]
for n in notes:
    cs=np.array([c for _,c in n]); mid=np.median(cs); semi=np.round(mid/100)
    a=cs[:3].mean()-semi*100; s=np.median(cs[len(cs)//3:])-semi*100
    attack.append(a); sus.append(s); spread.append(cs[len(cs)//3:].std())
    rows.append((n[0][0]*hop/sr, NN[int(semi)%12]+str(int(semi)//12-1), a, s, cs[len(cs)//3:].std(), len(n)*hop/sr))
print(f"{len(notes)} notes tracked")
print(f"attack (first 15 ms) vs nearest semitone: median {np.median(attack):+.1f} c, |>20c| {np.mean(np.abs(attack)>20)*100:.0f}%")
print(f"sustained pitch vs nearest semitone:      median {np.median(sus):+.1f} c, median |dev| {np.median(np.abs(sus)):.1f} c, |>10c| {np.mean(np.abs(sus)>10)*100:.0f}%")
print(f"wobble while held (std):                  median {np.median(spread):.1f} c")
for r in rows[:16]: print(f"  t={r[0]:5.2f}s {r[1]:4s} attack {r[2]:+5.0f}c  held {r[3]:+5.1f}c  wobble {r[4]:4.1f}c  {r[5]:.2f}s")
