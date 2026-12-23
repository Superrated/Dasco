#!/usr/bin/env node
/* CARD MATRIX (card upgrade stage 1, 2026-12-17): every hook card, and every hook x strings pair, over the dealer's
   own grooves (world, pack, drums, bass, chords, guitar, perc dealt as a user would). Notes only, no audio.

     node tools/lab/matrix.mjs --mode=port --seeds=16 [--seed0=5000] [--scales=all] | python3 tools/lab/matrix.py > port.jsonl
     node tools/lab/matrix.mjs --mode=pair --seeds=2 [--seed0=5000] [--scales=natural] | python3 tools/lab/matrix.py > pair.jsonl

   port: per context (seed x scale) each hook card is applied over the dealt groove (its own strings card stays) and
         8 bars planned: the portability test (every hook card in every scale x the dealer's progressions).
   pair: per context every hook card x every strings card, planned TOGETHER (the strings react to the hook: the
         strings x hook seam in 50i-strpass.js, so pairs cannot be planned apart and combined).
   Every card gets a fixed seed (rs), so a card plays the same figure in every context; --part=K/N splits the work
   across processes; --world=italo|french|live|boogie forces the Sound World (the seed still deals everything else). One JSON line per plan on stdout: ctx, world, scale, hook, str, notes [part, step, len, midi, ci, chordPcs];
   pair mode adds band [step, len]: the strings notes the band plays with any strings card (see bandStr). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const MODE = arg('mode') || 'port',
  NS = +(arg('seeds') || 8),
  SEED0 = +(arg('seed0') || 5000),
  SC = arg('scales') || (MODE === 'pair' ? 'natural' : 'all'),
  PRE = arg('pre') || '',
  [PK, PN] = (arg('part') || '0/1').split('/').map(Number),
  WORLD = arg('world') || '';

const JS = (seed, scale, mode) => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};const R=()=>(sd0=(sd0*16807)%2147483647)/2147483647;Math.random=R;
  newLoop(false);let st=STYLES[Math.floor(R()*STYLES.length)];${WORLD ? `st=STYLES.find(x=>x.w===${JSON.stringify(WORLD)})||st;` : ''}pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(R()*st.packs.length)])}catch(e){}}
  for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);const c=D[Math.floor(R()*D.length)]||D[0];applyCard(c)}
  S.walk.step=WALK.length-1;
  const natural=S.scale;${scale !== 'natural' ? `S.scale=${JSON.stringify(scale)};applyScale();` : ''}
  const d=sd(),PIT=new Set(['bass','keys','chank','lead','hstr']);
  const plan=rs=>{let s1=rs;Math.random=()=>(s1=(s1*16807)%2147483647)/2147483647;
    const cap=[],keep=MT;MT=(p,t,m,len,vel)=>{if(PIT.has(p)){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ci,ct])}return keep(p,t,m,len,vel)};
    let err=null;try{try{buildChordTrack()}catch(e){};PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e).slice(0,120)}finally{MT=keep}
    return {err,notes:cap}};
  /* the strings notes the BAND plays whatever the strings card is (the band's hits and answers): planned once per
     hook with an empty strings pattern; pairtime.py leaves them out, so a pair's numbers are the card's own notes */
  const bandStr=rs=>{const P=S.players.hstr;P.pat=Array(64).fill(null);P.patB=Array(64).fill(null);P.kept=true;dropCache('hstr');return plan(rs).notes.filter(n=>n[0]==='hstr').map(n=>[n[1],n[2]])};
  const hooks=HOOK_LIB.map((H,i)=>i).filter(i=>hookDealOk(i)),strs=STR_STYLES.filter(x=>!STR_SKIP.includes(x)&&!(typeof HSTR_SKIP!=='undefined'&&HSTR_SKIP.includes(x)));
  const mkHook=h=>{const c=card('lead',false);const H=HOOK_LIB[h];c.f={kind:'riff',hook:h,hookN:H.n,stay:H.stay?1:0,reshape:H.reshape?1:0,kn:{echo:H.echo??0.2}};
    if(ARP_PRESETS[H.n]){c.f.kind='arp';Object.assign(c.f.kn,arpKn(ARP_PRESETS[H.n]))}c.title=H.n;c.rs=1000+h;return c};
  const mkStr=st=>{const c=card('hstr',false);c.f={style:st};if(st==='pizzost'&&SOUNDS.hstr.some(x=>x[0]==='pizz'))c.snd='pizz';if(st==='pedal')c.f.kn={width:0.5};c.title=STR_NAMES[st].toUpperCase();c.rs=5000+strs.indexOf(st);return c};
  const base={seed:${seed},world:S.world,pack:S.pack,key:S.key,scale:S.scale,natural,slots:S.slots,scalePcs:SCALE.map(q=>(q+S.key)%12)};
  const out=[];let k=0;
  if('${mode}'==='port'){const dealtStr=S.players.hstr.spec&&S.players.hstr.spec.style;
    for(const h of hooks){applyCard(mkHook(h));const r=plan(${seed}+h);out.push({...base,hook:HOOK_LIB[h].n,str:dealtStr?STR_NAMES[dealtStr].toUpperCase():null,err:r.err,notes:r.notes})}}
  else for(const h of hooks){let band=null;for(const s of strs){if((k++)%${PN}!==${PK})continue;applyCard(mkHook(h));applyCard(mkStr(s));
    if(!band){band=bandStr(${seed}+h);applyCard(mkStr(s))}
    const r=plan(${seed}+h);out.push({...base,hook:HOOK_LIB[h].n,str:STR_NAMES[s].toUpperCase(),err:r.err,notes:r.notes,band})}}
  return out.map(x=>JSON.stringify(x)).join('\\n')})()`;

const scales = SC === 'all' ? ['aeolian', 'dorian', 'phrygian', 'harmonic', 'mixolydian', 'ionian'] : SC.split(',');
for (let i = 0; i < NS; i++)
  for (const sc of scales) {
    const app = await loadWholeApp();
    const rows = evalIn(app, JS(SEED0 + i * 7919, sc, MODE));
    fs.writeSync(1, rows + '\n');
    process.stderr.write(`seed ${i + 1}/${NS} ${sc}\n`);
  }
process.exit(0);
