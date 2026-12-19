/* THE LAYERS AGREE ON THE CHORD (00c-harmony.js, align-to-corpus stage E). One table (HARM): the Sound World picks the
   band's chord colour, the dominants soften per world, a rootless keys voicing states the root. Covering tests: HARM_OLD
   plays a saved groove as before, HOUSE is not steered, the softened home dominant loses its flat 7th in every chord
   part, HARM_ONLY='root' moves the keys and nothing else, the palette follows S.world (not the pack's tag), and the
   TODAY items replay grooves that exist. Saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
import { PLAN_JS } from '../../fastlane/plan.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const snapOf = async id => {
  const base = await loadWholeApp();
  return evalIn(base, `JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])`);
};
const plan = async (id, pre) => {
  const snap = await snapOf(id);
  const app = await loadWholeApp();
  /* the pre code runs after the groove has loaded: re-apply the scale, the dominants live in CH */
  const out = JSON.parse(evalIn(app, PLAN_JS(snap).replace('NOTE_ONLY=true;', 'NOTE_ONLY=true;EIGHT_OLD=true;' + pre + ';applyScale();')));
  return out.notes || out;
};
const ALL = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const same = (A, B, parts) => parts.every(p => JSON.stringify(A.filter(n => n[0] === p)) === JSON.stringify(B.filter(n => n[0] === p)));
const pcCount = (N, parts, pc) => N.filter(n => parts.includes(n[0]) && ((n[3] % 12) + 12) % 12 === pc).length;

export function register(t) {
  t.test('harmony_old_flag_and_house_play_as_before', async () => {
    const old = await plan('r1', 'HARM_OLD=true'),
      neu = await plan('r1', 'HARM_HOUSE_OFF=true');
    assert.ok(same(old, neu, ALL), 'a HOUSE (french) groove plays as before with HARM_HOUSE_OFF (stage C2 steers HOUSE since v1.983)');
    const o5 = await plan('r5', 'HARM_OLD=true'),
      n5 = await plan('r5', 'HARM.col.on=false;HARM.dom.on=false;HARM.root.on=false');
    assert.ok(same(o5, n5, ALL), 'every switch off in the table = the old flag');
  });

  t.test('harmony_home_dominant_loses_its_flat_7th', async () => {
    /* r5: ITALO in mixolydian, slots 0,2,0,2: the home chord is a dominant (major 3rd + flat 7th); ITALO softens to 'six' */
    const key = JSON.parse(await snapOf('r5')).key,
      b7 = (key + 10) % 12,
      parts = ['keys', 'chank', 'hstr'];
    const old = await plan('r5', 'HARM_OLD=true'),
      neu = await plan('r5', "HARM_ONLY='dom'");
    const a = pcCount(old, parts, b7),
      b = pcCount(neu, parts, b7);
    assert.ok(a >= 10 && b <= a * 0.2, `the flat 7th of the home chord in keys, guitar and strings: ${a} -> ${b}`);
  });

  t.test('harmony_root_moves_only_the_keys', async () => {
    const old = await plan('r23', 'HARM_OLD=true'),
      neu = await plan('r23', "HARM_ONLY='root'");
    assert.ok(!same(old, neu, ['keys']), 'the keys move');
    assert.ok(same(old, neu, ['bass', 'hstr', 'lead']), 'bass, strings and hook play as before');
  });

  t.test('harmony_palette_follows_the_sound_world', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const o={};S.world='italo';S.pack='rink';o.italo=harmColPick(0.1);o.italoDom=harmDom();
        S.world='live';o.live=harmColPick(0.1);o.liveDom=harmDom();S.world='boogie';o.boogieDom=harmDom();
        S.world='cosmic';o.cosmic=harmColPick(0.1);S.world='french';o.house=harmColPick(0.1);o.houseDom=harmDom();HARM_HOUSE_OFF=true;o.houseOff=[harmColPick(0.1),harmDom()];HARM_HOUSE_OFF=false;
        S.world='italo';HARM_OLD=true;o.old=harmColPick(0.1);o.oldDom=harmDom();
        HARM_ONLY='dom';HARM_COLFORCE='seven';tnResetAB();o.reset=[HARM_OLD,HARM_ONLY,HARM_COLFORCE];
        S.world=null;o.noWorld=harmColPick(0.1);
        o.items=TODAY.filter(x=>x.kind==='harm').map(x=>[x.id,x.only||null,!!TODAY_GROOVES[x.grv],!!(TODAY_GROOVES[x.grv]||{}).world]);
        return JSON.stringify(o)})()`
      )
    );
    assert.equal(r.italo, 'triad', 'ITALO leads with triads');
    assert.equal(r.live, 'seven', 'LIVE leads with 7ths');
    assert.equal(r.cosmic, 'triad', 'the old cosmic world reads ITALO');
    assert.deepEqual([r.italoDom, r.liveDom, r.boogieDom], ['six', 'sus', 'six'], 'dominants per world');
    assert.deepEqual([r.house, r.houseDom], ['seven', 'six'], 'HOUSE leads with m7/maj7 and softens its dominant (stage C2)');
    assert.deepEqual(r.houseOff, [null, 0], 'HARM_HOUSE_OFF: HOUSE as before');
    assert.deepEqual([r.old, r.oldDom], [null, 0], 'HARM_OLD: the old weights and the dominants as they were');
    assert.deepEqual(r.reset, [false, null, null], 'tnResetAB restores the shipped default');
    assert.equal(r.noWorld, null, 'a groove without a Sound World is not steered');
    assert.ok(r.items.length === 5 && r.items.every(x => x[2] && x[3]), `items replay grooves that exist, each with a Sound World: ${JSON.stringify(r.items)}`);
  });
}
