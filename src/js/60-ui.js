/* ---------- UI ---------- */
let tmo;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tmo);tmo=setTimeout(()=>t.classList.remove('show'),2400)}
let saveT;function saveSoon(){clearTimeout(saveT);saveT=setTimeout(()=>{try{const o={lpf:S.lpf,bassTone:S.bassTone,hookTone:S.hookTone,kit:S.kit,bassStyle:S.bassStyle,hookKind:S.hookKind,grit:S.grit,swing:S.swing,vamp:S.vamp,v115:1,v116:1,v131:1,vint:S.vint,smp:{on:S.smp.on},feel:S.feel,lanes:S.lanes,kn:S.kn,scale:S.scale,hookEvery:S.hookEvery,pgrit:S.pgrit,pspace:S.pspace,percSnd:S.percSnd,walk:{step:S.walk.step,cur:Object.fromEntries(Object.entries(S.walk.cur).map(([k,c])=>[k,{...c,_pv:undefined}])),cards:{}},bassFollow:S.bassFollow,loopName:S.loopName,gtrSnd:S.gtrSnd,strSnd:S.strSnd,blk:S.blk,auto:S.auto,keysSound:S.keysSound,hsOct:S.hsOct,light:S.light,bpm:S.bpm,era:S.era,key:S.key,seed:S.seed,slots:S.slots,players:S.players,bassMode:S.bassMode,wah:S.wah,pump:S.pump,fx:S.fx,cur:S.cur,};['digG','smpKey','penta','dense','leadDbl','split','pack','loose'].forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});o.key=(S.key-(S.keyLift||0)+12)%12;localStorage.setItem('discodasco1',JSON.stringify(o))}catch(e){}},500)}
function load(){try{const o=JSON.parse(localStorage.getItem('discodasco1'));if(!o||!o.players||!o.players.lead||o.seed.length!==32)return false;
  ['pack','digG','smpKey','penta','dense','leadDbl','split','vint','smp','feel','lanes','kn','scale','hookEvery','pgrit','pspace','walk','bassFollow','loopName','percSnd','gtrSnd','strSnd','swing','vamp','blk','auto','bpm','era','key','seed','slots','players','bassMode','wah','pump','fx','loose','keysSound','hsOct','light','kit','bassStyle','hookKind','grit','bassTone','hookTone','lpf'].forEach(k=>{if(o[k]!=null)S[k]=o[k]});PL.forEach(p=>{if(!S.players[p]){S.players[p]={pat:[],dens:DEFDENS[p],rs:rint(),lock:false,mute:false,kept:false};S.players[p].pat=GEN[p](S.seed,S.players[p].dens,rng(S.players[p].rs))}});S.savedV=o.versions;if(!o.v115){S.lpf={}}if(!o.v131&&S.lpf){delete S.lpf.drums;delete S.lpf.perc}if(!o.v116){S.pgrit={};if(S.grit>=.35)S.grit=.3}return true}catch(e){return false}}
let tilesDirty=true;function dirty(){tilesDirty=true}
const cvs={};
function buildUI(){$('#ver').textContent=VERSION;
  const rows=$('#rows');PL.forEach(p=>{const r=el('div','row');r.dataset.p=p;r.style.setProperty('--c',COL[p]);const b=el('button','pname',LABEL[p]);
   b.addEventListener('click',()=>{if(S.sel!==p){S.sel=p;if(S.solo)S.solo=p}else{S.players[p].mute=!S.players[p].mute}refresh();saveSoon()});
   const c=el('canvas');c.addEventListener('click',()=>{S.sel=p;if(S.solo)S.solo=p;refresh()});cvs[p]=c;r.append(b,c,el('span','lk'));rows.append(r)});
  cvs.seed=$('#cvSeed');
  const strip=$('#strip');buildGrid();
  const sp=e=>{const c=document.elementFromPoint(e.clientX,e.clientY);if(c&&c.parentNode===strip)stripDown(+c.dataset.i);else if(c&&c.parentNode&&c.parentNode.parentNode===strip)stripDown(+c.parentNode.dataset.i)};
  strip.addEventListener('pointerdown',e=>{strip.setPointerCapture(e.pointerId);sp(e)});strip.addEventListener('pointermove',e=>{if(liveNote)sp(e)});
  ['pointerup','pointercancel'].forEach(n=>strip.addEventListener(n,()=>stripUp()));
  const sl=$('#slots'),cd=$('#chords');for(let i=0;i<4;i++){const b=el('button');b.addEventListener('click',()=>{S.editSlot=S.editSlot===i?null:i;refresh()});sl.append(b)}
  for(let i=0;i<CH.length;i++){const b=el('button');b.addEventListener('click',()=>tapChord(i));cd.append(b)}
  const mv=$('#moves');LIVE.forEach(([id,label,bars])=>{const b=el('button','',label);b.dataset.m=id;b.append(el('small'));b.addEventListener('click',()=>{ensureAudio();liveMove(id,bars);
    if(id==='dub'){b.classList.add('on');setTimeout(()=>b.classList.remove('on'),220)}refreshBlocks()});mv.append(b)});
  const vb=el('button','vamp','VAMP');vb.addEventListener('click',()=>{const V=VAMPS[S.era];S.vamp=(S.vamp+1)%V.length;S.slots=V[S.vamp].slice();toast('Vamp: '+[...new Set(S.slots)].map(chordName).join(' – '));refresh();saveSoon()});sl.append(vb);
  buildBlocks();buildWalk();
  buildPads()}
const FXN=['fl','ph','fi','ec','rv'];const FXL={fl:'FLANGER',ph:'PHASER',fi:'FILTER',ec:'ECHO',rv:'REVERB'};const FXC={fl:'#2fa89a',ph:'#a297e0',fi:'#e8c547',ec:'#e4572e',rv:'#a7c957'};
function buildPads(){const pads=$('#pads');pads.textContent='';
  if(S.tab==='fx'){FXN.forEach(n=>{const p=el('div','fx');p.dataset.n=n;p.style.setProperty('--c',FXC[n]);p.append(el('div','lvl'),el('span','',FXL[n]));
    const val=e=>{const r=p.getBoundingClientRect();const y=clamp(1-(e.clientY-r.top)/r.height,0,1);if(n==='fi'){const v=(y-.5)*2;return Math.abs(v)<.1?0:v}return y};
    p.addEventListener('pointerdown',e=>{ensureAudio();p.setPointerCapture(e.pointerId);held[n]=true;p.classList.add('hold');setFx(n,val(e));drawFx()});
    p.addEventListener('pointermove',e=>{if(held[n]){setFx(n,val(e));drawFx()}});
    const up=e=>{if(!held[n])return;held[n]=false;p.classList.remove('hold');const sc=curScene();if(S.latch){sc[n]=val(e);saveSoon()}setFx(n,sc[n]||0,.06);drawFx()};
    p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up);pads.append(p)})}
  else{S.vox.forEach((v,i)=>{const b=el('button','vx');b.dataset.i=i;let lp,long;
    b.addEventListener('pointerdown',()=>{long=false;lp=setTimeout(()=>{long=true;voxSheet(i)},520);if(v.buf){ensureAudio();const t=S.playing?S.nextT+((4-S.vstep%4)%4)*sd():ctx.currentTime+.01;playVox(i,t)}});
    const end=()=>{clearTimeout(lp)};b.addEventListener('pointerup',()=>{end();if(!v.buf&&!long)voxSheet(i)});b.addEventListener('pointercancel',end);b.addEventListener('pointerleave',end);
    b.addEventListener('contextmenu',e=>e.preventDefault());pads.append(b)})}
  refresh()}
function drawFx(){if(S.tab!=='fx')return;const sc=curScene();document.querySelectorAll('.fx').forEach(p=>{const n=p.dataset.n;const v=held[n]?(S.fxNow&&S.fxNow[n])||0:sc[n]||0;const l=p.firstChild;
  if(n==='fi'){l.style.height=Math.abs(v)*50+'%';l.style.bottom=v>=0?'50%':(50-Math.abs(v)*50)+'%'}else l.style.height=v*100+'%'})}
/* three modes (v0.165): BUILD (the walkthrough), PLAY (the track), SAVE (the library sheet). The old hook screen is gone. */
function refresh(){if(S.mode==='hook')S.mode='walk';const walk=S.mode==='walk',track=S.mode==='track';$('#hook').hidden=true;$('#walk').hidden=!walk;$('#track').hidden=!track;$('#bRec').hidden=!track;$('#bMix').hidden=!track;$('#deck').hidden=walk;$('#bar2').hidden=false;
  document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));if(walk)refreshWalk();
  $('#bPlay').textContent=S.playing?'STOP':'PLAY';$('#bPlay').className=S.playing?'on':'gold';
  $('#bSet').textContent=S.bpm+' '+keyLabel();
  document.querySelectorAll('#era button').forEach(b=>b.classList.toggle('on',b.dataset.e===S.era));
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===S.tab));
  $('#fxopts').style.visibility=S.tab==='fx'?'visible':'hidden';$('#bLatch').classList.toggle('on',S.latch);
  document.querySelectorAll('#tgt button').forEach(b=>b.classList.toggle('on',b.dataset.g===curScene().target));
  if(hook){document.querySelectorAll('#rows .row').forEach(r=>{const p=r.dataset.p,P=S.players[p];r.classList.toggle('sel',p===S.sel);r.classList.toggle('locked',P.lock);r.firstChild.classList.toggle('mute',P.mute)});
   const P=S.players[S.sel];$('#focus').style.setProperty('--c',COL[S.sel]);$('#bLock').classList.toggle('on',P.lock);$('#bLock').textContent=P.kept?'KEPT':P.lock?'LOCKED':'LOCK';$('#dens').value=Math.round(P.dens*100);
   $('#bSolo').classList.toggle('on',S.solo===S.sel);$('#pgR').value=Math.round(gritOf(S.sel)*100);$('#psR').value=Math.round(spaceOf(S.sel)*100);{const hz=lpfHz(S.sel);$('#lpfR').value=lpfToV(hz);$('#lpfV').textContent=hz>=1000?(hz/1000).toFixed(1)+'k':hz+''}const tb=$('#bTone');tb.hidden=false;tb.textContent=sndName(S.sel);const opt=$('#bOpt');opt.hidden=['perc','drums','keys'].includes(S.sel);const auto=(v,d)=>String(v||d).toUpperCase();opt.textContent=S.sel==='drums'?auto(S.kit,ERA[S.era].kit):S.sel==='bass'?auto(S.bassStyle,ERA[S.era].bass):S.sel==='chank'?'WAH':S.sel==='keys'?auto(S.keysSound,ERA[S.era].keys):S.sel==='lead'?auto(S.hookKind,ERA[S.era].lead):(S.hsOct?'OCTAVES':'SINGLE');opt.classList.toggle('on',(S.sel==='chank'&&S.wah)||(S.sel==='hstr'&&S.hsOct)||(S.sel==='drums'&&!!S.kit)||(S.sel==='bass'&&!!S.bassStyle)||(S.sel==='keys'&&!!S.keysSound)||(S.sel==='lead'&&!!S.hookKind));$('#hint').textContent=PART_JOB[S.sel]||'';
   const pl=S.sel==='bass'||S.sel==='lead';$('#playrow').hidden=!pl;$('#hint').hidden=pl;$('#strip').style.setProperty('--c',COL[S.sel]);buildGrid();
   const bar=S.playing?S.ui.bar%4:-1;[...$('#slots').children].slice(0,4).forEach((b,i)=>{b.textContent=(i+1)+'  '+chordName(S.slots[i]);b.classList.toggle('now',i===bar);b.classList.toggle('pick',S.editSlot===i)});
   const cur=S.slots[bar<0?0:bar];[...$('#chords').children].forEach((b,i)=>{b.textContent=chordName(i);b.classList.toggle('cur',i===cur);b.classList.toggle('q',S.qChord===i)})}
  else refreshBlocks();
  if(S.tab==='vox')document.querySelectorAll('.vx').forEach(b=>{const v=S.vox[+b.dataset.i];b.classList.toggle('full',!!v.buf);b.textContent='';b.append(document.createTextNode('HOOK '+(+b.dataset.i+1)),el('small','',v.buf?(v.loop?'loops '+v.loop+' bar':'tap to fire'):'record or load'))});
  drawFx()}
function audition(p){ensureAudio();if(S.playing&&!S.audT)return;const prev=S.audPrev!=null?S.audPrev:S.solo;S.audPrev=prev;S.solo=p;if(!S.playing)start();clearTimeout(S.audT);
  S.audT=setTimeout(()=>{S.audT=null;stop();S.solo=S.audPrev;S.audPrev=null;refresh()},sd()*32*1000+150)}
function tapChord(i){ensureAudio();if(S.editSlot!=null){S.slots[S.editSlot]=i;S.editSlot=null}else if(S.playing){S.qChord=S.qChord===i?null:i}else{S.slots[S.stopSlot]=i;S.stopSlot=(S.stopSlot+1)%4}
  if(!S.playing)keysNote(ctx.currentTime+.01,chordNotes(i,55),.3,{stab:1});refresh();saveSoon()}
function punch(p,down){ensureAudio();const now=ctx.currentTime,bar=sd()*16;
  if(p==='cut'){M.cut.gain.setTargetAtTime(down?0:1,now,.01);return}if(!down)return;
  if(p==='pew')pew(now+.005);
  else if(p==='fill'){if(S.playing)S.fillEnd=S.abs+4;else['tomH','tomH','tomM','tomL'].forEach((k,i)=>tomHit(now+.01+i*sd(),k,.9))}
  else if(p==='stab'){const nb=Math.floor(S.vstep/16)%4;stringStab(now+.01,S.slots[S.playing?nb:0])}
  else if(p==='riser'){let t1=nextBarTime();if(t1-now<bar*.75)t1+=bar;riser(now+.01,t1)}
  else if(p==='swoop'){let t1=nextBarTime();if(t1-now<bar/8)t1+=bar;const t0=Math.max(now+.01,t1-bar/2);const nb=Math.floor((S.vstep+15)/16)%4;const ci=S.qChord!=null?S.qChord:S.slots[S.playing?nb:0];swoopAt(t0,t1,chordNotes(ci,62).slice(0,3))}}

/* tiles */
function bands(p,e){if(!e)return[];if(p==='seed')return e?[[.08,.92,1]]:[];
  if(p==='drums'){const o=[];if(e.oh)o.push([.06,.22,1]);if(e.ch)o.push([.06,.22,e.ch*.6]);if(e.rim)o.push([.26,.4,.5]);if(e.sn||e.gh)o.push([.44,.62,e.gh?.4:1]);if(e.k)o.push([.7,.94,e.k]);return o}
  if(p==='perc'){const o=[];if(e.sh)o.push([.04,.12,.45*e.sh]);if(e.tb)o.push([.16,.28,.6]);if(e.hi)o.push([.36,.5,.85]);if(e.lo)o.push([.52,.66,.85]);if(e.cb)o.push([.72,.94,1]);return o}
  if(p==='bass'){if(e.ln||e.lnTo!=null)return[[.55,.75,.5]];const off=e.tone!=null?bassOff(e.tone,S.slots[0]):e.off;const y=1-clamp((off+2)/16,0,1);return[[clamp(y-.12,.06,.8),clamp(y+.12,.2,.94),e.ghost?.35:1]]}
  if(p==='chank'){const k=e.k||(e.acc?'R':'m');return k==='R'?[[.15,.85,1]]:k==='m'?[[.35,.65,.6]]:[[.45,.55,.4]]}
  if(p==='keys')return[[.2,.8,e.stab?1:.6]];
  if(p==='lead'){let y;if(e.c!=null)y=.85-e.c*.11;else if(e.arp!=null)y=.8-e.arp*.18;else y=1-clamp((leadPitch(e)-leadBase()+4)/28,0,1);return[[clamp(y-.12,.04,.8),clamp(y+.12,.2,.96),e.acc===0?.6:1]]}
  if(p==='hstr'){if(e.t==='stab'||e.t==='hit')return[[.1,.9,e.t==='hit'?.75:1]];if(e.t==='swell')return[[.4,.6,.6]];if(e.i==null)return[[.3,.7,e.t==='trem'?.35:.6]];const y=1-clamp((e.i-7)/6,0,1);return[[clamp(y-.12,.04,.8),clamp(y+.12,.2,.96),1]]}return[]}
function drawTiles(p){const cv=cvs[p];const w=cv.width,h=cv.height;if(!w)return;const c=cv.getContext('2d');c.clearRect(0,0,w,h);const pat=p==='seed'?S.seed:S.players[p].pat;const cur=S.playing?S.ui.s%32:-1;
  const pad=w*.012,tw=(w-pad*2)/32,gap=Math.max(1,tw*.14);
  for(let s=0;s<32;s++){const x=pad+s*tw+gap/2+(s>=16?pad*.5:-pad*.5),ww=tw-gap;c.globalAlpha=1;c.fillStyle=s%4===0?'rgba(243,230,208,.1)':'rgba(243,230,208,.045)';c.fillRect(x,h*.06,ww,h*.88);
   const bs=bands(p,pat[s]);for(const b of bs){c.globalAlpha=b[2]*(s===cur?1:.82);c.fillStyle=s===cur?'#f3e6d0':COL[p];c.fillRect(x,b[0]*h,ww,(b[1]-b[0])*h)}
   if(p==='hstr'&&pat[s]&&pat[s].len){c.globalAlpha=.3;c.fillStyle=COL[p];const y=pat[s].i!=null?1-clamp((pat[s].i-7)/6,0,1):.5;c.fillRect(x,h*clamp(y-.06,.04,.9),tw*pat[s].len,h*.12)}
   if(p==='keys'&&pat[s]&&!pat[s].stab){c.globalAlpha=.28;c.fillStyle=COL[p];c.fillRect(x,h*.4,tw*pat[s].len,h*.2)}
   if(s===cur){c.globalAlpha=.9;c.strokeStyle='#f3e6d0';c.lineWidth=Math.max(1,h*.04);c.strokeRect(x,h*.06,ww,h*.88)}}
  c.globalAlpha=1}
function sizeCanvases(){if(typeof sizeRoll==='function')sizeRoll();const dpr=Math.min(2,window.devicePixelRatio||1);Object.values(cvs).forEach(c=>{const r=c.getBoundingClientRect();if(r.width){c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr)}});
  const bg=$('#bg');bg.width=Math.round(innerWidth/2);bg.height=Math.round(innerHeight/2);bgDrawn=false;dirty()}
/* background: a still 70s sunburst, drawn once per resize; only the small mirror ball moves */
let bgDrawn=false,frame=0;
function drawBg(now){const cv=$('#bg');if(!bgDrawn){bgDrawn=true;const c=cv.getContext('2d'),w=cv.width,h=cv.height;c.fillStyle='#1f1519';c.fillRect(0,0,w,h);
   const cx=w/2,cy=-h*.08,R=Math.hypot(w,h)*1.2,cols=['#e4572e','#f3a712','#e8c547','#2fa89a','#a297e0','#e889a8'];
   for(let i=0;i<36;i++){const a0=Math.PI*(.08+.84*i/36),a1=a0+Math.PI*.84/72;c.fillStyle=cols[i%6];c.globalAlpha=.045;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a0,a1);c.closePath();c.fill()}
   c.globalAlpha=1;const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(31,21,25,0)');gr.addColorStop(1,'rgba(31,21,25,.85)');c.fillStyle=gr;c.fillRect(0,0,w,h)}
  const t=now/1000,b=$('#ball'),g=b.getContext('2d'),R=30;g.clearRect(0,0,68,68);g.save();g.beginPath();g.arc(34,36,R,0,6.28);g.clip();g.fillStyle='#4a3a40';g.fillRect(0,0,68,68);
  const rot=t*(S.playing?.5:.15);for(let la=-4;la<=4;la++){const y=36+la*7,rw=Math.sqrt(Math.max(0,R*R-(la*7)*(la*7)));for(let lo=0;lo<10;lo++){const ph=(lo/10*Math.PI+rot)%Math.PI;const x=34-Math.cos(ph)*rw;const wd=Math.max(1,Math.sin(ph)*rw*.3);
    const sh=Math.sin(ph*3+la*1.7+Math.floor(rot*1.5));g.fillStyle=sh>.85?'#f3e6d0':['#e4572e','#f3a712','#e8c547','#2fa89a','#a297e0','#e889a8'][(la+lo+9)%6];g.globalAlpha=.55+.35*Math.max(0,sh);g.fillRect(x-wd/2,y-3,wd,6)}}
  g.restore();g.globalAlpha=1;g.fillStyle='#f3e6d088';g.fillRect(33,0,2,7)}
function loop(now){frame++;if(ctx&&S.playing){let ch=false;while(uiQ.length&&uiQ[0].t<=ctx.currentTime){const u=uiQ.shift();const nb=u.bar!==S.ui.bar;S.ui=u;if(u.k)S.kickFlash=1;ch=true;if(nb||u.v===0)refresh()}
   if(ch)dirty()}
  if(tilesDirty&&S.mode==='hook'){tilesDirty=false;drawTiles('seed');PL.forEach(drawTiles)}
  if(S.recMv)recTick();
  S.kickFlash*=.9;if(frame%2===0)drawBg(now);if(S.mode==='walk'){if(frame%2)drawSgt();if((S.wTweak||['feel','sample'].includes(WALK[S.walk.step]))&&frame%3===0)drawRoll()}drawReveal(now);requestAnimationFrame(loop)}


/* ---------- the blocks (Track step) ----------
   One button per block, with the parts that play shown as coloured ticks. The playing block fills up bar by bar. */
/* the blocks show in song order (GUITAR IN sits between RIDE and GROOVE A), three by three */
const BLK_ORDER=[0,1,8,2,3,4,5,6,7];
function buildBlocks(){const g=$('#blocks');g.textContent='';BLOCKS.forEach((B,k)=>{const b=el('button','blk');b.dataset.k=k;b.style.order=BLK_ORDER.indexOf(k);
   const parts=el('span','bp');['drums','perc','bass','chank','keys'].forEach(p=>{const i=el('i');i.style.background=B.parts.includes(p)?COL[p]:'transparent';parts.append(i)});
   const ex=B.moves.some(m=>m[1]==='hook')?'+ HOOK':B.moves.some(m=>m[1]==='kickDrop'||m[1]==='roll')?'NO KICK':B.groove==='B'?'GROOVE B':'';
   b.append(el('small','',String(BLK_ORDER.indexOf(k)+1)),el('b','',B.name),parts,el('em','',ex),el('span','fill'));b.addEventListener('click',()=>{ensureAudio();pickBlock(k);refresh();saveSoon()});g.append(b)})}
function refreshBlocks(){const k=S.playing?(S.ui.blk??S.blk):S.blk,pb=S.playing?clamp(S.ui.pbar,0,7):0,B=BLOCKS[k];
  $('#blkName').textContent=B.name;$('#blkInfo').dataset.pack=curPack()?curPack().n:'NO PACK YET';$('#blkInfo').textContent=(S.playing?'bar '+(pb+1)+' / 8':'stopped')+(S.qBlk!=null?' · next: '+BLOCKS[S.qBlk].name:S.auto?' · song '+(S.songPos+1)+' / '+SONG.length:' · looping');
  $('#bAuto').classList.toggle('on',S.auto);
  document.querySelectorAll('.blk').forEach(b=>{const i=+b.dataset.k;b.classList.toggle('now',i===k);b.classList.toggle('q',i===S.qBlk);b.querySelector('.fill').style.width=i===k&&S.playing?((pb+1)/8*100)+'%':'0'});
  document.querySelectorAll('#moves button').forEach(b=>{const v=S.live[b.dataset.m];b.classList.toggle('on',!!v);b.lastChild.textContent=v?(typeof v==='object'?(v.n-v.i):v)+' bars':''})}

/* go to PLAY: the blocks, starting from the current one */
function enterTrack(){S.mode='track';if(!S.plan){S.plan=blockPlan(S.blk);S.pbar=0;S.curBar=applyLive({...S.plan[0]})}refresh();sizeLater();saveSoon()}
/* the simple MIXER: mute, solo and level for every part */
function mixSheet(){ensureAudio();sheet(b=>{b.append(el('h2','','MIXER'));const rows=el('div','mixrows');
  const draw=()=>{rows.textContent='';PL.forEach(p=>{const P=S.players[p],r=el('div','mixrow');r.style.setProperty('--c',COL[p]);
    const m=btn(P.mute?'OFF':'ON',()=>{P.mute=!P.mute;S.soloP=null;dirty();saveSoon();draw()});m.className=P.mute?'mute':'on';
    const s=btn('SOLO',()=>{if(S.soloP===p){PL.forEach(q=>S.players[q].mute=!!(S.soloSave||{})[q]);S.soloP=null}else{if(!S.soloP)S.soloSave=Object.fromEntries(PL.map(q=>[q,S.players[q].mute]));PL.forEach(q=>S.players[q].mute=q!==p);S.soloP=p}dirty();draw()});if(S.soloP===p)s.className='on';
    const lv=el('input');lv.type='range';lv.min=-12;lv.max=6;lv.step=.5;lv.value=kn(p,'db',0);const v=el('span','val',(kn(p,'db',0)>0?'+':'')+kn(p,'db',0)+' dB');
    lv.addEventListener('input',()=>{setKn(p,'db',+lv.value);v.textContent=(+lv.value>0?'+':'')+lv.value+' dB';applySounds();saveSoon()});
    r.append(el('b','',LABEL[p]),m,s,lv,v);rows.append(r)})};draw();b.append(rows,row(btn('DONE',closeSheet,'gold')))})}
