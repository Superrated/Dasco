/* THE SCORE ENGINE, PIECE 1 (52-arranger.js arrangeScore): a pure function on a finished score. Covering tests:
   the rank (the bass never moves, a part yields only to the parts before it), rule T (no tritone between parts),
   rule N (no minor ninth; a major 7th stays), rule P (passing notes are free), a voicing never loses its last
   tone, the rule switches, and the saved grooves the TODAY items replay (note-judging tests use saved grooves). */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const SETUP = `(()=>{let rs=31;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);S.turnaround=false;buildChordTrack();
  /* a step on a chord that is not a dominant 7th, with two legal pitches a tritone apart if the chord has them */
  for(let a=0;a<112;a+=4){const e=chordAt(a);if(!e||e.ci==null||arrDominant(a))continue;const L=[];for(let m=60;m<72;m++)if(hpassIn(e,m)!=='illegal')L.push(m);
    return JSON.stringify({a,legal:L,root:e.root})}return 'null'})()`;
const RUN = (notes, opt = {}) => `JSON.stringify((r=>({notes:r.notes.map(n=>[n.p,n.s,n.m]),log:r.log}))(arrangeScore(${JSON.stringify(notes)},${JSON.stringify(opt)})))`;

export function register(t) {
  const prep = async () => {
    const app = await loadWholeApp();
    const f = JSON.parse(evalIn(app, SETUP));
    assert.ok(f, 'a non-dominant chord step exists');
    return { app, ...f };
  };
  const run = (app, notes, opt) => JSON.parse(evalIn(app, RUN(notes, opt)));
  const pitch = (r, p) => r.notes.filter(n => n[0] === p).map(n => n[2]);

  t.test('arranger_the_bass_never_moves_and_a_part_yields_only_to_the_parts_before_it', async () => {
    const { app, a, root } = await prep();
    const lo = 60 + root, hi = lo + 6; /* the bass on the chord's root (the heaviest note), the strings a tritone off it */
    const r = run(app, [{ p: 'bass', s: a, l: 4, m: lo - 24 }, { p: 'hstr', s: a, l: 4, m: hi }, { p: 'chank', s: a, l: 4, m: hi + 12 }]);
    assert.deepEqual(pitch(r, 'bass'), [lo - 24], 'the bass is as written');
    assert.notEqual((pitch(r, 'hstr')[0] - (lo - 24)) % 12, 6, 'the strings give up the tritone against the bass');
    assert.ok(r.log.some(x => x.rule === 'T' && x.p === 'hstr'));
  });

  t.test('arranger_no_minor_ninth_between_parts_but_a_major_seventh_stays', async () => {
    const { app, a, root } = await prep();
    const m = 60 + root; /* the chord's root: nothing outweighs it */
    const above = run(app, [{ p: 'lead', s: a, l: 4, m }, { p: 'keys', s: a, l: 4, m: m + 13 }, { p: 'keys', s: a, l: 4, m: m + 19 }], { q: false, t: false });
    assert.ok(!pitch(above, 'keys').includes(m + 13), 'a keys tone a semitone (plus an octave) above the hook moves or is left out');
    const below = run(app, [{ p: 'lead', s: a, l: 4, m: m + 12 }, { p: 'keys', s: a, l: 4, m: m + 1 }], { q: false, t: false });
    assert.deepEqual(pitch(below, 'keys'), [m + 1], 'the same pitch classes the other way round are a major 7th: it stays');
  });

  t.test('arranger_passing_notes_are_free_and_a_voicing_keeps_its_last_tone', async () => {
    const { app, a, root } = await prep();
    const m = 60 + root; /* the chord's root: nothing outweighs it */
    const pass = run(app, [{ p: 'bass', s: a + 1, l: 4, m: m - 24 }, { p: 'hstr', s: a + 1, l: 1, m: m + 6 }]);
    assert.deepEqual(pitch(pass, 'hstr'), [m + 6], 'a one-step note off the 8th grid is never judged');
    const all = run(app, [{ p: 'bass', s: a, l: 4, m: m - 24 }, { p: 'chank', s: a, l: 4, m: m + 6 }]);
    assert.equal(pitch(all, 'chank').length, 1, 'a single-tone stroke is never left out');
  });

  t.test('arranger_a_note_never_yields_to_a_weaker_note', async () => {
    const { app, a, root } = await prep();
    const m = 60 + root;
    /* the bass plays a chromatic approach a semitone under the chord's fifth; the keys hold the fifth: v0 moved it */
    const r = run(app, [{ p: 'bass', s: a, l: 4, m: m + 6 - 24 }, { p: 'keys', s: a, l: 4, m: m + 7 }, { p: 'keys', s: a, l: 4, m: m }], { q: false });
    assert.deepEqual(pitch(r, 'keys').sort(), [m, m + 7], 'the fifth and the root stay: the weaker note is the bass approach');
    assert.equal(r.log.length, 0);
  });

  t.test('arranger_rule_switches_and_untouched_scores', async () => {
    const { app, a, root } = await prep();
    const m = 60 + root; /* the chord's root: nothing outweighs it */
    const notes = [{ p: 'bass', s: a, l: 4, m: m - 24 }, { p: 'hstr', s: a, l: 4, m: m + 6 }];
    assert.deepEqual(pitch(run(app, notes, { t: false, n: false, q: false }), 'hstr'), [m + 6], 'every rule off: the score is as written');
    const clean = [{ p: 'bass', s: a, l: 4, m: m - 24 }, { p: 'keys', s: a, l: 4, m: m + 7 }, { p: 'drums', s: a, l: 1, m: 36 }];
    const r = run(app, clean);
    assert.equal(r.log.length, 0, 'a score with no clash is not touched');
    assert.equal(r.notes.length, 3, 'unpitched parts pass through');
  });

  t.test('arranger_today_items_replay_saved_grooves_the_arranger_changes', async () => {
    const app = await loadWholeApp();
    const items = JSON.parse(evalIn(app, `JSON.stringify(TODAY.filter(x=>x.kind==='arr').map(x=>[x.id,x.grv,x.off||null,!!TODAY_GROOVES[x.grv]]))`));
    assert.deepEqual(items, [['arr-notcoherent-1', 'w1', 'parked', true], ['arr-notcoherent-18', 'w18', 'parked', true], ['arr-rubbing-10', 'w10', 'parked', true], ['arr-italo-23', 'r23', 'parked', true]] /* 2026-12-18: parked with the rest of the queue (TODAY_NOW), still defined */);
    for (const [id, grv] of items) {
      const a2 = await loadWholeApp();
      const st = JSON.parse(evalIn(a2, `(()=>{HARM_OLD=true;/* the item's chords as when it was built (tnSetup pins HARM_OLD for every older item) */let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
        for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
        grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[${JSON.stringify(grv)}])),name:''});stop();ARR_SEED=4242;
        const st=arrPlan();const bass=[...ARR_MAP.keys()].filter(k=>k.startsWith('bass')).length;arrDiceOff();return JSON.stringify({...st,map:ARR_MAP.size,bass})})()`));
      assert.ok(st.notes > 150, id + ': the silent plan holds the whole band (' + st.notes + ' notes)');
      assert.ok(st.moved + st.out >= (grv === 'w18' ? 1 : 3), id + ': the arranger changes notes here (' + (st.moved + st.out) + '; w18 is the control)');
      assert.equal(st.bass, 0, id + ': no bass note is ever changed');
    }
    assert.equal(evalIn(app, `(()=>{ARR_ON=true;ARR_WANT=true;ARR_SEED=1;tnResetAB();return JSON.stringify([ARR_ON,ARR_WANT,ARR_SEED,ARR_MAP,Math.random===ARR_RND0])})()`), '[false,false,null,null,true]', 'tnResetAB puts everything back');
  });
}
