/* STRINGS MIGRATION, part 1 (50i-strpass.js strPassLine): the high-line pass judges the pitch that SOUNDS at every
   step it rings. Covering tests: sounded pitch, held across a change (re-voiced with a slide), colour kept, the
   strings x hook seam, mayAlter (a locked part), the flag identities, the flourish turn window. Plain Node, no
   audio: a dealt groove, its chord track, KPASSCTX armed by hand the way schedStep arms it for one step. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const SETUP = seed =>
  `(()=>{BED_OFF=BASSHOLD_OFF=PUSH_OFF=GRAM_DEAL_OFF=true;/* the deal this test was built on, before THE GLUE and the grammar cards */let rs=${seed};Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
  S.strFollowOff=false;S.follow=S.follow||{};delete S.follow.hstr;S.turnaround=false;SPASSLINE={t:-9,m:null,ok:false,s:-99};
  SOUNDING.length=0;buildChordTrack();return 1})()`;
const ARM = A => `const d=sd();KPASSCTX={v:${A},t:0,d};`;
/* a change step A (chord differs from the step before, neither passing) outside the flourish window */
const FIND = kind =>
  `(()=>{for(let a=20;a<120;a++){if(a%16>=8&&Math.floor(a/16)%8===7)continue;const o=spassEntry(a-1),n=spassEntry(a);
    if(!o||!n||o.ci==null||n.ci==null||o.ci===n.ci)continue;
    for(let m=58;m<=86;m++){const x=hpassIn(o,m)!=='illegal',y=hpassIn(n,m)!=='illegal';
      if(${JSON.stringify(kind)}==='oldOnly'?x&&!y:${JSON.stringify(kind)}==='attackBad'?!y&&!x:${JSON.stringify(kind)}==='both'?x&&y&&!strHoldBad(a-3,m,o.ci,8)&&!strHoldBad(a,m,n.ci,5):${JSON.stringify(kind)}==='rubAfter'?x&&y&&!strHoldBad(a-3,m,o.ci,8)&&strHoldBad(a,m,n.ci,5)&&strHoldLand(a,m,3*sd(),5)!=null:0)return JSON.stringify({a,m})}}return 'null'})()`;

export function register(t) {
  const prep = async (kind, seeds = [31, 32, 33, 34, 35, 36]) => {
    for (const seed of seeds) {
      const app = await loadWholeApp();
      evalIn(app, SETUP(seed));
      const f = JSON.parse(evalIn(app, FIND(kind)));
      if (f) return { app, ...f };
    }
    assert.fail('no groove offers a change with a ' + kind + ' pitch');
  };

  t.test('strings_line_pass_moves_an_illegal_attack_to_a_legal_tone', async () => {
    const { app, a, m } = await prep('attackBad');
    const r = JSON.parse(evalIn(app, `(()=>{${ARM(a)}const r=strPassLine(0,${m},2*d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`));
    assert.ok(r && r.length >= 1, 'a long note illegal at its attack is acted on');
    const v = evalIn(app, `hpassIn(spassEntry(${a}),${r[0].m})`);
    assert.notEqual(v, 'illegal', 'the note moved to a spelled/colour tone of the sounding chord');
    assert.ok(Math.abs(r[0].m - m) <= 7);
  });

  t.test('strings_line_pass_a_short_passing_note_stays', async () => {
    const { app, a, m } = await prep('attackBad');
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${ARM(a)}const n=spassEntry(${a});let prev=null;for(let q=${m}-2;q<=${m}+2;q++)if(q!==${m}&&hpassIn(n,q)!=='illegal'){prev=q;break}
        if(prev==null){KPASSCTX=null;return 'null'}
        SPASSLINE={t:-0.1,m:prev,ok:true,s:${a}-1};const r=strPassLine(0,${m},d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`
      )
    );
    if (r === null) return; /* no legal neighbour within a tone of the pitch in this groove */
    assert.deepEqual(r.map(x => [x.off, x.m]), [[0, m]], 'a short note stepping off the line by a tone or less is passing and stays');
  });

  t.test('strings_line_pass_a_held_note_is_re_voiced_at_the_change_it_turns_illegal', async () => {
    const { app, a, m } = await prep('oldOnly');
    const r = JSON.parse(evalIn(app, `(()=>{${ARM(a - 3)}const r=strPassLine(0,${m},8*d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`));
    assert.ok(r && r.length >= 2, 'the note rings as dealt, then continues on a legal tone: ' + JSON.stringify(r));
    assert.equal(r[0].m, m);
    assert.equal(r[1].off, 3, 'the continuation starts exactly on the change');
    assert.notEqual(evalIn(app, `hpassIn(spassEntry(${a}),${r[1].m})`), 'illegal');
  });

  t.test('strings_line_pass_keeps_a_note_that_stays_legal_colour_kept', async () => {
    const { app, a, m } = await prep('both');
    const r = JSON.parse(evalIn(app, `(()=>{${ARM(a - 3)}const r=strPassLine(0,${m},8*d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`));
    assert.deepEqual(r.map(x => [x.off, x.m]), [[0, m]], 'a note legal at every step it rings is emitted as dealt');
  });

  t.test('strings_line_pass_asks_again_at_the_change_when_a_held_note_rubs_the_new_chord', async () => {
    const { app, a, m } = await prep('rubAfter', [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42]);
    const run = old =>
      JSON.parse(evalIn(app, `(()=>{STRHOLD_OLD=${old};SPASSLINE={t:-9,m:null,ok:false,s:-99};${ARM(a - 3)}const r=strPassLine(0,${m},8*d,undefined,false);KPASSCTX=null;STRHOLD_OLD=false;return JSON.stringify(r)})()`));
    assert.deepEqual(run(true).map(x => x.m), [m], 'before: it rang on, a half step from a chord note');
    const r = run(false);
    assert.deepEqual([r.length, r[0].m, r[1].off], [2, m, 3], 'starts as written, moves at the change: ' + JSON.stringify(r));
    assert.equal(evalIn(app, `strHoldBad(${a},${r[1].m},spassEntry(${a}).ci,5)`), false, 'and lands on a clean note');
  });

  t.test('strings_line_pass_the_hook_seam_moves_a_held_note_a_semitone_from_a_scheduled_hook_tone', async () => {
    const { app, a, m } = await prep('both');
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${ARM(a - 3)}SOUNDING.push(['lead',0,8*d,${m}+1]);const r=strPassLine(0,${m},8*d,undefined,false);SOUNDING.length=0;KPASSCTX=null;return JSON.stringify(r)})()`
      )
    );
    assert.ok(r && r[0].m !== m, 'a held strings tone a semitone from a sounding hook tone moves: ' + JSON.stringify(r));
  });

  t.test('strings_line_pass_never_touches_a_locked_part', async () => {
    const { app, a, m } = await prep('oldOnly');
    const r = evalIn(app, `(()=>{${ARM(a - 3)}S.players.hstr.lock=true;const r=strPassLine(0,${m},8*d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`);
    assert.equal(JSON.parse(r), null, 'mayAlterPat: the player\'s own part keeps the old path');
  });

  t.test('strings_line_pass_keeps_its_gates', async () => {
    const { app, a, m } = await prep('oldOnly');
    const run = (extra, raw = 'undefined', fol = 'false') =>
      JSON.parse(evalIn(app, `(()=>{${ARM(a - 3)}${extra}const r=strPassLine(0,${m},8*d,${raw},${fol});KPASSCTX=null;return JSON.stringify(r)})()`));
    assert.ok(run(''), 'sanity: the pass acts');
    assert.equal(evalIn(app, 'typeof STRPASS_OLD'), 'undefined', 'STRPASS_OLD is deleted (CLEANUP STAGE 2): the pass is the only strings path');
    assert.equal(run('', 'true'), null, 'a raw figure keeps its old path');
    assert.equal(run('', 'undefined', 'true'), null, 'FOLLOW OFF/HOME keeps the old path');
    assert.ok(run('CREEPLIFT_LAND=false;', "'lift'") === null, 'the CREEP lift is kept as dealt (parked)');
  });

  t.test('strings_line_pass_flourish_turn_window_gives_the_note_the_benefit_of_the_doubt', async () => {
    /* the second half of an 8th bar with the flourish turn chosen: the track sounds the V there and the strings keep the
       bar's own chord (TURN SEAM FIX 2) — illegal on the track but legal on the bar chord is 'window' (not acted on);
       illegal on both is 'illegal' */
    for (const seed of [31, 32, 33, 34, 35, 36, 37, 38]) {
      const app = await loadWholeApp();
      evalIn(app, SETUP(seed));
      const r = JSON.parse(
        evalIn(
          app,
          `(()=>{S.flTurn=7;S.turnaround=false;buildChordTrack();const A=7*16+10,out={window:null,illegal:null};
            for(let m=58;m<=86;m++){const v=spassVerdict(A,m);if(v==='window'&&out.window==null)out.window=m;if(v==='illegal'&&out.illegal==null)out.illegal=m}
            return JSON.stringify(out)})()`
        )
      );
      if (r.window != null && r.illegal != null) {
        const legalOnSlot = evalIn(app, `hpassIn(chtrackEntry(slotAt(7)),${r.window})`);
        assert.notEqual(legalOnSlot, 'illegal', 'a window pitch is legal on the bar chord');
        const act = JSON.parse(
          evalIn(app, `(()=>{${ARM(7 * 16 + 9)}const r=strPassLine(0,${r.window},4*d,undefined,false);KPASSCTX=null;return JSON.stringify(r)})()`)
        );
        assert.deepEqual(act.map(x => x.m), [r.window], 'the window pitch is left ringing');
        return;
      }
    }
    assert.fail('no groove has both a window and an illegal pitch at the turn');
  });

  t.test('strings_line_pass_turn_both_moves_a_held_window_tone_to_one_that_fits_both', async () => {
    /* STRWIN_BOTH (the third option): the same held window pitch is no longer left ringing against the V — it moves to a
       tone legal on the track AND the bar chord, or ends; a short note keeps the benefit of the doubt; flag off = as before */
    for (const seed of [31, 32, 33, 34, 35, 36, 37, 38]) {
      const app = await loadWholeApp();
      evalIn(app, SETUP(seed));
      const w = evalIn(
        app,
        `(()=>{S.flTurn=7;S.turnaround=false;buildChordTrack();const A=7*16+10;for(let m=58;m<=86;m++)if(spassVerdict(A,m)==='window')return m;return -1})()`
      );
      if (w < 0) continue;
      const run = (flag, steps) =>
        JSON.parse(
          evalIn(app, `(()=>{STRWIN_BOTH=${flag};${ARM(7 * 16 + 9)}const r=strPassLine(0,${w},${steps}*d,undefined,false);KPASSCTX=null;STRWIN_BOTH=false;return JSON.stringify(r)})()`)
        );
      assert.deepEqual(run(false, 4).map(x => x.m), [w], 'flag off: left ringing (TURN SEAM FIX 2)');
      const on = run(true, 4);
      assert.ok(on.length >= 1 && on.every(x => x.m !== w || x.off === 0), 'flag on: the window tone does not ring on past the turn step');
      for (const x of on.filter(x => x.m !== w)) {
        const A = 7 * 16 + 9 + x.off;
        assert.notEqual(evalIn(app, `hpassIn(spassEntry(${A}),${x.m})`), 'illegal', 'the landing fits the track');
        assert.notEqual(evalIn(app, `hpassIn(chtrackEntry(slotAt(7)),${x.m})`), 'illegal', 'and the bar chord');
      }
      assert.deepEqual(run(true, 1).map(x => x.m), [w], 'a short note keeps the window benefit of the doubt');
      return;
    }
    assert.fail('no groove has a window pitch at the turn');
  });
}
