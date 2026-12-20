/* The drums roll shows what GHOSTS, OPEN HATS and FILLS add at play time, dimmed (Wim 2026-12-20: they did not show).
   drumKnobHits (46g-roll-feel.js) must follow PLAY.drums' rules: nothing at zero, ghosts around the backbeats only where the
   beat has no snare, open hats on the offbeats only where it has none, a fill on the last three 16ths of bars 2 and 4 at
   "every 2". */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('drum_roll_shows_knob_hits', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const pat=Array.from({length:64},(_,s)=>s%16===4||s%16===12?{sn:1}:s%4===2&&s<16?{oh:1}:{});
          const z=()=>{setKn('drums','ghost',0);setKn('drums','ohat',0);setKn('drums','fills',0)};
          z();const off=drumKnobHits(pat);
          setKn('drums','ghost',0.8);setKn('drums','ohat',0.8);setKn('drums','fills',0.8);const on=drumKnobHits(pat);z();
          return JSON.stringify({off:[off[1].length,off[4].length],gh:on[1].map(x=>x[0]),oh:on[4].map(x=>x[0])})})()`
      )
    );
    assert.deepEqual(r.off, [0, 0], 'nothing added with the knobs at zero');
    assert.ok(!r.gh.some(s => s % 16 === 4 || s % 16 === 12), `no ghost on a written snare: ${r.gh}`);
    assert.ok([3, 11].every(b => r.gh.includes(b)), `ghosts before the backbeats in bar 1: ${r.gh}`);
    for (const bar of [1, 3]) assert.ok([13, 14, 15].every(b => r.gh.includes(bar * 16 + b)), `fill at the end of bar ${bar + 1}: ${r.gh}`);
    assert.ok(![2, 6, 10, 14].some(s => r.oh.includes(s)), `no open hat added where bar 1 has one: ${r.oh}`);
    assert.ok(r.oh.includes(18) && r.oh.includes(19), `offbeats and, when washy, the 16ths after them: ${r.oh}`);
  });
}
