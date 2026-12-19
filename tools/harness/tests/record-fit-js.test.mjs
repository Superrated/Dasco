/* RECORD FIT IN THE APP (record-fit lane, stage 4 step 1): the JS judge (src/js/47e-record-fit.js + the generated model
   47f-rfit-model.js) gives the same score as tools/lab/recordfit.py on every layer of the 20 frozen grooves
   (tools/harness/cases/rfit-parity.json, made by tools/lab/recordfit_js.py fixture). Python's half-to-even rounding and
   never-negative modulo decide which 16th a note starts on; a slip there moves scores by a few hundredths, so the
   tolerance is tight. Plain Node, no app load beyond the two files. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../harness.mjs';

export const files = ['47e-record-fit.js', '47f-rfit-model.js'];
export const expose = ['rfitScore', 'rfRound', 'RFIT_MODEL'];

export function register(t) {
  t.test('record_fit_js_equals_python', () => {
    const app = t.app;
    assert.deepEqual([0.5, 1.5, 2.5, -0.5, -1.5, 2.4, 2.6].map(app.rfRound), [0, 2, 2, 0, -2, 2, 3], "Python's round: halves to the even neighbour");
    assert.equal(app.RFIT_MODEL.w.length, 94, 'the model has 94 inputs (81 measures, 8 extra position terms and the part as one of five)');
    const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/harness/cases/rfit-parity.json'), 'utf8'));
    assert.equal(G.length, 20, 'the 20 frozen grooves');
    let n = 0,
      worst = 0;
    for (const g of G) {
      const js = app.rfitScore(g.notes);
      assert.deepEqual(Object.keys(js).sort(), Object.keys(g.py).sort(), `groove ${g.id}: the same layers scored`);
      for (const k in g.py) {
        worst = Math.max(worst, Math.abs(js[k] - g.py[k]));
        n++;
      }
    }
    assert.ok(worst < 1e-9, `JS = Python on ${n} layer scores (largest difference ${worst})`);
  });
}
