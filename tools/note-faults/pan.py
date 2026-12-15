import json,base64,numpy as np,sys,glob,collections
def yin(x,sr,fmin,fmax):
    x=x-x.mean();N=len(x);tmax=int(sr/fmin);tmin=int(sr/fmax)
    if N<tmax*2:return None
    d=np.array([np.sum((x[:N-tmax]-x[t:N-tmax+t])**2) for t in range(tmax+1)])
    c=d[1:]*np.arange(1,tmax+1)/np.maximum(np.cumsum(d[1:]),1e-12);c=np.concatenate([[1],c])
    for t in range(tmin,tmax):
        if c[t]<0.15:
            while t+1<tmax and c[t+1]<c[t]:t+=1
            a,b2,cc=c[t-1],c[t],c[t+1];den=a-2*b2+cc;sh=0.5*(a-cc)/den if den else 0
            return sr/(t+sh)
    return None
STEM={'bass':'bass','lead':'hook'}
tot=collections.Counter();rows=[]
for f in sorted(glob.glob('pitch_*.json')):
    r=json.load(open(f));S=r['stems'];t0=r['stems']['t0']
    for p,sn in STEM.items():
        st=S[sn];sr=st['sr'];a=np.frombuffer(base64.b64decode(st['b64']),dtype=np.float32)
        ns=sorted([n for n in r['notes'] if n[0]==p],key=lambda n:n[1])
        for i,(q,t,m,ln,ci) in enumerate(ns):
            nxt=ns[i+1][1] if i+1<len(ns) else t+ln
            if any(abs(o[1]-t)<1e-3 and o is not ns[i] for o in ns):continue  # chords in this part
            dur=min(ln,nxt-t)
            if dur<0.12:continue
            s0=int((t-t0+0.03)*sr);s1=int((t-t0+min(dur,0.3))*sr)
            if s0<0 or s1>len(a):continue
            seg=a[s0:s1]
            if np.sqrt(np.mean(seg**2))<1e-3:tot[(p,'silent')]+=1;continue
            hz=yin(seg,sr,30 if p=='bass' else 70,700 if p=='bass' else 1500)
            if not hz:tot[(p,'nopitch')]+=1;continue
            mm=69+12*np.log2(hz/440);err=mm-m
            oc=round(err/12);cents=(err-12*oc)*100
            k='ok' if abs(cents)<40 and oc==0 else ('octave' if abs(cents)<40 else 'wrongnote')
            tot[(p,k)]+=1;rows.append((f,p,r['snd'][p],round(m,2),round(mm,2),k))
for k,v in sorted(tot.items()):print(k,v)
bad=[x for x in rows if x[5]!='ok']
c=collections.Counter((x[1],x[2],x[5],round(x[4]-x[3])) for x in bad)
print('bad by (part,sound,kind,semitone offset):',c.most_common(12))
