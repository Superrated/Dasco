import asyncio,json,base64,os
from playwright.async_api import async_playwright
import sys
OUT=sys.argv[1] if len(sys.argv)>1 else 'renders'
URL=sys.argv[2] if len(sys.argv)>2 else 'http://localhost:8765/index.html'
PACKS=['philly','paris','modern','munich','italo','cosmic','garage','jack','rink','sunset','plateau']
JS="""async([pk,i])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();await w(200);
 S.mode='walk';S.plan=null;setPack(pk);
 const bc=dealBpm();pickBpm(bc[Math.floor(Math.random()*bc.length)]);
 const kc=dealKeys();const kk=kc[Math.floor(Math.random()*kc.length)];pickKey(kk);
 const P=['drums','bass','keys','chank','perc','lead','hstr'],cards={};
 for(const p of P){try{const D=dealPass(p);const c=D[Math.floor(Math.random()*3)];applyCard(c);cards[p]=c.title+' / '+(SOUNDS[p].find(x=>x[0]===sndId(p))||[0,sndId(p)])[1]}catch(e){cards[p]='ERR '+e.message}}
 S.mode='walk';S.walk.step=WALK.length-1;
 const lh=HOOK_LIB[S.players.lead&&S.players.lead.spec&&S.players.lead.spec.hook];const info={leadRole:lh&&lh.r||'',n:i,pack:pk,bpm:S.bpm,key:kk.title,root:S.key,scale:S.scale,scaleSteps:(SCALES[S.scale].s||SCALES[S.scale].steps||null),swing:swing(),cards};
 let cap=null;window.exportPack=async(taps,t0,len)=>{info.t0=t0;info.len=len;info.ev=(MREC&&MREC.ev||[]).filter(e=>e[1]<t0+len);MREC=null;
   cap=await Promise.all(taps.map(async([n,t])=>{const u=new Uint8Array(await new Blob(t.chunks).arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return [n,btoa(s)]}))};
 await exportFast('loop');return {info,cap}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(1500)
        n=0
        for r in range(3):
            for pk in PACKS:
                n+=1
                try: res=await pg.evaluate(JS,[pk,n])
                except Exception as e: print('fail',pk,str(e)[:200],flush=True);continue
                inf=res['info'];nm=f"{n:02d}-{pk}-{inf['bpm']}bpm";os.makedirs(f'{OUT}/{nm}',exist_ok=True)
                for st,d in res['cap']: open(f'{OUT}/{nm}/{st}.wav','wb').write(base64.b64decode(d))
                json.dump(inf,open(f'{OUT}/{nm}/info.json','w'))
                print(nm,len(inf['ev']),'notes',flush=True)
        print('errors',errs[:5]);await b.close()
asyncio.run(main())
