/* ---------- v0.215 MINE: the 6th card on every layer. PICK any pattern from the library (best rated first), or WRITE your own hook ----------
   Own hooks are HOOK_LIB entries with own:1. They are kept in this browser (dd_mine), show up in PICK, and the dealer can deal them like any hook. */
const MINE_KEY='dd_mine';
function mineLoad(){let L=[];try{L=JSON.parse(localStorage.getItem(MINE_KEY))||[]}catch(e){}L.forEach(H=>{H.own=1;if(!HOOK_LIB.some(x=>x.own&&x.n===H.n))HOOK_LIB.push(H)})}
function mineStore(){try{localStorage.setItem(MINE_KEY,JSON.stringify(HOOK_LIB.filter(H=>H.own).map(({n,r,d,mode,ev,snd,echo,del,bars})=>({n,r,d,mode,ev,snd,echo,del,bars}))))}catch(e){toast('Could not save here')}}
mineLoad();
function mineCard(p){const b=el('button','wcard wmine');b.append(el('b','','MINE'),el('small','',p==='lead'?'pick from the library, or write your own':mineCanWrite(p)?'pick from the library, or write your own':'pick from the library'));b.addEventListener('click',()=>{ensureAudio();mineSheet(p)});return b}
/* v1.0: chords have no writer: pick chords in SLOTS and a feel in RHYTHM ▾ (your saved chord rhythms stay under PICK) */
const mineCanWrite=p=>!!MINE_W[p]&&p!=='keys';
function mineSheet(p,tab){tab=tab||S.mineTab||'pick';if(!mineCanWrite(p))tab='pick';S.mineTab=tab;sheet(b=>{b.classList.add('minebox');
  const seg=el('div','seg minetabs');[['pick','PICK'],...(mineCanWrite(p)?[['write','WRITE']]:[])].forEach(([k,l])=>{const x=btn(l,()=>mineSheet(p,k));if(k===tab)x.classList.add('on');seg.append(x)});
  b.append(el('h2','','MINE · '+(WLABEL[p]||p).toUpperCase()),seg);if(tab==='pick'){if(S.mineWriting)mineWritingEnd();minePick(b,p)}else mineWrite(b,p)})}

/* ---------- PICK: the library, KEEP first, then MAYBE, then the rest; DROP left out. Hooks grouped by role. Pages of 7, no scrolling ---------- */
function minePick(b,p){const R=rateLoad(),rank=x=>R[x.id]==='keep'?0:R[x.id]==='maybe'?1:2;
  let pool=ratePool(p,'pat').filter(x=>R[x.id]!=='drop');
  /* v1.0: your own lines first; the library sits behind its own tab */
  if(p!=='lead'){const own=mineOwn(p).map(O=>({id:p+'/mine/'+O.n,name:O.n+' · written by you',use:()=>mineApply(p,O)}));if(own.length){const lib=!!S.minePickLib;
   const rs=el('div','mineroles');[['MINE ('+own.length+')',false],['LIBRARY',true]].forEach(([l,v])=>{const x=btn(l,()=>{S.minePickLib=v;S.minePg=0;mineSheet(p,'pick')});if(lib===v)x.classList.add('on');rs.append(x)});b.append(rs);pool=lib?pool:own}}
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
const mineOwn=p=>p==='lead'?HOOK_LIB.filter(H=>H.own&&!H.del):MINE2[p]||(MINE2[p]=[]);
/* string lines written before v1.0 used 10 steps from scale note 7: move them onto the new 15-step range so they sound the same */
(MINE2.hstr||[]).forEach(O=>{if(O.v!==2){O.ev.forEach(e=>{e[1]+=5});O.v=2}});
function mine2Store(){try{localStorage.setItem(MINE2_KEY,JSON.stringify(MINE2))}catch(e){toast('Could not save here')}}
/* bass: a ladder of notes that fit any chord, low to high */
/* v1.0: 11 steps. 2 = the step above the root (kept in the scale), 5↑ = the 5th above the octave, → = a lead-in: always a half step
   below the note that comes next, so it slides into it, also across a chord change */
const BLAD=['l','0','2','3','4','5','6','b','o','h','>'],BLADN={l:'R↓',0:'R',2:'2',3:'3',4:'4',5:'5',6:'6',b:'7',o:'R↑',h:'5↑','>':'→'},BLEAD=10;
/* bass lines written before v1.0 used the 8-step ladder: move them onto the new one */
(MINE2.bass||[]).forEach(O=>{if(O.bv!==2){O.ev.forEach(e=>{if(e[1]>=2)e[1]+=1});O.bv=2}});
const MINE_W={
 lead:{word:'HOOK',max:9,def:4,get:()=>{const sp=S.players.lead&&S.players.lead.spec;const H=sp&&sp.hook!=null?hookOf(sp):null;return H&&H.own?H:null},
  name:(e,ci)=>{try{return nn(((chordTone(ci,e[1],50)%12)+12)%12)}catch(x){return ''+e[1]}},h:e=>e[1]/9,
  make:from=>{const n=HOOK_LIB.filter(H=>H.own).length+1,sp=S.players.lead.spec,F=from&&sp&&sp.hook!=null?hookOf(sp):null,H={n:'MY HOOK '+n,r:'MINE',d:'written by you',mode:'chord',ev:F&&F.mode==='chord'?F.ev.map(e=>e.slice()):[],snd:F?F.snd.slice():['vapluck','vasquare','fmclav'],echo:F?F.echo??.2:.2,own:1};HOOK_LIB.push(H);return H},
  vel:1,apply:H=>mineUse(H),store:()=>mineStore(),play:(e,ci)=>leadNote(ctx.currentTime+.01,chordTone(ci,e[1],50)+12*kn('lead','oct',0),Math.min(.6,e[2]*sd()),false,{})},
 bass:{word:'BASSLINE',max:BLAD.length-1,def:1,get:()=>{const sp=S.players.bass&&S.players.bass.spec;return sp&&sp.ownN?MINE2.bass.find(O=>O.n===sp.ownN)||null:null},
  name:(e,ci)=>e[1]===BLEAD?'→':BLADN[BLAD[e[1]]]+' '+nn(mineBassPc(e[1],ci)),
  /* SPICY: the note is not in the chord and sits a half step above a chord note: it rubs (fine as a passing note) */
  spicy:(k,ci)=>{if(k===BLEAD)return false;const pc=mineBassPc(k,ci),rp=(S.key+CH[ci].off)%12,ct=CH[ci].t.map(t=>(rp+t)%12),ext=CH[ci].v.map(t=>(rp+t)%12);return !ct.includes(pc)&&!ext.includes(pc)&&ct.some(q=>(q+1)%12===pc)},h:e=>e[1]/(BLAD.length-1),
  make:from=>{const O={n:'MY BASS '+(MINE2.bass.length+1),ev:[],bv:2};if(from){/* start from the line you hear now */const pat=S.players.bass&&regenPat('bass');if(pat)pat.forEach((e,s)=>{if(e&&!e.ghost&&s<64){const k=e.ap!=null?BLEAD:BLAD.indexOf(e.tone);if(k>=0)O.ev.push([s,k,Math.max(1,Math.min(16,e.len||1))])}})}MINE2.bass.push(O);return O},
  vel:1,apply:O=>mineApply('bass',O),store:()=>mine2Store(),line:O=>{const ev=evLoop(O.ev,O.bars).slice().sort((a,c)=>a[0]-c[0]),next=s=>{const n=ev.filter(q=>q[1]!==BLEAD);return n.find(q=>q[0]>s)||n[0]};return ev.map(q=>{const [s,k,l]=q;const t=k===BLEAD?'<'+(next(s)?BLAD[next(s)[1]]:'0'):BLAD[k];const vl=q[5],fl=vl==null?(s%16===0&&k!==BLEAD?'A':''):['g','5','','A'][vl];return s+' '+t+' '+l+(fl?' '+fl:'')}).join(',')||'0 0 1'},
  play:(e,ci)=>{try{bassNote(ctx.currentTime+.01,e[1]===BLEAD?bassRoot(ci)-1:bassRoot(ci)+bassOff(BLAD[e[1]],ci),Math.min(.5,e[2]*sd()),{v:.9})}catch(x){}}},
 keys:{word:'CHORD RHYTHM',max:2,def:2,get:()=>{const sp=S.players.keys&&S.players.keys.spec;return sp&&sp.ownN?MINE2.keys.find(O=>O.n===sp.ownN)||null:null},
  name:e=>['soft','mid','HARD'][e[1]],h:e=>(e[1]+1)/3,
  make:from=>{const O={n:'MY CHORDS '+(MINE2.keys.length+1),ev:[]};if(from){const pat=regenPat('keys');if(pat)pat.forEach((e,s)=>{if(e&&s<64)O.ev.push([s,e.v>.85?2:e.v>.6?1:0,1])})}MINE2.keys.push(O);return O},
  apply:O=>mineApply('keys',O),store:()=>mine2Store(),line:O=>{const a=Array(64).fill('.');evLoop(O.ev,O.bars).forEach(([s,v])=>{if(s<64)a[s]='579'[v]});return a.join('')},
  play:(e,ci)=>{try{keysNote(ctx.currentTime+.01,chordNotes(ci,55),.25,{})}catch(x){}}}};
/* v0.228 drums, percussion, guitar and strings */
const VEL3=['soft','mid','HARD'],velCh=v=>'579'[v],chV=x=>x>.85?2:x>.6?1:0;
const tplOf=(O,keys,extra)=>{const T={...(extra||{})};keys.forEach(k=>{const a=Array(64).fill('.');evLoop((O.rows||{})[k]||[],O.bars).forEach(([s,v])=>{if(s<64)a[s]=velCh(v)});T[k]=a.join('')});return T};
const rowsFrom=(p,keys)=>{const R={};keys.forEach(k=>R[k]=[]);const pat=regenPat(p);if(pat)pat.forEach((e,s)=>{if(!e||s>=64)return;keys.forEach(k=>{if(e[k])R[k].push([s,chV(e[k]),1])})});return R};
const GL=['m','d','n','r','R'],GLN={m:'MUTE',d:'SCRATCH',n:'POP',r:'HALF',R:'RING'};
Object.assign(MINE_W,{
 drums:{word:'BEAT',rows:[['k','KICK'],['sn','SNARE'],['cp','CLAP'],['ch','HAT'],['oh','OPEN']],noLen:1,max:2,def:2,name:e=>VEL3[e[1]],h:e=>(e[1]+1)/3,
  get:()=>{const sp=S.players.drums&&S.players.drums.spec;return sp&&sp.ownN?(MINE2.drums||[]).find(O=>O.n===sp.ownN)||null:null},
  make:from=>{MINE2.drums=MINE2.drums||[];const O={n:'MY BEAT '+(MINE2.drums.length+1),rows:from?rowsFrom('drums',['k','sn','cp','ch','oh']):{},ev:[]};MINE2.drums.push(O);return O},
  apply:O=>mineApply('drums',O),store:()=>mine2Store(),tpl:O=>tplOf(O,['k','sn','cp','ch','oh']),
  play:(e)=>{try{const t=ctx.currentTime+.01,v=.5+e[1]*.25,r=S.mineRow||'k';if(r==='k')kick(t,v);else if(r==='sn')snare(t,v);else if(r==='cp')clap(t,v);else hat(t,r==='oh',v)}catch(x){}}},
 perc:{word:'PERCUSSION',rows:[['hi','HIGH'],['lo','LOW'],['sh','SHAKER'],['cb','BELL'],['tb','TAMB']],noLen:1,max:2,def:1,name:e=>VEL3[e[1]],h:e=>(e[1]+1)/3,
  get:()=>{const sp=S.players.perc&&S.players.perc.spec;return sp&&sp.ownN?(MINE2.perc||[]).find(O=>O.n===sp.ownN)||null:null},
  make:from=>{MINE2.perc=MINE2.perc||[];const O={n:'MY PERC '+(MINE2.perc.length+1),rows:from?rowsFrom('perc',['hi','lo','sh','cb','tb']):{},ev:[]};MINE2.perc.push(O);return O},
  apply:O=>mineApply('perc',O),store:()=>mine2Store(),tpl:O=>tplOf(O,['hi','lo','sh','cb','tb'],{tbAll:1}),
  play:(e)=>{try{const t=ctx.currentTime+.01,v=.5+e[1]*.25,r=S.mineRow||'hi';if(r==='hi'||r==='lo')bongo(t,r==='hi',v);else if(r==='sh')shaker(t,v);else if(r==='cb')cowbell(t,v);else tamb(t,v)}catch(x){}}},
 chank:{word:'GUITAR',short:e=>({m:'MUTE',d:'SCR',n:'POP',r:'HALF',R:'RING'})[GL[e[1]]],noLen:1,max:GL.length-1,def:4,name:e=>GLN[GL[e[1]]],h:e=>(e[1]+1)/GL.length,
  get:()=>{const sp=S.players.chank&&S.players.chank.spec;return sp&&sp.ownN?(MINE2.chank||[]).find(O=>O.n===sp.ownN)||null:null},
  make:from=>{MINE2.chank=MINE2.chank||[];const O={n:'MY GUITAR '+(MINE2.chank.length+1),ev:[]};if(from){const pat=regenPat('chank');if(pat)pat.forEach((e,s)=>{if(e&&s<64){const k=GL.indexOf(e.k);if(k>=0)O.ev.push([s,k,1])}})}MINE2.chank.push(O);return O},
  vel:1,apply:O=>mineApply('chank',O),store:()=>mine2Store(),line:O=>{const a=Array(64).fill('.');evLoop(O.ev,O.bars).forEach(([s,k])=>{if(s<64)a[s]=GL[k]});return a.join('')},play:(e,ci)=>{try{chankHit(ctx.currentTime+.01,gtrVoicing(ci),GL[e[1]],false,e[5]!=null?VEL_GAIN[e[5]]/.9:1)}catch(x){}}},
 /* v1.0: string lines span 2 octaves (15 steps), reaching lower than before; step 0 = scale note 2 */
 hstr:{word:'STRING LINE',max:14,def:9,name:e=>{try{return nn(((S.key+SCALE[(2+e[1])%7])%12+12)%12)}catch(x){return ''+e[1]}},h:e=>e[1]/14,
  get:()=>{const sp=S.players.hstr&&S.players.hstr.spec;return sp&&sp.ownN?(MINE2.hstr||[]).find(O=>O.n===sp.ownN)||null:null},
  make:from=>{MINE2.hstr=MINE2.hstr||[];const O={n:'MY STRINGS '+(MINE2.hstr.length+1),ev:[],v:2};if(from){const pat=regenPat('hstr');if(pat)pat.forEach((e,s)=>{if(e&&s<64&&e.t==='line'&&e.i!=null)O.ev.push([s,Math.max(0,Math.min(14,e.i-2)),Math.max(1,Math.min(16,e.len||2))])})}MINE2.hstr.push(O);return O},
  vel:1,apply:O=>mineApply('hstr',O),store:()=>mine2Store(),play:(e,ci)=>{try{hsNote(ctx.currentTime+.01,hsPitch({t:'line',i:2+e[1]},ci),Math.min(.8,e[2]*sd()),false)}catch(x){}}}});
/* the pattern the player makes right now (for START FROM WHAT I HAVE) */
function regenPat(p){try{const P=S.players[p];return P&&P.pat||null}catch(e){return null}}
/* the part settings that play one of your own patterns (also used to draw its MINE card) */
function mineSpec(p,O){const P=S.players[p],W=MINE_W[p];if(p==='bass')return {...(P.spec||{}),style:bassStyle(),own:W.line(O),ownN:O.n};if(W.tpl)return {ownT:W.tpl(O),ownN:O.n};if(p==='chank')return {...(P.spec||{}),own:W.line(O),ownN:O.n,ownVel:evLoop(O.ev,O.bars).filter(e=>e[5]!=null).map(e=>[e[0],e[5]])};
 if(p==='keys')return {...(P.spec||{}),own:W.line(O),ownN:O.n,ownLen:evLoop(O.ev,O.bars).filter(e=>e[2]>1).map(e=>[e[0],e[2]])};if(p==='hstr')return {ownEv:evLoop(O.ev,O.bars).map(e=>e.slice()),ownV:2,ownN:O.n};return {...(P.spec||{}),own:W.line(O),ownN:O.n}}
function mineApply(p,O){const P=S.players[p],W=MINE_W[p];P.mute=false;P.mor=null;P.kept=false;
  P.spec=mineSpec(p,O);if(W.tpl)P.dens=.95;
  S.walk.cur[p]={p,title:O.n,sub:'yours',rs:-1};dropCache(p);regen(p);dirty()}
function mineUse(H){const i=HOOK_LIB.indexOf(H),P=S.players.lead;P.spec={kind:'riff',hook:i,hookN:H.n};P.mute=false;P.mor=null;P.kept=false;S.hookKind='riff';S.kn=S.kn||{};S.kn.lead={...(S.kn.lead||{}),echo:H.echo??.2};
  S.walk.cur.lead={p:'lead',title:H.n,sub:'yours',rs:-1};dropCache('lead');regen('lead');dirty()}
function mineCur(){return MINE_W.lead.get()}
/* the pitch class the bass really plays for a ladder step (same rule as the sequencer) */
/* the chord a bar of this part is played over (the bass stays on the home chord until it follows the chords) */
const mineCi=(p,bar)=>p==='bass'?bassCi(bar):slotAt(bar);
/* with 2 bars per chord a 4-bar line plays twice per progression: the bar label shows both chords */
const mineChordLab=(p,bar)=>chordName(mineCi(p,bar))+(S.chordRate===2&&(p!=='bass'||bassFollows())?' / '+chShort(mineCi(p,bar+4)):'');
function mineBassPc(k,ci){const t=BLAD[k];let m=48+S.key+CH[ci].off+bassOff(t,ci);if(t==='2'||t==='6')m=snap(m);return ((m%12)+12)%12}
function mineWrite(b,p){const W=MINE_W[p],O=W.get();if(O&&S.mineWriting!==p){S.mineWriting=p;try{regen(p)}catch(e){}}
  if(!O){b.append(el('p','','Write your own '+W.word.toLowerCase()+'. Start from the one you hear now, or from nothing.'),
    row(btn('START FROM WHAT I HAVE',()=>{const X=W.make(true);W.store();W.apply(X);if(!S.playing)start();mineSheet(p,'write')},'gold'),btn('START EMPTY',()=>{const X=W.make(false);W.store();W.apply(X);if(!S.playing)start();mineSheet(p,'write')})),row(btn('CLOSE',closeSheet)));return}
  /* v0.228: drums and percussion have one lane per sound; pick the lane, then write it like any other part */
  let rw=null;if(W.rows){rw=W.rows.some(x=>x[0]===S.mineRow)?S.mineRow:W.rows[0][0];O.rows=O.rows||{};O.ev=O.rows[rw]||(O.rows[rw]=[])}
  const NB=O.bars||4,bar=Math.min(S.mineBar||0,NB-1),sel=S.mineStep;S.mineUndo=S.mineUndo||[];
  const at=s=>O.ev.find(e=>e[0]===s),snap=()=>{S.mineUndo.push(JSON.stringify(O.ev));if(S.mineUndo.length>40)S.mineUndo.shift()},redraw=()=>mineSheet(p,'write'),re=()=>{if(rw)O.rows[rw]=O.ev;W.store();W.apply(O)},
   ciAt=s=>mineCi(p,Math.floor(s/16)),hear=s=>{const e=at(s);if(e&&ctx)try{W.play(e,ciAt(s))}catch(x){}};
  const ci=mineCi(p,bar);
  const bottom=()=>{const solo=S.walkSolo===p,lp=S.barLoop!=null;if(lp)S.barLoop=bar;
   b.append(row(btn(solo?'SOLO ON':'SOLO',()=>{ensureAudio();walkSolo(solo?null:p);if(!S.playing)start();redraw()},solo?'on':''),btn(lp?'🔁 BAR '+(bar+1)+' ON':'🔁 THIS BAR',()=>{ensureAudio();S.barLoop=lp?null:bar;if(!S.playing)start();redraw()},lp?'on':''),btn('DONE',()=>{if(S.walkSolo)walkSolo(null);S.barLoop=null;S.mineRec=false;S.mineLive=false;mineWritingEnd();mineNameSheet(p,O)},'gold')))};
  /* v1.0 LIVE: play the part on pads while the groove runs. ● REC writes what you play into this card */
  const liveB=btn(S.mineLive?'✏ GRID':'🎹 LIVE',()=>{ensureAudio();S.mineLive=!S.mineLive;S.mineRec=false;S.mineStep=null;redraw()},'gold');
  if(S.mineLive){b.append(row(liveB,el('span','minepg mlivepos','BAR '+(bar+1)+' · '+mineChordLab(p,bar))));mineLive(b,p,W,O,rw,snap);bottom();return}
  const nav=row(btn('◀',()=>{S.mineBar=(bar+NB-1)%NB;S.mineStep=null;redraw()}),(p==='keys'?(()=>{const x=btn((NB>1?'BAR '+(bar+1)+' / '+NB:'1 BAR')+' · '+mineChordLab(p,bar)+' ▾',()=>{const k=S.chordRate===2?Math.floor(bar/2)%4:bar%4;slotSheet(k,()=>mineSheet('keys','write'))});x.className='minepg mchordb';return x})():el('span','minepg',(NB>1?'BAR '+(bar+1)+' / '+NB:'1 BAR')+' · '+mineChordLab(p,bar))),btn('▶',()=>{S.mineBar=(bar+1)%NB;S.mineStep=null;redraw()}),liveB);nav.classList.add('minenav');b.append(nav);
  const g=el('div','minegrid');for(let k=0;k<16;k++){const s=bar*16+k,e=at(s),hold=!e&&O.ev.find(x=>x[0]<s&&x[0]+x[2]>s&&Math.floor(x[0]/16)===bar);
   const t=el('button','mtile'+(e?' on':'')+(e&&W.vel&&e[5]!=null?' v'+e[5]:'')+(hold?' hold':'')+(sel===s?' sel':'')+(k%4===0?' beat':''));
   if(e){const f=el('i');f.style.height=(15+W.h(e)*80)+'%';t.append(f,el('b','',(W.short||W.name)(e,ci)),...(e[2]>1?[el('small','',e[2]+'')]:[]))}
   if(e&&!W.rows){let y0=null,k0=0,moved=false;t.style.touchAction='none';
    t.addEventListener('pointerdown',ev=>{y0=ev.clientY;k0=e[1];moved=false;try{t.setPointerCapture(ev.pointerId)}catch(x){}});
    t.addEventListener('pointermove',ev=>{if(y0==null)return;const dy=y0-ev.clientY;if(!moved&&Math.abs(dy)<10)return;if(!moved){moved=true;snap();S.mineStep=s}
     const k=Math.max(0,Math.min(W.max,k0+Math.round(dy/16)));if(k!==e[1]){e[1]=k;const lb=t.querySelector('b'),f=t.querySelector('i');if(lb)lb.textContent=W.name(e,ci);if(f)f.style.height=(15+W.h(e)*80)+'%';hear(s)}});
    const end=()=>{if(y0==null)return;y0=null;if(moved){t.dataset.drag='1';re();setTimeout(redraw,0)}};t.addEventListener('pointerup',end);t.addEventListener('pointercancel',end)}
   t.addEventListener('click',()=>{if(t.dataset.drag)return;if(e&&W.rows){snap();O.ev=O.ev.filter(x=>x!==e);if(S.mineStep===s)S.mineStep=null;re();redraw();return}if(e){/* v1.0: first tap selects a note (the note bar edits it), a second tap on it deletes it */if(sel===s){snap();O.ev=O.ev.filter(x=>x!==e);S.mineStep=null;re()}else{S.mineStep=s;hear(s)}}else{snap();const prev=O.ev.filter(x=>x[0]<s).sort((a,c)=>c[0]-a[0])[0];O.ev.push([s,prev?prev[1]:W.def,1]);O.ev.sort((a,c)=>a[0]-c[0]);S.mineStep=s;re();hear(s)}redraw()});g.append(t)}
  b.append(g);
  if(W.rows){b.classList.add('rowsmode');const rr=el('div','frow minerows');W.rows.forEach(([k,l])=>{const x=btn(l,()=>{S.mineRow=k;S.mineStep=null;S.mineUndo=[];redraw()});if(k===rw)x.classList.add('on');if((O.rows[k]||[]).length)x.classList.add('has');rr.append(x)});b.append(rr)}
  const E=sel!=null?at(sel):null,ed=f=>()=>{if(!E)return;snap();f(E);re();hear(E[0]);redraw()};
  if(W.rows)b.append(row(btn('▲ LOUDER',ed(e=>{e[1]=Math.min(W.max,e[1]+1)})),btn('▼ SOFTER',ed(e=>{e[1]=Math.max(0,e[1]-1)}))));
  /* v1.0 melodic parts: one compact row to change the selected note (tap a note to select it) */
  else{/* v1.0 NOTE BAR: every step in one row with its note name for this chord; tap one to set the selected note.
     Parts with more than 11 steps (strings) keep ▲ ▼. Any note can also be dragged up or down on its tile. */
   const lad=W.max<=10;if(lad){b.classList.add('ladmode');const L=el('div','mladder'+(E?'':' nosel'));L.style.setProperty('--n',W.max+1);
    for(let k=0;k<=W.max;k++){const nm=W.name([0,k,1],ci).split(' '),x=el('button',(E&&E[1]===k?'on':'')+(W.spicy&&W.spicy(k,ci)?' spicy':''));x.append(el('b','',nm[0]),...(nm[1]?[el('small','',nm[1])]:[]));
     x.addEventListener('click',()=>{if(!E){toast('Tap a note in the grid first');return}snap();E[1]=k;re();hear(E[0]);redraw()});L.append(x)}b.append(L);
    /* v1.0 STAMPS: on an empty bass bar, one tap fills it with a classic figure (steps: 1 R, 3 the 3rd, 5 the 5th, 7 the 7th, 8 R↑) */
    const GST={'CHIC':[...Array(16).keys()].map(s=>[s,s===4||s===12?4:s===10?2:0,1]),'SCRATCH':[...Array(16).keys()].map(s=>s===4||s===12?[s,1,1,,,3]:[s,1,1]),'OFFBEAT':[[2,4,1],[6,4,1],[10,4,1],[14,4,1]],'PUSH':[[0,4,1,,,3],[2,0,1],[3,0,1],[6,0,1],[7,4,1],[10,0,1],[11,0,1],[14,3,1]]};
    if(!E&&(p==='bass'||p==='chank')&&!O.ev.some(x=>Math.floor(x[0]/16)===bar)){const ST=p==='chank'?GST:{'PUMP':[[0,1,1],[2,1,1],[4,1,1],[6,1,1],[8,1,1],[10,1,1],[12,1,1],[14,1,1]],'OCTAVE':[[0,1,1],[2,8,1],[4,1,1],[6,8,1],[8,1,1],[10,8,1],[12,1,1],[14,8,1]],
      'ROOT-5':[[0,1,3],[4,5,2],[8,1,3],[12,5,2]],'WALK':[[0,1,3],[4,3,3],[8,5,3],[12,7,3]],'OFFBEAT':[[2,1,1],[6,1,1],[10,1,1],[14,1,1]]};
     const sr=row(...Object.entries(ST).map(([n,v])=>btn(n,()=>{snap();O.ev=O.ev.filter(x=>Math.floor(x[0]/16)!==bar).concat(v.map(e=>{const c=e.slice();c[0]=bar*16+e[0];return c}));O.ev.sort((a,c)=>a[0]-c[0]);re();toast(n+' in bar '+(bar+1)+'. Tap any note to change it.');redraw()})));sr.classList.add('mstamps');b.append(sr)}
    else b.append(el('p','minehint',p==='chank'?(E?'MUTE chick · SCRATCH scrape · POP top note · HALF short chord · RING full chord. VEL: how hard.':'Tap a square for a stroke.'):p==='keys'?(E?'SOFT · MID · HARD: how hard it plays. LONG holds the chord.':'Tap a square for a chord hit. Tap the bar name to change its chord.'):E?'Tap a step above to change it. Tap the note again to delete.':'Tap a square to add a note.'))}
   const r=row(...(lad?[]:[btn('▲',ed(e=>{e[1]=Math.min(W.max,e[1]+1)}),'gold'),btn('▼',ed(e=>{e[1]=Math.max(0,e[1]-1)}),'gold')]),...(W.noLen?[]:[btn('LONG',ed(e=>{e[2]=Math.min(16,e[2]*2)})),btn('SHORT',ed(e=>{e[2]=Math.max(1,e[2]>>1)}))]),...(W.vel?[btn(E?VEL_NAME[E[5]??2]:'VEL',ed(e=>{e[5]=((e[5]??2)+1)%4}),E&&E[5]!=null&&E[5]!==2?'on':'')]:[]),btn('DELETE',()=>{if(!E)return;snap();O.ev=O.ev.filter(x=>x!==E);S.mineStep=null;re();redraw()}));r.classList.add('mtools');if(!E)r.classList.add('nosel');b.append(r)}
  const undoB=btn('UNDO',()=>{const u=S.mineUndo.pop();if(u){O.ev=JSON.parse(u);re();redraw()}}),clrB=btn('CLEAR BAR',()=>{snap();O.ev=O.ev.filter(x=>Math.floor(x[0]/16)!==bar);S.mineStep=null;re();redraw()});
  /* v0.219: copy a bar: COPY, go to another bar with ◀ ▶, PASTE. TO ALL fills the other three bars with this one */
  const inBar=k=>O.ev.filter(x=>Math.floor(x[0]/16)===k),put=k=>{O.ev=O.ev.filter(x=>Math.floor(x[0]/16)!==k).concat(S.mineClip.map(([s,c,l])=>[k*16+s,c,l]));O.ev.sort((a,c)=>a[0]-c[0])},clip=S.mineClip&&S.mineClipP===p;
  const tools=[btn('COPY',()=>{S.mineClip=inBar(bar).map(([s,c,l])=>[s-bar*16,c,l]);S.mineClipP=p;S.mineClipB=bar;toast('Bar '+(bar+1)+' copied. Go to another bar and tap PASTE.');redraw()}),
   btn(clip?'PASTE ◂'+(S.mineClipB+1):'PASTE',()=>{if(!clip){toast('COPY a bar first');return}snap();put(bar);S.mineStep=null;re();redraw()},clip?'on':''),
   btn('TO ALL BARS',()=>{snap();S.mineClip=inBar(bar).map(([s,c,l])=>[s-bar*16,c,l]);S.mineClipP=p;S.mineClipB=bar;[...Array(O.bars||4).keys()].forEach(k=>{if(k!==bar)put(k)});re();toast('Bar '+(bar+1)+' copied to the other bars.');redraw()})];
  /* beat grids: UNDO, CLEAR, COPY, PASTE and TO ALL in one row; melodic parts keep two rows */
  /* v1.0: LENGTH: 4, 2 or 1 bar; a shorter line repeats (the notes in later bars are kept, just not played) */
  const lenB=btn(NB===1?'1 BAR':NB+' BARS',()=>{snap();O.bars=NB===4?2:NB===2?1:4;if(O.bars===4)delete O.bars;S.mineStep=null;re();toast(O.bars?'Your line is now '+O.bars+(O.bars===1?' bar':' bars')+' long and repeats.':'Your line is 4 bars long again.');redraw()},NB<4?'on':'');
  {clrB.textContent='CLEAR';tools[2].textContent='TO ALL';const r=row(undoB,clrB,tools[0],tools[1],tools[2],lenB);r.classList.add('mtools6');r.classList.add('mtools');b.append(r)}
  /* v1.0: SOLO hears only the part you are writing; DONE turns it off again */
  bottom()}
/* v1.0 LIVE pads for the writer. The step under the playhead is where a note lands (rounded to the nearest 16th).
   REC: every pass adds what you play (overdub). Hold ERASE: notes the playhead passes are wiped. UNDO PASS: back one round. */
function mineLiveStep(){if(!S.playing||!ctx||S.ui.s==null||S.ui.s<0)return null;let s=S.ui.s+Math.round((ctx.currentTime-S.ui.t)/sd());
  if(S.barLoop!=null){const b0=S.barLoop*16;s=b0+((s-b0)%16+16)%16}return (s%64+64)%64}
function mineLive(b,p,W,O,rw,snap){const rows=W.rows,keys=rows?rows.map(x=>x[0]):[...Array(W.max+1).keys()],cols=keys.length<=5?keys.length:keys.length===8||keys.length===11?4:5;
  const all=()=>rows?Object.values(O.rows||{}).flat():O.ev,commit=()=>{if(rows)O.ev=O.rows[rw]||[];W.store();W.apply(O);paint()};
  const lane=el('div','mlane');for(let i=0;i<64;i++)lane.append(el('i'));b.append(lane);
  const LL=()=>(O.bars||4)*16,paint=()=>{const on=new Set(evLoop(all(),O.bars).map(e=>e[0]));[...lane.children].forEach((c,i)=>c.classList.toggle('on',on.has(i)))};paint();
  /* high notes on the top row, like a keyboard turned on its side; drum pads keep their order */
  let order=keys.slice();if(!rows){const ch=[];for(let i=0;i<order.length;i+=cols)ch.push(order.slice(i,i+cols));order=ch.reverse().flatMap(r=>r.length<cols?[...r,...Array(cols-r.length).fill(null)]:r)}
  const pads=el('div','mpads');pads.style.setProperty('--c',cols);let held=null,lastPass=null,lastCi=-1;
  const passId=()=>Math.floor(S.abs/(S.barLoop!=null?16:64)),undoSnap=()=>JSON.stringify({ev:O.ev,rows:O.rows||null});
  S.mineLiveUndo=S.mineLiveUndo&&S.mineLiveUndo.o===O?S.mineLiveUndo:{o:O,st:[]};const U=S.mineLiveUndo.st;
  const label=(k,ci)=>rows?rows.find(x=>x[0]===k)[1]:W.name([0,k,1],ci);
  order.forEach(k=>{if(k==null){pads.append(el('span'));return}const x=el('button','mpad');x.dataset.k=k;x.textContent=label(k,mineCi(p,0));
   x.addEventListener('pointerdown',ev=>{ev.preventDefault();ensureAudio();try{x.setPointerCapture(ev.pointerId)}catch(e){}x.classList.add('hit');
    let st=mineLiveStep();if(st!=null)st%=LL();const ci=mineCi(p,Math.floor((st==null?0:st)/16));
    if(rows){S.mineRow=k;try{W.play([0,2,1])}catch(e){}}else try{W.play([0,k,4],ci)}catch(e){}
    held={x,t:ctx.currentTime,e:null};if(!S.mineRec||st==null)return;
    if(lastPass!==passId()){lastPass=passId();U.push(undoSnap());if(U.length>30)U.shift()}
    if(rows){O.rows=O.rows||{};O.rows[k]=(O.rows[k]||[]).filter(e=>e[0]!==st).concat([[st,2,1]]).sort((a,c)=>a[0]-c[0])}
    else{const e=[st,k,1];O.ev=O.ev.filter(q=>q[0]!==st).concat([e]).sort((a,c)=>a[0]-c[0]);held.e=e}commit()});
   const up=()=>{x.classList.remove('hit');if(!held||held.x!==x)return;const h=held;held=null;
    if(h.e&&!W.noLen){h.e[2]=Math.max(1,Math.min(16,Math.round((ctx.currentTime-h.t)/sd())));commit()}};
   x.addEventListener('pointerup',up);x.addEventListener('pointercancel',up);pads.append(x)});b.append(pads);
  const rec=btn(S.mineRec?'● REC ON':'● REC',()=>{ensureAudio();S.mineRec=!S.mineRec;lastPass=null;if(S.mineRec&&!S.playing)start();rec.classList.toggle('on',S.mineRec);rec.textContent=S.mineRec?'● REC ON':'● REC'},'prec'+(S.mineRec?' on':''));
  let erasing=false,lastEr=-1;const er=btn('HOLD ERASE',()=>{});er.className='perase';
  er.addEventListener('pointerdown',ev=>{ev.preventDefault();ensureAudio();if(!S.playing)start();erasing=true;lastEr=-1;er.classList.add('on');U.push(undoSnap())});
  const erOff=()=>{erasing=false;er.classList.remove('on')};er.addEventListener('pointerup',erOff);er.addEventListener('pointercancel',erOff);er.addEventListener('pointerleave',erOff);
  const un=btn('UNDO PASS',()=>{const u=U.pop();if(!u){toast('Nothing to undo yet');return}const j=JSON.parse(u);O.ev=j.ev;if(j.rows)O.rows=j.rows;if(rows)O.rows[rw]=O.rows[rw]||[];commit();toast('Last pass undone')});
  const r=row(rec,er,un);r.classList.add('mlivectl');b.append(r);
  const hint=el('p','minehint',S.mineRec?'Recording: every round adds what you play.':'Tap ● REC, then play the pads. Hold ERASE to wipe.');b.append(hint);rec.addEventListener('click',()=>{hint.textContent=S.mineRec?'Recording: every round adds what you play.':'Tap ● REC, then play the pads. Hold ERASE to wipe.'});
  const pos=b.querySelector('.mlivepos');
  /* playhead, chord names on the pads, and ERASE follow the groove while this screen is open */
  const tick=()=>{if(!document.body.contains(lane))return;const st=mineLiveStep();[...lane.children].forEach((c,i)=>c.classList.toggle('ph',i===st));
   if(st!=null){const bi=Math.floor(st/16),ci=mineCi(p,bi);if(ci!==lastCi){lastCi=ci;if(pos)pos.textContent='BAR '+(bi+1)+' · '+mineChordLab(p,bi);if(!rows)[...pads.querySelectorAll('.mpad')].forEach(c=>c.textContent=label(+c.dataset.k,ci))}
    if(erasing&&st!==lastEr){lastEr=st;const se=st%LL();const n=all().length;if(rows)Object.keys(O.rows||{}).forEach(k=>O.rows[k]=O.rows[k].filter(e=>e[0]!==se));else O.ev=O.ev.filter(e=>e[0]!==se);if(all().length!==n)commit()}}
   requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* v0.217: name your card when you are done (names must be unique per layer) */
function mineNameSheet(p,O){sheet(b=>{const W=MINE_W[p],inp=el('input');inp.className='sname';inp.maxLength=28;inp.value=O.n;const ask=el('div','');
  b.append(el('h2','','NAME YOUR '+W.word),el('p','','This name shows on the card, in MINE → PICK and in the LIBRARY.'),inp,ask,
   row(btn('SAVE',()=>{const n=inp.value.trim()||O.n,taken=mineOwn(p).filter(q=>q!==O).map(q=>q.n);if(taken.includes(n)){ask.textContent='There is already one called "'+n+'". Pick another name.';return}
    mineRename(p,O,n);W.store();closeSheet();refreshWalk();sgtSay('"'+n+'" is saved. Find it under MINE → PICK, or in the LIBRARY.')},'gold'),btn('BACK',()=>mineSheet(p,'write'))));setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},50)})}
