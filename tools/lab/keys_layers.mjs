#!/usr/bin/env node
/* KEYS LAYERS (chords batch 2, stage A, 2026-12-19): where do the keys' hits and the bar anchor (step 0) get lost?
   Deals like deal.mjs (a random pack of the given world, a random card of the dealt four per layer, seeded), then
   records the chords layer at every stage of its path, 8 bars (128 16ths):
     written  the dealt card's rhythm string (keysRhy / own), tiled
     raw      GEN.keys run again on the player's seed (the density gate: d < 0.35 keeps steps 2/6 of each 8 only)
     shaped   SHAPE.keys on raw (the card's BUSY / PUSH / CHOP knobs)
     gen      the stored pattern S.players.keys.pat (after balance(): with more than 4 busy parts the keys keep only
              steps 0/4/8/12 and 6/14)
     fit      patFor('keys','A'): fitPass + ansFit (the drum fit, the busy-pattern trim)
     xpat     what the sequencer reads when PLAY.keys runs (shapePatPass: talk map, phrase-end owner, eight bars,
              lock pass, glue pushes) -- plus the steps PLAY.keys was not called (x.on false: band hit, room for a fill)
     played   the MT note log of part 'keys' (group = onsets within 0.24 16ths), with the reason a written step did
              not sound, read from the same conditions PLAY.keys tests (room for the hook, energy, pushed, turn, tog)
   plus the whole library per sound (keysAll + KEYS_HELD), unweighted.

     node tools/lab/keys_layers.mjs --world=live --n=200 [--seed0=1000] [--pre='FLAG=true'] > out.json
     python3 tools/lab/keys_layers.py out*.json */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const N = +(arg('n') || 50), SEED0 = +(arg('seed0') || 1000), PRE = arg('pre') || '', WORLD = arg('world') || 'live';
const ORDER = 'drums,bass,keys,chank,perc,lead,hstr'.split(',');
const JS = seed => `(()=>{NOTE_ONLY=true;${PRE};let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);const st=STYLES.find(s=>s.w===${JSON.stringify(WORLD)});pickStyle({w:st.w});
  if(st.packs&&st.packs.length>1){try{setPack(st.packs[Math.floor(Math.random()*st.packs.length)])}catch(e){}}
  const titles={},ORD=${JSON.stringify(ORDER)},done=new Set();let bedOffer=0,keysOffer=[];
  for(const q of ORD){S.walk.step=Math.min(...ORD.filter(p=>!done.has(p)).map(p=>WALK.indexOf(p)));done.add(q);const D=dealPass(q);
    if(q==='keys')keysOffer=D.map(c=>({t:c.title,snd:c.snd,bed:typeof bedOf==='function'&&bedOf(c)?1:0}));
    const c=D[Math.floor(Math.random()*D.length)]||D[0];titles[q]=c&&(c.title||c.name);applyCard(c)}
  S.walk.step=WALK.length-1;try{buildChordTrack()}catch(e){}
  NOTE_ONLY=true;const d=sd(),P=S.players.keys,sp=P.spec||{},kk=keysKind();
  const hitStr=(L,len)=>{const o=[];for(let s=0;s<len;s++){const c=L[s%L.length];o.push(c&&c!=='.'&&c!==' '?1:0)}return o};
  let written=null;try{written=sp.own?hitStr(sp.own,128):sp.l!=null?hitStr(keysRhy(kk,sp.l),128):null}catch(e){}
  const tile=(A,len)=>{const o=[];for(let s=0;s<len;s++){const e=A&&A.length?A[s%A.length]:null;o.push(e&&typeof e==='object'&&Object.keys(e).length?[1,+(e.len||1)]:0)}return o};
  let raw=null,shaped=null;try{const R=GEN.keys(S.seed,P.dens,rng(P.rs));raw=tile(R,128);shaped=tile(SHAPE.keys&&!SUSTAIN.has(kk)&&!sp.own?SHAPE.keys(R,0):R,128)}catch(e){raw=String(e)}
  const gen=tile(P.pat,128);let fit=null;try{fit=tile(patFor('keys','A'),128)}catch(e){}
  const cap=[],xp=[],keep=MT,pk=PLAY.keys;let CUR=null;
  MT=(p,t,m,len,vel)=>{if(p==='keys'){for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),CUR?CUR[0]:-1,CUR?CUR[1]:-1])}return keep(p,t,m,len,vel)};
  /* the steps PLAY.keys was not even called on, while the keys are chosen: wrap x.on through the step loop */
  PLAY.keys=x=>{const e=x.pat('keys')[x.s],ex=e&&typeof e==='object'&&Object.keys(e).length?1:0,n0=cap.length;
    const own=!!(sp.own),mel=typeof synMelody==='function'?!!synMelody(x):false,en=S.synE??1,pushed=S.pushed===x.bar,tog=typeof togOn==='function'&&togOn(x);
    CUR=[x.bar,x.bs];try{pk(x)}finally{CUR=null}
    xp.push([x.bar,x.bs,ex,cap.length>n0?1:0,own?1:0,mel?1:0,Math.round(en*100)/100,pushed?1:0,tog?1:0,x.turn?1:0,e&&e.gpush?1:0])};
  let err=null;try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep;PLAY.keys=pk}
  return JSON.stringify({seed:${seed},err,world:S.world,pack:S.pack,kk,sus:SUSTAIN.has(kk)?1:0,own:sp.own?1:0,held:sp.heldN!=null?1:0,l:sp.l??null,dens:P.dens,title:titles.keys,busy:kn('keys','busy',0.5),push:kn('keys','push',0),chop:kn('keys','chop',0),raw,shaped,keysOffer,written,gen,fit,xp,played:cap})})()`;
const LIB = `(()=>{const o={};const kinds=new Set(Object.keys(KEYS_LIB).concat(Object.keys(KEYS_NEW||{})));
  for(const k of kinds){const skip=KEYS_SKIP[k]||[];o[k]=keysAll(k).filter((_,i)=>!skip.includes(i))}
  o.__held=(KEYS_HELD||[]).map(h=>h.own);return JSON.stringify(o)})()`;
const out = [];
let lib = null;
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  if (!lib) lib = JSON.parse(evalIn(app, LIB));
  out.push(JSON.parse(evalIn(app, JS(SEED0 + i * 7919))));
}
fs.writeSync(1, JSON.stringify({ world: WORLD, pre: PRE, lib, grooves: out }));
process.exit(0);
