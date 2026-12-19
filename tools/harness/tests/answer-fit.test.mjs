/* THE FITTER (2026-12-18, src/js/24b-talk.js ansFit / ansFitClash, 50i-strpass.js; the ANSWER step, stage 2; lane
   file docs/handoffs/answer-step.md). Covering tests, saved grooves only: with the fitter on, no strings ENTRY (a line,
   counter, swell or held note) starts inside a sounding hook note in the fitted pattern, accompaniment figures (hits,
   runs) keep their steps, a locked strings part plays as written, ANSFIT_OFF gives the pattern as before; fewer strings notes start inside a hook note when played; the two TODAY items exist and tnResetAB puts the switch back on. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const GROOVES = ['f8', 'f9', 'f16', 'f20', 'f22', 'r1'];

export function register(t) {
  t.test('answer_fit_no_entry_starts_inside_the_hook', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});S.walk.step=WALK.length-1;
            const res={id};
            for(const v of ['A','B']){
              ANSFIT_OFF=true;dropCache('hstr');const old=patFor('hstr',v);
              ANSFIT_OFF=false;dropCache('hstr');const P=patFor('hstr',v);
              const o=talkOccOf(patFor('lead',v)),live=e=>e&&!e.ghost&&Object.keys(e).length;
              res[v]={inside:P.filter((e,s)=>live(e)&&ansFitEntry(e)&&o[s]===2).length,
                figs:old.every((e,s)=>!(live(e)&&!ansFitEntry(e))||JSON.stringify(P[s])===JSON.stringify(e)),
                changed:JSON.stringify(old)!==JSON.stringify(P)};
              S.players.hstr.lock=true;dropCache('hstr');res[v].lock=JSON.stringify(patFor('hstr',v))===JSON.stringify(old);S.players.hstr.lock=false;
            }
            out.push(res)}
          ANSFIT_OFF=true;tnResetAB();
          return JSON.stringify({out,reset:ANSFIT_OFF===false})})()`
      )
    );
    let changed = 0;
    for (const x of r.out)
      for (const v of ['A', 'B']) {
        assert.equal(x[v].inside, 0, `${x.id} ${v}: no strings entry starts inside a sounding hook note`);
        assert.ok(x[v].figs, `${x.id} ${v}: hits, stabs and runs keep their steps`);
        assert.ok(x[v].lock, `${x.id} ${v}: a locked strings part plays as written`);
        changed += x[v].changed;
      }
    assert.ok(changed > 0, 'the fitter changes at least one saved groove');
    assert.ok(r.reset, 'tnResetAB switches the fitter back on');
  });

  t.test('answer_fit_today_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `JSON.stringify(TODAY.filter(x=>x.kind==='ansfit').map(x=>({id:x.id,grv:!!TODAY_GROOVES[x.grv],off:x.off||null,sides:x.sides})))`
      )
    );
    assert.deepEqual(r.map(x => x.id), ['ansfit-f20-italo', 'ansfit-f9-french', 'ansfit-f16-live']);
    for (const x of r) {
      assert.ok(x.grv, x.id + ': plays a saved groove');
      assert.ok(!x.off || x.off === 'parked', x.id + ': on the sheet (or rated and parked)');
      assert.deepEqual(x.sides, [true, false]);
    }
  });

  t.test('answer_fit_fewer_starts_inside_when_played', async () => {
    const run = async off => {
      const app = await loadWholeApp();
      return JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f9)),name:''});stop();S.walk.step=WALK.length-1;ANSFIT_OFF=${off};
            const d=sd(),cap=[],keep=MT;MT=(p,t,m,len)=>{if(p==='hstr'||p==='lead')for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,t/d,(len||.2)/d,Math.round(x)]);return keep(p,t,m,len)};
            let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<64;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
            const t0=cap.length?Math.min(...cap.map(c=>c[1])):0;cap.forEach(c=>c[1]-=t0);
            const H=cap.filter(c=>c[0]==='lead'),St=cap.filter(c=>c[0]==='hstr');
            const inside=St.filter(s=>H.some(h=>h[1]+0.5<=s[1]&&s[1]<h[1]+Math.max(.25,h[2])-0.25)&&!H.some(h=>Math.abs(h[1]-s[1])<0.5)).length;
            return JSON.stringify({err,inside,n:St.length})})()`
        )
      );
    };
    const a = await run(true),
      b = await run(false);
    assert.equal(a.err, null);
    assert.equal(b.err, null);
    assert.ok(b.n > 0, 'the strings play');
    assert.ok(b.inside < a.inside, `fewer strings notes start inside a hook note with the fitter (${a.inside} -> ${b.inside})`);
  });
}
