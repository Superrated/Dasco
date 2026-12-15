import asyncio, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8797),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''()=>{ensureAudio();const out={};const cols=['nine','seven','spread','triad','six','thirteen','sus','sus2','quartal'];
 const keep=S.scale;
 for(const sc of Object.keys(SCALES)){S.scale=sc;try{applyScale()}catch(e){continue}
  const scale=SCALE.map(q=>((q%12)+12)%12);
  for(let ci=0;ci<CH.length;ci++){const C=CH[ci];if(!C||!C.t||ci===14)continue;
   const rp=((C.off%12)+12)%12;const ct=C.t.map(t=>(rp+t)%12);
   if(!ct.every(x=>scale.includes(x)))continue; // only chords that fit the scale
   for(const col of cols){let iv;try{iv=colourIntervals(ci,col)}catch(e){continue}
    const pcs=iv.map(t=>(rp+t)%12);
    const outKey=pcs.filter(p=>!scale.includes(p)).length;
    const rub=pcs.filter(p=>!ct.includes(p)&&ct.includes((p+11)%12)).length;
    const k=col;out[k]=out[k]||{chords:0,outKey:0,rub:0,ex:[]};out[k].chords++;if(outKey)out[k].outKey++;if(rub)out[k].rub++;
    if(outKey&&out[k].ex.length<3)out[k].ex.push(sc+' '+C.n+'@'+rp)}}}
 S.scale=keep;applyScale();
 const pool={};try{for(let i=0;i<300;i++){const c=deal('keys')[0];const cc=c&&c.f&&(c.f.col||c.f.colour);pool[cc]=(pool[cc]||0)+1}}catch(e){pool.err=String(e)}
 return {out,pool}}'''
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); await pg.goto('http://127.0.0.1:8797/index.html'); await pg.wait_for_timeout(900)
        r=await pg.evaluate(JS)
        print('colour: in-key chords tested | colour adds an OUT-OF-KEY note | colour adds a note a half step above a chord tone')
        for k,v in r['out'].items(): print(f"  {k:9s} {v['chords']:4d} | {v['outKey']:4d} ({100*v['outKey']/v['chords']:3.0f}%) | {v['rub']:4d} ({100*v['rub']/v['chords']:3.0f}%)  e.g. {v['ex']}")
        print('keys card colours dealt (300 deals):',r['pool'])
        await b.close()
asyncio.run(main())
