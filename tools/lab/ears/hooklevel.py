import asyncio, sys, json, base64, importlib.util, numpy as np
from scipy.signal import lfilter
spec=importlib.util.spec_from_file_location('run',__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','tests','run.py')); run=importlib.util.module_from_spec(spec)
args=sys.argv[1:]; sys.argv=['run.py','__none__']
try: spec.loader.exec_module(run)
except SystemExit: pass
from playwright.async_api import async_playwright
G=json.load(open(args[0])); lo,hi=int(args[1]),int(args[2]); outf=args[3]
JS='''async(a)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();await w(400);
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:a.snap,name:''});stop();
  if(S.walk)S.walk.step=WALK.length-1;S.mode='walk';S.solo=null;
  PL.forEach(q=>S.players[q].mute=!a.parts.includes(q));
  if(a.tone)S.hookTone=a.tone;
  await w(1200);
  let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  const r=await exportFast('devloop');
  if(!r||!r.taps)return {err:'no render'};
  const f=r.taps[0][1].file('x.wav');const b=new Uint8Array(await new Blob([f.blob]).arrayBuffer());
  let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  return {b64:btoa(s),tone:S.hookTone,world:S.world,pack:S.pack}}'''
def lufs(b):
    import io, wave
    w=wave.open(io.BytesIO(b)); raw=w.readframes(w.getnframes()); w.close()
    d=np.frombuffer(raw,dtype=np.uint8).reshape(-1,3)
    x=(d[:,0].astype(np.int32)|(d[:,1].astype(np.int32)<<8)|(d[:,2].astype(np.int32)<<16)); x=np.where(x>=1<<23,x-(1<<24),x)/float(1<<23); x=x.reshape(-1,2)
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,0.73248077421585],x,axis=0)
    y=lfilter([1,-2,1],[1,-1.99004745483398,0.99007225036621],y,axis=0)
    # gated short-term: 400 ms blocks, absolute gate -70 LUFS
    n=int(0.4*48000); bl=[(y[i:i+n]**2).mean(axis=0).sum() for i in range(0,len(y)-n,n//4)]
    bl=np.array(bl); L=-0.691+10*np.log10(bl+1e-12); g=bl[L>-70]
    return -0.691+10*np.log10(g.mean()+1e-12) if len(g) else -99
ALL=['drums','perc','bass','keys','chank','lead','hstr']
async def main():
    srv,url=run.serve(); res=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=run.ARGS)
        for g in G[lo:hi]:
            row={'i':g.get('i'),'stars':g.get('stars'),'tone':g.get('tone')}
            for name,parts in (('band',[q for q in ALL if q!='lead']),('hook',['lead']),('full',ALL)):
                pg=await run.page(b,url)
                r=await pg.evaluate(JS,{'snap':g['snap'],'parts':parts,'tone':g.get('tone')})
                if 'b64' in r: row[name]=round(lufs(base64.b64decode(r['b64'])),2); row['tone']=r['tone']; row['world']=r['world']; row['pack']=r['pack']
                else: row[name]=None
                await pg.close()
            res.append(row); print(json.dumps(row),flush=True)
        await b.close()
    srv.shutdown()
    json.dump(res,open(outf,'w'))
asyncio.run(main())
