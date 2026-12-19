#!/usr/bin/env node
/* THE HOOK GENERATOR, stage 2 (choosing the TODAY grooves): every shortlisted candidate (HOOK_GEN, 21b-hook-gen.js) on
   every free fresh groove of its world, through the app's own TODAY path (grooveApply of the frozen groove, then
   hookGenSide: the code the item runs), plus each groove with its dealt hook (side A). 8 bars planned note for note.

     node tools/hookgen/grooves.mjs f33 f34 ... > /tmp/grooves.jsonl
     python3 tools/hookgen/assign.py /tmp/grooves.jsonl > tools/hookgen/out/batch1.json

   One JSON line per plan: grv, world, side ('A' or the candidate's name), notes [part, step, len, midi, ci, chordPcs]. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const GRV = process.argv.slice(2).filter(a => /^f\d+$/.test(a));
const JS = grv => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
  const G=TODAY_GROOVES['${grv}'],w=G.world,out=[];
  const cands=['A'].concat(HOOK_GEN.filter(H=>H.n.startsWith('GEN '+String(w==='french'?'FRENCH':w).toUpperCase()+' ')).map(H=>H.n));
  for(const side of cands){let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
    tnResetAB();grooveApply({s:G,name:'lab'});stop();S.walk.step=WALK.length-1;
    if(side!=='A')hookGenSide({grv:'${grv}',cand:side},true);
    rs=4242;const d=sd(),cap=[],keep=MT,kk=kick,sn=snare,PIT=new Set(['bass','keys','chank','lead','hstr']);
    MT=(p,t,m,len,vel)=>{if(PIT.has(p)){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ci,ct])}return keep(p,t,m,len,vel)};
    kick=(t,v,g)=>{cap.push(['kick',Math.round(t/d*100)/100,1,36,0,[]]);return kk(t,v,g)};snare=(t,v)=>{cap.push(['snare',Math.round(t/d*100)/100,1,38,0,[]]);return sn(t,v)};
    let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e).slice(0,160)}finally{MT=keep;kick=kk;snare=sn}
    out.push(JSON.stringify({grv:'${grv}',world:w,side,err,hstr:(S.players.hstr.spec||{}).fromHook||(S.players.hstr.spec||{}).style||null,scalePcs:SCALE.map(q=>(q+S.key)%12),notes:cap}))}
  return out.join('\\n')})()`;
for (const g of GRV) {
  const app = await loadWholeApp();
  fs.writeSync(1, evalIn(app, JS(g)) + '\n');
  process.stderr.write(`${g}\n`);
}
process.exit(0);
