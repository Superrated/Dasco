import asyncio, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',8792),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async(seed)=>{let sd=seed;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 const cap=[];const keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){const ci=S.ciNow;const ct=chordNotes(ci,0,true).map(x=>((x%12)+12)%12);
   for(const x of (Array.isArray(m)?m:[m]))cap.push([p,t,Math.round(x),ci,ct,(len||0)])}return keep(p,t,m,len,vel)};
 try{await exportFast('devloop')}finally{MT=keep}
 const sc=SCALE.map(q=>(q+S.key)%12);const t0=Math.min(...cap.map(c=>c[1]));const d=60/S.bpm/4;
 return {key:S.key,scale:S.scale,sc,slots:S.slots.map(ci=>CH[ci]&&CH[ci].n),passing:S.passing,split:S.split||0,
   cards:Object.fromEntries(['bass','keys','chank','lead','hstr'].map(p=>[p,(S.players[p].spec&&(S.players[p].spec.title||S.players[p].spec.hookN||S.players[p].spec.style))||''])),
   notes:cap.map(c=>[c[0],Math.round((c[1]-t0)/d),c[2],c[3],c[4],c[5]])}}'''
async def main():
    out=[]
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        for i in range(20):
            await pg.goto('http://127.0.0.1:8792/index.html'); await pg.wait_for_timeout(900)
            try: r=await pg.evaluate(JS,1000+i*97); out.append(r); print(i,r['slots'],len(r['notes']),flush=True)
            except Exception as e: print(i,'ERR',str(e)[:150],flush=True)
        json.dump({'out':out,'errs':errs},open('/home/claude/work/core.json','w')); print('errs',errs[:3]); await b.close()
asyncio.run(main())
