/* CALL AND RESPONSE ON TWO INSTRUMENTS (2026-12-18, strFromHook 'answer' in 24-generators.js, ANSWERS_OLD in 47-groove.js).
   Covering tests: on the saved grooves the answer phrase never starts while the hook sounds, has two to five notes per
   gap, ends open on the fifth mid-loop and home on the root at the end; the hook-made strings deal offers it when the
   hook leaves room and never with ANSWERS_OLD; the TODAY items play it on grooves that exist and tnResetAB puts the
   switch back. Saved grooves and seeded dice only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('callresp_answer_sits_in_the_gaps', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const out=[];
          for(const id of ['r1','g1141336','r22','r20','r5']){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});S.walk.step=WALK.length-1;
            let sd=11;const q=strFromHook('answer',()=>(sd=(sd*16807)%2147483647)/2147483647),o=hookOcc();
            sd=11;const qb=strFromHook('answer',()=>(sd=(sd*16807)%2147483647)/2147483647,null,'B'),ob=qb.map((e,s)=>e?s:-1).filter(s=>s>=0);
            const on=q.map((e,s)=>e?s:-1).filter(s=>s>=0);
            const phrases=[];for(const s of on){const L=phrases.at(-1);if(L&&on.slice(0).some(x=>x===L.at(-1))&&s-L.at(-1)<=8&&!o.slice(L.at(-1),s).some(Boolean))L.push(s);else phrases.push([s])}
            out.push({id,n:on.length,inHook:on.filter(s=>o[s]).length,lines:on.every(s=>q[s].t==='line'&&q[s].resp),
              sizes:phrases.map(p=>p.length),last:on.length?((q[on.at(-1)].i%7)+7)%7:null,
              ends:phrases.map(p=>((q[p.at(-1)].i%7)+7)%7),lastB:ob.length?((qb[ob.at(-1)].i%7)+7)%7:null,range:on.every(s=>q[s].i>=-2&&q[s].i<=12)})}
          return JSON.stringify(out)})()`
      )
    );
    for (const x of r) {
      assert.ok(x.n >= 2, x.id + ': the hook leaves room, so the strings answer');
      assert.equal(x.inHook, 0, x.id + ': no answer note starts while the hook sounds');
      assert.ok(x.lines, x.id + ': scale-step line events, marked as the response');
      assert.ok(x.sizes.every(k => k >= 2 && k <= 5), x.id + ': two to five notes a phrase ' + x.sizes);
      /* THE ANSWER STEP (stage 3, 24b-talk.js): bars 1-4 end open on the fifth, bars 5-8 come home on the root */
      assert.equal(x.last, 4, x.id + ': the last answer of bars 1-4 stays open on the fifth');
      assert.equal(x.lastB, 0, x.id + ': the last answer of bars 5-8 comes home to the root');
      assert.ok(x.ends.slice(0, -1).every(e => e === 4), x.id + ': mid-loop answers end on the fifth ' + x.ends);
      assert.ok(x.range, x.id + ': inside the strings lane');
    }
  });

  t.test('callresp_dealt_and_switch', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f22)),name:''});
          S.walk.step=WALK.indexOf('hstr');S.walk.cur.lead=S.walk.cur.lead||{title:'X',p:'lead'};
          /* the ANSWER step on a LIVE fresh groove (f22), where ANSWERS THE HOOK is the world's first way (the old step, ANSWER_OLD, was deleted at the main publish 2026-12-19) */
          const run=old=>{ANSWERS_OLD=old;BED_OFF=true;let sd=99;const keep=Math.random;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;let n=0;
            try{for(let k=0;k<12;k++)if(dealPass('hstr').some(c=>c.f&&c.f.fromHook==='answer'))n++}finally{Math.random=keep}return n};
          const on=run(false),off=run(true);ANSWERS_OLD=true;tnResetAB();
          const it=TODAY.filter(x=>x.id.startsWith('callresp-'));
          return JSON.stringify({on,off,reset:ANSWERS_OLD,ids:it.map(x=>x.id),live:it.every(x=>(!x.off||x.off==='parked')),grv:it.every(x=>TODAY_GROOVES[x.grv]),
            kind:it.every(x=>x.kind==='strcard'&&x.str.fromHook==='answer'),name:STR_HOOK.answer.n})})()`
      )
    );
    assert.ok(r.on > 0, 'dealt when the hook leaves room: ' + r.on + ' of 12');
    assert.equal(r.off, 0, 'ANSWERS_OLD: never dealt');
    assert.equal(r.reset, false, 'tnResetAB: dealt again');
    assert.deepEqual(r.ids, ['callresp-french-r1', 'callresp-italo', 'callresp-cosmic-r22']);
    assert.ok(r.live && r.grv && r.kind, 'three live strcard items on saved grooves');
    assert.equal(r.name, 'ANSWERS THE HOOK');
  });
}
