/* RECORD FIT, stage 2 (2026-12-18; lane docs/handoffs/record-fit.md): three A/B moves, each behind its own flag.
   KEYS UP (00b-spread.js, shipped 2026-12-19, no flag): the keys' chords close up above C4 where the part spread steers them, HOUSE not.
   STRING VOICINGS (50i2-strvox.js, STRVOX_OFF): a strings line note of an 8th or longer brings chord tones under it.
   HOOK OCTAVES (42-voices.js hookOctAuto, HOOKOCT_OFF): audio only, the note log keeps one note.
   Covering tests: each flag plays a saved groove exactly as before, on = the move the table says and nothing else moves,
   tnResetAB puts all three on, the TODAY items replay fresh grooves. Saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
import { PLAN_JS } from '../../fastlane/plan.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const plan = async (id, pre) => {
  const base = await loadWholeApp();
  const snap = evalIn(base, `JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])`);
  const app = await loadWholeApp();
  const out = JSON.parse(evalIn(app, PLAN_JS(snap).replace('NOTE_ONLY=true;', 'NOTE_ONLY=true;' + pre + ';')));
  return out.notes || out;
};
const of = (N, p) => N.filter(n => n[0] === p).map(n => n[3]).sort((a, b) => a - b);
const med = a => a[a.length >> 1];
const part = (N, p) => JSON.stringify(N.filter(n => n[0] === p));

export function register(t) {
  t.test('record_fit_keys_up_closes_the_keys_above_c4', async () => {
    /* KEYS UP shipped at the main publish (2026-12-19, Wim's strong blind win): KEYSUP_OFF and the old keys are gone */
    const neu = await plan('f10', 'KBEDSND=false'), /* the bed under the stabs (on since 2026-12-20) is a low pad by design, not the chords */
      kn = of(neu, 'keys');
    assert.ok(kn.length, 'the groove has keys');
    assert.ok(kn[0] >= 60, `nothing of the chords under C4: ${kn[0]}`);
    const fo = await plan('f15', 'SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false'),
      fn = await plan('f15', '');
    assert.equal(part(fn, 'keys'), part(fo, 'keys'), 'a HOUSE (french) groove keeps its keys (not steered)');
  });

  t.test('record_fit_string_voicings_add_chord_tones_under_the_line', async () => {
    const old = await plan('f22', 'STRVOX_OFF=true'),
      neu = await plan('f22', ''),
      so = old.filter(n => n[0] === 'hstr'),
      sn = neu.filter(n => n[0] === 'hstr');
    assert.ok(sn.length > so.length, `the line brings voices: ${so.length} -> ${sn.length} strings notes`);
    const key = n => n[1] + '|' + n[3];
    const was = new Set(so.map(key));
    const added = sn.filter(n => !was.has(key(n)));
    assert.ok(added.every(n => n[3] >= 57), 'no voice under A3');
    assert.ok(added.every(n => sn.some(m => Math.abs(m[1] - n[1]) < 0.01 && m[3] > n[3])), 'every added voice sits under a line note that starts with it');
    for (const p of ['bass', 'lead']) assert.equal(part(neu, p), part(old, p), `the ${p} plays as before`);
  });

  t.test('record_fit_hook_octaves_change_no_notes_and_the_flags_reset', async () => {
    const old = await plan('f14', 'HOOKOCT_OFF=true'),
      neu = await plan('f14', '');
    assert.equal(JSON.stringify(neu), JSON.stringify(old), 'HOOK OCTAVES is audio only: the note log is the same');
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{STRVOX_OFF=HOOKOCT_OFF=true;tnResetAB();const reset=[STRVOX_OFF,HOOKOCT_OFF];
        HOOKOCT_OFF=false;const hm0=hookMid;hookMid=()=>64;const lo=[hookOctAuto('kalimba',70),hookOctAuto('kalimba',85),hookOctAuto('housepiano',70)];hookMid=()=>76;const hi=[hookOctAuto('kalimba',76),hookOctAuto('kalimba',66)];HOOKOCT_OFF=true;const off=hookOctAuto('kalimba',70);hookMid=hm0;
        const items=TODAY.filter(x=>['keysup','strvox','hookoct'].includes(x.kind)).map(x=>[x.id,!!TODAY_GROOVES[x.grv],TODAY_FRESH_USED.includes(x.grv),TODAY_NOW.includes(x.id)||x.off==='parked'||x.off==='retired']);
        return JSON.stringify({reset,lo,hi,off,items})})()`
      )
    );
    assert.deepEqual(r.reset, [false, false], 'tnResetAB: string voicings and hook octaves on (KEYS UP shipped, no flag)');
    assert.deepEqual(r.lo, [12, 0, 0], 'a hook under C5 doubles up; no double above G6, none on the house piano');
    assert.deepEqual(r.hi, [-12, 0], 'a hook at C5 or higher doubles down; no double under A3');
    assert.equal(r.off, 0, 'HOOKOCT_OFF: no double');
    assert.equal(r.items.length, 6, 'six TODAY items');
    assert.ok(r.items.every(x => x[1] && x[2] && x[3]), 'each replays a fresh groove, listed as used, in the queue: ' + JSON.stringify(r.items));
  });

  /* RECORD FIT stage 3 (2026-12-19, 47-groove.js RFIT3): the dealer rules. Off = the dealer scores exactly as before
     (a seeded deal gives the same cards); on = the interlock / syncopation terms reach keys, guitar and strings only, not
     in FRENCH, and strict harmony is off by default; the rfdeal items deal a different guitar with keys and hook the same,
     and the merged side B differs from side A in the guitar alone; tnResetAB puts sync and lock on, harm off. */
  t.test('record_fit_stage3_dealer_rules', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          const title=k=>(S.walk.cur[k]||{}).title||null;
          /* the sheet's own path: tnSetup deals each side (sides [true, false]: side 0 = the rules on, side 1 = off) */
          const side=(it,sd)=>{TN={side:sd,cur:null};tnSetup(it);const sn=snapshot();return {snap:sn,t:['keys','chank','lead'].map(title),f:[RFIT_SYNC_OFF,RFIT_LOCK_OFF]}};
          const items=TODAY.filter(x=>x.kind==='rfdeal'),out=[];
          for(const it of items){const on=side(it,0),off=side(it,1);
            /* the sheet plays side B as the cached side A with B's guitar (TN_CACHE: the same groove every open); side A as
               it plays = the cached groove applied (grooveApply writes the bars 5-8 variations once, then they hold) */
            grooveApply({s:JSON.parse(JSON.stringify(tnSnapGet(it,it.id+'|0'))),name:''});const A=snapshot();
            const diff=Object.keys(A.players).filter(p=>JSON.stringify(A.players[p])!==JSON.stringify(off.snap.players[p]));
            out.push({id:it.id,a:off.t,b:on.t,diff,off:it.off||null,flags:[on.f,off.f]})}
          const g0=JSON.stringify(side(items[0],0).snap.players.chank.pat),again=g0===JSON.stringify(side(items[0],0).snap.players.chank.pat);
          /* the terms: zero with every flag off, nothing for the hook, nothing in FRENCH */
          RFIT_SYNC_OFF=RFIT_LOCK_OFF=RFIT_HARM_OFF=true;const z=rfit3Terms('chank',[[60]],Array(64).fill(null).map((_,i)=>i%2?{k:'R'}:null),['bass','keys']);
          RFIT_SYNC_OFF=RFIT_LOCK_OFF=RFIT_PENTA_OFF=true;RFIT_HARM_OFF=false;tnResetAB();
          return JSON.stringify({out,again,z,reset:[RFIT_SYNC_OFF,RFIT_LOCK_OFF,RFIT_HARM_OFF,RFIT_PENTA_OFF],trans:TN_TRANS.rfdeal})})()`
      )
    );
    assert.equal(r.out.length, 3, 'three rfdeal items');
    for (const x of r.out) {
      assert.ok(!x.off || x.off === 'parked', x.id + ': on the sheet (or rated and parked)');
      /* rated and parked: since the decided flags went (stage C, guitar variety) a seeded item may deal the same guitar on both sides */
      if (!x.off) assert.notEqual(x.a[1], x.b[1], `${x.id}: the rules deal another guitar (${x.a[1]} -> ${x.b[1]})`);
      if (!x.off) assert.deepEqual([x.a[0], x.a[2]], [x.b[0], x.b[2]], `${x.id}: keys and hook the same on both sides`);
      assert.deepEqual(x.diff, x.a[1] === x.b[1] ? [] : ['chank'], `${x.id}: side B differs from side A in the guitar alone`);
    }
    assert.ok(r.again, 'opening a side again plays the same guitar');
    assert.equal(r.z, 0, 'every flag off: the terms add nothing');
    assert.deepEqual(r.reset, [false, false, true, false], 'tnResetAB: sync, lock and the hook\'s looser rule on, strict harmony off');
    assert.deepEqual(r.trans, ['chank']);
  });
}
