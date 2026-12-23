/* ROCKS OVER THE BASS (2026-12-21, 50o-keys-rock.js): the hand rocks sus4 - IV over the root - home over the chord's root.
   Guards: the three shapes keep the root at the bottom (sus: 4th + 5th, IV: 4th + the scale's 6th, home: the chord's own
   3rd + 5th); 'last' rocks only the bar of slot 4, 'all' every bar, off none; the roll shows the figure in a rocking
   bar; the TODAY items sit on fresh grooves; the deal's dice do not move (rockDeal hashes the card's own rs). Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('keys_rock_shapes_bars_and_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const o={};
        S.key=10;S.scale='ionian';applyScale();S.chordRate=1;S.slots=[0,3,1,5];
        const V=CH.findIndex((c,i)=>i<14&&c.off===7);o.V=[V,CH[V].t.join('.')];const iv=sh=>{const v=rockShape(V,sh);return v.map(m=>m-v[0])};
        o.S=iv('S');o.F=iv('F');o.H=iv('H');
        S.keysRock='last';o.last=[0,1,2,3].map(rockOn);S.keysRock='all';o.all=[0,1,2,3].map(rockOn);
        S.keysRock=null;o.off=[0,1,2,3].map(rockOn);
        S.keysRock='last';const R=rollNotes('keys').filter(n=>n.s>=48);o.roll=[...new Set(R.map(n=>n.s))];S.keysRock=null;
        o.items=TODAY.filter(x=>x.kind==='rock').map(x=>[x.id,TODAY_FRESH_USED.includes(x.grv),TODAY_NOW.includes(x.id)||x.off==='parked',!!TODAY_GROOVES[x.grv]]);
        const seq=on=>{ROCK_DEAL_OFF=!on;S.dealSeen={};let rs=5;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;S.world='french';
          const cs=dealPass('keys');return cs.map(c=>c.title+'|'+(c.f.chords||[]).join('.'))};
        const A1=seq(true),B1=seq(false);o.same=JSON.stringify(A1)===JSON.stringify(B1);o.A1=A1;o.B1=B1;ROCK_DEAL_OFF=false;
        return JSON.stringify(o)})()`
      )
    );
    assert.deepEqual(r.S, [0, 5, 7], 'sus: root, 4th, 5th');
    assert.deepEqual(r.F, [0, 5, 9], 'the four over the root: root, 4th, the scale 6th (major key, the V)');
    assert.deepEqual(r.H, [0, 4, 7], 'home: root, the chord third, 5th');
    assert.deepEqual(r.last, [false, false, false, true], 'LAST CHORD rocks bar 4 only');
    assert.deepEqual(r.all, [true, true, true, true], 'EVERY CHORD rocks every bar');
    assert.deepEqual(r.off, [false, false, false, false], 'off: no bar');
    assert.deepEqual(r.roll, [48, 49, 51, 54, 57, 60, 63], 'the roll shows the rock figure in bar 4');
    assert.equal(r.items.length, 3, 'three rock items');
    for (const [id, fresh, now, grv] of r.items) assert.ok(fresh && now && grv, id + ': fresh groove, on the sheet or parked');
    assert.ok(r.same, 'the rock rides the card: the deal itself does not move '+JSON.stringify([r.A1,r.B1]));
  });
}
