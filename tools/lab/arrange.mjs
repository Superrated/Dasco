#!/usr/bin/env node
/* THE ARRANGER IN THE LAB — deal like deal.mjs (same seeds, same JS), take the planned 8 bars as a score, run
   arrangeScore (src/js/52-arranger.js) on it, and write BOTH scores in deal.mjs's row format, so every lab ruler
   (coh.py, tritone.py, midimix.py, beforeafter.py) measures the same groove before and after the arranger.

     node tools/lab/arrange.mjs --n=200 [--seed0=1000] [--opt='{"q":false}'] --before=/tmp/a.json --after=/tmp/b.json

   The summary (what the arranger did, per rule and part) goes to stderr. Playback is untouched: this is the
   score-engine prototype's proof, not an app feature. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 100), SEED0 = +(arg('seed0') || 1000), OPT = arg('opt') || '{}', PRE = arg('pre') || '';
const JS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;const d=sd(),cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push({p,s:Math.round(t/d*100)/100,l:Math.round((len||0.2)/d*100)/100,m:Math.round(x),v:Math.round((vel??1)*100)/100,ci,ct});return keep(p,t,m,len,vel)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
  const row=n=>[n.p,n.s,n.l,n.m,n.v,n.ci,n.ct],before=cap.map(row);
  let log=[],after=before;
  try{const r=arrangeScore(cap.map(n=>({...n})),${OPT});after=r.notes.map(row);log=r.log}catch(e){err=(err||'')+' ARR '+String(e)+String(e.stack||'').split('\\n')[1]}
  const head={seed:${seed},err,version:VERSION,world:S.world,pack:S.pack,bpm:S.bpm,key:S.key,scale:SCALE.map(q=>(q+S.key)%12),titles};
  return JSON.stringify({before:{...head,notes:before},after:{...head,notes:after},log})})()`;
const B = [], A = [], C = {};
let errs = 0;
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  const r = JSON.parse(evalIn(app, JS(SEED0 + i * 7919)));
  B.push(r.before); A.push(r.after);
  if (r.after.err) { errs++; if (errs < 4) process.stderr.write('ERR ' + r.after.err + '\n'); }
  for (const x of r.log) { const k = x.rule + ' ' + x.p + (x.stuck ? ' stuck' : x.to == null ? ' left out' : ' moved'); C[k] = (C[k] || 0) + 1; }
}
if (arg('before')) fs.writeFileSync(arg('before'), JSON.stringify(B));
if (arg('after')) fs.writeFileSync(arg('after'), JSON.stringify(A));
const pitched = G => G.reduce((a, g) => a + g.notes.filter(n => ['bass', 'keys', 'chank', 'lead', 'hstr'].includes(n[0])).length, 0);
process.stderr.write(`${N} grooves, errors ${errs}; pitched notes ${pitched(B)} -> ${pitched(A)}\n` +
  Object.keys(C).sort().map(k => `  ${k.padEnd(22)} ${String(C[k]).padStart(6)}`).join('\n') + '\n');
process.exit(0);
