"""Blind pairs on saved groove #18: three roles for the strings against the hook (2026-12-17 evening).
  low    = every strings note an octave lower (a pad under the hook)
  answer = strings only in the hook's rests (moved to the next rest within 4 steps, cut at the next hook note)
  hold   = one strings note per chord, from the chord's first step to its last (no echo of the hook)
Wraps hsVoice and the strings path of keysVoice in the page; renders exportFast('devloop').
Run from the repo root after `python3 build.py`:  python3 tools/lab/ears/render_strings_role.py [outdir]"""
import asyncio, sys, json, base64, os, importlib.util
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/lab/str'
spec=importlib.util.spec_from_file_location('run',os.path.join(ROOT,'tests/run.py')); run=importlib.util.module_from_spec(spec)
sys.argv=['run.py','__none__']
try: spec.loader.exec_module(run)
except SystemExit: pass
from playwright.async_api import async_playwright
NOTES=json.load(open(os.path.join(ROOT,'docs/listening/groove18-notes-2026-12-17.json')))['n']
HOOK=[[n[1],n[1]+n[2]] for n in NOTES if n[0]=='lead']
JS='''async(a)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();await w(400);
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.w18)),name:''});stop();
  if(S.walk)S.walk.step=WALK.length-1;S.mode='walk';S.solo=null;
  PL.forEach(q=>S.players[q].mute=!a.parts.includes(q));
  await w(1500);
  let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  const st={n:0,nostep:0,drop:0,log:[]};
  /* the hook's rests on the 128-step loop: every stretch of at least 1 step where no hook note sounds */
  const busy=new Array(1280).fill(0);a.hook.forEach(h=>{for(let i=Math.round(h[0]*10);i<Math.round(h[1]*10);i++)busy[((i%1280)+1280)%1280]=1});
  const restAt=s=>{const x=((Math.round(s*10)%1280)+1280)%1280;if(busy[x])return 0;let n=0;while(n<160&&!busy[(x+n)%1280])n++;return n/10};
  const span=s=>{const r=((Math.round(s)%128)+128)%128,id=x=>{const e=chordAt(x);return e?e.ci+'/'+e.root:''},c=id(r);let lo=r,hi=r;
    while(lo>0&&id(lo-1)===c)lo--;while(hi<127&&id(hi+1)===c)hi++;return [lo-r,hi+1-r]};
  let held=[];
  const plan=(t,len)=>{const s=arrStepOf(t),d=sd();st.n++;if(s==null){st.nostep++;return [t,len]}
    if(a.mode==='answer'){for(let k=0;k<=40;k++){const r=restAt(s+k/10);if(r>=1){return [t+k/10*d,Math.min(len,(r-0.1)*d)]}}st.drop++;return null}
    if(a.mode==='hold'){const sp=span(s),t0=t+(sp[0]-(s-Math.round(s)))*d;held=held.filter(x=>x>t0-20);
      if(held.some(x=>Math.abs(x-t0)<0.02)){st.drop++;return null}held.push(t0);return [t0,(sp[1]-sp[0])*d*0.95]}
    return [t,len]};
  const kh=hsVoice,kk=keysVoice,kc=secVoice,sh=(a.mode||'').includes('low')?-12:0;
  if(sh)secVoice=function(p){const n=kc.apply(this,arguments);if(p!=='hstr'||!Array.isArray(n))return n;st.hits=(st.hits||0)+1;return n.map(m=>m+sh)}; /* the chord hits (harp: SP.stab) go down with the lines */
  if(a.mode){
    hsVoice=function(t,m,len,slide,vel,cont){const p=plan(t,len);const s=arrStepOf(t);
      if(st.log.length<60)st.log.push([s==null?null:Math.round(s*10)/10,m,p?Math.round((p[0]-t)/sd()*10)/10:'x',p?Math.round(p[1]/sd()*10)/10:0,cont?1:0]);
      if(!p)return;return kh(p[0],m+sh,p[1],slide,vel,cont)};
    keysVoice=function(t,notes,len,o){if(!(o&&(o.forceStr||o.swell)))return kk(t,notes,len,o);const p=plan(t,len||0.3);const s=arrStepOf(t);
      if(st.log.length<60)st.log.push([s==null?null:Math.round(s*10)/10,notes.join('+'),p?Math.round((p[0]-t)/sd()*10)/10:'x','k']);
      if(!p)return;return kk(p[0],notes.map(m=>m+sh),p[1],o)}}
  const kl=leadNote;
  /* tight = the hook's notes on even 16ths lose their lateness (0.07-0.17 step, 9-21 ms); swung odd 16ths stay */
  if((a.mode||'').includes('tight'))leadNote=function(t,m,len,slide,op){const s=arrStepOf(t);if(s!=null){const r=Math.round(s),f=s-r;st.n++;
    if(r%2===0&&f>0.02&&f<0.3){t-=f*sd();st.drop++}st.log.push(Math.round(s*100)/100)}return kl(t,m,len,slide,op)};
  const r=await exportFast('devloop');leadNote=kl;hsVoice=kh;keysVoice=kk;secVoice=kc;
  if(!r||!r.taps)return {err:'no render'};
  const f=r.taps[0][1].file('x.wav');const b=new Uint8Array(await new Blob([f.blob]).arrayBuffer());
  let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));
  return {bytes:b.length,b64:btoa(s),st}}'''
ALL=['drums','perc','bass','keys','chank','lead','hstr']
MODES=[('old','keep'),('low','low'),('answer','answer'),('hold','hold')]
JOBS=[('combo_full',ALL,'low+tight'),('nostr_full',[q for q in ALL if q!='hstr'],'keep'),('tight_full',ALL,'tight')]+[(f'{n}_{tag}',parts,m) for tag,parts in (('full',ALL),('duo',['lead','hstr']),('solo',['hstr'])) for n,m in MODES]
only=os.environ.get('ONLY')
async def main():
    srv,url=run.serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=run.ARGS,executable_path=os.environ.get('CHROME') or None)
        for name,parts,mode in JOBS:
            if only and name not in only.split(','): continue
            pg=await run.page(b,url)
            r=await pg.evaluate(JS,{'parts':parts,'mode':mode,'hook':HOOK})
            if 'b64' in r: open(f'{OUT}/{name}.wav','wb').write(base64.b64decode(r['b64']))
            print(name,json.dumps({k:v for k,v in r.items() if k!='b64'}),pg.errs[:2],flush=True)
        await b.close()
    srv.shutdown()
asyncio.run(main())
