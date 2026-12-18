/* GUITAR VARIETY (align-to-corpus stage G). The guitar's cards take turns in the deal (GTRVAR_OLD, GTRVAR.T in 00-core.js,
   the score's dice in dealPass), and three candidate rhythms (GTR_LIB 33-35) stay out of the deal and the STRUM sheet until
   rated (GTRNEW_ON). Covering tests: the candidates are 64 steps with names and tags and new skeletons, are never minted
   while off and are minted when on, the TODAY items play them on grooves that exist, and tnResetAB puts both switches
   back. Seeded mints and saved grooves only. Plain Node. */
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

  t.test('gtrvar_candidates_dealt_only_when_on', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const run=()=>{let sd=4242;const keep=Math.random;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const seen=new Set();
            try{for(let k=0;k<600;k++){const c=card('chank',true);if(c.f.g!=null)seen.add(c.f.g)}}finally{Math.random=keep}return [...seen]};
          GTRNEW_ON=false;const off=run(),reach=[25,26,32,33,35].map(gtrReach);GTRNEW_ON=true;const on=run();
          return JSON.stringify({off:off.filter(g=>g>=26),on:on.filter(g=>g>=GTR_N1).sort(),stageC:on.filter(g=>g>=26&&g<GTR_N1),reach})})()`
      )
    );
    assert.deepEqual(r.off, [], 'off: neither stage C rhythms nor the candidates are minted');
    assert.deepEqual(r.on, [33, 34, 35], 'on: all three candidates are minted');
    assert.deepEqual(r.stageC, [], 'the candidates do not bring the stage C rhythms back');
    assert.deepEqual(r.reach, [true, false, false, false, false]);
  });

  t.test('dense_chank_counts_like_the_ring_cards', async () => {
    /* TIGHT 16THS (a scratch card) scored on a saved groove: 0.2 back in the fit and the ring cards' 0.3 in the bonus */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['r21'])),name:''});S.walk.step=WALK.length-1;
          const P=S.players.chank,c={p:'chank',rs:P.rs,snd:P.snd,dens:0.7,f:{g:0},title:GTR_NAMES[0],tags:GTR_TAGS[0]},pv=previewPat(c);
          const ring={...c,f:{g:1},title:GTR_NAMES[1],tags:GTR_TAGS[1]};
          CHANK_OLD=true;const a=[fitScoreIn(c,pv),pickBonus(c),pickBonus(ring)];CHANK_OLD=false;const b=[fitScoreIn(c,pv),pickBonus(c),pickBonus(ring)];
          CHANK_OLD=true;tnResetAB();
          return JSON.stringify({fit:b[0]-a[0],bonus:b[1]-a[1],ring:b[2]-a[2],tags:GTR_TAGS[0],reset:CHANK_OLD})})()`
      )
    );
    assert.deepEqual(r.tags, ['gtr-scratch']);
    assert.ok(Math.abs(r.fit - 0.2) < 1e-9 && Math.abs(r.bonus - 0.3) < 1e-9, `the scratch card gains 0.2 + 0.3: ${JSON.stringify(r)}`);
    assert.equal(r.ring, 0, 'a ring card scores as before');
    assert.equal(r.reset, false, 'tnResetAB: the dense chank counts');
  });

  t.test('gtrvar_items_and_reset', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const it=TODAY.filter(x=>x.kind==='gtrnew');
          const diff=it.map(x=>{grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[x.grv])),name:''});S.walk.step=WALK.length-1;
            const sk=()=>S.players.chank.pat.map(e=>e?(e.k||'x'):'.').join('');rhySwapSide(x,false);const a=sk();rhySwapSide(x,true);const b=sk();
            return a!==b&&b.replace(/\\./g,'').length>=16});
          GTRVAR_OLD=true;GTRNEW_ON=false;tnResetAB();
          return JSON.stringify({ids:it.map(x=>x.id),gi:it.map(x=>x.gi),on:it.every(x=>!x.off||x.off==='parked'),diff,reset:[GTRVAR_OLD,GTRNEW_ON]})})()`
      )
    );
    assert.deepEqual(r.ids, ['gtrnew-broken-r21', 'gtrnew-bursts-live', 'gtrnew-answer-r1']);
    assert.deepEqual(r.gi, [33, 34, 35]);
    assert.ok(r.on, 'the three items are on the sheet or parked after rating');
    assert.deepEqual(r.diff, [true, true, true], 'each item plays a different, sounding guitar rhythm on its new side');
    assert.deepEqual(r.reset, [false, true], 'tnResetAB: the turn-taking deal on, the three rhythms dealt (rated 2026-12-18)');
  });
}
