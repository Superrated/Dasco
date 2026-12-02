/* ---------- wiring ---------- */
function sizeLater(){requestAnimationFrame(()=>{sizeCanvases();refresh()})}
/* a tap on the seed pad: taps close together build one rhythm, a pause starts a new one */
function seedTap(){ensureAudio();if(!S.playing)start();const now=ctx.currentTime,a=absNow(),s=(((a==null?0:a)+S.voff)%32+32)%32;
  if(now-(S.lastTap||0)>sd()*24)S.seed.fill(false);S.lastTap=now;S.seed[s]=true;cowbell(now+.003,.8);regenAll();saveSoon()}
/* keep the screen on while the groove plays: the Wake Lock API where allowed, else a silent looping video (the NoSleep trick) */
let wakeLock=null,wakeVid=null;
async function keepAwake(on){try{if(on&&navigator.wakeLock&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null});return}if(!on&&wakeLock){wakeLock.release();wakeLock=null}}catch(e){}
  if(!wakeVid){wakeVid=document.createElement('video');wakeVid.muted=true;wakeVid.loop=true;wakeVid.playsInline=true;wakeVid.setAttribute('playsinline','');wakeVid.setAttribute('muted','');
   wakeVid.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0';wakeVid.src='data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMNbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAjd0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAGvbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAQABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABWm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAARpzdGJsAAAAtnN0c2QAAAAAAAAAAQAAAKZhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALGF2Y0MBQsAK/+EAFWdCwAraewEQAAADABAAAAMAIPEiagEABGjOPIAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAUgAAAFIAAAAAYc3R0cwAAAAAAAAABAAAAAQAAQAAAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAEAAAABAAAAFHN0c3oAAAAAAAACkAAAAAEAAAAUc3RjbwAAAAAAAAABAAADPQAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAAKYbWRhdAAAAnoGBf//dtxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0xIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDE6MHgxIG1lPWhleCBzdWJtZT0yIHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTAgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0wIDh4OGRjdD0wIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PTAgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBzdGl0Y2hhYmxlPTEgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj0xIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9MTAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAADmWIhAY///8PRQABQt+A';document.body.append(wakeVid)}
  if(on)wakeVid.play().catch(()=>{});else wakeVid.pause()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.playing)keepAwake(true)});
function wire(){
  $('#bPlay').addEventListener('click',()=>{if(S.audT){clearTimeout(S.audT);S.audT=null;S.solo=S.audPrev;S.audPrev=null}S.playing?stopAndReset():start()});
  $('#bSet').addEventListener('click',setSheet);
  $('#era').addEventListener('click',e=>{const k=e.target.dataset.e;if(!k)return;S.era=k;setTimeout(()=>{miCfg();if(ctx)kit()},0);['drums','bass','keys','lead'].forEach(p=>{if(!S.players[p].lock&&!S.players[p].kept)regen(p)});S.bpm=ERA[k].bpm;setTempoNodes();if(ctx)M.leadEcho.gain.value=ERA[k].le;if(!S.players.keys.lock)regen('keys');refreshB();dirty();refresh();saveSoon()});
  $('#modes').addEventListener('click',e=>{const m=e.target.dataset.m;if(!m)return;if(m==='walk'){S.mode='walk';goStep(S.walk.step||0);refresh();sizeLater()}else if(m==='track')enterTrack();else libSheet('songs')});
  $('#bMix').addEventListener('click',mixSheet);
  $('#bStep').addEventListener('click',()=>{if(S.mode==='walk')S.mode='hook';else if(S.mode==='hook'){S.mode='track';S.plan=blockPlan(S.blk);S.pbar=0;S.curBar=applyLive({...S.plan[0]});toast('Your hook as blocks. Tap a block to go there, AUTO plays them as a song')}
   else S.mode='hook';refresh();sizeLater();saveSoon()});
  $('#bWalk').addEventListener('click',()=>{S.mode='walk';goStep(S.walk.step||0);refresh();sizeLater()});
  $('#bAuto').addEventListener('click',()=>{S.auto=!S.auto;if(S.auto){S.songPos=Math.max(0,songOrder().indexOf(S.blk));S.qBlk=null}toast(S.auto?'AUTO: the blocks play as a song':'AUTO off: the block loops');refresh();saveSoon()});
  function applyIf(){if(ctx)applyScene(curScene(),.1)}
  $('#bRec').addEventListener('click',toggleRec);
  const seed=$('#cvSeed');let lastTap=0;
  seed.addEventListener('pointerdown',seedTap);
  $('#bSeedRoll').addEventListener('click',()=>{const r=rng(rint());const base=pick(r,[[0,3,6,10,12],[0,4,7,10,14],[0,3,8,11,14],[2,6,8,11,12],[0,6,10,12,15]]);S.seed.fill(false);
   base.forEach(s=>S.seed[s]=true);base.forEach(s=>{const x=r()<.75?s:(s+pick(r,[1,2,15]))%16;S.seed[16+x]=true});regenAll();saveSoon()});
  $('#bRoll').addEventListener('click',()=>{const P=S.players[S.sel];P.rs=rint();P.kept=false;P.lock=false;regen(S.sel);dirty();refresh();saveSoon()});
  $('#bNudge').addEventListener('click',()=>{nudge(S.sel);dirty();refresh();saveSoon()});
  $('#bLock').addEventListener('click',()=>{const P=S.players[S.sel];if(P.kept){P.kept=false;P.lock=false;regen(S.sel);dirty()}else P.lock=!P.lock;refresh();saveSoon()});
  $('#pgR').addEventListener('input',e=>{S.pgrit[S.sel]=e.target.value/100;if(ctx)setDrive(S.sel);saveSoon()});
  $('#psR').addEventListener('input',e=>{S.pspace[S.sel]=e.target.value/100;if(ctx)setSpace();saveSoon()});
  $('#lpfR').addEventListener('input',e=>{S.lpf[S.sel]=vToLpf(+e.target.value);if(ctx)setLPF(S.sel);const hz=lpfHz(S.sel);$('#lpfV').textContent=hz>=1000?(hz/1000).toFixed(1)+'k':hz+'';saveSoon()});
  $('#bTone').addEventListener('click',()=>{nextSnd(S.sel);
   audition(S.sel);refresh();saveSoon()});
  $('#bSolo').addEventListener('click',()=>{S.solo=S.solo===S.sel?null:S.sel;refresh()});
  $('#bOpt').addEventListener('click',()=>{const cyc=(cur,list)=>{const o=[null,...list];return o[(o.indexOf(cur)+1)%o.length]};const re=p=>{if(!S.players[p].lock){S.players[p].kept=false;regen(p)}dirty()};
   if(S.sel==='bass'){S.bassStyle=cyc(S.bassStyle,BASS_STYLES);re('bass')}else if(S.sel==='chank'){S.wah=!S.wah;if(ctx)setWah()}else if(S.sel==='lead'){S.hookKind=cyc(S.hookKind,HOOK_KINDS);re('lead')}else S.hsOct=!S.hsOct;
   refreshB();refresh();saveSoon()});
  $('#dens').addEventListener('input',e=>{const P=S.players[S.sel];P.dens=e.target.value/100;regen(S.sel);dirty();saveSoon()});
  let kt,kl;const bk=$('#bKeep');bk.addEventListener('pointerdown',()=>{kl=false;kt=setTimeout(()=>{kl=true;const P=S.players[S.sel];P.kept=false;P.lock=false;regen(S.sel);dirty();refresh();toast('Back to the band')},650)});
  bk.addEventListener('pointerup',()=>{clearTimeout(kt);if(!kl)keep()});bk.addEventListener('pointercancel',()=>clearTimeout(kt));
  document.querySelectorAll('#punch button').forEach(b=>{const p=b.dataset.p;b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);b.classList.add('on');punch(p,true)});
   const up=()=>{b.classList.remove('on');punch(p,false)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)});
  $('#tabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(!t)return;S.tab=t;buildPads()});
  $('#tgt').addEventListener('click',e=>{const g=e.target.dataset.g;if(!g)return;curScene().target=g;setTarget(g);refresh();saveSoon()});
  $('#bLatch').addEventListener('click',()=>{S.latch=!S.latch;refresh()});
  $('#bClr').addEventListener('click',()=>{const sc=curScene();FXN.forEach(n=>sc[n]=0);if(ctx)applyScene(sc,.05);drawFx();saveSoon()});
  ['touchend','click','pointerup'].forEach(n=>document.addEventListener(n,()=>{if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})},{passive:true}));
  window.addEventListener('resize',sizeCanvases);document.addEventListener('contextmenu',e=>e.preventDefault())}

if(!load()){initState();S.mode='walk';S.walk={step:0,cards:{},cur:{}}}
applyScale();refreshB();
if(S.hookKind&&!HOOK_KINDS.includes(S.hookKind))S.hookKind=null;
S.mode='walk';buildUI();wire();goStep(0);refresh();sizeCanvases();requestAnimationFrame(loop);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sizeCanvases);
dlP=(window.claude&&window.claude.use)?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);
/* installable app: register the offline cache when served from a real website (GitHub Pages). Inside a Claude artifact this quietly does nothing. */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

/* ---------- INSTALL as a phone app (like Gliss) ----------
   On the GitHub Pages version: Android/Chrome offers a real install, iPhone gets the Share > Add to Home Screen steps.
   Inside the Claude artifact the button opens the installable version instead. */
const APP_URL='https://superrated.github.io/Dasco/';
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installRow(){if(standalone())return el('p','','Installed as an app. It works offline and updates itself.');
  const onPages=/github\.io$/.test(location.hostname);
  const b=btn('⬇ INSTALL AS AN APP',async()=>{
    if(!onPages){window.open(APP_URL,'_blank');return}
    if(instEv){instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;return}
    sheet(x=>{x.append(el('h2','','INSTALL DISCO DASCO'),
      el('p','',isIOS()?'In Safari: tap Share (the square with the arrow), then Add to Home Screen.':'In Chrome: open the menu (three dots), then Install app or Add to Home screen.'),
      el('p','','It opens full screen from its own icon and works offline. On iPhone, switch the silent switch off or the sound may stay muted.'),row(btn('DONE',closeSheet,'gold')))})},'gold');
  return row(b)}
/* when the installed app has fetched a newer version, say so once */
try{if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>toast('A new version of Disco Dasco is ready. Reopen the app to use it.'))}catch(e){}
