/* GUITAR VARIETY (align-to-corpus stage G). The guitar's cards take turns in the deal (GTRVAR.T in 00-core.js, the score's
   dice in dealPass), and three rhythms (GTR_LIB 33-35, rated by Wim 2026-12-18) are dealt. Covering tests: the three are
   64 steps with names and tags and new skeletons, they are minted and stage C's are not, and the dense chank cards get the
   ring cards' bonus. Seeded mints and saved grooves only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

export function register(t) {
  t.test('gtrvar_candidates_are_whole_and_new', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const sk=q=>[...q.slice(0,16)].map((c,i)=>c==='.'?'':i).filter(x=>x!=='').join(',');
          return JSON.stringify({n1:GTR_N1,len:GTR_LIB.slice(GTR_N1).map(q=>q.length),ok:GTR_LIB.slice(GTR_N1).every(q=>/^[dmRrn.]+$/.test(q)),
            names:GTR_NAMES.slice(GTR_N1),tags:GTR_TAGS.length===GTR_LIB.length,
            dup:GTR_LIB.slice(GTR_N1).filter(q=>GTR_LIB.slice(0,GTR_N1).some(o=>sk(o)===sk(q))).length})})()`
      )
    );
    assert.equal(r.n1, 33);
    assert.deepEqual(r.len, [64, 64, 64]);
    assert.ok(r.ok && r.tags, 'written in the guitar alphabet, one tag row each');
    assert.deepEqual(r.names, ['BROKEN SIXTEENTHS', 'OFFBEAT BURSTS', 'HALF-BAR ANSWER']);
    assert.equal(r.dup, 0, 'no candidate repeats the first-bar skeleton of a rhythm already in the library');
  });

  t.test('gtrvar_candidates_dealt', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const run=()=>{let sd=4242;const keep=Math.random;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const seen=new Set();
            try{for(let k=0;k<600;k++){const c=card('chank',true);if(c.f.g!=null)seen.add(c.f.g)}}finally{Math.random=keep}return [...seen]};
          const reach=[25,26,32,33,35].map(gtrReach),on=run();
          return JSON.stringify({on:on.filter(g=>g>=GTR_N1).sort(),stageC:on.filter(g=>g>=26&&g<GTR_N1),reach})})()`
      )
    );
    assert.deepEqual(r.on, [33, 34, 35], 'all three rhythms are minted');
    assert.deepEqual(r.stageC, [], 'the stage C rhythms are never minted');
    assert.deepEqual(r.reach, [true, false, false, true, true]);
  });

  t.test('dense_chank_counts_like_the_ring_cards', async () => {
    /* TIGHT 16THS (a scratch card) scored on a saved groove: no scratch penalty, and the ring cards' 0.3 in the bonus */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['r21'])),name:''});S.walk.step=WALK.length-1;
          const P=S.players.chank,c={p:'chank',rs:P.rs,snd:P.snd,dens:0.7,f:{g:0},title:GTR_NAMES[0],tags:GTR_TAGS[0]},pv=previewPat(c);
          const ring={...c,f:{g:1},title:GTR_NAMES[1],tags:GTR_TAGS[1]};
          const bare={...c,tags:[]};
          return JSON.stringify({fit:fitScoreIn(c,pv)-fitScoreIn(bare,pv),bonus:pickBonus(c)-pickBonus(bare),ring:pickBonus(ring)-pickBonus({...ring,tags:[]}),tags:GTR_TAGS[0]})})()`
      )
    );
    assert.deepEqual(r.tags, ['gtr-scratch']);
    assert.ok(Math.abs(r.fit) < 1e-9, `the scratch tag costs nothing in the fit: ${JSON.stringify(r)}`);
    assert.ok(Math.abs(r.bonus - 0.3) < 1e-9, `the scratch card gets the ring cards' 0.3: ${JSON.stringify(r)}`);
  });
}
