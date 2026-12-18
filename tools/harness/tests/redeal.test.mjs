/* REDEAL ON RETURN (47d-redeal.js, REACH_ALL in 47-groove.js). Covering tests: back on a picked layer after later
   layers were picked, the deal is three new cards plus your pick as the fourth, scored with the whole band reached;
   the drum step keeps four different drummers; no redeal when nothing changed around the layer; a changed bass flags
   the layers dealt to it; REDEAL_OFF switches it all off. Seeded dice, plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `let sd=777;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
  styleApply(dealStyles()[0]);S.walk.cards={};S.walk.cur={};S.walk.stale={};S.walk.dealSig={};
  const pickAt=p=>{S.walk.step=WALK.indexOf(p);S.walk.cards[p]=dealFor(p);applyCard(S.walk.cards[p][0]);};
  for(const p of ['drums','bass','keys','chank','perc','lead','hstr'])pickAt(p);stop();`;

export function register(t) {
  t.test('redeal_three_new_cards_and_your_pick', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}
          const out={};for(const p of ['bass','keys','chank','lead']){const i=WALK.indexOf(p);S.walk.step=i;
            /* the band changed since this layer was dealt (later layers picked) */
            const due=redealDue(p,i);let seenLater=false;const keepFit=fitScoreIn;
            fitScoreIn=(c,pat)=>{if(REACH_ALL&&reached('hstr'))seenLater=true;return keepFit(c,pat)};
            let D;try{D=redealReturn(p)}finally{fitScoreIn=keepFit}
            out[p]={due,n:D.length,last:D[3]===S.walk.cur[p],uniq:new Set(D.map(c=>c.title)).size,seenLater,
              again:redealDue(p,i),reachAfter:reached('hstr')}}
          return JSON.stringify(out)})()`
      )
    );
    for (const [p, x] of Object.entries(r)) {
      assert.ok(x.due, p + ': due on return after later picks');
      assert.equal(x.n, 4, p + ': four cards');
      assert.ok(x.last, p + ': your pick is the fourth card');
      assert.equal(x.uniq, 4, p + ': four different titles');
      assert.ok(x.seenLater, p + ': scored with the later layers reached');
      assert.ok(!x.again, p + ': no second redeal while nothing changes');
      assert.ok(!x.reachAfter, p + ': REACH_ALL is off again after the deal');
    }
  });

  t.test('redeal_drums_keep_four_drummers', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}S.walk.step=WALK.indexOf('drums');const D=redealReturn('drums');
          return JSON.stringify({n:D.length,dr:D.map(c=>c.drummer),last:D[3]===S.walk.cur.drums})})()`
      )
    );
    assert.equal(r.n, 4);
    assert.ok(r.last);
    assert.equal(new Set(r.dr).size, 4, 'four different drummers: ' + r.dr.join(','));
  });

  t.test('redeal_bass_change_flags_later_layers_and_off', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}const i=WALK.indexOf('bass');S.walk.step=i;const arr=pickSig(S.walk.cur.bass);
          redealBassLeft(arr);const same=Object.keys(S.walk.stale).length;
          const D=redealReturn('bass');applyCard(D[0]);redealBassLeft(arr);const st=Object.keys(S.walk.stale).sort();
          S.walk.step=WALK.indexOf('lead');const leadDue=redealDue('lead',WALK.indexOf('lead'));redealReturn('lead');
          const cleared=!S.walk.stale.lead;
          REDEAL_OFF=true;S.walk.dealSig={};const off=redealDue('keys',WALK.indexOf('keys'));REDEAL_OFF=false;
          return JSON.stringify({same,st,leadDue,cleared,off})})()`
      )
    );
    assert.equal(r.same, 0, 'the same bass flags nothing');
    assert.deepEqual(r.st, ['chank', 'hstr', 'keys', 'lead']);
    assert.ok(r.leadDue, 'a layer dealt to the old bass is due');
    assert.ok(r.cleared, 'visiting it clears the dot');
    assert.ok(!r.off, 'REDEAL_OFF: never due');
  });
}
