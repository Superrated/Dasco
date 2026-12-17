#!/usr/bin/env node
/* THE ARRANGER ON SAVED GROOVES — plan each saved groove the way the app does for the audible prototype (arrCapture:
   one warm-up plan, then the real one), arrange it, and write both scores in deal.mjs's row format.
     node tools/lab/arrange_saved.mjs fixtures.json --before=/tmp/a.json --after=/tmp/b.json
   fixtures.json: [{seed, label?, stars?, snap}] (tools/note-faults/fixtures/*.json have this shape). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const file = process.argv.slice(2).find(a => !a.startsWith('--'));
const G = JSON.parse(fs.readFileSync(file, 'utf8')), B = [], A = [];
for (const g of G) {
  const app = await loadWholeApp();
  const r = JSON.parse(evalIn(app, `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
    for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
    grooveApply({s:${JSON.stringify(g.snap)},name:'lab'});stop();rs=4242;
    let err=null,before=[],after=[],st=null;
    try{arrCapture();const sc=arrCapture();const row=n=>[n.p,n.s,n.l,n.m,n.v,0,[]];before=sc.map(row);
      const r=arrangeScore(sc.map(n=>({...n})));after=r.notes.map(row);
      st={moved:r.log.filter(x=>x.to!=null&&x.to!==x.from).length,out:r.log.filter(x=>x.to==null).length,stuck:r.log.filter(x=>x.stuck).length}}catch(e){err=String(e)}
    return JSON.stringify({err,before,after,st,world:S.world,pack:S.pack})})()`));
  const head = { seed: g.seed, label: g.label || '', stars: g.stars, world: r.world, pack: r.pack, err: r.err, st: r.st };
  B.push({ ...head, notes: r.before }); A.push({ ...head, notes: r.after });
}
if (arg('before')) fs.writeFileSync(arg('before'), JSON.stringify(B));
if (arg('after')) fs.writeFileSync(arg('after'), JSON.stringify(A));
process.stderr.write(`${G.length} saved grooves arranged; errors ${A.filter(g => g.err).length}\n`);
process.exit(0);
