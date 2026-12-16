import asyncio, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8796),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''(seed)=>{let sd=seed;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 const nm='C C# D Eb E F F# G Ab A Bb B'.split(' '),N=a=>a.map(m=>nm[((m%12)+12)%12]);
 return {key:nm[S.key],scale:S.scale,colour:chordColour(),gtrFollow:gtrFollows(),gtrShape:S.gtrShape||null,
  slots:S.slots.map(ci=>({ci,name:CH[ci].n,root:nm[(S.key+CH[ci].off)%12],t:CH[ci].t,v:CH[ci].v,full:N(chordNotes(ci,48,true)),keys:N(keysChord(ci,55)),gtr:N(gtrVoicing(ci))}))}}'''
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page()
        for s in [1000,1000+17*97]:
            await pg.goto('http://127.0.0.1:8796/index.html'); await pg.wait_for_timeout(900)
            r=await pg.evaluate(JS,s); print(s,r['key'],r['scale'],'colour',r['colour'],'gtrFollow',r['gtrFollow'],r['gtrShape'])
            for x in r['slots']: print('   ',x['root'],x['name'],'t',x['t'],'| chord',x['full'],'| keys',x['keys'],'| guitar',x['gtr'])
        await b.close()
asyncio.run(main())
