import numpy as np, sys
sys.path.insert(0,'/tmp/lab'); exec(open('tools/lab/ears/spec.py').read().split('files=')[0])
parts=[('solo bass',35,330),('solo keys',150,1500),('solo guitar',150,1500),('solo hook',250,2000),('solo strings',250,2000),('solo drums',35,2000)]
bands=[(20,60,'sub'),(60,250,'bass'),(250,1000,'lowmid'),(1000,4000,'mid'),(4000,10000,'presence'),(10000,20000,'air')]
full,_=load('Groove 18 - 5 plus strings (full).wav'); fr0=None
print(f"{'part':14s}{'rms dBFS':>9s}{'centroid':>10s} | "+''.join(f'{n:>9s}' for _,_,n in bands)+' |  peaks  med|dev|  >10c   >20c  mean dev')
for f,lo_,hi_ in parts:
    x,sr=load(f'Groove 18 - {f}.wav'); N=16384; hop=4096; win=np.hanning(N); fr=np.fft.rfftfreq(N,1/sr)
    S=np.array([np.abs(np.fft.rfft(x[i:i+N]*win))**2 for i in range(0,len(x)-N,hop)]); m=S.mean(axis=0)
    tot=m.sum(); be=[10*np.log10(m[(fr>=a)&(fr<b)].sum()/tot+1e-12) for a,b,_ in bands]
    dev=[]
    lo,hi=np.searchsorted(fr,lo_),np.searchsorted(fr,hi_)
    for s in S:
        mag=np.sqrt(s); seg=mag[lo:hi]
        if seg.max()<1e-4: continue
        thr=seg.max()*0.3
        for k in range(1,len(seg)-1):
            if seg[k]>thr and seg[k]>=seg[k-1] and seg[k]>=seg[k+1]:
                a,b,c=np.log(seg[k-1]+1e-12),np.log(seg[k]+1e-12),np.log(seg[k+1]+1e-12); p=0.5*(a-c)/(a-2*b+c+1e-12)
                f0=fr[lo+k]+p*(fr[1]-fr[0]); cents=1200*np.log2(f0/440); dev.append(cents-100*np.round(cents/100))
    dev=np.array(dev); rms=20*np.log10(np.sqrt((x**2).mean())+1e-12); cen=(fr*m).sum()/tot
    print(f"{f:14s}{rms:9.1f}{cen:9.0f}Hz | "+''.join(f'{v:9.1f}' for v in be)+f" | {len(dev):6d} {np.median(np.abs(dev)):6.1f}c {(np.abs(dev)>10).mean()*100:5.0f}% {(np.abs(dev)>20).mean()*100:5.0f}%  {dev.mean():+5.1f}c")
