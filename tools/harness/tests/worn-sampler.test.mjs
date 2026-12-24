/* WORN SAMPLER (2026-12-24, blind with a singer): dealt in SUNSET and PLATEAU, never in ITALO. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
export const files = ['00-core.js'];
export const expose = [];
export function register(t) {
  t.test('worn_sampler_in_live_and_french_not_italo', async () => {
    const r = JSON.parse(evalIn(await loadWholeApp(), `(()=>{NOTE_ONLY=true;let s=77;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const n={};
      for(const [w,pk] of [['live','sunset'],['french','plateau'],['italo','italo']]){n[pk]=0;for(let g=0;g<40;g++){newLoop(false);pickStyle({w});setPack(pk);for(let k=0;k<3;k++)if(worldPick('lead',SOUNDS.lead.map(x=>x[0]))==='wornsampler')n[pk]++}}
      return JSON.stringify(n)})()`));
    assert.ok(r.sunset >= 6 && r.plateau >= 6 && r.italo === 0, JSON.stringify(r));
  });
}
