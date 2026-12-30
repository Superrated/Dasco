/* RECORD FIT, stage 4 step 2 (2026-12-19; lane docs/handoffs/record-fit.md; src/js/47g-rfit-hook.js): the judge on the
   hook deal. The best few hook cards are planned silently with the band and scored; RFIT_HOOK_OFF = the deal as before.
   Covering tests:
   - the capture leaves no trace: the state S, the deal's own random stream and the band's next 8 bars are exactly what
     they were without it (the capture keeps the transport, the players and the memory outside S);
   - the judged deal shows cards the judge scores higher on average (a few seeded deals) and the flag off deals as before;
   - the TODAY items (kind rfhook): side B = side A's groove with only the hook from B's deal, another hook, tnResetAB on.
   Seeded deals, plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const DEAL = seed => `NOTE_ONLY=true;var sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);{const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});}`;

export function register(t) {
  /* 2026-12-30: a tapped card waiting for the next bar was put on inside the rehearsal: the screen showed the wrong step
     and every hook was judged as the waiting one */
  t.test('the_hook_rehearsal_leaves_a_waiting_card_alone', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.g1141336)),name:''});S.walk.step=WALK.indexOf('lead');
          let draws=0,on=0;const rw=refreshWalk,ac=applyCard;refreshWalk=()=>{draws++};applyCard=c=>{on++;return ac(c)};
          const a=JSON.stringify(rfitCapture(null,5));
          const w=S.qCard={...S.walk.cur.lead,rs:777};
          const b=JSON.stringify(rfitCapture(null,5));
          const o={draws,on,kept:S.qCard===w,same:a===b,notes:JSON.parse(a).length,step:WALK[S.walk.step]};
          S.qCard=null;refreshWalk=rw;applyCard=ac;return JSON.stringify(o)})()`
      )
    );
    assert.ok(r.notes > 50, 'the rehearsal plays');
    assert.equal(r.on, 0, 'the waiting card is not put on');
    assert.equal(r.draws, 0, 'the screen is not drawn');
    assert.ok(r.kept, 'the card still waits for the real bar');
    assert.ok(r.same, 'the notes judged are the same with and without a waiting card');
    assert.equal(r.step, 'lead');
  });
  t.test('record_fit_hook_capture_leaves_no_trace', async () => {
    for (const seed of [1000, 24757]) {
      const out = [];
      for (const cap of [false, true]) {
        const app = await loadWholeApp();
        out.push(
          JSON.parse(
            evalIn(
              app,
              `(()=>{${DEAL(seed)}RFIT_HOOK_OFF=true;
          for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);applyCard(dealPass(q)[0])}
          S.walk.step=WALK.length-1;
          const P=()=>{sd0=777;const c=[],keep=MT;MT=(p,t,m,len,vel)=>{c.push([p,Math.round(t*1000),m]);return keep(p,t,m,len,vel)};
            PL.forEach(q=>dropCache(q));stop();start();S.nextT=0;const d=sd();for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop();MT=keep;return c};
          P();P();
          const js=()=>JSON.stringify(S,(k,v)=>typeof v==='function'||k==='_c'?undefined:v);
          const b=js();sd0=4242;
          if(${cap}){rfitHookScore(card('lead',false));sd0=4242;rfitHookScore(card('lead',true));sd0=4242;}
          const r=Math.random();
          const aa=js();let i=0;while(i<aa.length&&aa[i]===b[i])i++;return JSON.stringify({s:aa===b,at:aa===b?'':b.slice(Math.max(0,i-150),i+40)+' || '+aa.slice(i,i+40),r,plan:JSON.stringify(P())})})()`
            )
          )
        );
      }
      assert.ok(out[1].s, `seed ${seed}: S is as it was (${out[1].at})`);
      assert.equal(out[1].r, out[0].r, `seed ${seed}: the deal's random stream did not move`);
      assert.equal(out[1].plan, out[0].plan, `seed ${seed}: the band plays on note for note as without the capture`);
    }
  });

  t.test('record_fit_hook_deal_ranks_by_the_judge', async () => {
    const res = { on: [], off: [] };
    for (const seed of [1000, 8919, 16838, 24757]) {
      for (const off of [true, false]) {
        const app = await loadWholeApp();
        const r = JSON.parse(
          evalIn(
            app,
            `(()=>{${DEAL(seed)}
          for(const q of ['drums','bass','keys','chank','perc']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(Math.random()*D.length)]||D[0])}
          S.walk.step=WALK.indexOf('lead');RFIT_HOOK_OFF=${off};const D=dealPass('lead');const judged=D.filter(c=>c._rfit!=null).length;
          RFIT_HOOK_OFF=false;const sc=D.map(c=>rfitHookScore(c)).filter(x=>x!=null);
          return JSON.stringify({judged,m:sc.reduce((a,b)=>a+b,0)/Math.max(sc.length,1)})})()`
          )
        );
        (off ? res.off : res.on).push(r);
      }
    }
    assert.ok(res.off.every(r => r.judged === 0), 'flag off: no card judged');
    assert.ok(res.on.some(r => r.judged > 0), 'flag on: cards judged');
    const mean = a => a.reduce((x, y) => x + y.m, 0) / a.length;
    assert.ok(mean(res.on) > mean(res.off), `the cards shown score higher with the judge (${mean(res.off).toFixed(3)} -> ${mean(res.on).toFixed(3)})`);
  });

  t.test('record_fit_hook_today_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
        const title=k=>(S.walk.cur[k]||{}).title||null;
        const side=(it,sd)=>{TN={side:sd,cur:null};tnSetup(it);return {snap:snapshot(),t:['keys','chank','lead'].map(title),f:RFIT_HOOK_OFF}};
        const items=TODAY.filter(x=>x.kind==='rfhook'),out=[];
        for(const it of items){const on=side(it,0),off=side(it,1);
          grooveApply({s:JSON.parse(JSON.stringify(tnSnapGet(it,it.id+'|0'))),name:''});const A=snapshot();
          const diff=Object.keys(A.players).filter(p=>JSON.stringify(A.players[p])!==JSON.stringify(off.snap.players[p]));
          const emp=s=>Object.keys(s.players).filter(p=>!(s.players[p].pat||[]).some(Boolean));
          out.push({id:it.id,a:on.t,b:off.t,diff,emp:[...emp(A),...emp(off.snap)],f:[on.f,off.f],now:TODAY_NOW.includes(it.id),off:it.off||null})}
        RFIT_HOOK_OFF=true;tnResetAB();
        return JSON.stringify({out,reset:RFIT_HOOK_OFF,trans:TN_TRANS.rfhook})})()`
      )
    );
    assert.equal(r.out.length, 4, 'four rfhook items');
    for (const x of r.out) {
      assert.ok((x.now && !x.off) || x.off === 'parked', x.id + ': on the sheet (or rated and parked)');
      assert.deepEqual(x.f, [false, true], x.id + ': side A judged, side B as before');
      /* another hook: another card, or (two GROWN hooks grown from other dice since the main publish) other notes */
      assert.ok(x.a[2] !== x.b[2] || x.diff.includes('lead'), `${x.id}: the judge deals another hook (${x.b[2]} -> ${x.a[2]})`);
      assert.deepEqual([x.a[0], x.a[1]], [x.b[0], x.b[1]], `${x.id}: keys and guitar the same on both sides`);
      /* since the main publish (2026-12-19) the item plays the ANSWER step as it ships (ANSWER_OLD deleted): a strings card
         made from the hook follows the hook, so the strings may differ with it; nothing else may */
      assert.ok(x.diff[0] === 'lead' && x.diff.every(p => p === 'lead' || p === 'hstr'), `${x.id}: side B differs from side A in the hook (and its hook-made strings) alone: ${x.diff}`);
      assert.deepEqual(x.emp, [], `${x.id}: every part sounds on both sides`);
    }
    assert.equal(r.reset, false, 'tnResetAB: the judge on');
    assert.deepEqual(r.trans, ['lead']);
  });
}
