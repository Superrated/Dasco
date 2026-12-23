/* 2026-12-23: chords before bass, two chords in a bar (S.half), the home anchor (ancCi), the long rub (seamRub, heldAvoid) */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';
export const files = ['00-core.js'];
const run = async js => JSON.parse(evalIn(await loadWholeApp(), `(()=>{NOTE_ONLY=true;newLoop(false);S.key=9;S.scale='aeolian';applyScale();S.chordsSet=true;const o={};${js};return JSON.stringify(o)})()`));
export function register(t) {
  t.test('chords_come_before_the_bass', async () => {
    const r = await run(`o.w=WALK.indexOf('keys')<WALK.indexOf('bass')&&WALK.indexOf('drums')<WALK.indexOf('keys')`);
    assert.ok(r.w);
  });
  t.test('a_split_bar_plays_the_chord_you_chose', async () => {
    const r = await run(`S.slots=[0,4,5,3];halfOwn()[1]=2;
      const at=(bar,bs)=>{const x={bar,bs,s:bar*16+bs,track:false};setCi(x);return [x.ci,x.nci]};
      o.a=at(1,4);o.b=at(1,12);o.c=at(2,12);o.track=[chordAt(20).ci,chordAt(28).ci,chordAt(28+64).ci];o.bass=[bassCi(1,0),bassCi(1,8)];
      const sn=snapshot();newLoop(false);o.fresh=S.half;grooveApply({s:sn,name:'x'});o.back=S.half;
      S.half=null;S.slots=[0,4,5,3];S.split=3;o.old=[0,1,2,3].map(b=>slotAtS(b,8));halfOwn();o.conv=S.half;o.s=S.split`);
    assert.deepEqual([r.a, r.b], [[4, 2], [2, 5]]);
    assert.equal(r.c[0], 5);
    assert.deepEqual(r.track, [4, 2, 2]);
    assert.deepEqual(r.bass, [4, 2]);
    assert.equal(r.fresh, null);
    assert.deepEqual(r.back, [null, 2, null, null]);
    assert.deepEqual(r.old, r.conv, 'an old SPLIT ALL turns into chosen chords that play the same');
    assert.equal(r.s, 0);
  });
  t.test('a_staying_hook_hangs_on_the_key', async () => {
    const r = await run(`S.players.lead.spec={kind:'riff',hook:HOOK_LIB.findIndex(h=>h.stay===1)};const e={c:2};
      const m=(sl)=>{S.slots=sl;return hookPitchOf(e,sl[2],4)};
      const st=!leadRides();o.st=st;o.now=[m([0,4,5,3]),m([4,4,5,3])];S.ancV=0;o.was=[m([0,4,5,3]),m([4,4,5,3])];
      S.ancV=2;const sn=snapshot();delete sn.ancV;grooveApply({s:sn,name:'old'});o.saved=ancKey()`);
    assert.ok(r.st);
    assert.equal(r.now[0], r.now[1], 'chord 1 no longer moves the tune');
    assert.notEqual(r.was[0], r.was[1], 'a groove from before keeps its anchor');
    assert.equal(r.saved, false);
  });
  t.test('a_held_colour_note_gives_way', async () => {
    const r = await run(`S.slots=[0,0,0,0];const d=0.125;SOUNDING.length=0;SOUNDING.push(['keys',0,2,60]);
      o.ninth=seamRub('lead',0.2,59,0.5,d);o.wide=seamRub('bass',0.2,47,0.5,d);o.short=seamRub('lead',0.2,59,0.1,d);o.own=seamRub('keys',0.2,59,0.5,d);
      o.body=seamColour(60,0);o.col=seamColour(59,0);SEAMRUB_OFF=true;o.off=seamRub('lead',0.2,59,0.5,d)`);
    assert.deepEqual([r.ninth, r.wide, r.short, r.own, r.off], [60, 60, null, null, null]);
    assert.deepEqual([r.body, r.col], [false, true]);
  });
}
