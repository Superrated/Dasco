/* THE TALK MAP (2026-12-18, src/js/24b-talk.js; the ANSWER step, stage 1; lane file docs/handoffs/answer-step.md).
   Covering tests: hookOcc reads the map (note for note as before); under ANSWERS THE HOOK no answer note starts inside
   a sounding hook note and the floor is the hook's wherever the hook sounds; the live echo (synAnswer) stays out of a
   gap the strings card answers and fires there again with ECHO_STACK_OLD; the two TODAY items exist, play ANSWERS THE
   HOOK on saved grooves, and tnResetAB puts the switch back. Saved grooves and seeded dice only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const GROOVES = ['r1', 'g1141336', 'r22', 'r20', 'r5'];

export function register(t) {
  t.test('talk_map_one_reading_of_who_speaks', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});S.walk.step=WALK.length-1;
            const P=S.players.hstr;P.spec={fromHook:'answer'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            const M=talkMap(),h=hookOcc();
            out.push({id,same:JSON.stringify(M.hook)===JSON.stringify(h),len:[M.hook.length,M.ans.length,M.floor.length],
              inside:M.inside.length,ans:M.ans.filter(x=>x===1).length,
              floor:M.floor.every((f,s)=>f===(M.hook[s]?'hook':M.ans[s]?'ans':null)),
              hookFloor:M.floor.filter(f=>f==='hook').length,ansFloor:M.floor.filter(f=>f==='ans').length})}
          return JSON.stringify(out)})()`
      )
    );
    for (const x of r) {
      assert.ok(x.same, x.id + ': hookOcc is the map\'s hook row');
      assert.deepEqual(x.len, [64, 64, 64], x.id + ': four bars of 16ths');
      assert.ok(x.ans >= 2, x.id + ': the answer card writes notes');
      assert.equal(x.inside, 0, x.id + ': no answer note starts inside a sounding hook note');
      assert.ok(x.floor, x.id + ': the hook has the floor wherever it sounds, the answer only in its gaps');
      assert.ok(x.hookFloor > 0 && x.ansFloor > 0, x.id + ': both speak');
    }
  });

  t.test('talk_echo_stays_out_of_a_written_answer', async () => {
    const run = async (id, old) => {
      const app = await loadWholeApp();
      return JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();
            const P=S.players.hstr;P.spec={fromHook:'answer'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            ECHO_STACK_OLD=${old};
            let fired=0,stack=0;const keep=synAnswer;
            synAnswer=function(x){const b=S.ansBar;keep(x);if(S.ansBar!==b&&S.ansBar===x.bar){fired++;
              let gap=0;for(let s=x.bs;s<16&&!S.pocket.hook[s];s++)gap++;if(talkWritten(x,gap))stack++}};
            let err=null;try{PL.forEach(q=>dropCache(q));stop();const sdv=sd();start();for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}stop()}catch(e){err=String(e)}
            return JSON.stringify({fired,stack,err})})()`
        )
      );
    };
    for (const id of ['r1', 'g1141336']) {
      const now = await run(id, false),
        old = await run(id, true);
      assert.equal(now.err, null);
      assert.equal(old.err, null);
      assert.equal(now.stack, 0, id + ': no echo in a gap the strings card answers');
      assert.ok(old.stack >= 4, id + ': ECHO_STACK_OLD plays the echo on the answer as before (' + old.stack + ')');
    }
  });

  t.test('talk_today_items_and_switch', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{ECHO_STACK_OLD=true;tnResetAB();const it=TODAY.filter(x=>x.kind==='echostack');
          return JSON.stringify({reset:ECHO_STACK_OLD,ids:it.map(x=>x.id),live:it.every(x=>!x.off),grv:it.every(x=>TODAY_GROOVES[x.grv]),
            str:it.every(x=>x.str&&x.str.fromHook==='answer')})})()`
      )
    );
    assert.equal(r.reset, false, 'tnResetAB: the echo stays out again');
    assert.deepEqual(r.ids, ['echo-stack-r1', 'echo-stack-italo']);
    assert.ok(r.live && r.grv && r.str, 'two live items on saved grooves, ANSWERS THE HOOK on both sides');
  });
}
