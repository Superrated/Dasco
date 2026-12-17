/* The whole app in Node (fast lane): a full 7-card deal and an 8-bar note plan with no
   browser and no audio context (PLAN_ONLY, 00-core.js). Guards the fast lane itself: if a
   change makes the planning path touch audio again, or a deal needs the DOM, these fail. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const PLAN = `(()=>{NOTE_ONLY=true;const cap=[],keep=MT;let errs=[];
  MT=(p,t,m)=>{for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push(p)};
  try{PL.forEach(q=>dropCache(q));stop();const d=sd();start();
    for(let s=0;s<128;s++){try{schedStep(S.nextT)}catch(e){errs.push(String(e))}S.nextT+=d}stop()}finally{MT=keep}
  const by={};cap.forEach(p=>by[p]=(by[p]||0)+1);return JSON.stringify({by,errs:[...new Set(errs)]})})()`;

export function register(t) {
  t.test('whole_app_deals_and_plans_every_world_without_audio', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const out=[];let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
        for(const st of STYLES){newLoop(false);styleApply({w:st.w});
          for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
          out.push({w:st.w,...JSON.parse(${PLAN})})}
        return JSON.stringify(out)})()`
      )
    );
    assert.ok(r.length >= 4, `only ${r.length} worlds`);
    for (const g of r) {
      assert.deepEqual(g.errs, [], `${g.w}: planning threw ${g.errs[0]}`);
      for (const p of ['bass', 'keys', 'drums']) assert.ok((g.by[p] || 0) > 0, `${g.w}: no ${p} notes planned`);
    }
  });

  t.test('strings_line_events_plan_without_throwing', async () => {
    /* the v1.896 fix: playStr's 'line' branch assigned undeclared L and v (strict-mode ReferenceError) */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{let rs=99;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
        for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
        const P=S.players.hstr,pat=new Array(64).fill(null);for(let s=0;s<64;s+=8)pat[s]={t:'line',i:s%16?4:0,len:4};
        P.pat=pat;P.spec=P.spec||{};const keepPat=globalThis.strPat;
        let hit=0;const keep=MT;MT=(p)=>{if(p==='hstr')hit++};NOTE_ONLY=true;const errs=[];
        try{const d=sd();for(let s=0;s<64;s+=8){try{playStr(pat[s],s*d,d,0,0,pat,s,0,0)}catch(e){errs.push(String(e))}}}finally{MT=keep}
        return JSON.stringify({hit,errs})})()`
      )
    );
    assert.deepEqual(r.errs, [], r.errs[0]);
    assert.ok(r.hit > 0, 'no string line notes planned');
  });
}
