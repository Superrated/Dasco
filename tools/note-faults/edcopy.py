import asyncio, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',8790),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async(a)=>{const p=a.p,ci=a.ci;const w=ms=>new Promise(r=>setTimeout(r,ms));let sd=777+ci*31;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);
 const cards=dealPass(p);const c=cards[ci%cards.length];applyCard(c);S.slots=[0,3,5,4];stop();
 const title=(S.players[p].spec&&(S.players[p].spec.title||S.players[p].spec.hookN))||c.title||'';
 const grab=async()=>{const cap=[];const keep=MT;MT=(q,t,m,len,vel)=>{if(q===p){for(const x of (Array.isArray(m)?m:[m]))cap.push([t,Math.round(x),+(len||0).toFixed(2)])}return keep(q,t,m,len,vel)};
   try{await exportFast('devloop')}finally{MT=keep}const t0=Math.min(...cap.map(x=>x[0]));const d=60/S.bpm/4;return cap.map(x=>[Math.round((x[0]-t0)/d),x[1],x[2]])};
 const snap=JSON.stringify(snapshot());
 const before=await grab();
 grooveApply({s:JSON.parse(snap),name:'x'});stop();
 const B=t=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim().startsWith(t));
 goStep(WALK.indexOf(p));await w(60);if(p==='lead')S.mineNew=true;mineSheet(p,'write');await w(120);
 const sb=B('START FROM');let copied=!!sb;if(sb){sb.click();await w(250)}stop();try{closeSheet()}catch(e){}await w(80);stop();
 const after=await grab();
 return {title,copied,before,after}}'''
async def main():
    out=[]
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(1500)
        for p in ['bass','lead','hstr','keys','chank']:
            for ci in range(6):
                try:
                    await pg.reload(); await pg.wait_for_timeout(900)
                    r=await pg.evaluate(JS,{'p':p,'ci':ci})
                except Exception as e:
                    r={'err':str(e)[:200]}
                r['p']=p;r['ci']=ci;out.append(r)
                bf=set(map(tuple,[x[:2] for x in r.get('before',[])]));af=set(map(tuple,[x[:2] for x in r.get('after',[])]))
                print(p,ci,r.get('title'),'copied',r.get('copied'),'notes',len(bf),'->',len(af),'lost',len(bf-af),'new',len(af-bf),r.get('err',''),flush=True)
        json.dump({'out':out,'errs':errs},open('/home/claude/work/copy.json','w'));print('errs',errs[:3]); await b.close()
asyncio.run(main())
