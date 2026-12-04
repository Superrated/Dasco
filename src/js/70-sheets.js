/* ---------- sheets ---------- */
function sheet(build){const b=$('#box');b.textContent='';build(b);$('#sheet').hidden=false}
function closeSheet(){$('#sheet').hidden=true;refresh()}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
function row(...kids){const r=el('div','frow');r.append(...kids);return r}
function btn(txt,fn,cls){const b=el('button',cls||'',txt);b.addEventListener('click',fn);return b}
function lab(t){const l=el('label','',t);return l}
function setSheet(){sheet(b=>{const bv=el('span','val'),kv=el('span','val');const up=()=>{bv.textContent=S.bpm+' BPM';kv.textContent=nn(S.key)+' '+(SCALES[S.scale]||SCALES.aeolian).n.toLowerCase();setTempoNodes();saveSoon()};
  const pr=el('input');pr.type='range';pr.id='pumpR';pr.min=0;pr.max=100;pr.value=Math.round(S.pump*100);pr.addEventListener('input',()=>{S.pump=pr.value/100;saveSoon()});const pl=lab('PUMP');pl.htmlFor='pumpR';
  const swv=el('span','val'),swu=()=>{swv.textContent=Math.round(swing()*100)+'%'};const lr=el('input');lr.type='range';lr.id='swingR';lr.min=50;lr.max=62;lr.value=Math.round(swing()*100);lr.addEventListener('input',()=>{S.swing=lr.value/100;swu();saveSoon()});const ll=lab('SWING');ll.htmlFor='swingR';swu();
  const gr=el('input');gr.type='range';gr.id='gritR';gr.min=0;gr.max=100;gr.value=Math.round(S.grit*100);gr.addEventListener('input',()=>{S.grit=gr.value/100;setGrit();saveSoon()});const gl=lab('GRIT');gl.htmlFor='gritR';
  const vi=el('input');vi.type='range';vi.id='vintR';vi.min=0;vi.max=100;vi.value=Math.round(vint()*100);vi.addEventListener('input',()=>{S.vint=vi.value/100;if(ctx)vinylLevel();saveSoon()});const vl=lab('VINTAGE');vl.htmlFor='vintR';
  const eng=el('div','seg');[['RICH',false],['LIGHT',true]].forEach(([t,v])=>{const x=btn(t,()=>{S.light=v;if(v)dropMI();else initMI();[...eng.children].forEach(c=>c.classList.toggle('on',c.textContent===(S.light?'LIGHT':'RICH')));saveSoon()});x.style.minHeight='42px';x.classList.toggle('on',S.light===v);eng.append(x)});
  const keyCh=d=>{S.key=(S.key+d+12)%12;if(ctx)setTimeout(kit,300);up()};
  /* v0.165: the basics first; the sound tweaks fold away under ADVANCED */
  const adv=el('details','adv'),sm=el('summary','','ADVANCED SOUND');adv.append(sm,row(pl,pr),el('p','','PUMP: how much the music ducks under every kick.'),row(gl,gr),row(vl,vi),el('p','','VINTAGE: slow analog pitch drift on every note and a soft vinyl crackle underneath. 0 = clean and digital.'),
   row(lab('DENSITY GUARD'),btn(S.dense===false?'OFF':'ON',function(){S.dense=S.dense===false;this.textContent=S.dense===false?'OFF':'ON';saveSoon()})),el('p','','In the track: never more than 4 things at once. A vocal mutes the hook for that bar; strings or a pad step back when it gets crowded.'),
   row(lab('ENGINE'),eng),el('p','','RICH uses the Mutable Instruments string and synth voices. Switch to LIGHT if the sound crackles on an older phone.'),row(btn('RESET AUDIO',()=>{closeSheet();resetAudio()},'gold')),el('p','','Sound stuttering? RESET AUDIO restarts the sound engine. Your groove stays.'));
  b.append(el('h2','','SETTINGS'),row(lab('TEMPO'),btn('−',()=>{S.bpm=clamp(S.bpm-1,90,134);up()}),bv,btn('+',()=>{S.bpm=clamp(S.bpm+1,90,134);up()})),
   row(lab('KEY'),btn('−',()=>keyCh(-1)),kv,btn('+',()=>keyCh(1))),row(ll,lr,swv),adv,
   el('h2','','HOW IT WORKS'),
   el('p','','Three tabs at the top: BUILD makes the groove, PLAY performs the song, SAVE opens your library.'),
   el('h3','','1. BUILD YOUR GROOVE'),
   el('p','','Sgt. Groove walks you through it: key, drums, bass, chords, guitar, percussion, hook, strings, vocals, sample, feel and pack. Tap a card to hear it. Tap it again to tweak it. DEAL AGAIN brings new cards, SURPRISE ME a wild one.'),
   el('p','','TWEAK: the knobs shape the part. On the roll: tap to add a note, tap a note to remove it, drag it up or down, hold it to lock it. RE-ROLL makes a new take and keeps your locked notes. The cards themselves never change.'),
   el('p','','SOUND KNOBS (bass, chords, guitar, hook, strings): ATTACK from hard hit to swell, LENGTH, TONE from dark to bright, and EVOLVE: breathe, open up or wander, so the sound moves on its own.'),
   el('p','','CHORDS: tap a SLOT to pick any chord in the key. HOOK: ARP turns it into an arp with SHAPE, RATE and RANGE. PLAY IT opens pads to play bass or hook yourself: REC NOTES adds every pass, hold ERASE to wipe, UNDO PASS takes back a round.'),
   el('h3','','2. PICK A PACK'),
   el('p','','The last card decides how your song moves: the fills, how it builds up, how it drops, what the break sounds like and how long the song is, and how the sound slowly changes over the whole song.'),
   el('h3','','3. PLAY THE TRACK'),
   el('p','','Nine blocks, from intro to peak. Tap one and it takes over at the next 4-bar line. AUTO plays the whole song, and repeats change a little each time. The moves act on the next bars: tap a lit one again to cancel it. FX: hold a pad and drag, let go and it snaps back; LATCH keeps it.'),
   el('h3','','SAMPLE IT'),
   el('p','','Sample 2 bars of your band, or DIG A RECORD (free recordings; inside Claude this may be blocked). ADJUST fixes the cut, MANGLE remixes it, KEY MATCH tunes it, ✂ VOX cuts any piece (free start and end) onto a vocal pad, SAVE keeps (with a name), BAND picks what plays with the loop (full band, the band minus one part, or less), LENGTH shortens it (tap the wave to set its start), 📁 WAV FILE loads your own sound, 🎤 hunts for vocals in a record, the gold line under SAMPLE IT credits the artist (tap it for the licence and link), it.'),
   el('h3','','KEEP IT'),
   el('p','','SAVE opens the LIBRARY: SONGS keeps whole songs, LOOPS your samples. REC TRACK (on PLAY) records your playing: save it as a WAV (the sound) and a MIDI file (every note, one track per part).'),
   el('p','','SWING: 50% is straight, 56% is disco, 58% is a deep house shuffle. MIXER (on PLAY) shows every part with ON, SOLO and its level.'),
   el('p','','String models, synth oscillators, filter and ensemble adapted from Mutable Instruments Plaits and Rings by Emilie Gillet, MIT licence.'),
   devAbout(),
   installRow(),
   row(btn('＋ NEW GROOVE',()=>newGrooveAsk(),'gold'),btn('⬇ EXPORT',()=>exportAllAsk(),'gold')),row(btn('HOW IT WORKS',()=>tourSheet(0))),...((()=>{try{return localStorage.getItem('dd_prev')}catch(e){return null}})()?[row(btn('↶ BRING BACK THE LAST GROOVE',()=>{closeSheet();bringBack()}))]:[]),row(...(isDev()?[btn('RATE ALL',()=>rateSheet())]:[]),btn('LIBRARY',()=>libSheet('songs')),btn('START OVER',()=>{try{localStorage.removeItem('discodasco1')}catch(e){}S.plan=null;S.pbar=0;S.blk=0;S.auto=false;S.live={};S.swing=null;S.slots=[0,2,0,2];initState();S.mode='hook';closeSheet();sizeLater()}),btn('CLOSE',closeSheet,'gold')));up()})}
/* get the sound out of an audio or video file: decode it directly, or else play it silently and capture it (up to 10 s) */
async function clipAudio(file,tick){const ab=await file.arrayBuffer();
  try{return await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab.slice(0),res,rej);if(p&&p.catch)p.catch(rej)})}catch(e){}
  const url=URL.createObjectURL(file),vd=document.createElement('video');vd.src=url;vd.playsInline=true;vd.preload='auto';
  try{await new Promise((res,rej)=>{vd.onloadedmetadata=res;vd.onerror=rej;setTimeout(rej,8000)});
   const src=ctx.createMediaElementSource(vd),sp=ctx.createScriptProcessor(4096,2,2),mute=G(0),parts=[];let n=0;const max=ctx.sampleRate*10;
   sp.onaudioprocess=e=>{if(n>=max)return;const a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.numberOfChannels>1?e.inputBuffer.getChannelData(1):a,m=new Float32Array(a.length);for(let k=0;k<a.length;k++)m[k]=(a[k]+b[k])/2;parts.push(m);n+=m.length};
   src.connect(sp).connect(mute).connect(ctx.destination);const t0=Date.now(),iv=setInterval(()=>tick&&tick(((Date.now()-t0)/1000).toFixed(0)),500);
   await vd.play();await new Promise(res=>{vd.onended=res;setTimeout(res,Math.min(10.5,(vd.duration||10)+.5)*1000)});vd.pause();clearInterval(iv);sp.disconnect();src.disconnect();
   if(!n)throw 0;const out=ctx.createBuffer(1,n,ctx.sampleRate),o=out.getChannelData(0);let at=0;for(const m of parts){o.set(m.subarray(0,Math.min(m.length,n-at)),at);at+=m.length}return out}
  finally{URL.revokeObjectURL(url)}}
function trimBuf(buf){const sr=buf.sampleRate,n=buf.length,ch=buf.numberOfChannels,mono=new Float32Array(n);for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)mono[i]+=d[i]/ch}
  let pk=0;for(let i=0;i<n;i++){const a=Math.abs(mono[i]);if(a>pk)pk=a}if(pk<.001)return null;const th=pk*.06;let a=0,z=n-1;while(a<n&&Math.abs(mono[a])<th)a++;while(z>a&&Math.abs(mono[z])<th)z--;
  a=Math.max(0,a-Math.floor(sr*.008));z=Math.min(n-1,z+Math.floor(sr*.12),a+sr*8);const len=z-a+1,out=ctx.createBuffer(1,len,sr),o=out.getChannelData(0);for(let i=0;i<len;i++)o[i]=mono[a+i]*.9/pk;
  const f=Math.min(len,Math.floor(sr*.004));for(let i=0;i<f;i++){o[i]*=i/f;o[len-1-i]*=i/f}return out}
/* MIC RECORDER: stops the music, records the microphone (raw, no phone processing), up to 12 s.
   Claude may block the microphone inside artifacts; then it says so and the file / camera buttons remain. */
let micRec=null;
async function micStart(onTick,onLevel){/* v1.0: the band pauses while you record and comes back by itself afterwards */const wasPlaying=S.playing;if(S.playing)stop();S.vox.forEach(q=>{if(q.live)q.live.forEach(s=>{try{s.stop()}catch(e){}})});await new Promise(r=>setTimeout(r,120));
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const src=ctx.createMediaStreamSource(stream),sp=ctx.createScriptProcessor(4096,1,1),mute=G(0),parts=[],max=ctx.sampleRate*12;let n=0;
  sp.onaudioprocess=e=>{if(n>=max)return;const a=new Float32Array(e.inputBuffer.getChannelData(0));parts.push(a);n+=a.length;let pk=0;for(const x of a)pk=Math.max(pk,Math.abs(x));onLevel&&onLevel(pk);if(n>=max&&micRec)micRec.autoStop&&micRec.autoStop()};
  src.connect(sp).connect(mute).connect(ctx.destination);const t0=Date.now(),iv=setInterval(()=>onTick&&onTick((Date.now()-t0)/1000),200);
  micRec={stop(){clearInterval(iv);sp.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop());micRec=null;if(wasPlaying)setTimeout(()=>{if(!S.playing)start()},150);if(!n)return null;const out=ctx.createBuffer(1,n,ctx.sampleRate),o=out.getChannelData(0);let at=0;for(const m of parts){o.set(m.subarray(0,Math.min(m.length,n-at)),at);at+=m.length}return out}};return micRec}
/* peak-normalize a vocal to -1 dBFS */
function normBuf(buf){const d=buf.getChannelData(0);let pk=0;for(const x of d)pk=Math.max(pk,Math.abs(x));if(pk<1e-4)return buf;const g=.89/pk,out=ctx.createBuffer(1,d.length,buf.sampleRate),o=out.getChannelData(0);for(let i=0;i<d.length;i++)o[i]=d[i]*g;return out}
function voxSheet(i){ensureAudio();const v=S.vox[i];sheet(b=>{const tv=el('span','val');const st=el('p','',v.buf?'Loaded, '+v.buf.duration.toFixed(1)+' s. Silence is trimmed for you.':'Empty. Tap ● REC MIC and sing or say your line (the music stops while you record). If the mic is blocked, CAMERA films a clip and keeps only the sound, or pick a voice memo. Up to 8 seconds is used.');
  /* RECORD opens the phone camera (Claude blocks the microphone in artifacts); only the sound of the clip is kept */
  const mkIn=(txt,cap,id)=>{const l=el('label','fbtn',txt);const inp=el('input');inp.type='file';inp.accept=cap?'video/*':'audio/*,video/*';inp.id=id;if(cap)inp.setAttribute('capture','user');l.htmlFor=id;
   inp.addEventListener('change',async()=>{const f=inp.files[0];inp.value='';if(!f)return;st.textContent='Reading the sound...';try{const dec=await clipAudio(f,ms=>{st.textContent='Reading the sound... '+ms+' s'});const t=trimBuf(dec);if(!t)throw 0;v.buf=t;v.name=f.name.replace(/\.[a-z0-9]+$/i,'').slice(0,40);try{voxSave(t,v.name,null)}catch(e){}st.textContent='Loaded, '+t.duration.toFixed(1)+' s. Silence is trimmed for you.';playVox(i,ctx.currentTime+.05);refresh()}catch(e){st.textContent='No sound could be read from that clip. Try again, or pick an mp3, m4a, wav or a video.'}});l.append(inp);return l};
  const up=()=>{tv.textContent=(v.tune>0?'+':'')+v.tune+' st';bs.classList.toggle('on',v.stut);be.classList.toggle('on',v.echo);brv.classList.toggle('on',!!v.rev);bsp.classList.toggle('on',!!v.space);bfl.classList.toggle('on',!!v.vfilt);bph.classList.toggle('on',!!v.phas);bsw.classList.toggle('on',!!v.swell);bdb.classList.toggle('on',!!v.dbl);bro.classList.toggle('on',!!v.robot);{const R=VOX_ROLES.find(r=>r[0]===voxRole(i))||VOX_ROLES[0],auto=!(S.voxManual&&S.voxManual[i]);rl.innerHTML='';rl.append(el('b','',R[1]+(auto?' · AUTO':'')+' ▸'),el('small','',R[2]))}[...wn.children].forEach((x,k)=>x.classList.toggle('on',v.worn===k))};
  const fxr=el('div','seg voxfx');VOX_FX.forEach(([k,n])=>{const x=btn(n,()=>{ensureAudio();v.fx=k;[...fxr.children].forEach(c=>c.classList.toggle('on',c===x));if(v.buf)playVox(i,ctx.currentTime+.05);saveSoon()});x.style.minHeight='38px';x.style.fontSize='11px';if((v.fx||'none')===k)x.classList.add('on');fxr.append(x)});
  const wn=el('div','seg');WORN.forEach((n,k)=>{const x=btn(n,()=>{v.worn=k;up();playVox(i,ctx.currentTime+.02)});x.style.minHeight='42px';wn.append(x)});
  const bs=btn('STUTTER',()=>{v.stut=!v.stut;up()}),be=btn('ECHO THROW',()=>{v.echo=!v.echo;up()}),brv=btn('REVERSE',()=>{v.rev=!v.rev;up();playVox(i,ctx.currentTime+.02)}),bsp=btn('SPACE',()=>{v.space=!v.space;up();playVox(i,ctx.currentTime+.02)}),bro=btn('ROBOT',()=>{v.robot=!v.robot;up();playVox(i,ctx.currentTime+.02)}),bfl=btn('FILTER',()=>{v.vfilt=!v.vfilt;up();voxPreview(i)}),bph=btn('PHASER',()=>{v.phas=!v.phas;up();voxPreview(i)}),bsw=btn('SWELL',()=>{v.swell=!v.swell;if(v.swell)swellPrep(v);up();setTimeout(()=>voxPreview(i),v.swell?250:0)}),bdb=btn('DOUBLE',()=>{v.dbl=!v.dbl;up();voxPreview(i)});
  /* v1.0: one setting for when a vocal plays: its ROLE. The groove plays it in a 4-bar mini version, the song in the full arrangement */
  const lp=el('div','seg'),rl=btn('',()=>{S.voxPlan=S.voxPlan||S.vox.map((_,k)=>voxRole(k));S.voxManual=S.voxManual||[];const man=S.voxManual[i],j=VOX_ROLES.findIndex(r=>r[0]===voxRole(i));/* the cycle ends with AUTO: back to the preset */if(man&&j===VOX_ROLES.length-1){S.voxManual[i]=false}else{S.voxPlan[i]=VOX_ROLES[(j+1)%VOX_ROLES.length][0];S.voxManual[i]=true}saveSoon();up()});rl.className='vrole';lp.append(rl);
  const meter=el('div','vmeter'),mfill=el('i');meter.append(mfill);
  const rb=btn('● REC MIC',async()=>{if(micRec){const raw=micRec.stop();rb.textContent='● REC MIC';rb.classList.remove('rec');meter.hidden=true;if(!raw){st.textContent='Nothing was recorded.';return}
     const t=trimBuf(raw);if(!t){st.textContent='Too quiet, nothing was kept. Sing a bit closer to the phone.';return}v.buf=t;v.bufR=null;st.textContent='Recorded, '+t.duration.toFixed(1)+' s. Trimmed and normalized.';{const nm='Recording '+new Date().toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});v.name=nm;try{voxSave(t,nm,null)}catch(e){}}playVox(i,ctx.currentTime+.05);refresh();return}
    try{st.textContent='Starting the microphone...';await micStart(s=>{st.textContent='● Recording... '+s.toFixed(1)+' s (tap STOP)'},pk=>{mfill.style.width=Math.min(100,pk*140)+'%'});rb.textContent='■ STOP';rb.classList.add('rec');meter.hidden=false;
     micRec.autoStop=()=>rb.click()}catch(e){st.textContent='The microphone is blocked here (Claude artifacts may not allow it). Use CAMERA (only the sound is kept) or PICK A FILE, like a voice memo.';toast('Microphone not available')}},'gold');
  meter.hidden=true;
  b.append(el('h2','','VOCAL '+(i+1)),st,row(rb),meter,row(mkIn('CAMERA',true,'vxRec'),mkIn('FILE',false,'vxFile'),btn('FROM LIBRARY',()=>voxLibPick(i))),
   row(lab('TUNE'),btn('−',()=>{v.tune=clamp(v.tune-1,-12,12);up()}),tv,btn('+',()=>{v.tune=clamp(v.tune+1,-12,12);up()})),row(bs,be,brv,bsp),row(bfl,bph,bsw,bdb),row(lab('VOICE'),fxr),row(lab('WORN'),wn),row(lab('WHEN'),lp),
   row(btn('▶',()=>voxPreview(i)),btn('✂ TRIM',()=>voxTrimSheet(i)),btn('LOUDER',()=>{if(!v.buf)return;v.buf=normBuf(v.buf);v.bufR=null;v.bufT=null;st.textContent='Normalized to full level.';playVox(i,ctx.currentTime+.02)}),btn('CLEAR',()=>{if(S.voxManual)S.voxManual[i]=false;v.buf=null;v.bufOrig=null;v.trim=null;v.bufR=null;v.bufT=null;st.textContent='Empty.'}),btn('DONE',closeSheet,'gold')));up()})}
/* record the performance: REC captures the sound as a WAV file (the clean, uncompressed sound after the master limiter)
   and every note as a MIDI file, one track per part, for other music apps. Samples and vocals are only in the WAV. */
let rec=null,dlP=null;
function toggleRec(){ensureAudio();if(EXPA){exportCancel();return}if(rec){stopRec();return}
  const sr=ctx.sampleRate,sp=ctx.createScriptProcessor(4096,2,2),mute=G(0),L=[],R=[];let n=0;const MAXS=sr*60*12;
  sp.onaudioprocess=e=>{if(!rec||n>=MAXS)return;const a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.numberOfChannels>1?e.inputBuffer.getChannelData(1):a,la=new Int16Array(a.length),lb=new Int16Array(a.length);
    for(let i=0;i<a.length;i++){la[i]=Math.max(-32768,Math.min(32767,Math.round(a[i]*32767)));lb[i]=Math.max(-32768,Math.min(32767,Math.round(b[i]*32767)))}L.push(la);R.push(lb);n+=a.length;if(n>=MAXS)stopRec()};
  (M.out||M.comp).connect(sp);sp.connect(mute).connect(ctx.destination);
  rec={sp,L,R,sr,t0:ctx.currentTime,bpm:S.bpm};MREC={t0:ctx.currentTime,ev:[]};
  $('#bRec').classList.add('on');$('#bRec').textContent='■ STOP REC';if(!S.playing)start();toast('Recording: WAV + MIDI')}
function stopRec(){if(!rec)return;const r=rec;rec=null;try{(M.out||M.comp).disconnect(r.sp)}catch(e){}try{r.sp.disconnect()}catch(e){}
  const tEnd=ctx.currentTime,ev=MREC?MREC.ev.filter(e=>e[1]<tEnd):[],t0=MREC?MREC.t0:r.t0;MREC=null;
  $('#bRec').classList.remove('on');$('#bRec').textContent='● REC TRACK';
  const wav=makeWav(r.L,r.R,r.sr),mid=makeMidi(ev,t0,r.bpm);takeSheet(wav,mid,ev.length)}
/* 16-bit stereo WAV */
function makeWav(L,R,sr){const n=L.reduce((a,x)=>a+x.length,0),buf=new ArrayBuffer(44+n*4),v=new DataView(buf);const w=(o,str)=>{for(let i=0;i<str.length;i++)v.setUint8(o+i,str.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
  let o=44;for(let c=0;c<L.length;c++){const a=L[c],b=R[c];for(let i=0;i<a.length;i++){v.setInt16(o,a[i],true);v.setInt16(o+2,b[i],true);o+=4}}return new Blob([buf],{type:'audio/wav'})}
/* standard MIDI file, type 1: a tempo track plus one track per part. Drums and percussion on channel 10 with General MIDI drum notes. */
const MIDI_PARTS=[['drums','Drums',9],['perc','Percussion',9],['bass','Bass',0],['keys','Chords',1],['chank','Guitar',2],['lead','Hook',3],['hstr','Strings',4]];
function makeMidi(ev,t0,bpm){const PPQ=480,tk=t=>Math.max(0,Math.round((t-t0)*bpm/60*PPQ)),vlq=x=>{const o=[x&127];while(x>>=7)o.unshift((x&127)|128);return o},
  str=s=>[...unescape(encodeURIComponent(s))].map(c=>c.charCodeAt(0)),u32=x=>[x>>>24&255,x>>>16&255,x>>>8&255,x&255],trk=d=>[...str('MTrk'),...u32(d.length),...d];
  const us=Math.round(60e6/bpm),tempo=[0,255,81,3,us>>16&255,us>>8&255,us&255,0,255,88,4,4,2,24,8,0,255,3,...vlq(11),...str('Disco Dasco'),0,255,47,0];const tracks=[trk(tempo)];
  for(const [id,name,ch] of MIDI_PARTS){const E=ev.filter(e=>e[0]===id);if(!E.length)continue;const msgs=[];
    for(const [,t,m,len,vel] of E){if(m<0||m>127)continue;const a=tk(t),b=Math.max(a+10,tk(t+len)),v=Math.max(1,Math.min(127,Math.round(vel*100)));msgs.push([a,1,[0x90|ch,m,v]],[b,0,[0x80|ch,m,0]])}
    msgs.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);const d=[0,255,3,...vlq(str(name).length),...str(name)];let last=0;for(const [at,,b] of msgs){d.push(...vlq(at-last),...b);last=at}d.push(0,255,47,0);tracks.push(trk(d))}
  const head=[...str('MThd'),0,0,0,6,0,1,0,tracks.length,PPQ>>8,PPQ&255];return new Blob([new Uint8Array([...head,...tracks.flat()])],{type:'audio/midi'})}
/* save a file: through Claude's download permission inside the artifact, or a normal download everywhere else */
async function saveFile(blob,name){const d=await dlP;if(d){await d.save({filename:name,data:blob});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function takeSheet(wav,mid,nNotes){sheet(b=>{const a=el('audio');a.controls=true;a.src=URL.createObjectURL(wav);const stamp=new Date().toISOString().slice(0,16).replace(/[-:T]/g,''),base='disco-dasco-'+stamp;
  const msg=el('p','','Listen back, then save. WAV is the sound ('+(wav.size/1048576).toFixed(1)+' MB). MIDI is every note ('+nNotes+'), one track per part, to open in another music app.');
  const sv=(blob,ext)=>async()=>{try{await saveFile(blob,base+'.'+ext);msg.textContent='Saved '+base+'.'+ext}catch(e){msg.textContent=e&&e.code==='declined'?'Not saved.':'Could not save here. Try the installed app or a normal browser.'}};
  const cr=typeof SMP!=='undefined'&&SMP&&SMP.credit&&!SMP.credit.file&&S.smp.on?SMP.credit:null,crp=cr?el('p','kcredit','Uses a sample: '+creditFull(cr)+' Credit the artist when you share it.'):null;
  b.append(el('h2','','YOUR TAKE'),a,msg,...(crp?[crp,row(btn('COPY CREDIT',async e=>{try{await navigator.clipboard.writeText('Sample: '+creditFull(cr));e.target.textContent='COPIED'}catch(x){}}))]:[]),row(btn('SAVE WAV',sv(wav,'wav'),'gold'),btn('SAVE MIDI',sv(mid,'mid'),'gold')),row(btn('CLOSE',()=>{a.pause();closeSheet()})))})}


/* v0.224 DEV MODE: rating is for the maker only. Secret: tap the 'Disco Dasco 0.xxx' line in SETTINGS 7 times (or open the app with ?dev in the address) */
const isDev=()=>{try{return localStorage.getItem('dd_dev')==='1'}catch(e){return false}};
try{if(/[?&]dev\b/.test(location.search))localStorage.setItem('dd_dev','1')}catch(e){}
function devAbout(){const p=el('p','devline','Disco Dasco '+VERSION+' by Superrated. PolyForm Noncommercial License 1.0.0: free to use, change and share for noncommercial purposes.'+(isDev()?' · DEV':''));let n=0,tm;
  p.addEventListener('click',()=>{n++;clearTimeout(tm);tm=setTimeout(()=>n=0,1500);if(n>=7){n=0;try{localStorage.setItem('dd_dev',isDev()?'0':'1')}catch(e){}toast(isDev()?'Dev mode on: RATE is back':'Dev mode off');closeSheet();try{refreshWalk()}catch(e){}}});return p}

/* v0.233 EXPORT SONG: plays the whole song from the top (its LENGTH, with AUTO) and records it to WAV + MIDI in real time */
let EXP=null;
function songSecs(){return songOrder().length*8*4*60/S.bpm}
function exportAsk(){const L=songSecs(),m=Math.floor(L/60)+':'+String(Math.round(L%60)).padStart(2,'0');sheet(b=>{b.append(el('h2','','EXPORT SONG'),el('p','','Plays your whole song from the start ('+(FORMS.find(x=>x[0]===formOf())||['',''])[1]+', '+m+') and records it as WAV and MIDI. It records in real time, so keep the app open and the screen on until it is done.'),
  row(btn('START',()=>{closeSheet();exportGo()},'gold'),btn('CANCEL',closeSheet)))})}
function exportGo(){ensureAudio();if(rec)stopRec();if(S.playing)stop();S.mode='track';try{buildBlocks()}catch(e){}const F=songOrder();S.auto=true;S.songPos=0;S.blk=F[0];S.visit=0;S.plan=blockPlan(F[0],0);S.pbar=0;S.qBlk=null;S.live={};refresh();
  const L=songSecs()+2.5;setTimeout(()=>{toggleRec();EXP={t0:ctx.currentTime,L};const tick=()=>{if(!EXP)return;if(!rec){EXP=null;return}const done=ctx.currentTime-EXP.t0;if(done>=EXP.L){EXP=null;stopRec();stop();return}
   const left=Math.max(0,EXP.L-done);$('#bRec').textContent='■ '+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0');setTimeout(tick,500)};tick()},60);sgtSay('Exporting your song: it plays all the way through. Hands off, enjoy the show!')}

/* v1.0 MENU: big buttons only, one screen */
function menuSheet(){sheet(b=>{const prev=(()=>{try{return localStorage.getItem('dd_prev')}catch(e){return null}})();b.classList.add('menubox');
  b.append(el('h2','','MENU'),btn('＋ NEW GROOVE',()=>newGrooveAsk(),'gold'),btn('⬇ EXPORT',()=>exportAllAsk(),'gold'),btn('LIBRARY',()=>libSheet('grooves')),
   ...(prev?[btn('↶ BRING BACK THE LAST GROOVE',()=>{closeSheet();bringBack()})]:[]),btn('HOW IT WORKS',()=>tourSheet(0)),btn('SETTINGS',()=>setSheet()),...(isDev()?[btn('RATE ALL',()=>rateSheet())]:[]),btn('CLOSE',closeSheet))})}
