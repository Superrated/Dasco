/* ON THE BEAT (22-pattern-libraries.js, align-to-corpus stage C). New keys rhythms (KEYS_BEAT, indexes 4000 + i), held
   chords (KEYS_HELD) and guitar figures (GTR_LIB) that state the beat, and a per-world lean in the deal. Covering tests:
   every saved index plays as before (the old libraries are unchanged, a 3000 index still wraps by its own library), and
   the deal never reaches stage C's rhythms (Wim's ear, 2026-12-18: stage C is off and its deal was removed). Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

export function register(t) {
  t.test('on_the_beat_saved_indexes_play_as_before', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const o={wrap:true,beat:true,lens:{}};
        for(const k of Object.keys(KEYS_LIB)){const A=keysAll(k);o.lens[k]=[A.length,(KEYS_BEAT[k]||[]).length];
          /* a 3000 index past the library wraps by the OLD length: a card whose sound moved to a smaller library */
          for(let l=3000;l<3030;l++)if(keysRhy(k,l)!==A[(l-3000)%A.length])o.wrap=false;
          for(let j=0;j<(KEYS_BEAT[k]||[]).length;j++)if(keysRhy(k,4000+j)!==KEYS_BEAT[k][j])o.beat=false}
        o.gtr=[GTR_LIB.length,GTR_NAMES.length,GTR_TAGS.length];o.held=KEYS_HELD.length;
        return JSON.stringify(o)})()`
      )
    );
    assert.deepEqual(r.lens.rhodes, [18, 10], 'the EP library is as before (14 + 4); its beat rhythms are a table of their own');
    assert.deepEqual([r.lens.piano[0], r.lens.clav[0], r.lens.brass[0]], [21, 14, 14], 'the other keys libraries are as before');
    assert.ok(r.wrap, 'a 3000 index wraps by its own library, as before');
    assert.ok(r.beat, 'a 4000 index plays the beat rhythm of its family');
    assert.deepEqual(r.gtr, [36, 36, 36], 'seven guitar figures appended (stage C) and three candidates (stage G), with their names and tags');
    assert.equal(r.held, 13, 'four held-chord rhythms appended');
  });

  t.test('on_the_beat_rhythms_are_never_dealt', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const o={};for(const w of ['live','french']){S.world=w;S.pack=null;let sd0=777;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
          const L=[],G=[];for(let i=0;i<600;i++){L.push(keysDealL('rhodes'));G.push(gtrDealG())}
          o[w]=[L.filter(l=>l>=4000).length,G.filter(g=>g>=26&&g<GTR_N1).length,G.filter(g=>g>=GTR_N1).length>0]}
        return JSON.stringify(o)})()`
      )
    );
    assert.deepEqual(r.live, [0, 0, true], 'LIVE: no stage C keys or guitar rhythm, stage G\'s are dealt');
    assert.deepEqual(r.french, [0, 0, true], 'HOUSE: the same');
  });
}
