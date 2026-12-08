/* ---------- Groove Walk: Sgt. Groove guides you through the hook, one part at a time ----------
   Steps in WALK order. Each step deals 4 cards (a pattern + a sound preset); a tapped card swaps in on the next bar.
   The loop keeps playing with every part you have reached so far (50-sequencer.js, x.on).
   To add a card type: extend deal() for that part. To change his lines: edit SGT. */
const WALK=['bpm','key','drums','bass','keys','chank','perc','lead','hstr','vox','sample','feel','pack'];
/* v1.0: chord cards show the chords by name in your key (Am · F · G · Am), not as Roman numerals */
const chShort=i=>{const n=chordName(i),m=/^[A-G][#♯b♭]?(m(?!aj))?/.exec(n);return m?m[0]:n};
function cardSub(c){if(c.p==='keys'&&c.f&&Array.isArray(c.f.chords)){const rest=String(c.sub||'').split(' · ').slice(1).join(' · ');return c.f.chords.map(chShort).join(' · ')+(c.f.rate===2?' · 2 BARS EACH':'')+(c.f.heldN?' · '+c.f.heldN:'')+(rest?' · '+rest:'')}return c.sub}
const WLABEL={bpm:'TEMPO',key:'KEY',drums:'DRUMS',bass:'BASS',keys:'CHORDS',chank:'GUITAR',perc:'PERC',lead:'HOOK',hstr:'STRINGS',vox:'VOCALS',sample:'SAMPLE IT',feel:'FEEL',pack:'PACK'};
/* his lines go from drill sergeant (first steps) to laid-back DJ (last steps) */
const SGT={
 bpm:{hi:'Step one, recruit: how fast do we dance? Pick a tempo. Tap a card to hear it!',ok:['That is the pace. Hup!','Feet are moving already.']},
 key:{hi:'Next, recruit: pick a key and a scale. Tap a card to hear it!',ok:['Good ear, soldier.','That key will do nicely. Hup!']},
 drums:{hi:'Atten-HUT! Every groove starts with the drums. Pick a beat card, recruit!',ok:['Four on the floor! That is an ORDER!','Kick like you mean it, soldier!','Now THAT is a beat. Hup!']},
 bass:{hi:'Bass, private! It walks, it pops, it pays the rent. Pick a line, or play your own.',ok:['Low end secured!','That bass is marching in line. Good.','Bass and drums, locked. At ease... almost.']},
 keys:{hi:'Chords, corporal. Pick a vibe: moody, sunny, Italo drama...',ok:['Nice colours, soldier.','Ooh. That chord change. Carry on.']},
 chank:{hi:'Guitar time. Keep it TIGHT... and loose.',ok:['Chicka-chicka. Now we are talking.','That scratch! Okay, okay, I felt that.']},
 perc:{hi:'Percussion. Shakers, congas, cowbell. Permission to get funky: granted.',ok:['Oh yeah, feel that shuffle.','More cowbell? Sir, yes sir.']},
 lead:{hi:'The hook, baby. Short, sweet, stuck in their heads all week.',ok:['Ooh, that one is catchy.','Hummable. Whistle-able. Dance-able.']},
 pack:{hi:'Last pick, recruit: how does your song move? Each pack brings its own fills, builds and drops, and the song length.',ok:['Now that is an arrangement.','The floor approves.','Build it, drop it.']},
 hstr:{hi:'Strings, my friend. Just a little sparkle on top. Easy does it.',ok:['Smoooth.','Silk sheets, baby.']},
 vox:{hi:'Vocals. Tap a pad to record or load one, ✎ to style it. Or skip ahead, cool cat.',ok:['Sweet voice.']},
 sample:{hi:'Optional: sample your band, dig a record or use a saved loop. Not today? Just tap NEXT.',ok:['Filter it! Filter it!','Ooh, French.']},
 feel:{hi:'Nearly there, my friend: the feel. Lay the bass back, push the hats, drag the snare. Feel that pocket.',ok:['Oh, that pocket.','Now it breathes.','Funky. Very funky.']}};
const DICE=['Sgt. Groove rolls the dice!','Trust the dog.','Wild card! Do not ask me why.','I found this one under the couch.'];
/* v1.1 CHORD MEMORY cards: one chord shape slid to every root (CHORD SHAPE: PARALLEL), a stab rhythm and a sound that suit it.
   Progressions with roots that move in steps and leaps, so the sliding shape is heard; short stabs, never long pads. */
const MEM_CARDS=[{n:'MEMORY STAB',s:'one shape on the offbeats',c:[0,4,5,4],own:'..9...9...9...9.',snd:'piano'},
 {n:'ORGAN MEMORY',s:'organ stabs on the and of 2 and 4',c:[0,5,4,5],own:'......9.....9.7.',snd:'organ'},
 {n:'FRENCH SLIDE',s:'one stab sliding down the scale',c:[0,5,4,3],own:'9..9..9...9..9..',snd:'vasyncs'},
 {n:'PUSHED MEMORY',s:'pushed stabs, very 90s',c:[0,2,4,5],own:'..9..9....9..9.7',snd:'piano'},
 {n:'DEEP MEMORY',s:'two hits, lots of air',c:[0,0,4,5],own:'9.....9.........',snd:'dxep'},
 {n:'BRASS MEMORY',s:'one brass shape, hit hard',c:[0,4,2,5],own:'9...9..9..9...9.',snd:'brass'},
 /* v1.0 DEEP BREATH (np: not a chord-memory card): one chord for all four bars; soft hits on 1, 2 and 3, the main stab on the and of 3, one more on the and of 4,
    and a little push at the end of bar 2. The rhythm of the chord on a deep house record we measured */
 {n:'DEEP BREATH',s:'one chord, the stab lands late',c:[0,0,0,0],own:'4...4...4.9...7.4...4...4.9...78',snd:'squelch',np:1}];
function memCard(){const m=rnd(MEM_CARDS),snd=SOUNDS.keys.some(x=>x[0]===m.snd)?m.snd:'piano',nm=(SOUNDS.keys.find(x=>x[0]===snd)||[0,snd])[1];
  return {p:'keys',rs:rint(),snd,f:{chords:m.c.slice(),rate:1,own:m.own,par:!m.np},dens:.55,title:m.n,sub:m.s+(m.np?' · ':' · chord memory · ')+nm,mem:1}}
/* v1.1 26 reference songs: 77% of their chords are minor 7ths. Cards built from minor-7th chords now come up more often (weight = minor chords squared) */
function vibePick(){const W=VIBES.map(v=>{const k=v.c.filter(i=>CH[i].t[1]===3&&CH[i].t[3]===10).length;return k*k+.5});let t=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<VIBES.length;i++){t-=W[i];if(t<0)return VIBES[i]}return VIBES[0]}
const VIBES=[{n:'MOODY',s:'i – iv',c:[0,2,0,2]},{n:'SUNNY DORIAN',s:'i9 – IV9',c:[0,6,0,6]},{n:'ITALO DRAMA',s:'i – VI – VII – i',c:[0,4,5,0]},{n:'DEEP GROOVE',s:'i – ♭VII',c:[0,5,0,5]},
 {n:'ONE-CHORD TRANCE',s:'i all night',c:[0,0,0,0]},{n:'CITY NIGHTS',s:'i – III – iv – v',c:[0,1,2,3]},{n:'LATE NIGHT',s:'i – i – iv – iv',c:[0,0,2,2]},{n:'SPACE LIFT',s:'i – VI – ♭VII – ♭VII',c:[0,4,5,5]},
 {n:'UPLIFT',s:'iv – v – i – i',c:[2,3,0,0]},{n:'FRENCH FILTER',s:'VI – VII – i – i',c:[4,5,0,0]},
 {n:'MIDNIGHT DRIVE',s:'i – VI – III – VII',c:[0,4,1,5]},{n:'GOSPEL LIFT',s:'iv – IV9 – i – i',c:[2,6,0,0]},{n:'NEON',s:'i – v – VI – iv',c:[0,3,4,2]},
 {n:'SLOW BURN',s:'i – i – i – VI',c:[0,0,0,4]},{n:'ROOFTOP',s:'III – VI – i – VII',c:[1,4,0,5]},{n:'BOOGIE',s:'i – IV9 – i – v',c:[0,6,0,3]},
 {n:'COSMIC',s:'VI – VI – i – i',c:[4,4,0,0]},{n:'UPTOWN',s:'i – III – VI – v',c:[0,1,4,3]},{n:'DREAMER',s:'VII – VI – i – i',c:[5,4,0,0]},{n:'TENSION',s:'i – v – i – v',c:[0,3,0,3]},
 {n:'DORIAN STRUT',s:'i7 – IV13',c:[0,8,0,8]},{n:'SUS CHORUS',s:'i7 – i sus – i7 – IV13',c:[0,7,0,8]},{n:'MINOR TO MAJOR',s:'i – ♭VII – iv – IV',c:[0,5,2,6]},
 {n:'SUNSET LOOP',s:'i – III – v – IV',c:[0,1,3,6]},{n:'COSMIC SIXTH',s:'VI6 – ♭VII',c:[9,5,9,5]},{n:'PEDAL DEEP',s:'i – v – ii',c:[0,3,11,3]},
 {n:'SOUL TURN',s:'i – iv – V7 – i',c:[0,2,10,0]},{n:'TWO-FIVE',s:'ii – V7 – i – i',c:[11,10,0,0]},{n:'SUS FLOAT',s:'i sus – i – i sus – VI6',c:[7,0,7,9]},{n:'VOYAGE',s:'i – vi m11 – VI – ♭VII',c:[0,12,4,5]},
 {n:'MIDNIGHT SOUL',s:'ii m9 – V7 – i – VI6',c:[11,10,0,9]},{n:'STAR GLOW',s:'VI – i sus – IV13 – i',c:[4,7,8,0]}];
/* v1.0: 8 more progressions for the gaps: descending Italo lines, soul turnarounds with the major V, gospel lifts (IV turning minor) and climbs to the relative major */
VIBES.push({n:'ITALO STAIRS',s:'i – VII – VI – V',c:[0,5,4,10]},{n:'MIDNIGHT RUN',s:'i – VII – VI – VII',c:[0,5,4,5]},
 {n:'SOUL TURNAROUND',s:'ii – V – i – VI',c:[11,10,0,4]},{n:'PHILLY CIRCLE',s:'VI – ii – V – i',c:[4,11,10,0]},
 {n:'GOSPEL LIFT',s:'i – IV – iv – V',c:[0,6,13,10]},{n:'CHURCH STEPS',s:'VI – IV13 – iv – i',c:[4,8,13,0]},
 {n:'RISE UP',s:'i – III – VI – VII',c:[0,1,4,5]},{n:'SUNRISE',s:'i – iv – III – VII',c:[0,2,1,5]});
const BASS_NAMES={chic:'STRUT GROOVE',funk:'TIGHT FUNK',italo:'ITALO OCTAVES',octave:'OCTAVE DISCO',one:'ONE-NOTE PUMP',moog:'MOOG SEQUENCE',offbeat:'OFFBEAT HOUSE',after:'AFTER THE KICK',smooth:'WALKING',dub:'DUB HOLD',held:'LONG ROOTS',evolve:'EVOLVING',pulse:'PULSE PUMP'};
const GTR_NAMES=['TIGHT 16THS','CHOP & RING','SCRATCH','E-STABS','PUSH THE ONE','RING BOUNCE','GHOST SCRATCH','GALLOP','OFFBEAT RING','CHOP LINE','AROUND THE BEAT','ON THE AND','DOUBLE STABS','THREE-THREE-TWO','SINGLE-NOTE POPS','UPSTROKES','ROLLING THREES','OFFBEAT POP','BACKBEAT CHUCK','STRUT','CLAVE STABS','MUTED ARP','RING & RUSH','EIGHTH SCRATCH','STAB & SPACE','LATE SKANK'];
const STR_NAMES={swell:'swell',stab:'stab + echo',offbeat:'offbeat hits',trem:'tremolo',ost:'ostinato',line:'high line',falls:'falls',held:'held octaves',susrep:'swell + repeats',
 bloom:'slow bloom',pushed:'pushed hits',dotted:'dotted hits',clave:'clave hits',answer:'answer line',climb:'climbing line',descend:'falling line',octpulse:'octave pulse',
 tremrise:'tremolo rise',tremgate:'gated tremolo',rain:'rain falls',offfalls:'offbeat falls',swellhit:'swell + hit',fastost:'fast ostinato',slowost:'slow ostinato',
 twostabs:'two stabs',roll:'roll into the one',runs:'scale runs',swelldrop:'swell + drop',counter:'counter line',quarter:'quarter hits',discooct:'disco octaves',pedal:'pedal + pickups',callswell:'call + swell'};

/* ---------- cards ---------- */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
/* v0.185: guitar cards favour the effected sounds Wim kept */
const GTR_FAV=['wah','phase','wahphase','phasechorus','envphase','telephase'];
/* v1.0 chord cards deal their sounds by family, so four cards in a row are not four electric pianos: half of all chord cards used to keep the sound you already had,
   and 5 of the 14 chord sounds are mellow electric pianos. Now 1 card in 5 keeps your sound, the rest take a family that the last three cards did not use */
const KEYS_FAM=[['rhodes','wurli','dxep','fmep','vibes'],['piano'],['organ'],['clav','fmclav'],['brass','vapoly','vasyncs','squelch'],['pad','strings']];let keysFamLast=[];
function keysSndDeal(){if(Math.random()<.2)return sndId('keys');const F=KEYS_FAM.map((_,i)=>i).filter(i=>!keysFamLast.includes(i)),i=rnd(F.length?F:[0]);keysFamLast.push(i);if(keysFamLast.length>3)keysFamLast.shift();return rnd(KEYS_FAM[i])}
const pickSnd=(p,era)=>p==='keys'&&era?keysSndDeal():p==='chank'&&Math.random()<.7?rnd(GTR_FAV):era&&Math.random()<.5?sndId(p):rnd(SOUNDS[p])[0];
/* v0.175 ROLE TAGS: what a card's pattern is like, measured from its notes: PUSHED (syncopated), BUSY, SPARSE or STEADY.
   A deal of four tries to hold four different roles, so the choices feel different. */
const TAG_T={drums:[13,10.5],bass:[9,4],keys:[3.8,2.5],chank:[11,6.5],perc:[12.5,9],lead:[5,2],hstr:[8,4]};
function cardTag(c){let pat;try{pat=previewPat(c)}catch(e){return ''}if(!pat||!pat.length)return '';let n=0,odd=0;pat.forEach((e,s)=>{if(e&&Object.keys(e).length){n++;if(s%2)odd++}});if(!n)return '';
  const per=n/(pat.length/16),T=TAG_T[c.p]||[8,3],sy=odd/n;if(c.p!=='drums'&&c.p!=='perc'&&c.p!=='chank'?sy>=.22:sy>=.42)return 'PUSHED';return per>=T[0]?'BUSY':per<=T[1]?'SPARSE':'STEADY'}
function deal(p,wild){const out=[],used=new Set(),tags=new Set();const id=c=>c.p==='perc'?c.title+c.sub:c.title;/* strings: four different moves per deal */
  for(let k=0;k<(wild?1:5);k++){let c,best=null,tries=0;do{c=card(p,wild||k>=2);c.tag=cardTag(c);tries++;if(!used.has(id(c))&&!best)best=c}while((used.has(id(c))||(!wild&&tags.has(c.tag)))&&tries<24);
   if(used.has(id(c))||tags.has(c.tag))c=best||c;used.add(id(c));tags.add(c.tag);if(c.tag)c.sub=c.sub+' · '+c.tag;out.push(c)}return wild?out[0]:out}
function card(p,free){const c={p,rs:rint(),snd:pickSnd(p,!free),f:{}};const sn=id=>(SOUNDS[p].find(x=>x[0]===id)||[0,id])[1];
  if(p==='drums'){const pool=DRUM_ALL.map((T,i)=>[T,i]).filter(([T])=>free||T.era===S.era),[T,i]=rnd(pool);c.f={tpl:i,oh:true,cs:'both',gh:true};c.dens=.6;c.title=T.n+' BEAT';c.sub='on a '+sn(c.snd)}
  else if(p==='bass'){const wst=()=>{let t=Math.random()*BASS_STYLES.reduce((a,s)=>a+BASS_TIER[s],0);for(const s of BASS_STYLES){t-=BASS_TIER[s];if(t<0)return s}return 'chic'},st=free?wst():(Math.random()<.3?bassStyle():wst()),n=BASS_LIB[st].length;const art=rnd([['normal',1],['legato',1.25],['legato',1.25]]);
   const lng=st==='evolve'||st==='pulse'||st==='held';c.f={style:st,line:bassDealLine(st),kn:lng?{busy:.5,push:0,walk:0,len:1,oct:0,move:rnd([.35,.55,.75])}:{busy:.5,push:0,walk:0,len:art[1],oct:0}};if(lng)art[0]='evolving';c.dens=.6;c.title=BASS_NAMES[st]+(n>1?' '+(c.f.line+1):'');c.sub=sn(c.snd)+' · '+art[0]}
  else if(p==='keys'){const v=vibePick();c.f={chords:v.c,rate:!v.c.some((x,i)=>x===v.c[(i+1)%4])&&Math.random()<.3?2:1,l:keysDealL(c.snd)};c.dens=.55;if(Math.random()<.3&&!SUSTAIN.has(c.snd)){const h=rnd(KEYS_HELD);c.f.own=h.own;c.f.ownLen=h.len;c.f.heldN=h.n}
   /* v1.0 chord variety: every card deals its own voicing, and often a top line, a lift at the end of the phrase or slide-ins (see KEYS_TOPS in the sequencer) */
   {const R=Math.random,stab=!SUSTAIN.has(c.snd),vo=R()<.4?.15:R()<.35?.3:R()<.6?.55:.8;c.f.kn={voice:vo};c.f.top=R()<.45?rnd(['arch','rise','fall','wave']):null;if(c.f.top)c.f.kn.voice=vo>.45?.55:.15;
    c.f.pass=stab&&R()<.18;c.f.lift=stab&&!c.f.heldN&&R()<.4?rnd(['up','rest','hit']):null;
    c.f.tags=[c.f.top?'top line':vo>.7?'high and wide':vo>.45?'open':vo>.2?'inversions':'',c.f.pass?'slide-ins':c.f.lift?'lift':''].filter(Boolean).join(' · ')}
   c.title=v.n;c.sub=v.s+' · '+sn(c.snd)+(c.f.tags?' · '+c.f.tags:'')}
  else if(p==='chank'){if(Math.random()<.25){const l=dealIdx(GTR_LINES.length,GTR_LINE_SKIP);c.f={line:l};c.dens=.7;c.title=GTR_LINES[l].n;c.sub='single notes · '+sn(c.snd)}else{const g=dealIdx(GTR_LIB.length,GTR_SKIP);c.f={g};c.dens=.7;c.title=GTR_NAMES[g];c.sub=sn(c.snd)}}
  else if(p==='perc'){c.dens=rnd([.35,.55,.75]);/* v1.0: a pattern that fits the sound, one main voice + at most one helper, cowbell on 1 card in 5 */const HAND=['727','congas','bongos','808','timbales'],acc=i=>i>=16&&i<=20,pool=PERC_VAR.map((_,i)=>i).filter(i=>acc(i)||(PERC_FIT[i]?PERC_FIT[i].includes(c.snd):HAND.includes(c.snd))),pv=rnd(pool.length?pool:[16]),main=PERC_MAIN[pv],cb=Math.random()<.2;const help=cb&&main!=='bell'?'bell':main==='bell'?rnd(['hand','shaker',null]):Math.random()<(acc(pv)?.3:.5)?(main==='hand'?'shaker':'hand'):null;c.f={cb:main==='bell'||help==='bell',pv,main,help};const word=m=>m==='hand'?sn(c.snd):m==='shaker'?(c.snd==='tamb'?'TAMBOURINE':c.snd==='cabasa'?'CABASA':'SHAKER'):'COWBELL';c.title=PERC_NAMES[pv].toUpperCase();c.sub=word(main)+(help?' + '+word(help).toLowerCase():'')+' · '+(c.dens<.4?'laid back':c.dens<.6?'grooving':'busy')}
  else if(p==='lead'){const k=free&&Math.random()<.3?rnd(['arp','acid']):'riff';c.dens=.45;
   if(k==='riff'){const ok=HOOK_LIB.map((H,i)=>i).filter(hookDealOk),h=ok[Math.floor(Math.random()*ok.length)],H=HOOK_LIB[h];c.f={kind:'riff',hook:h,hookN:H.n,kn:{echo:H.echo??.2}};c.snd=free?rnd(SOUNDS.lead)[0]:hkMap(rnd(H.snd));/* v1.1 piano hooks are dealt with a piano: the HOUSE PIANO 3 times in 4, else a bell or glass keys */if(H.r==='PIANO')c.snd=Math.random()<.75?'housepiano':rnd(['glasskeys','pluckbell','dxbell']);c.title=H.n;c.sub=(H.r?H.r.toLowerCase()+' · ':'')+H.d+' · '+sn(c.snd)}
   else{c.f={kind:k};c.dens=k==='acid'?.12:.3;c.snd=hkMap(k==='arp'?rnd(['juno','pluck','bell']):'square');/* the sound's own name on the card, not its old id */c.title=k==='arp'?'SPACE ARP':'ACID LINE';c.sub=(k==='arp'?'rolling chord notes':'squelchy 303-style line')+' · '+sn(c.snd)}}
  else if(p==='hstr'){const st=rnd(STR_STYLES.filter(x=>!STR_SKIP.includes(x)));c.f={style:st};if(st==='pedal')c.f.kn={width:.5};/* the pedal line is doubled in octaves */c.dens=.5;/* v1.0: the move is the title (it is what the picture shows), the sound is the small print, like the other parts */c.title=STR_NAMES[st].toUpperCase();c.sub=sn(c.snd)}
  return c}
function applyCard(c){const P=S.players[c.p];P.mor=null;dropCache(c.p);if(c.f&&c.f.kn){S.kn=S.kn||{};S.kn[c.p]={...(S.kn[c.p]||{}),...c.f.kn}}if(c.p==='hstr'&&S.kn&&S.kn.hstr)delete S.kn.hstr.style;P.kept=false;P.lock=false;P.spec={...c.f};P.rs=c.rs;P.dens=c.dens;
  if(c.p==='bass')S.bassStyle=c.f.style;if(c.p==='lead')S.hookKind=c.f.kind;if(c.p==='keys'){S.slots=c.f.chords.slice();S.chordRate=c.f.rate===2?2:1;S.parallel=!!c.f.par;/* v1.0 the card's own variety (cards from before it leave these as they are) */if('top' in c.f){S.keysTop=c.f.top||null;S.passing=!!c.f.pass;S.keysLift=c.f.lift||null}}
  if(c.p==='lead')S.hookDbl=false;
  if(c.p==='lead'&&c.f&&c.f.hook!=null){const H=hookOf(c.f);S.leadDbl=H.dbl||0;S.hookDbl=!!H.shadow}
  if(c.p==='drums'&&c.f&&c.f.tpl!=null&&DRUM_ALL[c.f.tpl]&&DRUM_ALL[c.f.tpl].sw)S.swing=DRUM_ALL[c.f.tpl].sw;
  setSnd(c.p,c.snd);regen(c.p);/* v1.0: asked once, only when there is a bass to follow (the switch is on the BASS screen) */
  if(false){}else{S.walk.cur[c.p]=c;sgtSay(bandTip(c.p)||(c.mem?rnd(['Chord memory! One shape, slid to every chord. Pure 90s house.','One chord shape on every root, like an old sampler, kept in your key.','Memory stab. Same shape, new root, every bar.']):'')||theoryBite(c.p)||(c.title?c.title.charAt(0)+c.title.slice(1).toLowerCase()+'. ':'')+rnd(SGT[c.p].ok))}
  S.walk.cur[c.p]=c;dirty();refreshWalk();saveSoon()}
function pickCard(c){ensureAudio();if(c.p==='bpm'){pickBpm(c);return}if(c.mine){const O=mineOwn(c.p).find(x=>x.n===c.mn);if(O){mineApply(c.p,O);if(!S.playing)start();refreshWalk();saveSoon()}return}if(c.loop){const v=LOOP_LIST.find(x=>x.id===c.lid);if(!v){sgtSay('That loop is gone from MY LOOPS.');return}if(SMP&&SMP.lid===c.lid&&S.smp.on){goStep(WALK.indexOf('sample'));return}loopLoad(v);SMP.lid=c.lid;smpMixSet('lead');S.smp.on=true;S.smpView='play';sgtSay('Your loop '+v.name+' takes the hook. Tap it again to shape it on SAMPLE IT.');refreshWalk();saveSoon();return}const cur=S.walk.cur[c.p],again=S.qCard===c||(cur&&cur.rs===c.rs&&cur.title===c.title);
  /* the KEYS switch stays off while you pick progressions */if(S.players[c.p]&&S.players[c.p].mute&&c.p!=='keys'){S.players[c.p].mute=false;dirty()}if(again){S.wTweak=true;refreshWalk();const t=bandTip(c.p)||tweakLine(c.p);if(t)sgtSay(t);return}pushHist(c.p);if(S.playing)S.qCard=c;else{applyCard(c);start()}refreshWalk()}

/* THEORY BITES: about one card pick in three, Sgt. Groove teaches one small piece of music theory about the part on screen (never the same one twice in a row) */
const THEORY={
 drums:['Theory: four kicks a bar is four on the floor.','Theory: the open hat between the kicks is the offbeat.','Theory: swing plays every second 16th a bit late.'],
 bass:['Theory: the bass plays the root, the chord\'s name note.','Theory: an octave is the same note, twice as high.','Theory: bass and kick share the low end.'],
 keys:['Theory: a chord is notes stacked in thirds.','Theory: minor is moody, major is bright.','Theory: the 9th makes a chord sound rich.','Theory: a progression is a row of chords.'],
 chank:['Theory: disco guitar is rhythm first, notes second.','Theory: thin guitar chords leave room for the bass.'],
 perc:['Theory: accents between the beats are syncopation.','Theory: congas trade low and high tones.'],
 lead:['Theory: most hooks use only three to five notes.','Theory: chord notes sound stable, the others add spice.','Theory: one phrase asks, the next one answers.'],
 hstr:['Theory: a note held over changing chords is a pedal.','Theory: a pickup is a short run into the main note.','Theory: strings sit high, out of the band\'s way.']};
function theoryBite(p){const L=THEORY[p];if(!L||Math.random()>.33)return'';let t;do{t=rnd(L)}while(L.length>1&&t===theoryBite.last);theoryBite.last=t;return t}
/* ---------- Sgt. Groove ---------- */
let sgtText='',sgtBtns=null;
function sgtSay(t,btns){sgtText=t;sgtBtns=btns||null;const b=$('#wsay');if(!b)return;b.textContent=t;if(btns){const r=el('div','wbtns');btns.forEach(([l,fn])=>{const x=el('button','',l);x.addEventListener('click',fn);r.append(x)});b.append(r)}
  b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
/* v1.1 SGT. GROOVE'S LINES. Four rules: never stale (always about the screen you are on), react to what you just did
   (name the card, sound or knob and say what it does), listen to the whole band (one useful tip when parts clash or something is missing),
   short and in character: drill sergeant on the first steps, laid-back DJ on the last. At least three lines per situation. */
const sgtDJ=()=>S.walk&&S.walk.step>=WALK.indexOf('perc');
const SGT_OPEN={drill:['Copy that.','Roger, recruit.','Noted, soldier.','At ease.'],dj:['Mmm.','Nice.','Smooth.','Oh yes.']};
const KNOB_D={BUSY:'More notes, more motion; fewer notes, more room for the others.',PUSH:'Pushed notes land just before the beat and pull the groove forward.',WALK:'Walking notes step between the chord tones.',
 OCTAVE:'Lower sits under the band, higher cuts through.',MOVE:'How much the line changes over the bars.',PLUCK:'How hard the filter snaps open on each note: the disco pew.',LENGTH:'Short notes bounce, long notes sing.',
 SLIDE:'Notes glide into each other.',WEIGHT:'More or less low end under the line.',FILTER:'Darker or brighter. Closed sits back, open jumps out.',GRIT:'A bit of dirt makes it sound like tape and real gear.',
 ECHO:'Echo fills the gaps between the notes.',SPACE:'Room around the sound. Less is tighter, more is dreamier.',LEVEL:'How loud this part sits in the band.',CHOP:'Cuts the chords into shorter hits.',
 VOICE:'How the chord notes are spread: close and warm, or wide and open.',ATTACK:'How fast each note starts: soft swell or sharp hit.',TONE:'The colour of the sound.',EVOLVE:'The sound slowly changes over the song.',
 RING:'How long the strings ring after each stroke.',WAH:'The wah opens and closes with the strokes.',FILLS:'Little runs at the end of a phrase.',CHORUS:'Thickens the sound, slightly wobbly.',PHASER:'That swirling 70s whoosh.',
 DOUBLE:'A second take on the other side. Wider and fatter.',PICK:'Soft fingers or a hard, bright pick.',VARY:'How much the hook changes each time round.',WOW:'How far the filter jumps open on each note.',GLIDE:'Notes slide into the next one.',
 LAYER:'A second layer under the main sound.',RUNS:'Quick runs into the next phrase.',WIDTH:'Narrow in the middle or wide across the speakers.',MOTION:'Still lines or big gestures.',HATS:'How loud the hi-hats sit.',
 CONGAS:'How loud the hand drums sit.',TAMB:'How much tambourine shakes along.',COWBELL:'More cowbell. Always a valid answer.',SHAPE:'The order the arp plays the notes.',RATE:'How fast the arp runs.',RANGE:'How many octaves the arp climbs.'};
const TWEAK_L={drums:['Drum shop is open, recruit. Turn a knob and you hear it right away.','Shape the beat. BUSY adds ghost notes, HATS sets the hi-hats.','Your beat, your rules. RE-ROLL if you want another take.'],
 bass:['Bass shop. BUSY for more notes, SLIDE on the SOUND page for that rubber feel.','The low end is yours. REPEATS makes a short line loop round.','Shape the bassline. Less is often more down here.'],
 keys:['Chords on the bench. CHOP cuts them into stabs, VOICE spreads them out.','Tap a chord name to swap it. CHORDS CHANGE sets how fast they move.','Shape the chords. Keep them out of the bass and the guitar\'s way.'],
 chank:['Guitar time. WAH for the chew, STRUM ▾ for a new rhythm.','Shape the guitar. The CHORDS button decides if it moves or holds.','The guitar is yours. RING short for funk, long for shimmer.'],
 perc:['Percussion. Turn up the congas, the tambourine or the cowbell.','Shape the shakers and drums. BUSY adds more hits.','Percussion is the sparkle. Keep it light under a busy beat.'],
 lead:['The hook is yours. PLAYS sets how often it comes round.','Shape the hook. DOUBLED makes it fatter, ARP turns it into a run.','Hook shop. Keep it short and sweet.'],
 hstr:['Strings on the bench. STYLE ▾ for a different move.','Shape the strings. WIDTH spreads them across the speakers.','Keep the strings light. They should frame the hook, not fight it.']};
function tweakLine(p){const L=TWEAK_L[p];return L?rnd(L):null}
function knobLine(p,l,v){const d=KNOB_D[l];if(!d)return l+' '+v+'.';const o=rnd(SGT_OPEN[sgtDJ()?'dj':'drill']);return rnd([l+': '+v+'. '+d,o+' '+l+' set to '+v+'. '+d,d+' Now: '+v+'.'])}
/* listens to the whole band: one tip when parts clash or something is missing (null when all is well) */
function bandTip(p){const cur=S.walk.cur||{},P=S.players,on=q=>!!cur[q]&&P[q]&&!P[q].mute,dj=sgtDJ();
  if((p==='bass'||p==='chank')&&on('bass')&&on('chank')&&P.bass.dens>.62&&P.chank.dens>.62)return rnd(dj?['Bass and guitar are both talking at once. Turn BUSY down on one of them.','Two busy parts in the low mids. Let one of them breathe: BUSY down.','Bass and guitar are crowding each other. Calm one down and the groove opens up.']:['Bass and guitar are both talking at once, recruit. Turn BUSY down on one of them.','Two busy parts, one dance floor. BUSY down on bass or guitar, soldier.','Too much chatter down there. One of them needs to calm down. BUSY, recruit.']);
  if((p==='lead'||p==='hstr')&&on('lead')&&on('hstr'))return rnd(['Strings are playing too. Let the hook lead, they can answer.','Hook and strings both want the spotlight. Pick a sparse string style and let the hook sing.','Two melodies at once. Keep one of them quiet, or the song will tell you itself.']);
  if((p==='keys'||p==='bass')&&on('keys')&&on('bass')&&S.bassFollow===false)return rnd(['The chords move, the bass holds the root. Hypnotic. Or switch CHORDS to FOLLOWS on the bass screen.','Bass is staying put while the chords change. On purpose? Then keep it.','Chords are moving, the bass is not. Set CHORDS to FOLLOWS on the bass if it rubs.']);
  if(['vox','sample','feel','pack'].includes(p)&&!cur.lead&&!S.tipHook){S.tipHook=1;return rnd(['No hook yet. A groove without a hook is a dance without a name. HOOK is one tap back.','Still no hook. Fine for a deep groove, but the song will feel empty at the peak.','The hook step is empty. Go back to HOOK when you want something to hum.'])}
  if((p==='feel'||p==='pack')&&S.vox&&S.vox.some(v=>v.buf)&&!S.tipVox){S.tipVox=1;return rnd(['Your vocal is loaded. In SONG, WHEN decides where it sings.','The vocal is in. Check WHEN on the vocal pad so it sings at the right moments.','Vocal ready. Place it in the song with WHEN, or let AUTO do it.'])}
  return null}
function askFollow(){sgtSay('Chords changed! Should the bass follow the chords, or stay on the root?',[['FOLLOW',()=>{S.bassFollow=true;sgtSay('The bass follows. Smart.');saveSoon()}],['STAY ON ROOT',()=>{S.bassFollow=false;sgtSay('Bass holds the fort. Hypnotic!');saveSoon()}]])}
/* the dog: flat 70s style, sergeant cap and shades, bobbing on the kick */
function drawSgt(){const cv=$('#sgt');if(!cv)return;const g=cv.getContext('2d'),W=cv.width,k=W/80,bob=(S.kickFlash||0)*3*k;g.clearRect(0,0,W,W);g.save();g.translate(0,bob);
  const C=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x*k,y*k,r*k,0,6.283);g.fill()};
  g.fillStyle='#8a5a3b';g.beginPath();g.ellipse(17*k,40*k,9*k,17*k,.35,0,6.283);g.fill();g.beginPath();g.ellipse(63*k,40*k,9*k,17*k,-.35,0,6.283);g.fill();
  C(40,42,24,'#c98a55');C(40,56,13,'#e8c9a0');C(40,50,5,'#2a1d22');
  g.fillStyle='#e4572e';g.beginPath();g.ellipse(40*k,64*k,4*k,5*k,0,0,6.283);g.fill();
  g.fillStyle='#2a1d22';g.fillRect(22*k,34*k,36*k,3*k);C(30,38,8,'#2a1d22');C(50,38,8,'#2a1d22');C(30,38,6,'#2fa89a');C(50,38,6,'#e889a8');
  g.fillStyle='rgba(255,255,255,.55)';g.fillRect(26*k,35*k,3*k,2*k);g.fillRect(46*k,35*k,3*k,2*k);
  g.fillStyle='#5b6b3a';g.beginPath();g.moveTo(16*k,26*k);g.quadraticCurveTo(40*k,6*k,64*k,26*k);g.closePath();g.fill();g.fillRect(14*k,24*k,52*k,5*k);
  C(40,19,4,'#e8c547');g.restore()}

/* ---------- the screen ---------- */
/* v1.1: the strip fades out at an edge only where there are more steps to scroll to */
function stepFade(){const st=$('#wsteps');if(!st)return;st.classList.toggle('fl',st.scrollLeft>4);st.classList.toggle('fr',st.scrollLeft+st.clientWidth<st.scrollWidth-4)}
/* v0.202: the part a loop replaces is crossed out in the step tabs, with a LOOP badge */
function markSwap(){const on0=typeof smpOn==='function'&&smpOn();[...$('#wsteps').children].forEach((b,k)=>{const on=on0&&PL.includes(WALK[k])&&!smpPartOn(WALK[k]);b.classList.toggle('swapped',on);b.title=on?'Replaced by the sample loop':''})}
function buildWalk(){const st=$('#wsteps');st.textContent='';WALK.forEach((p,i)=>{const b=el('button','',WLABEL[p]);b.style.setProperty('--c',COL[p]||COL.vox);b.addEventListener('click',()=>goStep(i));st.append(b)});st.addEventListener('scroll',stepFade,{passive:true});

  $('#wfollow').addEventListener('click',()=>{S.bassFollow=S.bassFollow===false;S.askedFollow=true;dropCache('bass');sgtSay(S.bassFollow!==false?(S.walk.cur.keys?'The bass follows the chords.':'The bass will follow the chords as soon as you pick some.'):'The bass holds the root. Hypnotic.');saveSoon();refreshWalk()});
  $('#wgfollow').addEventListener('click',()=>{const gm=S.gtrDbl?'dbl':gtrFollows()?'fol':'hold';if(gm==='fol'){S.gtrFollow=false;S.gtrDbl=false}else if(gm==='hold')S.gtrDbl=true;else{S.gtrDbl=false;S.gtrFollow=true}sgtSay(S.gtrDbl?'The guitar plays the bass riff, up high.':S.gtrFollow?'The guitar moves with the chords.':'The guitar sits on one chord while the others move. Hypnotic.');saveSoon();refreshWalk()});
  $('#wdeal').addEventListener('click',()=>{const p=WALK[S.walk.step];S.walk.cards[p]=dealFor(p);refreshWalk()});
  /* v0.235: SOLO instead of SURPRISE ME: hear only this layer while you pick its card (tap again, or leave the step, to bring the band back) */
  $('#wdice').addEventListener('click',()=>{const p=WALK[S.walk.step];if(!PL.includes(p))return;ensureAudio();walkSolo(S.walkSolo===p?null:p);if(S.walkSolo&&!S.playing)start();refreshWalk()});
  /* v1.0: one place to write notes: MINE → WRITE (grid + LIVE pads). Parts without a writer keep the old EDIT grid */
  $('#wedit').addEventListener('click',()=>{const p=WALK[S.walk.step];ensureAudio();if(MINE_W[p]){S.mineLive=false;mineSheet(p,'write')}else editSheet(p)});
  $('#wplayb').addEventListener('click',()=>{ensureAudio();if(!S.playing)start();S.wPlay=!S.wPlay;refreshWalk()});
  $('#wtap').addEventListener('click',tapSheet);
  $('#wrate').addEventListener('click',()=>rateSheet());
  $('#wcardsb').addEventListener('click',()=>{S.wTweak=false;refreshWalk()});
  $('#wback').addEventListener('click',()=>{const p=WALK[S.walk.step];if(S.wTweak&&p!=='vox'&&p!=='feel'&&p!=='sample'){S.wTweak=false;refreshWalk()}else goStep(Math.max(0,S.walk.step-1))});
  $('#wimp').addEventListener('click',()=>{ensureAudio();if(!S.playing)start();improvise(WALK[S.walk.step]);drawKnobs(WALK[S.walk.step])});
  $('#wundo').addEventListener('click',()=>{const p=WALK[S.walk.step];undoPart(p);drawKnobs(p)});
  $('#wab').addEventListener('click',()=>{const p=WALK[S.walk.step];abPart(p);drawKnobs(p)});
  $('#wnext').addEventListener('click',()=>{if(S.walk.step<WALK.length-1)goStep(S.walk.step+1);else finish()})}
const dealFor0=p=>p==='bpm'?dealBpm():p==='key'?dealKeys():p==='pack'?dealPacks():SOUNDS[p]?dealFit(p):[];
/* v0.212: your saved loops are hook cards too. Sometimes one is dealt among the hooks; picking it loads the loop in place of the hook */
let LOOP_LIST=[];async function refreshLoops(){try{LOOP_LIST=(await loopAll()).filter(v=>v.kind!=='vox')}catch(e){LOOP_LIST=[]}}setTimeout(refreshLoops,1500);
function loopCard(v){return {p:'lead',loop:1,lid:v.id,title:String(v.name||'MY LOOP').toUpperCase().slice(0,24),sub:'your loop'+(v.credit&&!v.credit.file?' · '+v.credit.artist:''),_pv:el('span','wprev lpv','◉ SAMPLE LOOP')}}
function dealFor(p){const c=dealFor0(p);/* v0.237: one loop per groove, chosen on SAMPLE IT, so saved loops are no longer dealt among the hooks */
  /* v0.216: your own bass lines and chord rhythms are dealt now and then too */if(p!=='lead'&&typeof MINE_W!=='undefined'&&MINE_W[p]){const L=mineOwn(p).filter(O=>O.ev.length>2);if(L.length&&c.length&&Math.random()<.3){const O=rnd(L);c[c.length-1]={p,mine:1,mn:O.n,title:O.n,sub:'★ written by you',f:mineSpec(p,O),dens:MINE_W[p].tpl?.95:(S.players[p].dens||.6),rs:1}}}return c}
/* v1.0: in BUILD the sample loop joins like any layer: only once you have reached SAMPLE IT */
function goStep(i){if(S.walkSolo)walkSolo(null);S.walk.step=i;/* v1.0 faster digs: opening SAMPLE IT with no loop yet already fetches a record, so the first DIG is (nearly) instant */if(WALK[i]==='sample'&&typeof ctx!=='undefined'&&ctx&&!SMP&&smpPick()==='rec'){try{digAhead()}catch(e){}}if(WALK[i]==='sample')S.walk.smpOk=true;if(WALK[i]!=='sample')S.smpSolo=false;S.wPlay=false;S.wTweak=false;const p=WALK[i];if(p!=='vox'&&p!=='feel'&&p!=='sample'&&!S.walk.cards[p])S.walk.cards[p]=dealFor(p);sgtSay(SGT[p].hi);refreshWalk();saveSoon()}
function refreshWalk(){if(S.mode!=='walk')return;const i=S.walk.step,p=WALK[i],T=p==='feel'||p==='sample'||(!!S.wTweak&&p!=='vox'&&p!=='key'&&p!=='pack'&&p!=='bpm');
  [...$('#wsteps').children].forEach((b,k)=>{if(k>=WALK.length)return;b.classList.toggle('on',k===i);b.classList.toggle('done',k!==i&&(k<i||!!S.walk.cur[WALK[k]]))});markSwap();{const st=$('#wsteps'),b=st.children[i];if(b){const x=b.offsetLeft-(st.clientWidth-b.offsetWidth)/2;st.scrollTo({left:Math.max(0,x),behavior:st._seen?'smooth':'auto'});st._seen=1}const wc=$('#wcount');if(wc)wc.textContent=(i+1)+' / '+WALK.length;setTimeout(stepFade,350)}
  if(!$('#wsay').textContent)sgtSay(sgtText||SGT[p].hi,sgtBtns);
  const col=COL[p]||COL.vox;$('#walk').style.setProperty('--c',col);
  $('#wcards').hidden=T;$('#wknobs').hidden=!T;$('#wtweaks').hidden=true;
  if(T){if($('#wknobs').dataset.k!==p+i)drawKnobs(p)}else{$('#wknobs').dataset.k='';const box=$('#wcards');box.textContent='';
   if(p==='vox'){S.vox.forEach((v,k)=>{const b=el('button','wcard'+(v.buf?' on':''));b.append(el('b','',(v.name||'VOCAL '+(k+1)).toUpperCase().slice(0,18)),el('small','',v.buf?v.buf.duration.toFixed(1)+' s · '+(VOX_ROLES.find(r=>r[0]===voxRole(k))||[0,''])[1]+' · tap to play':'tap to record or load'));
     /* v1.0: tap plays it, the ✎ corner button edits it (no more long press) */
     b.addEventListener('click',()=>{ensureAudio();if(v.buf)playVox(k,ctx.currentTime+.02);else voxSheet(k,'get')});if(v.buf){const ed=el('span','wedit','✎');ed.addEventListener('click',ev=>{ev.stopPropagation();voxSheet(k)});b.append(ed)}box.append(b)});
     /* v0.230: one card to place your vocals in the song */{const n=S.vox.filter(q=>q.buf).length,b=el('button','wcard wmine');b.append(el('b','','IN THE SONG'),el('small','',n?'where each vocal plays: tap to arrange':'load a vocal first, then arrange it here'));b.addEventListener('click',()=>voxPlanSheet());box.append(b)}}
   else{if(!S.walk.cards[p])S.walk.cards[p]=dealFor(p);if(p==='key'&&!S.walk.cards.key.some(c=>c.own))S.walk.cards.key.push(ownKeyCard());const off=PL.includes(p)&&S.players[p]&&S.players[p].mute;S.walk.cards[p].forEach(c=>{const cur=S.walk.cur[p],on=c.mine?!!(S.players[p].spec&&S.players[p].spec.ownN===c.mn&&!off):c.loop?!!(SMP&&SMP.lid===c.lid&&S.smp.on):!off&&cur&&cur.title===c.title&&cur.sub===c.sub&&cur.rs===c.rs;
     const b=el('button','wcard'+(on?' on':'')+(S.qCard===c?' q':''));b.append(el('b','',c.title),el('small','',p==='bpm'&&c.short?c.short:cardSub(c)),p==='bpm'?(on?bpmPulse(c.bpm):el('span')):p==='key'?(c._pv||(c._pv=keyPrev(c))):p==='pack'?(c._pv||(c._pv=packPrev(c))):(c._pv||(c._pv=preview(c))));if((on||S.qCard===c)&&p!=='key'&&p!=='pack'&&p!=='bpm')b.append(el('em','wtap','TAP AGAIN TO TWEAK'));b.addEventListener('click',()=>p==='key'?(c.own?keyOwnSheet(c):pickKey(c)):p==='pack'?pickPack(c):pickCard(c));box.append(b)})
    /* v0.182: NONE, leave this part out of the groove (no bassline, no percussion...). Picking any card brings it back. */
    /* v1.0: CHORDS has no NONE card: the cards choose the progression, the KEYS ON/OFF button (next to SOLO) mutes the chord sound and keeps the progression */
    if(PL.includes(p)){if(p!=='keys'){const b=el('button','wcard wnone'+(off?' on':''));b.append(el('b','','NONE'),el('small','',off?'this part is out · tap a card to bring it back':'leave this part out'));
     b.addEventListener('click',()=>{ensureAudio();S.players[p].mute=!off;S.qCard=null;dirty();saveSoon();refreshWalk()});box.append(b)}box.append(mineCard(p));
     /* v1.0 CHORDS MUTE: the sixth card on CHORDS. Silences the chord sound, the progression keeps guiding bass, hook and strings */
     if(p==='keys'){const km=el('button','wcard wnone'+(off?' on':''));km.append(el('b','','CHORDS MUTE'),el('small','',off?'muted · the chords still guide the band · tap to hear them':'silence the chords, keep the progression'));
      km.addEventListener('click',()=>{ensureAudio();if(S.walkSolo)walkSolo(null);S.players.keys.mute=!off;dirty();saveSoon();refreshWalk()});box.append(km)}}}}
  /* v0.165: three ways to change things: DEAL AGAIN, SURPRISE ME, UNDO (IMPROVISE, A/B and MORPH are gone) */
  $('#wimp').hidden=true;$('#wab').hidden=true;$('#wundo').hidden=!T||p==='feel'||p==='sample';
  $('#wedit').hidden=p==='keys'||!(EDIT[p]||MINE_W[p])||!T;$('#wplayb').hidden=true;S.wPlay=false;$('#wtap').hidden=p!=='drums'||T;$('#wrate').hidden=!RATE_STEPS.includes(p)||!isDev();$('#wdeal').hidden=p==='vox'||p==='bpm'||T;$('#wdice').hidden=!PL.includes(p);{/* v1.1 BASS FOLLOWS CHORDS: always visible on the BASS and CHORDS card screens */const fb=$('#wfollow'),fo=S.bassFollow!==false;fb.hidden=!(['bass','keys'].includes(p)&&!T);fb.textContent=fo?'BASS FOLLOWS CHORDS':'BASS STAYS ON ROOT';fb.classList.toggle('on',fo);/* the same for the guitar: follows, holds one chord, or doubles the bass */const gb=$('#wgfollow'),gm=S.gtrDbl?'dbl':gtrFollows()?'fol':'hold';gb.hidden=!(p==='chank'&&!T);gb.textContent=gm==='dbl'?'GUITAR DOUBLES BASS':gm==='fol'?'GUITAR FOLLOWS CHORDS':'GUITAR HOLDS ONE CHORD';gb.classList.toggle('on',gm!=='hold')}$('#wdice').classList.toggle('on',S.walkSolo===p);$('#wdice').textContent=S.walkSolo===p?'SOLO ON':'SOLO';$('#wcardsb').hidden=true;$('#wback').textContent=T&&p!=='feel'&&p!=='sample'?'◂ CARDS':'◂ BACK';
  $('#wplayb').classList.toggle('on',!!S.wPlay);const pl=T&&(p==='bass'||p==='lead')&&S.wPlay;$('#wplay').hidden=!pl;$('#walk').classList.toggle('playing',pl);
  if(pl){S.sel=p;$('#strip').style.setProperty('--c',col);buildGrid()}
  $('#wback').disabled=i===0&&!T;{const nx=$('#wnext');nx.textContent='';if(i<WALK.length-1){nx.append('NEXT',el('span','nxp',': '+WLABEL[WALK[i+1]]),' ▸')}else nx.textContent='FINISH ▸'}}
/* ---------- KEY step: key and scale cards, each plays an arpeggio of its scale ---------- */
function dealKeys(){const ids=Object.keys(SCALES),out=[],used=new Set(),W=[['dorian',28],['aeolian',28],['ionian',18],['mixolydian',14],['harmonic',7],['phrygian',5]],pickSc=()=>{let t=Math.random()*100;for(const [s,w] of W){t-=w;if(t<0)return s}return 'aeolian'};
  const ROOTS=[4,5,6,7,8,9,9,2,0,10,11,1];let guard=0;while(out.length<5&&guard++<200){const sc=out.length===0&&!used.size?S.scale:pickSc(),k=out.length===0?S.key:(Math.random()<.75?rnd([4,5,7,9,9,2]):rnd(ROOTS)),id=k+sc;if(used.has(id))continue;used.add(id);
  out.push({p:'key',key:k,scale:sc,title:nnFor(k,k,sc)+' '+SCALES[sc].n,sub:SCALES[sc].d+' · '+camelot(k,sc),rs:rint()})}
  /* v1.0: more major keys: at least one sunny card (MAJOR or MIXOLYDIAN) in every deal, on a classic major-key root */
  if(!out.some(c=>c.scale==='ionian'||c.scale==='mixolydian')){const sc=Math.random()<.6?'ionian':'mixolydian',k=rnd([0,2,5,7,9,3]),c=out[out.length-1];Object.assign(c,{key:k,scale:sc,title:nnFor(k,k,sc)+' '+SCALES[sc].n,sub:SCALES[sc].d+' · '+camelot(k,sc)})}return out}
function keyPrev(c){const r=el('span','wprev kbprev'),k=c.key??S.key,sc=(SCALES[c.scale]||SCALES.aeolian).s.map(x=>(x+k)%12),WH=[0,2,4,5,7,9,11],BL=[[1,1],[3,2],[6,4],[8,5],[10,6]];
  const fill=pc=>pc===k%12?'var(--gold)':sc.includes(pc)?'#f3e6d0':'#3a2a30',ink=pc=>pc===k%12?'var(--gold)':sc.includes(pc)?'#2a1d22':'#120b0e';
  let s='<svg viewBox="0 0 70 40" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';WH.forEach((pc,i)=>{s+='<rect x="'+(i*10+.5)+'" y=".5" width="9" height="39" rx="1.5" fill="'+fill(pc)+'" stroke="#120b0e" stroke-width=".8"/>'});
  BL.forEach(([pc,at])=>{s+='<rect x="'+(at*10-3.2)+'" y=".5" width="6.4" height="24" rx="1" fill="'+(sc.includes(pc)||pc===k%12?(pc===k%12?'var(--gold)':'#c9b89f'):'#120b0e')+'" stroke="#120b0e" stroke-width=".8"/>'});
  r.innerHTML=s+'</svg>';return r}
/* v1.0: the 6th key card: pick any of the 12 notes and any of the 6 scales yourself */
/* v1.0: SOUND ▾ opens the whole list of sounds for a part; tap one to hear it, the groove keeps playing */
function sndSheet(p){sheet(b=>{b.classList.add('sndbox');b.append(el('h2','','SOUND · '+(WLABEL[p]||p).toUpperCase()));const g=el('div','sndgrid');
  SOUNDS[p].forEach(([id,n])=>{const x=btn(n,()=>{ensureAudio();pushHist(p);setSnd(p,id);if(ctx)applySounds();if(!S.playing)start();saveSoon();$('#wknobs').dataset.k='';sgtSay(rnd([n+' it is.',n+'. Listen to it with the band, not alone.',sgtDJ()?'Ah, '+n+'. Lovely.':n+'. Good choice, recruit.']));sndSheet(p)});if(id===sndId(p))x.classList.add('on');g.append(x)});
  b.append(g,el('p','minehint','Tap a sound to hear it in your groove.'),row(btn('DONE',()=>{closeSheet();$('#wknobs').dataset.k='';refreshWalk()},'gold')))})}
/* ---------- strings: the style list ---------- */
const STR_GROUPS=[['SWELLS',['swell','bloom','susrep','swellhit','swelldrop','callswell']],['HITS',['stab','twostabs','offbeat','pushed','dotted','clave','quarter','roll']],
 ['LINES',['line','held','pedal','answer','counter','climb','descend','discooct','octpulse','runs']],['MOVING',['trem','tremrise','tremgate','ost','fastost','slowost','falls','offfalls','rain']]];
const STR_TAKES=new Set(['line','held','answer','counter','climb','descend','ost','fastost','slowost']);
function strStyleNow(){const P=S.players.hstr;if(!P||!P.spec||P.spec.ownEv)return null;const k=kn('hstr','style',null);if(k!=null)return strByK(k);return P.spec.style||null}
function strStyleSheet(){sheet(b=>{b.classList.add('rhybox','strumbox','strbox');const cur=strStyleNow();b.append(el('h2','','STRINGS STYLE'),el('p','minehint','Same sound: only what the strings play changes.'));
  STR_GROUPS.forEach(([name,list])=>{b.append(el('h3','strgrp',name));const g=el('div','rhygrid rhy3');list.forEach(st=>{const x=el('button',st===cur?'on':'');x.append(el('b','',STR_NAMES[st].toUpperCase()));
    x.addEventListener('click',()=>{ensureAudio();const P=S.players.hstr;pushHist('hstr');if(S.kn&&S.kn.hstr)delete S.kn.hstr.style;P.spec={style:st};P.mor=null;P.kept=false;dropCache('hstr');regen('hstr');dirty();if(!S.playing)start();saveSoon();strStyleSheet()});g.append(x)});b.append(g)});
  b.append(row(btn('DONE',()=>{closeSheet();$('#wknobs').dataset.k='';refreshWalk()},'gold')))})}
function strumSheet(){sheet(b=>{b.classList.add('rhybox','strumbox');const P=S.players.chank,cur=P.spec&&P.spec.g!=null&&!P.spec.own&&P.spec.line==null?P.spec.g%GTR_LIB.length:-1;
  b.append(el('h2','','STRUM'),el('p','minehint','Same chords, same sound: only the strum changes.'));const g=el('div','rhygrid rhy3');
  GTR_LIB.forEach((L,i)=>{const x=el('button',i===cur?'on':''),v=el('span','rhyv');for(let s=0;s<16;s++){const c=el('i'),k=L[s%L.length];if(k==='R'||k==='r')c.className='h';else if(k&&k!=='.')c.className='hl';v.append(c)}
   x.append(el('b','',GTR_NAMES[i]||('STRUM '+(i+1))),v);x.addEventListener('click',()=>{ensureAudio();pushHist('chank');P.spec={g:i};P.mor=null;P.kept=false;dropCache('chank');regen('chank');dirty();if(!S.playing)start();saveSoon();strumSheet()});g.append(x)});
  b.append(g,row(btn('DONE',()=>{closeSheet();$('#wknobs').dataset.k='';refreshWalk()},'gold')))})}
function rhyName(L){const b=L.slice(0,16),h=[...b].map((c,s)=>c!=='.'?s:-1).filter(s=>s>=0);if(h.length<=2)return 'SPARSE';if(h.every(s=>s%4===2))return 'OFFBEAT';if(h.length>=7)return 'BUSY';if(h.some(s=>s%2===1))return 'SYNCOPATED';return 'STABS'}
function rhythmSheet(){sheet(b=>{b.classList.add('rhybox');const lib0=KEYS_LIB[keysKind()]||KEYS_LIB.piano,lib=keysAll(keysKind()),P=S.players.keys,pl=P.spec&&!P.spec.heldN&&!P.spec.own&&P.spec.l!=null?P.spec.l:-1,cur=pl<0?-1:lib.indexOf(keysRhy(keysKind(),pl)),seen={};
  b.append(el('h2','','CHORD RHYTHM'),el('p','minehint','Same chords, same sound: only the rhythm changes.'));const g=el('div','rhygrid');
  lib.forEach((L,i)=>{const n0=rhyName(L);seen[n0]=(seen[n0]||0)+1;const x=el('button',i===cur?'on':''),v=el('span','rhyv');for(let s=0;s<16;s++){const c=el('i');if(L[s]&&L[s]!=='.')c.className='h';v.append(c)}
   x.append(el('b','',n0+' '+seen[n0]),v);x.addEventListener('click',()=>{ensureAudio();pushHist('keys');P.spec={...(P.spec||{}),l:i<lib0.length?i:3000+i};delete P.spec.own;delete P.spec.ownN;delete P.spec.ownLen;delete P.spec.heldN;P.mor=null;P.kept=false;dropCache('keys');regen('keys');dirty();if(!S.playing)start();saveSoon();rhythmSheet()});g.append(x)});
  KEYS_HELD.forEach(h=>{const x=el('button',P.spec&&P.spec.heldN===h.n?'on':''),v=el('span','rhyv');for(let s=0;s<16;s++){const c=el('i'),on=h.own[s]!=='.',hold=h.len.some(([a,l])=>s>a&&s<a+l);if(on)c.className='h';else if(hold)c.className='hl';v.append(c)}
   x.append(el('b','',h.n),v);x.addEventListener('click',()=>{ensureAudio();pushHist('keys');P.spec={...(P.spec||{}),own:h.own,ownLen:h.len,heldN:h.n};delete P.spec.ownN;P.mor=null;P.kept=false;dropCache('keys');regen('keys');dirty();if(!S.playing)start();saveSoon();rhythmSheet()});g.append(x)});
  if(g.children.length>14)g.classList.add('rhy3');
  b.append(g,row(btn('DONE',()=>{closeSheet();$('#wknobs').dataset.k='';refreshWalk()},'gold')))})}
function ownKeyCard(){return {p:'key',own:1,key:S.key,scale:S.scale,title:'✋ MY OWN',sub:'any key, any scale',rs:-7}}
function keyOwnSheet(c){sheet(b=>{b.classList.add('keyown');const set=(k,sc)=>{c.key=k;c.scale=sc;c.sub=nnFor(k,k,sc)+' '+SCALES[sc].n+' · '+camelot(k,sc);delete c._pv;pickKey(c);keyOwnSheet(c)};
  b.append(el('h2','','MY OWN KEY'),el('p','minehint','Tap a note, then a scale. You hear it right away.'));
  const ng=el('div','konotes');[0,1,2,3,4,5,6,7,8,9,10,11].forEach(k=>{const x=btn(nnFor(k,k,c.scale),()=>set(k,c.scale));if(k===c.key)x.classList.add('on');ng.append(x)});b.append(ng);
  const sg=el('div','koscales');Object.entries(SCALES).forEach(([id,o])=>{const x=el('button',id===c.scale?'on':'');x.append(el('b','',o.n),el('small','',o.d));x.addEventListener('click',()=>set(c.key,id));sg.append(x)});b.append(sg);
  b.append(row(btn('DONE',()=>{closeSheet();refreshWalk()},'gold')))})}
function pickKey(c){ensureAudio();S.key=c.key;S.scale=c.scale;applyScale();setTempoNodes();if(ctx)setTimeout(kit,200);S.walk.cur.key=c;
  const base=pcNear(c.key,60),sc=SCALES[c.scale].s,t0=ctx.currentTime+.05,st=60/S.bpm/2;
  for(let s=0;s<15;s++){const d=s<8?s:14-s,m=base+sc[d%7]+12*Math.floor(d/7);rhodesChord(t0+s*st,[m],st*.9,.09)}
  rhodesChord(t0+15*st,[base,base+sc[2],base+sc[4],base+sc[6]],st*4,.07);
  sgtSay(c.title+'. '+rnd(SGT.key.ok));refresh();saveSoon()}

/* ---------- TWEAK THIS: 8 knobs per part, 4 for the pattern and 4 for the sound ---------- */
const kn=(p,k,d)=>S.kn&&S.kn[p]&&S.kn[p][k]!=null?S.kn[p][k]:d;
const setKn=(p,k,v)=>{S.kn=S.kn||{};S.kn[p]=S.kn[p]||{};S.kn[p][k]=v};
const regenKeep=p=>{const P=S.players[p];P.kept=false;regen(p);if(S.qCard&&S.qCard.p===p)S.qCard.dens=P.dens;dirty()};
const step3=(v,a)=>a[Math.min(a.length-1,Math.floor(v*a.length))];
const SND_TO_MIX={bass:'WEIGHT',lead:'CHORUS',chank:'CHORUS',keys:'TONE',hstr:'TONE'};let KN_MIXER=false;/* the mixer screen asks for the MIX page with FILTER in it */
/* v1.0: drums and perc have knob pages too (NOTES and MIX, 4 knobs each), like every other part */const KPAGED=p=>!!SND_SHAPE[p]||p==='drums'||p==='perc';
function knobsFor(p){const P=S.players[p],K=[];const add=(l,get,set,show)=>K.push({l,get,set,show});
  const busy=()=>add('BUSY',()=>P.dens,v=>{P.dens=v;regenKeep(p)},v=>v<.35?'calm':v<.7?'grooving':'busy');
  const oct=()=>add('OCTAVE',()=>(kn(p,'oct',0)+1)/2,v=>setKn(p,'oct',step3(v,[-1,0,1])),v=>['low','mid','high'][Math.min(2,Math.floor(v*3))]);
  const len=()=>add('LENGTH',()=>(kn(p,'len',1)-.3)/1.3,v=>setKn(p,'len',.3+v*1.3),v=>v<.3?'short':v<.6?'as made':'long');
  const glide=()=>add('GLIDE',()=>kn(p,'glide',0),v=>setKn(p,'glide',v),kAmt);
  const lvl=(k,l)=>add(l,()=>kn(p,k,1)/1.6,v=>setKn(p,k,v*1.6),kLvl);
  /* v1.0: three pages of 4: NOTES (what it plays), SOUND (filter first, then how the notes sound), MIX (grit, echo, level) */
  const kpg=KPAGED(p)?((S.kPg||{})[p]||'notes'):null;
  /* v1.0: FILTER is the first knob of the SOUND page; the knob it replaces there (SND_TO_MIX) sits on the MIX page in its place */
  const filt=()=>add('FILTER',()=>lpfToV(lpfHz(p))/100,v=>{S.lpf[p]=vToLpf(v*100);if(ctx)setLPF(p)},()=>{const hz=lpfEff(p);return hz<700?'closed':hz<1800?'dark':hz<4500?'warm':hz<10000?'bright':'open'});
  if(kpg==='sound'){filt();sndKnobs(p,add);const i=K.findIndex(k=>k.l===SND_TO_MIX[p]);if(i>0)K.splice(i,1);return K}
  /* v1.1 MOVE page (chords only): PHASER and TREMOLO for electric pianos, WAH for clavinets, each off at zero */
  if(kpg==='move'&&p==='keys'&&keysMoves()){const pc=kAmt,mk=(id,l)=>add(l,()=>kn(p,id,0),v=>{setKn(p,id,v);try{keysMove()}catch(e){}},pc);if(KM_EP.has(keysKind())){mk('kph','PHASER');mk('ktrem','TREMOLO')}else mk('kwah','WAH');return K}
  /* v1.001 FEEL: each part is dragged ahead or back in the picture itself. The knobs are SWING (it used to hide in SETTINGS), HUMAN and BAND (the whole band earlier or later together) */
  if(p==='feel'){const FK=['hat','sn','bass','chank','keys','perc','lead'];
   add('SWING',()=>clamp((swing()-.5)/.12,0,1),v=>{S.swing=Math.round((.5+v*.12)*100)/100},()=>kSwing(swing())+' · '+Math.round(swing()*100)+'%');
   add('HUMAN',()=>(S.feel&&S.feel.human!=null?S.feel.human:.15),v=>{S.feel.human=v},v=>v<.05?'machine':v<.4?'loose':'drunk');
   add('BAND',()=>{const a=FK.reduce((x,k)=>x+((S.feel&&S.feel[k])||0),0)/FK.length;return (a+25)/50},v=>{const a=FK.reduce((x,k)=>x+((S.feel&&S.feel[k])||0),0)/FK.length,dl=Math.round(v*50-25-a);if(dl)FK.forEach(k=>{S.feel[k]=clamp(((S.feel[k])||0)+dl,-25,25)})},()=>{const a=Math.round(FK.reduce((x,k)=>x+((S.feel&&S.feel[k])||0),0)/FK.length);return a===0?'in the middle':a<0?'all '+(-a)+' ms ahead':'all '+a+' ms back'});return K}
  if(p==='sample'){/* v0.206: knobs in two pages, SOUND and GROOVE */const sk=(k,l,d,show,pg)=>{add(l,()=>smpK(k,d),v=>{setKn('sample',k,v);if(ctx)smpApply()},show);K[K.length-1].pg=pg},pg=x=>{K[K.length-1].pg=x};
   sk('filter','FILTER',1,v=>kWord(v,KW.filt),'sound');sk('res','RES',.3,v=>kWord(v,KW.res),'sound');
   sk('ftype','TYPE',0,()=>smpFT()[1],'sound');sk('sweep','SWEEP',0,()=>smpSW()[1],'sound');sk('phaser','PHASER',0,kAmt,'sound');sk('vinyl','VINYL',0,kAmt,'sound');
   /* v1.0: CHOP is a picker with pictures now (chopGrid), REPLACES sits above the wave as a switch */
   add('LENGTH',()=>SMP_LEN.findIndex(x=>x[0]===smpLen())/(SMP_LEN.length-1),v=>{S.smpLen=SMP_LEN[Math.round(v*(SMP_LEN.length-1))][0]},()=>smpLenName().toLowerCase());pg('groove');
   add('PITCH',()=>smpK('pitch',.5),v=>setKn('sample','pitch',v),v=>{const st=Math.round(v*24-12);return st===0?'original':(st>0?'+':'')+st+' st'});pg('groove');
   sk('pump','PUMP',.5,v=>kWord(v,KW.pump),'groove');return K}
  if(p==='key'){add('TEMPO',()=>(S.bpm-90)/44,v=>{S.bpm=Math.round(90+v*44);setTempoNodes()},()=>S.bpm+' bpm');add('SWING',()=>(swing()-.5)/.12,v=>{S.swing=.5+v*.12},()=>kSwing(swing()));
   add('PUMP',()=>S.pump,v=>{S.pump=v;S.pumpSet=true},v=>kWord(v,KW.pump));add('TAPE',()=>S.grit,v=>{S.grit=v;setGrit()},v=>kWord(v,KW.tape));return K}
  if(p==='drums'){busy();lvl('kick','KICK');lvl('sn','SNARE');lvl('hat','HATS')}
  else if(p==='bass'){const sh=(k,l,d,show)=>add(l,()=>kn(p,k,d),v=>{setKn(p,k,v);reshape(p)},show);
   {sh('busy','BUSY',.5,v=>v<.2?'sparse':v<.42?'calm':v<.58?'as made':v<.8?'busy':'very busy');sh('push','PUSH',0,v=>v<.05?'on the beat':v<.5?'pushed':'syncopated');
   if(['evolve','pulse','held'].includes(bassStyle()))sh('move','MOVE',.5,v=>v<.25?'still':v<.55?'drifting':'evolving');else sh('walk','WALK',0,v=>v<.05?'roots':v<.5?'moving':'walking')}oct()}
  else if(p==='keys'){const sh=(k,l,d,show)=>add(l,()=>kn(p,k,d),v=>{setKn(p,k,v);reshape(p)},show);
   sh('busy','BUSY',.5,v=>v<.2?'one hit':v<.42?'calm':v<.58?'as made':v<.8?'comping':'busy');sh('push','PUSH',0,v=>v<.05?'on the beat':'pushed');
   sh('chop','CHOP',0,v=>v<.05?'off':v<.35?'doubles':v<.65?'triplets':'stutter');sh('voice','VOICE',.15,v=>v<.2?'close':v<.45?'inversions':v<.7?'open':'high & wide')}
  else if(p==='chank'){busy();add('RING',()=>(kn(p,'ring',1)-.4)/3.6,v=>{setKn(p,'ring',.4+v*3.6);applySounds()},v=>v<.08?'choked':v<.25?'as made':v<.6?'ringing':'long');
   add('WAH',()=>kn(p,'wah',0),v=>{setKn(p,'wah',v);setWah()},v=>v<.05?'off':v<=.55?'sweep '+Math.round(v/.55*100)+'%':'sync');add('FILLS',()=>kn(p,'fills',.4),v=>setKn(p,'fills',v),v=>v<.2?'off':v<.6?'every 8 bars':'every 4 bars')}
  else if(p==='perc'){busy();lvl('conga','CONGAS');add('TAMB',()=>kn(p,'tamb',.55),v=>setKn(p,'tamb',v),v=>v<.03?'off':v<.4?'soft':v<.75?'shaking':'loud');lvl('cow','COWBELL')}
  else if(p==='lead'&&hookKind()==='arp'){
   add('SHAPE',()=>kn(p,'arpShape',0),v=>setKn(p,'arpShape',v),v=>ARP_SHAPES[Math.min(4,Math.floor(v*5))]);
   add('RATE',()=>kn(p,'arpRate',.5),v=>{const was=arpRate(.5);setKn(p,'arpRate',v);if(arpRate(.5)!==was){S.players.lead.kept=false;regen('lead')}},v=>ARP_RATE_NAME[ARP_RATES[Math.min(2,Math.floor(v*3))]]);
   add('RANGE',()=>kn(p,'arpRange',.5),v=>setKn(p,'arpRange',v),v=>{const r=1+Math.min(2,Math.floor(v*3));return r+(r>1?' octaves':' octave')});oct()}
  else if(p==='lead'){const sh=(k,l,d,show)=>add(l,()=>kn(p,k,d),v=>{setKn(p,k,v);reshape(p)},show);
   sh('busy','BUSY',.5,v=>v<.2?'bare':v<.42?'calm':v<.58?'as made':'ornate');sh('push','PUSH',0,v=>v<.05?'on the beat':'pushed');
   sh('vary','VARY',.3,v=>v<.2?'repeat':v<.6?'answer':v<.8?'lift':'turn around');oct()}
  else if(p==='hstr'){/* v1.0: STYLE is a tap list now (STYLE ▾), it was 32 styles on one knob */
   add('RUNS',()=>kn(p,'runs',0),v=>{setKn(p,'runs',v);regenKeep(p)},v=>v<.15?'none':v<.5?'one run up':v<.6?'longer run':v<.85?'two runs':'runs + a fall');
   add('WIDTH',()=>kn(p,'width',.3),v=>{setKn(p,'width',v);drawRoll()},v=>v<.33?'close':v<.66?'open + octave':'wide + octave');
   add('MOTION',()=>kn(p,'motion',.3),v=>setKn(p,'motion',v),v=>v<.3?'still':v<.65?'moving':'big gestures');
   /* v1.0 a fourth knob: the whole section an octave down or up */add('OCTAVE',()=>(kn(p,'oct',0)+1)/2,v=>{setKn(p,'oct',step3(v,[-1,0,1]));drawRoll()},v=>['low','mid','high'][Math.min(2,Math.floor(v*3))])}
  /* the sound, for every part */
  if(kpg==='notes')return K;if(kpg==='mix')K.length=0;
  if(kpg==='mix'&&!KN_MIXER){const T=[];sndKnobs(p,(l,get,set,show)=>T.push({l,get,set,show}));const m=T.find(k=>k.l===SND_TO_MIX[p]);if(m)K.push(m);else filt()}else filt();
  /* v1.0 bass, hook, chords, strings and guitar have PUMP on their MIX page where GRIT was (GRIT stays on the mixer screen). The bass PUMP is how deep it ducks under the kick */
  if((PUMP_OWN[p]!=null||p==='bass')&&kpg==='mix'&&!KN_MIXER)add('PUMP',()=>kn(p,'pump',p==='bass'?.5:PUMP_OWN[p]),v=>setKn(p,'pump',v),v=>kWord(v,KW.pump));
  else add('GRIT',()=>gritOf(p),v=>{S.pgrit[p]=v;if(ctx)setDrive(p)},v=>kWord(v,KW.grit));
  if(p==='lead')add('ECHO',()=>kn(p,'echo',.2),v=>{setKn(p,'echo',v);applySounds()},v=>v<.03?'off':v<.35?'a touch':v<.7?'ping-pong':'drenched');
  else if(p==='bass')add('ECHO',()=>kn(p,'echo',bassStyle()==='moog'||bassTone()==='seq'?.5:0),v=>setKn(p,'echo',v),v=>v<.03?'off':v<.4?'a touch':v<.7?'sequencer':'deep');
  else add('SPACE',()=>spaceOf(p),v=>{S.pspace[p]=v;if(ctx)setSpace()},v=>kWord(v,KW.space));
  add('LEVEL',()=>(kn(p,'db',0)+12)/18,v=>{setKn(p,'db',Math.round(-12+v*18));if(ctx)applySounds()},()=>kDb(kn(p,'db',0)));
  K.push({l:'MORPH',hidden:1,get:()=>S.players[p].mor?S.players[p].mor.m:0,set:v=>setMorph(p,v),show:v=>''});return K}
const SHOW_MORPH=false;
const keysMoves=()=>KM_EP.has(keysKind())||KM_CLAV.has(keysKind());
function drawKnobs(p){try{markSwap()}catch(e){}if(S.kPg&&S.kPg[p]==='move'&&!(p==='keys'&&keysMoves()))S.kPg[p]='notes';const box=$('#wknobs');box.textContent='';box.dataset.k=p+S.walk.step;const cur=S.walk.cur[p];
  const head=el('div','khead'),kt=el('div','kt'),chips=el('div','kchips');head.append(kt);kt.append(el('b','',p==='key'?'GROOVE SETTINGS':p==='feel'?'THE FEEL':p==='sample'?'SAMPLE IT':'TWEAK THIS'),el('small','',p==='sample'?(SMP?(SMP.credit?'ⓘ '+creditLine(SMP.credit):S.smp.on?'replaces '+smpMixL()+' · '+CHOPS[chopIdx()][0]:'sample ready, switched off'):'record 2 bars of your band'):p==='feel'?'drag a part ahead of the beat, or back':p==='key'?nn(S.key)+' '+SCALES[S.scale].n+' · tempo, swing, pump and tape':p==='hstr'&&strStyleNow()?STR_NAMES[strStyleNow()].toUpperCase()+' · '+sndName(p):(cur?cur.title+' · ':'')+sndName(p)));
  if(p==='sample'&&SMP&&SMP.credit){const sm=kt.querySelector('small');if(sm){sm.classList.add('kcredit');sm.addEventListener('click',creditSheet)}}
  /* v1.1 the buttons above the roll, three looks: RE-ROLL (an action, always first), settings (name above, value below, gold when on) and lists (▾) */
  const tools=chips,band=PL.includes(p);if(band)tools.classList.add('ktools');
  if(ROLL_EDIT.has(p)||(p==='hstr'&&STR_TAKES.has(strStyleNow()))){tools.append(kchip('act','','↻ RE-ROLL',()=>{ensureAudio();if(p==='hstr'){const P=S.players.hstr;pushHist('hstr');P.rs=rint();P.mor=null;dropCache('hstr');regenKeep('hstr');saveSoon();drawRoll();sgtTip('reroll',p)}else{reRoll(p);sgtTip('reroll',p)}}))}
  if(p==='bass'||p==='lead'){const LN=[32,16,8,4],NM={32:'ALL BARS',16:'1 BAR',8:'½ BAR',4:'1 BEAT'};const lb=kchip('cyc','REPEATS',NM[kn(p,'loop',32)],()=>{pushHist(p);const cur=kn(p,'loop',32),nx=LN[(LN.indexOf(cur)+1)%LN.length];setKn(p,'loop',nx);dropCache(p);kset(lb,NM[nx],nx!==32);sgtSay(nx===32?'Full line again.':nx===4?'One beat, round and round. Hypnotic!':'Shorter loop. Tighter groove.');saveSoon()},kn(p,'loop',32)!==32);tools.append(lb)}
  if(p==='keys'){const RT=[...SPLITS,'1 CHORD / 2 BARS'],cur=()=>S.chordRate===2?4:(S.split||0);const sb=kchip('cyc','CHANGES',RT[cur()],()=>{const n=(cur()+1)%RT.length;if(n===4){S.chordRate=2;S.split=0}else{S.chordRate=1;S.split=n}kset(sb,RT[n]);
   sgtSay(n===4?'Each chord holds for 2 bars. An 8-bar journey, very deep.':n?'Two chords in one bar. The harmony moves faster!':'One chord per bar. Calm and hypnotic.');dropCache('keys');saveSoon()});tools.append(sb);
   if(!SUSTAIN.has(keysKind()))tools.append(kchip('menu','','RHYTHM',()=>{ensureAudio();rhythmSheet()}));

   /* slide-ins = passing chords: the last beat slides in from a half step below, for the whole band */
   {const ps=kchip('cyc','SLIDE-INS',S.passing?'ON':'OFF',()=>{S.passing=!S.passing;kset(ps,S.passing?'ON':'OFF',S.passing);sgtSay(S.passing?rnd(['Slide-ins on: the last beat slides in from a half step below.','A little chromatic slide into every new chord. Very Philly.']):'No more slide-ins.');saveSoon()},S.passing);tools.append(ps)}
   /* v1.0 CHORD SHAPE also holds the top lines: VOICED, PARALLEL, then the four lines the top note can walk */
   {const SH=['VOICED','PARALLEL','TOP: ARCH','TOP: RISE','TOP: FALL','TOP: WAVE'],TK=[null,null,'arch','rise','fall','wave'],cur=()=>S.parallel?1:S.keysTop?Math.max(2,TK.indexOf(S.keysTop)):0;
    const pv=kchip('cyc','VOICING',SH[cur()],()=>{const n=(cur()+1)%SH.length;S.parallel=n===1;S.keysTop=TK[n];kset(pv,SH[n],n>0);sgtSay(n===1?rnd(['Chord memory! One shape, slid up and down. Pure house.','Parallel chords. The same stab on every root, like an old sampler.']):n>1?rnd(['The top note walks a little tune now. Same chords, new story.','Listen to the top of the chords: it moves.']):'Back to voiced chords: each one finds its own smooth shape.');saveSoon();drawRoll()},cur()>0);tools.append(pv)}
   /* v1.0 ENDINGS: how a phrase ends, one chip. TURNAROUND is bar 8 (the V chord pulls back to the top); the other three are every fourth bar */
   {const LV=['AS WRITTEN','OCTAVE UP','A BREATH','EXTRA HIT'],LK=[null,'up','rest','hit'],cur=()=>Math.max(0,LK.indexOf(S.keysLift||null));
    const lb=kchip('cyc','ENDINGS',LV[cur()],()=>{const n=(cur()+1)%LV.length;S.keysLift=LK[n];kset(lb,LV[n],n>0);sgtSay(n===1?'Every fourth bar the chords jump up an octave. A little lift.':n===2?'Every fourth bar the chords take a breath on the last beat.':n===3?'One extra hit before the last beat of every fourth bar.':'The chords end as written. Band endings are behind the tempo button.');saveSoon()},cur()>0);tools.append(lb)}}
  if(p==='bass'){const has=!!(S.walk.cur&&S.walk.cur.keys),fo=S.bassFollow!==false;
   tools.append(kchip('cyc',has?'FOLLOWS':'NO CHORDS',!has?'ONE NOTE':fo?'THE CHORDS':'THE ROOT',()=>{if(!has){sgtSay('Pick chords first. Until then the bass stays on the home chord.');return}S.bassFollow=!fo;dropCache('bass');sgtSay(S.bassFollow?'The bass follows the chords.':'The bass holds the root. Hypnotic.');saveSoon();drawKnobs(p)},has&&fo))}
  /* GUITAR: STRUM ▾ (all strums in a list), CHORD SHAPES, AMP and WITH THE CHORDS */
  if(p==='chank'){tools.append(kchip('menu','','STRUM',()=>{ensureAudio();strumSheet()}));
   const shv=()=>(GTR_SHAPE_N[S.gtrShape]||GTR_SHAPE_N.auto).replace(/^SHAPES: /,''),vb=kchip('cyc','GUITAR SHAPE',shv(),()=>{S.gtrShape=GTR_SHAPES[(GTR_SHAPES.indexOf(S.gtrShape||'auto')+1)%GTR_SHAPES.length];kset(vb,shv());saveSoon();drawRoll()});tools.append(vb);
   const amv=()=>gtrAmp().n.replace(/^AMP: /,''),ab=kchip('cyc','AMP',amv(),()=>{const K=Object.keys(GTR_AMPS);S.gtrAmp=K[(K.indexOf(S.gtrAmp||'desk')+1)%K.length];kset(ab,amv());if(ctx)applySounds();saveSoon()});tools.append(ab);
   {const fo=gtrFollows(),dm=S.gtrDbl?'dbl':fo?'fol':'hold';tools.append(kchip('cyc','FOLLOWS',dm==='dbl'?'THE BASS':dm==='fol'?'THE CHORDS':'ONE CHORD',()=>{if(dm==='fol'){S.gtrFollow=false;S.gtrDbl=false}else if(dm==='hold'){S.gtrDbl=true}else{S.gtrDbl=false;S.gtrFollow=true}
     sgtSay(S.gtrDbl?rnd(['The guitar plays the bass riff, up high. Boogie unison!','Guitar and bass in unison. Tight as a drum.','Doubled riff. Make sure the bass line is a good one.']):S.gtrFollow?'The guitar moves with the chords.':'The guitar sits on one chord while the others move. Hypnotic.');saveSoon();drawKnobs(p);drawRoll()},dm!=='hold'))}}
  /* STRINGS: STYLE ▾ (all moves in a list); RE-ROLL (first) brings another written line for the styles that have them */
  if(p==='hstr'){tools.append(kchip('menu','','STYLE',()=>{ensureAudio();strStyleSheet()}));const dh=kchip('cyc','FOLLOWS',S.strDbl?'THE HOOK':'OWN LINE',()=>{S.strDbl=!S.strDbl;kset(dh,S.strDbl?'THE HOOK':'OWN LINE',S.strDbl);sgtSay(S.strDbl?rnd(['Strings in unison with the hook, an octave up. Very Philly.','The strings now sing the hook with it. Big and lush.','Hook and strings as one line. Classic orchestral disco.']):'The strings play their own part again.');saveSoon()},S.strDbl);tools.append(dh)}
  if((p==='keys'&&keysKind()==='brass')||(p==='hstr'&&strKind()==='pbrsec')||(p==='lead'&&/brass/.test(hookTone()))){const fb=kchip('cyc','BRASS',S.brassFall?'FALLS OFF':'HOLDS',()=>{S.brassFall=!S.brassFall;kset(fb,S.brassFall?'FALLS OFF':'HOLDS',S.brassFall);sgtSay(S.brassFall?rnd(['Horn fall-offs! Each stab drops away at the end.','The brass falls off the note, like a real horn section.','Fall-offs on. Very 1976.']):'The brass holds its notes again.');saveSoon()},S.brassFall);tools.append(fb)}
  if(p==='lead'){const hb=kchip('cyc','FOLLOWS',S.hookDbl?'THE BASS':'OWN LINE',()=>{S.hookDbl=!S.hookDbl;kset(hb,S.hookDbl?'THE BASS':'OWN LINE',S.hookDbl);sgtSay(S.hookDbl?(['dub','held','evolve','pulse'].includes(bassStyle())?'Long bass notes make a sleepy shadow. Try a bass with a riff.':'The hook plays the bass riff, up high. That is doubling.'):'The hook plays its own line again.');saveSoon()},S.hookDbl);tools.append(hb)}
  if(p==='lead'){const pb=kchip('cyc','SCALE',S.penta?'5 NOTES':'7 NOTES',()=>{S.penta=!S.penta;kset(pb,S.penta?'5 NOTES':'7 NOTES');sgtSay(S.penta?'Pentatonic. Five safe notes, pure funk.':'All seven notes of the scale.');saveSoon()});tools.append(pb);
   const arp=hookKind()==='arp';tools.append(kchip('cyc','ARP',arp?'ON':'OFF',()=>{ensureAudio();toggleArp();sgtSay(hookKind()==='arp'?'Arp on. Turn SHAPE, RATE and RANGE to make it yours.':'Back to the written hook.');drawKnobs(p)},arp));
   const DB=[0,12,7,5,-12],DN={0:'NO',12:'+ OCTAVE',7:'+ FIFTH',5:'+ FOURTH','-12':'+ LOW OCTAVE'},db=kchip('cyc','DOUBLED',DN[S.leadDbl||0],()=>{S.leadDbl=DB[(DB.indexOf(S.leadDbl||0)+1)%DB.length];kset(db,DN[S.leadDbl],!!S.leadDbl);sgtSay(S.leadDbl===-12?'Low octave. On piano hooks the left hand plays the root.':S.leadDbl===5?'Parallel fourths. Gritty French riff energy!':S.leadDbl===7?'Fifths. Big and bold.':S.leadDbl===12?'Octaves. Fat and clear.':'Single line. Clean.');saveSoon()},!!S.leadDbl);tools.append(db);
   const eb=kchip('cyc','PLAYS','EVERY '+(S.hookEvery||4)+' BARS',()=>{const e=S.hookEvery||4;S.hookEvery=e===2?4:e===4?8:2;kset(eb,'EVERY '+S.hookEvery+' BARS');sgtSay(S.hookEvery===8?'Rare as a disco ball in daylight. Classy.':S.hookEvery===2?'Hook on repeat! Bold move.':'Once every 4 bars. Perfect.');saveSoon()});tools.append(eb)}
  if(band)tools.classList.add('kc'+Math.min(3,tools.children.length));
  /* v0.220: FEEL presets (ms: minus = ahead of the beat, plus = laid back) */
  if(p==='feel'){const FP=[['TIGHT','On the grid. Clean and punchy.',{hat:0,sn:0,bass:0,chank:0,keys:0,perc:0,lead:0,human:.05}],['LIVE','Like a live band: hats push, snare and keys sit back.',{hat:-4,sn:6,bass:3,chank:-5,keys:5,perc:-3,lead:4,human:.25}],
    ['LAZY','Everything leans back. Lazy and heavy.',{hat:2,sn:12,bass:8,chank:10,keys:8,perc:4,lead:8,human:.2}],['PUSHED','Rushing forward. Urgent, peak time.',{hat:-7,sn:-2,bass:-4,chank:-8,keys:-4,perc:-6,lead:-3,human:.15}],['DRUNK','Loose and swaying. Use with care!',{hat:-8,sn:16,bass:6,chank:-10,keys:12,perc:-6,lead:10,human:.55}]];
   chips.classList.add('kfpgrid');FP.forEach(([n,d,v])=>{const on=S.feel&&Object.entries(v).every(([k,x])=>Math.abs((S.feel[k]??(k==='human'?null:0))-x)<.01);const x=el('button','kevery kfp'+(on?' on':''),n);x.addEventListener('click',()=>{S.feel={...(S.feel||{}),...v};S.feelOff=false;sgtSay(n+': '+d);saveSoon();drawKnobs(p)});chips.append(x)});
   {const x=el('button','kevery kfp kfoff'+(S.feelOff?' on':''),S.feelOff?'WITHOUT: ON':'HEAR WITHOUT');x.addEventListener('click',()=>{ensureAudio();S.feelOff=!S.feelOff;if(!S.playing)start();sgtSay(S.feelOff?'Dead on the grid now. Tap again to get your feel back and hear the difference.':'Your feel is back.');drawKnobs(p)});chips.append(x)}}
  /* v1.0: ● REC MOVES (knob automation) removed: too fiddly */
  const smpRows=p==='sample'?smpTop(p):null;
  if(p!=='key'&&p!=='feel'&&p!=='sample'){const sb=el('button','','SOUND ▾');sb.addEventListener('click',()=>{ensureAudio();sndSheet(p)});head.append(sb)}
  box.append(head);
  if(smpRows)smpRows.forEach(r=>box.append(r));
  else if(chips.children.length)box.append(chips);
  if(p==='keys'){const sr=el('div','kchips srow');sr.append(el('span','slab','CHORDS'));S.slots.forEach((ci,k)=>{const x=el('button','kevery',chordName(ci));x.addEventListener('click',()=>slotSheet(k,()=>drawKnobs(p)));sr.append(x)});box.append(sr)}if(p!=='key'){const rc=el('canvas');rc.id='roll';box.append(rc);if(p==='feel'){rc.style.height='min(34vh,260px)';feelDrag(rc)}/* v1.0: the roll only shows the part; write your own notes in MINE → WRITE */requestAnimationFrame(sizeRoll)}
  if(p!=='key'&&p!=='feel'&&p!=='sample'&&S.walk.cards[p]&&S.walk.cards[p].length>1){const P=S.players[p],mr=el('div','kmorph'),inp=el('input');inp.type='range';inp.min=0;inp.max=100;inp.value=Math.round((P.mor?P.mor.m:0)*100);
   const tb=el('button','',P.mor?'→ '+P.mor.title+' ▸':'→ NEXT CARD ▸');tb.addEventListener('click',()=>{const c=morphTarget(p,true);if(c){tb.textContent='→ '+c.title+' ▸';setMorph(p,inp.value/100)}});
   inp.addEventListener('pointerdown',()=>pushHist(p));inp.addEventListener('input',()=>{ensureAudio();if(!P.mor){const c=morphTarget(p);if(c)tb.textContent='→ '+c.title+' ▸'}const v=inp.value/100;setMorph(p,v);recWrite(p,'MORPH',v)});
   mr.append(el('b','','MORPH'),inp,tb);if(SHOW_MORPH)box.append(mr)}
  if(p==='sample'){if(smpView()==='get')return;if(S.smpPicking&&DIG&&SMP&&SMP.from==='rec')return;box.append(smpTabs(p));if((S.smpPage||'sound')==='tools'){box.append(smpTools(p));return}if(S.smpPage==='groove'){box.append(chopGrid(p));const RR=[[2,'8THS'],[1,'16THS'],[.5,'32NDS']],ri=S.smpRptRate??1,rw=el('div','srow2'),rb=el('button','ksmp kgo krpt'+(S.smpRpt?' on':''),'⟲ BEAT REPEAT');rb.addEventListener('click',()=>{smpRepeatGo(ri);rb.classList.add('on')});const rr=el('button','ksmp kset',RR.find(x=>x[0]===ri)[1]+' ▸');rr.addEventListener('click',()=>{const i=RR.findIndex(x=>x[0]===ri);S.smpRptRate=RR[(i+1)%3][0];drawKnobs(p)});const tw=el('button','ksmp kset'+(chopTurn()?' on':''),chopTurn()?'CHOP: AT THE TURN':'CHOP: ALWAYS');tw.addEventListener('click',()=>{S.kn=S.kn||{};S.kn.sample={...(S.kn.sample||{}),chopTurn:!chopTurn()};sgtSay(chopTurn()?'The loop plays straight; your chop only comes in on bars 7 and 8.':'The chop plays all the time.');saveSoon();drawKnobs(p)});rw.append(tw,rb,rr);box.append(rw)}/* v1.0: BUILD UP removed from the sampler (song blocks have their own build settings) */S.smpBuild=null;}
  if(KPAGED(p)){const t=el('div','seg smptabs ktabs'),cur=(S.kPg||{})[p]||'notes';[['notes','NOTES'],...(SND_SHAPE[p]?[['sound','SOUND']]:[]),...(p==='keys'&&keysMoves()?[['move','MOVE']]:[]),['mix','MIX']].forEach(([k,l])=>{const b=btn(l,()=>{S.kPg={...(S.kPg||{}),[p]:k};drawKnobs(p)});if(cur===k)b.classList.add('on');t.append(b)});box.append(t)}
  const grid=el('div','kgrid');
  knobsFor(p).filter(K=>!K.hidden&&(p!=='sample'||K.pg===(S.smpPage||'sound'))).forEach(K=>{const w=el('div','knob'),dial=el('div','dial'),val=el('small');let v=clamp(K.get(),0,1);const show=()=>{dial.style.setProperty('--v',v);val.textContent=K.show(v)};
   if(S.lanes&&S.lanes[p]&&S.lanes[p][K.l])w.classList.add('auto');
   let y0=null,v0=0,lastTap=0;dial.addEventListener('pointerdown',e=>{ensureAudio();pushHist(p);dial.setPointerCapture(e.pointerId);y0=e.clientY;v0=v;const now=performance.now();if(now-lastTap<300){K.set(.5);v=clamp(K.get(),0,1);show();saveSoon()}lastTap=now});
   dial.addEventListener('pointermove',e=>{if(y0==null)return;const nv=clamp(v0+(y0-e.clientY)/160,0,1);if(Math.abs(nv-v)<.004)return;v=nv;K.set(v);recWrite(p,K.l,v);if(S.recMv)w.classList.add('auto');show()});
   const up=()=>{if(y0==null)return;y0=null;v=clamp(K.get(),0,1);show();saveSoon();if(PL.includes(p)){const t=(K.l==='BUSY'&&bandTip(p))||knobLine(p,K.l,K.show(v));sgtSay(t)}};dial.addEventListener('pointerup',up);dial.addEventListener('pointercancel',up);
   w.append(dial,el('b','',K.l),val);show();grid.append(w)});box.append(grid)}
/* v1.1 a tool button: 'act' does something now, 'cyc' is a setting (name above its value, gold when on), 'menu' opens a list */
function kchip(kind,cap,val,fn,on){const b=el('button','kevery k'+kind+(on?' on':''));if(kind==='act')b.textContent=val;else if(kind==='menu')b.textContent=val+' ▾';else b.append(el('small','',cap),el('b','',val));b.addEventListener('click',fn);return b}
function sgtTip(kind,p,x){try{const L=SGT_TIPS[kind];if(!L)return;const f=typeof L==='function'?L(p,x):L;const a=Array.isArray(f)?f:[f];if(a.length)sgtSay(a[Math.floor(Math.random()*a.length)])}catch(e){}}
const SGT_TIPS={reroll:['Same idea, new take. Keep rolling till it grooves.','Fresh take, same job. Like it? Keep it.','Rolled. Listen for one bar before you judge.']};
function kset(b,val,on){const x=b.querySelector('b');if(x)x.textContent=val;else b.textContent=val;if(on!=null)b.classList.toggle('on',!!on)}
/* a small picture of the card's rhythm: one bar per 16th */
function preview(c){const pat=previewPat(c);
  const r=el('span','wprev');
  if(c.p==='drums'||c.p==='perc'){r.classList.add('rows');(c.p==='perc'?[['C',e=>e.hi||e.lo],['B',e=>e.cb],['S',e=>e.sh||e.tb]]:[['KICK',e=>e.k],['SNARE',e=>e.sn||e.cp||e.gh],['HATS',e=>e.oh||e.ch||e.ph||e.ho||e.rd]]).forEach(([l,f])=>{const row=el('span','wrow');for(let s=0;s<16;s++){const v=pat[s]?f(pat[s])||0:0,i=el('i');i.style.opacity=v?.35+.65*v:.1;row.append(i)}r.append(row)});return r}
  if(c.p==='hstr'){const v=Array(32).fill(0);pat.forEach((e,s)=>{if(!e)return;const h=e.t==='stab'?1:e.t==='hit'?.75:e.t==='trem'?.4:e.t==='swell'?.45:e.t==='ost'?.3+e.c*.12:e.t==='fall'?.3:clamp((e.i-5)/9,.3,1);for(let k=0;k<(e.t==='swell'||e.t==='line'?e.len||1:1)&&s+k<32;k++)v[s+k]=Math.max(v[s+k],h*(k?.8:1))});
   v.forEach((h,s)=>{const i=el('i');i.style.height=(8+h*92)+'%';i.style.opacity=h?1:.15;if(s===16)i.style.marginLeft='4px';r.append(i)});return r}
  if(c.p==='lead'){for(let s=0;s<32;s++){const e=pat[s],i=el('i');const v=!e?0:e.c!=null?clamp(.2+e.c/7,.1,1):e.i!=null?clamp((e.i-5)/14,.1,1):e.arp!=null?.3+.2*e.arp:e.ac!=null?.3+e.ac/30:.6;i.style.height=(8+v*92)+'%';i.style.opacity=v?1:.15;if(s===16)i.style.marginLeft='4px';r.append(i)}return r}
  const H={0:.3,3:.5,4:.55,5:.62,b:.78,o:1,g:.2,2:.4,6:.7,l:.1,h:1};
  /* approach notes show low; held notes fill their length */
  for(let s=0;s<16;s++){const e=pat[s],i=el('i');const v=!e?0:c.p==='chank'?(e.k==='R'?1:e.k==='m'?.55:.3):c.p==='bass'?(e.ghost?.15:e.ap?.35:e.ln?.7:H[e.tone]||.4):c.p==='lead'?(e.mo!=null?.35+.05*e.mo:e.arp!=null?.3+.2*e.arp:.6):Object.keys(e).length?.8:0;i.style.height=(8+v*92)+'%';i.style.opacity=v?1:.15;r.append(i)}return r}

/* ---------- editors: one voice at a time, 16 big buttons, bar 1 or bar 2 ---------- */
const VEL=[0,.45,.7,1];
const EDIT={
 drums:{voices:[['k','KICK'],['sn','SNARE'],['cp','CLAP'],['ch','HAT'],['ph','PEDAL HAT'],['ho','HALF OPEN'],['oh','OPEN HAT'],['rd','RIDE'],['rim','RIM'],['gh','GHOST'],['rs','REVERSE'],['lz','LASER']],get:(e,v)=>e[v]||0,set:(e,v,x)=>{if(x)e[v]=x;else delete e[v];return e},cyc:x=>VEL[(VEL.indexOf(VEL.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a))+1)%4],lab:x=>x?(x<.6?'soft':x<.9?'mid':'LOUD'):''},
 perc:{voices:[['hi','CONGA HI'],['lo','CONGA LO'],['cb','COWBELL'],['sh','SHAKER'],['tb','TAMB']],get:(e,v)=>e[v]||0,set:(e,v,x)=>{if(x)e[v]=x;else delete e[v];return e},cyc:x=>VEL[(VEL.indexOf(VEL.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a))+1)%4],lab:x=>x?(x<.6?'soft':x<.9?'mid':'LOUD'):''},
 chank:{voices:[['k','STROKES']],get:e=>e?e.k:'',set:(e,v,x)=>x?{k:x,up:0,v:x==='R'?1:.8}:null,cyc:x=>({'':'m',m:'R',R:'r',r:'n',n:'d',d:''})[x||''],lab:x=>({m:'mute',R:'RING',r:'top 3',n:'single',d:'dead'})[x]||''},
 bass:{voices:[['n','NOTES']],get:e=>e?(e.ln?'L':e.tone||'0'):'',set:(e,v,x)=>x?(x==='L'?{ln:1,len:1}:{tone:x,len:1,acc:0}):null,cyc:x=>({'':'0',0:'o',o:'5',5:'3',3:'b',b:'L',L:''})[x||''],lab:x=>({0:'root',o:'oct',5:'5th',3:'3rd',b:'7th',L:'lead'})[x]||''}};
function editSheet(p){const E=EDIT[p];if(!E)return;ensureAudio();pushHist(p);let vi=0,bar=0;const P=S.players[p];
  sheet(b=>{const tabs=el('div','seg etabs'),grid=el('div','egrid'),bars=el('div','seg');
   const draw=()=>{[...tabs.children].forEach((x,k)=>x.classList.toggle('on',k===vi));[...bars.children].forEach((x,k)=>x.classList.toggle('on',k===bar));grid.textContent='';const v=E.voices[vi][0];
    for(let s=0;s<16;s++){const st=bar*16+s,val=E.get(P.pat[st]||(p==='drums'||p==='perc'?{}:null),v),c=el('button',val?'on':'');c.style.setProperty('--c',COL[p]);c.style.setProperty('--v',typeof val==='number'?val:val?1:0);
     c.append(el('small','',String(s/4+1|0)+(s%4?'.'+(s%4+1):'')),el('b','',E.lab(val)));if(s%4===0)c.classList.add('beat');
     c.addEventListener('click',()=>{const cur=E.get(P.pat[st]||(p==='drums'||p==='perc'?{}:null),v),nx=E.cyc(cur);P.pat[st]=E.set(P.pat[st]?{...P.pat[st]}:(p==='drums'||p==='perc'?{}:null),v,nx);P.patB=P.pat;P.kept=true;dropCache(p);dirty();saveSoon();draw()});grid.append(c)}};
   E.voices.forEach(([k,l],i)=>{const x=btn(l,()=>{vi=i;draw()});tabs.append(x)});/* v1.0: a 4-bar card shows all 4 bars, so your edits reach bars 3 and 4 too */(P.pat.length>=64?['1','2','3','4']:['BAR 1','BAR 2']).forEach((l,i)=>bars.append(btn(l,()=>{bar=i;draw()})));
   b.append(el('h2','','EDIT '+WLABEL[p]),tabs,grid,row(bars,btn('CLEAR',()=>{const v=E.voices[vi][0];for(let s=0;s<P.pat.length;s++)P.pat[s]=E.set(P.pat[s]?{...P.pat[s]}:(p==='drums'||p==='perc'?{}:null),v,E.voices.length>1?0:'');P.patB=P.pat;P.kept=true;dropCache(p);dirty();draw()}),btn('DONE',closeSheet,'gold')));
   if(!S.playing)start();draw()})}
/* tap a rhythm: optional, steers the cards (rim accents, congas, hook rhythm) */
function tapSheet(){ensureAudio();sheet(b=>{const pad=el('div','tappad','TAP');pad.addEventListener('pointerdown',e=>{e.preventDefault();seedTap();pad.classList.remove('hit');void pad.offsetWidth;pad.classList.add('hit')});
  b.append(el('h2','','GOT A RHYTHM IN YOUR HEAD?'),el('p','','Tap it on the pad in time with the loop. Pause for a few seconds to start over. The cards will follow your rhythm.'),pad,row(btn('DONE',()=>{S.walk.cards[WALK[S.walk.step]]=deal(WALK[S.walk.step]);closeSheet()},'gold')))})}

/* ---------- the finish: mirror ball reveal, then the crate ---------- */
function finish(){ensureAudio();if(!S.playing)start();const t=S.playing?nextBarTime():ctx.currentTime+.1;crash(t,1);stringStab(t,S.slots[0]);
  const ov=$('#reveal');ov.hidden=false;const name=el('input');name.type='text';name.maxLength=28;name.placeholder='Name your groove';name.value=S.loopName||'';
  const box=$('#revbox');box.textContent='';const msg=el('p','','Ladies and gentlemen... your groove! Sgt. Groove is very proud. Very relaxed. Very funky.');
  const after=el('div','frow');/* v1.0: saving is optional: SONG and NEW GROOVE are there right away */
  const ask=el('div','');const save=btn('SAVE IT',()=>{nameCheck(name.value.trim()||('Groove '+new Date().toLocaleDateString()),crateList().map(x=>x.name),ask,n=>{S.loopName=n;name.value=n;crateSave(n);msg.textContent='"'+n+'" is in MY GROOVES. Now what, cool cat?';save.hidden=true})},);
  after.append(btn('＋ NEW GROOVE',()=>{ov.hidden=true;newGrooveGo()}),btn('TO SONG ▸',()=>{ov.hidden=true;S.plan=null;enterTrack();sizeLater()},'gold'));
  box.append(el('h2','','YOUR GROOVE'),msg,name,ask,row(save,btn('TWEAK MORE',()=>{ov.hidden=true;S.mode='walk';refresh();sizeLater()})),after);revealT0=performance.now()}
let revealT0=0;
function drawReveal(now){const ov=$('#reveal');if(!ov||ov.hidden)return;const cv=$('#revball'),g=cv.getContext('2d'),W=cv.width,R=W*.42,cx=W/2,cy=W/2,t=(now-revealT0)/1000,rot=t*.9;
  g.clearRect(0,0,W,W);g.save();g.beginPath();g.arc(cx,cy,R,0,6.283);g.clip();g.fillStyle='#4a3a40';g.fillRect(0,0,W,W);const cols=['#e4572e','#f3a712','#e8c547','#2fa89a','#a297e0','#e889a8'];
  for(let la=-9;la<=9;la++){const y=cy+la*R/9.5,rw=Math.sqrt(Math.max(0,R*R-(la*R/9.5)**2));for(let lo=0;lo<22;lo++){const ph=(lo/22*Math.PI+rot)%Math.PI,x=cx-Math.cos(ph)*rw,wd=Math.max(1,Math.sin(ph)*rw*.15),sh=Math.sin(ph*3+la*1.7+Math.floor(rot*2));
   g.fillStyle=sh>.8?'#f3e6d0':cols[(la+lo+30)%6];g.globalAlpha=.5+.4*Math.max(0,sh);g.fillRect(x-wd/2,y-R/22,wd,R/11)}}g.restore();g.globalAlpha=1}
function newLoop(startup){const keepEra=S.era;flagsClear();if(typeof smpForget==='function')smpForget(startup);S.bpmSet=false;S.pumpSet=false;S.blkSet={};S.plan=null;S.selBlk=null;PL.forEach(p=>{const P=S.players[p];P.spec=null;P.rs=rint();P.kept=false;P.lock=false;P.mute=false;P.dens=DEFDENS[p]});S.seed.fill(false);DEFSEED.forEach(s=>S.seed[s]=true);
  S.bassStyle=S.hookKind=null;/* v1.0: a new groove starts from scratch: every sound, the pack, swing, tempo, scale and the vocals reset too */S.kit=S.percSnd=S.bassTone=S.gtrSnd=S.keysSound=S.hookTone=S.strSnd=null;S.pack=null;S.swing=null;S.leadDbl=0;S.scale='aeolian';S.bpm=118;S.hist={};S.voxPlan=null;S.vox.forEach(v=>{v.buf=null;v.bufR=null;v.bufT=null;v.credit=null});S.slots=[0,2,0,2];S.walk={step:0,cards:{},cur:{}};S.kn={};S.strV=2;S.bassV=2;S.loopName='';S.era='disco';S.key=9;S.pump=.12;try{applyScale();setTempoNodes();applySounds();if(ctx)kit()}catch(e){}regenAll(true);S.mode='walk';goStep(0);refresh();sizeLater()}

/* ---------- the crate: saved loops in this browser ---------- */
const CRATE_KEY='discodasco_crate';
function crateList(){try{return JSON.parse(localStorage.getItem(CRATE_KEY))||[]}catch(e){return[]}}
/* everything a song needs (the same list load() restores), minus the step you were on */
/* switches a groove carries that are not card settings: saved with the groove, and cleared for a new groove or an older groove that never had them */
const GROOVE_FLAGS=['togEnd','hookDbl','gtrDbl','strDbl','keysLift','turnaround','passing','parallel','keysTop','brassFall'];function flagsClear(){GROOVE_FLAGS.forEach(k=>{S[k]=k==='keysLift'||k==='keysTop'?null:false});delete S.packMoves}
const SONG_KEYS=[...GROOVE_FLAGS,'packMoves','chordRate','gtrShape','gtrAmp','mst','voxDb','blkSet','voxPlan','voxManual','form','smpBlk','smpLen','smpStart','smpSrc','digVox','pack','digG','smpKey','penta','dense','leadDbl','split','vint','feel','lanes','kn','scale','hookEvery','pgrit','pspace','bassFollow','gtrFollow','strV','bassV','percSnd','gtrSnd','strSnd','swing','vamp','blk','auto','bpm','era','key','seed','slots','players','bassMode','wah','pump','fx','loose','keysSound','hsOct','kit','bassStyle','hookKind','grit','bassTone','hookTone','lpf'];
function snapshot(){const o={};SONG_KEYS.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});o.key=(S.key-(S.keyLift||0)+12)%12;return JSON.parse(JSON.stringify(o))}
/* v0.198: names must not silently overwrite. If the name is taken: REPLACE it or KEEP BOTH (saved as "name 2") */
function freeName(n,names){if(!names.includes(n))return n;let i=2;while(names.includes(n+' '+i))i++;return n+' '+i}
function nameCheck(n,names,box,save){box.textContent='';if(!names.includes(n)){save(n,false);return}
  const q=el('p','','There is already one called "'+n+'".'),r=el('div','frow');r.append(btn('REPLACE',()=>{box.textContent='';save(n,true)}),btn('KEEP BOTH',()=>{box.textContent='';save(freeName(n,names),false)},'gold'));box.append(q,r)}
function crateSave(name){const L=crateList().filter(x=>x.name!==name);L.unshift({name,date:Date.now(),s:snapshot()});/* v1.0: no limit of 40 (it dropped the oldest groove without a word); the loop and vocals are saved with the groove */if(crateWrite(L)){try{grooveAudioSave(name).then(()=>auSweep())}catch(e){}}}
/* v1.0 strings pass: a groove saved before it (no strV) keeps the strings it was made with: the darker filter, its old level and the run at the end.
   It lives in the groove's own knobs, so a new groove starts with the new strings */
/* v1.1 bass register: a groove saved before it (no bassV) in the keys G to B keeps the bass where it was, by setting its own OCTAVE knob one step up */
function bassKeepOld(o){if(!o||o.bassV===2)return o;o.bassV=2;const k=((+o.key||0)%12+12)%12;if(k<7||!(o.players&&o.players.bass&&o.players.bass.spec))return o;o.kn=o.kn||{};const b=o.kn.bass=o.kn.bass||{};b.oct=Math.min(1,(b.oct||0)+1);return o}
function strKeepOld(o){bassKeepOld(o);if(!o||o.strV===2)return o;o.strV=2;if(!(o.players&&o.players.hstr&&o.players.hstr.spec))return o;o.kn=o.kn||{};const k=o.kn.hstr=o.kn.hstr||{};k.v1=1;if(k.runs==null)k.runs=.2;if(k.db==null)k.db=5;return o}
function crateLoad(i){const x=crateList()[i];if(!x)return;grooveApply(x);try{grooveAudioLoad(x)}catch(e){}closeSheet();enterTrack();toast('Loaded "'+x.name+'"');saveSoon()}
/* crateSheet: see 57-library.js */

/* ---------- piano roll on the tweak page: the 2 bars as they will play, with the playhead ---------- */
const ROLL_ROWS={drums:[['KICK',e=>e.k],['SNARE',e=>e.sn||e.gh||e.rs],['CLAP',e=>e.cp],['HAT',e=>e.ch||e.ph],['OPEN',e=>e.oh||e.ho],['RIDE',e=>e.rd||e.rim]],perc:[['HI',e=>e.hi],['LO',e=>e.lo],['BELL',e=>e.cb],['SHAKE',e=>e.sh],['TAMB',e=>e.tb]]};
function sizeRoll(){const c=$('#roll');if(!c)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d)}
function rollNotes(p,src){const pat=src||patFor(p,'A'),out=[];const ci=s=>slotAt(s>>4),nci=s=>slotAt((s>>4)+1);
  for(let s=0;s<64;s++){const e=pat[s];if(!e)continue;const c=ci(s),L0=out.length;
   if(p==='bass'){const b=!bassFollows()?S.slots[0]:c,m=e.ap!=null?(()=>{const c2=s%16>=12?(!bassFollows()?b:nci(s)):b;return bassRoot(c2)+bassOff(e.ap,c2)-1})():e.ln?bassRoot(!bassFollows()?b:nci(s))-1:e.tone!=null?bassRoot(b)+bassOff(e.tone,b):e.off!=null?snap(bassRoot(b)+e.off):bassRoot(b)-1;out.push({s,len:(e.len||1),m:m+12*kn('bass','oct',0),v:e.ghost?.4:1})}
   else if(p==='lead'){const m=e.c!=null?chordTone(c,e.c,55):e.arp!=null?arpPitch(e,c,s):e.mo!=null?snap(pcNear((S.key+CH[c].off)%12,60)+e.mo):leadPitch(e);out.push({s,len:(e.len||1),m:m+12*kn('lead','oct',0),v:1})}
   else if(p==='keys')voiceNotes(chordNotes(c,55),e.inv,e.open).forEach(m=>out.push({s,len:e.len||1,m,v:e.v||.8}));
   else if(p==='chank'&&e.ln!=null)out.push({s,len:e.len||1,m:gtrFollows()?chordTone(c,e.ln,52):gtrHoldFix(chordTone(S.slots[0],e.ln,52),c),v:.9});
   else if(p==='chank')gtrVoicing(c).forEach(m=>out.push({s,len:e.k==='R'?1.6:.6,m,v:e.k==='R'?1:e.k==='m'?.6:.3}));
   else if(p==='hstr'){const w=kn('hstr','width',.3);if(e.t==='stab'||e.t==='hit'||e.t==='trem')strNotes(c,w).forEach(m=>out.push({s,len:e.t==='trem'?.6:1,m,v:e.t==='trem'?.5:1}));else if(e.t==='swell')strSwellNotes(c).forEach(m=>out.push({s,len:e.len||12,m,v:.6}));
    else if(e.t==='ost')out.push({s,len:1.6,m:chordTone(c,e.c)+12,v:1});else if(e.t==='run')out.push({s,len:1,m:pcNear(S.key,64)+SCALE[e.i%7]+12*Math.floor(e.i/7),v:.9});else if(e.t==='line')out.push({s,len:e.len||4,m:hsPitch(e,c),v:1})}
   if(e.lock)for(let k=L0;k<out.length;k++)out[k].lock=1}
  return out}
let ROLL_MINE=null;
function drawRoll(){const cv=$('#roll');if(!cv||!cv.width)return;const p=WALK[S.walk.step];if(!S.players[p]&&p!=='feel'&&p!=='sample')return;const g=cv.getContext('2d'),W=cv.width,H=cv.height,d=W/cv.clientWidth,L=30*d,col=COL[p]||COL.vox;
  g.clearRect(0,0,W,H);g.fillStyle='#261a1f';g.fillRect(0,0,W,H);const N64=64,sw=(W-L)/N64,X=s=>L+s*sw;
  for(let s=0;s<N64;s+=4){g.fillStyle=s%16===0?'rgba(243,230,208,.16)':'rgba(243,230,208,.06)';g.fillRect(X(s),0,Math.max(1,d),H)}
  g.font=`600 ${11*d}px 'Barlow Condensed',sans-serif`;g.textBaseline='middle';
  if(p==='feel'){drawPocket(g,W,H,L,d);return}if(p==='sample'){drawSample(g,W,H,L,d);return}
  if(ROLL_ROWS[p]){const R=ROLL_ROWS[p],rh=H/R.length,pat=patFor(p,'A');ROLLV={p,rows:R.length};
   R.forEach(([l,f],i)=>{g.fillStyle='#bfae9a';g.fillText(l,3*d,(i+.5)*rh);for(let s=0;s<N64;s++){const e=pat[s],v=e?f(e)||0:0;if(!v)continue;g.globalAlpha=.35+.65*v;g.fillStyle=col;g.fillRect(X(s)+d,i*rh+rh*.18,sw-2*d,rh*.64);if(e.lock){g.globalAlpha=1;g.strokeStyle='#f3e6d0';g.lineWidth=1.5*d;g.strokeRect(X(s)+d,i*rh+rh*.18,sw-2*d,rh*.64)}}g.globalAlpha=1})}
  else{const N=rollNotes(p);{const base=p==='bass'?bassBase()+12*kn('bass','oct',0):p==='lead'?leadBase()+12+12*kn('lead','oct',0):60;let lo=N.length?Math.min(...N.map(n=>n.m))-2:base-4,hi=N.length?Math.max(...N.map(n=>n.m))+2:base+10;if(hi-lo<14){const c=(hi+lo)/2;lo=Math.floor(c-7);hi=lo+14}
    if(ROLLV.hold&&ROLLV.p===p){lo=ROLLV.lo;hi=ROLLV.hi}ROLLV={...ROLLV,p,lo,hi,rows:0};
    const rh=H/(hi-lo+1),Y=m=>(hi-m)*rh;for(let m=lo;m<=hi;m++){const pc=((m%12)+12)%12,blk=[1,3,6,8,10].includes(pc),inS=SCALE.includes(((m-S.key)%12+12)%12);
     g.fillStyle=blk?'#1d1418':'#e9dcc6';g.fillRect(0,Y(m),L*.6,rh-.5);if(inS){g.fillStyle='rgba(243,230,208,.045)';g.fillRect(L,Y(m),W-L,rh)}
     if(pc===S.key%12){g.fillStyle='#bfae9a';g.fillText(nn(pc),L*.64,Y(m)+rh/2)}}
    /* v1.0: a line you wrote: your notes faint, the notes BUSY / WALK / PUSH add in bright gold */
    let mine=null;if(mineOwnSpecAny(p)){try{const P=S.players[p],ck=p+'|'+bassFollows()+'|'+(P.spec.own||JSON.stringify(P.spec.ownEv||''))+'|'+S.key+S.scale+S.slots.join()+kn(p,'oct',0);if(!ROLL_MINE||ROLL_MINE.k!==ck){let R=GEN[p](S.seed,P.dens,rng(P.rs));if(R.length<64)R=R.concat(R);ROLL_MINE={k:ck,set:new Set(rollNotes(p,R).map(n=>n.s+':'+n.m))}}mine=ROLL_MINE.set;
     if(N.every(n=>mine.has(n.s+':'+n.m)))mine=null;else{g.font=`700 ${11*d}px 'Barlow Condensed',sans-serif`;g.textAlign='right';g.fillStyle='#e9b949';g.fillText('+ ADDED',W-4*d,9*d);const aw=g.measureText('+ ADDED').width;g.fillStyle='rgba(243,230,208,.7)';g.fillText('YOURS ·',W-10*d-aw,9*d);g.textAlign='left'}}catch(x){mine=null}}
    N.forEach(n=>{const add=mine&&!mine.has(n.s+':'+n.m);g.globalAlpha=mine?(add?1:.6):.4+.6*n.v;g.fillStyle=add?'#e9b949':col;g.fillRect(X(n.s)+d,Y(n.m)+.5,Math.max(sw*n.len-2*d,2*d),Math.max(rh-1,2*d));if(n.lock){g.globalAlpha=1;g.strokeStyle='#f3e6d0';g.lineWidth=1.5*d;g.strokeRect(X(n.s)+d,Y(n.m)+.5,Math.max(sw*n.len-2*d,2*d),Math.max(rh-1,2*d))}});g.globalAlpha=1}}
  /* v1.0: the chords' roll names each bar's chord */
  if(p==='keys'){g.font=`700 ${11*d}px 'Barlow Condensed',sans-serif`;g.textAlign='left';g.textBaseline='top';for(let k=0;k<4;k++){const n=chordName(slotAt(k))+(S.chordRate===2?' / '+chShort(slotAt(k+4)):'');g.fillStyle='rgba(29,20,24,.75)';g.fillRect(X(k*16)+2*d,2*d,g.measureText(n).width+6*d,13*d);g.fillStyle='#f3e6d0';g.fillText(n,X(k*16)+5*d,3*d)}g.textBaseline='middle'}
  if(S.playing&&S.ui.s>=0){g.fillStyle='#f3e6d0';g.fillRect(X(S.ui.s%64),0,Math.max(2,1.5*d),H)}}

/* the pocket: one beat, zoomed in. Each part sits early or late by its FEEL offset; the haze shows the HUMAN looseness */
const FEEL_ROWS=[['HATS','hat','drums'],['SNARE','sn','drums'],['BASS','bass','bass'],['GUITAR','chank','chank'],['CHORDS','keys','keys'],['PERC','perc','perc'],['HOOK','lead','lead']];
/* v1.001 the FEEL picture is the control: drag a part's marker left (ahead of the beat) or right (laid back). Near the middle it snaps to on time */
function drawPocket(g,W,H,L,d){const rows=FEEL_ROWS,rh=H/rows.length,LL=58*d,RR=W-64*d,cx=(LL+RR)/2,scale=(RR-LL)/2/25;
  for(let i=0;i<rows.length;i++){if(i%2){g.fillStyle='rgba(243,230,208,.035)';g.fillRect(0,i*rh,W,rh)}}
  g.fillStyle='rgba(243,230,208,.3)';g.fillRect(cx-d,0,2*d,H);[-20,-10,10,20].forEach(m=>{g.fillStyle='rgba(243,230,208,.08)';g.fillRect(cx+m*scale,0,d,H)});
  const hu=human();rows.forEach(([l,k,col],i)=>{const y=i*rh,ms=feelMs(k),x=cx+ms*scale;g.fillStyle='#bfae9a';g.textAlign='left';g.fillText(l,6*d,y+rh/2);
   if(hu>.02){g.fillStyle=COL[col];g.globalAlpha=.25;g.fillRect(x-hu*9*scale,y+rh*.3,hu*18*scale,rh*.4);g.globalAlpha=1}
   g.fillStyle=COL[col];g.beginPath();if(g.roundRect)g.roundRect(x-7*d,y+rh*.14,14*d,rh*.72,5*d);else g.rect(x-7*d,y+rh*.14,14*d,rh*.72);g.fill();
   g.fillStyle=ms?'#f3e6d0':'#8d7f70';g.textAlign='right';g.fillText(ms===0?'on time':ms<0?(-ms)+' ahead':ms+' back',W-5*d,y+rh/2)});g.textAlign='left'}
function feelDrag(cv){let on=false;const set=ev=>{const r=cv.getBoundingClientRect(),i=clamp(Math.floor((ev.clientY-r.top)/(r.height/FEEL_ROWS.length)),0,FEEL_ROWS.length-1),LL=58,RR=r.width-64,cx=(LL+RR)/2,sc=(RR-LL)/2/25;
   let ms=clamp(Math.round((ev.clientX-r.left-cx)/sc),-25,25);if(Math.abs(ms)<=1)ms=0;const k=FEEL_ROWS[feelDrag.row!=null?feelDrag.row:i][1];S.feel=S.feel||{};if(S.feel[k]!==ms){S.feel[k]=ms;S.feelOff=false;drawRoll()}};
  cv.style.touchAction='none';cv.addEventListener('pointerdown',ev=>{ensureAudio();on=true;try{cv.setPointerCapture(ev.pointerId)}catch(e){}const r=cv.getBoundingClientRect();feelDrag.row=clamp(Math.floor((ev.clientY-r.top)/(r.height/FEEL_ROWS.length)),0,FEEL_ROWS.length-1);set(ev);if(!S.playing)start()});
  cv.addEventListener('pointermove',ev=>{if(on)set(ev)});const end=()=>{if(!on)return;on=false;feelDrag.row=null;saveSoon();drawKnobs('feel')};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}

/* ---------- v0.206 SAMPLE IT, tidied: two views (GET A SAMPLE / PLAY WITH IT), options only for the chosen source, tabs for SOUND / GROOVE / TOOLS ---------- */
function smpView(){return !SMP||S.smpView==='get'?'get':'play'}
function smpPick(){return S.smpPick||(SMP&&SMP.from)||'rec'}
function smpTop(p){const R=[],redo=()=>drawKnobs(p),act=(t,f,c)=>{const b=el('button','ksmp '+(c||''),t);b.addEventListener('click',f);return b},rowOf=(cls,...xs)=>{const r=el('div','srow2 '+cls);r.append(...xs);return r};
 const st=!S.smp.on?0:S.smpSolo?2:1,ob=act(['LOOP OFF','LOOP ON','🎧 SOLO'][st],()=>{ensureAudio();const n=(st+1)%3;S.smp.on=n>0;S.smpSolo=n===2;if(n&&!S.playing)start();sgtSay(['Back to the live band.','Loop on, with the band. Filter time!','Solo: only the loop. Tune it in, then tap again.'][n]);redo();saveSoon()},'kloop'+(st===2?' on ksolo':st?' on':''));
const volRow=()=>{const r=el('div','srow2 volrow'),lab=el('b','','VOLUME'),inp=el('input'),val=el('small');inp.type='range';inp.min=0;inp.max=100;const sh=()=>{const db=Math.round((smpK('level',.6)-.6)*30);val.textContent=(db>0?'+':'')+db+' dB'};inp.value=Math.round(smpK('level',.6)*100);sh();
  inp.addEventListener('input',()=>{ensureAudio();setKn('sample','level',inp.value/100);if(ctx)smpApply();sh()});inp.addEventListener('change',saveSoon);inp.addEventListener('dblclick',()=>{inp.value=60;setKn('sample','level',.6);if(ctx)smpApply();sh()});r.append(lab,inp,val);return r};
 if(smpView()==='get'){const pk=smpPick();
  const src=(k,ic,t,sub)=>{const b=el('button','ksmp srcbig src-'+k+(pk===k?' on':''));b.append(el('i','',ic),el('b','',t),el('small','',sub));b.addEventListener('click',()=>{S.smpPick=k;redo()});return b};
  /* v1.0: CRATE DIGGING is the main way in: one big DIG button, the crate menu and the singing switch; the other sources sit small underneath */
  const digGo=async()=>{if(S.digging)return;S.digging=true;redo();try{await crateDig()}finally{S.digging=false;redo()}};
  const other=(k,t)=>act(t,()=>{S.smpPick=k;redo()},'kset ksmall'+(pk===k?' on':''));
  if(pk==='rec'){const big=act('',digGo,'kgo kbig kdig'+(SMP?'':' nosmp'));big.append(el('b','',S.digging?'DIGGING…':'💿 DIG A RECORD'),el('small','','from the '+digCrateName()+' crate'));R.push(rowOf('digrow'+(SMP?'':' nosmp'),big));
   R.push(rowOf('optrow',act('CRATE: '+digCrateName()+' ▾',()=>digCrateSheet(redo),'kset')))}
  else R.push(rowOf('optrow',act('💿 BACK TO DIGGING',()=>{S.smpPick='rec';redo()},'kset')));
  R.push(rowOf('optrow orow',el('span','olab','or use:'),other('song','MY SONG'),other('file','WAV FILE'),other('lib','SAVED')));
  if(pk==='song')R.push(rowOf('optrow',act(S.smpRec?'● RECORDING…':'● SAMPLE '+progBars()+' BARS',()=>{sampleIt();redo()},'kgo kbig'),act('FROM: '+smpSrcName()+' ▸',()=>{const i=SMP_SRC.findIndex(x=>x[0]===(S.smpSrc||'band'));S.smpSrc=SMP_SRC[(i+1)%SMP_SRC.length][0];saveSoon();redo()},'kset ksmall')));
  if(pk==='file')R.push(rowOf('optrow',act('CHOOSE A FILE ▸',()=>smpImport(redo),'kgo')));
  if(pk==='lib')R.push(rowOf('optrow',act('PICK A SAVED LOOP ▸',()=>loopSheet(redo),'kgo')));
  if(SMP)R.push(rowOf('optrow',act('MY LOOP ▸',()=>{S.smpView='play';redo()},'kset'),ob));if(SMP)R.push(volRow());return R}
 /* v1.0: a dug record first shows its three cuts with a fit meter (tap to hear, tap again or KEEP to take it); then the loop's own controls */
 const dug=!!(DIG&&SMP.from==='rec'),keep=()=>{S.smpPicking=false;S.smpSolo=!!S.smpSoloWas;smpMixSet(digRole());try{smpApply()}catch(e){}sgtSay('Kept, the band is back. '+({full:'It sits on top of the band',lead:'It takes over the hook',keys:'It takes over the chords'})[smpMix()]+'; change that under REPLACES.');redo()};
 if(dug&&S.smpPicking){const C=digCands(),cr=el('div','srow2 candrow');
  C.forEach((c,i)=>{const b=el('button','ksmp cand'+(DIG.ci===i?' on':'')),m=el('span','fitm');[['TEMPO',c.fit.tempo],['KEY',c.fit.key],['GROOVE',c.fit.groove]].forEach(([l,v])=>{const ln=el('span','fitl'),bar=el('i');bar.style.setProperty('--v',Math.round(clamp(v,0,1)*100)+'%');ln.append(el('small','',l),bar);m.append(ln)});
   b.append(el('b','',c.name),m,el('em','fitw '+(c.fit.all>=.72?'g':c.fit.all>=.5?'o':'l'),fitWord(c.fit.all)));b.setAttribute('aria-label',c.name+', '+fitWord(c.fit.all).toLowerCase());
   b.addEventListener('click',()=>{ensureAudio();if(DIG.ci===i&&S.playing)keep();else{digPick(i);redo()}});cr.append(b)});
  R.push(cr,rowOf('playrow',act('✓ KEEP THIS ONE',keep,'kgo'),act(S.digging?'DIGGING…':'💿 ANOTHER RECORD',async()=>{if(S.digging)return;S.digging=true;redo();try{await crateDig()}finally{S.digging=false;redo()}},'kset')));return R}
 const seg=(cls,items)=>{const r=el('div','srow2 sseg '+cls);items.forEach(([t,on,f])=>r.append(act(t,f,'kset'+(on?' on':''))));return r};
 const setSt=n=>{ensureAudio();S.smp.on=n>0;S.smpSolo=n===2;if(n&&!S.playing)start();try{smpApply()}catch(e){}sgtSay(['Back to the live band.','Loop on, with the band.','Solo: only the loop. Tune it in, then tap ON.'][n]);redo();saveSoon()};
 const setRole=k=>{smpMixSet(k);try{smpApply()}catch(e){}saveSoon();redo();sgtSay(k==='full'?'The loop plays on top of the whole band. Last step: shape it with SOUND, RHYTHM and TOOLS.':'The loop takes over that part. Last step: shape it with SOUND (filter), RHYTHM (chop it) and TOOLS (save it).')},mx=smpMix(),other=!['full','lead','keys'].includes(mx);
 /* v1.0 tidy: two rows instead of three. Row 1 is how the loop plays (OFF / ON / SOLO) and the part it replaces, as one button that opens the list.
    Row 2 is where the loop comes from: ANOTHER RECORD first, then the record's 3 cuts and the stash; a loop of your own gets NEW LOOP there.
    ADJUST sits on row 2 (a dug cut often needs a nudge); the stash is the star; OTHER SOURCE is on TOOLS */
 const newLoop=()=>{S.smpView='get';S.smpSolo=false;redo()};
 {const oo=seg('onoff',[['OFF',st===0,()=>setSt(0)],['ON',st===1,()=>setSt(1)],['🎧 SOLO',st===2,()=>setSt(2)]]);const rb=act('',()=>smpRoleSheet(redo),'kset krole');rb.append(el('small','','REPLACES'),el('b','',(mx==='full'?'NOTHING':smpMixL().replace(/^the /,'').toUpperCase())+' ▾'));oo.append(rb);R.push(oo)}
 if(dug){const go=async()=>{if(S.digging)return;S.digging=true;redo();try{await crateDig()}finally{S.digging=false;redo()}},has=stashHas(DIG.id);
  R.push(seg('digrow2',[[S.digging?'DIGGING…':'💿 ANOTHER',false,go],['◂ 3 CUTS',false,()=>{S.smpPicking=true;S.smpSoloWas=!!S.smpSolo;S.smpSolo=true;redo()}],['✂ ADJUST',false,()=>adjustSheet(redo)],[has?'★':'☆',has,()=>{stashToggle();sgtSay(stashHas(DIG.id)?'Stashed. You find it under MY STASH in the crate list.':'Out of the stash.');redo()}]]));R[R.length-1].lastChild.setAttribute('aria-label',has?'Stashed. Tap to take it out of the stash':'Stash this record')}
 else R.push(seg('digrow2 own',[['↺ NEW LOOP',false,newLoop]]));
 R.push(volRow());return R}
function smpTabs(p){const t=el('div','seg smptabs');[['sound','SOUND'],['groove','RHYTHM'],['tools','TOOLS']].forEach(([k,l])=>{const b=btn(l,()=>{S.smpPage=k;drawKnobs(p)});if((S.smpPage||'sound')===k)b.classList.add('on');t.append(b)});return t}
function smpTools(p){const g=el('div','smptools'),redo=()=>drawKnobs(p),a=(t,f,on)=>{const b=el('button','ksmp kset'+(on?' on':''),t);b.addEventListener('click',f);g.append(b)};
 /* v1.0: two groups. CHANGE THE LOOP (tuning and cutting) and KEEP THE LOOP (saving). MANGLE and CHOP PADS are gone; NEW above the wave picks another source */
 if(SMP.mangled)cleanLoop();S.smpPadOn=false;
 const head=t=>g.append(el('h4','toolh',t));head('CHANGE THE LOOP');
 if(SMP.kroot!=null)a(S.smpKey!==false?'KEY MATCH ✓':'KEY MATCH',()=>{S.smpKey=S.smpKey===false;sgtSay(S.smpKey?'Loop tuned from '+keyMatchName()+' to your key.':'Loop in its own key ('+keyMatchName()+').');redo();saveSoon()},S.smpKey!==false);
 a(smpKeep()?'KEEP PITCH ✓':'KEEP PITCH',()=>{S.smpKeep=!smpKeep();sgtSay(smpKeep()?'Keep pitch: the loop is stretched to your tempo and keeps its own pitch.':'Vinyl style: the loop speeds up or slows down, and its pitch moves with it.');redo();saveSoon()},smpKeep());
 a('CUT A VOCAL',()=>vcutSheet());if(DIG&&SMP.from==='rec'){a('↺ OTHER SOURCE',()=>{S.smpView='get';S.smpSolo=false;S.smpPage='sound';redo()})}head('KEEP THE LOOP');a('SAVE LOOP',()=>loopNameSheet(redo));a('MY LOOPS',()=>loopSheet(redo));a('⬇ WAV',()=>smpWav());return g}

/* v0.232 TEMPO comes first: 8 tempos from slow boogie to peak-time house. Packs keep your tempo once you picked one */
const BPMS=[[100,'BOOGIE','slow and funky'],[108,'COSMIC','spacey float'],[116,'CLASSIC DISCO','the live-band pace'],[120,'NU-DISCO','smooth modern disco'],[124,'FRENCH HOUSE','filter house sweet spot'],[127,'PEAK TIME','machine and warehouse']];
function dealBpm(){return BPMS.map(([b,n,d])=>({p:'bpm',bpm:b,title:b+' BPM',sub:n.toLowerCase()+' · '+d,short:n.toLowerCase(),rs:b}))}
/* v1.0 calmer tempo cards: just the tempo and its style; only the picked card pulses, on the beat */
function bpmPulse(bpm){const i=el('span','wpulse');i.style.animationDuration=(60/bpm).toFixed(3)+'s';return i}
function pickBpm(c){ensureAudio();S.bpm=c.bpm;S.bpmSet=true;setTempoNodes();S.walk.cur.bpm=c;if(!S.playing)start();sgtSay(rnd(SGT.bpm.ok)+' '+c.bpm+' BPM: '+c.sub+'.');try{refresh()}catch(e){}refreshWalk();saveSoon()}

/* v0.232 NEW GROOVE: one tap from anywhere. Offers to save the one you have first */
function newGrooveAsk(){let sure=false;sheet(b=>{const nm=el('input');nm.className='sname';nm.placeholder='Name this groove';nm.value=S.loopName||'';const ask=el('div','');
  const just=btn('JUST START NEW',()=>{if(!sure){sure=true;just.textContent='SURE? TAP AGAIN';just.classList.add('libsure');return}closeSheet();newGrooveGo()});
  b.append(el('h2','','NEW GROOVE'),el('p','','Start fresh from the tempo. Save the one you have first? (Either way you can bring it back once with ↶ in the menu.)'),nm,ask,
   row(btn('SAVE IT, THEN NEW',()=>nameCheck(nm.value.trim()||('Groove '+(crateList().length+1)),crateList().map(x=>x.name),ask,n=>{S.loopName=n;crateSave(n);toast('Saved "'+n+'"');closeSheet();newGrooveGo()}),'gold'),just),row(btn('CANCEL',closeSheet)))})}
/* v0.236 safety: the groove you leave is kept, so ↶ BRING BACK can restore it once */
function newGrooveGo(){try{localStorage.setItem('dd_prev',JSON.stringify({name:S.loopName||'',s:snapshot(),at:Date.now()}))}catch(e){}newLoop();toast('New groove! Changed your mind? MENU → ↶ BRING BACK')}
function bringBack(){let x=null;try{x=JSON.parse(localStorage.getItem('dd_prev'))}catch(e){}if(!x)return;Object.assign(S,strKeepOld(JSON.parse(JSON.stringify(x.s))));S.loopName=x.name;try{localStorage.removeItem('dd_prev')}catch(e){}/* v1.0: after opening another groove from MY GROOVES, the one you left comes back with exactly its own loop and vocals (none included) */if(typeof LIB_UNDO!=='undefined'&&LIB_UNDO){const U=LIB_UNDO;LIB_UNDO=null;SMP=U.smp;S.smp.on=!!U.on&&!!SMP;U.vox.forEach((v,i)=>{if(S.vox[i])Object.assign(S.vox[i],{buf:null,bufR:null,bufT:null,credit:null},v)});try{smpApply()}catch(e){}smpSlotSync()}else if(typeof smpBack==='function')smpBack(x.smpOn);
  applyScale();refreshB();setTempoNodes();applySounds();if(ctx)kit();S.plan=null;enterTrack();saveSoon();toast('Your groove is back')}

/* v0.232 CHOP PADS: the loop cut at its hits onto 8 big pads. Tap to play; REC writes your taps into a new pattern that loops */
function smpPadsUI(p){const g=el('div','smppads'),redo=()=>drawKnobs(p);if(!SMP.pads)smpFindPads();
  for(let k=0;k<8;k++){const b=el('button','spad'+(S.smpPadPat&&S.smpPadPat.includes(k)?' used':''),String(k+1));b.addEventListener('pointerdown',e=>{e.preventDefault();smpPadTap(k);b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120)});g.append(b)}
  const r=el('div','srow2'),mk=(t,f,c)=>{const b=el('button','ksmp '+(c||'kset'),t);b.addEventListener('click',f);r.append(b)};
  mk(S.smpPadRec?'● REC ON':'● REC',()=>{S.smpPadRec=!S.smpPadRec;if(S.smpPadRec){if(!S.playing)start();S.smpPadPat=S.smpPadPat||Array(32).fill(null);S.smpPadOn=true;sgtSay('Recording: tap the pads in time. Each tap lands on the nearest 16th and loops.')}redo()},S.smpPadRec?'kgo':'kset');
  mk(S.smpPadOn?'PATTERN ON':'PATTERN OFF',()=>{S.smpPadOn=!S.smpPadOn;redo()},S.smpPadOn?'kset on':'kset');mk('CLEAR',()=>{S.smpPadPat=null;S.smpPadOn=false;redo()});mk(S.smpPadKey?'FOLLOW CHORDS ✓':'FOLLOW CHORDS',()=>{S.smpPadKey=!S.smpPadKey;sgtSay(S.smpPadKey?'The pads now move with your chords, so a riff follows the progression.':'The pads play as they are.');saveSoon();redo()},S.smpPadKey?'kset on':'kset');mk('◂ BACK',()=>{S.smpPadsView=false;S.smpPadRec=false;redo()});
  const w=el('div','smppadwrap');w.append(g,r);return w}

/* v1.0: a basic kick pattern (four on the floor) that pulses at the card's own tempo */
function bpmPrev(b){const r=el('span','wprev bpmpv');r.dataset.bpm=b;for(let s=0;s<16;s++){const i=el('i',s%4===0?'bk':'');i.style.height=(s%4===0?100:8)+'%';r.append(i)}bpmTick();return r}
let bpmRaf=0;function bpmTick(){if(bpmRaf)return;const go=()=>{const L=[...document.querySelectorAll('.bpmpv')];if(!L.length){bpmRaf=0;return}const t=performance.now()/1000;
  L.forEach(r=>{const b=+r.dataset.bpm,beat=Math.floor(t*b/60)%4,ph=(t*b/60)%1;if(r._b===beat&&ph>.25&&r._off)return;r._b=beat;r._off=ph>.25;[...r.children].forEach((c,k)=>{if(k%4)return;c.classList.toggle('hit',k/4===beat&&ph<=.25)})});bpmRaf=requestAnimationFrame(go)};bpmRaf=requestAnimationFrame(go)}

function walkSolo(p){if(S.walkSolo){PL.forEach(q=>{if(S.walkSoloSave&&q in S.walkSoloSave)S.players[q].mute=S.walkSoloSave[q]});S.walkSolo=null;S.walkSoloSave=null}
  if(p){S.walkSoloSave=Object.fromEntries(PL.map(q=>[q,S.players[q].mute]));PL.forEach(q=>{if(q!==p)S.players[q].mute=true});S.players[p].mute=false;S.walkSolo=p}dirty()}
