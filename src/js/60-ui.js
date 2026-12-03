/* ---------- UI ---------- */
let tmo;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tmo);tmo=setTimeout(()=>t.classList.remove('show'),2400)}
let saveT;function saveSoon(){clearTimeout(saveT);saveT=setTimeout(()=>{try{const o={lpf:S.lpf,bassTone:S.bassTone,hookTone:S.hookTone,kit:S.kit,bassStyle:S.bassStyle,hookKind:S.hookKind,grit:S.grit,swing:S.swing,vamp:S.vamp,v115:1,v116:1,v131:1,vint:S.vint,smp:{on:S.smp.on},feel:S.feel,lanes:S.lanes,kn:S.kn,scale:S.scale,hookEvery:S.hookEvery,pgrit:S.pgrit,pspace:S.pspace,percSnd:S.percSnd,walk:{step:S.walk.step,cur:Object.fromEntries(Object.entries(S.walk.cur).map(([k,c])=>[k,{...c,_pv:undefined}])),cards:{}},bassFollow:S.bassFollow,loopName:S.loopName,gtrSnd:S.gtrSnd,strSnd:S.strSnd,blk:S.blk,form:S.form,voxPlan:S.voxPlan,blkSet:S.blkSet,auto:S.auto,keysSound:S.keysSound,hsOct:S.hsOct,light:S.light,bpm:S.bpm,era:S.era,key:S.key,seed:S.seed,slots:S.slots,players:S.players,bassMode:S.bassMode,wah:S.wah,pump:S.pump,fx:S.fx,cur:S.cur,};['digG','smpKey','penta','dense','leadDbl','split','pack','loose'].forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});o.key=(S.key-(S.keyLift||0)+12)%12;localStorage.setItem('discodasco1',JSON.stringify(o))}catch(e){}},500)}
function load(){try{const o=JSON.parse(localStorage.getItem('discodasco1'));if(!o||!o.players||!o.players.lead||o.seed.length!==32)return false;
  ['pack','digG','smpKey','penta','dense','leadDbl','split','vint','smp','feel','lanes','kn','scale','hookEvery','pgrit','pspace','walk','bassFollow','loopName','percSnd','gtrSnd','strSnd','swing','vamp','blk','auto','bpm','era','key','seed','slots','players','bassMode','wah','pump','fx','loose','keysSound','hsOct','light','kit','bassStyle','hookKind','grit','bassTone','hookTone','lpf'].forEach(k=>{if(o[k]!=null)S[k]=o[k]});PL.forEach(p=>{if(!S.players[p]){S.players[p]={pat:[],dens:DEFDENS[p],rs:rint(),lock:false,mute:false,kept:false};S.players[p].pat=GEN[p](S.seed,S.players[p].dens,rng(S.players[p].rs))}});S.savedV=o.versions;if(!o.v115){S.lpf={}}if(!o.v131&&S.lpf){delete S.lpf.drums;delete S.lpf.perc}if(!o.v116){S.pgrit={};if(S.grit>=.35)S.grit=.3}return true}catch(e){return false}}
let tilesDirty=true;function dirty(){tilesDirty=true}
const cvs={};
function buildUI(){$('#ver').textContent=VERSION;
  const strip=$('#strip');buildGrid();
  const sp=e=>{const c=document.elementFromPoint(e.clientX,e.clientY);if(c&&c.parentNode===strip)stripDown(+c.dataset.i);else if(c&&c.parentNode&&c.parentNode.parentNode===strip)stripDown(+c.parentNode.dataset.i)};
  strip.addEventListener('pointerdown',e=>{strip.setPointerCapture(e.pointerId);sp(e)});strip.addEventListener('pointermove',e=>{if(liveNote)sp(e)});
  ['pointerup','pointercancel'].forEach(n=>strip.addEventListener(n,()=>stripUp()));
  const mv=$('#moves');LIVE.forEach(([id,label,bars])=>{const b=el('button','',label);b.dataset.m=id;b.append(el('small'));b.addEventListener('click',()=>{ensureAudio();liveMove(id,bars);
    if(id==='dub'){b.classList.add('on');setTimeout(()=>b.classList.remove('on'),220)}refreshBlocks()});mv.append(b)});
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
function refresh(){if(S.mode==='hook')S.mode='walk';const walk=S.mode==='walk',track=S.mode==='track';$('#walk').hidden=!walk;$('#track').hidden=!track;$('#bRec').hidden=!track;$('#bMix').hidden=!track;$('#deck').hidden=walk||track;/* v0.231: song mode shapes the arrangement, no live pads */$('#bar2').hidden=false;
  document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));if(walk)refreshWalk();
  $('#bPlay').textContent=S.playing?'STOP':'PLAY';$('#bPlay').className=S.playing?'on':'gold';
  $('#bSet').textContent=S.bpm+' '+keyLabel();

  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===S.tab));
  $('#fxopts').style.visibility=S.tab==='fx'?'visible':'hidden';$('#bLatch').classList.toggle('on',S.latch);
  document.querySelectorAll('#tgt button').forEach(b=>b.classList.toggle('on',b.dataset.g===curScene().target));
  refreshBlocks();
  if(S.tab==='vox')document.querySelectorAll('.vx').forEach(b=>{const v=S.vox[+b.dataset.i];b.classList.toggle('full',!!v.buf);b.textContent='';b.append(document.createTextNode('HOOK '+(+b.dataset.i+1)),el('small','',v.buf?(v.loop?'loops '+v.loop+' bar':'tap to fire'):'record or load'))});
  drawFx()}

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
  if(S.recMv)recTick();
  S.kickFlash*=.9;if(frame%2===0)drawBg(now);if(S.mode==='walk'){if(frame%2)drawSgt();if((S.wTweak||['feel','sample'].includes(WALK[S.walk.step]))&&frame%3===0)drawRoll()}drawReveal(now);requestAnimationFrame(loop)}


/* ---------- the blocks (Track step) ----------
   One button per block, with the parts that play shown as coloured ticks. The playing block fills up bar by bar. */
/* the blocks show in song order (GUITAR IN sits between RIDE and GROOVE A), three by three */
const BLK_ORDER=[0,1,8,2,3,4,5,6,7];
function buildBlocks(){const g=$('#blocks');g.textContent='';BLOCKS.forEach((B,k)=>{const b=el('button','blk');b.dataset.k=k;b.style.order=BLK_ORDER.indexOf(k);
   const parts=el('span','bp');['drums','perc','bass','chank','keys'].forEach(p=>{const i=el('i');i.style.background=B.parts.includes(p)?COL[p]:'transparent';parts.append(i)});
   const ex=B.moves.some(m=>m[1]==='hook')?'+ HOOK':B.moves.some(m=>m[1]==='kickDrop'||m[1]==='roll')?'NO KICK':B.groove==='B'?'GROOVE B':'';
   b.append(el('small','',String(BLK_ORDER.indexOf(k)+1)),el('b','',B.name),parts,el('em','',ex),el('span','fill'));
   if(SMP){const lp=el('i','blkloop'+(smpInBlk(k)?' on':''),'LOOP');lp.title='Does the sample loop play in this block? Tap to switch';lp.addEventListener('click',e=>{e.stopPropagation();S.smpBlk=S.smpBlk||{};S.smpBlk[B.id]=!smpInBlk(k);if(S.plan&&S.blk===k)S.plan.forEach(x=>x.smp=smpInBlk(k));buildBlocks();refresh();saveSoon()});b.append(lp)}if(blkChanged(B.id))b.classList.add('bsset');if((S.selBlk??S.blk)===k)b.classList.add('bssel');b.addEventListener('click',()=>{ensureAudio();S.selBlk=k;if(!S.playing)pickBlock(k);buildBlocks();blkPanel();saveSoon()});g.append(b)});try{blkPanel()}catch(e){}}
function refreshBlocks(){const k=S.playing?(S.ui.blk??S.blk):S.blk,pb=S.playing?clamp(S.ui.pbar,0,7):0,B=BLOCKS[k];
  {const fb=$('#bForm');if(fb)fb.textContent=(FORMS.find(x=>x[0]===formOf())||['','LENGTH'])[1]+' '+formMins(formOf())}
  $('#blkName').textContent=B.name;$('#blkInfo').dataset.pack=(S.auto?'SONG '+(S.songPos+1)+'/'+songOrder().length+' · ':'')+(curPack()?curPack().n:'NO PACK YET');$('#blkInfo').textContent=(S.playing?'bar '+(pb+1)+' / 8':'stopped')+(S.qBlk!=null?' · next: '+BLOCKS[S.qBlk].name:S.auto?' · song '+(S.songPos+1)+' / '+SONG.length:' · looping');
  $('#bAuto').classList.toggle('on',S.auto);
  document.querySelectorAll('.blk').forEach(b=>{const i=+b.dataset.k;b.classList.toggle('now',i===k);b.classList.toggle('q',i===S.qBlk);b.querySelector('.fill').style.width=i===k&&S.playing?((pb+1)/8*100)+'%':'0'});
  document.querySelectorAll('#moves button').forEach(b=>{const v=S.live[b.dataset.m];b.classList.toggle('on',!!v);b.lastChild.textContent=v?(typeof v==='object'?(v.n-v.i):v)+' bars':''})}

/* go to PLAY: the blocks, starting from the current one */
function enterTrack(){S.mode='track';try{buildBlocks()}catch(e){}if(!S.plan){S.plan=blockPlan(S.blk);S.pbar=0;S.curBar=applyLive({...S.plan[0]})}refresh();sizeLater();saveSoon()}
/* the simple MIXER: mute, solo and level for every part */
function mixSheet(){ensureAudio();sheet(b=>{b.append(el('h2','','MIXER'));const rows=el('div','mixrows');
  const draw=()=>{rows.textContent='';PL.forEach(p=>{const P=S.players[p],r=el('div','mixrow');r.style.setProperty('--c',COL[p]);
    const m=btn(P.mute?'OFF':'ON',()=>{P.mute=!P.mute;S.soloP=null;dirty();saveSoon();draw()});m.className=P.mute?'mute':'on';
    const s=btn('SOLO',()=>{if(S.soloP===p){PL.forEach(q=>S.players[q].mute=!!(S.soloSave||{})[q]);S.soloP=null}else{if(!S.soloP)S.soloSave=Object.fromEntries(PL.map(q=>[q,S.players[q].mute]));PL.forEach(q=>S.players[q].mute=q!==p);S.soloP=p}dirty();draw()});if(S.soloP===p)s.className='on';
    const lv=el('input');lv.type='range';lv.min=-12;lv.max=6;lv.step=.5;lv.value=kn(p,'db',0);const v=el('span','val',(kn(p,'db',0)>0?'+':'')+kn(p,'db',0)+' dB');
    lv.addEventListener('input',()=>{setKn(p,'db',+lv.value);v.textContent=(+lv.value>0?'+':'')+lv.value+' dB';applySounds();saveSoon()});
    r.append(el('b','',LABEL[p]),m,s,lv,v);rows.append(r)})};draw();b.append(rows,row(btn('DONE',closeSheet,'gold')))})}
