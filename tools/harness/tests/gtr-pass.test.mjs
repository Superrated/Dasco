/* GUITAR MIGRATION (50k-gtrpass.js gtrPassStroke): the guitar pass judges every tone of a dealt stroke at every step
   it rings. Covering tests: a ring held over a change is muted at the change, a chop is not, an illegal attack steps
   onto a spelled tone, a pushed stroke is an anticipation, the gates, the flag identity, and the two saved grooves
   the TODAY items replay (note-judging tests use saved grooves, never fresh deals). Plain Node, no audio. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
import { PLAN_JS } from '../../fastlane/plan.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const SETUP = seed =>
  `(()=>{let rs=${seed};Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
  S.turnaround=false;buildChordTrack();return 1})()`;
/* a change step A outside the flourish window, and a guitar pitch: oldOnly (legal before, illegal after) ·
   attackBad (illegal on both, a spelled tone a semitone away after) · newOnly (illegal before, legal after) ·
   both (legal on both) */
const FIND = kind =>
  `(()=>{for(let a=20;a<120;a++){if(Math.floor(a/16)%8===7||Math.floor((a-1)/16)%8===7)continue;const o=chordAt(a-1),n=chordAt(a);
    if(!o||!n||o.ci==null||n.ci==null||o.ci===n.ci||chordAt(a+1).ci!==n.ci||chordAt(a+6).ci!==n.ci||chordAt(a-4).ci!==o.ci)continue;
    for(let m=55;m<=76;m++){const x=hpassIn(o,m)!=='illegal',y=hpassIn(n,m)!=='illegal',k=${JSON.stringify(kind)};
      if(k==='oldOnly'?x&&!y:k==='attackBad'?!y&&!x:k==='newOnly'?!x&&y:k==='both'?x&&y:0)return JSON.stringify({a,m})}}return 'null'})()`;
const CALL = (A, notes, kind, steps, pre = '') =>
  `(()=>{const d=sd();KPASSCTX={v:${A},t:0,d};${pre}const r=gtrPassStroke(0,${JSON.stringify(notes)},${JSON.stringify(kind)},${steps == null ? 'undefined' : steps + '*d'});
    KPASSCTX=null;return JSON.stringify(r&&{notes:r.notes,cut:r.cut==null?null:Math.round(r.cut/d*100)/100})})()`;

export function register(t) {
  const prep = async (kind, seeds = [31, 32, 33, 34, 35, 36, 37, 38]) => {
    for (const seed of seeds) {
      const app = await loadWholeApp();
      evalIn(app, SETUP(seed));
      const f = JSON.parse(evalIn(app, FIND(kind)));
      if (f) return { app, ...f };
    }
    assert.fail('no groove offers a change with a ' + kind + ' pitch');
  };
  const call = (app, ...a) => JSON.parse(evalIn(app, CALL(...a)));

  t.test('gtr_pass_a_ring_held_over_a_change_is_muted_at_the_change', async () => {
    const { app, a, m } = await prep('oldOnly');
    const both = JSON.parse(evalIn(app, FIND('both')));
    const r = call(app, a - 2, [m], 'R', 4);
    assert.deepEqual(r, { notes: [m], cut: 2 }, 'the ring stops at the change; its tones are untouched');
    assert.deepEqual(call(app, a - 1, [m], 'R', null), { notes: [m], cut: 1 }, 'a ring with no written length is judged on its default ring');
    assert.deepEqual(call(app, a - 2, [m], 'l', 4), { notes: [m], cut: 2 }, 'a held line note too');
    assert.equal(call(app, a - 2, [m], 'm', null), null, 'a muted chop does not ring: as handed over');
    assert.equal(call(app, a - 2, [m], 'R', 1.5), null, 'a ring that ends before the change is untouched');
    if (both && both.a === a) assert.equal(call(app, a - 2, [both.m], 'R', 4), null, 'a ring whose tones stay legal rings out');
  });

  t.test('gtr_pass_an_illegal_attack_steps_onto_a_legal_tone', async () => {
    const { app, a, m } = await prep('attackBad');
    const r = call(app, a, [m], 'm', null);
    assert.ok(r, 'an illegal attack is acted on');
    if (r.notes.length) {
      assert.ok(Math.abs(r.notes[0] - m) <= 2 && r.notes[0] !== m);
      assert.notEqual(evalIn(app, `hpassIn(chordAt(${a}),${r.notes[0]})`), 'illegal');
    }
    const dup = call(app, a, [m, r.notes[0]], 'm', null);
    assert.deepEqual(dup.notes, [r.notes[0]], 'a landing the stroke already holds drops the tone instead');
  });

  t.test('gtr_pass_a_pushed_stroke_is_an_anticipation', async () => {
    const { app, a, m } = await prep('newOnly');
    assert.equal(call(app, a - 1, [m], 'R', 3), null, 'a stroke one step before the chord it belongs to stays');
    assert.equal(call(app, a - 2, [m], 'm', null), null, 'and two steps before');
    assert.ok(call(app, a - 4, [m], 'm', null), 'four steps before it is not an anticipation');
  });

  t.test('gtr_pass_gates', async () => {
    const { app, a, m } = await prep('oldOnly');
    assert.equal(call(app, a - 2, [m], 'R', 4, 'GTRPASS_OLD=true;'), null, 'GTRPASS_OLD switches the pass off');
    assert.equal(evalIn(app, 'gtrPassOn()'), false, 'and the call sites go back to gtrGuard');
    evalIn(app, 'GTRPASS_OLD=false');
    assert.equal(call(app, a - 2, [m], 'g', 4), null, 'a ghost scratch is never judged');
    assert.equal(evalIn(app, `(()=>{KPASSCTX=null;return JSON.stringify(gtrPassStroke(0,[${m}],'R',0.5))})()`), 'null', 'outside a scheduled step');
    assert.equal(evalIn(app, `(()=>{GTRPASS_OLD=true;tnResetAB();return GTRPASS_OLD})()`), false, 'tnResetAB restores the shipped default');
  });

  /* the saved grooves the TODAY items replay */
  const saved = async (id, pre = '') => {
    const base = await loadWholeApp();
    const snap = evalIn(base, `JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])`);
    const plan = async old => {
      const app = await loadWholeApp();
      evalIn(app, `GTRPASS_OLD=${old};EIGHT_OLD=true;SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false;HARM_OLD=true`); /* and its chords (tnSetup pins HARM_OLD too) */ /* and its registers (tnSetup pins SPREAD_OLD too) */ /* the item's groove plays its bars as when it was built (tnSetup pins EIGHT_OLD for every older item) */
      const js = pre ? PLAN_JS(snap).replace('NOTE_ONLY=true;', 'NOTE_ONLY=true;' + pre) : PLAN_JS(snap);
      return JSON.parse(evalIn(app, js));
    };
    const [o, n] = [await plan(true), await plan(false)];
    const d = 60 / JSON.parse(snap).bpm / 4;
    const rows = (N, f) => N.notes.filter(f).map(x => [x[0], x[5], x[3], Math.round(((x[2] - x[1]) / d) * 10) / 10]);
    const diff = (A, B) => { const s = new Set(B.map(String)); return A.filter(x => !s.has(String(x))); };
    const g = x => x[0] === 'chank', ng = x => x[0] !== 'chank';
    return { gOut: diff(rows(o, g), rows(n, g)), gIn: diff(rows(n, g), rows(o, g)), oOut: diff(rows(o, ng), rows(n, ng)), oIn: diff(rows(n, ng), rows(o, ng)) };
  };
  t.test('gtr_pass_saved_groove_1077984_the_ring_stops_on_the_one', async () => {
    const r = await saved('g1077984');
    assert.deepEqual(r.gOut.map(x => [x[1], x[2], x[3]]), [[14, 58, 4], [14, 61, 4], [78, 58, 4], [78, 61, 4]], 'old: the rings last four steps');
    assert.ok(r.gIn.length === 4 && r.gIn.every((x, i) => x[1] === r.gOut[i][1] && x[2] === r.gOut[i][2] && x[3] >= 1.9 && x[3] <= 2.2), 'new: the same tones, muted at the bar line');
    assert.deepEqual([r.oOut, r.oIn], [[], []], 'every other part is note-identical');
  });
  t.test('gtr_pass_saved_groove_1141336_the_other_parts_stop_dodging', async () => {
    const r = await saved('g1141336');
    assert.deepEqual(r.gOut.map(x => [x[1], x[2], x[3]]), [[30, 60, 4], [30, 63, 4], [94, 60, 4], [94, 63, 4]]);
    assert.ok(r.gIn.every(x => x[3] >= 1.9 && x[3] <= 2.1) && r.gIn.length === 4, 'the ring is muted at the change');
    assert.deepEqual(r.oOut.filter(x => x[0] === 'lead').map(x => [x[1], x[2]]), [[33, 84], [97, 84]], 'old: the hook lands a tone low');
    assert.deepEqual(r.oIn.filter(x => x[0] === 'lead').map(x => [x[1], x[2]]), [[33, 86], [97, 86]], 'new: the hook lands where it aimed');
    assert.deepEqual(r.oIn.filter(x => x[0] === 'keys').map(x => [x[1], x[2]]), [[32, 60], [96, 60]], 'new: the keys keep their chord tone');
  });
  t.test('gtr_pass_a_locked_guitar_is_never_judged', async () => {
    const r = await saved('g1077984', 'S.players.chank.lock=true;');
    assert.deepEqual([r.gOut, r.gIn, r.oOut, r.oIn], [[], [], [], []], 'locked: both flag arms play the same notes');
  });
  t.test('gtr_pass_today_items', async () => {
    const app = await loadWholeApp();
    const items = JSON.parse(evalIn(app, `JSON.stringify(TODAY.filter(x=>x.kind==='gtrpass').map(x=>[x.id,x.grv,x.off||null,!!TODAY_GROOVES[x.grv]]))`));
    assert.deepEqual(items, [['gtr-pass-ring', 'g1077984', 'parked', true], ['gtr-pass-knock', 'g1141336', 'parked', true]] /* 2026-12-18: parked with the rest of the queue (TODAY_NOW), still defined */);
  });
}
