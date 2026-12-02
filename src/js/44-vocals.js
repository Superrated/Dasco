function playVox(i,t){const v=S.vox[i];if(!v.buf||!ctx)return;if(v.rev&&!v.bufR){const d=v.buf.getChannelData(0),r=ctx.createBuffer(1,d.length,v.buf.sampleRate),o=r.getChannelData(0);for(let k=0;k<d.length;k++)o[k]=d[d.length-1-k];v.bufR=r}const BUF=v.rev?v.bufR:v.buf;if(v.live)v.live.forEach(s=>{try{s.stop(t)}catch(e){}});v.live=[];
  const rate=Math.pow(2,v.tune/12),dur=BUF.duration/rate*(v.stut?1.6:1);const g=G(1);let dest=wornIn(v.worn,t,dur,M.vox);
  /* ROBOT: ring modulation at a low pitch, a classic vocoder-ish robot voice */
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
