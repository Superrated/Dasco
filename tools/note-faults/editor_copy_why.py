import asyncio, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
import os; D=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'dist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8801),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS=r'''async(p)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();let sd0=99;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);S.slots=[0,3,5,4];
 const plan=async()=>{PL.forEach(q=>dropCache(q));stop();const sdv=sd();await ctx.suspend();start();const t0=S.nextT;MREC={t0,ev:[]};
   for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}const E=MREC.ev;MREC=null;stop();await ctx.resume();return E.filter(e=>e[0]===p).map(e=>[Math.round((e[1]-t0)/sdv),Math.round(e[2])])};
 const B=t=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim().startsWith(t));
 const strip=e=>e&&typeof e==='object'?Object.fromEntries(Object.entries(e).filter(([k])=>!['fix','lock','wc','auto','own'].includes(k))):e;
 const res=[];
 for(let i=0;i<6;i++){const c=dealPass(p)[i%4];applyCard(JSON.parse(JSON.stringify(c)));S.slots=[0,3,5,4];stop();
  const pat0=JSON.parse(JSON.stringify(S.players[p].pat)),a=await plan();
  goStep(WALK.indexOf(p));await w(40);if(p==='lead')S.mineNew=true;mineSheet(p,'write');await w(80);const sb=B('START FROM');if(sb){sb.click();await w(150)}stop();try{closeSheet()}catch(e){}await w(40);stop();
  const pat1=JSON.parse(JSON.stringify(S.players[p].pat)),b=await plan();
  // test: put the ORIGINAL events back but keep the fix flags from the copy -> does that alone change the sound?
  const keepPat=S.players[p].pat;S.players[p].pat=pat0.map((e,s)=>e&&typeof e==='object'?{...e,fix:true}:e);const cfix=await plan();S.players[p].pat=keepPat;
  const k=x=>new Set(x.map(v=>v.join(':')));const A=k(a),Bs=k(b),F=k(cfix);
  let sameEv=0,diffEv=0,ex=[];pat0.forEach((e,s)=>{const f=pat1[s];if(!e&&!f)return;if(JSON.stringify(strip(e))===JSON.stringify(strip(f)))sameEv++;else{diffEv++;if(ex.length<3)ex.push([s,e,f])}});
  res.push({title:c.title,copyChanged:[...A].filter(x=>!Bs.has(x)).length,fixOnlyChanged:[...A].filter(x=>!F.has(x)).length,n:a.length,eventsSame:sameEv,eventsDiff:diffEv,specOwn:!!(S.players[p].spec&&(S.players[p].spec.own||S.players[p].spec.ownN)),ex})}
 return res}'''
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for p in ['bass','lead']:
            pg=await b.new_page(); await pg.goto('http://127.0.0.1:8801/index.html'); await pg.wait_for_timeout(900)
            for r in await pg.evaluate(JS,p): print(p,json.dumps(r)[:600])
            await pg.close()
        await b.close()
asyncio.run(main())
