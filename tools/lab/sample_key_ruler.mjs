/* SAMPLE KEY RULER (2026-12-21): how often KEY MATCH lands a loop on the right shift. Synthetic loops: a dealt-style
   progression (4 diatonic chords) in a known key and scale, chord tones + a bass root + noise hits, against a groove
   with its own progression, key and scale. "Right" = any shift that puts every note the loop plays inside the groove's scale (no
   clash); a pair where no shift does that is skipped. Old = the key name way (keyOfChroma + grooveRoot), new =
   the fit to the chords (bandFitShift).   node tools/lab/sample_key_ruler.mjs [N=300] */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const N = +(process.argv[2] || 300),
  HARD = process.argv.includes('--hard'); /* --hard: tuned up to 40 cents off, louder hits, a quiet passing note outside the key */
const app = await loadWholeApp();
const r = JSON.parse(
  evalIn(
    app,
    `(()=>{let rs=777;const R=()=>(rs=(rs*16807)%2147483647)/2147483647,ri=n=>Math.floor(R()*n);
  const FAKEB=(c,len,sr)=>{const ch=Array.from({length:c},()=>new Float32Array(len));return {numberOfChannels:c,length:len,sampleRate:sr,duration:len/sr,getChannelData:i=>ch[i]}};
  ctx={createBuffer:FAKEB,currentTime:0};globalThis.smpChain=()=>{};
  const SC=['aeolian','dorian','ionian','mixolydian','phrygian'],sr=11025,len=sr*4,keep=S.smpKeep;S.smpKeep=true;S.keyLift=0;S.smpKey=true;
  const pcset=(sc,k)=>new Set(SCALES[sc].s.map(x=>(x+k)%12));
  const out={pairs:0,skip:0,oldHit:0,newHit:0,byScale:{}};
  for(let n=0;n<${N};n++){
    const ls=SC[ri(SC.length)],lk=ri(12),gs=SC[ri(SC.length)],gk=ri(12),prog=()=>[0,ri(6),ri(6),ri(6)];
    /* the right shift: the loop's scale notes onto the groove's */
    /* the loop: its own progression in its own key */
    S.scale=ls;applyScale();const lp=prog(),a=new Float32Array(len),cents=${HARD}?(R()*80-40)/100:0,pass=(lk+[1,6,8][ri(3)])%12;
    const played=new Set();lp.forEach(ci=>{chordPcs(ci).slice(0,4).forEach(q=>played.add((lk+q)%12));played.add((lk+CH[ci].off)%12)});
    const G=pcset(gs,gk),rights=[];for(let k=0;k<12;k++)if([...played].every(p=>G.has((p+k)%12)))rights.push(k);
    if(!rights.length){out.skip++;continue}
    lp.forEach((ci,j)=>{const t0=j*len/4,pcs=chordPcs(ci).slice(0,4),root=(lk+CH[ci].off)%12;
      const fr=pcs.map(q=>440*Math.pow(2,((lk+q)%12+60-69+cents)/12)).concat([440*Math.pow(2,(root+36-69+cents)/12)]);
      for(let i=0;i<len/4;i++){let v=0;fr.forEach((f,m)=>v+=Math.sin(2*Math.PI*f*(t0+i)/sr)*(m===fr.length-1?0.6:0.25));
        if(i%(sr/4|0)<(${HARD}?900:200))v+=(R()*2-1)*(${HARD}?1.6:0.8);if(${HARD}&&j===3&&i>len/8)v+=Math.sin(2*Math.PI*440*Math.pow(2,(pass+72-69+cents)/12)*(t0+i)/sr)*0.12;a[t0+i]=v}});
    smpSet(a,a,sr,120,keyOfChroma(chromaOf(a,sr,0,len)).kr);
    /* the groove */
    S.scale=gs;S.key=gk;applyScale();S.slots=prog();
    const want=((x)=>((x%12)+12)%12);
    const k=bandFitShift(),heard=k+cents-SMP._ch.t/100; /* where the loop's notes land, the tuning pull included */
    const oldD=want(Math.round(grooveRoot()-SMP.kroot+cents)),newD=want(Math.round(heard));out.tun=(out.tun||0)+Math.abs(heard-Math.round(heard));
    out.pairs++;const tag=ls+'>'+gs;out.byScale[tag]=out.byScale[tag]||[0,0,0];out.byScale[tag][0]++;
    if(rights.includes(oldD)){out.oldHit++;out.byScale[tag][1]++}if(rights.includes(newD)){out.newHit++;out.byScale[tag][2]++}}
  S.smpKeep=keep;return JSON.stringify(out)})()`
  )
);
console.log(`pairs ${r.pairs} (skipped ${r.skip}: no shift keeps every loop note in the groove's scale)`);
console.log(`new: off tune after the pull, mean ${(100 * r.tun / r.pairs).toFixed(1)} cents (the old way leaves the record's own detune)`);
console.log(`old (key name) right ${r.oldHit} = ${((100 * r.oldHit) / r.pairs).toFixed(0)}%   new (fit to the chords) right ${r.newHit} = ${((100 * r.newHit) / r.pairs).toFixed(0)}%`);
for (const [k, v] of Object.entries(r.byScale).sort()) console.log(`  ${k.padEnd(22)} ${String(v[0]).padStart(3)}  old ${String(v[1]).padStart(3)}  new ${String(v[2]).padStart(3)}`);
process.exit(0);
