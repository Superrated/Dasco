/* RECORD FIT, stage 4 step 3 (2026-12-20; lane docs/handoffs/record-fit.md; src/js/47i-rfit-parts.js): the judge on
   a redeal of the other pitched parts. On a redeal (REDEAL ON RETURN, 47d) the keys / guitar / strings
   candidates are planned silently with the whole band standing and scored; RFIT_REDEAL_OFF = the blind redeal.
   THE BASS JOINS, REDEAL ONLY (2026-12-21, Wim: first deals untouched): fitScoreIn's register-lane table has
   no bass entry, so a bass deal score is NaN anywhere else; stepCandidates lends the bass a lane (38) for the
   mint of a judged bass redeal only (RFIT_BASS_LANE in 47-groove.js), so the judge can rank that pool. The
   scope is pinned here: a first deal's bass scores stay NaN and the lane is null again after any deal.
   Covering tests:
   - the per-part captures leave no trace: S, the deal's random stream and the band's next 8 bars are exactly
     what they were without them (the guard's pattern from record-fit-hook.test.mjs, per part, bass included);
   - a judged redeal shows a top card the judge scores higher than a blind redeal's, and a blind redeal judges
     nothing (flag off = the redeal as before: no card carries a judge score);
   - the bass scope: first-deal bass _fit/_score all NaN, RFIT_BASS_LANE null before and after, and a judged
     bass redeal judges cards like the other parts;
   - the TODAY items (kind rfredeal): side A judged, side B blind, only the item's part changes card (a
     keys item's new progression carries the hook's and strings' playing with it, and the keys are planned
     answering the guitar, so those players follow — as in the app; their cards are the same), every part
     sounding, tnResetAB leaves the judge on. One fresh app per item: the planner's follow-through reads
     the band's memory, so a shared session lends an item followers that are not its own.
   Seeded deals, plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const DEAL = seed => `NOTE_ONLY=true;var sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);{const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});}`;
const PARTS = ['bass', 'keys', 'chank', 'hstr'];
const SHIPPED = ['keys', 'chank', 'hstr', 'bass']; /* the parts the judge ranks (the bass on a redeal only, see header) */

export function register(t) {
  t.test('record_fit_redeal_capture_leaves_no_trace', async () => {
    for (const seed of [1000, 24757]) {
      const out = [];
      for (const cap of [false, true]) {
        const app = await loadWholeApp();
        out.push(
          JSON.parse(
            evalIn(
              app,
              `(()=>{${DEAL(seed)}
          for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);applyCard(dealPass(q)[0])}
          S.walk.step=WALK.length-1;
          const P=()=>{sd0=777;const c=[],keep=MT;MT=(p,t,m,len,vel)=>{c.push([p,Math.round(t*1000),m]);return keep(p,t,m,len,vel)};
            PL.forEach(q=>dropCache(q));stop();start();S.nextT=0;const d=sd();for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop();MT=keep;return c};
          P();P();
          const js=()=>JSON.stringify(S,(k,v)=>typeof v==='function'||k==='_c'?undefined:v);
          const b=js();sd0=4242;
          const leaks=[];
          if(${cap}){for(const p of ${JSON.stringify(PARTS)}){sd0=4242;rfitPartScore(p,card(p,false));sd0=4242;rfitPartScore(p,card(p,true));if(js()!==b)leaks.push(p)}sd0=4242;}
          const r=Math.random();
          return JSON.stringify({leaks,r,same:js()===b,plan:JSON.stringify(P())})})()`
            )
          )
        );
      }
      assert.deepEqual(out[1].leaks, [], `seed ${seed}: no part's capture leaks into S`);
      assert.ok(out[1].same, `seed ${seed}: S is as it was`);
      assert.equal(out[1].r, out[0].r, `seed ${seed}: the deal's random stream did not move`);
      assert.equal(out[1].plan, out[0].plan, `seed ${seed}: the band plays on note for note as without the captures`);
    }
  });

  t.test('record_fit_redeal_ranks_by_the_judge', async () => {
    /* one FRESH app per arm: a redeal mutates deal memory a snapshot does not put back (a blind-vs-blind
       control over grooveApply arms changed the top card 8/8 per part), so arms never share an app */
    const per = {}; /* part -> {on: [scores], off: [scores], judgedCards, blindCards} */
    for (const p of PARTS) per[p] = { on: [], off: [], judgedCards: 0, blindCards: 0 };
    for (const seed of [1000, 8919, 16838]) {
      for (const p of PARTS) {
        for (const off of [true, false]) {
          const app = await loadWholeApp();
          const r = JSON.parse(
            evalIn(
              app,
              `(()=>{${DEAL(seed)}
        for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
        S.walk.step=WALK.length-1;
        const cur=S.walk.cur['${p}'];
        S.walk.cards=S.walk.cards||{};if(!S.walk.cards['${p}'])S.walk.cards['${p}']=[cur];
        RFIT_REDEAL_OFF=${off};
        let s=5000+${seed}*3+WALK.indexOf('${p}')*131;Math.random=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
        const offers=redealReturn('${p}')||[];
        const top=offers.find(c=>c&&c.title!==cur.title)||offers[0];
        return JSON.stringify({n:offers.filter(c=>c&&c._rfit!=null).length,s:top?rfitPartScore('${p}',top):null})})()`
            )
          );
          if (off) {
            per[p].off.push(r.s);
            per[p].blindCards += r.n;
          } else {
            per[p].on.push(r.s);
            per[p].judgedCards += r.n;
          }
        }
      }
    }
    const mean = a => a.filter(x => x != null).reduce((x, y) => x + y, 0) / Math.max(a.filter(x => x != null).length, 1);
    let onAll = [],
      offAll = [];
    for (const p of SHIPPED) {
      assert.equal(per[p].blindCards, 0, `${p}: a blind redeal judges no card`);
      assert.ok(per[p].judgedCards > 0, `${p}: a judged redeal judges cards`);
      onAll = onAll.concat(per[p].on);
      offAll = offAll.concat(per[p].off);
    }
    assert.ok(
      mean(onAll) > mean(offAll),
      `the redealt top cards score higher with the judge (${mean(offAll).toFixed(3)} -> ${mean(onAll).toFixed(3)})`
    );
  });

  t.test('record_fit_redeal_bass_scope_first_deals_untouched', async () => {
    /* Wim's scope (2026-12-21): the lane exists only inside a judged bass redeal's mint. A first deal
       scores the bass exactly as it has since v1.722 (every offered card NaN), the lane variable is null
       before and after, and the judged redeal itself judges cards and restores the lane. */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${DEAL(1000)}
        const lane0=RFIT_BASS_LANE;
        S.walk.step=WALK.indexOf('drums');applyCard(dealPass('drums')[0]);
        S.walk.step=WALK.indexOf('bass');
        const D=dealPass('bass');
        const first={lane:RFIT_BASS_LANE,fitNaN:D.every(c=>Number.isNaN(c._fit)),scoreNaN:D.every(c=>Number.isNaN(c._score))};
        applyCard(D[0]);
        for(const q of ['keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);applyCard(dealPass(q)[0])}
        S.walk.step=WALK.length-1;
        S.walk.cards=S.walk.cards||{};if(!S.walk.cards.bass)S.walk.cards.bass=[S.walk.cur.bass];
        RFIT_REDEAL_OFF=false;
        let s=5000+1000*3+WALK.indexOf('bass')*131;Math.random=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
        const offers=redealReturn('bass')||[];
        return JSON.stringify({lane0,first,laneAfter:RFIT_BASS_LANE,judged:offers.filter(c=>c&&c._rfit!=null).length,finite:offers.filter(c=>c&&isFinite(c._score)).length})})()`
      )
    );
    assert.equal(r.lane0, null, 'the bass lane starts null');
    assert.equal(r.first.lane, null, 'a first deal mints with no bass lane');
    assert.ok(r.first.fitNaN, "a first deal's bass fits stay NaN, as dealt since v1.722");
    assert.ok(r.first.scoreNaN, "a first deal's bass scores stay NaN");
    assert.ok(r.judged > 0, 'a judged bass redeal judges cards');
    assert.ok(r.finite >= r.judged, 'the judged bass cards carry finite scores');
    assert.equal(r.laneAfter, null, 'the bass lane is restored after the judged redeal');
  });

  t.test('record_fit_redeal_today_items', async () => {
    /* one FRESH app per item: the planner's follow-through (below) reads the band's memory, so items
       sharing a session with other deals inherit followers that are not theirs */
    const FOLLOW = {
      /* a keys card brings the progression: the hook and the strings keep their cards but play them over
         the new chords, so their players follow — as in the app, and as the hook's own guard allows its
         hook-made strings */
      keys: ['keys', 'lead', 'hstr'],
      /* the keys are planned answering the guitar, so their player follows a new guitar card */
      chank: ['chank', 'keys'],
      hstr: ['hstr'],
      /* a new bass card: the keys and the hook keep their cards but are planned against the bassline,
         so their players follow (measured on the item: the side diff is bass + keys + lead); the other
         layers keep their cards and their playing */
      bass: ['bass', 'keys', 'lead']
    };
    const app0 = await loadWholeApp();
    const ids = JSON.parse(evalIn(app0, `JSON.stringify(TODAY.filter(x=>x.kind==='rfredeal').map(x=>x.id))`));
    assert.equal(ids.length, 4, 'four rfredeal items (the bass joined, redeal only)');
    for (const id of ids) {
      const app = await loadWholeApp();
      const x = JSON.parse(
        evalIn(
          app,
          `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
        const it=TODAY.find(x=>x.id==='${id}');
        const titles=()=>{const o={};for(const q of ['drums','perc','bass','keys','chank','lead','hstr'])o[q]=(S.walk.cur[q]||{}).title||null;return o};
        const side=sd=>{TN={side:sd,cur:null};tnSetup(it);return {snap:snapshot(),t:titles(),f:RFIT_REDEAL_OFF}};
        const on=side(0),off=side(1);
        /* both sides compared as the sheet serves them — restored from their caches. A restored side
           against a live-dealt one re-plans parts the deal never touched (perc, lead) and the diff lies. */
        const rest=sd=>{grooveApply({s:JSON.parse(JSON.stringify(tnSnapGet(it,it.id+'|'+sd))),name:''});return snapshot()};
        const A=rest(0),B=rest(1);
        const diff=Object.keys(A.players).filter(p=>JSON.stringify(A.players[p])!==JSON.stringify(B.players[p]));
        const emp=s=>Object.keys(s.players).filter(p=>!(s.players[p].pat||[]).some(Boolean));
        return JSON.stringify({id:it.id,part:it.part,a:on.t,b:off.t,diff,emp:[...emp(A),...emp(B)],f:[on.f,off.f],now:TODAY_NOW.includes(it.id),off:it.off||null})})()`
        )
      );
      assert.ok((x.now && !x.off) || x.off === 'parked', x.id + ': on the sheet (or rated and parked)');
      assert.deepEqual(x.f, [false, true], x.id + ': side A judged, side B blind');
      assert.notEqual(x.a[x.part], x.b[x.part], `${x.id}: the judge redeals another ${x.part} (${x.b[x.part]} -> ${x.a[x.part]})`);
      for (const q of Object.keys(x.a))
        if (q !== x.part) assert.equal(x.a[q], x.b[q], `${x.id}: ${q} the same card on both sides`);
      assert.ok(
        x.diff.every(p => FOLLOW[x.part].includes(p)),
        `${x.id}: side B differs from side A in the ${x.part} and its followers alone: ${x.diff}`
      );
      assert.deepEqual(x.emp, [], `${x.id}: every part sounds on both sides`);
    }
    const appR = await loadWholeApp();
    const reset = JSON.parse(
      evalIn(appR, `(()=>{RFIT_REDEAL_OFF=true;tnResetAB();return JSON.stringify(RFIT_REDEAL_OFF)})()`)
    );
    assert.equal(reset, false, 'tnResetAB: the judge on');
  });
}
