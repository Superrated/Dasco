"""Every layer x MAIN / PATTERN / MIX at three phone sizes: height of the note picture, cut knobs, the chips and knobs on the page."""
from serve import *


async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for W,HH in SIZES:
     pg=await b.new_page(viewport={'width':W,'height':HH});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
     await pg.goto(URL);await pg.wait_for_timeout(1300)
     await pg.evaluate("()=>{ensureAudio();revDeal(6121,PACK_BY['cosmic']);stop();S.mode='walk';refresh()}")
     for q in('drums','bass','keys','chank','perc','lead','hstr'):
      for g in('notes','sound','mix'):
       r=await pg.evaluate("""async([p,g])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));goStep(WALK.indexOf(p));S.wTweak=true;S.kPg={...S.kPg,[p]:g};refreshWalk();await w(80);drawKnobs(p);await w(140);const T=q=>[...document.querySelectorAll(q)].filter(x=>x.offsetParent).map(x=>x.innerText.replace(/\\n+/g,' '));const h=q=>{const e=document.querySelector(q);return e&&e.offsetParent?Math.round(e.getBoundingClientRect().height):0};const bt=document.querySelector('#wknobs').getBoundingClientRect().bottom,cut=[...document.querySelectorAll('#wknobs .knob b,#wknobs .knob small')].filter(x=>x.offsetParent&&x.getBoundingClientRect().bottom>bt+1).length;return 'ROLL '+h('#roll')+' cut '+cut+(g==='notes'?' HEAD '+T('#wknobs .khead button').join(' | '):'')+' PG '+T('#wknobs .kpgrow button').join(' | ')+' KN '+T('#wknobs .knob b').join(',')}""",[q,g])
       print(W,HH,q,g,r)
       if W==360 and HH==702: await pg.screenshot(path=OUT + f'/j-{q}-{g}.png')
     print(errs);await pg.close()
    await b.close()
asyncio.run(main())
print('pictures in', OUT)
