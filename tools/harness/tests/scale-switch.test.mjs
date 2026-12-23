/* A SCALE TAPPED AFTER THE CHORDS (Wim, 2026-12-23): no progression is left looping a half-diminished chord or one far outside
   the scale, what already fits stays, and tapping back gives the old progression again (scaleFitSlots, 46a-cards.js). */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('scale_switch_leaves_no_sour_chord', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{let sd0=4242;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;NOTE_ONLY=true;newLoop(false);
        const ALL=['aeolian','dorian','phrygian','harmonic','mixolydian','ionian'],W=['live','boogie','italo','french'],o={n:0,before:0,sour:0,touched:0,back:0,chain:0,tones:[],moved:0};
        const put=sc=>{S.scale=sc;applyScale()};
        for(const a of ALL){const bank=[];for(let i=0;i<120;i++){pickStyle({w:W[i%4]});put(a);const v=vibePick(),V=v&&v.c?v:VIBES[v];if(V)bank.push(V.c.slice())}
          for(const b of ALL)if(a!==b)for(const c of bank){put(a);S.slots=c.slice();SCALE_FROM=null;put(b);const bad=c.map(scaleSour);const n=scaleFitSlots();o.n++;
            if(bad.some(Boolean))o.before++;if(S.slots.some(scaleSour))o.sour++;
            if(S.slots.some((x,k)=>!bad[k]&&x!==c[k]))o.touched++;o.moved+=n;
            S.slots.forEach((x,k)=>{if(bad[k]){const P=i=>CH[i].t.map(t=>(CH[i].off+t)%12);o.tones.push(P(x).filter(q=>P(c[k]).includes(q)).length)}});
            const third=ALL[(ALL.indexOf(b)+1)%6];put(third);scaleFitSlots();if(S.slots.some(scaleSour))o.chain++;
            put(a);scaleFitSlots();if(S.slots.join()!==c.join())o.back++}}
        o.shared=o.tones.reduce((x,y)=>x+y,0)/o.tones.length;delete o.tones;return JSON.stringify(o)})()`
      )
    );
    console.log('     ' + JSON.stringify(r));
    assert.ok(r.before > r.n * 0.05, 'the fault is there without the fix');
    assert.equal(r.sour, 0, 'no sour chord after a switch');
    assert.equal(r.chain, 0, 'nor after a second switch');
    assert.equal(r.touched, 0, 'a chord that fits is left alone');
    assert.equal(r.back, 0, 'tapping back gives the old progression');
    assert.ok(r.shared >= 2, 'the new chord shares at least two notes with the old one on average');
  });
}
