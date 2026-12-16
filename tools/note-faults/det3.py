import asyncio, http.server, socketserver, threading, functools, json, sys
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',8783),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();
 const seed=n=>{let s=n;Math.random=()=>(s=(s*16807)%2147483647)/2147483647};
 const setup=()=>{seed(42);for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);S.slots=[0,3,5,4];stop()};
 const grab=async()=>{const cap=[];const keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc')cap.push([p,Math.round(t*1000),JSON.stringify(m)]);return keep(p,t,m,len,vel)};
   try{await exportFast('devloop')}finally{MT=keep}
   const t0=Math.min(...cap.map(c=>c[1]));return cap.map(c=>[c[0],c[1]-t0,c[2]])};
 const cmp=(a,b)=>{const o={};for(const p of ['bass','keys','chank','lead','hstr']){const x=a.filter(c=>c[0]===p).map(c=>c[2]+'@'+Math.round(c[1]/10)),y=b.filter(c=>c[0]===p).map(c=>c[2]+'@'+Math.round(c[1]/10));
   const sy=new Set(y);o[p]={a:x.length,b:y.length,onlyA:x.filter(z=>!sy.has(z)).length}}return o};
 setup();const snap=JSON.stringify(snapshot());const R=[];
 for(let i=0;i<4;i++){grooveApply({s:JSON.parse(snap),name:'x'});stop();R.push(await grab())}
 const L=r=>['bass','keys','chank','lead','hstr'].map(p=>r.filter(c=>c[0]===p).length);
 return {counts:R.map(L),b01:cmp(R[0],R[1]),b12:cmp(R[1],R[2]),b23:cmp(R[2],R[3])}}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8783/index.html'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate(JS); print(json.dumps(r)); print('errs',errs[:2]); await b.close()
asyncio.run(main())
