#!/usr/bin/env node
/* WHEN THE ANSWER COMES (2026-12-30): how often each spacing (TALK_SPACE, 24b-talk.js) is dealt. Per seed a groove is dealt up to the hook, then the ANSWER
   step ten times. Prints per world: the answer cards by spacing (close = in the hook's own gaps), and where the hooks' first phrases end.
     node tools/lab/spacecensus.mjs --n=60 [--pre='SPACE3_OLD=true'] */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 60), PRE = arg('pre') || '', T = {};
const add = (w, k) => ((T[w] = T[w] || {})[k] = (T[w][k] || 0) + 1);
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp(), seed = 7000 + i * 7919;
  const r = JSON.parse(evalIn(app, `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;newLoop(false);const st=STYLES[${i}%STYLES.length];pickStyle({w:st.w});
    for(const q of ['drums','keys','bass','chank','perc','lead']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
    S.walk.step=WALK.indexOf('hstr');const o=[];for(let k=0;k<10;k++)for(const c of dealPass('hstr'))if(c.f&&c.f.fromHook==='answer')o.push(c.f.space||'close');return JSON.stringify([st.w,o])})()`));
  r[1].forEach(k => (add(r[0], k), add('ALL', k)));
}
for (const w in T) {
  const n = Object.values(T[w]).reduce((a, b) => a + b, 0);
  console.log(w.padEnd(7), String(n).padStart(5), ['bar', 'one', 'two', 'last', 'eight', 'close'].map(k => k + ' ' + Math.round((100 * (T[w][k] || 0)) / n) + '%').join('  '));
}
process.exit(0);
