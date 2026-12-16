import asyncio, http.server, socketserver, threading, functools, json, base64, sys
from playwright.async_api import async_playwright
D='/home/claude/superrated/dasco/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',8795),functools.partial(Q,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async(seed)=>{let sd=seed;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 const notes=[];const keep=MT;MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){for(const x of (Array.isArray(m)?m:[m]))notes.push([p,t,x,len||0,S.ciNow])}return keep(p,t,m,len,vel)};
 const stems=await new Promise(async res=>{window.exportPack=async(taps,t0,len,kind)=>{const o={t0,len};for(const [n,tp] of taps){const f=tp.file(n),ab=await f.blob.arrayBuffer(),u=new Uint8Array(ab),dv=new DataView(ab);
   let off=12,doff=0,dlen=0,sr=48000,ch=2,bits=24;while(off<u.length-8){const id=String.fromCharCode(u[off],u[off+1],u[off+2],u[off+3]),sz=dv.getUint32(off+4,true);
    if(id==='fmt '){ch=dv.getUint16(off+10,true);sr=dv.getUint32(off+12,true);bits=dv.getUint16(off+22,true)}if(id==='data'){doff=off+8;dlen=sz;break}off+=8+sz+(sz%2)}
   const bps=bits/8,fr=dlen/(bps*ch),dec=4,N=Math.floor(fr/dec),out=new Float32Array(N);
   for(let i=0;i<N;i++){let s=0;for(let k=0;k<dec;k++){const b=doff+((i*dec+k)*ch)*bps;let v=bits===24?(u[b]|u[b+1]<<8|u[b+2]<<16):dv.getInt16(b,true);if(bits===24&&v>8388607)v-=16777216;s+=v/(bits===24?8388608:32768)}out[i]=s/dec}
   const by=new Uint8Array(out.buffer);let bin='';for(let i=0;i<by.length;i+=8192)bin+=String.fromCharCode.apply(null,by.subarray(i,i+8192));o[n]={sr:sr/dec,b64:btoa(bin)}}MREC=null;res(o)};
   try{await exportFast('loop')}catch(e){res({err:String(e)})}});
 MT=keep;
 return {stems,notes,key:S.key,slots:S.slots,snd:Object.fromEntries(['bass','keys','chank','lead','hstr'].map(p=>[p,sndId(p)])),
   chords:Object.fromEntries([...new Set(notes.map(n=>n[4]))].map(ci=>[ci,chordNotes(ci,0,true).map(x=>((x%12)+12)%12)]))}}'''
async def main():
    seeds=[int(x) for x in sys.argv[1:]] or [5001,5002,5003,5004,5005,5006]
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        for sdv in seeds:
            await pg.goto('http://127.0.0.1:8795/index.html'); await pg.wait_for_timeout(900)
            r=await pg.evaluate(JS,sdv); json.dump(r,open(f'/home/claude/work/pitch_{sdv}.json','w'))
            print(sdv,list(r['stems'].keys()),len(r['notes']),r['snd'],flush=True)
        print('errs',errs[:3]); await b.close()
asyncio.run(main())
