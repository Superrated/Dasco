/* PADS MOVE (Wim, 2026-12-31: "Now i want some more movement in the pads"; after a blind pair, "1. 2." = no extra pump, a tremble instead;
   46j-lfo.js padMoveDeal). A chords card dealt on a held sound switches the chords' LFO on as LATE TREMOLO at a gentle amount.
   Guards: every world gets it and no PUMP knob is touched; a sound that does not hold gets none and loses a dealt one; what the user set
   stays (an LFO of their own, an LFO they changed); PADMOVE_OFF = as before; and the band's 8-bar filter move (50s-band-moves.js) only
   steps aside for an LFO that rides the filter. Plain Node. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('pads_move_when_dealt', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';newLoop(false);
          const st=()=>({lfo:S.lfo&&S.lfo.keys?{...S.lfo.keys}:null,pump:S.kn&&S.kn.keys?S.kn.keys.pump:undefined});
          const go=(w,snd)=>{S.world=w;S.keysSound=snd;padMoveDeal();return st()};
          const sus=[...SUSTAIN][0],dry=SOUNDS.keys.map(x=>x[0]).find(k=>!SUSTAIN.has(k));
          S.lfo={};S.kn={};const house=go('french',sus),live=go('live',sus);
          const toDry=go('french',dry);
          S.lfo={keys:{on:1,tgt:'vol',shape:'sq',rate:2,depth:1}};const mine=go('french',sus),mineDry=go('french',dry);
          S.lfo={};go('french',sus);lfoSet('keys',{depth:0.5});const touched=st(),after=go('french',dry);
          S.lfo={};PADMOVE_OFF=true;const off=go('french',sus);PADMOVE_OFF=false;
          return JSON.stringify({sus,dry,house,live,toDry,mine,mineDry,touched,after,off,late:LFO_MOVES.late[2]})})()`
      )
    );
    assert.ok(r.sus && r.dry, 'there is a held chord sound and one that does not hold');
    for (const w of ['house', 'live']) {
      assert.equal(r[w].lfo.on, 1, w + ': the LFO is on');
      assert.equal(r[w].lfo.mv, 'late', w + ': as LATE TREMOLO');
      assert.equal(r[w].lfo.tgt, r.late.tgt, w + ': on held notes');
      assert.ok(r[w].lfo.depth < r.late.depth, w + ': gentler than the move as the user picks it');
      assert.equal(r[w].pump, undefined, w + ': no PUMP knob is touched');
    }
    assert.equal(r.toDry.lfo, null, 'a sound that does not hold loses the dealt LFO');
    assert.equal(r.mine.lfo.tgt, 'vol', "the user's own LFO stays");
    assert.equal(r.mineDry.lfo.tgt, 'vol', '... also on a sound that does not hold');
    assert.equal(r.touched.lfo.auto, undefined, 'an LFO the user changed is theirs');
    assert.equal(r.after.lfo.depth, 0.5, '... and the next deal leaves it alone');
    assert.equal(r.off.lfo, null, 'PADMOVE_OFF: no LFO');
  });

  t.test('band_moves_only_step_aside_for_a_filter_lfo', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/js/50s-band-moves.js'), 'utf8');
    assert.match(src, /S\.lfo\[p\]\.on && lfoTgt\(S\.lfo\[p\]\) === 'filt'/, 'the 8-bar filter move skips a part only when its LFO rides the filter');
  });
}
