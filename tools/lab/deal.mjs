#!/usr/bin/env node
/* GROOVE LAB — deal N grooves the way a user picks (random Sound World + pack, a random card of the dealt
   four per layer, seeded), plan 8 bars note-for-note in Node (PLAN_ONLY: no browser, no audio), and write the
   notes for measurement. Each groove gets a fresh app, so a groove depends only on its seed.

     node tools/lab/deal.mjs --n=1000 [--seed0=1000] [--pre='JS run before dealing, e.g. STRPASS_OLD=true'] > out.json
   --post='JS run after dealing, before the plan' judges the same cards under another setting, e.g. domSoftSet('six').
   The walk step moves with each deal, as in the app (the dealer's reached() terms); --oldwalk = the lab deals
   before 2026-12-18, which left it at 0.

   Row per note: [part, step (fractional 16ths from the loop start), len (16ths), midi, vel, chordIndex, chordPcs].
   kick/snare/clap and hats are captured too (parts 'kick', 'snare', 'drums'). */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const ORDER = (arg('order') || 'drums,bass,keys,chank,perc,lead,hstr').split(',') /* deal order, e.g. --order=drums,bass,lead,keys,chank,perc,hstr with --pre='REACH_ALL=true' so every chosen part counts (hook-first test, 2026-12-19) */;
const N = +(arg('n') || 100), SEED0 = +(arg('seed0') || 1000), PRE = arg('pre') || '', POST = arg('post') || '', OLDWALK = process.argv.includes('--oldwalk');
const JS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES[Math.floor(Math.random()*STYLES.length)];pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={};const ORD=${JSON.stringify(ORDER)},done=new Set();for(const q of ORD){${OLDWALK?'':'S.walk.step=Math.min(...ORD.filter(p=>!done.has(p)).map(p=>WALK.indexOf(p)));'}done.add(q);const D=dealPass(q);const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  S.walk.step=WALK.length-1;${OLDWALK?'S.walk.step=0;':''}
  ${POST};try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;const d=sd(),cap=[],keep=MT,kk=kick,sn=snare,cl=clap;
  MT=(p,t,m,len,vel)=>{const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),Math.round((vel??1)*100)/100,ci,ct]);return keep(p,t,m,len,vel)};
  kick=(t,v,g)=>{cap.push(['kick',Math.round(t/d*100)/100,1,36,v??1,0,[]]);return kk(t,v,g)};snare=(t,v)=>{cap.push(['snare',Math.round(t/d*100)/100,1,38,v??1,0,[]]);return sn(t,v)};clap=(t,v,p)=>{cap.push(['snare',Math.round(t/d*100)/100,1,39,v??1,0,[]]);return cl(t,v,p)};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep;kick=kk;snare=sn;clap=cl}
  const t0=0;return JSON.stringify({seed:${seed},err,version:VERSION,world:S.world,pack:S.pack,col:chordColour(),slots:S.slots,ch:CH.map(c=>[(S.key+c.off)%12,c.t]),bpm:S.bpm,key:S.key,scale:SCALE.map(q=>(q+S.key)%12),titles,cur:Object.fromEntries(Object.entries(S.walk.cur||{}).map(([k,v])=>[k,!!(v&&v.title)])),hook:(()=>{const P=S.players.lead||{},f=P.spec||{};return{kind:f.kind||S.hookKind||null,grown:f.grown?1:0,flav:f.grownFlav??null,made:f.made||f.from||null,snd:P.snd||null,keys:Object.keys(f)}})(),notes:cap})})()`;
const out = [];
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  out.push(JSON.parse(evalIn(app, JS(SEED0 + i * 7919))));
}
fs.writeSync(1, JSON.stringify(out));
process.exit(0);
