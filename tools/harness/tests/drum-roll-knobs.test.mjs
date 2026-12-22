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
  t.test('lane_mute_silences_the_lane', async () => {
    /* 2026-12-20 SECOND PASS: a lane muted in the drum writer plays nothing (its written hits, and the GHOSTS / FILLS
       snares the knobs add), the other lanes play on, and nothing is written */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
          applyCard(dealPass('drums')[0]);setKn('drums','ghost',0.8);setKn('drums','fills',0.8);S.walk.step=WALK.indexOf('drums');
          const plan=()=>{rs=4242;const d=sd(),cap={},keep=MT,kh=hit;hit=function(n,...a){if(n==='snare'||n==='kick')cap[n==='snare'?38:36]=(cap[n==='snare'?38:36]||0)+1;return kh.call(this,n,...a)};/* kick and snare are counted where they sound, at hit() (their MT runs only while recording) */MT=(p,t,m,len,vel)=>{if(p==='drums')cap[m]=(cap[m]||0)+1;return keep(p,t,m,len,vel)};
            try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep;hit=kh}return cap};
          const pat=JSON.stringify(patFor('drums','A'));const a=plan();LANE_MUTE.drums.add('sn');const b=plan();laneMuteClear();const c=plan();
          return JSON.stringify({a,b,c,same:JSON.stringify(patFor('drums','A'))===pat})})()`
      )
    );
    const sn = x => (x[38] || 0) + (x[40] || 0);
    assert.ok(sn(r.a) > 0, `the snare plays: ${JSON.stringify(r.a)}`);
    assert.equal(sn(r.b), 0, `muted, no snare at all (written, ghosts, fills): ${JSON.stringify(r.b)}`);
    assert.equal(r.b[36] || 0, r.a[36] || 0, 'the kick plays on');
    assert.deepEqual(r.c, r.a, 'unmuted, all back as before');
    assert.ok(r.same, 'nothing is written into the pattern');
  });
}
