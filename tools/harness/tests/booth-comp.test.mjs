/* Port of the pure core of tests/run.py::booth_comp_units: the X-RAY trace
   reduction, the comp assembler and TUNE THE KEEPER's plan — all plain-data
   functions. Same inputs, same assertions. The browser test's tail (tune
   RENDER at 0%, the take store in IndexedDB) is integration and stays in
   tests/run.py; it is NOT ported. */
import assert from 'node:assert/strict';

export const files = ['00-core.js', '10-state.js', '44h-booth.js'];
export const expose = ['boothTraceReduce', 'boothCompAssemble', 'boothTunePlan'];

export function register(t) {
  t.test('booth_comp_units', () => {
    const a = t.app,
      o = {};
    /* trace reduction: two points inside one column average; confidence keeps the max */
    const tr = a.boothTraceReduce([{ x: 1.0, midi: 60, a: 1 }, { x: 1.005, midi: 62, a: 0.5 }], 0.1, 0.03, 8);
    o.trace = { m27: tr.m[27], c27: tr.c[27], m0: tr.m[0], cols: tr.m.length };
    /* assemble: uniform map over one take == the take's loop, sample for sample */
    const barN = 100,
      preN = 30,
      bars = 4,
      data = new Float32Array(preN + barN * bars);
    for (let i = 0; i < data.length; i++) data[i] = Math.sin(i * 0.37) * 0.8;
    const uni = a.boothCompAssemble([0, 1, 2, 3].map(() => ({ data, offN: 0 })), barN, preN, 10);
    let md = 0;
    for (let i = 0; i < barN * bars; i++) md = Math.max(md, Math.abs(uni[i] - data[preN + i]));
    o.uniDiff = md;
    /* assemble: a +5 offset on bar 3 pulls its spike 5 samples earlier */
    const sp = new Float32Array(preN + barN * bars);
    sp[preN + 2 * barN + 10] = 1;
    const off = a.boothCompAssemble(
      [{ data: new Float32Array(sp.length) }, { data: new Float32Array(sp.length) }, { data: sp, offN: 5 }, { data: new Float32Array(sp.length) }],
      barN,
      preN,
      10
    );
    o.spike = { at: off[2 * barN + 5], was: off[2 * barN + 10] };
    /* tune plan: a note sung 50 cents flat under its guide note */
    const mk = (midi, conf) => {
      const m = new Array(240).fill(-1),
        c = new Array(240).fill(0);
      for (let i = 10; i < 30; i++) {
        m[i] = midi;
        c[i] = conf;
      }
      return { m, c };
    };
    const guide = [{ step: 2, len: 6, midi: 60 }];
    const o1 = { amount: 1, stepSec: 0.125, prerollSec: 0.03, colSec: 0.033 };
    o.planFull = a.boothTunePlan(mk(595, 90), guide, 0, o1).map(p => p[1]);
    o.planHalf = a.boothTunePlan(mk(595, 90), guide, 0, { ...o1, amount: 0.5 }).map(p => p[1]);
    o.planClamp = a.boothTunePlan(mk(540, 90), guide, 0, o1).map(p => p[1]);
    /* a second note on target after an unpitched gap: the first correction is held across the gap */
    const two = mk(595, 90);
    for (let i = 61; i < 81; i++) {
      two.m[i] = 600;
      two.c[i] = 90;
    }
    o.planGap = a.boothTunePlan(two, [{ step: 2, len: 6, midi: 60 }, { step: 16, len: 6, midi: 60 }], 0, o1);

    assert.ok(o.trace.m27 === 610 && o.trace.c27 === 100 && o.trace.m0 === -1 && o.trace.cols === 240, `trace points land on the grid, averaged, with confidence: ${JSON.stringify(o.trace)}`);
    assert.ok(o.uniDiff < 1e-4, `a uniform comp assembles bit-identically to the take's loop: max diff ${o.uniDiff}`);
    assert.ok(o.spike.at > 0.99 && Math.abs(o.spike.was) < 1e-6, "a nudge moves the bar's audio by exactly its offset");
    assert.ok(Math.max(...o.planFull) === 0.5 && Math.abs(Math.max(...o.planHalf) - 0.25) <= 0.02, `the correction scales with the amount: ${o.planFull} / ${o.planHalf}`);
    assert.ok(Math.max(...o.planClamp) === 4, 'the correction clamps at ±4 semitones');
    const gap = o.planGap.filter(p => 1.0 < p[0] && p[0] < 2.0);
    assert.ok(!gap.length && o.planGap[o.planGap.length - 1][1] === 0, `the correction holds across the unpitched gap, then releases: ${JSON.stringify(o.planGap)}`);
  });
}
