/* ---------- v0.215 MINE: the 6th card on every layer. PICK any pattern from the library (best rated first), or WRITE your own hook ----------
   Own hooks are HOOK_LIB entries with own:1. They are kept in this browser (dd_mine), show up in PICK, and the dealer can deal them like any hook. */
const MINE_KEY='dd_mine';
function mineLoad(){let L=[];try{L=JSON.parse(localStorage.getItem(MINE_KEY))||[]}catch(e){}L.forEach(H=>{H.own=1;if(!HOOK_LIB.some(x=>x.own&&x.n===H.n))HOOK_LIB.push(H)})}
function mineStore(){try{localStorage.setItem(MINE_KEY,JSON.stringify(HOOK_LIB.filter(H=>H.own).map(({n,r,d,mode,ev,snd,echo})=>({n,r,d,mode,ev,snd,echo}))))}catch(e){toast('Could not save here')}}
mineLoad();
function mineCard(p){const b=el('button','wcard wmine');b.append(el('b','','MINE'),el('small','',p==='lead'?'pick from the library, or write your own':'pick from the library'));b.addEventListener('click',()=>{ensureAudio();mineSheet(p)});return b}
function mineSheet(p,tab){tab=tab||S.mineTab||'pick';if(p!=='lead')tab='pick';S.mineTab=tab;sheet(b=>{b.classList.add('minebox');
  const seg=el('div','seg minetabs');[['pick','PICK'],...(p==='lead'?[['write','WRITE']]:[])].forEach(([k,l])=>{const x=btn(l,()=>mineSheet(p,k));if(k===tab)x.classList.add('on');seg.append(x)});
  b.append(el('h2','','MINE · '+(WLABEL[p]||p).toUpperCase()),seg);if(tab==='pick')minePick(b,p);else mineWrite(b)})}

/* ---------- PICK: the library, KEEP first, then MAYBE, then the rest; DROP left out. Hooks grouped by role. Pages of 7, no scrolling ---------- */
function minePick(b,p){const R=rateLoad(),rank=x=>R[x.id]==='keep'?0:R[x.id]==='maybe'?1:2;
  let pool=ratePool(p,'pat').filter(x=>R[x.id]!=='drop');
  if(p==='lead'){const roles=[...new Set(HOOK_LIB.map(H=>H.own?'MINE':H.r||'HOOK'))],role=roles.includes(S.mineRole)?S.mineRole:roles[0];
   const rs=el('div','mineroles');roles.forEach(r=>{const x=btn(r,()=>{S.mineRole=r;S.minePg=0;mineSheet(p,'pick')});if(r===role)x.classList.add('on');rs.append(x)});b.append(rs);
   pool=pool.filter(x=>{const H=HOOK_LIB.find(h=>'lead/pat/'+h.n===x.id);return H&&(H.own?'MINE':H.r||'HOOK')===role})}
  pool.sort((a,c)=>rank(a)-rank(c));const per=6,pages=Math.max(1,Math.ceil(pool.length/per)),pg=Math.min(S.minePg||0,pages-1);
  const list=el('div','minelist');pool.slice(pg*per,pg*per+per).forEach(x=>{const r=R[x.id],it=el('button','mineitem'+(S.mineSel===x.id?' sel':''));
   it.append(el('b','',x.name.split(' · ')[0]),el('small','',(r==='keep'?'★ ':r==='maybe'?'☆ ':'')+x.name.split(' · ').slice(1).join(' · ')));
   it.addEventListener('click',()=>{ensureAudio();const P=S.players[p];if(P&&P.mute){P.mute=false}if(S.mineSel===x.id){S.walk.cur[p]={p,title:x.name.split(' · ')[0],sub:'my pick',rs:-1};S.mineSel=null;closeSheet();refreshWalk();saveSoon();sgtSay('Yours now: '+x.name.split(' · ')[0]+'.');return}
    S.mineSel=x.id;x.use();if(!S.playing)start();mineSheet(p,'pick')});list.append(it)});b.append(list);
  b.append(el('p','minehint','Tap to hear it, tap again to use it. ★ = you rated it KEEP.'));
  b.append(row(btn('◀',()=>{S.minePg=Math.max(0,pg-1);mineSheet(p,'pick')}),el('span','minepg',(pg+1)+' / '+pages),btn('▶',()=>{S.minePg=Math.min(pages-1,pg+1);mineSheet(p,'pick')}),btn('CLOSE',closeSheet,'gold')))}

/* ---------- WRITE (hooks): one bar at a time on 16 big tiles. Notes are chord notes, so they always fit. ▲▼ moves a note, TAP + SWIPE plays one in ---------- */
function mineCur(){const sp=S.players.lead&&S.players.lead.spec;const H=sp&&sp.hook!=null?HOOK_LIB[sp.hook%HOOK_LIB.length]:null;return H&&H.own?H:null}
function mineNew(from){const n=HOOK_LIB.filter(H=>H.own).length+1,H={n:'MY HOOK '+n,r:'MINE',d:'written by you',mode:'chord',ev:from?from.ev.map(e=>e.slice()):[],snd:from?from.snd.slice():['vapluck','vasquare','fmclav'],echo:from?from.echo??.2:.2,own:1};
  if(from&&from.mode!=='chord')H.ev=[];HOOK_LIB.push(H);mineStore();mineUse(H);return H}
function mineUse(H){const i=HOOK_LIB.indexOf(H),P=S.players.lead;P.spec={kind:'riff',hook:i};P.mute=false;P.mor=null;P.kept=false;S.hookKind='riff';S.kn=S.kn||{};S.kn.lead={...(S.kn.lead||{}),echo:H.echo??.2};
  S.walk.cur.lead={p:'lead',title:H.n,sub:'yours',rs:-1};dropCache('lead');regen('lead');dirty()}
function mineRe(H){mineStore();dropCache('lead');regen('lead');dirty()}
function mineWrite(b){const H=mineCur();
  if(!H){b.append(el('p','','Write your own hook. Start from the hook you have now, or from nothing.'),
    row(btn('START FROM MY HOOK',()=>{const sp=S.players.lead.spec;mineNew(sp&&sp.hook!=null?HOOK_LIB[sp.hook%HOOK_LIB.length]:null);if(!S.playing)start();mineSheet('lead','write')},'gold'),btn('START EMPTY',()=>{mineNew(null);if(!S.playing)start();mineSheet('lead','write')})),row(btn('CLOSE',closeSheet)));return}
  const bar=S.mineBar||0,sel=S.mineStep;S.mineUndo=S.mineUndo||[];
  const at=s=>H.ev.find(e=>e[0]===s),snap=()=>{S.mineUndo.push(JSON.stringify(H.ev));if(S.mineUndo.length>40)S.mineUndo.shift()},redraw=()=>mineSheet('lead','write');
  const ci=S.slots[bar%4],name=c=>{try{return nn(((chordTone(ci,c,50)%12)+12)%12)}catch(e){return ''+c}};
  b.append(row(btn('◀',()=>{S.mineBar=(bar+3)%4;S.mineStep=null;redraw()}),el('span','minepg','BAR '+(bar+1)+' / 4 · '+chordName(ci)),btn('▶',()=>{S.mineBar=(bar+1)%4;S.mineStep=null;redraw()})));
  /* 16 tiles: a lit tile is a note, its height shows how high it is; a held note lights the tiles it covers */
  const g=el('div','minegrid');for(let k=0;k<16;k++){const s=bar*16+k,e=at(s),hold=!e&&H.ev.find(x=>x[0]<s&&x[0]+x[2]>s&&Math.floor(x[0]/16)===bar);
   const t=el('button','mtile'+(e?' on':'')+(hold?' hold':'')+(sel===s?' sel':'')+(k%4===0?' beat':''));
   if(e){const f=el('i');f.style.height=(18+Math.min(9,e[1])*9)+'%';t.append(f,el('b','',name(e[1])),...(e[2]>1?[el('small','',e[2]+'')]:[]))}
   t.addEventListener('click',()=>{if(e){S.mineStep=sel===s?null:s}else{snap();const prev=H.ev.filter(x=>x[0]<s).sort((a,c)=>c[0]-a[0])[0];H.ev.push([s,prev?prev[1]:4,1]);H.ev.sort((a,c)=>a[0]-c[0]);S.mineStep=s;mineRe(H);try{previewNote(H,s)}catch(x){}}redraw()});g.append(t)}
  b.append(g);
  const E=sel!=null?at(sel):null,ed=f=>()=>{if(!E)return;snap();f(E);mineRe(H);try{previewNote(H,E[0])}catch(x){}redraw()};
  b.append(row(btn('▲',ed(e=>{e[1]=Math.min(9,e[1]+1)}),'gold mbig'),btn('▼',ed(e=>{e[1]=Math.max(0,e[1]-1)}),'gold mbig'),btn('LONGER',ed(e=>{e[2]=Math.min(16,e[2]*2)})),btn('SHORTER',ed(e=>{e[2]=Math.max(1,e[2]>>1)}))));
  b.append(row(btn('DELETE',()=>{if(!E)return;snap();H.ev=H.ev.filter(x=>x!==E);S.mineStep=null;mineRe(H);redraw()}),btn('UNDO',()=>{const u=S.mineUndo.pop();if(u){H.ev=JSON.parse(u);mineRe(H);redraw()}}),btn('CLEAR BAR',()=>{snap();H.ev=H.ev.filter(x=>Math.floor(x[0]/16)!==bar);S.mineStep=null;mineRe(H);redraw()})));
  /* TAP + SWIPE: while the groove plays, tap the pad on the beat to add notes where you tap; slide up or down while holding to move that note */
  const pad=el('button','minepad');pad.append(el('b','','TAP + SWIPE'),el('small','','tap in rhythm while it plays · slide up/down for higher/lower'));let y0=null,E2=null,c0=0;
  pad.addEventListener('pointerdown',e=>{ensureAudio();if(!S.playing){start();toast('Playing. Tap along!');return}const s=((S.ui.s%64)+64)%64;snap();let x=at(s);if(!x){const prev=H.ev.filter(q=>q[0]<s).sort((a,c)=>c[0]-a[0])[0];x=[s,prev?prev[1]:4,1];H.ev.push(x);H.ev.sort((a,c)=>a[0]-c[0])}
   E2=x;c0=x[1];y0=e.clientY;try{pad.setPointerCapture(e.pointerId)}catch(q){}S.mineBar=Math.floor(s/16);S.mineStep=s;mineRe(H);try{previewNote(H,s)}catch(q){}pad.classList.add('on')});
  pad.addEventListener('pointermove',e=>{if(y0==null||!E2)return;const c=Math.max(0,Math.min(9,c0+Math.round((y0-e.clientY)/26)));if(c!==E2[1]){E2[1]=c;mineRe(H);try{previewNote(H,E2[0])}catch(q){}}});
  const up=()=>{if(y0==null)return;y0=null;E2=null;pad.classList.remove('on');redraw()};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);pad.style.touchAction='none';
  b.append(pad,row(btn('DONE',()=>{mineStore();closeSheet();refreshWalk();sgtSay(H.n+' is saved. Find it under MINE → PICK → MINE.')},'gold')))}
/* play one note of the hook straight away, so you hear what you wrote */
function previewNote(H,s){const e=H.ev.find(x=>x[0]===s);if(!e||!ctx)return;const ci=S.slots[Math.floor(s/16)%4];leadNote(ctx.currentTime+.01,chordTone(ci,e[1],50)+12*kn('lead','oct',0),Math.min(.6,e[2]*sd()),false,{})}
