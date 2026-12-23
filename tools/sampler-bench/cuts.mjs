import fs from 'fs';import { loadWholeApp, evalIn } from '/home/claude/dasco/tools/harness/harness.mjs';
const app=await loadWholeApp();
const rd=f=>{const b=fs.readFileSync(f),sr=b.readUInt32LE(24);let p=12;while(b.toString('ascii',p,p+4)!=='data')p+=8+b.readUInt32LE(p+4);const n=b.readUInt32LE(p+4)/2,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=b.readInt16LE(p+8+2*i)/32768;return {sampleRate:sr,length:n,duration:n/sr,numberOfChannels:1,getChannelData:()=>a}};
const run=evalIn(app,`((B,old)=>{TEMPO_OLD=old;S.bpm=118;DIG={buf:B,title:'t',genre:'FUNK & SOUL',credit:{}};digAnalyse(DIG);const C=digCands();return JSON.stringify({bpm:DIG.bpm,beatless:DIG.beatless,C:C.map(c=>[c.kind,c.s/B.sampleRate,c.bpm||DIG.bpm])})})`);
const man=JSON.parse(fs.readFileSync('/tmp/rec/set/man.json'));
for(const old of [true,false]){let bl=0,n=0,on=0,down=0,len=0,ncut=0;const err=[],bad=[];
 for(const [nm,b,k,bt] of man){const r=JSON.parse(run(rd('/tmp/rec/set/'+nm+'.wav'),old));if(r.beatless){bl++;bad.push(nm+':'+k)}n++;if(!bt)continue;
  for(const [kind,s,bp] of r.C){if(kind!=='loop')continue;ncut++;const i=bt.reduce((m,x,j)=>Math.abs(x-s)<Math.abs(bt[m]-s)?j:m,0),d=(s-bt[i])*1000;err.push(Math.abs(d));if(Math.abs(d)<25){on++;if(i%4===0)down++;const L=480/bp,true8=(bt[i+8]??bt[bt.length-1])-bt[i];if(bt[i+8]&&Math.min(...[.5,1,2].map(m=>Math.abs(L*m/ true8-1)))<.012)len++}}}
 err.sort((a,b)=>a-b);console.log(old?'OLD':'NEW','beatless',bl+'/'+n,'cuts',ncut,'on a beat',on,'on beat 1',down,'length right',len,'median ms',err[err.length>>1]?.toFixed(1),bad.slice(0,12).join(' '))}
process.exit(0)
