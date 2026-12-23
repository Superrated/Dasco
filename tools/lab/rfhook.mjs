#!/usr/bin/env node
/* RECORD FIT on the hook deal (stage 4 step 2): what the user is SHOWN. Deal a groove like a user up to the hook step
   (seeded, as deal.mjs), deal the hook cards with --pre (e.g. RFIT_HOOK_OFF=true), then plan each shown card with the
   band (rfitHookScore, the same capture the dealer uses) and print the judge's mean / best over the four shown.
     node tools/lab/rfhook.mjs --n=50 [--seed0=1000] [--pre='RFIT_HOOK_OFF=true']
   One JSON line per groove, then a summary line. */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 50), SEED0 = +(arg('seed0') || 1000), PRE = arg('pre') || '';
const rows = [];
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  const seed = SEED0 + i * 7919;
  rows.push(JSON.parse(evalIn(app, `(()=>{NOTE_ONLY=true;let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  for(const q of ['drums','keys','bass','chank','perc']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
  S.walk.step=WALK.indexOf('lead');${PRE};const D=dealPass('lead');const ms=RFIT_HOOK_MS;RFIT_HOOK_OFF=false;
  const sc=D.map(c=>rfitHookScore(c)).filter(x=>x!=null);
  return JSON.stringify({seed:${seed},world:S.world,ms:Math.round(ms),titles:D.map(c=>c.title),sc:sc.map(x=>Math.round(x*1000)/1000)})})()`)));
  console.log(JSON.stringify(rows.at(-1)));
}
const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(a.length, 1);
const ok = rows.filter(r => r.sc.length);
console.log(JSON.stringify({ n: ok.length, shownMean: +mean(ok.map(r => mean(r.sc))).toFixed(3), shownBest: +mean(ok.map(r => Math.max(...r.sc))).toFixed(3),
  shownWorst: +mean(ok.map(r => Math.min(...r.sc))).toFixed(3), msMean: Math.round(mean(rows.map(r => r.ms))), msMax: Math.max(...rows.map(r => r.ms)) }));
process.exit(0);
