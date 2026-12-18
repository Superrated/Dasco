/* STRINGS LOWER (2026-12-18, Wim: "lower register needed"; 00b-spread.js, strLift in 42-voices.js). The strings spread is
   back on with the guards stage D lacked: one octave down at most (CARD ROOM and the spread together), the lane lifts kept,
   the voicing as it was, and a card only goes down when its lowest note stays at or above SPREAD.hstr.floor (C4). The
   TODAY strlow items change the strings' octave and nothing else. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00b-spread.js'];
export const expose = [];

const J = (app, js) => JSON.parse(evalIn(app, js));

export function register(t) {
  t.test('strlow_items_move_only_the_strings_one_octave', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';TN={side:0,cur:null,lineIx:0};const out=[];
        for(const x of TODAY.filter(x=>x.kind==='strlow')){const side=k=>{TN.side=k;TN.cur=null;tnSetup(x);tnApply(x,k);_spreadHome.pat=null;
            const o={lift:strLift(),off:STRLOW_OFF,lo:_spreadHome.lo};for(const q of PL)o[q]=JSON.stringify(S.players[q].pat||[]);return o};
          const a=side(0),b=side(1);tnResetAB();
          out.push({id:x.id,live:!x.off,a:[a.lift,a.off],b:[b.lift,b.off],lo:a.lo,others:PL.filter(q=>a[q]!==b[q])})}
        const cap=[];for(const rm of [-1,0,1])for(const sp of [-1,0]){const r0=strRoom,s0=spreadStrOct;strRoom=()=>rm;spreadStrOct=()=>sp;
          cap.push([rm,sp,strLift()]);strRoom=r0;spreadStrOct=s0}
        return JSON.stringify({out,cap,after:STRLOW_OFF,floor:SPREAD.hstr.floor,lanes:SPREAD.hstr.lanes,width:SPREAD.hstr.width})})()`
    );
    assert.equal(r.out.length, 3, 'three STRINGS LOWER items');
    for (const x of r.out) {
      assert.ok(x.live, x.id + ': on the sheet');
      assert.deepEqual(x.a, [-1, false], x.id + ': side A plays the card one octave down');
      assert.equal(x.b[1], true, x.id + ': side B has the switch off');
      assert.ok(x.lo - 12 >= r.floor, x.id + ': the lowest note stays at or above the floor');
      assert.deepEqual(x.others, [], x.id + ': no other part changes, and the strings pattern itself is the same');
    }
    for (const [rm, sp, v] of r.cap) assert.ok(v >= -1, `CARD ROOM ${rm} + spread ${sp}: never more than one octave down (${v})`);
    assert.equal(r.after, false, 'tnResetAB: STRINGS LOWER on');
    assert.deepEqual([r.floor, r.lanes, r.width], [60, true, 0], 'C4 floor, lane lifts kept, voicing unchanged');
  });
}
