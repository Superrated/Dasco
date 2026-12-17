import asyncio, sys, json, base64, importlib.util
spec=importlib.util.spec_from_file_location('run',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','tests','run.py')); run=importlib.util.module_from_spec(spec)
sys.argv=['run.py','__none__']
try: spec.loader.exec_module(run)
except SystemExit: pass
from playwright.async_api import async_playwright
JS='''async(a)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();await w(400);
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[a.grv])),name:''});stop();
  if(S.walk)S.walk.step=WALK.length-1;S.mode='walk';S.solo=null;
  PL.forEach(q=>S.players[q].mute=!a.parts.includes(q));S.kn=S.kn||{};S.kn.drums={...(S.kn.drums||{})};if(a.kt!=null)S.kn.drums.ktune=a.kt;else delete S.kn.drums.ktune;try{kitLoad()}catch(e){};if(a.v==='steady')delete PERF_PROF.breathlead;if(a.v==='quiet')HOOK2.breathlead.out*=0.5;if(a.v==='piano'){S.hookTone='housepiano'}
  await w(1500);
  let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  const cnt={};const km=MT;MT=(p,t,m,l,v)=>{cnt[p]=(cnt[p]||0)+1;return km(p,t,m,l,v)};
  const r=await exportFast('devloop');MT=km;
  if(!r||!r.taps)return {err:'no render'};
  const f=r.taps[0][1].file('x.wav');const b=new Uint8Array(await new Blob([f.blob]).arrayBuffer());
  let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  return {bytes:b.length,b64:btoa(s),hookTone:S.hookTone,perf:PERF_PROF.breathlead||null,out:HOOK2.breathlead.out,cnt}}'''
STEPS=[('hook-asis',['drums','perc','bass','keys','chank','lead','hstr'],None,'asis'),('hook-steady',['drums','perc','bass','keys','chank','lead','hstr'],None,'steady'),('hook-quiet',['drums','perc','bass','keys','chank','lead','hstr'],None,'quiet'),('hook-piano',['drums','perc','bass','keys','chank','lead','hstr'],None,'piano')]

async def main():
    srv,url=run.serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=run.ARGS)
        for name,parts,kt,v in STEPS:
            pg=await run.page(b,url)
            r=await pg.evaluate(JS,{'grv':'w18','parts':parts,'kt':kt,'v':v})
            if 'b64' in r: open(f'./Groove 18 - {name}.wav','wb').write(base64.b64decode(r['b64']))
            print(name,{k:v for k,v in r.items() if k!='b64'},pg.errs[:2])
        await b.close()
    srv.shutdown()
asyncio.run(main())
