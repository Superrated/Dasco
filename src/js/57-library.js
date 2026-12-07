/* ---------- v0.217 LIBRARY: one place for everything you saved. Four tabs: GROOVES (a whole groove with its arrangement), LOOPS (samples),
   CARDS (hooks, bass lines and chord rhythms you wrote), VOCALS (vocal cuts). Every row: tap the name to use it, ✎ rename, ✕ delete (tap twice). Pages of 6, no scrolling. ---------- */
const LIB_TABS=[['grooves','GROOVES'],['loops','LOOPS'],['cards','CARDS'],['vocals','VOCALS']];
function libTabs(on,after){const s=el('div','seg libtabs');LIB_TABS.forEach(([k,l])=>{const x=btn(l,()=>libSheet(k,after));if(k===on)x.classList.add('on');s.append(x)});return s}
function libSheet(tab,after){tab=tab==='songs'?'grooves':tab||S.libTab||'grooves';S.libTab=tab;if(S.libPgTab!==tab){S.libPg=0;S.libPgTab=tab}S.libDel=null;S.libRen=null;libDraw(tab,after)}
function crateSheet(){libSheet('grooves')}
function loopSheet(after){libSheet('loops',after)}
async function libItems(tab){
  if(tab==='grooves')return crateList().map((x,i)=>({key:'g'+x.name,name:x.name,info:x.date?new Date(x.date).toLocaleDateString():'',
    use:()=>{crateLoad(i);closeSheet()},ren:n=>{const L=crateList(),y=L.find(q=>q.name===x.name);if(y)y.name=n;if(S.loopName===x.name)S.loopName=n;try{localStorage.setItem(CRATE_KEY,JSON.stringify(L))}catch(e){}},
    del:()=>{const L=crateList().filter(q=>q.name!==x.name);try{localStorage.setItem(CRATE_KEY,JSON.stringify(L))}catch(e){}},names:()=>crateList().map(q=>q.name),lock:!!x.lock,setLock:on=>{const L=crateList(),y=L.find(q=>q.name===x.name);if(y)y.lock=on;try{localStorage.setItem(CRATE_KEY,JSON.stringify(L))}catch(e){}}}));
  if(tab==='loops'){const all=(await loopAll()).filter(v=>v.kind!=='vox');return all.map(v=>({key:'l'+v.id,name:v.name,info:(v.bpm?Math.round(v.bpm)+' BPM':'')+(v.credit&&!v.credit.file?' · by '+v.credit.artist:''),
    use:()=>{loopLoad(v);closeSheet()},ren:n=>libPut(v.id,{...v,name:n}),del:()=>loopDel(v.id),names:()=>all.map(q=>q.name),lock:!!v.lock,setLock:on=>libPut(v.id,{...v,lock:on})}))}
  if(tab==='cards'){const out=[];[['lead','HOOK'],['bass','BASS'],['keys','CHORDS'],['drums','BEAT'],['perc','PERC'],['chank','GUITAR'],['hstr','STRINGS']].forEach(([p,w])=>{const L=mineOwn(p).filter(O=>!O.del);L.forEach(O=>out.push({key:'c'+p+O.n,name:O.n,info:w+' · '+(O.rows?Object.values(O.rows).reduce((a,x)=>a+x.length,0):O.ev.length)+' notes',
    use:()=>{if(p==='lead')mineUse(O);else mineApply(p,O);if(!S.playing)start();closeSheet();refreshWalk();saveSoon();sgtSay(O.n+' is playing on the '+w.toLowerCase()+' layer.')},
    ren:n=>mineRename(p,O,n),del:()=>mineDelete(p,O),names:()=>mineOwn(p).filter(q=>!q.del).map(q=>q.n),lock:!!O.lock,setLock:on=>{O.lock=on;if(p==='lead')mineStore();else mine2Store()}}))});return out}
  if(tab==='vocals'){const all=(await loopAll()).filter(v=>v.kind==='vox');return all.map(v=>({key:'v'+v.id,name:v.name,info:(v.L.length/v.sr).toFixed(1)+' s'+(v.credit&&!v.credit.file?' · by '+v.credit.artist:''),
    use:()=>{const k=voxPut(v);closeSheet();sgtSay(v.name+' is on vocal pad '+(k+1)+'.')},ren:n=>libPut(v.id,{...v,name:n}),del:()=>loopDel(v.id),names:()=>all.map(q=>q.name),lock:!!v.lock,setLock:on=>libPut(v.id,{...v,lock:on})}))}
  return []}
async function libDraw(tab,after){sheet(async b=>{b.classList.add('libbox');b.append(el('h2','','LIBRARY'),libTabs(tab,after));
  if(tab==='grooves'){const nm=el('input');nm.placeholder='Name this groove';nm.value=S.loopName||'';nm.className='sname';const ask=el('div','');
   const L=crateList(),sv=btn('SAVE',()=>nameCheck(nm.value.trim()||('Groove '+(L.length+1)),L.map(x=>x.name),ask,n=>{S.loopName=n;crateSave(n);toast('Saved "'+n+'"');libSheet('grooves',after)}),'gold');b.append(row(nm,sv),ask)}
  const wait=el('p','minehint','Loading...');b.append(wait);const items=await libItems(tab);wait.remove();
  const per=6,pages=Math.max(1,Math.ceil(items.length/per)),pg=Math.min(S.libPg||0,pages-1);
  if(!items.length)b.append(el('p','',{grooves:'No grooves yet. Name the one that is playing and tap SAVE: it keeps every part, sound, knob and the arrangement.',loops:'No loops yet. On SAMPLE IT, tap TOOLS → SAVE LOOP.',cards:'No cards of your own yet. Tap MINE → WRITE on the hook, bass or chords step.',vocals:'No vocals yet. On SAMPLE IT, CUT A VOCAL saves each cut here.'}[tab]));
  const list=el('div','liblist');items.slice(pg*per,pg*per+per).forEach(it=>{const r=el('div','librow');
   if(S.libRen===it.key){const inp=el('input');inp.className='sname';inp.value=it.name;inp.maxLength=40;const ok=btn('OK',async()=>{const n=inp.value.trim();if(!n||n===it.name){S.libRen=null;libDraw(tab,after);return}if(it.names().includes(n)){toast('That name is taken');return}await it.ren(n);S.libRen=null;libDraw(tab,after)},'gold');
    r.append(inp,ok);setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},50)}
   else{const u=el('button','libname');u.append(el('b','',it.name),el('small','',it.info||''));u.addEventListener('click',()=>{ensureAudio();it.use()});
    const rn=btn('✎',()=>{S.libRen=it.key;S.libDel=null;libDraw(tab,after)});rn.title='Rename';
    const lk=btn(it.lock?'🔒':'🔓',async()=>{await it.setLock(!it.lock);S.libDel=null;toast(it.lock?'Unlocked: it can be deleted again':'Locked: it cannot be deleted');libDraw(tab,after)},it.lock?'liblock on':'liblock');lk.title=it.lock?'Locked: tap to unlock':'Lock it so it cannot be deleted';
    const dl=btn(S.libDel===it.key?'SURE?':'✕',async()=>{if(it.lock){toast('Locked. Tap 🔒 first to unlock it.');return}if(S.libDel!==it.key){S.libDel=it.key;libDraw(tab,after);return}await it.del();S.libDel=null;toast('Deleted "'+it.name+'"');libDraw(tab,after)},S.libDel===it.key?'libsure':'');dl.title='Delete';if(it.lock)dl.classList.add('libdis');r.append(u,rn,lk,dl)}
   list.append(r)});b.append(list);
  b.append(row(btn('⬇ BACKUP ALL',()=>backupAll()),btn('⬆ RESTORE',()=>restoreAll(()=>libDraw(tab,after)))));
  b.append(row(btn('◀',()=>{S.libPg=Math.max(0,pg-1);libDraw(tab,after)}),el('span','minepg',(pg+1)+' / '+pages),btn('▶',()=>{S.libPg=Math.min(pages-1,pg+1);libDraw(tab,after)}),btn('CLOSE',()=>{closeSheet();after&&after()},'gold')))})}
/* change one saved loop or vocal in the browser's storage */
async function libPut(id,v){try{const db=await smpDB(),o={...v};delete o.id;await new Promise((res,rej)=>{const t=db.transaction('crate','readwrite');t.objectStore('crate').put(o,id);t.oncomplete=res;t.onerror=()=>rej(t.error)});try{refreshLoops()}catch(e){}}catch(e){toast('Could not save here')}}
/* vocals: every cut you send to a pad is also kept in the library */
async function voxSave(buf,name,credit){try{const db=await smpDB(),d=buf.getChannelData(0),v={kind:'vox',name:name.slice(0,40),L:d.slice(),R:d.slice(),sr:buf.sampleRate,credit:credit||null,at:Date.now()};
  await new Promise((res,rej)=>{const t=db.transaction('crate','readwrite');t.objectStore('crate').put(v,v.at);t.oncomplete=res;t.onerror=()=>rej(t.error)})}catch(e){}}
function voxPut(v){const b=ctx.createBuffer(1,v.L.length,v.sr);b.getChannelData(0).set(v.L);let k=S.vox.findIndex(q=>!q.buf);if(k<0){k=(S.voxNext||0)%S.vox.length;S.voxNext=k+1}
  S.vox[k].buf=b;S.vox[k].bufR=null;S.vox[k].name=v.name;S.vox[k].credit=v.credit||null;try{playVox(k,ctx.currentTime+.03)}catch(e){}try{refreshWalk()}catch(e){}return k}
/* cards: rename and delete. A deleted hook keeps its place (empty) so songs that point at hooks by number stay right */
function mineRename(p,O,n){const old=O.n;O.n=n;if(S.walk.cur[p]&&S.walk.cur[p].title===old)S.walk.cur[p].title=n;const sp=S.players[p]&&S.players[p].spec;if(sp&&sp.ownN===old)sp.ownN=n;if(sp&&sp.hookN===old)sp.hookN=n;
  if(p==='lead')mineStore();else mine2Store();try{refreshWalk()}catch(e){}saveSoon()}
function mineDelete(p,O){if(p==='lead'){O.del=1;O.ev=[];mineStore()}else{MINE2[p]=MINE2[p].filter(q=>q!==O);mine2Store()}try{refreshWalk()}catch(e){}}

/* v0.218: on a vocal pad, FROM LIBRARY picks one of your saved vocals (cuts and recordings). Tap to hear, tap again to load it on this pad */
async function voxLibPick(i,pg){pg=pg||0;const all=(await loopAll()).filter(v=>v.kind==='vox'),per=6,pages=Math.max(1,Math.ceil(all.length/per));pg=Math.min(pg,pages-1);
  sheet(b=>{b.classList.add('libbox');b.append(el('h2','','VOCAL '+(i+1)+' · FROM LIBRARY'));
   if(!all.length)b.append(el('p','','No saved vocals yet. Recordings on a pad and cuts from SAMPLE IT → CUT A VOCAL are kept in the library.'));
   const list=el('div','liblist');all.slice(pg*per,pg*per+per).forEach(v=>{const r=el('div','librow'),u=el('button','libname'+(S.voxSel===v.id?' sel':''));u.append(el('b','',v.name),el('small','',(v.L.length/v.sr).toFixed(1)+' s'+(S.voxSel===v.id?' · tap again to load':'')));
    u.addEventListener('click',()=>{ensureAudio();if(S.voxSel===v.id){S.voxSel=null;const b2=ctx.createBuffer(1,v.L.length,v.sr);b2.getChannelData(0).set(v.L);const q=S.vox[i];q.buf=b2;q.bufR=null;q.name=v.name;q.credit=v.credit||null;try{playVox(i,ctx.currentTime+.03)}catch(e){}try{refresh()}catch(e){}voxSheet(i);return}
     S.voxSel=v.id;try{const b2=ctx.createBuffer(1,v.L.length,v.sr);b2.getChannelData(0).set(v.L);const s=ctx.createBufferSource();s.buffer=b2;s.connect(M.master||ctx.destination);s.start()}catch(e){}voxLibPick(i,pg)});r.append(u);list.append(r)});
   b.append(list,row(btn('◀',()=>voxLibPick(i,Math.max(0,pg-1))),el('span','minepg',(pg+1)+' / '+pages),btn('▶',()=>voxLibPick(i,Math.min(pages-1,pg+1))),btn('BACK',()=>voxSheet(i),'gold')))})}

/* ---------- v0.230 VOCAL PLAN: ease over control. Each vocal gets one role; the song places it. ----------
   HOOK: every other bar of HOOK and PEAK · ANSWER: the bars in between (call and response with a HOOK vocal) · DROP: bar 1 of HOOK, GROOVE B and PEAK
   BREAK: the breakdown · INTRO/OUTRO: sparse, for DJs · EVERY 4 BARS: through all the grooves · OFF */
const VOX_ROLES=[['hook','HOOK','every other bar of the hook and peak'],['answer','ANSWER','between the HOOK vocal, call and response'],['drop','DROP','one shot on each drop'],['break','BREAK','in the breakdown'],['intro','INTRO/OUTRO','sparse, at the start and end'],['every','EVERY 4 BARS','through all the grooves'],['off','OFF','not in the song']];
const VOX_DEF=['hook','break','drop','answer'];
const /* v1.0 AUTO roles: by how many vocals you have, in slot order: 1 = HOOK, 2 = HOOK + ANSWER, 3 = + DROP, 4 = + BREAK.
   A role you pick yourself (WHEN or the vocal plan) stays; the others keep following the preset */
voxAuto=i=>{const filled=S.vox.map((q,k)=>q.buf?k:-1).filter(k=>k>=0),r=filled.indexOf(i);return r<0?(VOX_DEF[i]||'off'):['hook','answer','drop','break'][r]||'every'},
voxRole=i=>(S.voxManual&&S.voxManual[i]&&S.voxPlan&&S.voxPlan[i])||voxAuto(i);
/* v1.0 LENGTH-AWARE vocals: how many bars a vocal lasts, and the hook/answer cycle that fits them without cutting anyone off */
const pow2up=n=>n<=1?1:n<=2?2:n<=4?4:n<=8?8:16;
function voxBars(k){const q=S.vox[k];if(!q||!q.buf)return 1;const rate=Math.pow(2,(q.tune||0)/12),d=q.buf.duration/rate*(q.stut?1.6:1);return Math.max(1,Math.ceil(d/(4*60/S.bpm)-.05))}
function voxCycle(){const h=S.vox.findIndex((q,k)=>q.buf&&voxRole(k)==='hook'),a=S.vox.findIndex((q,k)=>q.buf&&voxRole(k)==='answer'),Lh=h>=0?voxBars(h):1,La=a>=0?voxBars(a):0;return {C:Math.max(2,Math.min(16,pow2up(Lh+La))),Lh}}
function voxSpacing(k){return Math.max(4,pow2up(voxBars(k)))}
function voxFires(b){if(!b||S.mode!=='track'||b.voxMode==='none'||(b.mute&&b.mute.vox&&!b.voxThin))return[];const id=b.secId,i=b.i||0,out=[];if(b.voxThin&&i%4!==0)return[];
  S.vox.forEach((q,k)=>{if(!q.buf)return;const r=voxRole(k);
   const Y=voxCycle(),hp=id==='hook'||id==='peak';if((r==='hook'&&hp&&i%Y.C===0)||(r==='answer'&&hp&&i%Y.C===Y.Lh)||(r==='drop'&&i===0&&(hp||id==='grvB'))||
      (r==='break'&&id==='break'&&i%Math.max(2,pow2up(voxBars(k)))===0)||(r==='intro'&&(id==='intro'||id==='outro')&&i%voxSpacing(k)===2)||(r==='every'&&['grvA','grvB','hook','peak'].includes(id)&&i%voxSpacing(k)===0))out.push(k)});
  /* v0.231: the block's VOCALS setting: only the HOOK vocal, or a last-bar echo throw / reversed vocal into the next block */
  if(b.voxForce&&!out.length&&i%2===0){const k=S.vox.findIndex(q=>q.buf);if(k>=0)out.push(k)}
  let res=out;if(b.voxMode==='hookonly')res=out.filter(k=>voxRole(k)==='hook');else if((b.voxMode==='echo'||b.voxMode==='rev')&&i===7){const k=S.vox.findIndex(q=>q.buf);if(k>=0&&!out.includes(k))res=out.concat(k)}
  /* v1.0 ONE VOCAL AT A TIME in the song: at most one vocal per bar, picked by role (drop, then hook, answer, break, every, intro) */
  const PRI=['drop','hook','answer','break','every','intro'];return res.sort((a,c)=>PRI.indexOf(voxRole(a))-PRI.indexOf(voxRole(c))).slice(0,1)}
function voxPlanSheet(){sheet(b=>{b.classList.add('libbox');b.append(el('h2','','VOCALS IN THE SONG'),el('p','','Tap a role to change it. The song does the rest. ▶ plays the vocal.'));const L=el('div','liblist');
  S.vox.forEach((q,k)=>{const r=el('div','librow'),R=VOX_ROLES.find(x=>x[0]===voxRole(k));
   if(!q.buf){const ld=el('button','libname');ld.append(el('b','','VOCAL '+(k+1)+' · empty'),el('small','','tap to record, or load one from the library'));ld.addEventListener('click',()=>voxSheet(k));const lib=btn('LIBRARY',()=>voxLibPick(k));lib.className='kset';r.append(ld,lib);L.append(r);return}
   const rb=el('button','libname');rb.append(el('b','',(q.name||'VOCAL '+(k+1)).slice(0,22)+' → '+R[1]),el('small','',R[2]));
   rb.addEventListener('click',()=>{const j=VOX_ROLES.findIndex(x=>x[0]===voxRole(k));S.voxPlan=S.voxPlan||S.vox.map((_,i)=>voxRole(i));S.voxPlan[k]=VOX_ROLES[(j+1)%VOX_ROLES.length][0];(S.voxManual=S.voxManual||[])[k]=true;saveSoon();voxPlanSheet()});
   const pl=btn('▶',()=>{ensureAudio();playVox(k,ctx.currentTime+.02)});r.append(rb,pl);L.append(r)});
  b.append(L,el('p','minehint','Tip: two vocals on HOOK and ANSWER talk to each other.'),row(btn('DONE',closeSheet,'gold')))})}

/* v1.0 the groove (before song mode) plays each vocal by its ROLE, in a 4-bar mini version of the song: one vocal per bar, never two at once */
function voxGrooveFires(bar){const c=bar%4,out=[];S.vox.forEach((q,k)=>{if(!q.buf)return;const r=voxRole(k);
  const Y=voxCycle(),sp=voxSpacing(k),lo=Math.max(8,sp*2);if((r==='hook'&&bar%Y.C===0)||(r==='answer'&&bar%Y.C===Y.Lh)||((r==='drop'||r==='every')&&bar%sp===0)||(r==='break'&&bar%lo===2)||(r==='intro'&&bar%lo===lo-2))out.push(k)});
  const PRI=['drop','hook','answer','break','every','intro'];return out.sort((a,b)=>PRI.indexOf(voxRole(a))-PRI.indexOf(voxRole(b))).slice(0,1)}
