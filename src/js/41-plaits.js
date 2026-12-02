/* ---------- PLAITS DRUM MODELS (v0.178) ----------
   JavaScript ports of the analog bass drum, analog snare drum and hi-hat models from Mutable Instruments Plaits
   (plaits/dsp/drums/*.h), Copyright 2016 Emilie Gillet, MIT licence (the full notice is in mi-worklet.js and LICENSE.md).
   They are rendered once into the kit's buffers, like every other Disco Dasco drum. Frequencies are normalised (Hz / sample rate),
   and every constant that the original writes in samples at 48 kHz is scaled to the real sample rate. */
const PLAITS=(()=>{
  const semi=x=>Math.pow(2,x/12),diode=x=>x>=0?x:(x*=2,.7*x/(1+Math.abs(x)));
  const tanD=f=>f*(Math.PI+.3736*Math.PI*Math.PI*Math.PI*f*f),tanX=f=>Math.tan(Math.PI*Math.min(f,.497));
  const softClip=x=>x<-3?-1:x>3?1:x*(27+x*x)/(27+9*x*x);
  class Svf{constructor(){this.s1=0;this.s2=0;this.g=.03;this.r=.01;this.h=1}
    set(g,q){this.g=g;this.r=1/q;this.h=1/(1+this.r*g+g*g)}
    step(x){const hp=(x-this.r*this.s1-this.g*this.s1-this.s2)*this.h,bp=this.g*hp+this.s1;this.s1=this.g*hp+bp;const lp=this.g*bp+this.s2;this.s2=this.g*bp+lp;this.hp=hp;this.bp=bp;this.lp=lp}}
  /* analog_bass_drum.h: a trigger pulse through a diode shaper excites a resonant filter whose pitch is bent by the attack and by its own output */
  function bassDrum(sr,o,secs){const n=Math.floor(sr*secs),out=new Float32Array(n),f0=o.hz/sr,tone=o.tone,decay=o.decay,accent=o.accent==null?1:o.accent,aFm=o.attackFm,sFm=o.selfFm;
    const kTrig=Math.floor(.001*sr),kFm=Math.floor(.006*sr),kPulseDecay=.0002*sr,kPulseFilter=.0001*sr,kRetrig=.05*sr;
    const scale=.001/f0,q=1500*semi(decay*80),toneF=Math.min(4*f0*semi(tone*108),1),leak=.08*(tone+.25),res=new Svf();
    let pr=kTrig,fr=kFm,pulse_=0,ph=3+7*accent,plp=0,flp=0,retrig=0,lpOut=0,tlp=0;
    for(let i=0;i<n;i++){let pulse;if(pr){--pr;pulse=pr?ph:ph-1;pulse_=pulse}else{pulse_*=1-1/kPulseDecay;pulse=pulse_}
      plp+=(1/kPulseFilter)*(pulse-plp);pulse=diode((pulse-plp)+pulse*.044);
      let fm=0;if(fr){--fr;fm=1;retrig=fr?0:-.8}else retrig*=1-1/kRetrig;
      flp+=(1/kPulseFilter)*(fm-flp);
      const punch=.7+diode(10*lpOut-1);let f=f0*(1+flp*1.7*aFm+punch*.08*sFm);f=Math.max(0,Math.min(.4,f));
      res.set(tanD(f),1+q*f);res.step((pulse-retrig*.2)*scale);lpOut=res.lp;
      tlp+=toneF*(pulse*leak+res.bp-tlp);out[i]=tlp}
    return out}
  /* analog_snare_drum.h: up to five tuned shell modes plus rectified noise through a band-pass (the 808 snare, with extra modes) */
  function snareDrum(sr,o,secs){const n=Math.floor(sr*secs),out=new Float32Array(n),f0=o.hz/sr,decay=o.decay,accent=o.accent==null?1:o.accent;let tone=o.tone,snappy=o.snappy;
    const dxt=decay*(1+decay*(decay-1)),kTrig=Math.floor(.001*sr),kPulseDecay=.0001*sr,q=2000*semi(dxt*84),nDecay=1-.0017*(48000/sr)*semi(-decay*(50+snappy*10)),leak=snappy*(2-snappy)*.1;
    snappy=Math.max(0,Math.min(1,snappy*1.1-.05));const MF=[1,2,3.18,4.16,5.62],f=[],gain=[0,0,0,0,0],R=[];
    for(let i=0;i<5;i++){f[i]=Math.min(f0*MF[i],.499);R[i]=new Svf();R[i].set(tanX(f[i]),1+f[i]*(i===0?q:q*.25))}
    if(tone<.666667){tone*=1.5;gain[0]=1.5+(1-tone)*(1-tone)*4.5;gain[1]=2*tone+.15}else{tone=(tone-.666667)*3;gain[0]=1.5-tone*.5;gain[1]=2.15-tone*.7;for(let i=2;i<5;i++){gain[i]=tone;tone*=tone}}
    const fn=Math.min(f0*16,.499),nf=new Svf();nf.set(tanX(fn),1+fn*1.5);let pr=kTrig,pulse_=0,ph=3+7*accent,plp=0,nEnv=2;
    for(let s=0;s<n;s++){let pulse;if(pr){--pr;pulse=pr?ph:ph-1;pulse_=pulse}else{pulse_*=1-1/kPulseDecay;pulse=pulse_}
      plp+=.75*(pulse-plp);let shell=0;for(let i=0;i<5;i++){if(!gain[i])continue;const ex=i===0?(pulse-plp)+.006*pulse:.026*pulse;R[i].step(ex);shell+=gain[i]*(R[i].bp+ex*leak)}
      shell=softClip(shell);let noise=2*Math.random()-1;if(noise<0)noise=0;nEnv*=nDecay;noise*=nEnv*snappy*2;nf.step(noise);out[s]=nf.bp+shell*(1-snappy)}
    return out}
  /* hi_hat.h: six detuned square waves (the 808's metallic noise), coloured by a resonant band-pass, a "swing" VCA and a high-pass */
  function hiHat(sr,o,secs){const n=Math.floor(sr*secs),out=new Float32Array(n),f0=o.hz/sr,tone=o.tone,decay=o.decay,accent=o.accent==null?1:o.accent;let noisy=o.noise||0;
    const k=48000/sr,envDecay=1-.003*k*semi(-decay*84),ratios=[1,1.304,1.466,1.787,1.932,2.536],inc=ratios.map(r=>Math.min(2*f0*r,.499)),ph=[0,0,0,0,0,0];
    let env=(1.5+.5*(1-decay))*(.3+.7*accent);const cutoff=Math.min(150/sr*semi(tone*72),16000/sr),col=new Svf(),hpf=new Svf();col.set(tanX(cutoff),3+3*tone);hpf.set(tanX(cutoff),.5);
    noisy*=noisy;const nfq=Math.min(f0*(16+16*(1-noisy)),.5);let clock=0,nS=0;
    for(let i=0;i<n;i++){let m=0;for(let j=0;j<6;j++){ph[j]+=inc[j];if(ph[j]>=1)ph[j]-=1;if(ph[j]>=.5)m++}
      col.step(.33*m-1);let x=col.bp;clock+=nfq;if(clock>=1){clock-=1;nS=Math.random()-.5}x+=noisy*(nS-x);
      env*=envDecay;x*=x>0?4:.1;x=x/(1+Math.abs(x));x=(x+.1)*env;hpf.step(x);out[i]=hpf.hp}
    return out}
  return {bassDrum,snareDrum,hiHat}})();
/* fill a kit's kick, snare and hats from the Plaits models (pl = the knob positions, as on the module: tone = TIMBRE, decay = MORPH) */
function plaitsKit(K,pl,sr,kf){const nrm=(a,p)=>DSP.norm(a,p),fade=a=>{const n=Math.min(a.length,Math.floor(sr*.01));for(let i=0;i<n;i++)a[a.length-1-i]*=i/n;return a};
  if(pl.k)K.kick=nrm(fade(PLAITS.bassDrum(sr,{hz:kf*(pl.k.oct||1),tone:pl.k.tone,decay:pl.k.decay,attackFm:pl.k.afm,selfFm:pl.k.sfm},pl.k.len||.5)),.95);
  if(pl.s)K.snare=nrm(fade(PLAITS.snareDrum(sr,{hz:pl.s.hz,tone:pl.s.tone,decay:pl.s.decay,snappy:pl.s.snappy},pl.s.len||.4)),.9);
  if(pl.h){K.ch=nrm(fade(PLAITS.hiHat(sr,{hz:pl.h.hz,tone:pl.h.tone,decay:pl.h.chd,noise:pl.h.noise},.12)),.5);K.oh=nrm(fade(PLAITS.hiHat(sr,{hz:pl.h.hz,tone:pl.h.tone,decay:pl.h.ohd,noise:pl.h.noise},.7)),.5)}}
