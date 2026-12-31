/* PADS MOVE (Wim, 2026-12-31: "Now i want some more movement in the pads", "1. 3. Pump only in italo and house"; 46j-lfo.js padMoveDeal).
   A chords card dealt on a held sound switches the chords' LFO on (the filter breathes over two bars) and, in ITALO and HOUSE, turns
   the chords' own PUMP knob up. Guards: a held sound in LIVE breathes but does not pump; a sound that does not hold gets neither and
   loses a dealt one; what the user set stays (an LFO the user touched, a PUMP knob off the dealt value); PADMOVE_OFF = as before. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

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
          S.lfo={};S.kn={};const house=go('french',sus),italo=go('italo',sus);
          const toDry=go('french',dry);
          S.lfo={};S.kn={};const live=go('live',sus);
          S.lfo={keys:{on:1,tgt:'vol',shape:'sq',rate:2,depth:1}};S.kn={keys:{pump:0.8}};const mine=go('french',sus),mineDry=go('french',dry);
          S.lfo={};S.kn={};go('french',sus);lfoSet('keys',{depth:0.5});const touched=st(),after=go('french',dry);
          S.lfo={};S.kn={};PADMOVE_OFF=true;const off=go('french',sus);PADMOVE_OFF=false;
          return JSON.stringify({sus,dry,house,italo,toDry,live,mine,mineDry,touched,after,off,want:PADMOVE})})()`
      )
    );
    assert.ok(r.sus && r.dry, 'there is a held chord sound and one that does not hold');
    for (const w of ['house', 'italo']) {
      assert.equal(r[w].lfo.on, 1, w + ': the LFO is on');
      assert.equal(r[w].lfo.tgt, 'filt', w + ': on the filter');
      assert.equal(r[w].lfo.rate, 32, w + ': one turn in two bars');
      assert.equal(r[w].pump, r.want.pump, w + ': the chords pump');
    }
    assert.equal(r.live.lfo.on, 1, 'LIVE: a pad breathes');
    assert.equal(r.live.pump, undefined, 'LIVE: but does not pump');
    assert.equal(r.toDry.lfo, null, 'a sound that does not hold loses the dealt LFO');
    assert.equal(r.toDry.pump, undefined, '... and the dealt PUMP');
    assert.equal(r.mine.lfo.tgt, 'vol', "the user's own LFO stays");
    assert.equal(r.mine.pump, 0.8, "the user's own PUMP stays");
    assert.equal(r.mineDry.lfo.tgt, 'vol', "... also on a sound that does not hold");
    assert.equal(r.touched.lfo.auto, undefined, 'an LFO the user changed is theirs');
    assert.equal(r.after.lfo.depth, 0.5, '... and the next deal leaves it alone');
    assert.equal(r.off.lfo, null, 'PADMOVE_OFF: no LFO');
    assert.equal(r.off.pump, undefined, 'PADMOVE_OFF: no PUMP');
  });
}
