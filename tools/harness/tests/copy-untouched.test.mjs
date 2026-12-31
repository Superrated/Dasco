/* THE SAME NOTES, HOWEVER THEY ARE STORED (the writers' walk, 2026-12-31; 56-mine.js mineEvKey, mineCopyUntouched).
   A copy of a card plays like the card until a note is edited (Wim, 2026-12-20), "judged on the notes alone". It was judged on
   how the notes were stored: the first key pressed writes a 2-bar card out over four bars, pads every event and stamps the chord
   it was written over, and UNDO does not take that back, so one note typed and undone left the copy "edited" for good.
   Guards: the written-out, padded, stamped form of the same notes is untouched; a changed note, a pinned note and another
   length are not; a copy saved with the old key still counts. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('a_copy_typed_and_undone_is_untouched', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const wc=KP_WC.bass,row=(s,d,stamp,pin)=>{const e=[s,d,1,null,null,3];if(stamp!=null){while(e.length<=wc)e.push(null);e[wc]=stamp}if(pin)e[7]=1;return e};
          const card={ev:[row(0,1),row(2,5),row(16,1),row(40,7)],bars:2};card.copyEv=mineEvKey(card,'bass');
          const out=x=>({copyEv:card.copyEv,ev:x});
          const written=[];for(const k of [0,32])for(const e of [row(0,1,0),row(2,5,0),row(16,1,6)]){const c=e.slice();c[0]+=k;written.push(c)}
          const edited=written.map(e=>e.slice());edited[1][1]=4;
          const pinned=written.map(e=>e.slice());pinned[1][7]=1;
          const old={ev:[row(0,1)],bars:2};old.copyEv=mineEvKeyOld(old);
          return JSON.stringify({wc,same:mineCopyUntouched(card,'bass'),written:mineCopyUntouched(out(written),'bass'),
            edited:mineCopyUntouched(out(edited),'bass'),pinned:mineCopyUntouched(out(pinned),'bass'),
            shorter:mineCopyUntouched(out(written.slice(0,3)),'bass'),old:mineCopyUntouched(old,'bass'),none:mineCopyUntouched({ev:[row(0,1)]},'bass')})})()`
      )
    );
    assert.ok(r.wc != null, 'the bass has a place for the chord a note was written over');
    assert.equal(r.same, true, 'the copy as it was made is untouched');
    assert.equal(r.written, true, 'written out over four bars, padded and stamped, it is the same notes: untouched');
    assert.equal(r.edited, false, 'another note: edited');
    assert.equal(r.pinned, false, 'a pinned note: edited');
    assert.equal(r.shorter, false, 'notes missing from the later bars: edited');
    assert.equal(r.old, true, 'a copy saved with the old key still counts as untouched');
    assert.equal(r.none, false, 'no remembered copy: not a copy');
  });
}
