/* ---------- ARRANGEMENT PACKS (v0.160) ----------
   The last card pick of the walk. A pack decides how the song moves between its blocks:
   - fill:  what the drums play at the end of a block (and in a mid-block fill)
   - build: what happens in the last bars before the song goes UP (more parts, the hook, the peak)
   - drop:  how the new, bigger block lands
   - down:  what happens on the last beat before the song goes DOWN (into a break or the outro)
   - brk:   what the BREAK block is made of
   - form:  the song's length and order of blocks (SONG_FORMS)
   - sig:   an optional signature move (keyUp: the peak jumps up a whole tone the second time round)
   Without a pack, the v0.151 transitions (riser up, gap down) stay as they were. */
/* v0.229 SONG LENGTH: separate from the pack. 8 forms from a radio edit to a 12-minute DJ cut (blocks of 8 bars; minutes depend on the tempo) */
const SONG_FORMS={
 radio:[0,8,2,4,3,4,5,6,6,4,7],
 club:[0,0,1,8,2,3,4,4,5,5,6,6,3,4,6,7,7],
 classic:[0,0,1,1,8,8,2,2,3,3,4,4,5,6,6,3,3,6,6,7,7],
 extended:[0,0,0,1,1,1,8,8,2,2,2,3,3,4,4,5,5,6,6,3,3,6,6,6,7,7,7],
 dj:[0,0,0,0,1,1,8,8,2,2,3,3,4,4,5,5,6,6,3,3,4,6,6,2,1,1,0,0,0,0],
 twobreak:[0,0,1,1,8,8,2,2,3,3,4,4,5,5,6,6,2,2,3,3,4,4,5,5,6,6,6,3,3,1,1,7,7,7],
 hypnotic:[0,0,0,1,1,1,1,8,8,2,2,2,2,3,3,3,3,4,4,5,5,5,6,6,6,3,3,3,2,2,1,1,1,0,0,0,7,7],
 djcut:[0,0,0,0,1,1,1,1,8,8,8,2,2,2,2,3,3,3,3,4,4,4,5,5,5,6,6,6,6,3,3,3,4,4,6,6,2,2,1,1,1,0,0,0,0],
 long:[0,0,0,1,1,1,8,8,2,2,2,3,3,4,4,5,5,6,6,3,3,6,6,6,7,7,7],short:[0,1,8,2,3,4,4,5,6,6,3,6,7]};
const FORMS=[['radio','RADIO EDIT','straight to the hook, one break'],['club','CLUB EDIT','short intro, one break, two peaks'],['classic','CLASSIC','the full disco story'],['extended','EXTENDED','longer grooves before every change'],
 ['dj','DJ EDIT','long beat-only intro and outro to mix in and out'],['twobreak','TWO BREAKS','the whole story twice, with two breakdowns'],['hypnotic','HYPNOTIC','long, slow-moving grooves, French-house style'],['djcut','DJ CUT','the long version: about 12 minutes at club tempo']];
const FORM_NAME={radio:'radio edit',club:'club edit',classic:'classic',extended:'extended',dj:'DJ edit',twobreak:'two breaks',hypnotic:'hypnotic',djcut:'DJ cut',long:'extended',short:'radio edit'};
const formOf=()=>SONG_FORMS[S.form]?S.form:'classic';
const formMins=k=>{const n=SONG_FORMS[k].length*8*4*60/(S.bpm||120);return Math.floor(n/60)+':'+String(Math.round(n%60)).padStart(2,'0')};
function formSheet(){sheet(b=>{b.append(el('h2','','SONG LENGTH'),el('p','','How long AUTO plays your song. Times are at '+S.bpm+' BPM.'));const L=el('div','liblist');
  FORMS.forEach(([k,n,d])=>{const x=el('button','libname'+(formOf()===k?' sel':''));x.append(el('b','',n+' · '+formMins(k)),el('small','',d));x.addEventListener('click',()=>{S.form=k;S.songPos=Math.max(0,SONG_FORMS[k].indexOf(S.blk));saveSoon();try{refresh()}catch(e){}closeSheet();toast(n+': '+formMins(k))});L.append(x)});
  b.append(L,row(btn('CLOSE',closeSheet)))})}
const BRK_PARTS={discoBreak:['drums','perc','bass'],sequencer:['perc','bass','lead'],beatless:['keys','hstr'],chordsOnly:['keys'],percBass:['perc','bass'],
 congaBreak:['perc'],bassAlone:['bass','perc']};
const PACKS=[
 {id:'philly',n:'PHILLY STRINGS',d:'classic disco: tom rolls, string runs, a key change at the end',fill:['tom','pickup','clapRoll'],build:['strRun','riser','crash4'],drop:['stab','crash','clapStack'],down:['gap','dub'],mid:['thin','none'],brk:'discoBreak',form:'classic',sig:'keyUp'},
 {id:'munich',n:'MUNICH MACHINE',d:'space disco: the filter opens, the kick drops out, the bass falls an octave',fill:['laser','snareRoll'],build:['sweepUp','kickDrop','stripDown'],drop:['octDrop','crash'],down:['powerDown','gap','thinOut'],mid:['kickDrop','hatsOnly'],brk:'sequencer',form:'long'},
 {id:'paris',n:'PARIS FILTER',d:'French house: everything behind a filter that opens, stutter drops',fill:['pickup','hatRoll'],build:['sweepUp','hookTease','lighten'],drop:['filterSlam','clapStack'],down:['stutter','gap'],mid:['kickDrop','thin'],brk:'chordsOnly',form:'dj'},
 {id:'garage',n:'NIGHT GARAGE',d:'deep house: hat and clap rolls, a sub boom on the drop',fill:['hatRoll','clapRoll','rimRoll'],build:['snareBuild','revSnare','lighten'],drop:['boom','crash'],down:['gap','thinOut'],mid:['thin','hatsOnly'],brk:'chordsOnly',form:'classic'},
 {id:'balearic',n:'COSMIC BALEARIC',d:'slow and spacey: reverb swells, power-downs, beatless breaks',fill:['conga','cowbell'],build:['washBuild','stringSwell','halfTime'],drop:['crash','filterSlam'],down:['powerDown','dub'],mid:['halfTime','none'],brk:'beatless',form:'long'},
 {id:'rink',n:'ROLLER RINK',d:'funky boogie: tom fills, clap rolls, short and bouncy',fill:['tom','clapRoll','cowbell'],build:['snareBuild','revSnare'],drop:['crash','stab','clapStack'],down:['gap'],mid:['none','thin'],brk:'discoBreak',form:'short'},
 {id:'italo',n:'ITALO NIGHTS',d:'lasers and risers, the bass drops an octave on the peak',fill:['laser','tom'],build:['riser','sweepUp','hookTease'],drop:['octDrop','crash'],down:['gap','powerDown'],mid:['kickDrop','none'],brk:'sequencer',form:'classic'},
 {id:'jack',n:'WAREHOUSE JACK',d:'raw house: kick rolls, kick drops, a sub boom in the silence',fill:['kickRoll','clapRoll','rimRoll'],build:['kickDrop','snareBuild','stripDown'],drop:['boom','clapStack'],down:['gap','thinOut'],mid:['kickDrop','hatsOnly','thin'],brk:'percBass',form:'dj'},
 {id:'dub',n:'DUB DISCO',d:'echo throws everywhere, long and hypnotic',fill:['conga','pickup','rimRoll'],build:['washBuild','halfTime'],drop:['crash','voxHit'],down:['dub'],mid:['halfTime','hatsOnly'],brk:'percBass',form:'long'},
 {id:'mirror',n:'MIRRORBALL',d:'big disco: string runs, stabs, crashes and a key change',fill:['tom','clapRoll'],build:['strRun','revSnare','crash4'],drop:['stab','clapStack'],down:['gap'],mid:['none','thin'],brk:'discoBreak',form:'classic',sig:'keyUp'},
 {id:'odyssey',n:'SPACE ODYSSEY',d:'risers and reverb, sub booms, power-downs into nothing',fill:['laser','conga'],build:['riser','washBuild','stringSwell'],drop:['boom','crash'],down:['powerDown'],mid:['halfTime','kickDrop'],brk:'beatless',form:'long'},
 {id:'minimal',n:'MINIMAL DISCO',d:'techy and tight: kick rolls, filter slams, stutters',fill:['hatRoll','kickRoll','rimRoll'],build:['kickDrop','sweepUp','stripDown'],drop:['filterSlam'],down:['stutter','gap','thinOut'],mid:['kickDrop','hatsOnly','thin'],brk:'percBass',form:'dj'},
 {id:'gospel',n:'GOSPEL HOUSE',d:'clap rolls, string runs, big stabs and a key change',fill:['clapRoll','pickup'],build:['snareBuild','strRun','crash4'],drop:['stab','crash','voxHit'],down:['gap'],mid:['thin','none'],brk:'chordsOnly',form:'classic',sig:'keyUp'},
 {id:'afro',n:'AFRO COSMIC',d:'conga fills, percussion breaks, dub throws',fill:['conga','tom','cowbell'],build:['washBuild','snareBuild','lighten'],drop:['crash','voxHit'],down:['dub'],mid:['hatsOnly','halfTime'],brk:'congaBreak',form:'long'},
 {id:'radio',n:'RADIO EDIT',d:'short and to the point: pickups, risers, crashes',fill:['pickup','tom'],build:['riser','hookTease'],drop:['crash','clapStack'],down:['gap'],mid:['none'],brk:'discoBreak',form:'short'},
 {id:'tape',n:'TAPE DISCO',d:'lo-fi: power-downs, stutters, reverb swells',fill:['pickup','conga'],build:['washBuild','halfTime','lighten'],drop:['filterSlam','crash'],down:['powerDown','stutter'],mid:['halfTime','thin'],brk:'bassAlone',form:'classic'}];
const PACK_BY=Object.fromEntries(PACKS.map(p=>[p.id,p]));
const curPack=()=>S.pack&&PACK_BY[S.pack]||null;
const songOrder=()=>repOrder(SONG_FORMS[formOf()]);
const BUILD_NAME={crash4:'crash on every beat',lighten:'the beat thins out',stripDown:'stripped to the hats',halfTime:'half time',hookTease:'hook teased behind a filter',stringSwell:'string swell',strRun:'string run',riser:'riser',sweepUp:'filter opens',kickDrop:'kick drop',snareBuild:'snare roll',revSnare:'reverse snare',washBuild:'reverb swell'};
const DROP_NAME={clapStack:'clap stack',voxHit:'vocal hit',stab:'string stab',crash:'crash',octDrop:'bass octave down',filterSlam:'filter slam',boom:'sub boom'};

/* plan time: a pack swaps the block's built-in end fills for its own, and remakes the BREAK */
function packPlan(P,k,v){const pk=curPack();if(!pk)return;const r=rng(k*61+v*17+pk.id.length);
  if(k===5&&BRK_PARTS[pk.brk]){P.forEach(b=>{b.parts=BRK_PARTS[pk.brk].slice();if(pk.brk==='sequencer')b.hook=true;if(pk.brk==='beatless')b.strings=b.strings||'swell'})}
  /* v0.221: inside the long groove blocks the beat breathes: a bar with no kick, a thinner bar, hats only or half time */
  if([2,3,4,6].includes(k)&&pk.mid){const mv=pk.mid[Math.floor(r()*pk.mid.length)],bar=r()<.5?3:5;if(mv!=='none'&&P[bar]&&P[bar].parts.includes('drums')&&!P[bar].tomFill){if(mv==='kickDrop')P[bar].noKick=true;else P[bar][mv]=true}}
  P.forEach(b=>{if(b.tomFill&&b.parts.includes('drums')){const f=pk.fill[Math.floor(r()*pk.fill.length)];b.tomFill=f==='tom';if(f==='snareRoll')b.roll=.7;else if(f!=='tom')b.fill=f}})}
/* the song goes UP: the build lands on the bars before the switch (decided 4 bars ahead), the drop on bar 1 of the new block */
function packBuild(pk,b,r){const id=pk.build[Math.floor(r()*pk.build.length)],P=S.plan;if(!P)return;const at=i=>i===S.pbar?b:P[i];
  const own=S.plan[0]&&blkSet(BLOCKS[S.plan[0].blk].id).build;if(own&&own!=='auto'){S.landDrop=pk.drop[Math.floor(r()*pk.drop.length)];S.lastBuild=own;return}/* v0.231: the block's own BUILD-UP choice wins */
  applyBuild(id,at);
  S.landDrop=pk.drop[Math.floor(r()*pk.drop.length)];S.lastBuild=id}
/* the song goes DOWN: something happens on the last beat */
function packDown(pk,b,r){const id=pk.down[Math.floor(r()*pk.down.length)],P=S.plan,B=S.pbar===7?b:P[7];if(!B)return;
  B.tomFill=false;B.fill=null;if(id==='gap')B.hush=true;else if(id==='dub'){B.hush=true;B.dub=true}else if(id==='powerDown')B.powerDown=true;else if(id==='stutter')B.stutter=true;else if(id==='thinOut'){B.thin=true;B.noKick=true}}
/* bar 1 of the new block */
function packLand(id,P){const b=P[0];if(!b)return;
  if(id==='crash')b.crash=true;else if(id==='stab'){b.stab=true;b.crash=true}else if(id==='boom'){b.boom=true;b.crash=true}
  else if(id==='clapStack'){b.crash=true;b.clapStack=true}else if(id==='voxHit'){b.crash=true;b.voxHit=true}else if(id==='octDrop'){b.crash=true;P[0].bassOct=-12;if(P[1])P[1].bassOct=-12}else if(id==='filterSlam'){b.sweep=.3}}
/* the signature key change: up a whole tone from the second peak on, back down for the outro and when you stop */
function keyLift(on){const want=on?2:0;if((S.keyLift||0)===want)return;S.key=(S.key-(S.keyLift||0)+want+12)%12;S.keyLift=want;applyScale()}

/* ---------- the sounds of the moves ---------- */
/* a sine boom that bends down: the deep-house drop */
function subBoom(t){const o=osc('sine',58,t),g=G(0);o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(31,t+1.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+1.4);
  o.connect(g).connect(M.cut||M.drums);o.start(t);o.stop(t+1.5)}
/* power-down: the whole mix slides dark and quiet over the last beat, like a tape machine switched off */
function powerDown(t,dur){if(!M.out)return;M.sweepLP.frequency.cancelScheduledValues(t);M.sweepLP.frequency.setValueAtTime(16000,t);M.sweepLP.frequency.exponentialRampToValueAtTime(140,t+dur);
  const g=M.out.gain;g.cancelScheduledValues(t);g.setValueAtTime(1,t);g.linearRampToValueAtTime(.12,t+dur);g.setValueAtTime(1,t+dur+.004)}
/* stutter: the whole mix chopped in 32nds on the last beat */
function gateChop(t,dur){if(!M.out)return;const g=M.out.gain,n=8,s=dur/n;g.cancelScheduledValues(t);for(let i=0;i<n;i++){g.setValueAtTime(1,t+i*s);g.setValueAtTime(.06,t+i*s+s*.5)}g.setValueAtTime(1,t+dur+.002)}
/* reverb swell: the room send rises over the build and falls back on the drop */
function washBuild(t,dur){if(!M.roomSend)return;const g=M.roomSend.gain,base=M.roomBase??(M.roomBase=g.value);g.cancelScheduledValues(t);g.setValueAtTime(base,t);g.linearRampToValueAtTime(Math.min(.9,base+.5),t+dur);g.setTargetAtTime(base,t+dur,.35)}
/* a string run up the scale on the last two beats */
function strRun(t,d){const base=pcNear(S.key,64);for(let j=0;j<8;j++){const i=7+j,m=base+SCALE[i%7]+12*Math.floor(i/7)-12;hsNote(t+(8+j)*d,m,d*.95,0)}}
/* the drum fills */
function packFill(f,t,bs,d){const k=bs-12;if(bs<10)return;
  if(f==='conga'){bongo(t,bs%2===0,.5+.05*(bs-10));return}if(k<0)return;
  if(f==='pickup')snare(t,.45+.14*k);else if(f==='hatRoll'){hat(t,false,.5+.1*k);hat(t+d/2,false,.45+.1*k)}else if(f==='clapRoll')clap(t,.4+.11*k);
  else if(f==='laser'){if(k%2===0)pew(t)}else if(f==='kickRoll')kick(t,.5+.1*k);else if(f==='cowbell'){if(k%2===0)cowbell(t,.6+.1*k)}else if(f==='rimRoll')hit('rim',t,.3+.1*k,-.15,M.drums)}

/* ---------- the PACK step of the walk: four cards, each a pack ---------- */
function dealPacks(){const cur=curPack(),pool=PACKS.filter(p=>p!==cur),out=cur?[cur]:[];while(out.length<5&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return out.map(p=>({p:'pack',pk:p.id,title:p.n,sub:p.d,rs:rint()}))}
/* the pack card preview: the song as bars (taller = more playing), the story as a gold line (higher = brighter, wider or fuller), and one line of text */
function storyAt(st,pr,blk){if(st==='brighten')return pr;if(st==='openMix')return blk===7?.35:Math.min(1,pr*2.5);if(st==='strings')return pr;if(st==='creep')return Math.min(1,pr*1.6);if(st==='space')return pr;return .7+.3*pr}
function packPrev(c){const p=PACK_BY[c.pk],st=PACK_STORY[p.id],F=SONG_FORMS[formOf()],n=F.length,W=100,H=30,box=el('span','wprev pstory');
  let svg='<svg viewBox="0 0 '+W+' '+(H+2)+'" preserveAspectRatio="none" aria-hidden="true">';
  F.forEach((k,i)=>{const h=Math.max(2,blockEnergy(k)/7*(H-6));svg+='<rect x="'+(i*W/n+.4).toFixed(2)+'" y="'+(H-h).toFixed(1)+'" width="'+(W/n-.8).toFixed(2)+'" height="'+h.toFixed(1)+'" fill="rgba(243,230,208,'+(k===5?.12:.22)+')"/>'});
  let d='';F.forEach((k,i)=>{const x=(i+.5)*W/n,y=H-2-storyAt(st,n>1?i/(n-1):0,k)*(H-6);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)});
  svg+='<path d="'+d+'" fill="none" stroke="#e8c547" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  box.innerHTML=svg;box.append(el('small','',STORY_NAME[st]+' · '+BUILD_NAME[p.build[0]]+' → '+DROP_NAME[p.drop[0]]));return box}
const PACK_ERA={munich:'space',italo:'space',odyssey:'space',balearic:'space',afro:'space',paris:'house',garage:'house',jack:'house',minimal:'house',gospel:'house'};
/* tempo per pack, from the Underground Disco doc: disco house 120-128, nu-disco ~121, Paris/filter house 111-125,
   Munich-style machine disco ~126, boogie 100-115, loose disco 110-118, cosmic slower (~96-108) */
const PACK_BPM={philly:116,munich:126,paris:120,garage:122,balearic:108,rink:112,italo:121,jack:124,dub:112,mirror:118,odyssey:104,minimal:124,gospel:122,afro:116,radio:120,tape:110};
function pickPack(c){ensureAudio();if(S.playing){stop();S.tasterResume=1}S.pack=c.pk;/* v0.227: each pack brings its own pump (house packs breathe more, classic disco less); you can still change PUMP on the KEY step */if(PACK_PUMP[c.pk]!=null&&!S.pumpSet)S.pump=PACK_PUMP[c.pk];S.era=PACK_ERA[c.pk]||'disco';if(PACK_BPM[c.pk]&&!S.bpmSet){S.bpm=PACK_BPM[c.pk];setTempoNodes();if(typeof refresh==='function')refresh()}S.walk.cur.pack=c;const p=PACK_BY[c.pk],t=ctx.currentTime+.05;
  packTaster(p);
  sgtSay(rnd(SGT.pack.ok)+' '+p.n.charAt(0)+p.n.slice(1).toLowerCase()+': '+p.d+'. Hear it all in the TRACK step.');refreshWalk();saveSoon()}

/* v0.221 TASTER: every pack sounds different. Two bars at the pack's tempo: its build with its fill, then its drop and one bar of groove */
function packTaster(p){if(!ctx)return;const d=60/(PACK_BPM[p.id]||S.bpm)/4,t0=ctx.currentTime+.08,b1=t0,b2=t0+16*d,bld=p.build[0],dr=p.drop[0],fl=p.fill[0],ci=S.slots[0],ci2=S.slots[1]??S.slots[0];
  const thin=bld==='lighten'||bld==='stripDown',noK=bld==='kickDrop'||bld==='stripDown',half=bld==='halfTime';
  for(let s=0;s<16;s++){const t=b1+s*d;if(s%4===0&&!noK&&!(half&&s%8))kick(t,.9);if(s%4===2)hat(t,false,.5);if(!thin&&!half&&(s===4||s===12))clap(t,.7);if(half&&s===8)snare(t,.8);
   if(s>=10)packFill(fl,t,s,d);if(bld==='crash4'&&s>=8&&s%4===0)crash(t,.5);if(bld==='snareBuild'&&s>=8)snare(t,.25+.05*(s-8));if(bld==='hookTease'&&s%4===0)try{leadNote(t,chordTone(ci,s/4%3+4,50),d*2,false,{})}catch(e){}}
  if(bld==='riser'||bld==='stripDown')riser(b1+8*d,b2);if(bld==='revSnare')revSnare(b2,.9);if(bld==='strRun')strRun(b1,d);if(bld==='washBuild')washBuild(b1,16*d);if(bld==='stringSwell')try{chordNotes(ci,62).forEach(m=>hsNote(b1+4*d,m,12*d,0))}catch(e){}
  if(bld==='sweepUp'&&M.sweepLP){M.sweepLP.frequency.cancelScheduledValues(b1);M.sweepLP.frequency.setValueAtTime(500,b1);M.sweepLP.frequency.exponentialRampToValueAtTime(18000,b2)}
  if(dr==='filterSlam'&&M.sweepLP){M.sweepLP.frequency.setValueAtTime(700,b2);M.sweepLP.frequency.exponentialRampToValueAtTime(18000,b2+8*d)}
  crash(b2,.9);if(dr==='boom')subBoom(b2);if(dr==='stab')stringStab(b2,ci);if(dr==='clapStack'){clap(b2,1);clap(b2+.011,.8);clap(b2+.024,.6)}if(dr==='voxHit'){const k=S.vox.findIndex(q=>q.buf);if(k>=0)playVox(k,b2)}
  const root=bassRoot(ci)+(dr==='octDrop'?-12:0);
  for(let s=0;s<16;s++){const t=b2+s*d;if(s%4===0)kick(t,1);if(s%4===2)hat(t,true,.45);else hat(t,false,.35);if(s===4||s===12)clap(t,.8);
   if([0,3,6,8,10,14].includes(s))try{bassNote(t,root+(s===6||s===14?12:0)-(dr==='octDrop'?0:0),d*1.6,{v:.9})}catch(e){}
   if(s===2||s===10)try{keysNote(t,chordNotes(s<8?ci:ci2,55),d*1.5,{})}catch(e){}}
  if(S.tasterResume){S.tasterResume=0;setTimeout(()=>{if(!S.playing)start()},(32*d+.3)*1000)}}

const PACK_PUMP={philly:.12,mirror:.12,gospel:.22,rink:.18,radio:.25,munich:.3,italo:.3,odyssey:.2,balearic:.12,afro:.2,dub:.22,tape:.25,paris:.55,garage:.35,jack:.42,minimal:.45};

/* v0.231: the build-up moves, shared by the packs and the block settings */
function applyBuild(id,at){

  if(id==='riser'){at(6).riser=2}
  else if(id==='revSnare'){at(7).revIn=true;at(6).riser=at(6).riser||2}
  else if(id==='sweepUp'){for(let i=4;i<8;i++)at(i).sweep=Math.min(at(i).sweep,.42+.14*(i-4))}
  else if(id==='strRun'){at(7).strRun=true}
  else if(id==='snareBuild'){at(6).roll=.45;at(7).roll=.95;at(7).tomFill=false;at(7).fill=null}
  else if(id==='kickDrop'){at(6).noKick=true;at(7).noKick=true}
  else if(id==='washBuild'){at(6).wash=2}
  /* v0.221 */else if(id==='crash4'){at(7).crash4=true;at(6).roll=at(6).roll||.35}
  else if(id==='lighten'){at(4).thin=at(5).thin=true;at(6).thin=at(7).thin=true;at(7).noKick=true}
  else if(id==='stripDown'){at(5).thin=true;at(6).hatsOnly=at(7).hatsOnly=true;at(6).riser=at(6).riser||2}
  else if(id==='halfTime'){at(6).halfTime=at(7).halfTime=true}
  else if(id==='hookTease'){for(let i=4;i<8;i++){at(i).hook=true;at(i).sweep=Math.min(at(i).sweep,.38+.12*(i-4))}}
  else if(id==='stringSwell'){at(6).strings=at(7).strings='swell'}
}
