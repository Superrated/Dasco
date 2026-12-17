#!/usr/bin/env node
/* THE GUITAR, judged by the one legality law (the guitar migration's lab gate). Deals like deal.mjs (same seeds,
   same JS), taps every guitar tone with its class (the stroke kind chankHit was called with, and where from), and
   judges the pitch that SOUNDS at every step it rings against the chord track (legal(): spelled / colour / illegal):
     atk   — illegal at its attack step; "pushed" = legal in the chord that arrives within two steps
     held  — legal at its attack, illegal at a later step it still rings on (a ring held over a change)
     node tools/lab/gtr_legal.mjs --n=200 [--seed0=1000] [--pre='GTRPASS_OLD=true'] > gtr.json
   The summary goes to stderr. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 100), SEED0 = +(arg('seed0') || 1000), PRE = arg('pre') || '';
const JS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;const d=sd(),cap=[],keep=MT,keepC=chankHit;let cls='?';
  chankHit=(t,notes,kind,up,vel,len,o)=>{
    const stk=(new Error().stack||'').split('\\n').slice(2,5).map(l=>((l.match(/at (?:Object\\.)?([\\w$.<>]+)/)||[])[1]||'?')).join('<');
    const src=/bandHit/.test(stk)?'bandhit':/synAnswer|synStep/.test(stk)?'answer':/^fl|<fl|flour/i.test(stk)?'flourish':/^bass/.test(stk)?'double':'line';
    cls=src!=='line'?src:(kind==='l'?'linenote':(kind==='R'||kind==='r'||kind===true)?'ring':kind==='n'?'pop':'chop');
    try{return keepC(t,notes,kind,up,vel,len,o)}finally{cls='?'}};
  MT=(p,t,m,len,vel)=>{if(p==='chank'){
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),cls])}return keep(p,t,m,len,vel)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep;chankHit=keepC}
  const out=[];
  for(const [s0,ln,m,c] of cap){const a=Math.round(s0),e=Math.max(a+1,Math.ceil(s0+ln-0.25));
    const rec={m,a,ln,c,ci:chordAt(a).ci,atk:hpassIn(chordAt(a),m),win:hpassWindow(a)};
    let nx=null;for(let s=a+1;s<=a+2;s++){if(chordAt(s).ci!==chordAt(a).ci){nx=s;break}}
    if(nx!=null){rec.nx=nx-a;rec.atkNext=hpassIn(chordAt(nx),m)}
    for(let s=a+1;s<e;s++){if(hpassIn(chordAt(s),m)==='illegal'){rec.held=s-a;rec.heldWin=hpassWindow(s);break}}
    out.push(rec)}
  return JSON.stringify({seed:${seed},err,world:S.world,titles,gf:gtrFollows(),shape:S.gtrShape||null,dbl:!!S.gtrDbl,may:mayAlterPat('chank'),recs:out})})()`;
const out = [];
for (let i = 0; i < N; i++) { const app = await loadWholeApp(); out.push(JSON.parse(evalIn(app, JS(SEED0 + i * 7919)))); }
fs.writeSync(1, JSON.stringify(out));
const C = {};
for (const g of out)
  for (const r of g.recs) {
    const c = (C[r.c] = C[r.c] || { n: 0, atk: 0, push: 0, win: 0, held: 0 });
    c.n++;
    if (r.atk === 'illegal') {
      if (r.atkNext && r.atkNext !== 'illegal') c.push++;
      else if (r.win) c.win++;
      else c.atk++;
    } else if (r.held != null && !r.heldWin) c.held++;
  }
const tot = Object.values(C).reduce((a, c) => a + c.n, 0);
process.stderr.write(`${out.length} grooves, ${tot} guitar tones. Per class: tones | illegal at the attack | pushed (legal in the chord 1-2 steps on) | illegal only in the turn window | rings illegal after a legal attack\n` +
  Object.keys(C).sort().map(k => `  ${k.padEnd(9)} ${String(C[k].n).padStart(6)} | ${String(C[k].atk).padStart(4)} | ${String(C[k].push).padStart(4)} | ${String(C[k].win).padStart(4)} | ${String(C[k].held).padStart(4)}`).join('\n') +
  `\n  chop = muted strokes, ring = ringing chords, linenote = single-note figures, pop = one picked note; bandhit / answer / flourish / double = band devices\n`);
process.exit(0);
