#!/usr/bin/env node
/* RECORD FIT stage 4 step 3: find TODAY seeds for the rfredeal items. For one part (--part=bass|keys|chank|hstr),
   scan (pack, seed) pairs through the real tnSetup: side 0 judged, side 1 blind. A seed serves when the two
   sides' cards for the part differ, every other part's card is the same, and every part sounds on both sides.
     node tools/lab/rfredeal-find.mjs --part=bass [--packs=philly,paris] [--n=40] */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const PART = arg('part') || 'bass';
const PACKS = (arg('packs') || 'philly,paris').split(',');
const N = +(arg('n') || 40),
  SEED0 = +(arg('seed0') || 1);
const app = await loadWholeApp();
const r = JSON.parse(
  evalIn(
    app,
    `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
  const titles=()=>{const o={};for(const q of ['drums','perc','bass','keys','chank','lead','hstr'])o[q]=(S.walk.cur[q]||{}).title||null;return o};
  const emp=s=>Object.keys(s.players).filter(p=>!(s.players[p].pat||[]).some(Boolean));
  const out=[];
  for(const pk of ${JSON.stringify(PACKS)})for(let seed=${SEED0};seed<${SEED0}+${N};seed++){
    const it={id:'find-${PART}-'+pk+'-'+seed,kind:'rfredeal',part:'${PART}',sides:[true,false],seed,pack:pk,g:'RECORD FIT',t:'',q:''};
    const side=sd=>{TN={side:sd,cur:null};tnSetup(it);return {t:titles(),snap:snapshot(),w:S.world}};
    let on,off;try{on=side(0);off=side(1)}catch(e){continue}
    if(on.t['${PART}']===off.t['${PART}'])continue;
    if(!Object.keys(on.t).every(q=>q==='${PART}'||on.t[q]===off.t[q]))continue;
    if(emp(on.snap).length||emp(off.snap).length)continue;
    out.push({pack:pk,seed,world:on.w,blind:off.t['${PART}'],judged:on.t['${PART}']});
    if(out.length>=3)break;
  }
  return JSON.stringify(out)})()`
  )
);
console.log(JSON.stringify({ part: PART, found: r }, null, 1));
process.exit(0);
