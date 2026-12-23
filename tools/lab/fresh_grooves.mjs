#!/usr/bin/env node
/* FRESH GROOVES (Wim, 2026-12-18: "I do want new grooves for the tests. I really cant hear them anymore").
   Deals grooves the way a user does (a random Sound World and pack, a random card of the dealt four on every layer,
   seeded; BOOGIE is parked so it is left out), freezes each as a snapshot() and writes src/js/48e-fresh-grooves.js,
   which adds them to TODAY_GROOVES as f1, f2 ... A frozen groove replays note for note (grooveApply), so a TODAY item
   on it judges one change, like the saved grooves did. The worlds take turns: f1 LIVE, f2 ITALO, f3 FRENCH, ...

     node tools/lab/fresh_grooves.mjs [--dark] [--n=24] [--seed0=20261218] [--out=src/js/48e-fresh-grooves.js]
   Seeds are fixed: running it again writes the same grooves only while the dealer is unchanged, so do NOT rerun it
   to "refresh" - append a new batch with a new --seed0 and --from instead (ids must stay stable for ratings). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 24),
  SEED0 = +(arg('seed0') || 20261218),
  FROM = +(arg('from') || 1),
  OUT = arg('out') || 'src/js/48e-fresh-grooves.js',
  PRE = arg('pre') || '' /* JS run before each deal, e.g. --pre='BED_OFF=PUSH_OFF=BASSHOLD_OFF=true' (deal as before a change) */,
  DARK = process.argv.includes('--dark') /* DARK HOUSE grooves (46l-night.js) on the approved sounds, no guitar, the hook on the whole line: for the dark sound items */,
  WORLDS = ['live', 'italo', 'french'];
const DARKJS = seed => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);S.walk.step=0;styleApply({p:'style',w:'french'},true);const titles={chank:'none'},FEW=['STARS','MORSE','AFTER THE CLAP'];
  for(const q of ['drums','keys','bass','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q).filter(c=>!c.mine);
    const L=q==='lead'?D.filter(c=>c.f.night.h===0):q==='hstr'?D.filter(c=>!FEW.includes(c.title)):q==='bass'?D.filter(c=>c.f.night.r!==3):q==='keys'?D.filter(c=>new Set(c.f.chords).size>1):D;
    const c=(L.length?L:D)[Math.floor(Math.random()*(L.length||D.length))];applyCard(c);titles[q]=c.title}
  setSnd('bass','sub');setSnd('lead','nightlead');setSnd('hstr','nightarp');setSnd('keys','nightchoir');
  S.walk.step=WALK.length-1;try{buildChordTrack()}catch(e){}
  return JSON.stringify({version:VERSION,seed:${seed},world:'dark house',pack:S.pack,bpm:S.bpm,key:S.key,titles,s:snapshot()})})()`;
const JS = (seed, w) => `(()=>{NOTE_ONLY=true;${PRE};bandTip=sgtHint=theoryBite=()=>'';let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES.find(x=>x.w==='${w}');pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  S.walk.step=WALK.length-1;try{buildChordTrack()}catch(e){}
  const s=snapshot();
  return JSON.stringify({version:VERSION,seed:${seed},world:S.world,pack:S.pack,bpm:S.bpm,key:S.key,titles,s})})()`;
/* replay check: in a fresh app the frozen groove plans the same notes twice (as notes.mjs plans saved grooves) */
const PLAY = snap => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  grooveApply({s:${snap},name:'lab'});stop();rs=4242;S.walk.step=WALK.length-1;
  const d=sd(),cap=[],keep=MT;MT=(p,t,m,len,vel)=>{cap.push([p,Math.round(t/d*10),String(m)]);return keep(p,t,m,len,vel)};
  try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
  return JSON.stringify(cap)})()`;
const rows = [];
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  const w = WORLDS[(FROM - 1 + i) % WORLDS.length];
  const r = JSON.parse(evalIn(app, DARK ? DARKJS(SEED0 + i * 7919) : JS(SEED0 + i * 7919, w)));
  const snap = JSON.stringify(r.s),
    p1 = evalIn(await loadWholeApp(), PLAY(snap)),
    p2 = evalIn(await loadWholeApp(), PLAY(snap));
  r.same = p1 === p2;
  r.n = JSON.parse(p1).filter(x => x[0] !== 'drums').length;
  r.parts = [...new Set(JSON.parse(p1).map(x => x[0]))].join(',');
  rows.push(r);
  process.stderr.write(`f${FROM + i} ${r.world}/${r.pack} replays=${r.same} notes=${r.n} parts=${r.parts}\n`);
}
const head = `/* FRESH GROOVES (Wim, 2026-12-18: "I do want new grooves for the tests. I really cant hear them anymore").
   Dealt like a user by tools/lab/fresh_grooves.mjs (random world, pack and card per layer, seeded; BOOGIE parked) on
   beta vVERSION_HERE${PRE ? ' (dealt with ' + PRE.replace(/\*\//g, '') + ')' : ''}, frozen as snapshots and added to TODAY_GROOVES. Every NEW TODAY item uses one of these (fN), not
   the worn r-, g- and w- saved grooves; each fresh groove serves one batch of items only, then later batches take unused ones
   (TODAY_FRESH_USED below lists the taken ones, update it with the items). Generated: do not edit by hand. */
`;
let body = head.replace('VERSION_HERE', rows[0] ? rows[0].version : '?') + 'Object.assign(TODAY_GROOVES, {\n';
rows.forEach((r, i) => {
  const t = r.titles;
  body += `  /* f${FROM + i}: ${String(r.world).toUpperCase()} (${r.pack}), ${r.bpm} BPM · ${['drums', 'bass', 'keys', 'chank', 'lead', 'hstr'].map(q => q + ' ' + t[q]).join(' · ').replace(/\*\//g, '')} */\n`;
  body += `  f${FROM + i}: ${JSON.stringify(r.s)},\n`;
});
body += '});\n';
/* an appended batch (--from > 1) adds grooves only: TODAY_FRESH_USED lives in the first file (a second const would not load) */
if (FROM === 1) body += '/* fresh grooves already used by TODAY items (append when you add items; never reuse one Wim has rated) */\nconst TODAY_FRESH_USED = [];  /* fill by hand as items take grooves */\n';
if (FROM === 1) fs.writeFileSync(OUT, body);
else fs.writeFileSync(OUT.replace(/\.js$/, `-${FROM}.js`), body);
const bad = rows.filter(r => !r.same).length;
process.stderr.write(`wrote ${N} grooves, ${bad} not replaying identically\n`);
process.exit(bad ? 1 : 0);
