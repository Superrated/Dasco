# off-note energy: what lies between the harmonics of the notes that sound (intermodulation)
import numpy as np,json,sys,os,warnings;from scipy.io import wavfile;warnings.simplefilter('ignore')
for n,q in [a.split(':') for a in sys.argv[1:]]:
    if not os.path.exists(f'/tmp/ab/{n}.wav'): print(n,'missing');continue
    sr,x=wavfile.read(f'/tmp/ab/{n}.wav');x=x.astype(float).mean(1);x/=2**31 if abs(x).max()>40000 else 32768
    o=json.load(open(f'/tmp/ab/lk11{n[3:]}.json'));t0=min(e[1] for e in o['ev']);ev=[e for e in o['ev'] if e[0]==q];R=[]
    for h in sorted({round(e[1],2) for e in ev}):
        a=int((h-t0+.04)*sr);L=int(.16*sr);y=x[a:a+L]
        if len(y)<L:continue
        N={e[2] for e in ev if e[1]-.02<=h+.0 and e[1]+e[3]+.25>h}
        P=abs(np.fft.rfft(y*np.blackman(L),65536))**2;f=np.fft.rfftfreq(65536,1/sr);m=np.zeros(len(f),bool)
        for k in N:
            b=440*2**((k-69)/12)/2
            for j in range(1,60): m|=abs(f-b*j)<24
        B=(f>90)&(f<5000);R.append(10*np.log10(P[B&~m].sum()/P[B].sum()))
    print(f'{n:14} off-note {np.median(R):6.1f} dB  peak {abs(x).max():.2f}')
