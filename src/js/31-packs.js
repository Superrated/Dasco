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
const SONG_FORMS={
 classic:[0,0,1,1,8,8,2,2,3,3,4,4,5,6,6,3,3,6,6,7,7],
 long:[0,0,0,1,1,1,8,8,2,2,2,3,3,4,4,5,5,6,6,3,3,6,6,6,7,7,7],
 short:[0,1,8,2,3,4,4,5,6,6,3,6,7],
 dj:[0,0,0,0,1,1,8,2,2,3,4,4,5,6,6,3,3,6,6,1,1,0,0]};
const FORM_NAME={classic:'about 5 min',long:'long, about 7 min',short:'short, about 3 min',dj:'DJ intro and outro'};
const BRK_PARTS={discoBreak:['drums','perc','bass'],sequencer:['perc','bass','lead'],beatless:['keys','hstr'],chordsOnly:['keys'],percBass:['perc','bass'],
 congaBreak:['perc'],bassAlone:['bass','perc']};
const PACKS=[
 {id:'philly',n:'PHILLY STRINGS',d:'classic disco: tom rolls, string runs, a key change at the end',fill:['tom','pickup'],build:['strRun','riser'],drop:['stab','crash'],down:['gap','dub'],brk:'discoBreak',form:'classic',sig:'keyUp'},
 {id:'munich',n:'MUNICH MACHINE',d:'space disco: the filter opens, the kick drops out, the bass falls an octave',fill:['laser','snareRoll'],build:['sweepUp','kickDrop'],drop:['octDrop','crash'],down:['powerDown','gap'],brk:'sequencer',form:'long'},
 {id:'paris',n:'PARIS FILTER',d:'French house: everything behind a filter that opens, stutter drops',fill:['pickup','hatRoll'],build:['sweepUp'],drop:['filterSlam'],down:['stutter','gap'],brk:'chordsOnly',form:'dj'},
 {id:'garage',n:'NIGHT GARAGE',d:'deep house: hat and clap rolls, a sub boom on the drop',fill:['hatRoll','clapRoll'],build:['snareBuild','revSnare'],drop:['boom','crash'],down:['gap'],brk:'chordsOnly',form:'classic'},
 {id:'balearic',n:'COSMIC BALEARIC',d:'slow and spacey: reverb swells, power-downs, beatless breaks',fill:['conga'],build:['washBuild'],drop:['crash','filterSlam'],down:['powerDown','dub'],brk:'beatless',form:'long'},
 {id:'rink',n:'ROLLER RINK',d:'funky boogie: tom fills, clap rolls, short and bouncy',fill:['tom','clapRoll'],build:['snareBuild'],drop:['crash','stab'],down:['gap'],brk:'discoBreak',form:'short'},
 {id:'italo',n:'ITALO NIGHTS',d:'lasers and risers, the bass drops an octave on the peak',fill:['laser','tom'],build:['riser','sweepUp'],drop:['octDrop','crash'],down:['gap','powerDown'],brk:'sequencer',form:'classic'},
 {id:'jack',n:'WAREHOUSE JACK',d:'raw house: kick rolls, kick drops, a sub boom in the silence',fill:['kickRoll','clapRoll'],build:['kickDrop','snareBuild'],drop:['boom'],down:['gap'],brk:'percBass',form:'dj'},
 {id:'dub',n:'DUB DISCO',d:'echo throws everywhere, long and hypnotic',fill:['conga','pickup'],build:['washBuild'],drop:['crash'],down:['dub'],brk:'percBass',form:'long'},
 {id:'mirror',n:'MIRRORBALL',d:'big disco: string runs, stabs, crashes and a key change',fill:['tom'],build:['strRun','revSnare'],drop:['stab'],down:['gap'],brk:'discoBreak',form:'classic',sig:'keyUp'},
 {id:'odyssey',n:'SPACE ODYSSEY',d:'risers and reverb, sub booms, power-downs into nothing',fill:['laser'],build:['riser','washBuild'],drop:['boom','crash'],down:['powerDown'],brk:'beatless',form:'long'},
 {id:'minimal',n:'MINIMAL DISCO',d:'techy and tight: kick rolls, filter slams, stutters',fill:['hatRoll','kickRoll'],build:['kickDrop','sweepUp'],drop:['filterSlam'],down:['stutter','gap'],brk:'percBass',form:'dj'},
 {id:'gospel',n:'GOSPEL HOUSE',d:'clap rolls, string runs, big stabs and a key change',fill:['clapRoll','pickup'],build:['snareBuild','strRun'],drop:['stab','crash'],down:['gap'],brk:'chordsOnly',form:'classic',sig:'keyUp'},
 {id:'afro',n:'AFRO COSMIC',d:'conga fills, percussion breaks, dub throws',fill:['conga','tom'],build:['washBuild','snareBuild'],drop:['crash'],down:['dub'],brk:'congaBreak',form:'long'},
 {id:'radio',n:'RADIO EDIT',d:'short and to the point: pickups, risers, crashes',fill:['pickup'],build:['riser'],drop:['crash'],down:['gap'],brk:'discoBreak',form:'short'},
 {id:'tape',n:'TAPE DISCO',d:'lo-fi: power-downs, stutters, reverb swells',fill:['pickup','conga'],build:['washBuild'],drop:['filterSlam','crash'],down:['powerDown','stutter'],brk:'bassAlone',form:'classic'}];
const PACK_BY=Object.fromEntries(PACKS.map(p=>[p.id,p]));
const curPack=()=>S.pack&&PACK_BY[S.pack]||null;
const songOrder=()=>SONG_FORMS[(curPack()||{}).form||'classic'];
const BUILD_NAME={strRun:'string run',riser:'riser',sweepUp:'filter opens',kickDrop:'kick drop',snareBuild:'snare roll',revSnare:'reverse snare',washBuild:'reverb swell'};
const DROP_NAME={stab:'string stab',crash:'crash',octDrop:'bass octave down',filterSlam:'filter slam',boom:'sub boom'};

/* plan time: a pack swaps the block's built-in end fills for its own, and remakes the BREAK */
function packPlan(P,k,v){const pk=curPack();if(!pk)return;const r=rng(k*61+v*17+pk.id.length);
  if(k===5&&BRK_PARTS[pk.brk]){P.forEach(b=>{b.parts=BRK_PARTS[pk.brk].slice();if(pk.brk==='sequencer')b.hook=true;if(pk.brk==='beatless')b.strings=b.strings||'swell'})}
  P.forEach(b=>{if(b.tomFill&&b.parts.includes('drums')){const f=pk.fill[Math.floor(r()*pk.fill.length)];b.tomFill=f==='tom';if(f==='snareRoll')b.roll=.7;else if(f!=='tom')b.fill=f}})}
/* the song goes UP: the build lands on the bars before the switch (decided 4 bars ahead), the drop on bar 1 of the new block */
function packBuild(pk,b,r){const id=pk.build[Math.floor(r()*pk.build.length)],P=S.plan;if(!P)return;const at=i=>i===S.pbar?b:P[i];
  if(id==='riser'){at(6).riser=2}
  else if(id==='revSnare'){at(7).revIn=true;at(6).riser=at(6).riser||2}
  else if(id==='sweepUp'){for(let i=4;i<8;i++)at(i).sweep=Math.min(at(i).sweep,.42+.14*(i-4))}
  else if(id==='strRun'){at(7).strRun=true}
  else if(id==='snareBuild'){at(6).roll=.45;at(7).roll=.95;at(7).tomFill=false;at(7).fill=null}
  else if(id==='kickDrop'){at(6).noKick=true;at(7).noKick=true}
  else if(id==='washBuild'){at(6).wash=2}
  S.landDrop=pk.drop[Math.floor(r()*pk.drop.length)];S.lastBuild=id}
/* the song goes DOWN: something happens on the last beat */
function packDown(pk,b,r){const id=pk.down[Math.floor(r()*pk.down.length)],P=S.plan,B=S.pbar===7?b:P[7];if(!B)return;
  B.tomFill=false;B.fill=null;if(id==='gap')B.hush=true;else if(id==='dub'){B.hush=true;B.dub=true}else if(id==='powerDown')B.powerDown=true;else if(id==='stutter')B.stutter=true}
/* bar 1 of the new block */
function packLand(id,P){const b=P[0];if(!b)return;
  if(id==='crash')b.crash=true;else if(id==='stab'){b.stab=true;b.crash=true}else if(id==='boom'){b.boom=true;b.crash=true}
  else if(id==='octDrop'){b.crash=true;P[0].bassOct=-12;if(P[1])P[1].bassOct=-12}else if(id==='filterSlam'){b.sweep=.3}}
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
  else if(f==='laser'){if(k%2===0)pew(t)}else if(f==='kickRoll')kick(t,.5+.1*k)}

/* ---------- the PACK step of the walk: four cards, each a pack ---------- */
function dealPacks(){const cur=curPack(),pool=PACKS.filter(p=>p!==cur),out=cur?[cur]:[];while(out.length<5&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return out.map(p=>({p:'pack',pk:p.id,title:p.n,sub:p.d,rs:rint()}))}
/* the pack card preview: the song as bars (taller = more playing), the story as a gold line (higher = brighter, wider or fuller), and one line of text */
function storyAt(st,pr,blk){if(st==='brighten')return pr;if(st==='openMix')return blk===7?.35:Math.min(1,pr*2.5);if(st==='strings')return pr;if(st==='creep')return Math.min(1,pr*1.6);if(st==='space')return pr;return .7+.3*pr}
function packPrev(c){const p=PACK_BY[c.pk],st=PACK_STORY[p.id],F=SONG_FORMS[p.form],n=F.length,W=100,H=30,box=el('span','wprev pstory');
  let svg='<svg viewBox="0 0 '+W+' '+(H+2)+'" preserveAspectRatio="none" aria-hidden="true">';
  F.forEach((k,i)=>{const h=Math.max(2,blockEnergy(k)/7*(H-6));svg+='<rect x="'+(i*W/n+.4).toFixed(2)+'" y="'+(H-h).toFixed(1)+'" width="'+(W/n-.8).toFixed(2)+'" height="'+h.toFixed(1)+'" fill="rgba(243,230,208,'+(k===5?.12:.22)+')"/>'});
  let d='';F.forEach((k,i)=>{const x=(i+.5)*W/n,y=H-2-storyAt(st,n>1?i/(n-1):0,k)*(H-6);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)});
  svg+='<path d="'+d+'" fill="none" stroke="#e8c547" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  box.innerHTML=svg;box.append(el('small','',STORY_NAME[st]+' · '+BUILD_NAME[p.build[0]]+' → '+DROP_NAME[p.drop[0]]+' · '+FORM_NAME[p.form]));return box}
const PACK_ERA={munich:'space',italo:'space',odyssey:'space',balearic:'space',afro:'space',paris:'house',garage:'house',jack:'house',minimal:'house',gospel:'house'};
/* tempo per pack, from the Underground Disco doc: disco house 120-128, nu-disco ~121, Paris/filter house 111-125,
   Moroder 126.5, boogie 100-115, loose disco 110-118, Norwegian cosmic slower (~96-108) */
const PACK_BPM={philly:116,munich:126,paris:120,garage:122,balearic:108,rink:112,italo:121,jack:124,dub:112,mirror:118,odyssey:104,minimal:124,gospel:122,afro:116,radio:120,tape:110};
function pickPack(c){ensureAudio();S.pack=c.pk;S.era=PACK_ERA[c.pk]||'disco';if(PACK_BPM[c.pk]){S.bpm=PACK_BPM[c.pk];setTempoNodes();if(typeof refresh==='function')refresh()}S.walk.cur.pack=c;const p=PACK_BY[c.pk],t=ctx.currentTime+.05;
  /* a taster: one second of build into its drop */
  riser(t,t+1.1);const td=t+1.15;if(p.drop[0]==='boom')subBoom(td);if(p.drop[0]==='stab')stringStab(td,S.slots[0]);crash(td,.9);kick(td,1);
  sgtSay(rnd(SGT.pack.ok)+' '+p.n.charAt(0)+p.n.slice(1).toLowerCase()+': '+p.d+'. Hear it all in the TRACK step.');refreshWalk();saveSoon()}
