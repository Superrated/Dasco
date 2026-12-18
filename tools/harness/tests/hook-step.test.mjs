/* THE HOOK MOVES BY STEP (align-to-corpus stage F, HOOKSTEP_OLD in 00-core.js). Three levers behind one switch: the arp
   grown from the bassline climbs neighbouring chord notes inside about an octave, the grown line leaps only on its leap
   dice, and the dealer weighs a hook card's own leaps and span. Covering tests: the old flag grows the arp as before
   (wide), the new arp leaps less and spans less on every TODAY groove of the three items, the items' sides differ, the
   contour measure reads a line right, and the dealer term is off under the flag. Saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const grow = async (id, flav, old) => {
  const app = await loadWholeApp();
  return JSON.parse(
    evalIn(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
        grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[${JSON.stringify(id)}])),name:''});S.walk.step=WALK.length-1;
        HOOKSTEP_OLD=${old};grownSide(false,${flav});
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
      const old = await grow(id, 1, true),
        neu = await grow(id, 1, false);
      assert.notDeepEqual(old.line, neu.line, `${id}: the two sides of the item differ`);
      assert.equal(old.line.length, neu.line.length, `${id}: same rhythm on both sides`);
      assert.ok(neu.k.leap < old.k.leap, `${id}: fewer leaps (${old.k.leap.toFixed(2)} -> ${neu.k.leap.toFixed(2)})`);
      assert.ok(neu.k.range < old.k.range && neu.k.range <= 17, `${id}: a smaller span (${old.k.range} -> ${neu.k.range})`);
      assert.ok(Math.min(...neu.line) >= 65, `${id}: nothing in the bass's register`);
    }
  });

  t.test('hookstep_items_exist_and_reset', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const it=TODAY.filter(x=>x.kind==='hookstep');HOOKSTEP_OLD=true;tnResetAB();
          return JSON.stringify({ids:it.map(x=>x.id),on:it.every(x=>!x.off||x.off==='parked'),grv:it.every(x=>!!TODAY_GROOVES[x.grv]),reset:HOOKSTEP_OLD})})()`
      )
    );
    assert.deepEqual(r.ids, ['hookstep-arp-italo', 'hookstep-arp-live', 'hookstep-arp-cosmic']);
    assert.ok(r.on && r.grv, 'the three items are on the sheet or parked after rating, and replay grooves that exist');
    assert.equal(r.reset, false, 'tnResetAB puts the stage back on');
  });

  t.test('hookstep_dealer_term_follows_the_flag', async () => {
    /* one leaping hook card scored on a saved groove: the stage takes points off, the old flag does not */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['r20'])),name:''});S.walk.step=WALK.length-1;
          const P=S.players.lead,c={p:'lead',rs:P.rs,snd:P.snd,f:P.spec},N=dealNotes('lead',P.pat,c),K=hookContour(N);
          HOOKSTEP_OLD=true;const a=fitScoreIn(c,P.pat);HOOKSTEP_OLD=false;const b=fitScoreIn(c,P.pat);
          const pay=HOOKSTEP.leapW*Math.max(0,K.leap-HOOKSTEP.leapFree)+HOOKSTEP.rngW*Math.max(0,(K.range-HOOKSTEP.rngFree)/12);
          return JSON.stringify({a,b,pay,K})})()`
      )
    );
    assert.ok(Math.abs(r.a - r.b - r.pay) < 1e-9, `the score drops by exactly the contour term: ${JSON.stringify(r)}`);
  });
}
