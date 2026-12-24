/* THE BAND MOVES (50s-band-moves.js) and the second half of a hook with its own notes (hook4, 50-sequencer.js). Plain Node, no audio. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
export const files = ['00-core.js'];
export const expose = [];
const J = async s => { const app = await loadWholeApp(); return JSON.parse(evalIn(app, `JSON.stringify((()=>{${s}})())`)); };
export function register(t) {
  t.test('hook4_sees_a_hook_with_its_own_notes', async () => {
    const r = await J(`const P=S.players.lead=S.players.lead||{},keep=P.spec,o=[];
      for(const sp of [{kind:'riff',gram:1,hookEv:[[2,4,1],[40,2,1]]},{kind:'riff',gram:1,hookEv:[[2,4,1],[20,2,1]]},{kind:'arp'}]){P.spec=sp;o.push(hook4())}
      HOOK4_OLD=true;P.spec={kind:'riff',gram:1,hookEv:[[40,2,1]]};o.push(hook4());HOOK4_OLD=false;P.spec=keep;return o`);
    assert.deepEqual(r, [true, false, false, false]);
  });
  t.test('band_moves_only_in_a_finished_groove', async () => {
    const r = await J(`const kn=NOTE_ONLY;NOTE_ONLY=false;S.mode='walk';S.walkSolo=S.solo=S.walkIn=null;S.barLoop=null;S.dark=false;const x=(bar,bs)=>({bar,bs,track:false}),o={};
      S.walk.step=WALK.indexOf('perc');o.early=gmvRest('perc',x(0,0));S.walk.step=WALK.indexOf('mix');
      o.rest=[0,3,4,7,8].map(b=>gmvRest('perc',x(b,0)));o.breath=[gmvRest('drums',x(3,8)),gmvRest('drums',x(3,12))];
      o.bass=[gmvRest('bass',x(7,0)),gmvRest('bass',x(15,0))];o.song=gmvRest('perc',{bar:0,bs:0,track:true});
      S.dark=true;o.dark=gmvRest('perc',x(0,0));S.dark=false;NOTE_ONLY=true;o.judge=gmvRest('perc',x(0,0));NOTE_ONLY=kn;return o`);
    assert.deepEqual(r, { early: false, rest: [true, true, false, false, true], breath: [false, true], bass: [true, false], song: false, dark: false, judge: false });
  });
}
