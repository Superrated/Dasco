import asyncio,sys,base64,json,os,time
sys.argv=sys.argv
import asyncio,sys
sys.path.insert(0,'/home/claude/dasco/tests')
from playwright.async_api import async_playwright
import http.server,threading,functools,os
os.chdir('/home/claude/dasco')
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8933),H);threading.Thread(target=srv.serve_forever,daemon=True).start()

import numpy as np
OUT='/tmp/rec/out';os.makedirs(OUT,exist_ok=True)
SETUP="()=>{let sd0=11;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;try{closeSheet()}catch(e){};document.querySelectorAll('#welcome,.welcome').forEach(e=>e.remove());ensureAudio();newLoop(false);for(const q of ['drums','keys','bass','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);goStep(WALK.indexOf('keys'));S.wTweak=false;refreshWalk();return WALK.join()}"
HELP='''()=>{window.W=ms=>new Promise(r=>setTimeout(r,ms));
window.b64=f=>{const i=new Int16Array(f.length);for(let k=0;k<f.length;k++)i[k]=Math.max(-32768,Math.min(32767,f[k]*32767));const u=new Uint8Array(i.buffer);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(s)};
window.ready=async()=>{if(!smpKeep())return 0;const t=performance.now();for(let i=0;i<200;i++){smpSSWarm();if(smpSSGet(false,smpSemi()))break;await W(50)}if(CHOPS[chopIdx()][0]==='flip')await W(1500);return Math.round(performance.now()-t)};
window.cap=async(node,bars)=>{stop();await W(150);S.vstep=0;const wt=await ready();start();const t0=S.nextT,n=Math.round(bars*16*sd()*ctx.sampleRate);
 const rn=new AudioWorkletNode(ctx,'dd-rec',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:2,channelCountMode:'explicit',processorOptions:{t0,n}}),m=G(0);node().connect(rn);rn.connect(m).connect(ctx.destination);
 const r=await new Promise(ok=>{rn.port.onmessage=e=>ok(e.data);setTimeout(()=>ok(null),bars*2200+4000)});stop();try{node().disconnect(rn)}catch(e){}
 if(!r)return null;const L=r.L||r[0]||(r.d&&r.d[0]);return {sr:ctx.sampleRate,L:b64(L),wt}}}'''
async def main():
  recs=sys.argv[1].split(',');mode=sys.argv[2]
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':360,'height':702})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8933/index.html');await pg.wait_for_timeout(1500)
    await pg.evaluate(SETUP);await pg.evaluate(HELP)
    print(await pg.evaluate('''()=>{ensureAudio();stop();goStep(WALK.indexOf('sample'));return JSON.stringify({bpm:S.bpm,key:S.key,scale:S.scale,slots:S.slots,ch:S.slots.map(c=>chordName(c)),sr:ctx.sampleRate})}'''))
    res={}
    async def cap(name,node='()=>M.smpLC',bars=4):
      r=await pg.evaluate(f'cap({node},{bars})')
      if not r: print('NO CAPTURE',name);return
      a=np.frombuffer(base64.b64decode(r['L']),'<i2');import scipy.io.wavfile as w;w.write(f'{OUT}/{name}.wav',r['sr'],a);return r['wt']
    for q in recs:
      d=base64.b64encode(open(f'/tmp/rec/{q}.wav','rb').read()).decode()
      info=await pg.evaluate('''async([q,d])=>{const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0)).buffer;const B=await ctx.decodeAudioData(u);S.kn.sample={};S.smpLen=32;S.smpKeep=true;S.smpKey=true;
        const D={buf:B,title:q,id:'t-'+q,genre:'DISCO & BOOGIE',credit:{artist:q,title:q,url:'u'}};const t0=performance.now();await digJudge(D);const t1=performance.now();await digShow(D,'dig');stop();const t2=performance.now();
        S.smpPicking=false;bandFitScores();const x={rec:q,judge:Math.round(t1-t0),show:Math.round(t2-t1),bpm:DIG.bpm,beatless:DIG.beatless,conf:DIG.conf,stretch:DIG.stretch,kind:SMP.kind,st:DIG.st/B.sampleRate,semi:smpSemi(),tune:SMP._ch.t,role:smpMix(),cands:DIG.cands.map(c=>[c.name,+(c.s/B.sampleRate).toFixed(3),+(c.bpm||0).toFixed(2),Object.values(c.fit).map(v=>+v.toFixed(2)).join('/')])};
        return JSON.stringify(x)}''',[q,d]);print(info,flush=True)
      if mode=='basic':
        for i in range(3):
          ok=await pg.evaluate(f"()=>{{const r=digPick({i});stop();S.smpSolo=true;smpApply();return r}}")
          if ok: await cap(f'{q}-cut{i+1}')
        await pg.evaluate("()=>{digPick(0);stop()}")
        for nm,js in [('pitch3',"setKn('sample','pitch',(12+3)/24)"),('vinyl',"setKn('sample','pitch',.5);S.smpKeep=false"),('nokey',"S.smpKeep=true;S.smpKey=false"),('beats2',"S.smpKey=true;S.smpLen=8;S.smpStart=0")]:
          await pg.evaluate('()=>{'+js+';smpApply()}');await cap(f'{q}-{nm}')
        await pg.evaluate("()=>{S.smpLen=32;S.smpSolo=false;smpApply()}")
        await cap(f'{q}-mix','()=>M.master',8)
        await pg.evaluate("()=>{S.smp.on=false}");await cap(f'{q}-band','()=>M.master',4)
      else:
        await pg.evaluate("()=>{S.smpSolo=true;flipUse(null);stop();smpApply()}");await cap(f'{q}-card-CLEAN',bars=int(sys.argv[4]) if len(sys.argv)>4 else 8)
        n=await pg.evaluate("FLIP_CARDS.length")
        for i in range(n):
          if len(sys.argv)>3 and str(i) not in sys.argv[3].split(','):continue
          nm=await pg.evaluate("""(i)=>{const c=FLIP_CARDS[i],o={n:c[1],fam:c[0],chop:c[3],set:c[4]};if(c[3]==='flip'){flipBest();o.flip=S.kn.sample.flip;o.flipOct=S.kn.sample.flipOct}if(c[4].len===8)o.start=bestPair();flipUse(o);stop();return c[1]}""",i)
          await cap(f'{q}-card-{nm}',bars=int(sys.argv[4]) if len(sys.argv)>4 else 8)
    print('errors',errs);await b.close()
asyncio.run(main())
