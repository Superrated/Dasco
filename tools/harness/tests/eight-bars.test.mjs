/* EIGHT BARS, NOT FOUR PLUS FOUR (50a2-eight-bars.js, align-to-corpus stage B). Bass, keys and guitar change a start
   or two in bars 2, 3, 6, 7; the hook only in bar 6 or 7; never at the phrase ends. Covering tests: the change on a
   written pattern (copied, never edited; accents, approaches and the first beat stay; the guitar and the hook leave
   nothing out), the flag identity, the same on every pass, a locked part plays as written, and the saved grooves
   the TODAY items replay. Note-judging tests use saved grooves, never fresh deals. Plain Node, no audio. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const GROOVES = ['r1', 'r7', 'm238570', 'g1141336'];
const LOAD = k =>
  `NOTE_ONLY=true;PUSH_OFF=true;/* the bars as the cards write them: THE GLUE's pushes are judged in glue.test.mjs */LOCKPASS_OFF=true;/* ... and THE LOCK PASS in lockpass.test.mjs */let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${k}'])),name:'t'});stop();rs=4242;
  S.mode='walk';S.walk.step=WALK.length-1;try{buildChordTrack()}catch(e){}`;
/* the patterns the parts are handed in each of the eight bars (what x.pat returns), as start steps per bar */
const BARS = (k, pre) =>
  `(()=>{${LOAD(k)}${pre};const o={};
  for(const p of ['bass','keys','chank','lead']){const w=patFor(p,'A'),w0=JSON.stringify(w);o[p]=[];
    for(let bar=0;bar<16;bar++){const L=shapePatPass(p,{bar,track:false}),b=bar%4;
      o[p].push(L.slice(b*16,b*16+16).map((e,s)=>ebOn(p,e)?s:-1).filter(s=>s>=0).join(','))}
    o[p+'W']=[0,1,2,3].map(b=>w.slice(b*16,b*16+16).map((e,s)=>ebOn(p,e)?s:-1).filter(s=>s>=0).join(','));
    o[p+'Kept']=JSON.stringify(patFor(p,'A'))===w0}
  return JSON.stringify(o)})()`;
const bars = async (k, pre) => JSON.parse(evalIn(await loadWholeApp(), BARS(k, pre)));

export function register(t) {
  t.test('eight_bars_change_on_a_written_pattern', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const on=(p,L,b)=>L.slice(b*16,b*16+16).map((e,s)=>ebOn(p,e)?s:-1).filter(s=>s>=0);
        const o={n:0,acc:true,one:true,ap:true,drop:true,len:true,kept:true};
        for(let h=1;h<400;h++)for(const p of ['bass','chank','lead']){
          const A=Array(64).fill(null);
          if(p==='bass')[[16,{tone:'0',len:2,v:1,acc:1}],[19,{tone:'0',len:1,v:.78}],[22,{tone:'5',len:1,v:.78}],[24,{tone:'0',len:2,v:1,acc:1}],[27,{tone:'3',len:4,v:.78}],[31,{ap:'0',dir:-1,len:1,v:.7}]].forEach(([s,e])=>A[s]=e);
          if(p==='chank')[16,19,22,24,27,30].forEach(s=>A[s]={k:'n',up:s%2,v:.9});
          if(p==='lead')[[16,{c:0,len:3,acc:1}],[20,{c:2,len:1}],[22,{c:1,len:6}]].forEach(([s,e])=>A[s]=e);
          const a0=JSON.stringify(A),out=A.slice(),half=h%2;
          if(!ebChange(p,out,1,half,h))continue;
          o.n++;const was=on(p,A,1),now=on(p,out,1);
          if(JSON.stringify(A)!==a0)o.kept=false;
          if(!now.includes(0))o.one=false;
          if(p==='bass'&&(!now.includes(8)||!out[16].acc||!out[24].acc))o.acc=false;
          if(p==='bass'&&!(out[31]&&out[31].ap!=null))o.ap=false;
          if(p!=='bass'&&now.length<was.length)o.drop=false;
          for(let i=0;i<now.length-1;i++)if((out[16+now[i]].len||1)>now[i+1]-now[i])o.len=false;
          if(Math.abs(now.length-was.length)>1||JSON.stringify(now)===JSON.stringify(was))o.one=false}
        return JSON.stringify(o)})()`
      )
    );
    assert.ok(r.n > 900, `a bar with room is changed nearly every time (${r.n} of 1197)`);
    assert.ok(r.kept, 'the written pattern is never edited in place');
    assert.ok(r.one, 'one start moves, comes or goes: the first beat stays and the bar is not the same');
    assert.ok(r.acc && r.ap, 'accents and approach notes stay where they are written');
    assert.ok(r.drop, 'the guitar and the hook never leave a start out');
    assert.ok(r.len, 'no note rings into the next start');
  });

  for (const k of GROOVES)
    t.test(`eight_bars_saved_groove_${k}`, async () => {
      const [old, neu, again, lock, nohook] = await Promise.all([
        bars(k, 'EIGHT_OLD=true'),
        bars(k, ''),
        bars(k, ''),
        bars(k, "S.players.bass.lock=true;S.players.lead.lock=true"),
        bars(k, 'EB_HOOK=false')
      ]);
      let changed = 0;
      for (const p of ['bass', 'keys', 'chank', 'lead']) {
        assert.ok(neu[p + 'Kept'], `${k} ${p}: the written pattern is not edited`);
        assert.deepEqual(neu[p], again[p], `${k} ${p}: the same on every run`);
        assert.deepEqual(neu[p].slice(0, 8), neu[p].slice(8), `${k} ${p}: the same on every pass of the eight bars`);
        for (let bar = 0; bar < 8; bar++) {
          const b = bar % 4,
            same = neu[p][bar] === old[p][bar];
          if (b === 0 || b === 3) assert.ok(same, `${k} ${p} bar ${bar + 1}: bars 1, 4, 5, 8 are not touched`);
          else if (!same) {
            changed++;
            const a = old[p][bar].split(',').filter(Boolean),
              n = neu[p][bar].split(',').filter(Boolean),
              diff = a.filter(s => !n.includes(s)).length + n.filter(s => !a.includes(s)).length;
            assert.ok(diff <= 4, `${k} ${p} bar ${bar + 1}: a small change (${diff} steps differ)`);
            if (p === 'lead' || p === 'chank') assert.ok(n.length >= a.length, `${k} ${p} bar ${bar + 1}: nothing left out`);
            if (p === 'lead') assert.ok(bar >= 4, `${k}: the hook's first four bars play as written`);
          }
        }
        assert.deepEqual(old[p].slice(0, 3), old[p + 'W'].slice(0, 3), `${k} ${p}: EIGHT_OLD = the bars as written`);
      }
      assert.ok(changed >= 2, `${k}: the groove varies (${changed} part-bars changed)`);
      for (const p of ['bass', 'lead'])
        for (const bar of [1, 2, 5, 6]) assert.equal(lock[p][bar], neu[p + 'W'][bar % 4], `${k}: a locked ${p} plays bar ${bar + 1} as written`);
      assert.deepEqual(nohook.lead, old.lead, `${k}: EB_HOOK = false leaves the hook as written`);
      assert.deepEqual(nohook.bass, neu.bass, `${k}: and the other parts keep their changes`);
    });
}
