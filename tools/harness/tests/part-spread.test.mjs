/* THE PART SPREAD (00b-spread.js, align-to-corpus stage D). One settings table (SPREAD) moves the registers: the keys
   open and walk their top note, the strings come down an octave where a card sits high in its groove, the bass's key
   note sits between F1 and E2. Covering tests: every part switched off in the table plays a saved groove as before the
   stage, the spread moves each part the way the table says, one part on moves that part and nothing else, and HOUSE is
   not steered. Saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
import { PLAN_JS } from '../../fastlane/plan.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const plan = async (id, pre) => {
  const base = await loadWholeApp();
  const snap = evalIn(base, `JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])`);
  const app = await loadWholeApp();
  const out = JSON.parse(evalIn(app, PLAN_JS(snap).replace('NOTE_ONLY=true;', 'NOTE_ONLY=true;EIGHT_OLD=true;' + pre + ';')));
  return out.notes || out;
};
const of = (N, p) => N.filter(n => n[0] === p).map(n => n[3]).sort((a, b) => a - b);
const med = a => a[a.length >> 1];
const same = (A, B, parts) => parts.every(p => JSON.stringify(A.filter(n => n[0] === p)) === JSON.stringify(B.filter(n => n[0] === p)));

export function register(t) {
  t.test('part_spread_keys_open_and_strings_come_down_on_a_saved_groove', async () => {
    const old = await plan('r23', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'),
      neu = await plan('r23', '') /* the spread's keys with KEYS UP (shipped 2026-12-19): the voicing closes up above C4 */,
      ko = of(old, 'keys'),
      kn = of(neu, 'keys');
    assert.ok(kn.at(-1) > ko.at(-1), `the keys reach higher: ${ko[0]}-${ko.at(-1)} -> ${kn[0]}-${kn.at(-1)}`);
    assert.ok(kn[0] >= 60, `nothing of the chord under C4: ${kn[0]}`);
    const so = of(await plan('w10', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'), 'hstr'),
      sn = of(await plan('w10', ''), 'hstr');
    assert.ok(med(so) - med(sn) >= 7, `switched on, a high strings card comes down: ${med(so)} -> ${med(sn)}`);
  });

  t.test('part_spread_only_moves_the_one_part', async () => {
    const old = await plan('r21', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'),
      keys = await plan('r21', "SPREAD.hstr.on=SPREAD.bass.on=false"),
      str = await plan('r21', "SPREAD.keys.on=SPREAD.bass.on=false"),
      old5 = await plan('r5', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'),
      str5 = await plan('r5', "SPREAD.keys.on=SPREAD.bass.on=false");
    assert.ok(!same(old, keys, ['keys']), 'keys only: the keys move');
    assert.ok(same(old, keys, ['bass', 'hstr']), 'keys only: bass and strings play as before');
    assert.ok(same(old, str, ['hstr']), 'strings only, groove #21: a card low in its groove stays (STRINGS LOWER floor)');
    assert.ok(!same(old5, str5, ['hstr']), 'strings only, groove #5: a high card comes down');
    assert.ok(same(old5, str5, ['bass']), 'strings only: the bass plays as before');
    assert.ok(same(old, str, ['bass']), 'strings only: the bass plays as before (the keys may answer: their guards read the strings that sound)');
  });

  t.test('part_spread_house_is_not_steered', async () => {
    const all = ['bass', 'keys', 'chank', 'lead', 'hstr'];
    const old = await plan('r1', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'),
      neu = await plan('r1', '');
    assert.ok(same(old, neu, all), 'a HOUSE (french) groove plays as before');
  });

  t.test('part_spread_bass_key_note', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{S.world='live';const T=()=>[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>(S.key=k,bassTonic()));const neu=T();SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false;const old=T();
        return JSON.stringify({neu:[Math.min(...neu),Math.max(...neu)],old:[Math.min(...old),Math.max(...old)]})})()`
      )
    );
    assert.deepEqual(r.neu, [29, 40], 'the key note sits between F1 and E2');
    assert.deepEqual(r.old, [31, 42], 'the table off: between G1 and F sharp 2, as before');
  });
}
