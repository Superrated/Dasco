import asyncio, sys, json, base64, importlib.util
spec=importlib.util.spec_from_file_location('run','/home/claude/dasco/tests/run.py'); run=importlib.util.module_from_spec(spec)
sys.argv=['run.py','__none__']
try: spec.loader.exec_module(run)
except SystemExit: pass
from playwright.async_api import async_playwright
MAP=json.load(open('/tmp/lab/mel/hookmap.json'))['map']
JS='''async(a)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();await w(400);
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.w18)),name:''});stop();
  if(S.walk)S.walk.step=WALK.length-1;S.mode='walk';S.solo=null;
  PL.forEach(q=>S.players[q].mute=!a.parts.includes(q));
  await w(1500);
  let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  const st={hit:0,miss:[]};const keep=leadNote;
  if(a.map){leadNote=function(t,m,len,slide,op){op=op||{};
    if(!op.hpass&&!op.orn){const s=arrStepOf(t);if(s!=null){const q=Math.round(s*4);let e=null;
      for(const dq of [0,-1,1,-2,2]){const k=String(((q+dq)%512+512)%512);if(a.map[k]){e=a.map[k];break}}
      if(e){st.hit++;const d=sd();t+=(e[0]-Math.round(s))*d;len=e[1]*d}else st.miss.push(Math.round(s*10)/10)}}
    return keep(t,m,len,slide,op)}}
  const r=await exportFast('devloop');leadNote=keep;
  if(!r||!r.taps)return {err:'no render'};
  const f=r.taps[0][1].file('x.wav');const b=new Uint8Array(await new Blob([f.blob]).arrayBuffer());
  let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  return {bytes:b.length,b64:btoa(s),hit:st.hit,miss:st.miss.slice(0,40)}}'''
ALL=['drums','perc','bass','keys','chank','lead','hstr']
JOBS=[('old_full',ALL,None),('new_full',ALL,MAP),('old_hook',['lead'],None),('new_hook',['lead'],MAP)]
async def main():
    srv,url=run.serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=run.ARGS)
        for name,parts,mp in JOBS:
            pg=await run.page(b,url)
            r=await pg.evaluate(JS,{'parts':parts,'map':mp})
            if 'b64' in r: open(f'/tmp/lab/mel/{name}.wav','wb').write(base64.b64decode(r['b64']))
            print(name,{k:v for k,v in r.items() if k!='b64'},pg.errs[:2],flush=True)
        await b.close()
    srv.shutdown()
asyncio.run(main())
