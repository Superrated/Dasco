import numpy as np,scipy.io.wavfile as w,glob,os,sys
from scipy.signal import lfilter,butter,sosfilt
O='/tmp/rec/out/'
def lk(p):
    sr,a=w.read(p);y=a.astype('f')/32768
    y=sosfilt(butter(2,60,'high',fs=sr,output='sos'),y);s=sosfilt(butter(1,1500,'high',fs=sr,output='sos'),y);y=y+.58*s  # roughly how the ear weighs it
    n=int(sr*.4);h=n//4;p=np.array([(y[i:i+n]**2).mean() for i in range(0,len(y)-n,h)]);p=p[p>1e-7]
    if not len(p):return -70
    g=p[10*np.log10(p)>10*np.log10(p.mean())-10];return 10*np.log10(g.mean())
R=['disco','indie','jazz'];N=[os.path.basename(f)[11:-4] for f in glob.glob(O+'disco-card-*.wav')]
for n in sorted(N):
    v=[lk(O+f'{r}-card-{n}.wav')-lk(O+f'{r}-card-CLEAN.wav') if os.path.exists(O+f'{r}-card-{n}.wav') else np.nan for r in R]
    print('%-16s'%n,' '.join('%6.1f'%x for x in v),'  mean %5.1f'%np.nanmean(v))
