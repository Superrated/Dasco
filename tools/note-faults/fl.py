import asyncio, http.server, socketserver, threading, functools, sys
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
h=functools.partial(Q,directory=D)
srv=socketserver.TCPServer(('127.0.0.1',8779),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''()=>{ensureAudio();let sd=5;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const res={};
 for(const seed of [1,2,3,4,5,6]){sd=seed*1000+7;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
  S.slots=[0,3,5,4];S.turnaround=false;
  const turns=[];for(let k=0;k<50;k++){const bar=7+8*k;flBar({bar,track:false,b:null,on:()=>true});turns.push(S.flTurn===bar?1:0)}
  res[seed]={rate:turns.reduce((a,b)=>a+b,0)/50,first8:turns.slice(0,8).join('')}}
 return res}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8779/index.html'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate(JS)); print('errs',errs[:2]); await b.close()
asyncio.run(main())
