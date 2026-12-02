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
  b.append(el('h2','','SETTINGS'),row(btn('RESET AUDIO',()=>{closeSheet();resetAudio()},'gold')),el('p','','Sound stuttering? RESET AUDIO restarts the sound engine. Your groove stays.'),row(lab('TEMPO'),btn('−',()=>{S.bpm=clamp(S.bpm-1,90,134);up()}),bv,btn('+',()=>{S.bpm=clamp(S.bpm+1,90,134);up()})),
   row(lab('KEY'),btn('−',()=>keyCh(-1)),kv,btn('+',()=>keyCh(1))),row(pl,pr),row(ll,lr,swv),row(gl,gr),row(vl,vi),el('p','','VINTAGE: slow analog pitch drift on every note and a soft vinyl crackle underneath. 0 = clean and digital.'),row(lab('DENSITY GUARD'),btn(S.dense===false?'OFF':'ON',function(){S.dense=S.dense===false;this.textContent=S.dense===false?'OFF':'ON';saveSoon()})),el('p','','In the track: never more than 4 things at once. A vocal mutes the hook for that bar; strings or a pad step back when it gets crowded.'),row(lab('ENGINE'),eng),el('p','','RICH uses the Mutable Instruments string and synth voices. Switch to LIGHT if the sound crackles on an older phone.'),
   el('h2','','HOW IT WORKS'),
   el('p','','1. HOOK. Tap a rhythm on the gold seed pad. The whole band grows its parts from it. Pick a part, then ROLL for a new take, NUDGE for a small change, LOCK to keep it. Tap a part name twice to mute it. The button next to SOLO switches the drum kit (808, 909, 707), bass style, chord sound and hook type.'),
   el('p','','Chords: tap a chord and it lands on the next bar and stays in that bar. Bass and lead: noodle on the strip, then KEEP grabs your last two bars.'),
   el('p','','2. TRACK. Your hook becomes eight 8-bar blocks, from a drums-only intro to the peak. Tap a block and it takes over at the next 4-bar line. AUTO plays them as a song of about 5 minutes. The moves act on the next bars: drop the kick, cut the bass, sweep the filter, throw a dub echo, bring in the hook, strings or vocals, or flip groove A and B. Tap a lit move again to cancel it.'),
   el('p','','VAMP (next to the chord slots) cycles the classic chord vamps for your era. SWING sets how late every second 16th lands: 50% is straight, 56% is disco, 58% is a deep house shuffle.'),
   el('p','','FX: hold a pad and drag. Let go and it snaps back. With LATCH on it stays, and each version remembers its own effects.'),
   el('p','','String models, synth oscillators, filter and ensemble adapted from Mutable Instruments Plaits and Rings by Emilie Gillet, MIT licence.'),
   el('p','','Disco Dasco '+VERSION+' by Superrated. PolyForm Noncommercial License 1.0.0: free to use, change and share for noncommercial purposes.'),
   installRow(),
   row(btn('RATE ALL',()=>rateSheet()),btn('MY SONGS',crateSheet),btn('START OVER',()=>{try{localStorage.removeItem('discodasco1')}catch(e){}S.plan=null;S.pbar=0;S.blk=0;S.auto=false;S.live={};S.swing=null;S.slots=[0,2,0,2];initState();S.mode='hook';closeSheet();sizeLater()}),btn('CLOSE',closeSheet,'gold')));up()})}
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
async function micStart(onTick,onLevel){if(S.playing)stop();S.vox.forEach(q=>{if(q.live)q.live.forEach(s=>{try{s.stop()}catch(e){}})});await new Promise(r=>setTimeout(r,120));
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const src=ctx.createMediaStreamSource(stream),sp=ctx.createScriptProcessor(4096,1,1),mute=G(0),parts=[],max=ctx.sampleRate*12;let n=0;
  sp.onaudioprocess=e=>{if(n>=max)return;const a=new Float32Array(e.inputBuffer.getChannelData(0));parts.push(a);n+=a.length;let pk=0;for(const x of a)pk=Math.max(pk,Math.abs(x));onLevel&&onLevel(pk);if(n>=max&&micRec)micRec.autoStop&&micRec.autoStop()};
  src.connect(sp).connect(mute).connect(ctx.destination);const t0=Date.now(),iv=setInterval(()=>onTick&&onTick((Date.now()-t0)/1000),200);
  micRec={stop(){clearInterval(iv);sp.disconnect();src.disconnect();stream.getTracks().forEach(t=>t.stop());micRec=null;if(!n)return null;const out=ctx.createBuffer(1,n,ctx.sampleRate),o=out.getChannelData(0);let at=0;for(const m of parts){o.set(m.subarray(0,Math.min(m.length,n-at)),at);at+=m.length}return out}};return micRec}
/* peak-normalize a vocal to -1 dBFS */
function normBuf(buf){const d=buf.getChannelData(0);let pk=0;for(const x of d)pk=Math.max(pk,Math.abs(x));if(pk<1e-4)return buf;const g=.89/pk,out=ctx.createBuffer(1,d.length,buf.sampleRate),o=out.getChannelData(0);for(let i=0;i<d.length;i++)o[i]=d[i]*g;return out}
function voxSheet(i){ensureAudio();const v=S.vox[i];sheet(b=>{const tv=el('span','val');const st=el('p','',v.buf?'Loaded, '+v.buf.duration.toFixed(1)+' s. Silence is trimmed for you.':'Empty. Tap ● REC MIC and sing or say your line (the music stops while you record). If the mic is blocked, CAMERA films a clip and keeps only the sound, or pick a voice memo. Up to 8 seconds is used.');
  /* RECORD opens the phone camera (Claude blocks the microphone in artifacts); only the sound of the clip is kept */
  const mkIn=(txt,cap,id)=>{const l=el('label','fbtn',txt);const inp=el('input');inp.type='file';inp.accept=cap?'video/*':'audio/*,video/*';inp.id=id;if(cap)inp.setAttribute('capture','user');l.htmlFor=id;
   inp.addEventListener('change',async()=>{const f=inp.files[0];inp.value='';if(!f)return;st.textContent='Reading the sound...';try{const dec=await clipAudio(f,ms=>{st.textContent='Reading the sound... '+ms+' s'});const t=trimBuf(dec);if(!t)throw 0;v.buf=t;st.textContent='Loaded, '+t.duration.toFixed(1)+' s. Silence is trimmed for you.';playVox(i,ctx.currentTime+.05);refresh()}catch(e){st.textContent='No sound could be read from that clip. Try again, or pick an mp3, m4a, wav or a video.'}});l.append(inp);return l};
  const up=()=>{tv.textContent=(v.tune>0?'+':'')+v.tune+' st';bs.classList.toggle('on',v.stut);be.classList.toggle('on',v.echo);brv.classList.toggle('on',!!v.rev);bsp.classList.toggle('on',!!v.space);bro.classList.toggle('on',!!v.robot);[...lp.children].forEach(x=>x.classList.toggle('on',+x.dataset.l===v.loop));[...wn.children].forEach((x,k)=>x.classList.toggle('on',v.worn===k))};
  const wn=el('div','seg');WORN.forEach((n,k)=>{const x=btn(n,()=>{v.worn=k;up();playVox(i,ctx.currentTime+.02)});x.style.minHeight='42px';wn.append(x)});
  const bs=btn('STUTTER',()=>{v.stut=!v.stut;up()}),be=btn('ECHO THROW',()=>{v.echo=!v.echo;up()}),brv=btn('REVERSE',()=>{v.rev=!v.rev;up();playVox(i,ctx.currentTime+.02)}),bsp=btn('SPACE',()=>{v.space=!v.space;up();playVox(i,ctx.currentTime+.02)}),bro=btn('ROBOT',()=>{v.robot=!v.robot;up();playVox(i,ctx.currentTime+.02)});
  const lp=el('div','seg');[[0,'ONE SHOT'],[1,'1 BAR'],[2,'2 BARS'],[4,'4 BARS']].forEach(([n,t])=>{const x=btn(t,()=>{v.loop=n;up()});x.dataset.l=n;x.style.minHeight='42px';lp.append(x)});
  const meter=el('div','vmeter'),mfill=el('i');meter.append(mfill);
  const rb=btn('● REC MIC',async()=>{if(micRec){const raw=micRec.stop();rb.textContent='● REC MIC';rb.classList.remove('rec');meter.hidden=true;if(!raw){st.textContent='Nothing was recorded.';return}
     const t=trimBuf(raw);if(!t){st.textContent='Too quiet, nothing was kept. Sing a bit closer to the phone.';return}v.buf=t;v.bufR=null;st.textContent='Recorded, '+t.duration.toFixed(1)+' s. Trimmed and normalized.';playVox(i,ctx.currentTime+.05);refresh();return}
    try{st.textContent='Starting the microphone...';await micStart(s=>{st.textContent='● Recording... '+s.toFixed(1)+' s (tap STOP)'},pk=>{mfill.style.width=Math.min(100,pk*140)+'%'});rb.textContent='■ STOP';rb.classList.add('rec');meter.hidden=false;
     micRec.autoStop=()=>rb.click()}catch(e){st.textContent='The microphone is blocked here (Claude artifacts may not allow it). Use CAMERA (only the sound is kept) or PICK A FILE, like a voice memo.';toast('Microphone not available')}},'gold');
  meter.hidden=true;
  b.append(el('h2','','VOCAL HOOK '+(i+1)),st,row(rb),meter,row(mkIn('CAMERA',true,'vxRec'),mkIn('PICK A FILE',false,'vxFile')),
   row(lab('TUNE'),btn('−',()=>{v.tune=clamp(v.tune-1,-12,12);up()}),tv,btn('+',()=>{v.tune=clamp(v.tune+1,-12,12);up()})),row(bs,be),row(brv,bsp,bro),row(lab('WORN'),wn),row(lab('REPEAT'),lp),
   row(btn('PLAY',()=>playVox(i,ctx.currentTime+.02)),btn('NORMALIZE',()=>{if(!v.buf)return;v.buf=normBuf(v.buf);v.bufR=null;st.textContent='Normalized to full level.';playVox(i,ctx.currentTime+.02)})),row(btn('CLEAR',()=>{v.buf=null;v.bufR=null;st.textContent='Empty.'}),btn('DONE',closeSheet,'gold')));up()})}
/* record the performance */
let rec=null,dlP=null;
function toggleRec(){ensureAudio();if(rec){rec.stop();return}
  if(!window.MediaRecorder){toast('Recording is not supported in this browser');return}
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime){toast('Recording is not supported in this browser');return}
  if(!M.recDest){M.recDest=ctx.createMediaStreamDestination();(M.out||M.comp).connect(M.recDest)}
  const chunks=[];try{rec=new MediaRecorder(M.recDest.stream,{mimeType:mime})}catch(e){toast('Recording could not start');rec=null;return}
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{rec=null;$('#bRec').classList.remove('on');$('#bRec').textContent='REC';const ext=mime.includes('mp4')?'mp4':'webm';const blob=new Blob(chunks,{type:mime});takeSheet(blob,ext)};
  rec.start(500);$('#bRec').classList.add('on');$('#bRec').textContent='STOP REC';if(!S.playing)start()}
function takeSheet(blob,ext){sheet(async b=>{const a=el('audio');a.controls=true;a.src=URL.createObjectURL(blob);const msg=el('p','','Listen back, then save it.');const sv=btn('SAVE TRACK',async()=>{const d=await dlP;if(!d){msg.textContent='Saving is not available in this view. Open Disco Dasco in a browser to save.';return}
   try{await d.save({filename:'disco-dasco-take.'+ext,data:blob});msg.textContent='Saved.'}catch(e){msg.textContent=e&&e.code==='declined'?'Not saved.':'Could not save here. Try opening Disco Dasco in a browser.'}},'gold');
  b.append(el('h2','','YOUR TAKE'),a,msg,row(sv,btn('CLOSE',()=>{a.pause();closeSheet()})))})}

