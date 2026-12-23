#!/usr/bin/env node
/* NOTE ROLL OF ANY GROOVE — one door to the notes of every groove we talk about, in deal.mjs's row format, so
   look.py (roll, faults, reference bands) and every other lab script can read them.

     node tools/lab/notes.mjs <source> [<source> ...] [--pre='FLAG=true'] > notes.json

   sources:
     rated            Wim's rated grooves, newest docs/listening/ratings-*.json (id r1..rN in file order, stars + comment)
     rated:18         one of them (1-based)        rated:FILE.json   another ratings export / fixtures file ([{snap,..}])
     saved            every TODAY_GROOVES groove   saved:w18         one of them
     seed:1234        a groove dealt like a user (same as deal.mjs)  seed:1000+20  twenty seeds from 1000 (step 7919)
   Row per note: [part, step (16ths from the loop start), len (16ths), midi, vel, chordIndex, chordPcs].
   Kick and snare/clap rows are included (parts 'kick', 'snare'). 8 bars = 128 steps.
   Saved and rated grooves are planned the way the app plays them (one warm-up plan, then the real one). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), PRE = (args.find(a => a.startsWith('--pre=')) || '').slice(6);
const CAP = `const d=sd(),cap=[],keep=MT,kk=kick,sn=snare,cl=clap;let live=false;
  const stp=t=>{const s=typeof arrStepOf==='function'?arrStepOf(t):null;return Math.round((s==null?t/d:s)*100)/100};
  MT=(p,t,m,len,vel)=>{if(live){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,stp(t),Math.round((len||0.2)/d*100)/100,Math.round(x),Math.round((vel??1)*100)/100,ci,ct])}return keep(p,t,m,len,vel)};
  kick=(t,v,g)=>{if(live)cap.push(['kick',stp(t),1,36,v??1,0,[]]);return kk(t,v,g)};snare=(t,v)=>{if(live)cap.push(['snare',stp(t),1,38,v??1,0,[]]);return sn(t,v)};clap=(t,v,p)=>{if(live)cap.push(['snare',stp(t),1,39,v??1,0,[]]);return cl(t,v,p)};`;
const META = `{err,version:VERSION,world:S.world,pack:S.pack,bpm:S.bpm,key:S.key,scale:SCALE.map(q=>(q+S.key)%12),drummer:typeof drummerOf==='function'?drummerOf():null,
  sounds:Object.fromEntries(PL.map(q=>[q,sndId(q)])),titles,notes:cap.filter(n=>n[1]>=0&&n[1]<128)}`;
const TITLES = `const titles={};for(const q of ['lead','hstr'])try{titles[q]=roomTitle(q)}catch(e){}`;
const dealJS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;${CAP}live=true;
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep;kick=kk;snare=sn;clap=cl}
  return JSON.stringify(${META})})()`;
const snapJS = snap => `(()=>{${PRE};let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','keys','bass','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:${snap},name:'lab'});stop();rs=4242;${PRE};
  ${CAP}let err=null;try{arrCapture();live=true;arrCapture()}catch(e){err=String(e)}finally{MT=keep;kick=kk;snare=sn;clap=cl}
  if(!err&&ARR_ERR)err=ARR_ERR;${TITLES};
  return JSON.stringify(${META})})()`;
const out = [];
async function one(js, head) {
  const app = await loadWholeApp();
  out.push({ ...head, ...JSON.parse(evalIn(app, js)) });
}
const ratedFile = () => {
  const dir = path.join(ROOT, 'docs/listening');
  const f = fs.readdirSync(dir).filter(x => /^ratings-.*\.json$/.test(x)).sort().pop();
  return path.join(dir, f);
};
const loadRated = f => {
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  return (Array.isArray(j) ? j : j.ratings || []).filter(g => g.snap);
};
for (const a of args.filter(x => !x.startsWith('--'))) {
  const [kind, ...rest] = a.split(':'), v = rest.join(':');
  if (kind === 'seed') {
    const [s0, n] = v.split('+').map(Number);
    for (let i = 0; i < (n || 1); i++) await one(dealJS(s0 + i * 7919), { id: 'seed' + (s0 + i * 7919), seed: s0 + i * 7919 });
  } else if (kind === 'saved') {
    const app = await loadWholeApp();
    const keys = JSON.parse(evalIn(app, 'JSON.stringify(Object.keys(TODAY_GROOVES))'));
    for (const k of v ? [v] : keys) await one(snapJS(`JSON.parse(JSON.stringify(TODAY_GROOVES[${JSON.stringify(k)}]))`), { id: k });
  } else if (kind === 'rated') {
    const isFile = /\.json$/.test(v), R = loadRated(isFile ? v : ratedFile());
    R.forEach((g, i) => (g._i = i + 1));
    for (const g of !v || isFile ? R : R.filter(g => g._i === +v))
      await one(snapJS(JSON.stringify(g.snap)), { id: 'r' + g._i, stars: g.stars, comment: g.comment || g.label || '', flags: g.flags, cards: g.cards });
  } else {
    process.stderr.write(`unknown source: ${a}\n`);
    process.exit(2);
  }
}
fs.writeSync(1, JSON.stringify(out));
process.stderr.write(`${out.length} grooves; errors ${out.filter(g => g.err).length}\n`);
process.exit(0);
