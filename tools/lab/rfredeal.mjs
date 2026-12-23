#!/usr/bin/env node
/* RECORD FIT stage 4 step 3: judged redeal vs blind redeal, measured. For each groove and each pitched part,
   deal the groove in a FRESH app (seeded, a random shown card per step, like a user), reseed the dice, redeal
   the part once — blind (RFIT_REDEAL_OFF) in one app, judged in another — play the top new card, plan the band
   (rfitCapture) and measure the redealt part two ways: the judge's own score (rfitScore) and a raw semitone-
   clash share (steps where the part sounds a pitch class a semitone from another pitched part sounding, over
   the steps the part sounds — arithmetic on the plan's rows, not the model). RFIT_REDEAL_MS of the judged arm
   and the hook judge's RFIT_HOOK_MS on the same grooves give the latency comparison.
   WHY A FRESH APP PER ARM (2026-12-21): the first version restored a snapshot between arms in one app
   (grooveApply) — a blind-vs-blind control then still changed the top card in 8/8 grooves per part, with mean
   score deltas up to +0.21 for the second arm: a redeal mutates deal memory a snapshot does not put back, so
   every delta was an artifact. The TODAY path avoids this by dealing fresh per side; so does this census.
     node tools/lab/rfredeal.mjs --n=40 [--seed0=1000]
   One JSON line per (groove, part), then a summary per part. */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 40),
  SEED0 = +(arg('seed0') || 1000);
const PARTS = ['bass', 'keys', 'chank', 'hstr'];
const ARM = (seed, p, off) => `(()=>{NOTE_ONLY=true;var sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);{const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}}
  for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
  S.walk.step=WALK.length-1;
  const world=S.world;
  let s=5000+${seed}*3+WALK.indexOf('${p}')*131;Math.random=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
  S.walk.cards=S.walk.cards||{};if(!S.walk.cards['${p}'])S.walk.cards['${p}']=[S.walk.cur['${p}']];
  const cur=S.walk.cur['${p}'];
  RFIT_REDEAL_OFF=${off};
  const t0=performance.now();
  const offers=redealReturn('${p}')||[];
  const wall=Math.round(performance.now()-t0);
  const top=offers.find(c=>c&&c.title!==cur.title)||offers[0];
  if(!top)return JSON.stringify({world,arm:null});
  applyCard(top);
  const plan=rfitCapture(null,${seed}+11);
  const clash=(rows,p)=>{const snd={},pcs={};
    for(const r of rows){const q=r[0];if(!['bass','keys','chank','hstr','lead'].includes(q))continue;
      const s2=Math.round(r[1]),e=Math.max(s2+1,Math.round(r[1]+r[2]));
      for(let k=s2;k<e;k++){const kk=((k%128)+128)%128;(snd[kk]=snd[kk]||{})[q]=1;const st2=(pcs[kk]=pcs[kk]||{})[q]=pcs[kk][q]||new Set();st2.add(((r[3]%12)+12)%12)}}
    let tot=0,cl=0;for(const k in snd){if(!snd[k][p])continue;tot++;let bad=false;
      for(const q in pcs[k]){if(q===p)continue;for(const a of pcs[k][p])for(const b of pcs[k][q]){const d=Math.abs(a-b);if(d===1||d===11)bad=true}}
      if(bad)cl++}
    return tot?Math.round(1000*cl/tot)/1000:null};
  let hookMs=null;
  if('${p}'==='chank'&&!${off}){S.walk.cards.lead=S.walk.cards.lead||[S.walk.cur.lead];
    RFIT_HOOK_OFF=false;let s3=5000+${seed}*3+WALK.indexOf('lead')*131;Math.random=()=>(s3=(s3*1103515245+12345)%2147483648)/2147483648;
    redealReturn('lead');hookMs=Math.round(RFIT_HOOK_MS);}
  return JSON.stringify({world,arm:{title:top.title,score:(rfitScore(plan,'${p}')||{})['${p}']??null,clash:clash(plan,'${p}'),ms:Math.round(RFIT_REDEAL_MS),wall},hookMs})})()`;
const rows = [];
for (let i = 0; i < N; i++) {
  const seed = SEED0 + i * 7919;
  for (const p of PARTS) {
    const pair = { seed, part: p };
    for (const off of [true, false]) {
      const app = await loadWholeApp();
      const r = JSON.parse(evalIn(app, ARM(seed, p, off)));
      pair[off ? 'off' : 'on'] = r.arm;
      if (r.hookMs != null) pair.hookMs = r.hookMs;
      pair.world = r.world;
    }
    rows.push(pair);
    console.log(JSON.stringify(pair));
  }
}
const mean = a => {
  const v = a.filter(x => x != null);
  return v.length ? +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(3) : null;
};
for (const p of PARTS) {
  const g = rows.filter(r => r.part === p && r.off && r.on);
  console.log(
    JSON.stringify({
      part: p,
      n: g.length,
      judgeScore: [mean(g.map(x => x.off.score)), mean(g.map(x => x.on.score))],
      clashShare: [mean(g.map(x => x.off.clash)), mean(g.map(x => x.on.clash))],
      changed: g.filter(x => x.off.title !== x.on.title).length,
      rankMsMean: Math.round(mean(g.map(x => x.on.ms))),
      rankMsMax: Math.max(...g.map(x => x.on.ms || 0)),
      wallMsMean: Math.round(mean(g.map(x => x.on.wall)))
    })
  );
}
const hooks = rows.map(r => r.hookMs).filter(x => x != null);
console.log(JSON.stringify({ hookRankMsMean: Math.round(mean(hooks)), hookRankMsMax: Math.max(...hooks) }));
process.exit(0);
