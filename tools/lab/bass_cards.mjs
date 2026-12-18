#!/usr/bin/env node
/* EVERY BASS CARD ON ONE RULER (2026-12-18, Wim: "compare current cards with corpus first", before any bass rewrite).
   Each line of BASS_LIB (skipped ones too, marked) is put into the same few dealt grooves per Sound World, everything else
   unchanged, and 8 bars are planned note for note (PLAN_ONLY), so bass_cards.py can measure the line with detail.py and
   interplay.py exactly as a record section is measured.

     node tools/lab/bass_cards.mjs [--k=4] [--worlds=live,boogie,italo,french] > /tmp/bass_cards.json

   Output: [{world, ctx, style, line, deck: 'main'|'ok'|'skip'|'none', title, share (the line's deal share in that world:
   style vote x line pick, the era-default style path left out), notes: rows}], rows in deal.mjs's format. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const args = process.argv.slice(2),
  arg = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3) || d;
const K = +arg('k', 4),
  WORLDS = arg('worlds', 'live,boogie,italo,french').split(',');
const app = await loadWholeApp();
const JS = (w, seed) => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let sd0=${seed};Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  newLoop(false);pickStyle({w:'${w}'});
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);const D=dealPass(q);applyCard(D[0])}
  S.walk.step=WALK.length-1;const out=[];const base=JSON.parse(JSON.stringify(S.walk.cur.bass));
  const d=sd();let cap=[],live=false;const keep=MT,kk=kick;
  MT=(p,t,m,len,vel)=>{if(live){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x),Math.round((vel??1)*100)/100,ci,ct])}return keep(p,t,m,len,vel)};
  kick=(t,v,g)=>{if(live)cap.push(['kick',Math.round(t/d*100)/100,1,36,v??1,0,[]]);return kk(t,v,g)};
  const wf=BASS_WORLD[worldId()]||{},wOf=s=>BASS_STYLE_W[s]*(wf[s]||1),wT=BASS_STYLES.reduce((a,s)=>a+wOf(s),0),T=bassDealT();
  const share=(st,i)=>{const {main,ok}=bassPools(st),sw=P=>P.reduce((a,j)=>a+bassLineW(st,j,T),0),w=bassLineW(st,i,T);
    const m=main.includes(i)&&main.length?0.8*w/sw(main):0,o=ok.includes(i)?(main.length?0.2:1)*w/sw(ok):0;return wOf(st)/wT*(m+o)};
  try{for(const st of BASS_STYLES){const {main,ok}=bassPools(st);
    for(let i=0;i<BASS_LIB[st].length;i++){
      const c={...base,f:{...base.f,style:st,line:i,pedal:BASS_PEDAL[st]?1:0}};delete c.f.runs;delete c.f.slash;
      c.title=BASS_NAMES[st]+' '+(i+1);applyCard(c);try{buildChordTrack()}catch(e){}
      cap=[];live=true;let err=null;
      try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}
      live=false;
      out.push({world:'${w}',ctx:${seed},style:st,line:i,deck:main.includes(i)?'main':ok.includes(i)?'ok':'skip',
        title:c.title,share:share(st,i),err,notes:cap.filter(n=>n[1]>=0&&n[1]<128)})}}}finally{MT=keep;kick=kk}
  return JSON.stringify(out)})()`;
const all = [];
for (const w of WORLDS)
  for (let k = 0; k < K; k++) {
    const app1 = k === 0 && w === WORLDS[0] ? app : await loadWholeApp();
    all.push(...JSON.parse(evalIn(app1, JS(w, 1000 + 7919 * k))));
  }
fs.writeSync(1, JSON.stringify(all));
process.exit(0);
