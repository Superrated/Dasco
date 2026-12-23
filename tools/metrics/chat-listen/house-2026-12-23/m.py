import numpy as np,sys,subprocess,re,warnings;from scipy.io import wavfile;warnings.simplefilter('ignore')
for n in sys.argv[1:]:
    f=f'/tmp/ab/{n}.wav';sr,x=wavfile.read(f);x=x.astype(float)/(2**31 if x.dtype==np.int32 else 32768);m=x.mean(1)
    L=re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]
    P=abs(np.fft.rfft(m))**2;F=np.fft.rfftfreq(len(m),1/sr);T=P.sum();b=[(20,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
    print(f'{n:12} {L} LUFS crest {20*np.log10(abs(m).max()/np.sqrt((m**2).mean())):.1f}',[round(float(10*np.log10(P[(F>=a)&(F<z)].sum()/T)),1) for a,z in b])
