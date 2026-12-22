/* BASS MIGRATION (50j-basspass.js bassPassSegs): the bass pass judges the pitch that SOUNDS at every step it rings.
   Covering tests: a long illegal attack moves to a chord tone proper, a short figure tone is free, a pushed note is
   an anticipation, a note held over a change is re-voiced at the change, the absolute gates, and the saved
   grooves the TODAY items replayed (the items are deleted with BASSPASS_OLD in CLEANUP STAGE 2; the grooves
   still pin the pass's verdicts). Note-judging tests use saved grooves, never fresh deals. Plain Node, no
   audio: a dealt groove, its chord track, KPASSCTX armed by hand the way schedStep arms it for one step. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness.mjs';
import { PLAN_JS } from '../../fastlane/plan.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const SETUP = seed =>
  `(()=>{let rs=${seed};Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
  S.follow=S.follow||{};delete S.follow.bass;S.turnaround=false;S.chordsSet=true;S.bassFollow=true;
  S.players.bass.spec={...(S.players.bass.spec||{}),pedal:0,own:0,ownN:0};S.players.bass.lock=false;
  buildChordTrack();return bassFollows()&&mayAlterPat('bass')?1:0})()`;
const ARM = A => `const d=sd();KPASSCTX={v:${A},t:0,d};BPASS_MV=0;`;
/* a change step A (the chord differs from the step before) outside the flourish window, and a bass pitch that is
   oldOnly: legal before the change, illegal after · attackBad: illegal on both · newOnly: illegal before, legal after */
const FIND = kind =>
  `(()=>{for(let a=20;a<120;a++){if(Math.floor(a/16)%8===7||Math.floor((a-1)/16)%8===7)continue;const o=chordAt(a-1),n=chordAt(a);
    if(!o||!n||o.ci==null||n.ci==null||o.ci===n.ci||chordAt(a+1).ci!==n.ci||chordAt(a+6).ci!==n.ci||chordAt(a-4).ci!==o.ci)continue;
    for(let m=31;m<=52;m++){const x=hpassIn(o,m)!=='illegal',y=hpassIn(n,m)!=='illegal',k=${JSON.stringify(kind)};
      if(k==='oldOnly'?x&&!y:k==='attackBad'?!y&&!x:k==='newOnly'?!x&&y:0)return JSON.stringify({a,m})}}return 'null'})()`;
const CALL = (A, m, steps, o, pre = '') =>
  `(()=>{${ARM(A)}${pre}const r=bassPassSegs(0,${m},${steps}*d,${JSON.stringify(o)});const mv=BPASS_MV;KPASSCTX=null;
    return JSON.stringify({r:r&&r.map(x=>({off:x.off,m:x.m,len:Math.round(x.len/d*100)/100})),mv})})()`;

export function register(t) {
  const prep = async (kind, seeds = [31, 32, 33, 34, 35, 36, 37, 38]) => {
    for (const seed of seeds) {
      const app = await loadWholeApp();
      if (!evalIn(app, SETUP(seed))) continue;
      const f = JSON.parse(evalIn(app, FIND(kind)));
      if (f) return { app, ...f };
    }
    assert.fail('no groove offers a change with a ' + kind + ' pitch');
  };
  const call = (app, ...a) => JSON.parse(evalIn(app, CALL(...a)));

  t.test('bass_pass_moves_a_long_illegal_attack_to_a_chord_tone', async () => {
    const { app, a, m } = await prep('attackBad');
    const { r, mv } = call(app, a, m, 1.72, { tone: '3', len: 2 });
    assert.ok(r && r.length === 1 && r[0].m !== m, 'a long note illegal at its attack is moved');
    assert.ok(Math.abs(r[0].m - m) <= 6);
    assert.notEqual(evalIn(app, `hpassIn(chordAt(${a}),${r[0].m})`), 'illegal', 'it lands on a legal tone of the sounding chord');
    assert.equal(mv, r[0].m - m, 'BPASS_MV reports the attack move to the doubles');
    const own = JSON.parse(evalIn(app, `(()=>{const e=chordAt(${a});return JSON.stringify(CH[e.ci].t.map(iv=>(e.root+iv)%12))})()`));
    const near = [m - 1, m + 1, m - 2, m + 2].some(q => own.includes(((q % 12) + 12) % 12));
    if (near) assert.ok(own.includes(((r[0].m % 12) + 12) % 12), 'with a chord tone proper within a tone, that is the landing');
  });

  t.test('bass_pass_a_short_figure_tone_is_free', async () => {
    const { app, a, m } = await prep('attackBad');
    const { r, mv } = call(app, a, m, 0.86, { tone: '2', len: 1 });
    assert.deepEqual(r.map(x => [x.off, x.m]), [[0, m]], 'a one-step figure tone stays as written');
    assert.equal(mv, 0);
  });

  t.test('bass_pass_a_pushed_note_is_an_anticipation', async () => {
    const { app, a, m } = await prep('newOnly');
    for (const back of [1, 2]) {
      const { r } = call(app, a - back, m, 2.58, { tone: '0', len: 3, nx: 1 });
      assert.deepEqual(r.map(x => [x.off, x.m]), [[0, m]], `a long note ${back} step(s) before the chord it belongs to stays`);
    }
    const far = call(app, a - 4, m, 2.58, { tone: '0', len: 3 });
    assert.notEqual(far.r[0].m, m, 'four steps before the change it is not an anticipation');
  });

  t.test('bass_pass_a_note_held_over_a_change_is_re_voiced_at_the_change', async () => {
    const { app, a, m } = await prep('oldOnly');
    const { r, mv } = call(app, a - 3, m, 6.88, { tone: '0', len: 8 });
    assert.equal(r.length, 2, 'the note splits at the change');
    assert.deepEqual([r[0].off, r[0].m, r[0].len], [0, m, 3], 'the attack sounds as written, up to the change');
    assert.equal(r[1].off, 3);
    assert.notEqual(evalIn(app, `hpassIn(chordAt(${a}),${r[1].m})`), 'illegal', 'the continuation is legal on the new chord');
    assert.equal(mv, 0, 'a held move is not an attack move');
    const tail = call(app, a - 3, m, 3.5, { tone: '0', len: 4 });
    assert.deepEqual(tail.r.map(x => [x.off, x.m, x.len]), [[0, m, 3]], 'under three quarters of a step left: the note ends at the change');
  });

  t.test('bass_pass_gates_are_absolute', async () => {
    const { app, a, m } = await prep('attackBad');
    const nul = (o, pre) => assert.equal(call(app, a, m, 1.72, { tone: '3', len: 2, ...o }, pre).r, null, JSON.stringify(o) + (pre || ''));
    assert.equal(evalIn(app, 'typeof BASSPASS_OLD'), 'undefined', 'BASSPASS_OLD is deleted (CLEANUP STAGE 2): the pass is the only bass path');
    for (const o of [{ raw: 1 }, { ghost: 1 }, { ap: '0' }, { ln: 1 }, { lnTo: 0 }, { fix: 1 }, { anch: 1 }, { lock: 1 }, { auto: 1 }]) nul(o);
    nul({}, 'S.players.bass.lock=true;');
    evalIn(app, 'S.players.bass.lock=false');
    nul({}, "S.follow.bass='off';");
    evalIn(app, 'delete S.follow.bass');
    nul({}, 'S.players.bass.spec.ownN=1;');
    evalIn(app, 'S.players.bass.spec.ownN=0');
    assert.equal(evalIn(app, `(()=>{KPASSCTX=null;return JSON.stringify(bassPassSegs(0,${m},0.3,{tone:'3',len:2}))})()`), 'null', 'outside a scheduled step');
    assert.notEqual(call(app, a, m, 1.72, { tone: '3', len: 2 }).r, null, 'and with every gate open the pass judges');
  });

  /* the saved grooves the TODAY items replayed: with the pass the only path (CLEANUP STAGE 2) the plan is
     captured once, and the pass's verdicts are pinned directly — they are the new sides the A/B tests diffed */
  const saved = async (file, seed) => {
    const g = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/note-faults/fixtures', file), 'utf8')).find(x => x.seed === seed);
    const app = await loadWholeApp();
    /* the bass-pass items replayed their grooves with the phrase ends as they were when the items were built
       (tnSetup pins PHRASE_OWN_OLD for every older item), and so do these counts */
    evalIn(app, `PHRASE_OWN_OLD=true`);
    const N = JSON.parse(evalIn(app, PLAN_JS(JSON.stringify(g.snap)))).notes;
    return N.filter(x => x[0] === 'bass').map(x => [x[5], x[3]]);
  };
  t.test('bass_pass_saved_groove_7393_the_root_stays_the_root', async () => {
    const bass = await saved('grooves.json', 7393);
    assert.equal(bass.length, 88, 'the bass line keeps all its notes');
    for (const st of [32, 33, 36, 39, 42, 47, 48, 49, 52])
      assert.deepEqual(bass.filter(x => x[0] === st), [[st, 36]], `step ${st}: the root C — the old path left a B there`);
    for (const st of [38, 40, 54, 60])
      assert.deepEqual(bass.filter(x => x[0] === st), [[st, 35]], `step ${st}: a short B the pass's law leaves free stays B`);
  });
  t.test('bass_pass_saved_groove_italo_23_keeps_the_chords_third', async () => {
    const bass = await saved('test-grooves.json', 390032);
    assert.deepEqual(bass.filter(x => x[0] === 24 || x[0] === 88), [[24, 39], [88, 39]], 'bars 2 and 6: the chord own third (E flat) — the old path pulled them to D');
  });
  t.test('bass_pass_today_grooves_are_the_fixtures', async () => {
    const app = await loadWholeApp();
    const fx = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/note-faults/fixtures', f), 'utf8'));
    const same = (id, snap) => assert.deepEqual(JSON.parse(evalIn(app, `JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])`)), snap, id);
    same('s7393', fx('grooves.json').find(x => x.seed === 7393).snap);
    same('r23', fx('test-grooves.json').find(x => x.seed === 390032).snap);
    assert.deepEqual(JSON.parse(evalIn(app, `JSON.stringify(TODAY.filter(x=>x.kind==='basspass').map(x=>x.id))`)), [], 'CLEANUP STAGE 2: the bass-pass TODAY items are deleted with BASSPASS_OLD — the pass is the only path');
    /* the MOOG specimen is frozen from a lab deal (no fixture file): planned from the app's own copy */
    const snap = evalIn(app, `JSON.stringify(TODAY_GROOVES.m238570)`);
    const a2 = await loadWholeApp();
    evalIn(a2, `PHRASE_OWN_OLD=true`);
    const N = JSON.parse(evalIn(a2, PLAN_JS(snap))).notes;
    const bass = N.filter(x => x[0] === 'bass').map(x => [x[5], x[3]]);
    assert.equal(bass.length, 64, 'the moog bass line keeps all its notes');
    for (const [st, pt] of [[38, 49], [46, 49], [54, 49], [56, 42], [102, 49], [110, 49], [118, 49], [120, 42]])
      assert.deepEqual(bass.filter(x => x[0] === st), [[st, pt]], `step ${st}: the sequence takes the chord's own tone (C sharp / F sharp)`);
  });
}
