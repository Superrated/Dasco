"""Render the 20 frozen scorecard grooves offline (exportFast 'loop'): mix + stems as WAV.
usage: python3 render.py OUTDIR [N] [extra JS run before each render]"""
import asyncio, base64, json, os, sys, functools, http.server, socketserver, threading
from playwright.async_api import async_playwright

DASCO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = json.load(open(f'{DASCO}/tools/note-faults/fixtures/grooves.json'))
OUT = sys.argv[1]
N = int(sys.argv[2]) if len(sys.argv) > 2 else 20
PRE = sys.argv[3] if len(sys.argv) > 3 else ''

JS = '''async(a)=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 grooveApply({s:JSON.parse(JSON.stringify(a.snap)),name:'mixlab'});stop();
 ''' + PRE + '''
 let cap=null,info={bpm:S.bpm,light:!!S.light};
 window.exportPack=async(taps,t0,len)=>{info.len=len;MREC=null;
   cap=await Promise.all(taps.map(async([n,t])=>{const u=new Uint8Array(await new Blob(t.chunks).arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return [n,btoa(s)]}))};
 await exportFast('loop');return {info,cap}}'''

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=f'{DASCO}/dist')
    h.log_message = lambda *a: None
    s = socketserver.TCPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]

async def main():
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(2500)
        fx = FIX['grooves'] if isinstance(FIX, dict) else FIX
        for i, g in enumerate(fx[:N]):
            try: res = await pg.evaluate(JS, {'snap': g['snap']})
            except Exception as e: print('fail', i, str(e)[:300], flush=True); continue
            d = f'{OUT}/{i:02d}'; os.makedirs(d, exist_ok=True)
            for n, b64 in res['cap'] or []: open(f'{d}/{n}.wav', 'wb').write(base64.b64decode(b64))
            json.dump(res['info'], open(f'{d}/info.json', 'w'))
            print(i, res['info'], len(res['cap'] or []), 'taps', flush=True)
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
