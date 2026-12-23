/* VOICE DIFF: does a change in mi-worklet.js leave every bass and chord voice sample-identical at rest, and what does DECAY do?
     git show origin/beta:mi-worklet.js > /tmp/old.js && node tools/lab/voice-diff.mjs /tmp/old.js
   "same as before true" = bit for bit. run(file, cfg, events, seconds, port) renders any engine event in plain Node. */
import fs from 'node:fs';import vm from 'node:vm';
const ROOT=new URL('../../',import.meta.url).pathname,D=JSON.parse(fs.readFileSync(ROOT+'tools/hook-params/hook2.json')),SR=48000;
function eng(file){let rs=4242;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647,procs={};const sb={sampleRate:SR,currentTime:0,currentFrame:0,console,__rnd:rnd,AudioWorkletProcessor:class{constructor(){this.port={onmessage:null,postMessage(){}}}},registerProcessor:(n,c)=>procs[n]=c};
 const c=vm.createContext(sb);new vm.Script('Math.random=__rnd').runInContext(c);new vm.Script(fs.readFileSync(file,'utf8').replace('__SVF_SHIFT__',fs.readFileSync(ROOT+'svf_shift.txt','utf8').trim())).runInContext(c);return{e:new procs['disco-engine'](),sb}}
export function run(file,cfg,evs,secs=1.6,pout=3){const{e,sb}=eng(file),send=m=>e.port.onmessage({data:m});send({ev:'cfg',hkP:JSON.parse(JSON.stringify(D.HOOK2)),bpm:120});send({ev:'cfg',...cfg});evs.forEach(send);
 const N=Math.ceil(secs*SR/128),L=new Float32Array(N*128);for(let b=0;b<N;b++){const mk=c=>Array.from({length:c},()=>new Float32Array(128)),o=[mk(1),mk(2),mk(2),mk(2),mk(1),mk(2)];sb.currentTime=b*128/SR;sb.currentFrame=b*128;e.process([],o);for(let i=0;i<128;i++){L[b*128+i]=(o[pout][0][i]+(o[pout][1]||o[pout][0])[i])/2}}return L}
const rms=(x,a,b)=>{let s=0;for(let i=a*SR|0;i<b*SR;i++)s+=x[i]*x[i];return 10*Math.log10(s/((b-a)*SR)+1e-12)};
const cen=(x,t,n=4096)=>{let u=0,d=0;for(let f=60;f<12000;f*=1.05){let a=0,b=0;const w=6.28318*f/SR;for(let i=0;i<n;i++){const v=x[(t*SR|0)+i]*(.5-.5*Math.cos(6.28318*i/n));a+=v*Math.cos(w*i);b+=v*Math.sin(w*i)}const p=a*a+b*b;u+=p*Math.log2(f);d+=p}return Math.pow(2,u/d)};
const same=(a,b)=>{let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-b[i]));return m};
const F = ROOT + 'mi-worklet.js', O = process.argv[2];
if (O) {
const T=[...['steel','flat','muted','mutedx','round','sh101','boogie','obx','seq','wobble','sync','odyssey'].map(t=>[t,'bsDec',{t:.05,ev:'bass',m:40,vel:1,mode:'finger',tone:t,slide:false,ghost:false,len:.3}]),...['bva','bvasync','bfm'].map(k=>[k,'bsDec',{t:.05,ev:'pb',m:40,vel:2.7,kind:k,slide:false,len:.3}]),['str bed','kyDec',{t:.05,ev:'str',bus:0,notes:[60,64,67],a:.006,d:.15,s:.5,r:.12,reg:.5,gain:1.25,len:.3}],['pk','kyDec',{t:.05,ev:'pk',notes:[60,64,67],len:.3,kind:'pfm',vel:.42}]];
for(const [n,k,e] of T){let po=0,best=-999;for(let p=0;p<6;p++){const r=rms(run(F,{},[e],.4,p),.06,.3);if(r>best){best=r;po=p}}
 const a=run(O,{},[e],1.4,po),b=run(F,{[k]:0},[e],1.4,po),c=run(F,{[k]:1},[e],1.4,po),h=run(F,{[k]:.5},[e],1.4,po);let d=0;a.forEach((v,i)=>d=Math.max(d,Math.abs(v-b[i])));
 console.log(n.padEnd(8),'port',po,'same as before',d===0,'| note',rms(b,.06,.3).toFixed(0),'| 0.25 s after it ends: made',rms(b,.55,.75).toFixed(0),'half',rms(h,.55,.75).toFixed(0),'full',rms(c,.55,.75).toFixed(0))}
}
