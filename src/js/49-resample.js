/* ---------- SAMPLE IT: the band resampled, disco house style ----------
   SAMPLE 2 BARS records the whole band (before the master bus) on the beat. The recording then replaces the band:
   chopped into 32 slices (16ths), through a resonant 24 dB filter, a phaser and a kick pump. Live drums can stay on top.
   The sample is kept in this browser (IndexedDB) so it survives a reload. Knobs live in knobsFor('sample') (46-walk.js). */
S.smp=S.smp||{on:false};
const smpK=(k,d)=>kn('sample',k,d);
let SMP=null; /* {buf, rev, bars} */
const CHOPS=[['straight',b=>Array.from({length:32},(_,i)=>i)],
 ['half-bar repeat',b=>[...r8(0),...r8(0),...r8(16),...r8(16)]],
 ['beat stutter',b=>[0,1,2,3,0,1,2,3,8,9,10,11,12,13,14,15,16,17,18,19,16,17,18,19,24,25,26,27,28,29,30,31]],
 ['french chop',b=>[0,1,2,3,0,1,2,3,4,5,4,5,6,7,6,7,16,17,18,19,16,17,18,19,20,21,20,21,22,23,22,23]],
 ['roll',b=>[...Array.from({length:24},(_,i)=>i),24,25,24,25,24,24,24,24]],
 /* v0.190: more chops. -1 is a rest (silence on that 16th) */
 ['one-beat loop',b=>[...[0,1,2,3],...[0,1,2,3],...[0,1,2,3],...[0,1,2,3],...[16,17,18,19],...[16,17,18,19],...[16,17,18,19],...[16,17,18,19]]],
 ['gated 8ths',b=>Array.from({length:32},(_,i)=>i%2?-1:i)],
 ['dub gate',b=>Array.from({length:32},(_,i)=>i%8<4?i:-1)],
 ['skip the 2',b=>Array.from({length:32},(_,i)=>(i%16>=4&&i%16<8)?-1:i)],
 ['3-3-2 stabs',b=>{const o=[];for(let h=0;h<2;h++)for(const [st,n] of [[0,3],[3,3],[6,2],[8,3],[11,3],[14,2]])for(let k=0;k<n;k++)o.push(k===0?h*16+st:k<2?h*16+st+k:-1);return o}],
 ['bar swap',b=>[...Array.from({length:16},(_,i)=>16+i),...Array.from({length:16},(_,i)=>i)]],
 ['call & answer',b=>[...r8(0),...r8(8),...r8(0),...[0,1,2,3,0,1,2,3]]],
 ['shuffle slices',b=>[0,1,8,9,4,5,12,13,2,3,10,11,6,7,14,15,16,17,24,25,20,21,28,29,18,19,26,27,22,23,30,31]],
 ['end roll',b=>[...Array.from({length:24},(_,i)=>i),24,25,26,27,24,25,24,24]],
 ['build roll',b=>[...r8(0),...r8(8),0,1,0,1,0,1,0,1,0,0,0,0,0,0,0,0]],
 ['beat flip',b=>[4,5,6,7,0,1,2,3,12,13,14,15,8,9,10,11,20,21,22,23,16,17,18,19,28,29,30,31,24,25,26,27]],
 ['reverse',b=>Array.from({length:32},(_,i)=>i)],
 /* v1.0 rework: two chops house producers reach for first. They come after 'reverse' so loops saved before keep their chop */
 ['offbeat stabs',b=>Array.from({length:32},(_,i)=>i%4>=2?i:-1)],
 ['bar hits',b=>Array.from({length:32},(_,i)=>i%16<4?i:-1)],
 /* v1.0 research pass: the filter-house move of looping the first two beats and only then letting the phrase finish */
 ['hold + release',b=>[0,1,0,1,0,1,6,7].flatMap(q=>[0,1,2,3].map(i=>q*4+i))],
 /* v1.0: the loop started one beat later: same sound, another groove (the oldest sampler trick) */
 ['start on 2',b=>Array.from({length:32},(_,i)=>(i+4)%32)]];
/* the chop picker (RHYTHM page): the chops that are musically useful, in the order of the grid. [chop name, label on the tile] */
/* Chosen against how disco and filter house records are really chopped (research, Dec 2026):
   - the untouched loop is the default, and short loops of a beat or two are the main building block (row 1, LOOP IT);
   - the famous flips work on whole beats: beats put in another order, a beat stuttered, the sample reversed (row 2, FLIP IT);
   - the rest of the groove comes from silence: the loop gated to the offbeats, to stabs, to one hit per bar (row 3, GATE IT).
   Chops that only shuffled 16ths around (they break the feel of the sample) are no longer offered. [chop name, label, family] */
const CHOP_PICK=[['straight','STRAIGHT','loop'],['half-bar repeat','HALF-BAR','loop'],['one-beat loop','ONE BEAT','loop'],['hold + release','HOLD+GO','loop'],
 ['beat flip','BEAT SWAP','flip'],['beat stutter','STUTTER','flip'],['french chop','FRENCH CHOP','flip'],['reverse','REVERSE','flip'],
 /* v1.0 row 3: two more ways to turn the loop round (START ON 2, BAR SWAP) took the place of 3-3-2 and BAR HITS, which only cut holes in a full loop */
 ['start on 2','START ON 2','flip'],['bar swap','BAR SWAP','flip'],['offbeat stabs','OFFBEATS','gate'],['end roll','END ROLL','gate']];
/* WHEN the chop plays: all the time, or only at the turn (the last 2 bars of every 8). On records the stutter edit is punctuation: the loop runs untouched and the chop marks the end of the phrase */
const chopTurn=()=>!!(S.kn&&S.kn.sample&&S.kn.sample.chopTurn),chopNow=()=>!chopTurn()||Math.floor((S.abs||0)/32)%4===3;
const CHOP_OLD=17;/* how many chops the old CHOP knob stepped through */
function r8(a){return Array.from({length:8},(_,i)=>a+i)}
const chopIdx=()=>{const n=S.kn&&S.kn.sample&&S.kn.sample.chopN;if(n){const i=CHOPS.findIndex(c=>c[0]===n);if(i>=0)return i}return Math.min(CHOP_OLD-1,Math.floor(smpK('chop',0)*CHOP_OLD))},chopRev=()=>CHOPS[chopIdx()][0]==='reverse';
function chopSet(name){S.kn=S.kn||{};S.kn.sample={...(S.kn.sample||{}),chopN:name};saveSoon()}

/* the loop's own channel: two low-pass stages (24 dB) with resonance, a phaser, the pump */
function smpChain(){if(M.smpIn)return;M.smpIn=G(1);M.smpF1=BQ('lowpass',20000,.7);M.smpF2=BQ('lowpass',20000,.7);M.smpPump=G(1);M.smpOut=G(1);
  M.smpPhW=G(0);const l=osc('sine',.35,0),lg=G(1500);l.connect(lg);l.start();M.smpPhL=l;let pr=M.smpF2;const aps=[];for(let i=0;i<4;i++){const a=BQ('allpass',900,.5);lg.connect(a.frequency);pr.connect(a);pr=a}
  M.smpIn.connect(M.smpF1).connect(M.smpF2).connect(M.smpPump);pr.connect(M.smpPhW).connect(M.smpPump);M.smpPump.connect(M.smpOut).connect(M.musicBus);smpApply()}
/* v0.190 FILTER TYPE (low / band / high pass) and SWEEP (the filter moves by itself, in time: 4 bars down to 1 beat) */
const SMP_FT=[['lowpass','LOW PASS'],['bandpass','BAND PASS'],['highpass','HIGH PASS']],smpFT=()=>SMP_FT[Math.min(2,Math.floor(smpK('ftype',0)*3))];
const SMP_SW=[[0,'off'],[16,'4 bars'],[8,'2 bars'],[4,'1 bar'],[2,'half bar'],[1,'1 beat']],smpSW=()=>SMP_SW[Math.min(5,Math.floor(smpK('sweep',0)*6))];
/* BAND: how much of the band plays with the loop. 0 = the loop alone, up to the whole band on top (the loop then loses its low end so the bass stays clean) */
function smpApply(){try{markSwap()}catch(e){}if(!M.smpIn)return;const t=ctx.currentTime,ft=smpFT()[0],q=.7+smpK('res',.3)*14;let hz=80*Math.pow(2,smpK('filter',1)*8);if(ft==='highpass')hz=Math.max(30,hz/16);
  [M.smpF1,M.smpF2].forEach((f,i)=>{if(f.type!==ft)f.type=ft;f.frequency.setTargetAtTime(Math.min(20000,hz),t,.02);f.Q.setTargetAtTime(ft==='bandpass'?Math.max(1,q*.5):(i?q:.7+q*.3),t,.02)});
  {const sw=smpSW()[0];if(!M.smpLfo){M.smpLfo=osc('sine',1,0);M.smpLfoG=G(0);M.smpLfo.connect(M.smpLfoG);M.smpLfoG.connect(M.smpF1.detune);M.smpLfoG.connect(M.smpF2.detune);M.smpLfo.start()}
   M.smpLfo.frequency.setTargetAtTime(sw?S.bpm/60/sw:.1,t,.02);M.smpLfoG.gain.setTargetAtTime(sw?2400:0,t,.05)}
  {/* v1.0: the loop loses its low end whenever your bass plays with it (it used to only when the loop sat on top of the whole band) */const full=!['bass','alone','dp','kick'].includes(smpMix())&&!S.smpSolo&&!(S.players.bass&&S.players.bass.mute)&&!(SMP&&SMP.src&&SMP.src!=='band');if(!M.smpLC){M.smpLC=BQ('highpass',20,.7);try{M.smpOut.disconnect()}catch(e){}M.smpOut.connect(M.smpLC).connect(M.musicBus)}M.smpLC.frequency.setTargetAtTime(full?190:20,t,.05)}
  /* v0.232: the phaser sweeps in time (one slow jet-plane pass every 2 bars), VINYL adds crackle, wow and flutter */
  if(M.smpPhL)M.smpPhL.frequency.setTargetAtTime(S.bpm/60/8,t,.05);
  {const v=smpK('vinyl',0);if(!M.smpWowG){M.smpWowG=G(0);const w=osc('sine',.55,0),wg=G(1),f=osc('sine',6.3,0),fg=G(.18);w.connect(wg).connect(M.smpWowG);f.connect(fg).connect(M.smpWowG);w.start();f.start();
    const n=ctx.sampleRate*4,nb=ctx.createBuffer(1,n,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<n;i++){d[i]=Math.random()<.0006?(Math.random()*2-1)*(Math.random()<.2?1:.35):0}for(let i=1;i<n;i++)d[i]+=d[i-1]*.35;
    const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;M.smpCrk=G(0);const hp=BQ('highpass',1800,.7);ns.connect(hp).connect(M.smpCrk).connect(M.smpPump);ns.start()}
   M.smpWowG.gain.setTargetAtTime(v*22,t,.05);M.smpCrk.gain.setTargetAtTime(S.smp.on?v*.35:0,t,.05)}
  M.smpPhW.gain.setTargetAtTime(smpK('phaser',0)*.9,t,.03);M.smpOut.gain.setTargetAtTime(1.15*Math.pow(10,((smpK('level',.6)-.6)*30)/20),t,.03)}

/* record 2 bars of the band, starting on the next bar */
const SMP_SRC=[['band','BAND'],['keys','CHORDS'],['chank','GUITAR'],['hstr','STRINGS'],['lead','HOOK'],['drums','DRUMS'],['perc','PERC'],['bass','BASS']];
const smpSrcName=()=>(SMP_SRC.find(x=>x[0]===(S.smpSrc||'band'))||SMP_SRC[0])[1];
/* v1.0 4-BAR LOOPS: a loop is 2 or 4 bars (SMP.bars). It is always cut into 32 slices; in a 4-bar loop each slice lasts an 8th note, so chops, pads, LENGTH and START all keep working */
const smpB=()=>SMP&&SMP.bars===4?2:1,smpSpan=()=>32*sd()*smpB();
/* bars needed to hold your whole chord progression: 4 if bars 3-4 differ from bars 1-2, else 2 */
/* sampling stays at 2 bars max (your choice); it starts on the first bar of the progression so it lines up with chords 1 and 2 */
const progBars=()=>2;
/* the next start of a 2- or 4-bar phrase, so a sampled loop lines up with the chords */
function nextPhraseTime(bars){if(!S.playing)return ctx.currentTime+.5;const L=16*bars;return S.nextT+((L-S.vstep%L)%L)*sd()}
function sampleIt(){ensureAudio();if(!S.playing)start();if(S.smpRec)return;S.smp.on=false;const BARS=progBars(),sr=ctx.sampleRate,t0=nextPhraseTime(4),N=Math.round(16*BARS*sd()*sr),L=new Float32Array(N),R=new Float32Array(N);let n=0;
  const src=S.smpSrc||'band',node=src==='band'?M.master:M.post[src];if(src!=='band'&&S.players[src]&&S.players[src].mute){sgtSay(smpSrcName()+' is not playing. Pick a card for it first, or sample FROM another part.');return}const done=(L,R)=>{S.smpRec=false;smpSet(L,R,sr,S.bpm,null);SMP.bars=BARS;SMP.src=src;SMP.from='song';S.smpView='play';smpMixSet(src==='band'?'lead':src);smpApply();S.smp.on=true;smpStore();sgtSay('Got it! Now that is a disco sample. Play with FILTER and CHOP.');refreshWalk();/* v1.0 fix: the panel kept saying RECORDING after the take was in */try{if(S.mode==='walk'&&WALK[S.walk.step]==='sample')drawKnobs('sample')}catch(e){}saveSoon()};
  /* v0.198: record in the audio worklet, frame-exact. Old way (ScriptProcessor) hears its input two buffers late, so its start point was ~0.19 s early */
  if(MI){try{const rn=new AudioWorkletNode(ctx,'dd-rec',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:2,channelCountMode:'explicit',processorOptions:{t0,n:N}}),mute=G(0);node.connect(rn);rn.connect(mute).connect(ctx.destination);S.smpRec=true;sgtSay('Recording '+BARS+' bars of '+(src==='band'?'your band':'the '+smpSrcName().toLowerCase())+'... hold still!');refreshWalk();
   rn.port.onmessage=e=>{try{node.disconnect(rn)}catch(err){}rn.disconnect();done(e.data.L,e.data.R)};return}catch(e){}}
  const BS=4096,sp=ctx.createScriptProcessor(BS,2,2),mute=G(0);node.connect(sp);sp.connect(mute).connect(ctx.destination);S.smpRec=true;sgtSay('Recording 2 bars of '+(src==='band'?'your band':'the '+smpSrcName().toLowerCase())+'... hold still!');refreshWalk();
  sp.onaudioprocess=e=>{const tb=(e.playbackTime??ctx.currentTime)-2*BS/sr,a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.numberOfChannels>1?e.inputBuffer.getChannelData(1):a;
   let i0=Math.round((t0-tb)*sr);if(i0>=a.length)return;i0=Math.max(0,i0);for(let i=i0;i<a.length&&n<N;i++,n++){L[n]=a[i];R[n]=b[i]}
   if(n>=N){sp.disconnect();try{node.disconnect(sp)}catch(err){}done(L,R)}}}
function smpSet(L,R,sr,bpm,kroot,keepClean){/* v1.0: loops are mono (your choice): half the storage, and what you hear is exactly what is saved */if(R&&R!==L){const Mo=new Float32Array(L.length);for(let i=0;i<Mo.length;i++)Mo[i]=(L[i]+R[i])*.5;L=Mo;R=Mo}else R=L;const buf=ctx.createBuffer(2,L.length,sr);buf.getChannelData(0).set(L);buf.getChannelData(1).set(R);const rev=ctx.createBuffer(2,L.length,sr);
  for(let c=0;c<2;c++){const s=buf.getChannelData(c),d=rev.getChannelData(c);for(let i=0;i<s.length;i++)d[i]=s[s.length-1-i]}const cl=keepClean&&SMP?SMP.clean:{L,R};SMP={buf,rev,bpm:bpm||S.bpm,kroot:kroot==null?null:kroot,clean:cl,title:(keepClean&&SMP&&SMP.title)||'',src:(keepClean&&SMP&&SMP.src)||null,from:(keepClean&&SMP&&SMP.from)||null,credit:(keepClean&&SMP&&SMP.credit)||null};smpChain()}

/* played every 16th by the sequencer: runs of following slices play as one piece, so a straight loop is seamless */
/* v0.199 LENGTH + START: the loop can be cut to 1 bar, half a bar or 1 beat, starting anywhere (tap the wave) */
const SMP_LEN=[[32,'2 BARS'],[16,'1 BAR'],[8,'½ BAR'],[4,'1 BEAT']];
function smpLen(){return S.smpLen||32}function smpLenName(){const n=smpLen()*(SMP&&SMP.bars===4?2:1);return n>=64?'4 BARS':n>=32?'2 BARS':n>=16?'1 BAR':n>=8?'½ BAR':'1 BEAT'}
function smpStart(){return smpLen()>=32?0:((S.smpStart||0)%32+32)%32}
function smpStep(x){if(!S.smp.on||!SMP)return;smpChain();if(S.smpBuild&&x.s%16===0)smpBuildBar();
  /* v1.1 LOOP SHRINKS (a build): the loop's first bar repeats in shorter and shorter pieces: 1 bar, 1/2, 1/4, 1/8 */
  if(S.mode==='track'&&S.curBar&&S.curBar.loopRpt){const L=S.curBar.loopRpt,s16=x.s%16;if(s16%L===0)smpHit(0,x.t,L*x.d);return}
  /* v0.232 BEAT REPEAT: the last 2 beats of the next bar repeat the slice on beat 3, in 8ths, 16ths or 32nds */
  if(S.smpRpt){const R=S.smpRpt;if(R.bar==null&&x.s%16===0)R.bar=Math.floor(S.ui.s/16)>=0?x.s>>4:0;if(R.bar!=null){const s16=x.s%16;if((x.s>>4)===R.bar&&s16>=8){const st=Math.floor(x.s/16)*16+8,rr=R.rate;if(rr>=1&&(s16-8)%rr!==0)return;smpHit(st%32,x.t,rr>=1?rr*x.d:x.d/2);if(rr<1)smpHit(st%32,x.t+x.d/2,x.d/2);if(s16===15){S.smpRpt=null;try{const b=document.querySelector('#wknobs .krpt');if(b)b.classList.remove('on')}catch(e){}}return}if((x.s>>4)!==R.bar&&x.s%16===0&&R.bar!=null&&(x.s>>4)>R.bar)S.smpRpt=null}}
  /* v0.232 CHOP PADS: a recorded pad pattern replaces the chop order */
  if(S.smpPadPat&&S.smpPadOn){const s=x.s%32,k=S.smpPadPat[s];if(k!=null&&SMP.pads&&SMP.pads[k])smpHitAt(SMP.pads[k],x.t,(SMP.pads[k+1]??SMP.buf.length)-SMP.pads[k]);return}const B=smpB();if(B===2&&x.s%2)return;const s=((x.s%(32*B))/B)|0,cn=chopNow(),ord=cn?CHOPS[chopIdx()][1]():CHOPS[0][1](),rev=cn&&chopRev(),LN=smpLen(),ST=smpStart(),Q=i=>ord[i]<0?-1:(ST+ord[i]%LN)%32;if(ord[s]<0){S.smpRun=0;return}
  const semi=smpSemi(),cut=Math.abs(semi)>.05?4:16;
  if(s>0&&Q(s)===Q(s-1)+1&&S.smpRun>0){S.smpRun--;return}let k=1;while(s+k<32&&ord[s+k]>=0&&Q(s+k)===Q(s+k-1)+1&&(s+k)%cut!==0)k++;S.smpRun=k-1;
  const buf=smpPlayBuf(rev),sl=buf.duration/32,rate=(buf.duration/32)/(sd()*B)*Math.pow(2,semi/12),dur=k*x.d*B,src=ctx.createBufferSource(),g=G(0);
  src.buffer=buf;src.playbackRate.value=rate;const off=(rev?31-Q(s)-(k-1):Q(s))*sl;g.gain.setValueAtTime(0,x.t);g.gain.linearRampToValueAtTime(1,x.t+.002);g.gain.setValueAtTime(1,x.t+dur-.003);g.gain.linearRampToValueAtTime(0,x.t+dur);
  if(M.smpWowG)M.smpWowG.connect(src.detune);src.connect(g).connect(M.smpIn);src.start(x.t,Math.max(0,off),dur*rate+.01);src.stop(x.t+dur+.02);
  /* v0.214: the loop's pump is triggered by the kick itself (see pumpAt), the same sidechain as the band */}
/* v0.190: the BAND knob decides what plays with the loop (default: the whole band, on top) */
const smpOn=()=>S.smp.on&&SMP&&!S.walkSolo/* v1.0: any SOLO (a card step or the pattern writer) silences the loop too */&&(S.mode!=='walk'||S.walk.smpOk||S.walk.step>=WALK.indexOf('sample'))&&(S.mode!=='track'||(S.curBar?S.curBar.smp!==false:smpInBlk(S.blk)));/* v0.211: in the blocks, only in bars where the loop is in */
/* v0.203 BAND knob: one control for what plays with the loop. Full band on top, the band minus one part (the loop replaces it), or less and less band */
const SMP_MIX=[['full','nothing'],['bass','the bass'],['lead','the hook'],['keys','the chords'],['chank','the guitar'],['hstr','the strings'],['perc','the perc'],['drums','the drums'],['dp','all but drums'],['kick','all but the kick'],['alone','everything']];
const SMP_REP=SMP_MIX.slice(1,8).map(([k,n])=>[k,n.slice(4).toUpperCase()]);
function smpMixI(){return Math.max(0,Math.min(SMP_MIX.length-1,Math.round(smpK('mix',.2)*(SMP_MIX.length-1))))}
function smpMix(){return SMP_MIX[smpMixI()][0]}function smpMixL(){return SMP_MIX[smpMixI()][1]}
function smpMixSet(k){const i=SMP_MIX.findIndex(x=>x[0]===k);setKn('sample','mix',Math.max(0,i)/(SMP_MIX.length-1))}
function smpRep(){const m=smpMix();return SMP_REP.some(x=>x[0]===m)?m:null}
function smpRepName(){const x=SMP_REP.find(y=>y[0]===smpRep());return x?x[1]:'NONE'}
function smpPartOn(p){if(!smpOn())return true;if(S.smpSolo)return false;const m=smpMix();if(m==='full')return true;if(m==='alone')return false;if(m==='dp')return p==='drums'||p==='perc';if(m==='kick')return p==='drums';return p!==m}
const smpKickOnly=()=>smpOn()&&smpMix()==='kick';

/* keep the sample in this browser */
/* v1.0 SMALL AUDIO: every loop and vocal is stored as ONE channel of 16-bit numbers (it was two channels of 32-bit, twice over for loops: an 8 times saving).
   auCompact makes that form for storing, auExpand turns a stored record (new or old) back into what the app plays. */
function auCompact(v){const o={...v},L=v.L,R=v.R;if(!(L instanceof Int16Array)){const n=L.length,q=new Int16Array(n),two=R&&R!==L&&R.length===n;for(let i=0;i<n;i++){const x=two?(L[i]+R[i])*.5:L[i];q[i]=Math.max(-32768,Math.min(32767,Math.round(x*32767)))}o.L=q}delete o.R;delete o.cL;delete o.cR;delete o.id;o.i16=1;return o}
function auExpand(v){if(!v||!v.i16||!(v.L instanceof Int16Array))return v;const n=v.L.length,f=new Float32Array(n);for(let i=0;i<n;i++)f[i]=v.L[i]/32767;return {...v,L:f,R:f}}
function smpDB(){return new Promise((res,rej)=>{try{const r=indexedDB.open('discodasco',3);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('smp'))d.createObjectStore('smp');if(!d.objectStoreNames.contains('crate'))d.createObjectStore('crate');/* v1.0: the loop and vocals that belong to a saved groove */if(!d.objectStoreNames.contains('audio'))d.createObjectStore('audio')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
function smpPack(){const b=SMP.buf;return auCompact({L:b.getChannelData(0),sr:b.sampleRate,bpm:SMP.bpm,kroot:SMP.kroot,title:SMP.title,src:SMP.src||null,from:SMP.from||null,credit:SMP.credit||null,bars:SMP.bars||2,kind2:SMP.kind||null})}
function smpUnpack(v,keep){v=auExpand(v);smpSet(v.cL||v.L,v.cR||v.R,v.sr,v.bpm,v.kroot);if(v.kind2)SMP.kind=v.kind2;SMP.title=v.title||'';SMP.src=v.src||null;SMP.from=v.from||null;SMP.credit=v.credit||null;if(v.cL)smpSet(v.L,v.R,v.sr,v.bpm,v.kroot,true);SMP.bars=v.bars||2}
async function smpStore(){if(!SMP)return;try{const db=await smpDB();db.transaction('smp','readwrite').objectStore('smp').put(smpPack(),'loop')}catch(e){}}
/* v1.0 NEW GROOVE starts without a sample loop; the old one is kept aside so BRING BACK can return it */
let SMP_PREV=null;
async function smpForget(startup){SMP_PREV={buf:SMP,on:S.smp.on,vox:S.vox.map(v=>({...v}))};SMP=null;S.smp.on=false;S.smpSolo=false;S.smpPadPat=null;S.smpView=null;
  /* at app start the old loop is not loaded yet: park it as 'prev' in the browser so BRING BACK can still find it */
  try{const db=await smpDB(),os=()=>db.transaction('smp','readwrite').objectStore('smp');if(startup){const v=await new Promise(res=>{const q=db.transaction('smp').objectStore('smp').get('loop');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)});if(v)os().put(v,'prev');else os().delete('prev')}else os().delete('prev');os().delete('loop')}catch(e){}}
function smpBack(on){const P=SMP_PREV;SMP_PREV=null;if(P)P.vox.forEach((v,i)=>{if(S.vox[i]&&v.buf)Object.assign(S.vox[i],{buf:v.buf,bufR:v.bufR,bufT:v.bufT,credit:v.credit})});
  if(!P||!P.buf){(async()=>{try{ensureAudio();const db=await smpDB();const v=await new Promise(res=>{const q=db.transaction('smp').objectStore('smp').get('prev');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)});if(!v)return;smpUnpack(v);S.smp.on=on!==false;db.transaction('smp','readwrite').objectStore('smp').delete('prev');try{smpApply()}catch(e){}smpStore();refresh()}catch(e){}})();return}SMP=P.buf;S.smp.on=P.on;try{smpApply()}catch(e){}smpStore()}
async function smpRestore(){try{const db=await smpDB();const v=await new Promise((res,rej)=>{const q=db.transaction('smp').objectStore('smp').get('loop');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  if(v&&ctx&&!SMP)smpUnpack(v)}catch(e){}}

/* the waveform on the SAMPLE IT page, with the slices and the playhead */
function drawSample(g,W,H,L,d){g.fillStyle='#261a1f';g.fillRect(0,0,W,H);if(!SMP){g.fillStyle='#bfae9a';g.textAlign='center';g.fillText(S.smpRec?'RECORDING…':S.digging?'DIGGING…':smpPick()==='rec'?'TAP DIG: A RANDOM RECORD, CREDITED':smpPick()==='file'?'CHOOSE A WAV FILE FROM YOUR PHONE':smpPick()==='lib'?'PICK ONE OF YOUR SAVED LOOPS':'SAMPLE '+progBars()+' BARS OF YOUR GROOVE, ON THE BEAT',W/2,H/2);g.textAlign='left';return}
  const a=SMP.buf.getChannelData(0),n=a.length,col=COL.vox,step=Math.max(1,Math.floor(n/W));g.fillStyle=col;g.globalAlpha=S.smp.on?.85:.35;
  for(let x=0;x<W;x++){let m=0;const i0=Math.floor(x/W*n);for(let i=i0;i<i0+step&&i<n;i+=4)m=Math.max(m,Math.abs(a[i]));const h=m*H*.9;g.fillRect(x,H/2-h/2,1,Math.max(1,h))}
  g.globalAlpha=1;for(let s=0;s<32;s++){g.fillStyle=s%16===0?'rgba(243,230,208,.35)':s%4===0?'rgba(243,230,208,.15)':'rgba(243,230,208,.05)';g.fillRect(s/32*W,0,Math.max(1,d*.6),H)}
  if(smpLen()<32){const a0=smpStart(),LN=smpLen();g.fillStyle='rgba(0,0,0,.55)';for(let s=0;s<32;s++){const inn=((s-a0+32)%32)<LN;if(!inn)g.fillRect(s/32*W,0,W/32+1,H)}g.fillStyle='#e9b949';g.fillRect(a0/32*W,0,2*d,H)}
  {const rp=smpMix()!=='full',t=S.smp.on?(S.smpSolo?'SOLO':smpMix()==='full'?'ON TOP':'REPLACES '+smpMixL().toUpperCase()):'LOOP OFF';g.font=`700 ${10*d}px 'Barlow Condensed',sans-serif`;const tw=g.measureText(t).width;g.fillStyle='rgba(29,19,22,.8)';g.fillRect(W-tw-12*d,2*d,tw+10*d,14*d);g.fillStyle=rp&&S.smp.on?'#e9b949':'#f3e6d0';g.textBaseline='middle';g.fillText(t,W-tw-7*d,9*d)}
  {const t2=smpLenName()+(smpLen()<32?' · from beat '+(Math.floor(smpStart()*smpB()/4)+1)+(smpStart()%4?'.'+(smpStart()%4+1):''):'')+(SMP.from==='rec'&&SMP.credit?' · '+String(SMP.credit.artist).slice(0,24):'');const tw2=g.measureText(t2).width;g.fillStyle='rgba(29,19,22,.8)';g.fillRect(2*d,2*d,tw2+10*d,14*d);g.fillStyle='#f3e6d0';g.fillText(t2,7*d,9*d)}
  if(S.playing&&S.smp.on&&S.ui.s>=0){const ord=CHOPS[chopIdx()][1](),o=ord[S.ui.s%32],sl=o<0?-1:(smpStart()+o%smpLen())%32;g.fillStyle='rgba(243,230,208,.25)';g.fillRect(sl/32*W,0,W/32,H);g.fillStyle='#f3e6d0';g.fillRect((S.ui.s%32)/32*W,0,2*d,H)}}

/* ---------- CRATE DIG: pull 2 bars from a free (Creative Commons / public domain) recording on the Internet Archive ----------
   Pick a genre, DIG a record, then DICE for another 2 bars of the same record. Keyless Advanced Search + Metadata APIs.
   Claude artifacts may block other websites; then it says so. */
/* v1.0 CRATES, tuned to what disco house and French house producers sample: late-70s / early-80s disco, boogie, funk and soul first,
   then jazz-funk, Latin and Afro grooves, gospel, the strings of film and library records, and synth / Italo. Two voice crates (speech, choir) come last.
   Gone: rock & psych, world & folk, blues, swing & bebop, techno & ambient, symphonies. Latin and Afro share a crate.
   The music crates come first (DIG_MUSIC of them): ANY CRATE picks among those only. */
const DIG_GENRES=[['DISCO & BOOGIE','disco OR boogie OR "nu disco" OR "italo disco" OR "disco house" OR "french house"'],['FUNK & SOUL','funk OR soul OR "p-funk" OR motown OR "rhythm and blues" OR "r&b"'],
 ['JAZZ-FUNK','jazz OR fusion OR "jazz funk" OR "jazz-funk" OR "soul jazz" OR "acid jazz"'],['LATIN & AFRO','latin OR salsa OR samba OR bossa OR afrobeat OR highlife OR afro OR "latin jazz"'],
 ['GOSPEL','gospel OR spiritual OR "gospel music"'],['STRINGS & FILM','orchestra OR strings OR soundtrack OR "library music" OR "easy listening" OR "film music"'],
 ['SYNTH & ITALO','synth OR synthpop OR italo OR electro OR "new wave" OR synthwave OR electronic'],
 ['SPEECH','spoken OR speech OR radio OR poetry OR sermon'],['CHOIR','choir OR choral OR chorale OR chorus OR acappella OR chant']],DIG_MUSIC=7;
/* S.digG: -1 = ANY CRATE, 100+i = crate i of the list above. 0..10 are the crates of older grooves (DIG_OLD maps them to today's) */
const DIG_OLD=[0,2,3,3,4,6,5,1,3,7,8],digIx=()=>{const g=S.digG;return g===-1?-1:g>=100?(g-100)%DIG_GENRES.length:DIG_OLD[g||0]??0};
let DIG=null; /* the last record: {buf, title} */
/* S.digG = -1 means ANY CRATE: a random genre on every dig */
const digGenre=()=>S.digG===-1?DIG_GENRES[(S._anyG=(S._anyG??Math.floor(Math.random()*DIG_MUSIC)))%DIG_MUSIC]:DIG_GENRES[digIx()],digCrateName=()=>S.digG===-1?'ANY CRATE':digGenre()[0],VOICE_CRATES=['SPEECH','CHOIR'],digSingOn=()=>!!S.digVox&&!VOICE_CRATES.includes(digGenre()[0]);
/* cut 2 bars at a random spot of the dug record and load them into the resampler */
/* v0.199 VOCALS: find the 2 bars of the record that most sound like a voice: loud in the voice band (300 Hz-3.4 kHz), in the middle of the stereo picture, and changing (a voice comes and goes, a pad does not) */
function vocalSpot(buf,N){const sr=buf.sampleRate,A=buf.getChannelData(0),B=buf.numberOfChannels>1?buf.getChannelData(1):A,n=buf.length,hop=Math.round(sr*.05),F=Math.floor(n/hop);
  const lp=(fc)=>{const k=Math.exp(-2*Math.PI*fc/sr);return k},k1=lp(300),k2=lp(3400);let y1=0,y2=0;const band=new Float32Array(F),mid=new Float32Array(F),side=new Float32Array(F);
  for(let f=0;f<F;f++){let eb=0,em=0,es=0;for(let i=f*hop;i<(f+1)*hop;i++){const m=(A[i]+B[i])*.5,s=(A[i]-B[i])*.5;y1=m+(y1-m)*k1;y2=m+(y2-m)*k2;const bp=y2-y1;eb+=bp*bp;em+=m*m;es+=s*s}band[f]=eb;mid[f]=em;side[f]=es}
  const W=Math.max(1,Math.round(N/hop)),beat=Math.max(1,Math.round(60/DIG.bpm*sr/hop));let all=0;for(let f=0;f<F;f++)all+=mid[f];const avg=all/F;let best=-1,bf=0;
  for(let f0=0;f0+W<F;f0+=beat){let eb=0,em=0,es=0,v=0,prev=0;for(let f=f0;f<f0+W;f++){eb+=band[f];em+=mid[f];es+=side[f];const x=Math.sqrt(band[f]);v+=Math.abs(x-prev);prev=x}
   if(em/W<avg*.35)continue;const sc=(eb/(em+1e-9))*(em/(em+es+1e-9))*(v/(Math.sqrt(eb/W)*W+1e-9));if(sc>best){best=sc;bf=f0}}return bf*hop}
/* ---------- v1.0 THREE CANDIDATES with a fit score ----------
   A record with a beat gives its two steadiest loops (each moved to its real beat 1) and the stretch where someone sings.
   A record without a steady beat (choir, strings, speech) is not forced into a loop: it gives a STAB on beat 1 of every bar,
   a HELD chord over the two bars, and a free PHRASE. Those play at their own speed and are only tuned to your key.
   Each candidate carries three scores from 0 to 1: tempo (how little it must be stretched), key (how little it must be shifted,
   measured on its own two bars) and groove (how firmly its hits sit on the beat). */
const fitWord=f=>f>=.72?'GREAT FIT':f>=.5?'GOOD FIT':'LOOSE FIT';
function keyShift(kr){let d=grooveRoot()-kr;return ((d%12)+18)%12-6}
function loudSpots(buf,W,n){const a=buf.getChannelData(0),hop=Math.max(1,Math.round(W/4)),out=[];for(let s=Math.round(a.length*.06);s+W<a.length*.94;s+=hop){let e=0;for(let i=s;i<s+W;i+=8)e+=a[i]*a[i];out.push({s,e})}
  out.sort((x,y)=>y.e-x.e);const pick=[];for(const o of out){if(pick.every(q=>Math.abs(q.s-o.s)>W*3))pick.push(o);if(pick.length===n)break}return pick}
function digCands(){if(!DIG)return [];if(DIG.cands&&DIG.candsBpm===DIG.bpm)return DIG.cands;const buf=DIG.buf,sr=buf.sampleRate,a=buf.getChannelData(0),beat=60/DIG.bpm*sr,N=Math.round(8*beat),N2=Math.round(8*60/S.bpm*sr),out=[];
  const keyAt=(s,len)=>keyOfChroma(chromaOf(a,sr,s,s+len)),kfit=k=>{const d=Math.abs(keyShift(k.kr));return clamp(1-d/6,0,1)*clamp((k.conf-1)/.6,.35,1)+(1-clamp((k.conf-1)/.6,.35,1))*.5};
  if(!DIG.beatless){const tf=clamp(1-(DIG.stretch-.02)/.14,0,1),L=findLoops(),top=L.length?L[0].score:1;
   /* v1.1 judge every cut also on loudness against the whole record (no thin breakdowns) and on its place (no intros, no fade-outs) */
   const rms=(s,n)=>{let e=0,c=0;for(let i=s;i<Math.min(a.length,s+n);i+=16){e+=a[i]*a[i];c++}return Math.sqrt(e/Math.max(1,c))},med=(()=>{const v=[];for(let s=0;s+N<a.length;s+=N)v.push(rms(s,N));v.sort((x,y)=>x-y);return v[Math.floor(v.length*.6)]||1e-6})(),
    place=s=>s<a.length*.07||s+N>a.length*.92?.6:1,body=s=>clamp(rms(s,N)/med,.35,1.1);
   L.slice(0,5).forEach((o,i)=>{const cf=cutFit(buf,downbeatShift(buf,o.s,beat),DIG.bpm),s=cf.st;if(out.some(q=>Math.abs(q.s-s)<N/2))return;const k=keyAt(s,N);out.push({kind:'loop',name:'LOOP',s,bpm:cf.bpm,kr:k.kr,fit:{tempo:tf,key:kfit(k),groove:clamp(.45+.55*(top>0?o.score/top:0),0,1)*clamp(DIG.conf/3,.5,1)*place(s)*Math.min(1,body(s))}})});
   /* v1.1 the SINGING cut is dropped: finding the sung part was too hit-and-miss */if(false)try{const vs=onsetSnap(buf,Math.max(0,Math.min(buf.length-N,vocalSpot(buf,N))),Math.round(beat)),s=downbeatShift(buf,vs,beat),k=keyAt(s,N);if(out.every(o=>Math.abs(o.s-s)>N/2))out.push({kind:'loop',name:'SINGING',s,kr:k.kr,fit:{tempo:tf,key:kfit(k),groove:.5*clamp(DIG.conf/3,.5,1)}})}catch(e){}
   if(false&&L[2]){const o=L[2],s=downbeatShift(buf,o.s,beat),k=keyAt(s,N);out.push({kind:'loop',name:'LOOP '+(out.filter(x=>x.name.startsWith('LOOP')).length+1),s,kr:k.kr,fit:{tempo:tf,key:kfit(k),groove:clamp(.45+.55*(top>0?o.score/top:0),0,1)*clamp(DIG.conf/3,.5,1)}})}}
  if(DIG.beatless||!out.length){const sp=loudSpots(buf,Math.round(sr*.6),2),mk=(kind,name,s,len)=>{s=Math.max(0,Math.min(buf.length-N2,Math.round(s)));const k=keyAt(s,len);out.push({kind,name,s,kr:k.kr,fit:{tempo:1,key:kfit(k),groove:.5}})};
   if(sp[0])mk('stab','STAB',sp[0].s,Math.round(sr*.6));if(sp[1]||sp[0])mk('held','HELD CHORD',(sp[1]||sp[0]).s,N2);
   try{DIG.bpm=DIG.bpm||S.bpm;mk('phrase','PHRASE',vocalSpot(buf,N2),N2)}catch(e){}}
  out.forEach(o=>o.fit.all=.4*o.fit.tempo+.35*o.fit.key+.25*o.fit.groove);if(!DIG.beatless){out.sort((x,y)=>y.fit.all-x.fit.all);let n=0;out.forEach(o=>{if(o.name==='LOOP'||o.name.startsWith('LOOP '))o.name='LOOP '+(++n)})}DIG.cands=out.slice(0,3);DIG.candsBpm=DIG.bpm;return DIG.cands}
/* v1.0 CUT FIT: the record's tempo is measured once, in the middle, but a band speeds up and slows down, and a start found a few beats away drifts.
   So each loop cut is fitted on its own two bars: the start slides (up to 60 ms) and the tempo bends (up to 3.5 %) until the 8 beats and the off-beats
   of the cut land on the hits of the record. It only moves when that is clearly better (12 %) than where it was. Returns the new start and tempo */
function cutFit(buf,st,bpm){try{const a=buf.getChannelData(0),sr=buf.sampleRate,beat=60/bpm*sr,hop=Math.round(sr*.004),pad=Math.round(sr*.06),s0=Math.round(st-pad-2*hop),s1=Math.ceil(st+8*beat*1.036+pad+2*hop);
  if(s0<0||s1>a.length)return {st,bpm};const env=onsetEnv(a,s0,s1,hop),ix=x=>Math.round((x-s0)/hop),at=x=>{const i=ix(x);return Math.max(env[i-1]||0,env[i]||0,env[i+1]||0)};
  const sc=(d,f)=>{let v=0;for(let k=0;k<=16;k++)v+=(k%2?.4:k%8?1:1.5)*at(st+d+k*beat*.5*f);return v},base=sc(0,1);if(!(base>=0))return {st,bpm};let best=base,bd=0,bf=1;
  for(let f=.965;f<=1.0351;f+=.0015)for(let d=-pad;d<=pad;d+=hop){const v=sc(d,f)*(1-.12*Math.abs(f-1)/.035)*(1-.08*Math.abs(d)/pad);if(v>best){best=v;bd=d;bf=f}}
  if(best<base*1.12||(bd===0&&bf===1))return {st,bpm};
  /* the exact hit: the strongest of the three frames around the new start, one frame of lead-in */const i0=ix(st+bd);let im=i0;for(const i of [i0-1,i0+1])if((env[i]||0)>(env[im]||0))im=i;
  return {st:Math.max(0,s0+im*hop-hop),bpm:bpm/bf}}catch(e){return {st,bpm}}}
/* load candidate i into the groove */
function digPick(i){const C=digCands(),c=C[i];if(!c)return false;DIG.ci=i;DIG.st=c.s;/* the cut's own tempo (cutFit); the three cuts stay as they are */if(c.bpm&&c.kind==='loop'){DIG.bpm=c.bpm;DIG.candsBpm=c.bpm}DIG.kind=c.kind;DIG.kr=c.kr;DIG.krSt=c.s;return digCut()}
function digSlice(){return digPick(0)}
/* cut 2 bars (8 beats at the record's BPM) from DIG.st: used by DICE and by the manual ADJUST sheet */
function digCut(){const buf=DIG.buf,sr=buf.sampleRate,kind=DIG.kind||'loop',A=buf.getChannelData(0),B=buf.numberOfChannels>1?buf.getChannelData(1):A;let L,R,bpm=DIG.bpm,N;
  if(kind==='loop'){N=Math.round(8*60/DIG.bpm*sr);if(buf.length<N)return false;DIG.st=Math.max(0,Math.min(buf.length-N,Math.round(DIG.st)));L=A.slice(DIG.st,DIG.st+N);R=B.slice(DIG.st,DIG.st+N)}
  else{/* no beat to fit: the sound keeps its own speed. Two bars at YOUR tempo are filled with it: a short hit on beat 1 of each bar (STAB), or one long piece (HELD CHORD, PHRASE) */
   N=Math.round(8*60/S.bpm*sr);bpm=S.bpm;if(buf.length<N)return false;DIG.st=Math.max(0,Math.min(buf.length-N,Math.round(DIG.st)));L=new Float32Array(N);R=new Float32Array(N);const st=DIG.st,fi=Math.round(sr*.012);
   if(kind==='stab'){const len=Math.min(Math.round(N/2*.44),Math.round(sr*.9)),fo=Math.round(len*.45);for(const o of [0,Math.round(N/2)])for(let i=0;i<len;i++){const g=Math.min(1,i/fi)*Math.min(1,(len-i)/fo);L[o+i]=A[st+i]*g;R[o+i]=B[st+i]*g}}
   else{const fo=Math.round(sr*.12);for(let i=0;i<N;i++){const g=Math.min(1,i/fi)*Math.min(1,(N-i)/fo);L[i]=A[st+i]*g;R[i]=B[st+i]*g}}}
  let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));if(pk>1e-3){const g=.9/pk;for(let i=0;i<N;i++){L[i]*=g;R[i]*=g}}
  /* v1.0: the key is measured on these two bars, not on the middle of the record */let kr=DIG.kr;if(kr==null||DIG.krSt!==DIG.st){try{kr=keyOfChroma(chromaOf(A,sr,DIG.st,DIG.st+N)).kr}catch(e){kr=DIG.kroot}DIG.kr=kr;DIG.krSt=DIG.st}
  smpSet(L,R,sr,bpm,kr);SMP.title=DIG.title;SMP.from='rec';SMP.kind=kind;S.smpView='play';SMP.credit=DIG.credit||null;S.smp.on=true;smpStore();if(!S.playing)start();refreshWalk();saveSoon();return true}
function diceDig(){if(!DIG){sgtSay('Dig a record first, then roll the dice for another slice of it.');return false}const C=digCands(),ok=digPick(((DIG.ci??-1)+1)%Math.max(1,C.length));if(ok)sgtSay('New slice of '+DIG.title.slice(0,50)+'. Roll again if it does not groove.');return ok}
/* ---------- v1.0 DIG AHEAD ----------
   A dig is split in three: digFetch finds and judges one record (no sound, nothing changes), digShow puts it in the groove,
   digAhead fetches the next one in the background while you listen, so ANOTHER answers at once.
   The app remembers every record it served (never twice), the tempo of every record it touched (misfits are skipped without a download,
   known fits come first) and where it last looked (a shuffled bag of search pages and orders, so two finds in a row come from different corners). */
const DUG_KEY='discodasco_dug',DUGBPM_KEY='discodasco_dugbpm',STASH_KEY='discodasco_stash',lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},lsPut=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dugSeen=()=>lsGet(DUG_KEY,[]),dugMark=id=>{if(!id)return;const a=dugSeen().filter(x=>x!==id);a.push(id);lsPut(DUG_KEY,a.slice(-400))};
const dugKnown=()=>lsGet(DUGBPM_KEY,{}),dugKnow=(id,D)=>{if(!id)return;const k=dugKnown();k[id]=[Math.round(D.bpm*10)/10,D.beatless?1:0];const ks=Object.keys(k);if(ks.length>600)for(const x of ks.slice(0,ks.length-600))delete k[x];lsPut(DUGBPM_KEY,k)};
let DIG_Q=null,DIG_RECENT=[];const DIG_SORTS=['downloads desc','month desc','avg_rating desc'],digTO=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
function digBag(key,make){const B=(digBag.b=digBag.b||{});if(!B[key]||!B[key].length){const a=make();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.length>1&&digBag.last&&digBag.last[key]===String(a[a.length-1]))a.unshift(a.pop());B[key]=a}const v=B[key].pop();(digBag.last=digBag.last||{})[key]=String(v);return v}
/* which crate this dig uses: the picked one, or with ANY CRATE the next from a shuffled round of all crates */
const digGi=()=>S.digG===-1?digBag('any',()=>DIG_GENRES.slice(0,DIG_MUSIC).map((_,i)=>i)):digIx();
const digRecScore=D=>D.beatless?.55:clamp(1-D.stretch/.08,0,1)*.45+clamp(1-Math.abs(keyShift(D.kroot))/6,0,1)*.3+clamp(D.conf/3,0,1)*.25,digFits=D=>!!D&&(D.beatless||D.stretch<=.08)&&D.score>=.68;
/* a record is judged while another one may be playing: DIG is swapped in only for the (blocking) analysis steps, with a breath in between */
async function digJudge(D){const step=f=>{const keep=DIG;DIG=D;try{f()}finally{DIG=keep}};step(()=>{digAnalyse(D);D.score=digRecScore(D)});await new Promise(r=>setTimeout(r,0));step(()=>digCands());D.at={bpm:S.bpm,root:grooveRoot()};
  /* the loop is mono anyway: keeping the record mono halves its memory, so the next record can wait beside it */
  if(D.buf.numberOfChannels>1){const b=D.buf,m=ctx.createBuffer(1,b.length,b.sampleRate),o=m.getChannelData(0),l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<o.length;i++)o[i]=(l[i]+r[i])*.5;D.buf=m;D.peaks=null}return D}
const DIG_PART=1800000;
async function digLoad(id,fname,gname,title){const meta=await digTO(fetch('https://archive.org/metadata/'+encodeURIComponent(id)),15000).then(r=>r.json()),F=meta.files||[],mp3=(lo,hi)=>F.filter(x=>/mp3$/i.test(x.name)&&(+x.size||0)>lo&&(+x.size||0)<hi);
  let f=mp3(1e6,9e6);if(!f.length)f=mp3(8e5,14e6);if(!f.length)f=mp3(0,25e6);f.sort((x,y)=>(+x.size||0)-(+y.size||0));/* v1.0 faster digs: one of the smaller half of the files */const pickF=(fname&&F.find(x=>x.name===fname))||f[Math.floor(Math.random()*Math.max(1,Math.ceil(f.length/2)))];if(!pickF)return null;
  /* v1.0 faster digs: only the first DIG_PART bytes of a big file are fetched (about a minute and a half of music); a cut-off MP3 still decodes.
     If the site refuses a part, or the part does not decode, the whole file is fetched as before. A stashed record (fname) is always fetched whole, so its cut is still there */
  const url='https://archive.org/download/'+encodeURIComponent(id)+'/'+encodeURIComponent(pickF.name),dec=ab=>new Promise((ok,no)=>{const pr=ctx.decodeAudioData(ab,ok,no);if(pr&&pr.catch)pr.catch(no)});
  let buf=null,part=false;if(!fname&&(+pickF.size||0)>DIG_PART*1.3){try{const r=await digTO(fetch(url,{headers:{Range:'bytes=0-'+(DIG_PART-1)}}),20000);if(r.ok!==false){buf=await dec(await r.arrayBuffer());part=true}}catch(e){buf=null}}
  if(!buf)buf=await dec(await digTO(fetch(url).then(r=>r.arrayBuffer()),30000));
  if(buf.length<Math.round(32*sd()*buf.sampleRate)*1.5)return null;const md=meta.metadata||{};if(!fname&&/-nd([\/-]|$)/i.test(String(md.licenseurl||'')))return null;const one=x=>Array.isArray(x)?x.join(', '):x?String(x):'';
  const D={buf,id,file:pickF.name,title:String(title||one(md.title)||id),genre:gname,credit:{artist:one(pickF.artist||pickF.creator||md.creator)||'Unknown artist',title:one(pickF.title)||one(md.title)||String(id),album:one(md.title),year:one(md.year||md.date).slice(0,4),license:one(md.licenseurl),url:'https://archive.org/details/'+id}};
  await digJudge(D);dugKnow(id,D);return D}
/* find one fitting record in crate gi. quiet = in the background (Sgt. Groove stays silent). Returns the record, or the closest miss marked .loose */
async function digFetch(gi,quiet){const [gname,terms]=DIG_GENRES[gi],say=t=>{if(!quiet)sgtSay(t)},who=d=>String(Array.isArray(d.creator)?d.creator[0]:d.creator||'').toLowerCase();
  const q='mediatype:audio AND subject:('+terms+') AND licenseurl:(*creativecommons* OR *publicdomain*)',find=async(sort,pg)=>{const u='https://archive.org/advancedsearch.php?q='+encodeURIComponent(q)+'&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=licenseurl&sort[]='+encodeURIComponent(sort)+'&rows=50&page='+pg+'&output=json';const res=await digTO(fetch(u),15000).then(r=>r.json());/* v1.0: records whose licence forbids making something new from them ("no derivatives") are left in the crate */return ((res.response&&res.response.docs)||[]).filter(d=>!/-nd([\/-]|$)/i.test(String(d.licenseurl||'')))};
  const [sort,pg]=digBag('s'+gi,()=>{const a=[];for(const s of DIG_SORTS)for(let p=1;p<=6;p++)a.push([s,p]);return a});let docs=[];try{docs=await find(sort,pg)}catch(e){}
  if(docs.length<5)docs=await find('downloads desc',1+Math.floor(Math.random()*6));if(!docs.length)docs=await find('downloads desc',1);if(!docs.length)throw new Error('empty');
  const seen=new Set(dugSeen()),known=dugKnown(),fitK=d=>{const k=known[d.identifier];return !k?0:(k[1]||Math.abs(k[0]/S.bpm-1)<=.08)?1:-1};
  let pool=docs.filter(d=>!seen.has(d.identifier)&&fitK(d)>=0);if(pool.length<3)pool=docs.filter(d=>fitK(d)>=0);if(!pool.length)pool=docs.slice();
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  /* records already known to fit your tempo first, and nobody who was served in the last few finds */pool.sort((x,y)=>(fitK(y)-(DIG_RECENT.includes(who(y))?2:0))-(fitK(x)-(DIG_RECENT.includes(who(x))?2:0)));
  /* v1.0 faster digs: two records are fetched side by side and the first one that fits wins (one at a time on a data-saver connection) */
  let fallback=null,loaded=0,err=null;const W=digSaver()?1:2,miss=D=>say(!D.beatless&&D.stretch>.08?'That one runs at '+Math.round(D.bpm)+' BPM, too far from your '+S.bpm+'. Digging on...':Math.abs(keyShift(D.kroot))>2?'That one sits in another key. Digging on...':'That beat is not steady enough. Digging on...');
  for(let t=0;t<Math.min(8,pool.length);t+=W){const ds=pool.slice(t,Math.min(8,t+W));
   const hit=await new Promise(res=>{let left=ds.length;ds.forEach(d=>{digLoad(d.identifier,null,gname,d.title).then(D=>{if(!D)return;loaded++;D.who=who(d);if(digFits(D)){res(D);return}if(!fallback||D.score>fallback.score)fallback=D;miss(D)},e=>{err=e}).finally(()=>{if(--left===0)res(null)})})});
   if(hit)return hit}
  if(!fallback&&!loaded&&err)throw err;if(fallback)fallback.loose=true;return fallback}
/* which part the cut takes over, heard from the cut itself: a stab or held chord is CHORDS, a phrase is the HOOK; a loop with no clear notes goes
   on top of the band (NOTHING), one whose main note keeps moving is a HOOK, one that stays put is CHORDS */
function digRole(){try{const kind=DIG.kind||'loop';if(kind==='stab'||kind==='held')return 'keys';if(kind==='phrase')return 'lead';const a=DIG.buf.getChannelData(0),sr=DIG.buf.sampleRate,beat=Math.round(60/DIG.bpm*sr),s=Math.floor(DIG.st);
  if(keyOfChroma(chromaOf(a,sr,s,s+8*beat)).conf<1.12)return 'full';const top=[];for(let b=0;b<8;b++){const c=chromaOf(a,sr,s+b*beat,s+(b+1)*beat);let m=0;for(let i=1;i<12;i++)if(c[i]>c[m])m=i;top.push(m)}
  let moves=0;for(let b=1;b<8;b++)if(top[b]!==top[b-1])moves++;return moves>=4?'lead':'keys'}catch(e){return 'lead'}}
const ROLE_SAY={full:'it sits on top of the band',lead:'it takes over the hook',keys:'it takes over the chords'};
/* put a judged record in the groove: the best cut plays with the band straight away, on the part it suits */
function digShow(D,how){if(!D.at||D.at.bpm!==S.bpm||D.at.root!==grooveRoot()){D.stretch=Math.abs(D.bpm/S.bpm-1);D.cands=null;D.at={bpm:S.bpm,root:grooveRoot()}}
  DIG=D;FULLSRC=null;dugMark(D.id);if(D.who){DIG_RECENT.push(D.who);DIG_RECENT=DIG_RECENT.slice(-5)}const C3=digCands(),pk=how!=='stash'&&C3&&C3.length>1;/* v1.0: a fresh dig opens on its 3 cuts, soloed, so you choose first; a stashed one comes back as you kept it */S.smpPicking=pk;S.smpSoloWas=false;S.smpSolo=pk;S.smp.on=true;digPick(0);const role=digRole();smpMixSet(role);try{smpApply()}catch(e){}
  sgtSay((how==='stash'?'From your stash: ':D.loose?'Closest I could find: ':'Dug up: ')+creditLine(D.credit).slice(0,80)+'. '+(D.beatless?'No steady beat, so it plays as a '+((DIG.kind||'stab')==='held'?'held chord':DIG.kind||'stab')+'; '+ROLE_SAY[role]+(pk?'. Its 3 cuts are below: tap one to hear it, then KEEP THIS ONE':''):pk?'Three cuts from it: tap one to hear it, then KEEP THIS ONE':'Best cut is playing with the band; '+ROLE_SAY[role])+'.');return true}
const digSaver=()=>{try{return !!(navigator.connection&&navigator.connection.saveData)}catch(e){return false}};
function digAhead(){if(DIG_Q||digSaver()||(typeof navigator!=='undefined'&&navigator.onLine===false))return;const q={key:S.digG??0,bpm:S.bpm,done:false,D:null};q.p=digFetch(digGi(),true).then(D=>{q.D=D;q.done=true;return D},()=>{q.done=true;return null});DIG_Q=q}
const digLocked=()=>{sgtSay(typeof navigator!=='undefined'&&navigator.onLine===false?'No internet right now, so the crates are closed. Your stash and your saved loops still work.':'The crate is locked here: Claude blocks other websites inside artifacts. It works from a normal web page.');toast('Crate dig not available here')};
async function crateDig(){ensureAudio();const q=DIG_Q;DIG_Q=null;let D=null;
  if(q&&q.key===(S.digG??0)){if(!q.done)sgtSay('The next record is already on its way...');D=await q.p;if(D){D.stretch=Math.abs(D.bpm/S.bpm-1);if(!D.beatless&&D.stretch>.08)D=null}}
  if(!D){sgtSay('Digging through the '+(S.digG===-1?'crates':digCrateName().toLowerCase()+' crate')+'...');try{D=await digFetch(digGi(),false)}catch(e){digLocked();return false}}
  if(!D){sgtSay('Nothing usable came out of that corner of the crate. Dig again.');return false}digShow(D);digAhead();return true}
/* ---------- STASH: up to 12 records you want to cut again later. Only a pointer is kept (a few bytes); the record is fetched again when you open it ---------- */
const stashAll=()=>lsGet(STASH_KEY,[]),stashHas=id=>!!id&&stashAll().some(x=>x.id===id);
function stashToggle(){if(!DIG||!DIG.id){sgtSay('Only a dug record can go in the stash.');return false}let a=stashAll();if(stashHas(DIG.id)){a=a.filter(x=>x.id!==DIG.id);lsPut(STASH_KEY,a);sgtSay('Out of your stash.');return false}
  if(a.length>=12){sgtSay('Your stash is full: twelve records. Take one out first.');return false}a.push({id:DIG.id,file:DIG.file,g:DIG.genre,y:(DIG.credit&&DIG.credit.year)||'',bpm:Math.round(DIG.bpm),bl:DIG.beatless?1:0,t:String(DIG.title||'').slice(0,80)});lsPut(STASH_KEY,a);sgtSay('Stashed. This record waits in MY STASH, under the crates, so you can cut it again any time.');return true}
async function stashDig(x){ensureAudio();sgtSay('Pulling that record from your stash...');try{const D=await digLoad(x.id,x.file,x.g,x.t);if(!D)throw new Error('gone');digShow(D,'stash');return true}catch(e){digLocked();return false}}
function stashSheet(after){const A=stashAll();sheet(b=>{b.append(el('h3','','MY STASH'),el('p','',A.length?'Records you kept. Tap one to cut it again (it needs internet).':'Nothing stashed yet. Dig a record and tap ☆ STASH to keep it here.'));const g=el('div','crategrid');
   A.forEach(x=>{const t=el('button','cratetile stt'+(DIG&&DIG.id===x.id?' on':''));t.append(el('i','',CRATE_IC[x.g]||'💿'),el('b','',(x.bl?'FREE':x.bpm+' BPM')+(x.y?' · '+x.y:'')));t.setAttribute('aria-label',x.g+', '+(x.bl?'no steady beat':x.bpm+' BPM')+(x.y?', '+x.y:''));t.addEventListener('click',async()=>{closeSheet();if(S.digging)return;S.digging=true;after&&after();try{await stashDig(x)}finally{S.digging=false;after&&after()}});g.append(t)});
   b.append(g,row(btn('CLOSE',closeSheet)))})}

/* ---------- TEMPO FIT + KEY MATCH ----------
   Each 16th slice plays at (slice length / your 16th): the loop always locks to your BPM, like a turntable pitch fader.
   KEY MATCH adds the shift that moves the record's key onto your groove's key (major keys count as their relative minor). */
/* onset strength every hop: energy rise of the drums/bass band (low-passed, so held chords that wobble don't count) over the last 50 ms */
function onsetEnv(a,s0,s1,hop){const env=[],hist=[];let lp=0,lp2=0;const k=.02;for(let i=s0;i+hop<=s1;i+=hop){let e=0;for(let j=i;j<i+hop;j++){lp+=k*(a[j]-lp);lp2+=k*(lp-lp2);e+=lp2*lp2}e=Math.sqrt(e/hop);
  const ref=hist.length?Math.max(...hist):e;env.push(Math.max(0,e-ref*1.05));hist.push(e);if(hist.length>5)hist.shift()}return env}
function detectBpm(buf){const sr=buf.sampleRate,a=buf.getChannelData(0),hop=Math.round(sr*.01),s0=Math.floor(Math.max(0,a.length/2-12*sr)),s1=Math.min(a.length,s0+24*sr),env=onsetEnv(a,s0,s1,hop);
  let best=-1,bpm=120;for(let b=80;b<=160;b+=.5){const lag=6000/b;let c=0,n=0;for(let i=0;i+2*lag+1<env.length;i++,n++)c+=env[i]*(Math.max(env[Math.floor(i+lag)],env[Math.ceil(i+lag)])+.5*Math.max(env[Math.floor(i+2*lag)],env[Math.ceil(i+2*lag)]));c/=Math.max(1,n);if(c>best){best=c;bpm=b}}
  /* v1.0: how sure is that tempo? The best beat spacing against the average of all spacings tried: a steady beat stands far out, a choir does not */
  let sum=0,cnt=0;for(let b=80;b<=160;b+=2){const lag=6000/b;let c=0,n=0;for(let i=0;i+lag+1<env.length;i+=2,n++)c+=env[i]*Math.max(env[Math.floor(i+lag)],env[Math.ceil(i+lag)]);sum+=c/Math.max(1,n);cnt++}
  {const lag=6000/bpm;let c=0,n=0;for(let i=0;i+lag+1<env.length;i+=2,n++)c+=env[i]*Math.max(env[Math.floor(i+lag)],env[Math.ceil(i+lag)]);detectBpm.conf=sum>0?(c/Math.max(1,n))/(sum/cnt):0}
  return [bpm,bpm*2,bpm/2].sort((x,y)=>Math.abs(Math.log(x/S.bpm))-Math.abs(Math.log(y/S.bpm)))[0]}
/* move the cut to the strongest hit within one beat, so the loop starts on a beat */
function onsetSnap(buf,st,beat){const a=buf.getChannelData(0),hop=Math.round(buf.sampleRate*.005),env=onsetEnv(a,Math.max(0,st),Math.min(a.length,st+beat),hop);let bi=0;env.forEach((v,i)=>{if(v>env[bi])bi=i});return Math.max(0,st+bi*hop-hop)}
const KK_MIN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17],KK_MAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88];
/* key of a stretch of audio: Goertzel energy of every note from G2 to B5, folded into 12 pitch classes, matched to major/minor profiles */
/* v1.0: the 12 pitch classes of a stretch of audio, and the key they point at (with how clearly) */
function chromaOf(a,sr,s0,s1){s0=Math.max(0,Math.floor(s0));s1=Math.min(a.length,Math.floor(s1));const f=Math.max(1,Math.round(sr/5500)),r=sr/f,n=Math.max(0,Math.floor((s1-s0)/f)),x=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<f;j++)s+=a[s0+i*f+j]||0;x[i]=s/f}
  const ch=new Array(12).fill(0);for(let m=43;m<=83;m++){const w=2*Math.PI*440*Math.pow(2,(m-69)/12)/r,c=2*Math.cos(w);let p1=0,p2=0;for(let i=0;i<n;i++){const p=x[i]+c*p1-p2;p2=p1;p1=p}ch[m%12]+=Math.sqrt(Math.max(0,p1*p1+p2*p2-c*p1*p2))}return ch}
function keyOfChroma(ch){const corr=(prof,root)=>{let s=0;for(let i=0;i<12;i++)s+=prof[i]*ch[(root+i)%12];return s};let best=-1,kr=0,all=0;
  for(let k=0;k<12;k++){const mi=corr(KK_MIN,k),ma=corr(KK_MAJ,k);all+=mi+ma;if(mi>best){best=mi;kr=k}if(ma>best){best=ma;kr=(k+9)%12}}return {kr,conf:all>0?best/(all/24):0}}
function detectKey(a,sr,s0,s1){return keyOfChroma(chromaOf(a,sr,s0,s1)).kr}
/* v1.0 BEAT 1: a cut that starts on a beat can still start on beat 2, 3 or 4. The bar line is where the harmony changes and the low end hits hardest:
   try the four possible starts and keep the one whose two bar lines show the biggest change of notes plus the strongest low hit */
function downbeatShift(buf,st,beat){const a=buf.getChannelData(0),sr=buf.sampleRate,N=Math.round(8*beat),hop=Math.round(sr*.005);let best=-1,bk=0;
  const dist=(x,y)=>{let sx=0,sy=0,d=0;for(let i=0;i<12;i++){sx+=x[i];sy+=y[i]}for(let i=0;i<12;i++)d+=Math.abs(x[i]/(sx+1e-9)-y[i]/(sy+1e-9));return d};
  for(let k=0;k<4;k++){const s=Math.round(st+k*beat);if(s+N>a.length)break;let sc=0;for(const j of [0,4]){const t=Math.round(s+j*beat);if(t-beat<0)continue;
    sc+=dist(chromaOf(a,sr,t-beat,t),chromaOf(a,sr,t,t+beat));const e=onsetEnv(a,Math.max(0,t-hop*6),Math.min(a.length,t+hop*10),hop),all=onsetEnv(a,Math.max(0,t-Math.round(beat*2)),Math.min(a.length,t+Math.round(beat*2)),hop);sc+=.5*Math.max(0,...e)/(Math.max(1e-9,...all))}
   if(sc>best*1.08){best=sc;bk=k}}return Math.round(st+bk*beat)}
/* v1.0: tempo with a confidence, the key of the whole record as a fallback, and whether the record has a beat at all */
const BEAT_CONF=1.9,SOFT_CRATES=['SPEECH','CHOIR','STRINGS & FILM'];
function digAnalyse(D){const b=D.buf,sr=b.sampleRate,a=b.getChannelData(0);D.bpm=detectBpm(b);D.conf=detectBpm.conf||0;const s0=Math.floor(Math.max(0,a.length/2-8*sr));D.kroot=detectKey(a,sr,s0,Math.min(a.length,s0+16*sr));
  D.found=null;D.cands=null;{const nl=findLoops().length,soft=SOFT_CRATES.includes(D.genre);/* a beat counts when steady 2-bar stretches exist (two of them, and a clearer tempo, in the choir, speech and orchestra crates) */D.beatless=nl<(soft?2:1)||D.conf<(soft?BEAT_CONF*1.5:BEAT_CONF)}D.stretch=Math.abs(D.bpm/S.bpm-1)}
const grooveRoot=()=>(S.key+((S.scale==='ionian'||S.scale==='mixolydian')?9:0))%12;
/* total pitch shift in semitones on top of the tempo fit: PITCH knob + key match */
function smpSemi(){let s=Math.round(smpK('pitch',.5)*24-12);if(SMP&&SMP.kroot!=null&&S.smpKey!==false){const tempoSemi=smpKeep()?0:12*Math.log2((SMP.buf.duration/32)/(sd()*smpB()));let d=grooveRoot()-SMP.kroot-tempoSemi;d=((d%12)+18)%12-6;s+=d}return s}
function keyMatchName(){if(!SMP||SMP.kroot==null)return null;const nm=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];return nm[SMP.kroot]+'m'}

/* ---------- MANGLE: one tap = a random mangle of the clean loop. CLEAN brings it back. ---------- */
function biq(x,type,f0,q,sr){const w=2*Math.PI*f0/sr,al=Math.sin(w)/(2*q),cw=Math.cos(w);let b0,b1,b2;const a0=1+al,a1=-2*cw,a2=1-al;
  if(type==='lp'){b0=(1-cw)/2;b1=1-cw;b2=b0}else if(type==='hp'){b0=(1+cw)/2;b1=-(1+cw);b2=b0}else{b0=al;b1=0;b2=-al}
  let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}}
function mapSlices(L,R,order){const n=L.length,sl=Math.floor(n/32),oL=new Float32Array(n),oR=new Float32Array(n);for(let s=0;s<32;s++){const src=order[s]*sl;oL.set(L.subarray(src,src+sl),s*sl);oR.set(R.subarray(src,src+sl),s*sl)}return [oL,oR]}
const MANGLES=[
 ['STUTTER',(L,R)=>{const o=[...Array(32).keys()];[12,28].forEach(b=>{for(let i=0;i<4;i++)o[b+i]=b});o[30]=o[31]=28;return mapSlices(L,R,o)}],
 ['BEAT SHUFFLE',(L,R)=>{const bt=[0,1,2,3,4,5,6,7];for(let i=7;i>1;i--){const j=1+Math.floor(Math.random()*i);[bt[i],bt[j]]=[bt[j],bt[i]]}return mapSlices(L,R,bt.flatMap(b=>[0,1,2,3].map(i=>b*4+i)))}],
 ['BACKSPIN',(L,R)=>{const n=L.length,bl=Math.floor(n/8);[3,7].forEach(b=>{L.subarray(b*bl,(b+1)*bl).reverse();R.subarray(b*bl,(b+1)*bl).reverse()});return [L,R]}],
 ['33 RPM',(L,R)=>{const n=L.length,oL=new Float32Array(n),oR=new Float32Array(n);for(let i=0;i<n;i++){oL[i]=L[i>>1];oR[i]=R[i>>1]}return [oL,oR]}],
 ['45 RPM',(L,R)=>{const n=L.length,oL=new Float32Array(n),oR=new Float32Array(n);for(let i=0;i<n;i++){const j=(i*2)%n;oL[i]=L[j];oR[i]=R[j]}return [oL,oR]}],
 ['ONLY LOWS',(L,R,sr)=>{[L,R].forEach(x=>{biq(x,'lp',220,.7,sr);biq(x,'lp',220,.7,sr)});return [L,R]}],
 ['ONLY MIDS',(L,R,sr)=>{[L,R].forEach(x=>{biq(x,'bp',900,.8,sr)});return [L,R]}],
 ['ONLY HIGHS',(L,R,sr)=>{[L,R].forEach(x=>{biq(x,'hp',4500,.7,sr);biq(x,'hp',4500,.7,sr)});return [L,R]}],
 ['TAPE STOP',(L,R)=>{const n=L.length,st=Math.floor(n*7/8),len=n-st,oL=L.slice(),oR=R.slice();let ph=st;for(let i=st;i<n;i++){const sp=1-(i-st)/len;ph+=sp;const j=Math.min(n-1,Math.floor(ph));oL[i]=L[j]*sp;oR[i]=R[j]*sp}return [oL,oR]}],
 ['CRUSH',(L,R)=>{const q=16;[L,R].forEach(x=>{let h=0;for(let i=0;i<x.length;i++){if(i%6===0)h=Math.round(x[i]*q)/q;x[i]=h}});return [L,R]}]];
function mangleLoop(){if(!SMP){sgtSay('Sample or dig something first, then mangle it.');return}const sr=SMP.buf.sampleRate;let L=SMP.clean.L.slice(),R=SMP.clean.R.slice();
  const pick=[];let a=Math.floor(Math.random()*MANGLES.length);if(a===S.lastMangle)a=(a+1)%MANGLES.length;pick.push(a);S.lastMangle=a;
  if(Math.random()<.35){let b=Math.floor(Math.random()*MANGLES.length);if(b!==a)pick.push(b)}
  pick.forEach(i=>{[L,R]=MANGLES[i][1](L,R,sr)});let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));if(pk>1e-3){const g=.9/pk;for(let i=0;i<L.length;i++){L[i]*=g;R[i]*=g}}
  smpSet(L,R,sr,SMP.bpm,SMP.kroot,true);SMP.mangled=pick.map(i=>MANGLES[i][0]).join(' + ');S.smp.on=true;if(!S.playing)start();smpStore();sgtSay('Mangled: '+SMP.mangled+'. Tap again for another, CLEAN to undo.')}
function cleanLoop(){if(!SMP||!SMP.mangled)return;const c=SMP.clean;smpSet(c.L.slice(),c.R.slice(),SMP.buf.sampleRate,SMP.bpm,SMP.kroot,true);SMP.mangled=null;smpStore();sgtSay('Back to the clean loop.')}

/* ---------- TO VOX: 2 beats from the playhead (or beat 1) into a vocal slot ---------- */
function loopToVox(){if(!SMP){sgtSay('Nothing to send yet. Sample or dig first.');return -1}const b=SMP.buf,sr=b.sampleRate,sl=b.length/32,s0=S.playing&&S.ui.s>=0?Math.floor((S.ui.s%32)/4)*4:0,n=Math.floor(sl*8),st=Math.floor(Math.min(s0,24)*sl);
  const out=ctx.createBuffer(1,n,sr),o=out.getChannelData(0),l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<n;i++)o[i]=(l[st+i]+r[st+i])*.5;
  const fade=Math.floor(sr*.006);for(let i=0;i<fade;i++){o[i]*=i/fade;o[n-1-i]*=i/fade}
  let i=S.vox.findIndex(v=>!v.buf);if(i<0){i=(S.voxNext||0)%S.vox.length;S.voxNext=i+1}S.vox[i].buf=normBuf(out);S.vox[i].bufR=null;playVox(i,ctx.currentTime+.03);
  sgtSay('2 beats sent to vocal pad '+(i+1)+'. Find it on the VOCALS step.');return i}

/* ---------- CRATE: saved loops, kept in this browser ---------- */
async function loopAll(){try{const db=await smpDB();return await new Promise((res,rej)=>{const st=db.transaction('crate').objectStore('crate'),out=[];const q=st.openCursor();q.onsuccess=()=>{const c=q.result;if(c){out.push({id:c.key,...auExpand(c.value)});c.continue()}else res(out.sort((a,b)=>b.id-a.id))};q.onerror=()=>rej(q.error)})}catch(e){return []}}
/* v0.198: SAVE LOOP asks for a name and checks it is not taken */
function loopDefName(){return (SMP.title||(SMP.src&&SMP.src!=='band'?'My '+smpSrcName().toLowerCase()+' loop':'My band loop')).slice(0,40)+(SMP.mangled?' ('+SMP.mangled.toLowerCase()+')':'')}
function loopNameSheet(after){if(!SMP){sgtSay('Nothing to save yet.');return}sheet(async b=>{const all=(await loopAll()).filter(v=>v.kind!=='vox'),names=all.map(v=>v.name);
  const nm=el('input');nm.type='text';nm.maxLength=40;nm.className='sname';nm.placeholder='Loop name';nm.value=freeName(loopDefName(),names);const ask=el('div','');
  const go=btn('SAVE LOOP',()=>nameCheck(nm.value.trim()||loopDefName(),names,ask,async(n,rep)=>{if(rep)for(const v of all)if(v.name===n)await loopDel(v.id);if(await loopSave(n)){closeSheet();after&&after()}}),'gold');
  b.append(el('h2','','NAME YOUR LOOP'),nm,ask,row(go,btn('CANCEL',closeSheet)));setTimeout(()=>{try{nm.focus();nm.select()}catch(e){}},50)})}
async function loopSave(name){if(!SMP){sgtSay('Nothing to save yet.');return false}try{const db=await smpDB(),v=smpPack();v.name=name||loopDefName();v.genre=DIG?DIG.genre:'';v.at=Date.now();v.set=smpRecipe();
  await new Promise((res,rej)=>{const t=db.transaction('crate','readwrite');t.objectStore('crate').put(v,v.at);t.oncomplete=res;t.onerror=()=>rej(t.error)});sgtSay('Saved "'+v.name+'" to MY LOOPS.');try{refreshLoops()}catch(e){};return true}catch(e){sgtSay('Could not save here: this browser blocks storage.');return false}}
async function loopDel(id){setTimeout(()=>{try{refreshLoops()}catch(e){}},300);try{const db=await smpDB();await new Promise(res=>{const t=db.transaction('crate','readwrite');t.objectStore('crate').delete(id);t.oncomplete=res;t.onerror=res})}catch(e){}}
function loopLoad(v){ensureAudio();smpUnpack(v);S.smpView='play';SMP.mangled=v.cL&&v.name.includes('(')?'saved':null;if(v.set)smpRecipeApply(v.set);S.smp.on=true;smpStore();if(!S.playing)start();sgtSay('Loaded: '+v.name+(v.set?', with all its settings.':'.'))}
/* v1.0 RECIPE: a saved loop keeps every setting, so it comes back exactly as you left it */
function smpRecipe(){return {kn:JSON.parse(JSON.stringify((S.kn&&S.kn.sample)||{})),len:S.smpLen||32,start:S.smpStart||0,key:S.smpKey,pads:SMP&&SMP.pads?SMP.pads.slice():null,padPat:S.smpPadPat?S.smpPadPat.slice():null,padOn:!!S.smpPadOn,padKey:!!S.smpPadKey,
  dig:DIG&&SMP&&SMP.from==='rec'?{st:DIG.st,bpm:DIG.bpm,url:DIG.credit&&DIG.credit.url}:null}}
function smpRecipeApply(R){S.kn=S.kn||{};S.kn.sample=JSON.parse(JSON.stringify(R.kn||{}));S.smpLen=R.len||32;S.smpStart=R.start||0;if(R.key!=null)S.smpKey=R.key;if(R.pads&&SMP)SMP.pads=R.pads.slice();S.smpPadPat=R.padPat?R.padPat.slice():null;S.smpPadOn=false;/* v1.0: chop pads are gone from the screen, so a saved pad pattern no longer takes over */S.smpPadKey=!!R.padKey;try{smpApply()}catch(e){}try{if(S.mode==='walk'&&WALK[S.walk.step]==='sample')drawKnobs('sample')}catch(e){}}
/* ⬇ WAV: 2 bars of the loop exactly as you hear it (filter, chop, pitch, effects), recorded from the loop's own output and saved as a file */
function smpWav(){if(!SMP){sgtSay('Nothing to save yet.');return}ensureAudio();if(!S.playing)start();if(!S.smp.on)S.smp.on=true;smpChain();const sr=ctx.sampleRate,t0=nextPhraseTime(SMP.bars===4?4:2),N=Math.round(smpSpan()*sr),node=M.smpOut;
  const done=(L,R)=>{const i16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++)o[i]=Math.max(-32768,Math.min(32767,Math.round(a[i]*32767)));return o};const nm=(SMP.title||'loop').replace(/[^a-z0-9 _-]+/gi,'').trim().slice(0,32)||'loop';
   saveFile(makeWav([i16(L)],[i16(R)],sr),'disco-dasco-'+nm+'.wav').then(()=>sgtSay('Saved: '+nm+'.wav')).catch(e=>sgtSay(e&&e.code==='declined'?'Not saved.':'Could not save the file here.'))};
  try{const rn=new AudioWorkletNode(ctx,'dd-rec',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:2,channelCountMode:'explicit',processorOptions:{t0,n:N}}),mute=G(0);node.connect(rn);rn.connect(mute).connect(ctx.destination);
   rn.port.onmessage=e=>{try{node.disconnect(rn)}catch(x){}rn.disconnect();done(e.data.L,e.data.R)};sgtSay('Recording 2 bars of your loop as it sounds...')}catch(e){sgtSay('The WAV recorder needs the full app (the sound engine did not start).')}}
/* loopSheet: see 57-library.js */

/* ---------- ADJUST: fix the cut by hand when beat detection gets it wrong ---------- */
function digPeaks(W){if(DIG.peaks&&DIG.peaks.length===W)return DIG.peaks;const a=DIG.buf.getChannelData(0),n=a.length,p=new Float32Array(W),st=Math.max(1,Math.floor(n/W/64));
  for(let x=0;x<W;x++){let m=0;const i0=Math.floor(x/W*n),i1=Math.floor((x+1)/W*n);for(let i=i0;i<i1;i+=st)m=Math.max(m,Math.abs(a[i]));p[x]=m}return DIG.peaks=p}
function drawDig(cv,zoom){const g=cv.getContext('2d'),W=cv.width,H=cv.height,sr=DIG.buf.sampleRate,n=DIG.buf.length,N=8*60/DIG.bpm*sr;g.fillStyle='#261a1f';g.fillRect(0,0,W,H);
  if(!zoom){const p=digPeaks(W);g.fillStyle='#bfae9a';for(let x=0;x<W;x++){const h=p[x]*H*.9;g.fillRect(x,H/2-h/2,1,Math.max(1,h))}g.fillStyle='rgba(232,197,71,.35)';g.fillRect(DIG.st/n*W,0,Math.max(2,N/n*W),H);return}
  /* zoom: the selection plus half a beat either side, with beat lines, so you can see if hits land on the lines */
  const pad=30/DIG.bpm*sr,s0=DIG.st-pad,len=N+2*pad,a=DIG.buf.getChannelData(0);g.fillStyle='#f3e6d0';
  for(let x=0;x<W;x++){let m=0;const i0=Math.floor(s0+x/W*len),i1=Math.floor(s0+(x+1)/W*len);for(let i=Math.max(0,i0);i<i1&&i<n;i+=2)m=Math.max(m,Math.abs(a[i]));const h=m*H*.9;g.fillRect(x,H/2-h/2,1,Math.max(1,h))}
  for(let b=0;b<=8;b++){const x=(pad+b*60/DIG.bpm*sr)/len*W;g.fillStyle=b%4===0?'#e8c547':'rgba(232,197,71,.5)';g.fillRect(x,0,b%4===0?2:1,H)}
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,pad/len*W,H);g.fillRect((pad+N)/len*W,0,W,H)}
function adjustSheet(after){if(!DIG){sgtSay('ADJUST works on a dug record. Dig one first.');return}sheet(b=>{const sr=DIG.buf.sampleRate,beat=()=>60/DIG.bpm*sr;
  b.append(el('h3','','ADJUST THE CUT'));b.append(el('p','','Top: the whole record, tap to jump. Bottom: your 2 bars. The kicks should sit on the gold lines.'));
  const ov=el('canvas','dview'),zm=el('canvas','dview');ov.width=600;ov.height=60;zm.width=600;zm.height=110;b.append(ov,zm);
  const info=el('p','val');b.append(info);
  const redraw=()=>{drawDig(ov,false);drawDig(zm,true);info.textContent='Record tempo '+DIG.bpm.toFixed(1)+' BPM · starts at '+(DIG.st/sr).toFixed(2)+' s'};
  const go=()=>{digCut();SMP.mangled=null;redraw()};
  ov.addEventListener('click',e=>{const r=ov.getBoundingClientRect();DIG.st=(e.clientX-r.left)/r.width*DIG.buf.length;DIG.st=onsetSnap(DIG.buf,Math.floor(DIG.st),Math.round(beat()));go()});
  const row=(...xs)=>{const r=el('div','arow');xs.forEach(([t,f])=>{const x=el('button','',t);x.addEventListener('click',()=>{f();go()});r.append(x)});b.append(r)};
  row(['◀ BEAT',()=>DIG.st-=beat()],['◀ NUDGE',()=>DIG.st-=sr*.01],['NUDGE ▶',()=>DIG.st+=sr*.01],['BEAT ▶',()=>DIG.st+=beat()]);
  row(['BPM −1',()=>DIG.bpm=Math.max(50,DIG.bpm-1)],['−0.1',()=>DIG.bpm=Math.max(50,DIG.bpm-.1)],['+0.1',()=>DIG.bpm=Math.min(220,DIG.bpm+.1)],['BPM +1',()=>DIG.bpm=Math.min(220,DIG.bpm+1)]);
  row(['HALF',()=>DIG.bpm=Math.max(50,DIG.bpm/2)],['DOUBLE',()=>DIG.bpm=Math.min(220,DIG.bpm*2)],['SNAP TO HIT',()=>DIG.st=onsetSnap(DIG.buf,Math.floor(DIG.st-beat()/2),Math.round(beat()))],['AUTO',()=>{DIG.bpm=detectBpm(DIG.buf);DIG.st=onsetSnap(DIG.buf,Math.floor(DIG.st-beat()/2),Math.round(beat()))}]);
  const d=el('button','gold','DONE');d.addEventListener('click',()=>{closeSheet();after&&after()});b.append(d);redraw()})}

/* LIBRARY (v0.165): one sheet with two tabs, SONGS (whole songs) and LOOPS (sampled 2-bar loops) */
/* libTabs, libSheet: see 57-library.js */

/* v0.199: tap the wave on SAMPLE IT to set where a short loop starts (snaps to 16ths) */
document.addEventListener('pointerdown',e=>{const c=e.target;if(!c||c.id!=='roll'||S.mode!=='walk'||WALK[S.walk.step]!=='sample'||!SMP)return;const r=c.getBoundingClientRect();
  if(smpLen()>=32){S.smpLen=16;sgtSay('Loop cut to 1 bar. Tap LENGTH for other sizes.')}S.smpStart=Math.max(0,Math.min(31,Math.floor((e.clientX-r.left)/r.width*32)));saveSoon();try{drawKnobs('sample')}catch(err){}});
/* v0.199 WAV FILE: import your own sound. Short files are read as 1, 2, 4 or 8 bars and their tempo worked out; long ones give their first 2 bars at your tempo */
function smpImport(after){const f=el('input');f.type='file';f.accept='audio/*,.wav,.mp3,.aif,.aiff,.m4a,.ogg,.flac';
  f.addEventListener('change',async()=>{const file=f.files&&f.files[0];if(!file)return;ensureAudio();sgtSay('Loading '+file.name+'...');
   try{const ab=await file.arrayBuffer(),au=await ctx.decodeAudioData(ab),sr=au.sampleRate,dur=au.duration,A=au.getChannelData(0),B=au.numberOfChannels>1?au.getChannelData(1):A;
    let bars=0,bpm=S.bpm,best=1e9;if(dur<=24)for(const n of [1,2,4,8]){const b=n*4*60/dur;if(b>=80&&b<=150&&Math.abs(b-S.bpm)<best){best=Math.abs(b-S.bpm);bars=n;bpm=b}}
    const barN=bars?Math.round(A.length/bars):Math.round(4*60/S.bpm*sr),N=2*barN,L=new Float32Array(N),R=new Float32Array(N);
    for(let i=0;i<N;i++){const j=bars===1?i%barN:i;L[i]=j<A.length?A[j]:0;R[i]=j<B.length?B[j]:0}
    let kr=null;try{const s0=Math.floor(Math.max(0,A.length/2-8*sr));kr=detectKey(A,sr,s0,Math.min(A.length,s0+16*sr))}catch(e){}smpSet(L,R,sr,bpm,kr);SMP.title=file.name.replace(/\.[a-z0-9]+$/i,'').slice(0,40);SMP.src=null;SMP.from='file';S.smpView='play';smpMixSet('lead');FULLSRC={buf:au,title:SMP.title};SMP.credit={artist:'',title:file.name,file:1};smpApply();S.smp.on=true;smpStore();if(!S.playing)start();
    sgtSay(bars?'Got it: '+bars+(bars>1?' bars':' bar')+' at '+Math.round(bpm)+' BPM, fitted to your groove.':'Long file: took its first 2 bars.');refreshWalk();saveSoon();after&&after()}
   catch(err){sgtSay('Could not read that file. Try a WAV or MP3.')}});f.click()}

/* v0.199 CREDITS: every record sample keeps who made it, the licence and the link, and shows it wherever the loop is used */
function licName(u){u=String(u||'');if(!u)return 'free licence';if(/publicdomain|\/zero\//i.test(u))return 'Public domain';const m=u.match(/licenses\/([a-z-]+)\/([\d.]+)/i);return m?'CC '+m[1].toUpperCase()+' '+m[2]:'Creative Commons'}
function creditLine(c){if(!c)return '';if(c.file)return 'Your file: '+c.title;return '"'+c.title+'" by '+c.artist+(c.year?' ('+c.year+')':'')}
function creditFull(c){if(!c||c.file)return creditLine(c);return creditLine(c)+(c.album&&c.album!==c.title?', from "'+c.album+'"':'')+'. '+licName(c.license)+'. '+c.url}
function creditSheet(){const c=SMP&&SMP.credit;if(!c){sgtSay('This loop is from your own song: all yours.');return}sheet(b=>{b.append(el('h2','','CREDIT'));
  if(c.file){b.append(el('p','','From your file "'+c.title+'". If it is someone else\'s music, credit them when you share your song.'))}
  else{b.append(el('p','','"'+c.title+'"'),el('p','','by '+c.artist+(c.year?' · '+c.year:'')),...(c.album&&c.album!==c.title?[el('p','','from "'+c.album+'"')]:[]),el('p','','Licence: '+licName(c.license)));
   const a=el('a','',c.url);a.href=c.url;a.target='_blank';a.rel='noopener';b.append(a,el('p','','Credit the artist when you share a song that uses this sample. BY licences ask for that, SA asks you to share under the same licence, NC means no commercial use.'))}
  const cp=btn('COPY CREDIT',async()=>{try{await navigator.clipboard.writeText('Sample: '+creditFull(c));cp.textContent='COPIED'}catch(e){cp.textContent='COPY FAILED'}},'gold');b.append(row(cp,btn('CLOSE',closeSheet)))})}

/* v0.204 VOCAL CUT: pick any piece of the record, file or loop with a free start and end (no bars, no tempo fitting) and send it to a VOX pad */
let FULLSRC=null;
function vcutSrc(){if(FULLSRC)return FULLSRC;if(DIG)return {buf:DIG.buf,title:DIG.title,dig:1};if(SMP)return {buf:SMP.buf,title:SMP.title||'your loop'};return null}
function vcutSheet(){const src=vcutSrc();if(!src){sgtSay('Nothing to cut yet. Sample, dig a record or load a WAV first.');return}ensureAudio();
 const buf=src.buf,sr=buf.sampleRate,n=buf.length,A=buf.getChannelData(0),B=buf.numberOfChannels>1?buf.getChannelData(1):A;
 const V=S.vcut&&S.vcut.n===n?S.vcut:(S.vcut={n,s:src.dig&&DIG.vox!=null&&S.digVox?DIG.vox:src.dig?DIG.st:0,e:0});if(!V.e||V.e<=V.s)V.e=Math.min(n,V.s+Math.round(sr*1.5));
 let pv=null;const stopPv=()=>{if(pv){try{pv.stop()}catch(e){}pv=null}};
 sheet(b=>{b.append(el('h3','','CUT A VOCAL'),el('p','','Top: the whole '+(src.dig?'record':'sound')+', tap to jump. Bottom: drag the gold START and END lines. No bars, no tempo: it plays as it is.'));
  const ov=el('canvas','dview'),zm=el('canvas','dview');ov.width=600;ov.height=50;zm.width=600;zm.height=120;b.append(ov,zm);const info=el('p','val');b.append(info);
  const win=()=>{const len=V.e-V.s,w=Math.min(n,Math.max(sr*1.2,len*1.8)),c=(V.s+V.e)/2;let a=Math.max(0,c-w/2);if(a+w>n)a=Math.max(0,n-w);return [a,a+w]};let W0=win();
  const wave=(cv,a,z)=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height,span=z-a;g.fillStyle='#261a1f';g.fillRect(0,0,w,h);g.fillStyle=COL.vox;
   for(let x=0;x<w;x++){const i0=Math.floor(a+x/w*span),i1=Math.floor(a+(x+1)/w*span);let m=0;for(let i=i0;i<i1&&i<n;i+=Math.max(1,(i1-i0)>>6))m=Math.max(m,Math.abs(A[i]+B[i])*.5);const hh=Math.min(h,m*h*1.6);g.fillRect(x,h/2-hh/2,1,Math.max(1,hh))}
   const X=i=>(i-a)/span*w;g.fillStyle='rgba(233,185,73,.22)';g.fillRect(X(V.s),0,X(V.e)-X(V.s),h);g.fillStyle='#e9b949';g.fillRect(X(V.s)-1,0,3,h);g.fillRect(X(V.e)-1,0,3,h);
   if(cv===zm){g.font='bold 18px sans-serif';g.fillText('START',Math.min(w-60,Math.max(2,X(V.s)+4)),18);g.fillText('END',Math.max(2,Math.min(w-40,X(V.e)-40)),h-6)}};
  const redraw=()=>{wave(ov,0,n);wave(zm,W0[0],W0[1]);info.textContent='Start '+(V.s/sr).toFixed(2)+' s · length '+((V.e-V.s)/sr).toFixed(2)+' s'};
  const clamp=()=>{V.s=Math.max(0,Math.min(n-sr*.03,Math.round(V.s)));V.e=Math.max(V.s+Math.round(sr*.03),Math.min(n,Math.min(V.s+sr*8,Math.round(V.e))))};
  ov.addEventListener('click',e=>{const r=ov.getBoundingClientRect(),len=V.e-V.s;V.s=(e.clientX-r.left)/r.width*n;V.e=V.s+len;clamp();W0=win();redraw();play()});
  let drag=null;const at=e=>{const r=zm.getBoundingClientRect();return W0[0]+(e.clientX-r.left)/r.width*(W0[1]-W0[0])};
  zm.addEventListener('pointerdown',e=>{const i=at(e);drag=Math.abs(i-V.s)<Math.abs(i-V.e)?'s':'e';V[drag]=i;clamp();redraw();try{zm.setPointerCapture(e.pointerId)}catch(x){}});
  zm.addEventListener('pointermove',e=>{if(!drag)return;V[drag]=at(e);clamp();redraw()});
  zm.addEventListener('pointerup',()=>{if(!drag)return;drag=null;W0=win();redraw();play()});zm.style.touchAction='none';
  const play=()=>{stopPv();const s=ctx.createBufferSource(),g=G(.9);s.buffer=buf;s.connect(g).connect(M.master||ctx.destination);s.start(ctx.currentTime+.02,V.s/sr,(V.e-V.s)/sr);pv=s};
  const rw=(...xs)=>{const r=el('div','arow');xs.forEach(([t,f])=>{const x=el('button','',t);x.addEventListener('click',()=>{f();clamp();W0=win();redraw();play()});r.append(x)});b.append(r)};
  rw(['◀ START',()=>V.s-=sr*.01],['START ▶',()=>V.s+=sr*.01],['◀ END',()=>V.e-=sr*.01],['END ▶',()=>V.e+=sr*.01]);
  rw(['▶ PLAY',()=>{}],['SNAP TO WORD',()=>{const w=Math.round(sr*.25);let best=V.s,bv=0;for(let i=Math.max(1,V.s-w);i<Math.min(n,V.s+w);i+=64){const d=Math.abs(A[i])-Math.abs(A[i-64]||0);if(d>bv){bv=d;best=i-64}}V.s=best}]);
  const send=btn('SEND TO A VOCAL PAD',()=>{stopPv();const len=V.e-V.s,out=ctx.createBuffer(1,len,sr),o=out.getChannelData(0);for(let i=0;i<len;i++)o[i]=(A[V.s+i]+B[V.s+i])*.5;
   const f=Math.min(Math.floor(sr*.006),len>>2);for(let i=0;i<f;i++){o[i]*=i/f;o[len-1-i]*=i/f}let k=S.vox.findIndex(v=>!v.buf);if(k<0){k=(S.voxNext||0)%S.vox.length;S.voxNext=k+1}
   S.vox[k].buf=normBuf(out);S.vox[k].bufR=null;S.vox[k].credit=SMP&&SMP.credit||null;{const nm=(SMP&&SMP.credit&&!SMP.credit.file?SMP.credit.title:SMP&&SMP.title||'Vocal')+' '+(V.s/sr).toFixed(1)+'s';S.vox[k].name=nm;voxSave(S.vox[k].buf,nm,SMP&&SMP.credit)}playVox(k,ctx.currentTime+.03);closeSheet();sgtSay('Your cut ('+(len/sr).toFixed(2)+' s) is on vocal pad '+(k+1)+' and kept in LIBRARY → VOCALS.');saveSoon()},'gold');
  b.append(row(send,btn('CLOSE',()=>{stopPv();closeSheet()})));redraw()})}

/* v0.213 BUILD: one tap sweeps the loop's filter open over 8 bars (closed and muffled, then wide open for the drop) */
function smpBuildGo(){if(S.smpBuild){S.smpBuild=null;setKn('sample','filter',1);smpApply();sgtSay('Build cancelled, filter open.');return}S.smpBuild={i:0,n:8};setKn('sample','filter',.3);smpApply();sgtSay('Building up over 8 bars... then it opens for the drop!')}
function smpBuildBar(){const B=S.smpBuild;B.i++;const k=Math.min(1,B.i/B.n);setKn('sample','filter',.3+.7*k*k);if(ctx)smpApply();if(B.i>=B.n){S.smpBuild=null;setKn('sample','filter',1);sgtSay('And... open! Drop time.')}try{const bb=document.querySelector('#wknobs .kbuild');if(bb){bb.textContent=S.smpBuild?'▲ BUILDING… bar '+(S.smpBuild.i+1)+' / 8 (tap to stop)':'▲ BUILD UP · 8 BARS';bb.classList.toggle('on',!!S.smpBuild)}}catch(e){}}

/* v0.214: duck the loop under each kick, same timing as the band's pump; the loop's PUMP knob sets how deep */
function smpPumpAt(t){if(!M.smpPump||!smpOn())return;const d=smpK('pump',.5);if(d<.02)return;M.smpPump.gain.cancelScheduledValues(t);M.smpPump.gain.setTargetAtTime(1-d*.8,t,.004);M.smpPump.gain.setTargetAtTime(1,t+.03,.06+.1*d)}

/* v0.232 helpers: play one 16th-slice (beat repeat) or a chop-pad slice at a time */
function smpHit(slice,t,dur){if(!SMP)return;const buf=SMP.buf,sl=buf.duration/32,rate=sl/sd()*Math.pow(2,smpSemi()/12),src=ctx.createBufferSource(),g=G(0);src.buffer=buf;src.playbackRate.value=rate;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.002);g.gain.setValueAtTime(1,t+dur-.004);g.gain.linearRampToValueAtTime(0,t+dur);src.connect(g).connect(M.smpIn);src.start(t,slice*sl,dur*rate+.01);src.stop(t+dur+.02)}
/* v0.233: FOLLOW CHORDS moves each pad hit with the chord under it (relative to your first chord) */
function padSemi(t){if(!S.smpPadKey)return 0;const bar=Math.floor(((S.vstep||0)+Math.max(0,Math.round((t-(S.nextT||t))/sd())))/16)%4,ci=S.slots[bar],c0=S.slots[0];let d=((CH[ci].off-CH[c0].off)%12+12)%12;if(d>6)d-=12;return d}
function smpHitAt(i0,t,len){if(!SMP)return;const buf=SMP.buf,sr=buf.sampleRate,rate=(buf.duration/32)/sd()*Math.pow(2,(smpSemi()+padSemi(t))/12),dur=Math.min(len/sr/rate,4*sd()),src=ctx.createBufferSource(),g=G(0);src.buffer=buf;src.playbackRate.value=rate;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.002);g.gain.setValueAtTime(1,t+dur-.006);g.gain.linearRampToValueAtTime(0,t+dur);src.connect(g).connect(M.smpIn);src.start(t,i0/sr,dur*rate+.01);src.stop(t+dur+.02)}
function smpRepeatGo(rate){ensureAudio();if(!S.playing)start();S.smpRpt={rate,bar:null};sgtSay('Beat repeat on the next bar: the last 2 beats stutter in '+(rate===2?'8ths':rate===1?'16ths':'32nds')+'.')}
/* CHOP PADS: the loop cut where its hits are (up to 8 pads, at the strongest attacks), so each pad is one musical hit */
function smpFindPads(){const d=SMP.buf.getChannelData(0),n=d.length,w=Math.floor(SMP.buf.sampleRate*.01),E=[];for(let i=0;i<n;i+=w){let s=0;for(let j=i;j<i+w&&j<n;j++)s+=d[j]*d[j];E.push(s)}
  const on=[];for(let k=2;k<E.length;k++){const f=E[k]-(E[k-1]+E[k-2])/2;if(f>0)on.push([f,k*w])}on.sort((a,b)=>b[0]-a[0]);const minGap=n/24,pick=[0];
  for(const [,i] of on){if(pick.length>=8)break;if(pick.every(q=>Math.abs(q-i)>minGap))pick.push(i)}pick.sort((a,b)=>a-b);
  while(pick.length<8){/* not enough hits: fill the widest gaps */let bi=0,bw=0;for(let k=0;k<pick.length;k++){const e=(pick[k+1]??n)-pick[k];if(e>bw){bw=e;bi=k}}pick.splice(bi+1,0,pick[bi]+Math.floor(bw/2))}
  SMP.pads=pick;return pick}
function smpPadTap(k){ensureAudio();if(!SMP)return;if(!SMP.pads)smpFindPads();const now=ctx.currentTime;if(!S.playing){smpHitAt(SMP.pads[k],now+.01,(SMP.pads[k+1]??SMP.buf.length)-SMP.pads[k]);return}
  if(S.smpPadRec){/* write the tap into the pattern on the nearest 16th */const s=((Math.round((now-S.nextT)/sd())+S.vstep)%32+32)%32;S.smpPadPat=S.smpPadPat||Array(32).fill(null);S.smpPadPat[s]=k;S.smpPadOn=true}
  smpHitAt(SMP.pads[k],now+.01,(SMP.pads[k+1]??SMP.buf.length)-SMP.pads[k])}

/* ---------- v1.0 FIND LOOPS: scan the whole dug record for the 3 steadiest 2-bar stretches ----------
   A good loop has its strongest hits on the beat grid and no gaps or breakdowns inside. */
function findLoops(){if(!DIG)return [];if(DIG.found&&DIG.foundBpm===DIG.bpm)return DIG.found;const buf=DIG.buf,sr=buf.sampleRate,a=buf.getChannelData(0),hop=Math.round(sr*.005),beat=60/DIG.bpm*sr,N=Math.round(8*beat);if(buf.length<N*1.2)return [];
  const E=onsetEnv(a,0,a.length,hop),F=E.length,bf=beat/hop,R=new Float32Array(Math.ceil(a.length/hop));for(let f=0;f<R.length;f++){let e=0;const i0=f*hop;for(let j=i0;j<i0+hop&&j<a.length;j+=4)e+=a[j]*a[j];R[f]=e}
  const pk=f=>{let m=0;for(let d=-2;d<=2;d++){const k=Math.round(f)+d;if(k>=0&&k<F)m=Math.max(m,E[k])}return m};const cands=[];
  /* v1.0 fix: the beat of a record does not start at sample 0. Each stretch is first slid along (up to one beat) until its 8 beat lines
     sit on the hits; before, only two fixed positions were tried, so most real loops were missed. Stretches with no hits at all no longer count */
  let gmax=0;for(let f=0;f<F;f++)if(E[f]>gmax)gmax=E[f];
  for(let s0=0;s0+N+beat<a.length;s0+=Math.round(beat)){let bd=0,bon=-1;for(let d=0;d<bf;d+=2){let on=0;for(let b=0;b<8;b++)on+=pk(s0/hop+d+b*bf);if(on>bon){bon=on;bd=d}}
   const s=Math.round(s0+bd*hop),f0=s/hop;let on=bon,all=0,cnt=0;for(let f=Math.floor(f0);f<Math.floor(f0+8*bf)&&f<F;f++){all+=E[f];cnt++}
   const hits=[...Array(8)].map((_,b)=>pk(f0+b*bf)),hm=Math.max(...hits);if(hm<gmax*.08||hits.filter(h=>h>=hm*.25).length<7)continue;const grid=on/8/(all/Math.max(1,cnt)+1e-9);let mn=1e9,mx=0;for(let b=0;b<8;b++){let e=0;for(let f=Math.floor(f0+b*bf);f<Math.floor(f0+(b+1)*bf)&&f<R.length;f++)e+=R[f];mn=Math.min(mn,e);mx=Math.max(mx,e)}
   const steady=mx>0?mn/mx:0;if(steady<.25||mx<1e-6)continue;cands.push({s,score:grid*(.5+steady)})}
  cands.sort((x,y)=>y.score-x.score);const out=[];for(const c of cands){if(out.every(o=>Math.abs(o.s-c.s)>N))out.push(c);if(out.length===3)break}
  /* the stretch already sits on the beat: only settle on the exact hit, a few milliseconds either way */out.forEach(o=>o.s=onsetSnap(buf,Math.max(0,Math.floor(o.s-sr*.012)),Math.round(sr*.036)));DIG.found=out;DIG.foundBpm=DIG.bpm;return out}
function findLoopsSheet(after){if(!DIG){sgtSay('FIND LOOPS works on a dug record. Dig one first.');return}ensureAudio();const L=findLoops(),sr=DIG.buf.sampleRate,mmss=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
  sheet(b=>{b.append(el('h3','','FIND LOOPS'),el('p','',L.length?'The 3 steadiest 2-bar stretches in this record. Tap one to hear it in your groove.':'No steady stretch found in this record. Dig another one.'));
   const cv=el('canvas','dview');cv.width=600;cv.height=60;b.append(cv);const draw=()=>{const g=cv.getContext('2d'),W=cv.width,H=cv.height,n=DIG.buf.length,p=digPeaks(W),N=8*60/DIG.bpm*sr;g.fillStyle='#261a1f';g.fillRect(0,0,W,H);g.fillStyle='#bfae9a';for(let x=0;x<W;x++){const h=p[x]*H*.9;g.fillRect(x,H/2-h/2,1,Math.max(1,h))}
    L.forEach((o,i)=>{g.fillStyle=Math.abs(o.s-DIG.st)<sr*.05?'rgba(232,197,71,.6)':'rgba(47,168,154,.45)';g.fillRect(o.s/n*W,0,Math.max(3,N/n*W),H);g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(String(i+1),o.s/n*W+3,16)})};
   const bs=el('div','frow');L.forEach((o,i)=>{const x=btn('LOOP '+(i+1)+' · '+mmss(o.s/sr),()=>{DIG.st=o.s;digCut();SMP.mangled=null;if(!S.playing)start();[...bs.children].forEach(c=>c.classList.remove('on'));x.classList.add('on');draw();after&&after()});if(Math.abs(o.s-DIG.st)<sr*.05)x.classList.add('on');bs.append(x)});b.append(bs);
   b.append(row(btn('DONE',()=>{closeSheet();after&&after()},'gold')));draw()})}

/* ---------- v1.0 KEEP PITCH: stretch the loop in time to your tempo (WSOLA), so it keeps its own pitch ----------
   Each 43 ms grain is placed where it best continues the previous one; the loop wraps around, so the stretched loop is seamless too. */
function wsola(L,R,ratio){const N=L.length,M=Math.round(N*ratio),W=2048,Hs=512,Ha=Hs/ratio,tol=384,rd=(a,i)=>a[((i%N)+N)%N];
  const oL=new Float32Array(M),oR=new Float32Array(M),nm=new Float32Array(M),win=new Float32Array(W);for(let j=0;j<W;j++)win[j]=.5-.5*Math.cos(2*Math.PI*j/W);let prev=0;
  for(let k=0;k*Hs<M;k++){const nom=Math.round(k*Ha);let best=nom;if(k>0){const ref=prev+Hs;let bc=-1e18;for(let d=-tol;d<=tol;d+=8){const c=nom+d;let sc=0;for(let j=0;j<W/2;j+=8)sc+=rd(L,c+j)*rd(L,ref+j)+rd(R,c+j)*rd(R,ref+j);if(sc>bc){bc=sc;best=c}}}
   const o=k*Hs;for(let j=0;j<W;j++){const q=(o+j)%M,w=win[j];oL[q]+=w*rd(L,best+j);oR[q]+=w*rd(R,best+j);nm[q]+=w}prev=best}
  for(let i=0;i<M;i++){const n=nm[i]>1e-3?nm[i]:1;oL[i]/=n;oR[i]/=n}return [oL,oR]}
const smpKeep=()=>S.smpKeep!==false;
function smpPlayBuf(rev){if(!SMP||!smpKeep())return rev?SMP.rev:SMP.buf;const want=smpSpan(),src=SMP.buf;if(Math.abs(src.duration-want)<.002)return rev?SMP.rev:SMP.buf;
  const k=SMP.kp;if(!k||k.src!==src||Math.abs(k.want-want)>.002){const [l,r2]=wsola(src.getChannelData(0),src.getChannelData(1),want/src.duration),b=ctx.createBuffer(2,l.length,src.sampleRate),rb=ctx.createBuffer(2,l.length,src.sampleRate);
   b.getChannelData(0).set(l);b.getChannelData(1).set(r2);rb.getChannelData(0).set(l.slice().reverse());rb.getChannelData(1).set(r2.slice().reverse());SMP.kp={src,want,buf:b,rev:rb}}return rev?SMP.kp.rev:SMP.kp.buf}

/* v1.0 CRATE menu: big genre tiles; tapping one picks the crate and digs right away */
const CRATE_IC={'DISCO & BOOGIE':'🪩','FUNK & SOUL':'🎸','JAZZ-FUNK':'🎷','LATIN & AFRO':'🪇','GOSPEL':'🎹','STRINGS & FILM':'🎻','SYNTH & ITALO':'🎛','SPEECH':'🗣','CHOIR':'🎶'};
function digCrateSheet(after,again){const ic=CRATE_IC;
  sheet(b=>{b.append(el('h3','',again?'ANOTHER RECORD':'PICK A CRATE'),el('p','',again?'Same crate (lit up) or a new one: tap it and it digs straight away.':'Tap a crate: it digs a record from it straight away.'));const g=el('div','crategrid');
   const tile=(k,lab,icon)=>{const x=el('button','cratetile'+(digIx()===k?' on':''));x.append(el('i','',icon),el('b','',lab));x.addEventListener('click',async()=>{S.digG=k<0?-1:100+k;S._anyG=null;saveSoon();closeSheet();after&&after();if(S.digging)return;S.digging=true;after&&after();try{await crateDig()}finally{S.digging=false;after&&after()}});g.append(x)};
   DIG_GENRES.forEach(([n],k)=>tile(k,n,ic[n]||'💿'));tile(-1,'ANY CRATE','🎲');const n=stashAll().length;b.append(g,n?row(btn('★ MY STASH ('+n+')',()=>{closeSheet();stashSheet(after)}),btn('CLOSE',closeSheet)):row(btn('CLOSE',closeSheet)))})}

/* ---------- v1.0 SAMPLE IT screen pieces ---------- */
/* CHOP PICKER (RHYTHM page): one tile per chop with a small picture of it. Left to right is the two bars; the height of each bar is
   which part of the loop plays there (a ramp = straight through, a sawtooth = a repeat, a gap = silence) */
/* v1.1 what each chop does, said by Sgt. Groove when you tap it */
const CHOP_SAY={'start on 2':'Start on 2: the loop starts one beat later. Same sound, a whole new groove.','bar swap':'Bar swap: the second bar plays first.',straight:'Straight: the loop plays as it is.','half-bar repeat':'Half-bar: the first half of each bar repeats. Tighter, more hypnotic.','one-beat loop':'One beat: a single beat loops round and round. Pure trance.','hold + release':'Hold and go: it holds one beat, then lets the loop run.',
 'beat flip':'Beat swap: two beats trade places. Same sound, new groove.','beat stutter':'Stutter: little repeats that hiccup at the end of the bar.','french chop':'French chop: the loop is cut and rearranged, filter-house style.',reverse:'Reverse: the loop plays backwards.',
 'offbeat stabs':'Offbeats: only short hits between the beats, like a house stab.','3-3-2 stabs':'3-3-2: three, three, two. The classic pushed rhythm.','bar hits':'Bar hits: one hit at the start of each bar, lots of air.','end roll':'End roll: the loop rolls faster at the end of the phrase.'};
function chopGrid(p){const g=el('div','chopgrid'),cur=CHOPS[chopIdx()][0];CHOP_PICK.forEach(([n,l,fam])=>{const C=CHOPS.find(c=>c[0]===n);if(!C)return;const ord=C[1](),b=el('button','ksmp choptile fam-'+fam+(cur===n?' on':''));
  let svg='<svg viewBox="0 0 32 8" preserveAspectRatio="none" aria-hidden="true">';for(let i=0;i<32;i++){const o=ord[i];if(o<0)continue;const v=n==='reverse'?31-o:o,h=1.2+(v/31)*6.6;svg+='<rect x="'+(i+.12)+'" y="'+(8-h).toFixed(2)+'" width=".76" height="'+h.toFixed(2)+'"/>'}
  b.innerHTML=svg+'</svg>';b.append(el('b','',l));b.addEventListener('click',()=>{ensureAudio();chopSet(n);if(!S.playing)start();if(CHOP_SAY[n])sgtSay(CHOP_SAY[n]);drawKnobs(p)});g.append(b)});return g}
/* what the loop does in the band: every choice of the old REPLACES knob, as a list */
function smpRoleSheet(after){sheet(b=>{b.append(el('h2','','WHAT THE LOOP REPLACES'),el('p','','The loop takes the place of a part of your band, or plays on top of everything.'));const L=el('div','rolegrid');
  SMP_MIX.forEach(([k,n])=>{const x=btn(k==='full'?'ON TOP (NOTHING)':n.toUpperCase(),()=>{smpMixSet(k);try{smpApply()}catch(e){}saveSoon();closeSheet();after&&after()});if(smpMix()===k)x.classList.add('on');L.append(x)});b.append(L,row(btn('CLOSE',closeSheet)))})}
