import { loadWholeApp, evalIn } from '../../harness/harness.mjs';
const out = {};
for (const old of [true, false]) {
  const app = await loadWholeApp();
  out[old ? 'old' : 'fix'] = JSON.parse(evalIn(app, `(()=>{SPLITNCI_OLD=${old};let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
    for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
    grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.w18)),name:''});stop();rs=4242;SPLITNCI_OLD=${old};
    arrCapture();const sc=arrCapture();return JSON.stringify(sc.filter(n=>n.s<64).map(n=>[n.p,Math.round(n.s*4)/4,Math.round(n.l*4)/4,n.m]))})()`));
}
const k = n => n.join('|');
const so = new Set(out.old.map(k)), sf = new Set(out.fix.map(k));
const diffOld = out.old.filter(n => !sf.has(k(n))), diffFix = out.fix.filter(n => !so.has(k(n)));
console.log(JSON.stringify({ old: out.old, fix: out.fix, diffOld, diffFix }));
process.exit(0);
