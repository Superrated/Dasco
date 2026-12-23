/* THE GRAMMAR ANSWERS (2026-12-21, 21d-hook-gram-live.js): WRITES ITS OWN ANSWER on the ANSWER step. Guards: its three
   TODAY items sit on fresh grooves and write a phrase there (at least three seat notes, chord-relative keys); bars 5-8
   come home (the last note on the root); GRAMANS_OFF keeps it out of the deal's ways. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('gram_answer_items_write_a_phrase', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const out=[];
        for(const x of TODAY.filter(x=>x.id.startsWith('gramans-'))){const G=TODAY_GROOVES[x.grv];
          grooveApply({s:G,name:'lab'});stop();
          const A=strFromHook('gram',rng(20261217)).filter(Boolean),B=strFromHook('gram',rng(20261217),null,'B').filter(Boolean);
          out.push({id:x.id,fresh:TODAY_FRESH_USED.includes(x.grv),now:TODAY_NOW.includes(x.id)||x.off==='parked',n:A.length,seat:A.every(e=>e.seat&&e.bt&&e.resp),
            home:(B[B.length-1]||{}).bt,snd:STR_HOOK.gram.snd})}
        GRAMANS_OFF=true;const off=ansWaysPick(20,()=>true,rng(1));GRAMANS_OFF=false;
        return JSON.stringify({out,off:off.includes('gram')})})()`
      )
    );
    assert.equal(r.out.length, 3, 'three gramans items');
    for (const x of r.out) {
      assert.ok(x.fresh && x.now, x.id + ': on a listed fresh groove, on the sheet or parked');
      assert.ok(x.n >= 3, x.id + ': a phrase of three notes or more (' + x.n + ')');
      assert.ok(x.seat, x.id + ': seat notes with a chord-relative key');
      assert.ok(/^R\+*$/.test(x.home), x.id + ': bars 5-8 end home on the root (' + x.home + ')');
      assert.ok(['pgtrlick', 'parpsyn', 'porgstab'].includes(x.snd), x.id + ': a seat voice');
    }
    assert.equal(r.off, false, 'GRAMANS_OFF: not among the ways');
  });
}
