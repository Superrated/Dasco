#!/usr/bin/env node
/* FINISHED STUDY: the library as it was and bassPatSet were removed 2026-12-20 (CLEANUP); run it on a checkout from
   before that (git log -- data/patterns.json).
   EVERY BASS LINE IN EVERY SCALE AND PROGRESSION (bass card lane, 2026-12-18; Wim's rule: every card must sound good in all
   scales and chord progressions). Each BASS_LIB line (both libraries: as it was, BASSPAT_OLD = true, and as rewritten) is
   put on a fixed drums + bass bed in each of the six scales over several progressions per world (dealt the way the chord
   cards deal them, vibePick), planned for 8 bars, and every bass note that SOUNDS is judged by the one legality law
   (hpassIn against the chord track: spelled / colour / illegal), at its attack and wherever it rings on.

     node tools/lab/bass_port.mjs [--progs=4] [--only=chic,funk] > /tmp/bass_port.json

   Summary on stderr: per style, old vs new, held notes / illegal at the attack (not pushed) / ringing illegal after a legal
   attack, and the lines that got worse. Approaches, ghosts and devices are gated by design and one-step figure tones are
   free (the bass pass's classes, as in bass_legal.mjs), so only the notes that hold are judged. A line is portable when it adds no illegal notes over the old one. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d;
const PROGS = +arg('progs', 4),
  ONLY = arg('only', '');
const JS = old => `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';let sd0=4242;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
  const res=[];const d=sd();
  for(const w of ['live','italo','french']){
    bassPatSet(true);newLoop(false);pickStyle({w}); /* the bed and the progressions are dealt the same way on both sides */
    S.walk.step=WALK.indexOf('drums');applyCard(dealPass('drums')[0]);
    S.walk.step=WALK.indexOf('bass');const base=dealPass('bass')[0];applyCard(base);
    const progs=[];for(let k=0;k<${PROGS};k++){const v=vibePick();progs.push(v.c.slice())}
    bassPatSet(${old});
    for(const sc of Object.keys(SCALES)){
      S.scale=sc;try{applyScale()}catch(e){}
      for(const pr of progs){
        S.slots=pr.slice();S.walk.cur.keys={p:'keys',f:{chords:pr.slice()}};
        for(const st of BASS_STYLES){if(${JSON.stringify(ONLY)}&&!${JSON.stringify(ONLY)}.split(',').includes(st))continue;
          const {ok}=bassPools(st);
          for(const i of ok){
            sd0=1+((i*7919+st.length*104729+sc.length*13+pr.join('').length*977+w.length*31)%2147483646); /* the same dice for a line on both sides */
            const c={...base,f:{...base.f,style:st,line:i,pedal:BASS_PEDAL[st]?1:0}};delete c.f.runs;delete c.f.slash;applyCard(c);
            try{buildChordTrack()}catch(e){}
            /* the class of each note, read from bassNote's options as tools/lab/bass_legal.mjs does: approaches, ghosts and
               devices are gated by design and one-step figure tones are free, so only the notes that hold (long) are judged */
            let cls='?';const cap=[],keep=MT,keepB=bassNote;
            bassNote=(t,m,len,o)=>{const q=o||{};cls=q.raw?'device':q.ghost?'ghost':(q.ap!=null||q.ln||q.lnTo!=null)?'approach':(q.len!=null&&q.len<=1)?'short':'long';try{return keepB(t,m,len,o)}finally{cls='?'}};
            MT=(p,t,m,len,vel)=>{if(p==='bass')for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([t/d,(len||0.2)/d,Math.round(x),cls]);return keep(p,t,m,len,vel)};
            try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){}finally{MT=keep;bassNote=keepB}
            let n=0,atk=0,held=0,sn=0,sx=0;
            for(const [s0,ln,m,c] of cap){const a=Math.round(s0);if(a<0||a>=128)continue;
              if(c==='short'){sn++;if(hpassIn(chordAt(a),m)==='illegal')sx++;continue}
              if(c!=='long')continue;n++;const e=Math.max(a+1,Math.ceil(s0+ln-0.25));
              if(hpassIn(chordAt(a),m)==='illegal'){
                /* a pushed note or approach belongs to the next chord: legal there within 2 steps is fine */
                let ok2=false;for(let s=a+1;s<=a+2;s++)if(chordAt(s).ci!==chordAt(a).ci&&hpassIn(chordAt(s),m)!=='illegal')ok2=true;
                if(!ok2&&!hpassWindow(a))atk++}
              else for(let s=a+1;s<e&&s<128;s++)if(hpassIn(chordAt(s),m)==='illegal'){if(!hpassWindow(s))held++;break}}
            res.push([w,sc,pr.join('-'),st,i,n,atk,held,sn,sx])}}}}}
  return JSON.stringify(res)})()`;
const out = {};
for (const old of [true, false]) {
  const app = await loadWholeApp();
  out[old ? 'old' : 'new'] = JSON.parse(evalIn(app, JS(old)));
}
fs.writeSync(1, JSON.stringify(out));
const agg = (rows, key) => {
  const A = {};
  for (const [, , , st, i, n, atk, held, sn, sx] of rows) {
    const k = key(st, i),
      a = (A[k] = A[k] || [0, 0, 0, 0, 0]);
    a[0] += n;
    a[1] += atk;
    a[2] += held;
    a[3] += sn;
    a[4] += sx;
  }
  return A;
};
const So = agg(out.old, st => st),
  Sn = agg(out.new, st => st),
  Lo = agg(out.old, (st, i) => st + ' ' + (i + 1)),
  Ln = agg(out.new, (st, i) => st + ' ' + (i + 1));
const pc = (a, b) => ((100 * a) / (b || 1)).toFixed(2);
let txt = 'held notes judged; figure tones (short, free by design) shown for colour\nstyle     | old: held  illegal%  rings%  figure%  | new: held  illegal%  rings%  figure%\n';
for (const st in Sn) {
  const o = So[st] || [0, 0, 0, 0, 0],
    n = Sn[st];
  txt += `${st.padEnd(9)} | ${String(o[0]).padStart(9)} ${pc(o[1], o[0]).padStart(8)} ${pc(o[2], o[0]).padStart(7)} ${pc(o[4], o[3]).padStart(8)}  | ${String(n[0]).padStart(9)} ${pc(n[1], n[0]).padStart(8)} ${pc(n[2], n[0]).padStart(7)} ${pc(n[4], n[3]).padStart(8)}\n`;
}
const worse = Object.keys(Ln)
  .map(k => {
    const o = Lo[k],
      n = Ln[k],
      ro = o ? (o[1] + o[2]) / (o[0] || 1) : 0,
      rn = (n[1] + n[2]) / (n[0] || 1);
    return [k, ro, rn];
  })
  .filter(([, ro, rn]) => rn > ro + 0.002)
  .sort((a, b) => b[2] - b[1] - (a[2] - a[1]));
txt += `\nlines with more illegal notes than before (${worse.length}):\n` + worse.slice(0, 25).map(([k, ro, rn]) => `  ${k.padEnd(12)} ${(100 * ro).toFixed(2)}% -> ${(100 * rn).toFixed(2)}%`).join('\n') + '\n';
process.stderr.write(txt);
process.exit(0);
