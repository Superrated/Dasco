import asyncio,sys,base64,json,os,time
import asyncio,sys
sys.path.insert(0,'/home/claude/dasco/tests')
from playwright.async_api import async_playwright
import http.server,threading,functools,os
os.chdir('/home/claude/dasco')
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8935),H);threading.Thread(target=srv.serve_forever,daemon=True).start()

import numpy as np,scipy.io.wavfile as w
SETUP="()=>{let sd0=11;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;try{closeSheet()}catch(e){};document.querySelectorAll('#welcome,.welcome').forEach(e=>e.remove());ensureAudio();newLoop(false);for(const q of ['drums','keys','bass','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);goStep(WALK.indexOf('keys'));S.wTweak=false;refreshWalk();return WALK.join()}"
async def main():
  crates=[int(x) for x in sys.argv[1].split(',')];per=int(sys.argv[2])
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':360,'height':702})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    fails=[];pg.on('requestfailed',lambda r:fails.append(r.url[:90]) if 'archive' in r.url or 'loc.gov' in r.url or 'ccmixter' in r.url else None)
    await pg.goto('http://127.0.0.1:8935/index.html');await pg.wait_for_timeout(1500);await pg.evaluate(SETUP)
    await pg.evaluate('''()=>{ensureAudio();stop();goStep(WALK.indexOf('sample'));window.W=ms=>new Promise(r=>setTimeout(r,ms));window.b64=(f,st)=>{const n=Math.floor(f.length/st),i=new Int16Array(n);for(let k=0;k<n;k++){let s=0;for(let j=0;j<st;j++)s+=f[k*st+j];i[k]=Math.max(-32768,Math.min(32767,s/st*32767))}const u=new Uint8Array(i.buffer);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(s)}}''')
    for c in crates:
      for i in range(per):
        fails.clear()
        try:
          r=json.loads(await asyncio.wait_for(pg.evaluate('''async(c)=>{S.digG=c<0?-1:100+c;const t=performance.now(),id0=DIG&&DIG.id;let ok=null,err='';try{ok=await crateDig()}catch(e){err=e.message}stop();const ms=Math.round(performance.now()-t);
            const o={crate:c<0?'ANY':DIG_GENRES[c][0],ok,ms,err,said:(document.querySelector('#wsgt')||{}).textContent};
            if(DIG&&DIG.id!==id0){bandFitScores();const sr=DIG.buf.sampleRate;Object.assign(o,{id:DIG.id,title:(DIG.title||'').slice(0,60),who:(DIG.credit||{}).artist,year:(DIG.credit||{}).year,secs:Math.round(DIG.buf.duration),bpm:+DIG.bpm.toFixed(1),conf:+(DIG.conf||0).toFixed(1),beatless:DIG.beatless,loose:!!DIG.loose,stretch:+DIG.stretch.toFixed(2),kind:SMP.kind,semi:+smpSemi().toFixed(1),role:smpMix(),
              cands:DIG.cands.map(q=>[q.kind,+(q.s/sr).toFixed(2),+(q.bpm||0).toFixed(1),cutWord(q.fit)]),rec:b64(DIG.buf.getChannelData(0),2),recsr:sr/2,loop:b64(SMP.buf.getChannelData(0),1),loopsr:SMP.buf.sampleRate})}
            S.smpPicking=false;S.smpSolo=false;return JSON.stringify(o)}''',c),150))
        except Exception as e:
          r={'crate':c,'err':'PY '+str(e)[:120]}
        n=f"{c}_{i}_{int(time.time())%100000}"
        for k in('rec','loop'):
          if k in r: w.write(f'/tmp/rec/real/{n}_{k}.wav',int(r[k+'sr']),np.frombuffer(base64.b64decode(r.pop(k)),'<i2'))
        r['n']=n;r['fails']=list(dict.fromkeys(fails))[:4]
        open('/tmp/rec/real/log.jsonl','a').write(json.dumps(r)+'\n');print(json.dumps(r)[:520],flush=True)
    print('pageerrors',errs[:5]);await b.close()
asyncio.run(main())
