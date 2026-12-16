import asyncio, http.server, socketserver, threading, functools, json, sys
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',8786),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async(sd0)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));let sdd=sd0;Math.random=()=>(sdd=(sdd*16807)%2147483647)/2147483647;ensureAudio();
 const seed=n=>{let s=n;Math.random=()=>(s=(s*16807)%2147483647)/2147483647};
 const setup=()=>{seed(42);for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);S.slots=[0,3,5,4];stop()};
 const grab=async()=>{const cap=[];const keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc')cap.push([p,Math.round(t*1000),JSON.stringify(m)]);return keep(p,t,m,len,vel)};
   try{await exportFast('devloop')}finally{MT=keep}
   const t0=Math.min(...cap.map(c=>c[1]));return cap.map(c=>[c[0],c[1]-t0,c[2]])};
 const cmp=(a,b)=>{const o={};for(const p of ['bass','keys','chank','lead','hstr']){const x=a.filter(c=>c[0]===p).map(c=>c[2]+'@'+Math.round(c[1]/10)),y=b.filter(c=>c[0]===p).map(c=>c[2]+'@'+Math.round(c[1]/10));
   const sy=new Set(y);o[p]={a:x.length,b:y.length,onlyA:x.filter(z=>!sy.has(z)).length}}return o};
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[Math.floor(Math.random()*3)]||dealPass(q)[0]);
 S.mode='track';buildBlocks();enterTrack();const snap=JSON.stringify(snapshot());const pass0=S.passing;const keysCard=(S.players.keys.spec||{}).title||'';
 const run=async(pv)=>{grooveApply({s:JSON.parse(snap),name:'x'});S.mode='track';buildBlocks();enterTrack();S.passing=pv;
  const cap=[];const keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){for(const x of (Array.isArray(m)?m:[m]))cap.push([p,t,t+Math.max(.05,len||.2),Math.round(x),S.blk,S.pbar,S.songPos||0])}return keep(p,t,m,len,vel)};
  try{await exportFast('song')}finally{MT=keep}return cap};
 const on=await run(pass0),off=await run(false);
 return {err:null,n:on.length,pass0,keysCard,on,off,bpm:S.bpm,ord:null}}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8786/index.html'); await pg.wait_for_timeout(1500)
        outs=[]
        for sd in [101,202,303]:
            await pg.reload(); await pg.wait_for_timeout(1200)
            r=await pg.evaluate(JS,sd); json.dump(r,open(f'/home/claude/work/pass_{sd}.json','w')); print(sd,'passing=',r['pass0'],r['keysCard'],len(r['on']),len(r['off']))
        r={'err':None,'n':0,'bpm':0,'ord':0}; json.dump(r,open('/home/claude/work/song2.json','w')); print(r['err'],r['n'],r['bpm'],r['ord']); print('errs',errs[:2]); await b.close()
asyncio.run(main())
