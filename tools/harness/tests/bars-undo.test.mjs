/* UNDO COVERS THE LENGTH BUTTON (Wim, 2026-12-31: "1. Yes"; 56b-keypad.js kpBarsSnap, kpUndone).
   A tap on 4 BARS / 2 BARS / 1 BAR leaves a step on the writer's undo stack that holds the notes, the length and the bars the writer was
   keeping (KP_FULL). Guards: undoing such a step gives the notes and the length back and hands REDO a step that goes forward again; an
   ordinary step (a note list, or the drums' rows) reads as before. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('undo_covers_the_length_button', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const four=[[0,1,1],[20,2,1],[40,3,1],[60,4,1]],two=[[0,1,1],[20,2,1],[32,1,1],[52,2,1]];
          const O={ev:four.map(e=>e.slice())};KP_FULL=null;
          const step=kpBarsSnap(O,O.ev);            /* what the tap leaves: four bars, these notes */
          O.rep=2;O.ev=two.map(e=>e.slice());KP_FULL={O,ev:four,rows:null};   /* after the tap */
          const [was,fwd]=kpUndone(O,step,O.ev);const afterUndo={rep:O.rep||4,ev:was,full:KP_FULL};
          O.ev=was;const [again,back]=kpUndone(O,fwd,O.ev);const afterRedo={rep:O.rep||4,ev:again,full:!!KP_FULL};
          const plain=kpUndone(O,JSON.stringify([[0,9,1]]),[[4,4,1]]),rows=kpUndone(O,JSON.stringify({k:[[0,2,1]]}),{k:[]});
          return JSON.stringify({afterUndo,afterRedo,backIsBars:!!JSON.parse(back).__bars,plain,rows,four,two})})()`
      )
    );
    assert.equal(r.afterUndo.rep, 4, 'UNDO gives the length back');
    assert.deepEqual(r.afterUndo.ev, r.four, '... and the notes of every bar');
    assert.equal(r.afterUndo.full, null, '... and nothing is held aside any more');
    assert.equal(r.afterRedo.rep, 2, 'REDO goes to two bars again');
    assert.deepEqual(r.afterRedo.ev, r.two, '... with the notes it had there');
    assert.equal(r.afterRedo.full, true, '... and the full four bars held aside again');
    assert.equal(r.backIsBars, true, 'the step REDO leaves for UNDO is a length step too');
    assert.deepEqual(r.plain, [[[0, 9, 1]], JSON.stringify([[4, 4, 1]])], 'an ordinary step reads as before');
    assert.deepEqual(r.rows[0], { k: [[0, 2, 1]] }, "the drums' rows read as before");
  });
}
