import numpy as np,librosa,warnings;warnings.filterwarnings('ignore')
import scipy.io.wavfile as w
from scipy.signal import stft
O='/tmp/rec/out/';PC=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
def rd(p):
    sr,a=w.read(p);a=a.astype('f')/32768
    return sr,(a.mean(1) if a.ndim>1 else a)
sc=set((5+x)%12 for x in (0,2,3,5,7,9,10))
def chroma(y,sr):
    # peaks of a long, fine spectrum, 200-2000 Hz: drums spread out and hardly count
    f,t,Z=stft(y,sr,nperseg=16384,noverlap=12288,window='blackmanharris');M=np.abs(Z);c=np.zeros(12);dev=[];ww=[]
    for k in range(M.shape[1]):
        m=M[:,k];th=m.max()*.03
        for i in range(2,len(m)-2):
            if 180<f[i]<2000 and m[i]>th and m[i]>m[i-1] and m[i]>=m[i+1] and m[i]>6*np.median(m[max(0,i-40):i+40]):
                a,b,g=np.log(m[i-1]+1e-12),np.log(m[i]+1e-12),np.log(m[i+1]+1e-12);p=(a-g)/(2*(a-2*b+g));fr=(i+p)*sr/16384
                n=69+12*np.log2(fr/440);r=round(n);c[r%12]+=m[i];dev.append((n-r)*100);ww.append(m[i])
    dev=np.array(dev);ww=np.array(ww);return c/c.sum(),(np.angle((ww*np.exp(2j*np.pi*dev/100)).sum())/2/np.pi*100 if len(dev) else 0)
print('== notes in the band\'s key, and cents off')
for r in ['disco','jazz','indie','drumbass','ragtime','strings']:
    for k in ['nokey','cut1','cut2','cut3','pitch3','vinyl','band']:
        try: sr,y=rd(O+f'{r}-{k}.wav')
        except Exception: continue
        c,d=chroma(y,sr);print('%-9s %-7s in key %3d%%  %+4d cents  %s'%(r,k,100*sum(c[i] for i in sc),d,' '.join('%s%d'%(PC[i],100*c[i]) for i in np.argsort(-c)[:6])))
print('== where the kick lands (ms from the beat): low band rise')
from scipy.signal import butter,sosfilt
def kicks(y,sr,beat,t0=0):
    s=sosfilt(butter(4,150,'low',fs=sr,output='sos'),y);h=int(sr*.001);e=np.sqrt((s[:len(s)//h*h].reshape(-1,h)**2).mean(1));out=[]
    for k in range(1,int(len(y)/sr/beat)):
        a=int((k*beat+t0)*1000)-90
        if a<0: continue
        seg=e[a:a+180];d=np.diff(seg);
        if len(d)>100 and seg.max()>.05: out.append(np.argmax(np.convolve(d,np.ones(5),'same'))-90)
    return np.array(out)
b=60/118
for k in ['cut1','cut2','cut3','beats2','pitch3','nokey','vinyl','card-CLEAN','band']:
    sr,y=rd(O+f'disco-{k}.wav');q=kicks(y,sr,b);print('%-11s median %+5.1f  spread %.1f'%(k,np.median(q),np.percentile(q,90)-np.percentile(q,10)))
sr,y=rd('/tmp/rec/disco.wav');q=kicks(y[int(4.4997*sr):int((4.4997+4.27)*sr)],sr,60/112.5);print('source cut itself',np.median(q))
print('== tempo candidates: strength of a steady pulse at each tempo (full-band onsets)')
for r,app in [('disco',112.5),('jazz',86),('indie',88.54),('drumbass',90.5),('ragtime',140.3),('strings',86.4)]:
    y,sr=librosa.load(f'/tmp/rec/{r}.wav',sr=22050);o=librosa.onset.onset_strength(y=y,sr=sr,hop_length=256);o-=o.mean();ac=np.correlate(o,o,'full')[len(o)-1:];ac/=ac[0];fr=sr/256
    g=lambda bpm:np.mean([max(ac[int(m*60/bpm*fr)-2:int(m*60/bpm*fr)+4]) for m in (1,2,4,8)])
    c=sorted([(g(x),x) for x in np.arange(75,165,.5)],reverse=True)[:1][0]
    ref=float(np.atleast_1d(librosa.beat.beat_track(y=y,sr=sr)[0])[0])
    print(r,'app %.1f: %.2f'%(app,g(app)),' referee %.1f: %.2f'%(ref,g(ref)),' best %.1f: %.2f'%(c[1],c[0]))
