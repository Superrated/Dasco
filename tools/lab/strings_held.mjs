#!/usr/bin/env node
/* STRINGS HELD OVER A CHANGE, judged by the one legality law (plan of attack stage 2: "strings held over a change
   <= 1% of held notes"). Deals like deal.mjs (same seeds, same JS), taps every strings note with its emission path,
   and for every strings note held >= 2 steps finds the first step the chord track (chordAt) changes under it:
     strict  — its pitch class is not a chord tone (chordNotes) of the new chord (midimix.py's rule)
     verdict — what legal() says there: spelled / colour / illegal, and whether the step is in the flourish turn
               window (where the strings keep the bar's chord by design, TURN SEAM FIX 2)
     node tools/lab/strings_held.mjs --n=1000 [--seed0=1000] [--pre='STRPASS_OLD=true'] > held.json
   The summary goes to stderr. midimix/beforeafter read the chord from each note's attack (S.ciNow), which goes
   stale for notes logged ahead of their step (the chord pass logs whole intervals); this reads the track itself. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 100), SEED0 = +(arg('seed0') || 1000), PRE = arg('pre') || '';
const JS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;const d=sd(),cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{if(p==='hstr'){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];
    const stk=(new Error().stack||'').split('\\n').slice(2,8).map(l=>((l.match(/at (?:Object\\.)?([\\w$.<>]+)/)||[])[1]||'?')).filter(x=>x!=='?').join('<');
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ci,ct,stk])}return keep(p,t,m,len,vel)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
  const out=[];
  for(const [s0,ln,m,ci,ct,stk] of cap){const a=Math.round(s0),e=Math.round(s0+ln);if(e-a<2||!ct.length)continue;
    let rec={held:1,stk,m,a,e,ci};
    for(let s=a+1;s<Math.min(128,e);s++){const cs=chordAt(s);const ci2=cs&&cs.ci; const ct2=CH[ci2]?chordNotes(ci2,0,true).map(x=>((x%12)+12)%12):null;
      if(ct2&&ct2.join()!==ct.join()){rec.chg=s;rec.over=!ct2.includes(((m%12)+12)%12);rec.v=hpassIn(spassEntry(s),m);rec.vt=hpassIn(cs,m);rec.win=hpassWindow(s);rec.ci2=ci2;break}}
    out.push(rec)}
  return JSON.stringify({seed:${seed},err,world:S.world,titles,strfOn:typeof strfOn==='function'?strfOn():null,fm:followMode('hstr'),may:mayAlterPat('hstr'),recs:out})})()`;
const out = [];
for (let i = 0; i < N; i++) { const app = await loadWholeApp(); out.push(JSON.parse(evalIn(app, JS(SEED0 + i * 7919)))); }
fs.writeSync(1, JSON.stringify(out));
let held = 0;
const C = {};
for (const g of out)
  for (const r of g.recs) {
    held++;
    if (!r.over) continue;
    const k = r.v + (r.win ? ' (turn window)' : '');
    C.strict = (C.strict || 0) + 1;
    C[k] = (C[k] || 0) + 1;
  }
const pc = x => ((100 * (x || 0)) / held).toFixed(2) + '%';
process.stderr.write(`${out.length} grooves, ${held} held strings notes\n` +
  Object.entries(C).sort().map(([k, v]) => `  ${k.padEnd(24)} ${String(v).padStart(5)}  ${pc(v)}`).join('\n') +
  `\n  illegal, any             ${String((C.illegal || 0) + (C['illegal (turn window)'] || 0)).padStart(5)}  ${pc((C.illegal || 0) + (C['illegal (turn window)'] || 0))}\n`);
process.exit(0);
