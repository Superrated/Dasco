#!/usr/bin/env node
/* HOW MUCH DOES IT REPEAT (roadmap phase 3, 2026-12-24): play like a user, G grooves in a row in ONE app (the session memory counts), a random card of the four
   per layer, style changed every third groove. Writes one line per pick: session, groove, part, title, sub, sound, plus the four titles offered.
     node tools/lab/session.mjs --s=10 --g=12 [--seed0=1] [--pre='JS'] > out.json      then: python3 tools/lab/session.py out.json [after.json] */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d;
const NS = +arg('s', 10), NG = +arg('g', 12), SEED0 = +arg('seed0', 1), PRE = arg('pre', '');
const out = [];
for (let s = 0; s < NS; s++) {
  const app = await loadWholeApp();
  out.push(...JSON.parse(evalIn(app, `(()=>{NOTE_ONLY=true;let sd0=${SEED0 * 7919 + s * 104729};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;${PRE};const R=[];let st=null;
    for(let g=0;g<${NG};g++){newLoop(false);if(!st||g%3===0)st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});if(st.packs&&st.packs.length)try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}
      const ORD=WALK.filter(p=>PL.includes(p));for(const p of ORD){S.walk.step=WALK.indexOf(p);const C=dealPass(p),c=C[Math.floor(Math.random()*Math.min(4,C.length))];const four=C.slice(0,4).map(x=>x.title);applyCard(c);R.push([${s},g,p,c.title,c.sub,c.snd,four,S.world,C.slice(0,4).map(x=>+(x._fit||0).toFixed(3))])}
      S.walk.step=WALK.length-1}return JSON.stringify(R)})()`)));
}
fs.writeSync(1, JSON.stringify(out));
process.exit(0);
