/* THE HOOK GENERATOR (2026-12-19, docs/handoffs/hook-generator.md): the TODAY items of kind 'hookgen' play a frozen
   fresh groove with its dealt hook (side A) or with a lab candidate from HOOK_GEN (side B, hookGenSide). Guards: every
   item's candidate and groove exist and share a world; side B changes the hook (and only a strings card made from the
   hook may follow it, and the keys and guitar keep their play-time reactions to the hook: their voicings step around
   the hook's notes, as they would for a dealt card; the phrase-end bars 4 and 8 have one owner, so a drum fill may give
   way to the hook there): the bass, and the drums outside bars 4 and 8, play the same notes on the same 16ths on both
   sides (the band's loose timing re-dices by a fraction of a 16th from one pass to the next, so starts are compared on
   the grid); going back to side A gives the
   dealt hook note for note; the candidates are never in HOOK_LIB, so the library numbering and the deal are untouched.
   The GRAMMAR HOOKS DEALT items (2026-12-21) play a library grammar card (c.gram) instead: those deal in every
   world, so any world matches. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('hook_gen_items_swap_only_the_hook', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          const plan=()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;const d=sd(),cap={},keep=MT;
            MT=(p,t,m,len,vel)=>{(cap[p]=cap[p]||[]).push(Math.round(t/d)+':'+String(m));return keep(p,t,m,len,vel)};
            try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
            return cap};
          const W={live:'LIVE',italo:'ITALO',french:'FRENCH'},out=[];
          const items=TODAY.filter(x=>x.kind==='hookgen');
          for(const x of items){const G=TODAY_GROOVES[x.grv],H=HOOK_GEN.find(c=>c.n===x.cand)||HOOK_LIB.find(c=>c.gram&&c.n===x.cand);
            const o={id:x.id,grv:!!G,cand:!!H,world:!!(G&&H&&(H.gram||H.n.startsWith('GEN '+W[G.world]+' ')||H.n.startsWith('GRAM '+W[G.world]+' '))),fresh:TODAY_FRESH_USED.includes(x.grv),now:TODAY_NOW.includes(x.id),off:x.off||null};
            if(G&&H){let rs=1;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
              tnResetAB();LOCKPASS_OFF=true;RIDES_OLD=true;/* as tnSetup plays the hookgen items: built before THE LOCK PASS and before STAYS / RIDES */grooveApply({s:G,name:'lab'});stop();S.walk.step=WALK.length-1;const a=plan();
              hookGenSide(x,true);const b=plan();hookGenSide(x,false);const a2=plan();
              const same=p=>JSON.stringify(a[p]||[])===JSON.stringify(b[p]||[]);
              o.hookChanged=!same('lead');const keepOut=v=>{const st=+v.split(':')[0];return !((st>=48&&st<64)||(st>=112&&st<128))};
              const drumsSame=JSON.stringify((a.drums||[]).filter(keepOut))===JSON.stringify((b.drums||[]).filter(keepOut));
              o.bandSame=(drumsSame?[]:['drums']).concat(same('bass')?[]:['bass']);
              o.back=JSON.stringify(a.lead||[])===JSON.stringify(a2.lead||[]);o.bNotes=(b.lead||[]).length}
            out.push(o)}
          return JSON.stringify({out,inLib:HOOK_GEN.filter(H=>HOOK_LIB.some(L=>L===H||L.n===H.n)).map(H=>H.n),n:HOOK_GEN.length,lib:HOOK_LIB.length})})()`
      )
    );
    assert.ok(r.out.length >= 6, `at least six hookgen items (${r.out.length})`);
    assert.deepEqual(r.inLib, [], 'no candidate is in HOOK_LIB (nothing is dealt, no library number moves)');
    for (const o of r.out) {
      assert.ok(o.grv && o.cand && o.world, `${o.id}: its groove and candidate exist and share a world`);
      assert.ok(o.fresh, `${o.id}: its groove is listed in TODAY_FRESH_USED`);
      if (o.now) assert.equal(o.off, null, `${o.id}: in TODAY_NOW, so live on the sheet (not parked or reset)`);
      if (o.off) continue;
      assert.ok(o.hookChanged && o.bNotes >= 8, `${o.id}: side B plays the candidate (${o.bNotes} hook notes)`);
      assert.deepEqual(o.bandSame, [], `${o.id}: the bass, and the drums outside the phrase-end bars, are the same on both sides`);
      assert.ok(o.back, `${o.id}: back to side A plays the dealt hook note for note`);
    }
  });
}
