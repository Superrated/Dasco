function playVox(i,t){const v=S.vox[i];if(!v.buf||!ctx)return;if(v.rev&&!v.bufR){const d=v.buf.getChannelData(0),r=ctx.createBuffer(1,d.length,v.buf.sampleRate),o=r.getChannelData(0);for(let k=0;k<d.length;k++)o[k]=d[d.length-1-k];v.bufR=r}const BUF=v.fx==='tune'&&!v.rev?voxTuned(v):v.rev?v.bufR:v.buf;if(v.live)v.live.forEach(s=>{try{s.stop(t)}catch(e){}});v.live=[];
  const rate=Math.pow(2,v.tune/12),dur=BUF.duration/rate*(v.stut?1.6:1);const g=G(1);let dest=wornIn(v.worn,t,dur,M.vox);
  /* ROBOT: ring modulation at a low pitch, a classic vocoder-ish robot voice */
  /* v0.241: VOCODER and TALKBOX take your voice as the shape of a synth */
  if(v.fx==='vocoder'||v.fx==='talkbox'){const car=voxCarrier(v,t,dur,v.fx==='talkbox'),dry=G(v.fx==='talkbox'?.12:.08);g.connect(dry).connect(dest);const inp=vocode(dest,t,dur,car,v.fx==='talkbox'?10:14,v.fx==='talkbox'?5:7);g.connect(inp)}else
  if(v.robot){const rm=G(0),ro=osc('sine',55*Math.pow(2,((S.key+3)%12)/12),t),dry=G(.25);ro.connect(rm.gain);ro.start(t);ro.stop(t+dur+.3);rm.connect(dest);dry.connect(dest);g.connect(dry);g.connect(rm)}else g.connect(dest);
  if(v.space&&M.plate){const sg=G(.9);g.connect(sg).connect(M.plate)}if(v.echo){const eg=G(.55);g.connect(eg).connect(M.echoIn)}
  const mk=(at,d)=>{const s=ctx.createBufferSource();s.buffer=BUF;s.playbackRate.value=rate;if(v.worn===1){const l=osc('sine',.7,at),lg=G(.006*rate);l.connect(lg).connect(s.playbackRate);l.start(at);l.stop(at+dur+.2)}s.connect(g);if(d)s.start(at,0,d);else s.start(at);v.live.push(s)};
  if(v.stut){const sl=60/S.bpm/2;for(let k=0;k<3;k++)mk(t+k*sl,sl*.9);mk(t+3*sl)}else mk(t);v.flash=performance.now();
  if(M.chank){const base=partGain('chank');M.chank.gain.setTargetAtTime(base*.5,t,.02);M.chank.gain.setTargetAtTime(base,t+dur,.1)}}
/* worn texture for vocal hooks: 1 tape, 2 radio, 3 old TV */
const WORN=['CLEAN','TAPE','RADIO','TV'];
function wornIn(kind,t,dur,dest,src){if(!kind)return dest;const sh=ctx.createWaveShaper();sh.curve=M.bassSh.curve;
  if(kind===1){const lp=BQ('lowpass',5200,.7),g=G(.8);lp.connect(sh).connect(g).connect(dest);return lp}
  if(kind===2){const hp=BQ('highpass',520,.8),lp=BQ('lowpass',2800,1.4),pre=G(2.5),g=G(.45);hp.connect(lp).connect(pre).connect(sh).connect(g).connect(dest);return hp}
  const hp=BQ('highpass',330,.7),lp=BQ('lowpass',4800,.8),pk=BQ('peaking',1300,1);pk.gain.value=5;hp.connect(lp).connect(pk).connect(dest);
  const n=noiseSrc(t,dur+.1),nh=BQ('highpass',2500),ng=G(.025);n.connect(nh).connect(ng).connect(dest);
  const w=osc('sine',15600,t),wg=G(.004);w.connect(wg).connect(dest);w.start(t);w.stop(t+dur+.1);return hp}

/* ---------- v0.241 VOICE EFFECTS per vocal pad: AUTO-TUNE, VOCODER, TALKBOX ----------
   Pitch is tracked once per vocal (autocorrelation, 10 ms steps). AUTO-TUNE snaps every frame to the nearest note of your scale
   (a hard, modern snap) with grain overlap-add, so the timing stays. VOCODER: 14 bands; your voice's loudness in each band opens
   the same band of a choir of saws playing the chord. TALKBOX: a single bright synth voice that sings your melody (snapped to the scale),
   shaped by your voice through 10 bands. */
const VOX_FX=[['none','NONE'],['tune','AUTO-TUNE'],['vocoder','VOCODER'],['talkbox','TALKBOX']];
function voxPitch(buf){if(buf._f0)return buf._f0;const sr=buf.sampleRate,d=buf.getChannelData(0),ds=2,x=[];for(let i=0;i<d.length;i+=ds)x.push(d[i]);const r=sr/ds,hop=Math.round(r*.01),W=Math.round(r*.04),lo=Math.floor(r/500),hi=Math.ceil(r/70),out=[];
  for(let s=0;s+W+hi<x.length;s+=hop){let e=0;for(let i=0;i<W;i++)e+=x[s+i]*x[s+i];if(e/W<1e-5){out.push(0);continue}let best=0,bl=0;
   for(let l=lo;l<=hi;l++){let c=0,n1=0,n2=0;for(let i=0;i<W;i+=2){c+=x[s+i]*x[s+i+l];n1+=x[s+i]*x[s+i];n2+=x[s+i+l]*x[s+i+l]}const v=c/Math.sqrt(n1*n2+1e-12);if(v>best){best=v;bl=l}}
   out.push(best>.55?r/bl:0)}
  for(let i=1;i<out.length-1;i++){if(out[i]&&out[i-1]&&out[i+1]){const a=[out[i-1],out[i],out[i+1]].sort((p,q)=>p-q);out[i]=a[1]}}return buf._f0=out}
const hzMidi=f=>69+12*Math.log2(f/440),midiHz=m=>440*Math.pow(2,(m-69)/12);
function snapScale(m){const pcs=SCALE.map(s=>(S.key+s)%12);let best=Math.round(m),bd=99;for(let k=Math.floor(m)-2;k<=Math.ceil(m)+2;k++){if(!pcs.includes(((k%12)+12)%12))continue;const dd=Math.abs(k-m);if(dd<bd){bd=dd;best=k}}return best}
function voxTuned(v){const buf=v.buf;if(v.bufT&&v.bufT._src===buf)return v.bufT;const sr=buf.sampleRate,d=buf.getChannelData(0),f0=voxPitch(buf),hop=Math.round(sr*.01),G2=Math.round(sr*.04),out=new Float32Array(d.length+G2),norm=new Float32Array(d.length+G2);
  for(let k=0;k*hop<d.length;k++){const c=k*hop,f=f0[k]||0;let ratio=1;if(f){const m=hzMidi(f);ratio=Math.pow(2,(snapScale(m)-m)/12)}
   for(let i=0;i<G2;i++){const w=.5-.5*Math.cos(2*Math.PI*i/G2),pos=c+(i-G2/2)*ratio;const p0=Math.floor(pos);if(p0<0||p0+1>=d.length)continue;const fr=pos-p0,val=d[p0]*(1-fr)+d[p0+1]*fr,o=c-G2/2+i;if(o<0||o>=out.length)continue;out[o]+=val*w;norm[o]+=w}}
  const b=ctx.createBuffer(1,d.length,sr),o=b.getChannelData(0);for(let i=0;i<d.length;i++)o[i]=norm[i]>1e-3?out[i]/norm[i]:0;b._src=buf;v.bufT=b;return b}
/* the band vocoder: mod = your voice, car = the synth; returns the node to send your voice into */
function vocode(dest,t,dur,carrier,nb,gain){const lo=160,hi=7200,inp=G(1),out=G(gain);out.connect(dest);const abs=ctx.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.abs(i/128-1);abs.curve=c;
  for(let k=0;k<nb;k++){const f=lo*Math.pow(hi/lo,(k+.5)/nb),q=nb>12?7:5,mb=BQ('bandpass',f,q),cb=BQ('bandpass',f,q),ab=ctx.createWaveShaper(),lp=BQ('lowpass',28,.5),vca=G(0);ab.curve=c;
   inp.connect(mb).connect(ab).connect(lp).connect(vca.gain);carrier.connect(cb).connect(vca).connect(out)}return inp}
function voxCarrier(v,t,dur,talk){const end=t+dur+.3,mix=G(talk?.5:.32);
  if(talk){const f0=voxPitch(v.buf),rate=Math.pow(2,(v.tune||0)/12),o=osc('sawtooth',220,t),o2=osc('square',220,t),g2=G(.35);o2.connect(g2).connect(mix);o.connect(mix);let last=pcNear(S.key,57);
   f0.forEach((f,k)=>{const at=t+k*.01/rate;if(at>end)return;let m=last;if(f){m=snapScale(hzMidi(f*rate));last=m}o.frequency.setTargetAtTime(midiHz(m),at,.008);o2.frequency.setTargetAtTime(midiHz(m),at,.008)});o.start(t);o.stop(end);o2.start(t);o2.stop(end)}
  else{const bar=Math.floor((S.vstep||0)/16)%4,ci=S.slots[bar]??S.slots[0];chordNotes(ci,48).concat(chordNotes(ci,60)).forEach((m,j)=>{const o=osc('sawtooth',midiHz(m),t);o.detune.value=(j%2?7:-7);o.connect(mix);o.start(t);o.stop(end)});
   const nz=ctx.createBufferSource(),n=ctx.sampleRate,nbuf=ctx.createBuffer(1,n,n),nd=nbuf.getChannelData(0);for(let i=0;i<n;i++)nd[i]=Math.random()*2-1;nz.buffer=nbuf;nz.loop=true;const hp=BQ('highpass',5000,.7),ng=G(.08);nz.connect(hp).connect(ng).connect(mix);nz.start(t);nz.stop(end)}
  return mix}
