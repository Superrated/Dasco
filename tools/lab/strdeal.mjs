#!/usr/bin/env node
/* THE STRINGS STEP AS DEALT (2026-12-17): per seed a groove is dealt up to the hook (a random card of the four per
   step, like deal.mjs), then the strings step is dealt and EACH of its four cards is planned over that groove.
   One JSON line per card: seed, world, hook, str (title), slot, avoided (the pair is on the hook's avoid list),
   notes [part, step, len, midi, ci, chordPcs], band [step, len] (the strings notes the band plays with any
   strings card) — the shape tools/lab/pairtime.py reads.

     node tools/lab/strdeal.mjs --n=200 [--seed0=7000] [--pre='PAIRAVOID_OLD=false;HOOKSTR_OLD=false'] | python3 tools/lab/pairtime.py > out.jsonl

   --pre runs before the strings step is dealt (the groove up to the hook is the same on both sides of an A/B). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 100), SEED0 = +(arg('seed0') || 7000), PRE = arg('pre') || '';
const JS = seed => `(()=>{NOTE_ONLY=true;let sd0=${seed};const R=()=>(sd0=(sd0*16807)%2147483647)/2147483647;Math.random=R;
  newLoop(false);const st=STYLES[Math.floor(R()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(R()*st.packs.length)])}catch(e){}}
  for(const q of ['drums','bass','keys','chank','perc','lead']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[Math.floor(R()*D.length)]||D[0])}
  S.walk.step=WALK.indexOf('hstr');
  ${PRE};let s2=${seed}+77;Math.random=()=>(s2=(s2*16807)%2147483647)/2147483647;
  const D=dealPass('hstr'),d=sd(),PIT=new Set(['bass','keys','chank','lead','hstr']),H=hookOf(S.players.lead.spec);
  const plan=rs=>{let s1=rs;Math.random=()=>(s1=(s1*16807)%2147483647)/2147483647;
    const cap=[],keep=MT;MT=(p,t,m,len,vel)=>{if(PIT.has(p)){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ci,ct])}return keep(p,t,m,len,vel)};
    let err=null;try{try{buildChordTrack()}catch(e){};PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e).slice(0,120)}finally{MT=keep}
    return {err,notes:cap}};
  S.walk.step=WALK.length-1;const P0=S.players.hstr;P0.pat=Array(64).fill(null);P0.patB=Array(64).fill(null);P0.kept=true;dropCache('hstr');const band=plan(${seed}+1).notes.filter(n=>n[0]==='hstr').map(n=>[n[1],n[2]]);
  const out=[];D.forEach((c,i)=>{if(!c||!c.f)return;applyCard(c);const r=plan(${seed}+1);
    out.push({seed:${seed},world:S.world,hook:S.players.lead.spec.grown?'GROWN':(H?H.n:(S.players.lead.spec.kind||'?')),str:c.title,slot:i,
      avoided:!!(H&&H.av&&c.f.style&&H.av.includes(c.f.style)),err:r.err,notes:r.notes,band})});
  return out.map(x=>JSON.stringify(x)).join('\\n')})()`;
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  fs.writeSync(1, evalIn(app, JS(SEED0 + i * 7919)) + '\n');
}
process.exit(0);
