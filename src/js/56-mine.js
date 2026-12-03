/* ---------- v0.215 MINE: the 6th card on every layer. PICK any pattern from the library (best rated first), or WRITE your own hook ----------
   Own hooks are HOOK_LIB entries with own:1. They are kept in this browser (dd_mine), show up in PICK, and the dealer can deal them like any hook. */
const MINE_KEY='dd_mine';
function mineLoad(){let L=[];try{L=JSON.parse(localStorage.getItem(MINE_KEY))||[]}catch(e){}L.forEach(H=>{H.own=1;if(!HOOK_LIB.some(x=>x.own&&x.n===H.n))HOOK_LIB.push(H)})}
function mineStore(){try{localStorage.setItem(MINE_KEY,JSON.stringify(HOOK_LIB.filter(H=>H.own).map(({n,r,d,mode,ev,snd,echo,del})=>({n,r,d,mode,ev,snd,echo,del}))))}catch(e){toast('Could not save here')}}
mineLoad();
function mineCard(p){const b=el('button','wcard wmine');b.append(el('b','','MINE'),el('small','',p==='lead'?'pick from the library, or write your own':MINE_W[p]?'pick from the library, or write your own':'pick from the library'));b.addEventListener('click',()=>{ensureAudio();mineSheet(p)});return b}
function mineSheet(p,tab){tab=tab||S.mineTab||'pick';if(!MINE_W[p])tab='pick';S.mineTab=tab;sheet(b=>{b.classList.add('minebox');
  const seg=el('div','seg minetabs');[['pick','PICK'],...(MINE_W[p]?[['write','WRITE']]:[])].forEach(([k,l])=>{const x=btn(l,()=>mineSheet(p,k));if(k===tab)x.classList.add('on');seg.append(x)});
  b.append(el('h2','','MINE · '+(WLABEL[p]||p).toUpperCase()),seg);if(tab==='pick')minePick(b,p);else mineWrite(b,p)})}

/* ---------- PICK: the library, KEEP first, then MAYBE, then the rest; DROP left out. Hooks grouped by role. Pages of 7, no scrolling ---------- */
function minePick(b,p){const R=rateLoad(),rank=x=>R[x.id]==='keep'?0:R[x.id]==='maybe'?1:2;
  let pool=ratePool(p,'pat').filter(x=>R[x.id]!=='drop');if(p==='bass'||p==='keys')pool=mineOwn(p).map(O=>({id:p+'/mine/'+O.n,name:O.n+' · written by you',use:()=>mineApply(p,O)})).concat(pool);
  if(p==='lead'){const roles=[...new Set(HOOK_LIB.filter(H=>!H.del).map(H=>H.own?'MINE':H.r||'HOOK'))],role=roles.includes(S.mineRole)?S.mineRole:roles[0];
   const rs=el('div','mineroles');roles.forEach(r=>{const x=btn(r,()=>{S.mineRole=r;S.minePg=0;mineSheet(p,'pick')});if(r===role)x.classList.add('on');rs.append(x)});b.append(rs);
   pool=pool.filter(x=>{const H=HOOK_LIB.find(h=>'lead/pat/'+h.n===x.id);return H&&!H.del&&(H.own?'MINE':H.r||'HOOK')===role})}
  pool.sort((a,c)=>rank(a)-rank(c));const per=6,pages=Math.max(1,Math.ceil(pool.length/per)),pg=Math.min(S.minePg||0,pages-1);
  const list=el('div','minelist');pool.slice(pg*per,pg*per+per).forEach(x=>{const r=R[x.id],it=el('button','mineitem'+(S.mineSel===x.id?' sel':''));
   it.append(el('b','',x.name.split(' · ')[0]),el('small','',(r==='keep'?'★ ':r==='maybe'?'☆ ':'')+x.name.split(' · ').slice(1).join(' · ')));
   it.addEventListener('click',()=>{ensureAudio();const P=S.players[p];if(P&&P.mute){P.mute=false}if(S.mineSel===x.id){S.walk.cur[p]={p,title:x.name.split(' · ')[0],sub:'my pick',rs:-1};S.mineSel=null;closeSheet();refreshWalk();saveSoon();sgtSay('Yours now: '+x.name.split(' · ')[0]+'.');return}
    S.mineSel=x.id;x.use();if(!S.playing)start();mineSheet(p,'pick')});list.append(it)});b.append(list);
  b.append(el('p','minehint','Tap to hear it, tap again to use it.'+(isDev()?' ★ = you rated it KEEP.':'')));
  b.append(row(btn('◀',()=>{S.minePg=Math.max(0,pg-1);mineSheet(p,'pick')}),el('span','minepg',(pg+1)+' / '+pages),btn('▶',()=>{S.minePg=Math.min(pages-1,pg+1);mineSheet(p,'pick')}),btn('CLOSE',closeSheet,'gold')))}

/* ---------- WRITE: one bar at a time on 16 big tiles. ▲▼ moves a note (hooks and bass: only notes that fit; chords: softer/harder), TAP + SWIPE plays one in ----------
   Hooks are HOOK_LIB entries (ev: [step, chord note, length]). Bass lines and chord rhythms are kept in dd_mine2 and played through spec.own. */
const MINE2_KEY='dd_mine2';let MINE2={bass:[],keys:[]};try{MINE2={bass:[],keys:[],...(JSON.parse(localStorage.getItem(MINE2_KEY))||{})}}catch(e){}
const mineOwn=p=>p==='lead'?HOOK_LIB.filter(H=>H.own&&!H.del):MINE2[p]||[];
function mine2Store(){try{localStorage.setItem(MINE2_KEY,JSON.stringify(MINE2))}catch(e){toast('Could not save here')}}
/* bass: a ladder of notes that fit any chord, low to high */
const BLAD=['l','0','3','4','5','6','b','o'],BLADN={l:'R↓',0:'R',3:'3',4:'4',5:'5',6:'6',b:'7',o:'R↑'};
const MINE_W={
 lead:{word:'HOOK',max:9,def:4,get:()=>{const sp=S.players.lead&&S.players.lead.spec;const H=sp&&sp.hook!=null?HOOK_LIB[sp.hook%HOOK_LIB.length]:null;return H&&H.own?H:null},
  name:(e,ci)=>{try{return nn(((chordTone(ci,e[1],50)%12)+12)%12)}catch(x){return ''+e[1]}},h:e=>e[1]/9,
  make:from=>{const n=HOOK_LIB.filter(H=>H.own).length+1,sp=S.players.lead.spec,F=from&&sp&&sp.hook!=null?HOOK_LIB[sp.hook%HOOK_LIB.length]:null,H={n:'MY HOOK '+n,r:'MINE',d:'written by you',mode:'chord',ev:F&&F.mode==='chord'?F.ev.map(e=>e.slice()):[],snd:F?F.snd.slice():['vapluck','vasquare','fmclav'],echo:F?F.echo??.2:.2,own:1};HOOK_LIB.push(H);return H},
  apply:H=>mineUse(H),store:()=>mineStore(),play:(e,ci)=>leadNote(ctx.currentTime+.01,chordTone(ci,e[1],50)+12*kn('lead','oct',0),Math.min(.6,e[2]*sd()),false,{})},
 bass:{word:'BASSLINE',max:BLAD.length-1,def:1,get:()=>{const sp=S.players.bass&&S.players.bass.spec;return sp&&sp.ownN?MINE2.bass.find(O=>O.n===sp.ownN)||null:null},
  name:(e,ci)=>BLADN[BLAD[e[1]]]+' '+nn(((S.key+CH[ci].off+bassOff(BLAD[e[1]],ci))%12+12)%12),h:e=>e[1]/(BLAD.length-1),
  make:from=>{const O={n:'MY BASS '+(MINE2.bass.length+1),ev:[]};if(from){/* start from the line you hear now */const pat=S.players.bass&&regenPat('bass');if(pat)pat.forEach((e,s)=>{if(e&&!e.ghost&&!e.ap&&s<64){const k=BLAD.indexOf(e.tone);if(k>=0)O.ev.push([s,k,Math.max(1,Math.min(16,e.len||1))])}})}MINE2.bass.push(O);return O},
  apply:O=>mineApply('bass',O),store:()=>mine2Store(),line:O=>O.ev.map(([s,k,l])=>s+' '+BLAD[k]+' '+l+(s%16===0?' A':'')).join(',')||'0 0 1',
  play:(e,ci)=>{try{bassNote(ctx.currentTime+.01,bassRoot(ci)+bassOff(BLAD[e[1]],ci),Math.min(.5,e[2]*sd()),{v:.9})}catch(x){}}},
 keys:{word:'CHORD RHYTHM',max:2,def:2,get:()=>{const sp=S.players.keys&&S.players.keys.spec;return sp&&sp.ownN?MINE2.keys.find(O=>O.n===sp.ownN)||null:null},
  name:e=>['soft','mid','HARD'][e[1]],h:e=>(e[1]+1)/3,
  make:from=>{const O={n:'MY CHORDS '+(MINE2.keys.length+1),ev:[]};if(from){const pat=regenPat('keys');if(pat)pat.forEach((e,s)=>{if(e&&s<64)O.ev.push([s,e.v>.85?2:e.v>.6?1:0,1])})}MINE2.keys.push(O);return O},
  apply:O=>mineApply('keys',O),store:()=>mine2Store(),line:O=>{const a=Array(64).fill('.');O.ev.forEach(([s,v])=>{if(s<64)a[s]='579'[v]});return a.join('')},
  play:(e,ci)=>{try{keysNote(ctx.currentTime+.01,chordNotes(ci,55),.25,{})}catch(x){}}}};
/* the pattern the player makes right now (for START FROM WHAT I HAVE) */
function regenPat(p){try{const P=S.players[p];return P&&P.pat||null}catch(e){return null}}
function mineApply(p,O){const P=S.players[p],W=MINE_W[p];P.mute=false;P.mor=null;P.kept=false;
  if(p==='bass')P.spec={...(P.spec||{}),style:bassStyle(),own:W.line(O),ownN:O.n};else P.spec={...(P.spec||{}),own:W.line(O),ownN:O.n};
  S.walk.cur[p]={p,title:O.n,sub:'yours',rs:-1};dropCache(p);regen(p);dirty()}
function mineUse(H){const i=HOOK_LIB.indexOf(H),P=S.players.lead;P.spec={kind:'riff',hook:i};P.mute=false;P.mor=null;P.kept=false;S.hookKind='riff';S.kn=S.kn||{};S.kn.lead={...(S.kn.lead||{}),echo:H.echo??.2};
  S.walk.cur.lead={p:'lead',title:H.n,sub:'yours',rs:-1};dropCache('lead');regen('lead');dirty()}
function mineCur(){return MINE_W.lead.get()}
function mineWrite(b,p){const W=MINE_W[p],O=W.get();
  if(!O){b.append(el('p','','Write your own '+W.word.toLowerCase()+'. Start from the one you hear now, or from nothing.'),
    row(btn('START FROM WHAT I HAVE',()=>{const X=W.make(true);W.store();W.apply(X);if(!S.playing)start();mineSheet(p,'write')},'gold'),btn('START EMPTY',()=>{const X=W.make(false);W.store();W.apply(X);if(!S.playing)start();mineSheet(p,'write')})),row(btn('CLOSE',closeSheet)));return}
  const bar=S.mineBar||0,sel=S.mineStep;S.mineUndo=S.mineUndo||[];
  const at=s=>O.ev.find(e=>e[0]===s),snap=()=>{S.mineUndo.push(JSON.stringify(O.ev));if(S.mineUndo.length>40)S.mineUndo.shift()},redraw=()=>mineSheet(p,'write'),re=()=>{W.store();W.apply(O)},
   ciAt=s=>S.slots[Math.floor(s/16)%4],hear=s=>{const e=at(s);if(e&&ctx)try{W.play(e,ciAt(s))}catch(x){}};
  const ci=S.slots[bar%4];
  b.append(row(btn('◀',()=>{S.mineBar=(bar+3)%4;S.mineStep=null;redraw()}),el('span','minepg','BAR '+(bar+1)+' / 4 · '+chordName(ci)),btn('▶',()=>{S.mineBar=(bar+1)%4;S.mineStep=null;redraw()})));
  const g=el('div','minegrid');for(let k=0;k<16;k++){const s=bar*16+k,e=at(s),hold=!e&&O.ev.find(x=>x[0]<s&&x[0]+x[2]>s&&Math.floor(x[0]/16)===bar);
   const t=el('button','mtile'+(e?' on':'')+(hold?' hold':'')+(sel===s?' sel':'')+(k%4===0?' beat':''));
   if(e){const f=el('i');f.style.height=(15+W.h(e)*80)+'%';t.append(f,el('b','',W.name(e,ci)),...(e[2]>1?[el('small','',e[2]+'')]:[]))}
   t.addEventListener('click',()=>{if(e){S.mineStep=sel===s?null:s;hear(s)}else{snap();const prev=O.ev.filter(x=>x[0]<s).sort((a,c)=>c[0]-a[0])[0];O.ev.push([s,prev?prev[1]:W.def,1]);O.ev.sort((a,c)=>a[0]-c[0]);S.mineStep=s;re();hear(s)}redraw()});g.append(t)}
  b.append(g);
  const E=sel!=null?at(sel):null,ed=f=>()=>{if(!E)return;snap();f(E);re();hear(E[0]);redraw()};
  b.append(row(btn('▲',ed(e=>{e[1]=Math.min(W.max,e[1]+1)}),'gold mbig'),btn('▼',ed(e=>{e[1]=Math.max(0,e[1]-1)}),'gold mbig'),...(p==='keys'?[]:[btn('LONGER',ed(e=>{e[2]=Math.min(16,e[2]*2)})),btn('SHORTER',ed(e=>{e[2]=Math.max(1,e[2]>>1)}))])));
  b.append(row(btn('DELETE',()=>{if(!E)return;snap();O.ev=O.ev.filter(x=>x!==E);S.mineStep=null;re();redraw()}),btn('UNDO',()=>{const u=S.mineUndo.pop();if(u){O.ev=JSON.parse(u);re();redraw()}}),btn('CLEAR BAR',()=>{snap();O.ev=O.ev.filter(x=>Math.floor(x[0]/16)!==bar);S.mineStep=null;re();redraw()})));
  /* v0.219: copy a bar: COPY, go to another bar with ◀ ▶, PASTE. TO ALL fills the other three bars with this one */
  const inBar=k=>O.ev.filter(x=>Math.floor(x[0]/16)===k),put=k=>{O.ev=O.ev.filter(x=>Math.floor(x[0]/16)!==k).concat(S.mineClip.map(([s,c,l])=>[k*16+s,c,l]));O.ev.sort((a,c)=>a[0]-c[0])},clip=S.mineClip&&S.mineClipP===p;
  b.append(row(btn('COPY',()=>{S.mineClip=inBar(bar).map(([s,c,l])=>[s-bar*16,c,l]);S.mineClipP=p;S.mineClipB=bar;toast('Bar '+(bar+1)+' copied. Go to another bar and tap PASTE.');redraw()}),
   btn(clip?'PASTE ◂'+(S.mineClipB+1):'PASTE',()=>{if(!clip){toast('COPY a bar first');return}snap();put(bar);S.mineStep=null;re();redraw()},clip?'on':''),
   btn('TO ALL BARS',()=>{snap();S.mineClip=inBar(bar).map(([s,c,l])=>[s-bar*16,c,l]);S.mineClipP=p;S.mineClipB=bar;[0,1,2,3].forEach(k=>{if(k!==bar)put(k)});re();toast('Bar '+(bar+1)+' copied to all 4 bars.');redraw()})));
  const pad=el('button','minepad');pad.append(el('b','','TAP + SWIPE'),el('small','',p==='keys'?'tap in rhythm while it plays · slide up for harder hits':'tap in rhythm while it plays · slide up/down for higher/lower'));let y0=null,E2=null,c0=0;
  pad.addEventListener('pointerdown',e=>{ensureAudio();if(!S.playing){start();toast('Playing. Tap along!');return}const s=((S.ui.s%64)+64)%64;snap();let x=at(s);if(!x){const prev=O.ev.filter(q=>q[0]<s).sort((a,c)=>c[0]-a[0])[0];x=[s,prev?prev[1]:W.def,1];O.ev.push(x);O.ev.sort((a,c)=>a[0]-c[0])}
   E2=x;c0=x[1];y0=e.clientY;try{pad.setPointerCapture(e.pointerId)}catch(q){}S.mineBar=Math.floor(s/16);S.mineStep=s;re();hear(s);pad.classList.add('on')});
  pad.addEventListener('pointermove',e=>{if(y0==null||!E2)return;const c=Math.max(0,Math.min(W.max,c0+Math.round((y0-e.clientY)/26)));if(c!==E2[1]){E2[1]=c;re();hear(E2[0])}});
  const up=()=>{if(y0==null)return;y0=null;E2=null;pad.classList.remove('on');redraw()};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);pad.style.touchAction='none';
  b.append(pad,row(btn('DONE · NAME IT',()=>mineNameSheet(p,O),'gold')))}
/* v0.217: name your card when you are done (names must be unique per layer) */
function mineNameSheet(p,O){sheet(b=>{const W=MINE_W[p],inp=el('input');inp.className='sname';inp.maxLength=28;inp.value=O.n;const ask=el('div','');
  b.append(el('h2','','NAME YOUR '+W.word),el('p','','This name shows on the card, in MINE → PICK and in the LIBRARY.'),inp,ask,
   row(btn('SAVE',()=>{const n=inp.value.trim()||O.n,taken=mineOwn(p).filter(q=>q!==O).map(q=>q.n);if(taken.includes(n)){ask.textContent='There is already one called "'+n+'". Pick another name.';return}
    mineRename(p,O,n);W.store();closeSheet();refreshWalk();sgtSay('"'+n+'" is saved. Find it under MINE → PICK, or in the LIBRARY.')},'gold'),btn('BACK',()=>mineSheet(p,'write'))));setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},50)})}
