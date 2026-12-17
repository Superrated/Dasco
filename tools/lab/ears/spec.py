import wave, numpy as np, sys
def load(f):
    w=wave.open(f); sr=w.getframerate(); n=w.getnframes(); d=w.readframes(n); w.close()
    b=np.frombuffer(d,dtype=np.uint8).reshape(-1,3)
    x=(b[:,0].astype(np.int32)|(b[:,1].astype(np.int32)<<8)|(b[:,2].astype(np.int32)<<16)); x=np.where(x>=1<<23,x-(1<<24),x)/float(1<<23)
    x=x.reshape(-1,2).mean(axis=1); return x,sr
files=['1 drums and bass','2 plus keys','3 plus guitar','4 plus hook','5 plus strings (full)']
names=['drums+bass','keys','guitar','hook','strings']
bands=[(20,60,'sub'),(60,250,'bass'),(250,1000,'low-mid'),(1000,4000,'mid'),(4000,10000,'presence'),(10000,20000,'air')]
P=[];LT=[];TUNE=[]
for f in files:
    x,sr=load(f'Groove 18 - {f}.wav'); N=8192; hop=4096; win=np.hanning(N)
    fr=np.fft.rfftfreq(N,1/sr); S=[]
    for i in range(0,len(x)-N,hop): S.append(np.abs(np.fft.rfft(x[i:i+N]*win))**2)
    S=np.array(S); m=S.mean(axis=0); LT.append(m)
    P.append([m[(fr>=a)&(fr<b)].sum() for a,b,_ in bands])
    # tuning: strong spectral peaks 70-1500 Hz per frame, cents from equal temperament (A=440), interpolated
    dev=[]
    for s in S:
        mag=np.sqrt(s); lo,hi=np.searchsorted(fr,70),np.searchsorted(fr,1500)
        seg=mag[lo:hi]; thr=seg.max()*0.25
        for k in range(1,len(seg)-1):
            if seg[k]>thr and seg[k]>=seg[k-1] and seg[k]>=seg[k+1]:
                a,b,c=np.log(seg[k-1]+1e-12),np.log(seg[k]+1e-12),np.log(seg[k+1]+1e-12); p=0.5*(a-c)/(a-2*b+c+1e-12)
                f0=fr[lo+k]+p*(fr[1]-fr[0]); cents=1200*np.log2(f0/440); dev.append(cents-100*np.round(cents/100))
    dev=np.array(dev); TUNE.append((len(dev),np.median(np.abs(dev)),(np.abs(dev)>15).mean()*100,(np.abs(dev)>25).mean()*100))
    cen=(fr*m).sum()/m.sum()
    print(f"{f:26s} rms {20*np.log10(np.sqrt((x**2).mean())):6.1f} dBFS  centroid {cen:6.0f} Hz")
P=np.array(P)
print('\nEnergy by band (dB, full mix = 0 dB per band row reference total):')
print(' '*26+''.join(f'{n:>10s}' for _,_,n in bands))
for f,row in zip(files,P): print(f'{f:26s}'+''.join(f'{10*np.log10(v/P[-1].sum()+1e-12):10.1f}' for v in row))
print('\nWhat each added part brings per band (dB added in that band; positive = the part dominates it):')
for i in range(1,5):
    print(f'{names[i]:26s}'+''.join(f'{10*np.log10(max(P[i][j],1e-12)/max(P[i-1][j],1e-12)):+10.1f}' for j in range(len(bands))))
print('\nTuning of the strongest spectral peaks 70-1500 Hz (cents from equal temperament, A=440):')
print(f"{'':26s}{'peaks':>8s}{'median |dev|':>14s}{'>15 cents':>12s}{'>25 cents':>12s}")
for f,(n,med,o15,o25) in zip(files,TUNE): print(f'{f:26s}{n:8d}{med:12.1f} c{o15:11.1f}%{o25:11.1f}%')
