/* THE DEALER REMEMBERS (46n-dealmem.js, roadmap phase 3, 2026-12-24): twelve deals in a row repeat clearly less than without the memory; sounds kept out by ear
   stay out; no two percussion cards of a deal share four hits in five; the memory is written down and read back; off = the dealer as before, whatever it saw.
   Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
export const files = ['00-core.js'];
export const expose = [];
export function register(t) {
  t.test('dealer_remembers', async () => {
    const run = async off =>
      JSON.parse(
        evalIn(
          await loadWholeApp(),
          `(()=>{NOTE_ONLY=true;let s0=4711;Math.random=()=>(s0=(s0*16807)%2147483647)/2147483647;DEALMEM_OFF=${off};const o={ban:0,near:0,rep:{},n:0};const last={};
          const on=c=>new Set([...onsets((previewPat(c)||[]).slice(0,32),e=>Object.keys(e).some(k=>e[k]))]);
          for(let g=0;g<14;g++){newLoop(false);pickStyle({w:STYLES[(g/4|0)%STYLES.length].w});for(const p of WALK.filter(q=>PL.includes(q))){S.walk.step=WALK.indexOf(p);const C=dealPass(p).slice(0,4);
            C.forEach(c=>{if(sndSkipped(p,c.snd))o.ban++});if(p==='perc')for(let i=0;i<4;i++)for(let j=0;j<i;j++){const A=on(C[i]),B=on(C[j]),b=[...A].filter(x=>B.has(x)).length;if(A.size&&b/(A.size+B.size-b)>=.8)o.near++}
            const L=(last[p]=last[p]||[]);if(L.length>=2){o.rep[p]=(o.rep[p]||0)+C.filter(c=>L.slice(-3).some(l=>l.includes(c.title))).length;}L.push(C.map(c=>c.title));applyCard(C[g%4])}}
          o.sum=Object.values(o.rep).reduce((a,b)=>a+b,0);o.mem=S.dealSeen._m?Object.keys(S.dealSeen._m).length:0;o.pick=S.dealSeen._m?S.dealSeen._m.lead[0].pt:null;
          NOTE_ONLY=false;memSave.call(null);o.kept=${off}?null:localStorage.getItem('dd_dealmem')&&(S.dealSeen=null,!!memInit()._m.lead);return JSON.stringify(o)})()`
        )
      );
    const A = await run(true),
      B = await run(false);
    assert.ok(B.sum < A.sum * 0.72, `offered again within three deals: ${A.sum} -> ${B.sum} ${JSON.stringify(B.rep)}`);
    assert.equal(B.ban, 0, `a sound kept out by ear is never dealt (without the memory ${A.ban})`);
    assert.ok(B.near <= 1, `percussion cards that are the same to the ear: ${A.near} -> ${B.near}`);
    assert.ok(A.mem === 0 && B.mem === 7 && B.pick, `off remembers nothing, on remembers seven parts and your pick: ${A.mem} ${B.mem} ${B.pick}`);
    assert.ok(B.kept, 'written down and read back');
  });
}
