/* THE LOCK PASS (2026-12-19; docs/archive/lanes/glue.md, 24b-talk.js lockPat, LOCKPASS_OFF). Each new layer adapts the
   earlier ones, timing and lengths only: on saved fresh grooves the pass never brings in a pitch class a bar did not have (the keys voice thinner or fuller by step),
   never moves a note on the beat, never moves a bass note off a kick, moves a note by one 16th at most, and plays every
   pass of the loop the same (bar 1 = bar 5). The TODAY items exist on fresh grooves and tnResetAB turns the pass on. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';`;
const PLAN = `const plan=()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;const d=sd(),cap={},keep=MT;
  MT=(p,t,m,len,vel)=>{for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))(cap[p]=cap[p]||[]).push([Math.round(t/d*4)/4,Math.round(x),CH[S.ciNow]?chordNotes(S.ciNow,0,true).map(y=>((y%12)+12)%12):[]]);return keep(p,t,m,len,vel)};
  try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
  return cap};`;

export function register(t) {
  t.test('lockpass_moves_timing_never_pitch', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${PLAN}const out=[];
          for(const id of ['f40','f56','f30']){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});stop();S.walk.step=WALK.length-1;tnResetAB();
            /* both sides start from the same cold band memory (the guitar's last chord, the last lead note ...): since start() empties SOUNDING (2026-12-21) nothing else carries over, so a and b differ by the lock pass alone */LOCKPASS_OFF=true;rfitMemLoad(rfitMemCold());const a=plan();LOCKPASS_OFF=false;rfitMemLoad(rfitMemCold());const b=plan();
            const D=S.players.drums.pat,kick=s=>!!(D[s%D.length]&&D[s%D.length].k);
            const row={id,parts:{}};
            for(const p of Object.keys(LOCK_PULL)){const A=a[p]||[],B=b[p]||[];
              /* the pitch classes each bar plays: the keys voice a chord thinner or fuller by its step and length, so a moved
                 or held chord may carry one note more or less, but never a pitch class outside the bar's notes or its chord */
              const pcs=(L,b)=>new Set(L.filter(x=>Math.floor(x[0]/16)===b).map(x=>((x[1]%12)+12)%12));
              const As=new Set(A.map(x=>x[0])),Bs=new Set(B.map(x=>x[0]));
              const gone=[...As].filter(s=>!Bs.has(s)),came=[...Bs].filter(s=>!As.has(s));
              row.parts[p]={pitch:[...Array(8).keys()].every(b=>{const o=pcs(A,b);return B.filter(x=>Math.floor(x[0]/16)===b).every(x=>{const c=((x[1]%12)+12)%12;return o.has(c)||x[2].includes(c)})}),
                beat:gone.filter(s=>Math.round(s)%4===0&&Math.abs(s-Math.round(s))<0.01).length,
                kick:p==='bass'?gone.filter(s=>kick(Math.round(s)%64)).length:0,
                /* one 16th at most, read from the pattern view (the played notes also differ by the guitar's own dice) */
                far:(()=>{const V=lockPat(p,patFor(p,'A'),{bar:0,track:false});return V.filter((e,t)=>e&&e.lockFrom!=null&&Math.abs(t-e.lockFrom)!==1).length})(),
                moved:lockPat(p,patFor(p,'A'),{bar:0,track:false}).filter(e=>e&&e.lockFrom!=null).length,
                seam:JSON.stringify(B.filter(x=>x[0]<16).map(x=>x[0]))===JSON.stringify(B.filter(x=>x[0]>=64&&x[0]<80).map(x=>x[0]-64))||
                  JSON.stringify(A.filter(x=>x[0]<16).map(x=>x[0]))!==JSON.stringify(A.filter(x=>x[0]>=64&&x[0]<80).map(x=>x[0]-64))}}
            out.push(row)}
          LOCKPASS_OFF=true;tnResetAB();out.push({reset:LOCKPASS_OFF});
          return JSON.stringify(out)})()`
      )
    );
    const reset = r.pop();
    assert.equal(reset.reset, false, 'tnResetAB turns the lock pass on');
    let moved = 0;
    for (const g of r)
      for (const [p, x] of Object.entries(g.parts)) {
        assert.ok(x.pitch, `${g.id} ${p}: no pitch class outside the bar's notes or its chord`);
        assert.equal(x.beat, 0, `${g.id} ${p}: no note on the beat moved`);
        assert.equal(x.kick, 0, `${g.id} ${p}: no bass note moved off a kick`);
        assert.equal(x.far, 0, `${g.id} ${p}: a note moves one 16th at most`);
        assert.ok(x.seam, `${g.id} ${p}: every pass of the loop the same`);
        moved += x.moved;
      }
    assert.ok(moved > 0, 'the pass moved something on the fresh grooves');
  });

  t.test('lockpass_today_items_on_fresh_grooves', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>JSON.stringify(TODAY.filter(x=>x.kind==='lockpass').map(x=>({id:x.id,grv:!!TODAY_GROOVES[x.grv],fresh:TODAY_FRESH_USED.includes(x.grv),now:TODAY_NOW.includes(x.id),off:x.off||null}))))()`
      )
    );
    assert.equal(r.length, 3, 'three lock pass items');
    for (const x of r) assert.ok(x.grv && x.fresh && ((x.now && !x.off) || x.off === 'parked'), JSON.stringify(x)); /* in the queue, or rated and parked */
  });
}
