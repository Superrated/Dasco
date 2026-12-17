#!/usr/bin/env node
/* THE BASS, judged by the one legality law (the bass migration's lab gate). Deals like deal.mjs (same seeds, same
   JS), taps every bass note with its class (the pass's gates, read from bassNote's options), and judges the pitch that SOUNDS at every step it rings against
   the chord track (legal(): spelled / colour / illegal):
     atk   — the verdict at its attack step (and against the NEXT chord: a pushed note or an approach belongs there)
     held  — the first later step where it rings illegal (a note held over a change), with the turn window apart
     node tools/lab/bass_legal.mjs --n=200 [--seed0=1000] [--pre='BASSPASS_OLD=true'] > bass.json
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
  NOTE_ONLY=true;const d=sd(),cap=[],keep=MT,keepB=bassNote;let cls='?';
  /* the class of each emission, read from bassNote's own options — the pass's gates, restated for the count */
  bassNote=(t,m,len,o)=>{const q=o||{},s=KPASSCTX?KPASSCTX.v:0,bar=Math.floor(s/16);
    cls=q.raw?'device':q.ghost?'ghost':(q.ap!=null||q.ln||q.lnTo!=null)?'approach':(bassPedalBar(bar)||(s%16>=12&&bassPedalBar(bar+1)))?'pedal':(q.len!=null&&q.len<=1)?'short':'long';
    try{return keepB(t,m,len,o)}finally{cls='?'}};
  MT=(p,t,m,len,vel)=>{if(p==='bass'){
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),cls,Math.round((vel??1)*100)/100])}return keep(p,t,m,len,vel)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep;bassNote=keepB}
  const out=[];
  for(const [s0,ln,m,stk,vel] of cap){const a=Math.round(s0),e=Math.max(a+1,Math.ceil(s0+ln-0.25));
    const rec={m,a,ln,stk,vel,ci:chordAt(a).ci,atk:hpassIn(chordAt(a),m),win:hpassWindow(a)};
    let nx=null;for(let s=a+1;s<=a+16;s++){if(chordAt(s).ci!==chordAt(a).ci){nx=s;break}}
    if(nx!=null){rec.nx=nx-a;rec.atkNext=hpassIn(chordAt(nx),m)}
    for(let s=a+1;s<e;s++){if(hpassIn(chordAt(s),m)==='illegal'){rec.held=s-a;rec.heldWin=hpassWindow(s);rec.heldChg=chordAt(s).ci!==chordAt(a).ci;break}}
    out.push(rec)}
  return JSON.stringify({seed:${seed},err,world:S.world,titles,style:bassStyle(),fm:followMode('bass'),may:mayAlterPat('bass'),recs:out})})()`;
const out = [];
for (let i = 0; i < N; i++) { const app = await loadWholeApp(); out.push(JSON.parse(evalIn(app, JS(SEED0 + i * 7919)))); }
fs.writeSync(1, JSON.stringify(out));
const C = {};
for (const g of out)
  for (const r of g.recs) {
    const c = (C[r.stk] = C[r.stk] || { n: 0, atk: 0, push: 0, win: 0, held: 0 });
    c.n++;
    if (r.atk === 'illegal') {
      if (r.atkNext && r.atkNext !== 'illegal' && r.nx <= 2) c.push++;
      else if (r.win) c.win++;
      else c.atk++;
    } else if (r.held != null && !r.heldWin) c.held++;
  }
const tot = Object.values(C).reduce((a, c) => a + c.n, 0);
process.stderr.write(`${out.length} grooves, ${tot} bass notes. Per class: notes | illegal at the attack | pushed (legal in the chord 1-2 steps on) | illegal only in the turn window | rings illegal after a legal attack\n` +
  ['long', 'short', 'approach', 'device', 'pedal', 'ghost', '?'].filter(k => C[k]).map(k => `  ${k.padEnd(9)} ${String(C[k].n).padStart(6)} | ${String(C[k].atk).padStart(4)} | ${String(C[k].push).padStart(4)} | ${String(C[k].win).padStart(4)} | ${String(C[k].held).padStart(4)}`).join('\n') +
  `\n  long = the notes the pass may move; short = one-step figure tones (free); approach / device / pedal / ghost = gated by design\n`);
process.exit(0);
