#!/usr/bin/env node
/* THE HOOK GENERATOR, stage 1 step 4 (planning): every candidate card, and every dealable library card as the
   baseline, applied over the dealer's own grooves of one Sound World and planned 8 bars note for note (NOTE_ONLY,
   like tools/lab/matrix.mjs, whose context code this follows). Notes only, no audio.

     node tools/hookgen/plan.mjs --world=live --cands=tools/hookgen/out/raw-live.json [--seeds=4] [--portseeds=2] > /tmp/plan-live.jsonl

   Contexts: --seeds dealt grooves in the world's own scale (the faults, the phrase numbers and RECORD FIT read
   these) + --portseeds grooves in every scale (aeolian dorian phrygian harmonic mixolydian ionian: the portability
   test). The candidates are appended to HOOK_LIB inside this run only (never written to data/). One JSON line per
   plan: ctx, port (1 = a scale context), world, scale, scalePcs, hook, lib (1 = a library card), notes [part, step,
   len, midi, ci, chordPcs] (kick and snare as well, for RECORD FIT). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const WORLD = arg('world') || 'live',
  CANDS = JSON.parse(fs.readFileSync(arg('cands'), 'utf8')),
  NS = +(arg('seeds') || 4),
  NP = +(arg('portseeds') || (process.argv.includes('--weighted') ? 4 : 2)),
  SEED0 = +(arg('seed0') || 7100),
  NOLIB = process.argv.includes('--nolib'),
  PRE = arg('pre'), /* JS run just before planning, e.g. --pre='SHAPEFILL_ON=true' (the shape filler, Phase 4b) */
  /* --weighted (SCALE DEAL, Wim 2026-12-20, docs/scale-deal-research-2026-12-20.md): the portability contexts follow the
     deal: only the scales a world deals, each with its weight (the filter weighs the mean by it), --portseeds grooves
     per scale (default 4), and the scale set BEFORE the deal, so the progression is dealt for that scale (the guard). */
  WEIGHTED = process.argv.includes('--weighted');
const SCALE_W = {
  live: { ionian: 35, mixolydian: 25, dorian: 20, aeolian: 20 },
  boogie: { ionian: 15, mixolydian: 25, dorian: 30, aeolian: 30 },
  italo: { ionian: 10, mixolydian: 5, dorian: 15, aeolian: 70 },
  french: { ionian: 25, mixolydian: 5, dorian: 30, aeolian: 40 }
};

const JS = (seed, scale, port) => `(()=>{NOTE_ONLY=true;let sd0=${seed};const R=()=>(sd0=(sd0*16807)%2147483647)/2147483647;Math.random=R;
  newLoop(false);let st=STYLES.find(x=>x.w===${JSON.stringify(WORLD)})||STYLES[0];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(R()*st.packs.length)])}catch(e){}}
  ${WEIGHTED && scale ? `S.scale=${JSON.stringify(scale)};applyScale();` : ''}
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);const c=D[Math.floor(R()*D.length)]||D[0];applyCard(c)}
  S.walk.step=WALK.length-1;
  const natural=S.scale;${scale && !WEIGHTED ? `S.scale=${JSON.stringify(scale)};applyScale();` : ''}
  const d=sd(),PIT=new Set(['bass','keys','chank','lead','hstr']);
  const plan=rs=>{let s1=rs;Math.random=()=>(s1=(s1*16807)%2147483647)/2147483647;
    const cap=[],keep=MT,kk=kick,sn=snare;MT=(p,t,m,len,vel)=>{if(PIT.has(p)){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),ci,ct])}return keep(p,t,m,len,vel)};
    kick=(t,v,g)=>{cap.push(['kick',Math.round(t/d*100)/100,1,36,0,[]]);return kk(t,v,g)};snare=(t,v)=>{cap.push(['snare',Math.round(t/d*100)/100,1,38,0,[]]);return sn(t,v)};
    let err=null;try{try{buildChordTrack()}catch(e){};PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e).slice(0,120)}finally{MT=keep;kick=kk;snare=sn}
    return {err,notes:cap}};
  ${PRE ? PRE + ';' : ''}  const C=${JSON.stringify(CANDS)};const base0=HOOK_LIB.length;C.forEach(H=>{H.tags=[];HOOK_LIB.push(H)});
  const lib=${NOLIB ? '[]' : 'HOOK_LIB.slice(0,base0).map((H,i)=>i).filter(i=>hookDealOk(i)&&!HOOK_LIB[i].shadow&&HOOK_LIB[i].ev.length)'};
  const mkHook=h=>{const c=card('lead',false);const H=HOOK_LIB[h];c.f={kind:'riff',hook:h,hookN:H.n,stay:H.stay?1:0,reshape:H.reshape?1:0,kn:{echo:H.echo??0.2}};
    if(ARP_PRESETS[H.n]){c.f.kind='arp';Object.assign(c.f.kn,arpKn(ARP_PRESETS[H.n]))}c.title=H.n;c.rs=1000+h;return c};
  const base={ctx:${seed}+':'+(${JSON.stringify(scale || 'natural')}),port:${port ? 1 : 0},w:${port && WEIGHTED ? SCALE_W[WORLD][scale] : 1},seed:${seed},world:S.world,pack:S.pack,scale:S.scale,natural,scalePcs:SCALE.map(q=>(q+S.key)%12)};
  const out=[];
  for(const h of lib.concat(C.map((H,k)=>base0+k))){applyCard(mkHook(h));const r=plan(${seed}+h);out.push(JSON.stringify({...base,hook:HOOK_LIB[h].n,lib:h<base0?1:0,err:r.err,notes:r.notes}))}
  return out.join('\\n')})()`;

const scales = ['aeolian', 'dorian', 'phrygian', 'harmonic', 'mixolydian', 'ionian'];
const ctxs = [];
for (let i = 0; i < NS; i++) ctxs.push([SEED0 + i * 7919, null, 0]);
for (let i = 0; i < NP; i++) for (const sc of WEIGHTED ? Object.keys(SCALE_W[WORLD]) : scales) ctxs.push([SEED0 + 500 + i * 7919, sc, 1]);
let k = 0;
for (const [seed, sc, port] of ctxs) {
  const app = await loadWholeApp();
  fs.writeSync(1, evalIn(app, JS(seed, sc, port)) + '\n');
  process.stderr.write(`${WORLD} context ${++k}/${ctxs.length}\n`);
}
process.exit(0);
