/* THE HOOK MOVES BY STEP (align-to-corpus stage F, HOOKSTEP in 00-core.js). Three levers: the arp grown from the bassline
   climbs neighbouring chord notes inside about an octave, the grown line leaps only on its leap dice, and the dealer weighs
   a hook card's own leaps and span. Covering tests: the grown arp stays narrow and out of the bass's register on three
   saved grooves, the contour measure reads a line right, and the dealer term takes exactly the contour's points off.
   Saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const grow = async (id, flav) => {
  const app = await loadWholeApp();
  return JSON.parse(
    evalIn(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
        grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])),name:''});S.walk.step=WALK.length-1;
        grownSide(${flav});
        const N=dealNotes('lead',S.players.lead.pat,null);
        return JSON.stringify({k:hookContour(N),line:N.map(ns=>ns&&ns.length?Math.max(...ns):null).filter(x=>x!=null)})})()`
    )
  );
};

export function register(t) {
  t.test('hookstep_contour_reads_a_line', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(evalIn(app, `JSON.stringify([hookContour([[60],[],[62],[67],[64,72],[72]]),hookContour([[60],[62]])])`));
    /* top line 60 62 67 72 72: moves 2, 5, 5, 0 -> two leaps of four, span 12; under three notes there is no contour */
    assert.deepEqual(r[0], { leap: 0.5, range: 12 });
    assert.equal(r[1], null);
  });

  t.test('hookstep_grown_arp_stays_near_and_narrow', async () => {
    for (const id of ['g1141336', 'm238570', 'w10']) {
      const neu = await grow(id, 1);
      assert.ok(neu.line.length >= 8, `${id}: the arp sounds`);
      assert.ok(neu.k.range <= 17, `${id}: a narrow span (${neu.k.range})`);
      assert.ok(Math.min(...neu.line) >= 65, `${id}: nothing in the bass's register`);
    }
  });

  t.test('hookstep_dealer_term', async () => {
    /* one leaping hook card scored on a saved groove: the stage takes exactly the contour's points off */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['r20'])),name:''});S.walk.step=WALK.length-1;
          const P=S.players.lead,c={p:'lead',rs:P.rs,snd:P.snd,f:P.spec},N=dealNotes('lead',P.pat,c),K=hookContour(N);
          const w0=[HOOKSTEP.leapW,HOOKSTEP.rngW];HOOKSTEP.leapW=HOOKSTEP.rngW=0;const a=fitScoreIn(c,P.pat);[HOOKSTEP.leapW,HOOKSTEP.rngW]=w0;const b=fitScoreIn(c,P.pat);
          const pay=HOOKSTEP.leapW*Math.max(0,K.leap-HOOKSTEP.leapFree)+HOOKSTEP.rngW*Math.max(0,(K.range-HOOKSTEP.rngFree)/12);
          return JSON.stringify({a,b,pay,K})})()`
      )
    );
    assert.ok(Math.abs(r.a - r.b - r.pay) < 1e-9, `the score drops by exactly the contour term: ${JSON.stringify(r)}`);
  });
}
