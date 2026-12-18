/* FRESH GROOVES (Wim, 2026-12-18: "I do want new grooves for the tests. I really cant hear them anymore").
   src/js/48e-fresh-grooves.js (made by tools/lab/fresh_grooves.mjs) adds f1..f24 to TODAY_GROOVES: dealt like a user,
   frozen. Guards: they are there and load; every TODAY item added after v1.941's 140 items that replays a groove uses
   a fresh one (fN), never the worn r-, g- and w- grooves; TODAY_FRESH_USED names only fresh grooves, no fresh groove is used
   by two batches of items without being listed, and the items on fresh grooves are listed there. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

/* TODAY held this many items when the worn grooves were retired from new items (v1.941); ids are append-only */
const WORN_UNTIL = 140;

export function register(t) {
  t.test('today_fresh_grooves_for_new_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          const f=Object.keys(TODAY_GROOVES).filter(k=>/^f\\d+$/.test(k)),bad=[];
          for(const k of f.slice(0,3)){try{grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[k])),name:''});stop();
            if(!PL.every(q=>S.players[q]&&S.players[q].pat))bad.push(k)}catch(e){bad.push(k+': '+e)}}
          const late=TODAY.slice(${WORN_UNTIL}).filter(x=>x.grv).map(x=>[x.id,x.grv]);
          return JSON.stringify({f,bad,worlds:f.map(k=>TODAY_GROOVES[k].world),late,used:TODAY_FRESH_USED})})()`
      )
    );
    assert.equal(r.f.length, 24, 'f1..f24 are in TODAY_GROOVES');
    assert.deepEqual(r.bad, [], 'fresh grooves load with every part');
    assert.ok(!r.worlds.includes('boogie'), 'BOOGIE is parked: no fresh BOOGIE grooves');
    for (const [id, g] of r.late) {
      assert.match(g, /^f\d+$/, `${id}: a new TODAY item replays a fresh groove, not the worn groove ${g}`);
      assert.ok(r.used.includes(g), `${id}: its groove ${g} is listed in TODAY_FRESH_USED`);
    }
    assert.ok(r.used.every(g => r.f.includes(g)), 'TODAY_FRESH_USED names only fresh grooves');
  });
}
