import asyncio, http.server, socketserver, threading, functools, sys
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
h=functools.partial(Q,directory=D)
srv=socketserver.TCPServer(('127.0.0.1',8777),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''()=>{ensureAudio();
 const mk=(f)=>{const pat=Array(64).fill(null);for(let b=0;b<4;b++)for(const s of [4,8,12]){pat[b*16+s]=f(s)}return pat};
 const cases={
  bassFix:['bass',mk(()=>({tone:'3',len:1,fix:true}))],
  bassLock:['bass',mk(()=>({tone:'5',len:1,fix:true,lock:true}))],
  bassAnch:['bass',mk(()=>({tone:'3',len:1,anch:true}))],
  leadFix:['lead',mk(s=>({c:1,len:1,fix:true}))],
 };
 const out={};
 for(const [k,[p,pat]] of Object.entries(cases)){let moved=0,tot=0;
  for(let visit=1;visit<=8;visit++){const r=sibPat(p,pat.map(e=>e?{...e}:e),visit);
   r.forEach((e,i)=>{if(pat[i]){tot++;if(JSON.stringify(e)!==JSON.stringify(pat[i]))moved++}})}
  out[k]={moved,tot,pct:+(100*moved/tot).toFixed(1)}}
 return out}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8777/index.html'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate(JS)); print('errs',errs[:2]); await b.close()
asyncio.run(main())
