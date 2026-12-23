/* how well every flip card sits on the band's chords: the old fixed chops against the makers. Needs /tmp/rec/<name>_m.wav (mono) */
import fs from 'fs';import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const app=await loadWholeApp();
const rd=f=>{const b=fs.readFileSync(f),sr=b.readUInt32LE(24);let p=12;while(b.toString('ascii',p,p+4)!=='data')p+=8+b.readUInt32LE(p+4);const n=b.readUInt32LE(p+4)/2,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=b.readInt16LE(p+8+2*i)/32768;return {sampleRate:sr,length:n,duration:n/sr,numberOfChannels:1,getChannelData:()=>a}};
const run=evalIn(app,`((B)=>{let sd=7;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const OLD={'TWO-BEAT TRANCE':0,'STUCK GROOVE':'one-beat loop','HOLD AND GO':'hold + release','HALF AND HALF':'half-bar repeat','FRESH FLIP':1,'DUSTY FLIP':1,'SWAP SHOP':'beat flip','LATE START':'start on 2','OFFBEAT STABS':'offbeat stabs','PUSHED STABS':'3-3-2 stabs','BIG AIR':'bar hits'};
 const R={};for(let g=0;g<8;g++){for(const p of ['drums','keys'])applyCard(deal(p)[0]);S.bpm=118;SMP=null;DIG={buf:B,title:'t',genre:'FUNK & SOUL',credit:{}};digAnalyse(DIG);const c=digCands().find(x=>x.kind==='loop');if(!c)return '{}';
  const n=Math.round(480/(c.bpm||DIG.bpm)*B.sampleRate),x=B.getChannelData(0).slice(c.s,c.s+n);SMP={buf:{sampleRate:B.sampleRate,length:n,duration:n/B.sampleRate,getChannelData:()=>x}};S.kn.sample={};S.smpKey=true;S.smpKeep=true;
  const sl=n/32,sh=((Math.round(smpSemi())%12)+12)%12,sc=SCALES[S.scale].s;
  /* the sound put together as it plays, read again beat by beat: share of the notes in the chord, and outside the scale */
  const judge=(ord,noLow)=>{let inn=0,out=0,w=0;for(let q=0;q<32;q++){const y=new Float32Array(Math.round(sl*2));let any=0;for(let k=0;k<2;k++){const o=ord[(q*2+k)%ord.length];if(o<0)continue;any=1;const i0=Math.round(o*sl);for(let i=0;i<sl;i++)y[Math.round(k*sl)+i]=x[i0+i]||0}if(!any)continue;
    const ch=chromaOf(y,B.sampleRate,0,y.length),t=ch.reduce((a,b)=>a+b,0);if(t<1e-9)continue;const pcs=chordPcs(slotAtS(q>>3,(q%8)*2));let a=0,z=0;for(let k=0;k<12;k++){const r=(((k+sh-S.key)%12)+12)%12;if(pcs.includes(r))a+=ch[k];else if(!sc.includes(r))z+=ch[k]}inn+=a/t;out+=z/t;w++}return [inn/w,out/w]};
  const drums=o=>{let k=0;for(let i=0;i<64;i++){const q=o[i%o.length];if(q>=0&&i%4===0&&((q>>2)%2)===((i>>2)%2)&&q%4===0)k++}return k/16};
  const add=(n,k,v)=>{((R[n]??={})[k]??=[]).push(v)};add('CLEAN','new',judge(Array.from({length:32},(_,i)=>i)));
  for(const c of FLIP_CARDS){if(!c[4].make)continue;const o=flipMake(c).flip;const v=OLD[c[1]];const od=v===0?beats16([0,1,0,1,0,1,0,1]):v===1?flipDeal():CHOPS.find(q=>q[0]===v)[1]();add(c[1],'new',judge(o));add(c[1],'old',judge(od));add(c[1],'dn',drums(o));add(c[1],'do',drums(od));add(c[1],'snd',ordSound(o,c[4].eqL));add(c[1],'str',o.join())}}
 return JSON.stringify(R)})`);
const T={};for(const q of (process.argv[2]||'disco,jazz,indie,drumbass,ragtime').split(',')){const R=JSON.parse(run(rd('/tmp/rec/'+q+'_m.wav')));for(const n in R)for(const k in R[n])((T[n]??={})[k]??=[]).push(...R[n][k])}
const av=a=>a.reduce((x,y)=>x+y,0)/a.length,pc=x=>(100*x).toFixed(0).padStart(3)+'%';
console.log('card'.padEnd(17),'in the chord old>new   outside the key old>new   beats that keep their kick/snare place old>new   sound left');
for(const n in T){const t=T[n],f=(k,i)=>t[k]?pc(av(t[k].map(v=>v[i]))):'  - ';console.log(n.padEnd(17),f('old',0),'>',f('new',0),'      ',f('old',1),'>',f('new',1),'      ',t.do?pc(av(t.do))+' > '+pc(av(t.dn)):'','   ',t.snd?av(t.snd).toFixed(2):'','  different ones',t.str?new Set(t.str).size+'/'+t.str.length:'')}
process.exit(0)
