/* ON THE BEAT (22-pattern-libraries.js, align-to-corpus stage C). New keys rhythms (KEYS_BEAT, indexes 4000 + i), held
   chords (KEYS_HELD) and guitar figures (GTR_LIB) that state the beat, and a per-world lean in the deal. Covering tests:
   every saved index plays as before (the old libraries are unchanged, a 3000 index still wraps by its own library),
   CARDC_OLD deals exactly as before, the lean moves the deal toward the beat in a leaned world and not in HOUSE, and
   the TODAY swap items change only their part. Note-judging tests use saved grooves, never fresh deals. Plain Node. */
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

  t.test('on_the_beat_old_flag_deals_as_before_and_the_lean_moves_toward_the_beat', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{GTRNEW_ON=false; /* stage G's three rhythms (dealt since v1.933) are not this test's subject */const run=(old,w)=>{CARDC_OLD=old;S.world=w;S.pack=null;let sd0=777;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
          const L=[],G=[];for(let i=0;i<600;i++){L.push(keysDealL('rhodes'));G.push(gtrDealG())}
          const lean=(q)=>cardcLean(q);
          return {L,G,kl:L.reduce((a,l)=>a+lean(keysRhy('rhodes',l)),0)/L.length,gl:G.reduce((a,g)=>a+lean(GTR_LIB[g]),0)/G.length,
            newK:L.filter(l=>l>=4000).length,newG:G.filter(g=>g>=26).length}};
        const oldLive=run(true,'live'),newLive=run(false,'live'),newHouse=run(false,'french'),oldHouse=run(true,'french');CARDC_OLD=false;
        return JSON.stringify({oldNew:[oldLive.newK,oldLive.newG],oldHouseNew:[oldHouse.newK,oldHouse.newG],
          live:[oldLive.kl,newLive.kl,oldLive.gl,newLive.gl],house:[newHouse.kl,newHouse.gl],houseNew:[newHouse.newK,newHouse.newG]})})()`
      )
    );
    assert.deepEqual(r.oldNew, [0, 0], 'CARDC_OLD never deals a new rhythm');
    assert.deepEqual(r.oldHouseNew, [0, 0], 'in any world');
    assert.ok(r.live[1] > r.live[0] + 0.3, `LIVE keys lean toward the beat: ${r.live[0].toFixed(2)} -> ${r.live[1].toFixed(2)}`);
    assert.ok(r.live[3] > r.live[2] + 0.2, `LIVE guitar leans toward the beat: ${r.live[2].toFixed(2)} -> ${r.live[3].toFixed(2)}`);
    assert.ok(r.houseNew[0] > 0 && r.houseNew[1] > 0, 'HOUSE deals the new rhythms at their plain share');
    assert.ok(r.house[0] < r.live[1] && r.house[1] < r.live[3], 'HOUSE is not leaned');
  });

  t.test('on_the_beat_today_items_swap_only_their_part', async () => {
    for (const id of ['cardc-keys-r1', 'cardc-keys-r7', 'cardc-keys-wurli', 'cardc-gtr-r1', 'cardc-gtr-italo']) {
      const app = await loadWholeApp();
      const r = JSON.parse(
        evalIn(
          app,
          `(()=>{NOTE_ONLY=true;let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
          const x=TODAY.find(t=>t.id==='${id}');for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[x.grv])),name:'t'});stop();
          const on=()=>patFor(x.part,'A').map((e,s)=>e&&Object.keys(e).length?s:-1).filter(s=>s>=0);
          const others=()=>JSON.stringify(PL.filter(p=>p!==x.part&&!(x.part==='chank'&&p==='perc')).map(p=>S.players[p]&&S.players[p].pat)); /* the percussion re-fits around a new guitar, as when the player changes it */
          const o0=others();rhySwapSide(x,false);const a=on();rhySwapSide(x,true);const b=on(),o1=others();rhySwapSide(x,false);
          const beat=L=>L.filter(s=>s%4===0).length/Math.max(1,L.length);
          return JSON.stringify({live:!x.off,a:a.length,b:b.length,ba:beat(a),bb:beat(b),back:JSON.stringify(on())===JSON.stringify(a),same:o0===o1})})()`
        )
      );
      assert.ok(!r.live, `${id}: rated with v1.928 and parked in v1.930 (still defined)`);
      assert.ok(r.same, `${id}: every other part stays as saved (the percussion may follow the guitar)`);
      assert.ok(r.back, `${id}: the side switches back`);
      assert.ok(r.bb > r.ba, `${id}: the new side states the beat more (${r.ba.toFixed(2)} -> ${r.bb.toFixed(2)})`);
      assert.ok(r.b <= r.a * 1.4 + 2 && r.b >= r.a * 0.6, `${id}: about the same number of starts (${r.a} -> ${r.b})`);
    }
  });
}
