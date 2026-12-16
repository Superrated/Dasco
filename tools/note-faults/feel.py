#!/usr/bin/env python3
"""Feel check: is anything NOT machine-perfect? Per part, over the 20 frozen grooves (fixtures/grooves.json):
timing offset from the straight 16th grid (ms; on-beat 8ths vs off 16ths separately, so swing shows), how much it
varies, velocity spread, and note-length variety. Notes are planned (schedStep), not rendered: this measures what
the engine SENDS to the voices. Low priority, ~1 min.   python3 build.py && python3 tools/note-faults/feel.py"""
import asyncio, functools, http.server, json, os, socketserver, statistics as st, threading
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'grooves.json')
JS = r'''async(snap)=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 grooveApply({s:snap,name:'feel'});stop();
 const cap=[],keep=MT;let cur=0,t0=0,d=0;
 MT=(p,t,m,len,vel)=>{for(const x of (Array.isArray(m)?m:[m]))cap.push([p,cur,+(t-(t0+cur*d)).toFixed(4),vel==null?null:+(+vel).toFixed(3),len==null?null:+(+len).toFixed(3),typeof x==='number'?Math.round(x):String(x)]);return keep(p,t,m,len,vel)};
 try{PL.forEach(q=>dropCache(q));stop();d=sd();await ctx.suspend();start();t0=S.nextT;
  for(let s=0;s<128;s++){cur=s;schedStep(S.nextT);S.nextT+=d}stop();await ctx.resume()}finally{MT=keep}
 return {bpm:S.bpm,swing:S.swing,human:S.human,step:d,cap}}'''
async def main():
    try: os.nice(10)
    except Exception: pass
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.join(ROOT, 'dist')))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
    fx = json.load(open(FIX)); res = []
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-gpu', '--renderer-process-limit=1'], **({'executable_path': exe} if exe else {}))
        pg = await b.new_page()
        for g in fx:
            await pg.goto(url); await pg.wait_for_timeout(700)
            res.append(await pg.evaluate(JS, g['snap']))
        await b.close()
    json.dump(res, open('/tmp/feel.json', 'w'))
    name = {'drums': 'drums', 'perc': 'perc', 'bass': 'bass', 'keys': 'keys', 'chank': 'guitar', 'lead': 'hook', 'hstr': 'strings'}
    print('20 grooves. offsets in ms from the straight grid (+ = late). sd = how much it varies note to note.')
    print('%-8s %6s | %-17s | %-17s | %-22s | %s' % ('part', 'notes', 'on 8ths mean/sd', 'off 16ths mean/sd', 'velocity min-max (sd)', 'lengths: distinct / shortest-longest (steps)'))
    for p in ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr']:
        on, off, vel, ln = [], [], [], []
        for r in res:
            for c in r['cap']:
                if c[0] != p: continue
                ms = c[2] * 1000
                (on if c[1] % 2 == 0 else off).append(ms)
                if c[3] is not None: vel.append(c[3])
                if c[4] is not None: ln.append(round(c[4] / r['step'], 1))
        f = lambda a: '%+5.1f / %4.1f' % (st.mean(a), st.pstdev(a)) if a else '   -'
        v = '%.2f-%.2f (%.2f)' % (min(vel), max(vel), st.pstdev(vel)) if vel else '   -'
        l = '%d / %.1f-%.1f' % (len(set(ln)), min(ln), max(ln)) if ln else '-'
        print('%-8s %6d | %-17s | %-17s | %-22s | %s' % (name[p], len(on) + len(off), f(on), f(off), v, l))
asyncio.run(main())
