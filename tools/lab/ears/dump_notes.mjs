import { loadWholeApp, evalIn } from '../../../tools/harness/harness.mjs';
const app = await loadWholeApp();
const r = evalIn(app, `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.w18)),name:''});stop();rs=4242;
  arrCapture();const sc=arrCapture();return JSON.stringify({bpm:S.bpm,sw:swing(),chords:[...Array(16)].map((_,b)=>{try{return JSON.stringify(chordAt(b*16))}catch(e){return ''}}),n:sc.filter(n=>n.s<128).map(n=>[n.p,n.s,n.l,n.m,n.v||0])})})()`);
console.log(r); process.exit(0);
