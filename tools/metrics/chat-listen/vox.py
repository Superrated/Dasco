"""a sung phrase from the MTG singing-female recording (CC BY 4.0): real timbre, breath and vibrato; new pitches and timing (WORLD)"""
import numpy as np,soundfile as sf,pyworld as pw
from scipy.signal import fftconvolve,butter,sosfilt
SRC=__import__('os').environ.get('DD_VOX','singing-female.wav') # github.com/MTG/sms-tools-materials, sounds/singing-female.wav, CC BY 4.0; pip: pyworld soundfile scipy
_c=None
def ana():
    global _c
    if _c is None:
        x,sr=sf.read(SRC);x=x.astype(float);f,t=pw.harvest(x,sr,f0_floor=150,f0_ceil=800,frame_period=5);f=pw.stonemask(x,f,t,sr)
        _c=(sr,f,pw.cheaptrick(x,f,t,sr),pw.d4c(x,f,t,sr))
    return _c
def phrase(notes,bpm,bars,sr_out=48000):
    """notes: phrases, each a list of [step16, midi, len16]; returns stereo, dry+space"""
    sr,f,sp,ap=ana();d=60/bpm/4;n=int(bars*16*d*200)+200;F=np.zeros(n);SP=np.full((n,sp.shape[1]),1e-12);AP=np.ones((n,ap.shape[1]))
    logf=np.where(f>0,np.log2(np.maximum(f,1)),np.nan);amp=np.zeros(n)
    for k,ph in enumerate(notes):
        a=int(ph[0][0]*d*200);e=int((ph[-1][0]+ph[-1][2])*d*200);L=e-a
        s0,s1=(14,325) if k%2==0 else (846,1168)
        core=np.linspace(s0+36,s1-20,max(2,L-36-20)) if L>120 else np.linspace(s0+36,s0+36+max(2,L-56),max(2,L-56))
        m=np.concatenate([np.arange(s0,s0+36),core,np.arange(s1-20,s1)])[:L];m=np.pad(m,(0,L-len(m)),'edge')
        i=np.clip(np.round(m).astype(int),0,len(f)-1)
        tgt=np.zeros(L)
        for s,p,l in ph:tgt[max(0,int(s*d*200)-a):]=p
        g=np.hanning(17);g/=g.sum();tgt=np.convolve(np.pad(tgt,8,'edge'),g,'valid')
        lf=logf[i];med=np.nanmedian(lf);dev=np.nan_to_num(np.clip(lf-med,-.05,.05))
        F[a:e]=440*2**((tgt-69)/12+dev*.8);SP[a:e]=sp[i];AP[a:e]=ap[i]
        en=np.ones(L);en[:12]=np.linspace(0,1,12);r=min(36,L//3);en[-r:]=np.linspace(1,0,r)**1.5;amp[a:e]=en
    y=pw.synthesize(F,SP,AP,sr,5)
    en=np.interp(np.arange(len(y))/sr*200,np.arange(n),amp);y=y*en
    N=int(bars*16*d*sr_out);y=np.interp(np.arange(N)/sr_out,np.arange(len(y))/sr,y)
    y=sosfilt(butter(2,140,'hp',fs=sr_out,output='sos'),y);y/=abs(y).max()+1e-9
    rng=np.random.default_rng(3);T=int(1.6*sr_out);ir=rng.normal(size=(T,2))*np.exp(-np.arange(T)/sr_out/.42)[:,None];ir[:int(.018*sr_out)]=0
    ir=sosfilt(butter(1,[350,5500],'bp',fs=sr_out,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
    w=np.stack([fftconvolve(np.tile(y,2),ir[:,c])[N:2*N] for c in(0,1)],1)
    e=np.zeros((N,2));dl=int(3*d*sr_out)
    for k,gn in enumerate((.28,.16,.09)):e[:,k%2]+=gn*np.roll(y,dl*(k+1))
    return np.repeat(y[:,None],2,1)+.22*w+.8*e
