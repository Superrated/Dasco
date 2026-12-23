/* STRINGS MIGRATION, part 2 (50i-strpass.js, THE CHORD VOICES): the held strings chords are judged per tone at every
   step they ring. Covering tests: sounded-pitch / held-across-change, colour kept, anticipation, the gliding stagger,
   the note log, the flag identities. Plain Node, no audio: a dealt groove, its chord track, and KPASSCTX armed by hand
   the way schedStep arms it for one step. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

/* deal a groove, find a chord change, and return the pieces every test needs (as JSON) */
const SETUP = `(()=>{BED_OFF=true;/* the deal this test was built on, before THE GLUE's bed */GRAM_DEAL_OFF=true;/* and before the grammar cards */let rs=777;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
  S.strFollowOff=false;S.follow=S.follow||{};delete S.follow.hstr;
  buildChordTrack();
  let A=-1;for(let a=20;a<120;a++){const o=spassEntry(a-1),n=spassEntry(a);if(o&&n&&o.ci!=null&&n.ci!=null&&o.ci!==n.ci&&a%16!==0===false){A=a;break}}
  if(A<0)for(let a=20;a<120;a++){const o=spassEntry(a-1),n=spassEntry(a);if(o&&n&&o.ci!=null&&n.ci!=null&&o.ci!==n.ci){A=a;break}}
  return A})()`;

export function register(t) {
  /* kind: which pitches the change must offer — 'oldOnly' (legal before, illegal after), 'newOnly', or 'both' */
  const prep = async (kind = 'oldOnly') => {
    const app = await loadWholeApp();
    evalIn(app, SETUP);
    const A = evalIn(
      app,
      `(()=>{for(let a=20;a<120;a++){const o=spassEntry(a-1),n=spassEntry(a);if(!o||!n||o.ci==null||n.ci==null||o.ci===n.ci)continue;
        for(let m=58;m<=86;m++){const x=hpassIn(o,m)!=='illegal',y=hpassIn(n,m)!=='illegal';
          if(${JSON.stringify(kind)}==='oldOnly'?x&&!y:${JSON.stringify(kind)}==='newOnly'?!x&&y:x&&y)return a}}return -1})()`
    );
    assert.ok(A > 0, 'the dealt groove has no chord change that offers a ' + kind + ' pitch');
    return { app, A };
  };
  /* run a plan for tones at the change: attack 4 steps before it, held 8 steps */
  const PLAN = (A, tones, opts, extra = '') =>
    `(()=>{const d=sd();KPASSCTX={v:${A - 4},t:0,d};${extra}
      const oldCi=spassEntry(${A - 1}).ci,newCi=spassEntry(${A}).ci;
      const r=strChordPlan(0,${JSON.stringify(tones)},8*d,Object.assign({sci:oldCi},${JSON.stringify(opts || {})}),false);
      KPASSCTX=null;return JSON.stringify(r?{L:r.L,tones:r.tones,finals:r.finals,oldCi,newCi}:null)})()`;
  /* pitches in a range that are legal under the old chord and illegal under the new one (and the reverse) */
  const PITCHES = A =>
    `(()=>{const o=spassEntry(${A - 1}),n=spassEntry(${A});const out={oldOnly:[],both:[],newOnly:[]};
      for(let m=58;m<=86;m++){const a=hpassIn(o,m)!=='illegal',b=hpassIn(n,m)!=='illegal';
        if(a&&!b)out.oldOnly.push(m);else if(a&&b)out.both.push(m);else if(!a&&b)out.newOnly.push(m)}
      return JSON.stringify(out)})()`;

  t.test('strings_chord_pass_moves_a_held_tone_that_turns_illegal_at_the_change', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    assert.ok(P.oldOnly.length > 0, 'no pitch is legal before and illegal after this change');
    const m = P.oldOnly[0];
    const r = JSON.parse(evalIn(app, PLAN(A, [m])));
    assert.ok(r, 'a held tone that turns illegal at the change must be planned');
    const segs = r.tones[0].segs;
    assert.equal(segs.length, 2, 'attack segment + the re-voiced continuation');
    assert.equal(segs[0].m, m);
    assert.equal(segs[0].k1, 4, 'the tone rings as dealt until the change step');
    assert.equal(segs[1].k0, 4, 'the move is exactly on the change');
    assert.notEqual(segs[1].m, m);
    const legalAfter = JSON.parse(evalIn(app, `JSON.stringify(hpassIn(spassEntry(${A}),${segs[1].m}))`));
    assert.notEqual(legalAfter, 'illegal', 'the landing is a spelled/colour tone of the sounding chord');
    assert.equal(r.finals[0], segs[1].m);
  });

  t.test('strings_chord_pass_keeps_a_tone_that_stays_legal_colour_kept', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    assert.ok(P.both.length > 0, 'no pitch is legal under both chords');
    const clean = P.both.filter(m => !evalIn(app, `strHoldBad(${A - 4},${m},spassEntry(${A - 1}).ci,8)||strHoldBad(${A},${m},spassEntry(${A}).ci,4)`));
    assert.ok(clean.length > 0, 'no tone is clean over both chords'); /* THE HELD RUB: legal alone is not enough for a held tone */
    const r = JSON.parse(evalIn(app, PLAN(A, [clean[0]])));
    assert.equal(r, null, 'a tone legal at every step it rings is emitted exactly as dealt (no plan)');
  });

  t.test('strings_chord_pass_leaves_an_anticipation_alone_until_its_chord_arrives', async () => {
    const { app, A } = await prep('newOnly');
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    assert.ok(P.newOnly.length > 0, 'no pitch is legal only under the new chord');
    /* a voicing built on the NEW chord, struck 4 steps early (a swell started early / a push): legal where it lands */
    const r = JSON.parse(evalIn(app, PLAN(A, [P.newOnly[0]], { sci: 'NEW' }).replace('{sci:oldCi},{"sci":"NEW"}', '{sci:newCi},{}')));
    assert.equal(r, null, 'an anticipation that is legal once its chord sounds is left as dealt');
  });

  /* the excuse lasts until the chord moves: an anticipation whose chord never comes (strSwellEarly reads the pattern's
     chord; the track can differ) and a tone illegal at its own attack are judged from the track's first change on */
  t.test('strings_chord_pass_judges_an_anticipation_whose_chord_never_comes_from_the_change', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    const m = P.oldOnly[0];
    /* sci: a chord the track does not sound anywhere in the note's life */
    const ghost = evalIn(app, `(()=>{const o=spassEntry(${A - 1}).ci,n=spassEntry(${A}).ci;for(let c=0;c<14;c++)if(CH[c]&&c!==o&&c!==n)return c;return -1})()`);
    assert.ok(ghost >= 0);
    const r = JSON.parse(evalIn(app, PLAN(A, [m]).replace('{sci:oldCi}', `{sci:${ghost}}`)));
    assert.ok(r, 'an anticipation whose chord never arrives must be judged at the change');
    const segs = r.tones[0].segs;
    assert.equal(segs[0].m, m, 'as dealt at the attack');
    assert.equal(segs[0].k1, 4, 'until the change');
    assert.notEqual(segs[1].m, m, 'moved at the change');
    assert.notEqual(JSON.parse(evalIn(app, `JSON.stringify(hpassIn(spassEntry(${A}),${segs[1].m}))`)), 'illegal');
  });

  t.test('strings_chord_pass_judges_a_tone_illegal_at_its_attack_from_the_change', async () => {
    const { app, A } = await prep();
    /* a pitch illegal under BOTH chords: the attack is the funnel's (left as dealt), the change is the pass's */
    const m = evalIn(app, `(()=>{const o=spassEntry(${A - 1}),n=spassEntry(${A});for(let m=60;m<=84;m++)if(hpassIn(o,m)==='illegal'&&hpassIn(n,m)==='illegal')return m;return -1})()`);
    assert.ok(m > 0, 'no pitch is illegal under both chords');
    const r = JSON.parse(evalIn(app, PLAN(A, [m])));
    assert.ok(r, 'a tone illegal at its attack is judged from the change on');
    const segs = r.tones[0].segs;
    assert.equal(segs[0].m, m);
    assert.equal(segs[0].k1, 4, 'the attack instant is left to the funnel');
    assert.equal(segs[1].k0, 4);
    assert.notEqual(JSON.parse(evalIn(app, `JSON.stringify(hpassIn(spassEntry(${A}),${segs[1].m}))`)), 'illegal');
  });

  t.test('strings_chord_pass_gliding_pad_staggers_the_voices_an_8th_apart_smallest_move_first', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    const two = P.oldOnly.slice(0, 2);
    assert.equal(two.length, 2, 'the change leaves fewer than two illegal pitches to move');
    const r = JSON.parse(evalIn(app, PLAN(A, two, { sstag: true })));
    assert.ok(r, 'both tones turn illegal: a plan');
    const at = r.tones.map(x => (x.segs[1] ? x.segs[1].k0 : null));
    assert.ok(at.every(k => k != null), 'both voices move');
    assert.deepEqual([...at].sort((a, b) => a - b), [4, 6], 'one voice on the change, the next an 8th (2 steps) later');
  });

  t.test('strings_chord_pass_writes_the_moves_to_the_note_log', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    const m = P.oldOnly[0];
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const d=sd();KPASSCTX={v:${A - 4},t:0,d};const log=[];const keep=MT;MT=(p,t,n,l)=>{log.push([p,Math.round(t/d*100)/100,[].concat(n),Math.round(l/d*100)/100])};
          NOTE_ONLY=true;let out=null;try{const o={forceStr:1,vel:0.07,sci:spassEntry(${A - 1}).ci};
          const pl=strChordPlan(0,[${m}],8*d,o,false);if(pl)strChordEmit(0,[${m}],8*d,o,pl);out=log}finally{MT=keep;KPASSCTX=null}
          return JSON.stringify(out)})()`
      )
    );
    assert.ok(r && r.length === 2, 'the note log holds the struck pitch AND its re-voiced continuation: ' + JSON.stringify(r));
    assert.equal(r[0][0], 'hstr');
    assert.deepEqual([r[0][1], r[0][3]], [0, 4], 'the struck tone is logged only until the change');
    assert.equal(r[1][1], 4, 'the continuation is logged from the change');
    assert.notEqual(r[1][2][0], r[0][2][0]);
  });

  t.test('strings_chord_pass_keeps_its_gates', async () => {
    const { app, A } = await prep();
    const P = JSON.parse(evalIn(app, PITCHES(A)));
    const m = P.oldOnly[0];
    assert.ok(JSON.parse(evalIn(app, PLAN(A, [m]))), 'sanity: the pass plans');
    assert.equal(evalIn(app, 'typeof STRPASS_OLD'), 'undefined', 'STRPASS_OLD is deleted (CLEANUP STAGE 2): the pass is the only strings path');
    assert.equal(JSON.parse(evalIn(app, PLAN(A, [m], {}, 'STRCH_OFF=true;'))), null, 'STRCH_OFF is part 1 only');
    assert.equal(JSON.parse(evalIn(app, PLAN(A, [m], {}, 'S.strFollowOff=true;'))), null, 'FOLLOW OFF keeps the old path');
    assert.equal(JSON.parse(evalIn(app, PLAN(A, [m], {}, "S.follow={hstr:'home'};"))), null, 'FOLLOW HOME keeps the old path');
  });

  t.test('strings_chord_pass_planned_chords_are_skipped_by_strfollow', async () => {
    const { app } = await prep();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{STRF.held=[{kind:'mi',id:'sX',notes:[61,66],end:99,planned:true},{kind:'mi',id:'sY',notes:[61,66],end:99}];
          STRF.last=0;STRF.ctx=ctx;STRF.lastT=0;S.playing=true;S.strFollowOff=false;
          strFollow({ci:5,nci:5,bs:0,bar:0},0.1,0.1);
          return JSON.stringify(STRF.held.map(h=>h.notes))})()`
      )
    );
    assert.deepEqual(r[0], [61, 66], 'a planned chord is never re-moved by strFollow');
    assert.notDeepEqual(r[1], [61, 66], 'an unplanned chord still follows the change (the old path)');
  });
}
