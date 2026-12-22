/* CHORDS BATCH 2 stage B (2026-12-19; docs/handoffs/chords-batch2.md). Four flags, each with its own guard:
   SINGLE NOTES (KONE_OFF, 24-generators.js keysOneNotes): an ITALO stab card gets top-voice notes on the empty 8ths
   between two chords of a bar (never more than two a bar, never on the one), and they play one pitch; off = none.
   KEYS DENSITY (KDENS_OFF, keysBusy / keysThin): a thinned keys part keeps at least four hits a bar where it had them.
   THE BAR ANCHOR (KANCHOR_OFF): a held keys card keeps its one out of the glue's pushes. BEDS PER WORLD (KBED_OLD) is
   guarded in glue.test.mjs. tnResetAB puts the four switches back; the TODAY items use fresh grooves. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';`;
const load = id => `grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();S.walk.step=WALK.length-1;`;

export function register(t) {
  t.test('chords_b2_single_notes_italo', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f71')}KONE_OFF=false;keysRebuild();const P=S.players.keys.pat.slice();
          let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;const d=sd(),cap=[],keep=MT;
          MT=(p,t,m,len,vel)=>{if(p==='keys')cap.push([Math.round(t/d)%P.length,Array.isArray(m)?m.length:1]);return keep(p,t,m,len,vel)};
          try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<64;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
          KONE_OFF=true;keysRebuild();const Q=S.players.keys.pat.slice();
          const ones=P.map((e,s)=>e&&e.one?s:-1).filter(s=>s>=0);
          const perBar=[0,1,2,3].map(b=>ones.filter(s=>s>=b*16&&s<b*16+16).length);
          return JSON.stringify({world:S.world,ones,perBar,offOnes:Q.filter(e=>e&&e.one).length,
            played:cap.filter(c=>ones.includes(c[0])).map(c=>c[1]),chords:cap.filter(c=>!ones.includes(c[0])).map(c=>c[1])})})()`
      )
    );
    assert.equal(r.world, 'italo');
    assert.ok(r.ones.length >= 2, 'single notes written: ' + JSON.stringify(r));
    assert.ok(r.ones.every(s => s % 2 === 0 && s % 16 !== 0), 'on the 8th grid, never the one: ' + JSON.stringify(r.ones));
    assert.ok(r.perBar.every(n => n <= 2), 'at most two a bar: ' + JSON.stringify(r.perBar));
    assert.ok(r.played.length && r.played.every(n => n === 1), 'a single note plays one pitch: ' + JSON.stringify(r.played));
    assert.ok(r.chords.some(n => n >= 2), 'the chords stay chords: ' + JSON.stringify(r.chords));
    assert.equal(r.offOnes, 0, 'KONE_OFF writes none');
  });

  t.test('chords_b2_density_keeps_four_a_bar', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f63')}
          const bars=P=>{const o=[];for(let b=0;b<P.length;b+=16)o.push(P.slice(b,b+16).filter(e=>e&&Object.keys(e).length).length);return o};
          KDENS_OFF=true;keysRebuild();const a=bars(S.players.keys.pat);KDENS_OFF=false;keysRebuild();const b=bars(S.players.keys.pat);
          const raw=bars(GEN.keys(S.seed,S.players.keys.dens,rng(S.players.keys.rs)));
          return JSON.stringify({a,b,raw})})()`
      )
    );
    assert.ok(r.b.reduce((x, y) => x + y) > r.a.reduce((x, y) => x + y), 'more hits kept than before: ' + JSON.stringify(r));
    assert.ok(r.b.every((n, i) => n >= Math.min(4, r.raw[i])), 'at least four a bar where the card had them: ' + JSON.stringify(r));
  });

  t.test('chords_b2_anchor_and_reset', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f61')}
          const bed=bedCov(patFor('keys','A'))>=BED.T,e=patFor('keys','A').find(x=>x&&Object.keys(x).length);
          KANCHOR_OFF=true;const a=pushMovable('keys',e);KANCHOR_OFF=false;const b=pushMovable('keys',e);
          KBED_OLD=KANCHOR_OFF=KDENS_OFF=KONE_OFF=true;tnResetAB();
          const ids=['kone-f71-italo','kone-f19-live','kdens-f63-french'],items=ids.map(id=>TODAY.find(x=>x.id===id));
          return JSON.stringify({bed,a,b,reset:[KBED_OLD,KANCHOR_OFF,KDENS_OFF,KONE_OFF],
            fresh:items.map(x=>x&&x.grv),used:items.every(x=>x&&TODAY_FRESH_USED.includes(x.grv)),
            anchorItem:!!TODAY.find(x=>x.id==='kanchor-italo'&&x.kind==='kanchor'&&x.seed!=null)})})()`
      )
    );
    assert.ok(r.bed, 'f61 keys are a held card');
    assert.ok(r.a && !r.b, 'a held keys card keeps its one out of the pushes: ' + JSON.stringify(r));
    assert.deepEqual(r.reset, [false, false, false, true], 'tnResetAB puts the four switches back (single notes off since v1.979, Wim: no gain)');
    assert.deepEqual(r.fresh, ['f71', 'f19', 'f63']);
    assert.ok(r.used && r.anchorItem, 'items on fresh grooves listed as used, the anchor item a seeded deal');
  });
}
