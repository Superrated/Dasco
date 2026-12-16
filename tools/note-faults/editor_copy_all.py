#!/usr/bin/env python3
"""Editor copy check over many cards: does MINE > WRITE > START FROM WHAT I HAVE keep what the card plays?
    python3 build.py && python3 tools/note-faults/editor_copy_all.py out.json [parts...]
Per card: plan 8 bars of notes twice (control), copy into the editor, plan again, compare (step, pitch) sets.
Notes are planned with schedStep + MREC on a suspended context (no audio), as house_bounce_dodges_kick does."""
import asyncio, functools, http.server, json, os, socketserver, sys, threading
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r'''async(p)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();
 const plan=async()=>{PL.forEach(q=>dropCache(q));stop();const sdv=sd();await ctx.suspend();start();const t0=S.nextT;MREC={t0,ev:[]};
   for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}const E=MREC.ev;MREC=null;stop();await ctx.resume();
   return E.filter(e=>e[0]===p).map(e=>[Math.round((e[1]-t0)/sdv),Math.round(e[2])])};
 const B=t=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim().startsWith(t));
 let sd0=99;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);S.slots=[0,3,5,4];
 const seen=new Set(),cards=[];for(let i=0;i<120&&cards.length<a_max;i++){for(const c of dealPass(p)){const k=c.title||JSON.stringify(c.f).slice(0,80);if(!seen.has(k)){seen.add(k);cards.push(c)}}}
 const out=[];
 for(const c of cards){let r={title:c.title||'?'};
  try{applyCard(JSON.parse(JSON.stringify(c)));S.slots=[0,3,5,4];stop();
   const a1=await plan(),a2=await plan();
   goStep(WALK.indexOf(p));await w(40);if(p==='lead')S.mineNew=true;mineSheet(p,'write');await w(80);
   const sb=B('START FROM');r.copied=!!sb;if(sb){sb.click();await w(150)}stop();try{closeSheet()}catch(e){}await w(40);stop();
   const b=await plan();const k=x=>x.map(v=>v.join(':'));const A=new Set(k(a1)),A2=new Set(k(a2)),Bs=new Set(k(b));
   r.n=a1.length;r.nAfter=b.length;r.control=[...A].filter(x=>!A2.has(x)).length;
   r.lost=[...A].filter(x=>!Bs.has(x)).length;r.added=[...Bs].filter(x=>!A.has(x)).length;
   const bys=m=>{const o={};m.forEach(([s,n])=>{(o[s]=o[s]||[]).push(n)});return o};const oa=bys(a1),ob=bys(b);let sh=[];
   for(const s in oa)if(ob[s]&&oa[s].length===1&&ob[s].length===1&&oa[s][0]!==ob[s][0])sh.push(ob[s][0]-oa[s][0]);
   r.shifts=sh.reduce((o,d)=>(o[d]=(o[d]||0)+1,o),{});
  }catch(e){r.err=String(e).slice(0,160)}
  out.push(r)}
 return out}'''
async def main():
    outp = sys.argv[1]; parts = sys.argv[2:] or ['bass', 'lead', 'hstr', 'keys', 'chank']
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.join(ROOT, 'dist')))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
    res = {}
    try:
        os.nice(10)  # low priority: runs beside other work
    except Exception:
        pass
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-gpu', '--renderer-process-limit=1'], **({'executable_path': exe} if exe else {}))
        for p in parts:
            pg = await b.new_page(); await pg.goto(url); await pg.wait_for_timeout(900)
            r = await pg.evaluate(JS.replace('a_max', os.environ.get('MAXC', '40')), p); res[p] = r
            bad = [x for x in r if x.get('lost') or x.get('added')]; ctl = [x for x in r if x.get('control')]
            print(p, 'cards', len(r), 'changed by copy', len(bad), 'unstable without editor', len(ctl), 'errors', sum(1 for x in r if x.get('err')), flush=True)
            await pg.close()
        await b.close()
    json.dump(res, open(outp, 'w'))
asyncio.run(main())
