/* THE PART SPREAD (00b-spread.js, align-to-corpus stage D). One settings table (SPREAD) moves the registers: the keys
   open and walk their top note, the strings come down an octave where a card sits high in its groove, the bass's key
   note sits between F1 and E2. Covering tests: SPREAD_OLD plays a saved groove as before the stage, the spread moves
   each part the way the table says, SPREAD_ONLY moves one part and nothing else, HOUSE is not steered, a part
   switched off in the table stays put, and the TODAY items replay grooves that exist. Saved grooves only. Plain Node. */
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
    const old = await plan('r23', 'SPREAD_OLD=true'),
      neu = await plan('r23', 'KEYSUP_OFF=true') /* the spread's own keys; KEYS UP closes them up again (record-fit.test.mjs) */,
      ko = of(old, 'keys'),
      kn = of(neu, 'keys');
    assert.ok(kn.at(-1) - kn[0] >= ko.at(-1) - ko[0] + 5, `the keys cover more: ${ko[0]}-${ko.at(-1)} -> ${kn[0]}-${kn.at(-1)}`);
    assert.ok(kn[0] >= 52, `nothing of the chord under the floor: ${kn[0]}`);
    const so = of(await plan('w10', 'SPREAD_OLD=true'), 'hstr'),
      sd = of(await plan('w10', 'STRLOW_OFF=true'), 'hstr'),
      sn = of(await plan('w10', ''), 'hstr');
    assert.deepEqual(sd, so, 'STRLOW_OFF: the strings play where they were (v1.929-v1.940)');
    assert.ok(med(so) - med(sn) >= 7, `switched on, a high strings card comes down: ${med(so)} -> ${med(sn)}`);
  });

  t.test('part_spread_only_moves_the_one_part', async () => {
    const old = await plan('r21', 'SPREAD_OLD=true'),
      keys = await plan('r21', "SPREAD_ONLY='keys'"),
      str = await plan('r21', "SPREAD_ONLY='hstr'"),
      old5 = await plan('r5', 'SPREAD_OLD=true'),
      str5 = await plan('r5', "SPREAD_ONLY='hstr'");
    assert.ok(!same(old, keys, ['keys']), 'keys only: the keys move');
    assert.ok(same(old, keys, ['bass', 'hstr']), 'keys only: bass and strings play as before');
    assert.ok(same(old, str, ['hstr']), 'strings only, groove #21: a card low in its groove stays (STRINGS LOWER floor)');
    assert.ok(!same(old5, str5, ['hstr']), 'strings only, groove #5: a high card comes down');
    assert.ok(same(old5, str5, ['bass']), 'strings only: the bass plays as before');
    assert.ok(same(old, str, ['bass']), 'strings only: the bass plays as before (the keys may answer: their guards read the strings that sound)');
  });

  t.test('part_spread_house_is_not_steered_and_the_table_switches_parts_off', async () => {
    const all = ['bass', 'keys', 'chank', 'lead', 'hstr'];
    const old = await plan('r1', 'SPREAD_OLD=true'),
      neu = await plan('r1', '');
    assert.ok(same(old, neu, all), 'a HOUSE (french) groove plays as before');
    const off = await plan('r23', 'SPREAD.keys.on=false;SPREAD.hstr.on=false;SPREAD.bass.on=false'),
      o23 = await plan('r23', 'SPREAD_OLD=true');
    assert.ok(same(off, o23, all), 'every part switched off in the table = the old flag');
  });

  t.test('part_spread_bass_key_note_and_flags', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{S.world='live';const T=()=>[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>(S.key=k,bassTonic()));const neu=T();SPREAD_OLD=true;const old=T();
        SPREAD_ONLY='keys';tnResetAB();
        return JSON.stringify({neu:[Math.min(...neu),Math.max(...neu)],old:[Math.min(...old),Math.max(...old)],reset:[SPREAD_OLD,SPREAD_ONLY],
          items:TODAY.filter(x=>x.kind==='spread').map(x=>[x.id,x.only||null,!!TODAY_GROOVES[x.grv]]),stay:TODAY.filter(x=>x.kind==='stayfix').map(x=>[x.id,!!TODAY_GROOVES[x.grv]])})})()`
      )
    );
    assert.deepEqual(r.neu, [29, 40], 'the key note sits between F1 and E2');
    assert.deepEqual(r.old, [31, 42], 'SPREAD_OLD: between G1 and F sharp 2, as before');
    assert.deepEqual(r.reset, [false, null], 'tnResetAB restores the shipped default');
    assert.deepEqual(r.items, [['spread-keys-r23', 'keys', true], ['spread-str-r5', 'hstr', true], ['spread-str-w10', 'hstr', true], ['spread-bass-live', 'bass', true], ['spread-band-r21', null, true]]);
    assert.deepEqual(r.stay, [['stay-riff-r20', true]]);
  });
}
