/* A CLEARED BASS IS SILENT (Wim, 2026-12-31: "Yes"; 56-mine.js mineSpec, 24-generators.js bass).
   A bass line of your own without notes is written as one root note ("0 0 1"), and that note played on the one every two bars with a
   note of the band walking into it, after CLEAR ALL had said "All bars cleared". Guards: an own line with the empty mark plays nothing;
   the same text without the mark (a line that really is one root note) plays; a line with notes never gets the mark. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('a_cleared_bass_is_silent', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let rs=7;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
          newLoop(false);pickStyle({w:'live'});for(const q of ['drums','keys','bass']){S.walk.step=WALK.indexOf(q);applyCard(dealPass(q)[0])}stop();
          const P=S.players.bass,n=()=>{dropCache('bass');regen('bass');stop();return patFor('bass','A').filter(Boolean).length};
          const empty=mineSpec('bass',{n:'MY BASS 1',ev:[]}),one=mineSpec('bass',{n:'MY BASS 1',ev:[[0,1,1]]});
          P.spec=empty;const cleared=n();
          P.spec={...empty};delete P.spec.ownEmpty;const rootOnly=n();
          P.spec=one;const typed=n();
          return JSON.stringify({mark:!!empty.ownEmpty,own:empty.own,oneMark:!!one.ownEmpty,cleared,rootOnly,typed})})()`
      )
    );
    assert.equal(r.own, '0 0 1', 'an empty line is still written as one root note, so it never falls back to a dealt line');
    assert.equal(r.mark, true, '... and carries the empty mark');
    assert.equal(r.oneMark, false, 'a line with a note has no empty mark');
    assert.equal(r.cleared, 0, 'a cleared bass plays nothing');
    assert.ok(r.rootOnly > 0, 'the same text without the mark plays (a line that is one root note)');
    assert.ok(r.typed > 0, 'a typed note plays');
  });
}
