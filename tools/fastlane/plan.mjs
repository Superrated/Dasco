#!/usr/bin/env node
/* Plan saved grooves note-for-note in Node — no browser, no audio (PLAN_ONLY, 00-core.js).
   The Node twin of tools/note-faults/scorecard.py's RUN_JS: the same seeded warm-up deal, the
   same grooveApply of the frozen snapshot, the same 128 steps of schedStep with MT tapped, and
   the same output rows [part, t0, t1, midi, chordPcs, step], times relative to the first note.

     node tools/fastlane/plan.mjs [fixtures.json] [--n=K] > out.json

   Each groove gets a fresh app (≈70 ms), exactly as the scorecard reloads the page per groove.
   SC_PRE='FLAG=true' runs JS first, as the scorecard's own SC_PRE does (one side of a flag A/B). */
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness/harness.mjs';

export const PLAN_JS = (snapJson, pre = process.env.SC_PRE || '') => `(()=>{let rs=4242;${pre ? `(0,eval)(${JSON.stringify(pre)});` : ''}Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:${snapJson},name:'scorecard'});stop();rs=4242;/* re-seed: the plan's dice must not depend on how many the warm-up deal drew (boot state) */
  NOTE_ONLY=true;
  const cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,t,t+Math.max(.05,len||.2),Math.round(x),ct])}return keep(p,t,m,len,vel)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();const sdv=sd();start();
    for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}stop()}catch(e){err=String(e)+' '+String(e.stack||'').split('\\n')[1]}finally{MT=keep}
  const t0=cap.length?Math.min(...cap.map(c=>c[1])):0,d=60/S.bpm/4;
  return JSON.stringify({err,version:VERSION,scale:SCALE.map(q=>(q+S.key)%12),notes:cap.map(c=>[c[0],c[1]-t0,c[2]-t0,c[3],c[4],Math.round((c[1]-t0)/d)])})})()`;

export async function planGroove(snap) {
  const app = await loadWholeApp();
  return JSON.parse(evalIn(app, PLAN_JS(JSON.stringify(snap))));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const fx = args.find(a => !a.startsWith('--')) || path.join(ROOT, 'tools/note-faults/fixtures/grooves.json');
  const n = +((args.find(a => a.startsWith('--n=')) || '').slice(4) || 1e9);
  const out = [];
  for (const g of JSON.parse(fs.readFileSync(fx, 'utf8')).slice(0, n)) out.push({ seed: g.seed, ...(await planGroove(g.snap)) });
  fs.writeSync(1, JSON.stringify(out)); /* synchronous: process.exit would cut an async pipe write at 64 KB */
  process.exit(0);
}
