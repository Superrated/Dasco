/* PHASE 4b SHAPE CARDS, step 1: THE SHAPE FILLER (src/js/47h-shapefill.js, SHAPEFILL_ON). On the frozen groove f67
   (LIVE, VOCAL HOOK, a fresh groove of the shape-* TODAY items): flag off = the hook plays exactly as before; flag on =
   the same rhythm (every note's start and length), some pitches written again, the same plan twice (deterministic, no
   dice), the bass untouched, the keys and guitar only stepping around the hook (a small knock-on), the strings following it, and the hook's chord tones on the
   beat (the ruler's definition: the voiced chord) not fewer than as written. Plain Node, saved-groove fixture. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const PLAN = on => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f67)),name:''});stop();rs=4242;S.walk.step=WALK.length-1;SHAPEFILL_ON=${on};
  const d=sd(),cap=[],keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ct])}return keep(p,t,m,len,vel)};
  try{buildChordTrack();PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
  return JSON.stringify({card:hookOf(S.players.lead.spec).n,cap})})()`;

const part = (cap, p) => cap.filter(n => n[0] === p);
const ctBeat = H => {
  const b = H.filter(n => Math.round(n[1]) % 4 === 0);
  return b.filter(n => n[4].includes(((n[3] % 12) + 12) % 12)).length / Math.max(1, b.length);
};

export function register(t) {
  t.test('shape_fill_keeps_rhythm_moves_pitches_deterministic', async () => {
    const off = JSON.parse(evalIn(await loadWholeApp(), PLAN(false))),
      off2 = JSON.parse(evalIn(await loadWholeApp(), PLAN(false))),
      on = JSON.parse(evalIn(await loadWholeApp(), PLAN(true))),
      on2 = JSON.parse(evalIn(await loadWholeApp(), PLAN(true)));
    assert.equal(on.card, 'VOCAL HOOK', 'the fixture deals the card the item judges');
    assert.deepEqual(off.cap, off2.cap, 'flag off: the plan repeats');
    assert.deepEqual(on.cap, on2.cap, 'flag on: the fill is deterministic (no dice drawn)');
    const H0 = part(off.cap, 'lead'),
      H1 = part(on.cap, 'lead');
    assert.deepEqual(
      H1.map(n => [n[1], n[2]]),
      H0.map(n => [n[1], n[2]]),
      'the rhythm stays: every hook note starts and lasts as written'
    );
    const moved = H0.filter((n, i) => n[3] !== H1[i][3]).length;
    assert.ok(moved >= 5 && moved < H0.length, `some pitches written again, not all (${moved} of ${H0.length})`);
    assert.deepEqual(part(on.cap, 'bass'), part(off.cap, 'bass'), "bass: untouched by the hook's fill");
    /* the keys and the guitar step around the hook's notes (their rub guards read it): a small knock-on, never a rewrite */
    for (const p of ['keys', 'chank']) {
      const a = part(off.cap, p).map(n => n.slice(0, 4).join()),
        b = new Set(part(on.cap, p).map(n => n.slice(0, 4).join())),
        diff = a.filter(x => !b.has(x)).length;
      assert.ok(diff <= Math.max(2, 0.1 * a.length), `${p}: at most a small knock-on (${diff} of ${a.length} notes)`);
    }
    assert.ok(ctBeat(H1) >= ctBeat(H0), `chord tones on the beat not fewer: ${ctBeat(H0).toFixed(2)} -> ${ctBeat(H1).toFixed(2)}`);
  });
}
