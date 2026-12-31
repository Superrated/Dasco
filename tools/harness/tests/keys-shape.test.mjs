/* A HELD CHORD KEEPS ITS SHAPE (2026-12-31, 00-core.js keysShape; the release test's groove 1).
   The keys' two guards (rubGuard, secVoice) each stop at "keep at least two", and two notes can be a bare whole tone:
   G minor 7 held three beats came out as F4 + G4. Guards: a long chord gets its own chord tones back, the 3rd first,
   until it has three; a tone a half step from another part's sounding note stays out; a short stab, a chord that came
   in thin, and KSHAPE_OFF are untouched; on the frozen groove of the finding the long chords sound three notes. Plain Node. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const PRE = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';`;

export function register(t) {
  t.test('keys_shape_puts_the_third_back', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${PRE}newLoop(false);S.key=7;const ci=CH.findIndex(c=>c&&c.off===0&&c.t&&c.t[1]===3);SOUNDING.length=0;
          const rp=(S.key+CH[ci].off)%12,third=(rp+CH[ci].t[1])%12,m3=60+((third-60%12)+12)%12,root=60+((rp-60%12)+12)%12;
          const pre=[root-2,root,m3-1,m3].sort((a,b)=>a-b),out=[root-2,root];
          const held=keysShape(pre,out,1,12,ci),stab=keysShape(pre,out,1,2,ci),thinIn=keysShape([root-2,root],[root],1,12,ci);
          KSHAPE_OFF=true;const off=keysShape(pre,out,1,12,ci);KSHAPE_OFF=false;
          SOUNDING.push(['hstr',0.5,9,m3+1]);const rub=keysShape(pre,out,1,12,ci);SOUNDING.length=0;
          SOUNDING.push(['hstr',0.5,9,m3]);const same=keysShape(pre,out,1,12,ci);SOUNDING.length=0;
          return JSON.stringify({ci,m3,out,held,stab,thinIn,off,rub,same})})()`
      )
    );
    assert.ok(r.ci >= 0, 'a minor chord on the home note exists');
    assert.deepEqual(r.held, [...r.out, r.m3].sort((a, b) => a - b), 'a long chord gets its 3rd back and has three notes');
    assert.deepEqual(r.stab, r.out, 'a short stab is not touched');
    assert.deepEqual(r.thinIn, [r.out[1]], 'a chord that came in with two notes is not touched');
    assert.deepEqual(r.off, r.out, 'KSHAPE_OFF = as before');
    assert.deepEqual(r.rub, r.out, 'a 3rd a half step under a note another part holds stays out');
    assert.deepEqual(r.same, r.held, 'the same pitch as another part is no rub: the 3rd comes back');
  });

  t.test('keys_shape_on_the_release_groove', async () => {
    const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-test/data/fifty-2026-12-31.json'), 'utf8'));
    const g = G.find(x => x.n === 1);
    const play = flag => `(()=>{${PRE}KSHAPE_OFF=${flag};let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
      grooveApply({s:${JSON.stringify(g.s)},name:'lab'});stop();rs=4242;S.walk.step=WALK.length-1;
      const d=sd(),cap={},keep=MT;MT=(p,t,m,len,vel)=>{if(p==='keys'&&(len||0.2)/d>=3.4){const s=Math.round(t/d);for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))(cap[s]=cap[s]||[]).push(Math.round(x))}return keep(p,t,m,len,vel)};
      try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
      return JSON.stringify(Object.values(cap).map(v=>new Set(v.map(m=>m%12)).size))})()`;
    const before = JSON.parse(evalIn(await loadWholeApp(), play(true))),
      after = JSON.parse(evalIn(await loadWholeApp(), play(false)));
    assert.ok(before.length >= 4, 'the groove holds long chords');
    assert.ok(before.some(n => n < 3), 'as it was: a long chord of two notes (the finding)');
    assert.ok(after.every(n => n >= 3), 'now: every long chord of this groove sounds three notes or more: ' + after);
  });
}
