#!/usr/bin/env node
/* HOOK SURPRISE CHECK (2026-12-19): the played hook line of both sides of TODAY items, through each item's own path
   (tnSetup + tnApply, as the sheet plays them), 8 bars note for note. One JSON line per item:
   {id, kind, sides: [{label, notes: [[step, len, midi]]}]}. Plain Node.
     node tools/lab/hook_pairs.mjs hookgen- shape- rfhook- > /tmp/hookpairs.jsonl */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const pre = process.argv.slice(2);
const app0 = await loadWholeApp();
const ids = JSON.parse(evalIn(app0, `JSON.stringify(TODAY.filter(x=>${JSON.stringify(pre)}.some(p=>x.id.startsWith(p))).map(x=>x.id))`));
for (const id of ids) {
  const app = await loadWholeApp();
  const r = evalIn(app, `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const x=TODAY.find(q=>q.id===${JSON.stringify(id)});const sides=[];
    for(let k=0;k<x.sides.length;k++){let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
      TN={side:k,cur:null,lineIx:0};let err=null;try{tnSetup(x);tnApply(x,k)}catch(e){err=String(e).slice(0,100)}
      rs=4242;S.walk.step=WALK.length-1;const d=sd(),cap=[],keep=MT;
      MT=(p,t,m,len,vel)=>{if(p==='lead')for(const q of (Array.isArray(m)?m:[m]))if(isFinite(q))cap.push([Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(q)]);return keep(p,t,m,len,vel)};
      try{buildChordTrack();PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=err||String(e).slice(0,100)}finally{MT=keep}
      sides.push({label:tnSide(x,k),err,scale:SCALE.map(q=>(q+S.key)%12),notes:cap});tnResetAB()}
    return JSON.stringify({id:x.id,kind:x.kind,sides})})()`);
  process.stdout.write(r + '\n');
}
process.exit(0);
