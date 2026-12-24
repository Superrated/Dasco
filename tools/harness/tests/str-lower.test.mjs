/* STRINGS LOWER (2026-12-18, Wim: "lower register needed"; 00b-spread.js, strLift in 42-voices.js). The strings spread is
   back on with the guards stage D lacked: one octave down at most (CARD ROOM and the spread together), the lane lifts kept,
   the voicing as it was, and a card only goes down when its lowest note stays at or above SPREAD.hstr.floor (C4). Decided
   2026-12-18 (Wim: "I know it will be good"); the switch and its TODAY items were removed. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00b-spread.js'];
export const expose = [];

const J = (app, js) => JSON.parse(evalIn(app, js));

export function register(t) {
  t.test('strlow_never_more_than_one_octave_down', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const cap=[];for(const rm of [-1,0,1])for(const sp of [-1,0]){const r0=strRoom,s0=spreadStrOct;strRoom=()=>rm;spreadStrOct=()=>sp;
          cap.push([rm,sp,strLift()]);strRoom=r0;spreadStrOct=s0}
        return JSON.stringify({cap,floor:SPREAD.hstr.floor,lanes:SPREAD.hstr.lanes,width:SPREAD.hstr.width})})()`
    );
    for (const [rm, sp, v] of r.cap) assert.ok(v >= -1, `CARD ROOM ${rm} + spread ${sp}: never more than one octave down (${v})`);
    assert.deepEqual([r.floor, r.lanes, r.width], [60, true, 0], 'C4 floor, lane lifts kept, voicing unchanged');
  });
  t.test('strlow_leaves_a_card_it_cannot_measure', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const P=S.players.hstr=S.players.hstr||{};S.world='live';P.spec={fromHook:'counter'};P.pat=Array(64).fill(null);P.pat[0]={t:'cm',strong:true,clear:1};
        const roll=rollNotes('hstr').length;return JSON.stringify({roll,oct:spreadStrOct()})})()`
    );
    assert.deepEqual(r, { roll: 0, oct: 0 }, 'the counter melody already sits in the middle: no octave down on a guess');
  });
}
