"""Every writer at three phone sizes: keys hidden under the bottom bar, the smallest button, the height of each row."""
from serve import *


async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=0
    for W,H in SIZES:
     for q in('drums','bass','keys','chank','lead','hstr'):
      pg=await b.new_page(viewport={'width':W,'height':H});await pg.goto(URL);await pg.wait_for_timeout(900)
      r=await pg.evaluate("""async(q)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));ensureAudio();revDeal(6121,PACK_BY['cosmic']);stop();S.mode='walk';refresh();goStep(WALK.indexOf(q));S.wTweak=true;refreshWalk();for(let k=0;k<30&&!document.querySelector(".minepage .kpkeys");k++){document.querySelector('#wedit').click();await w(300)}
       const m=document.querySelector('.minepage');if(!m)return 'no writer';const B=document.querySelector('#wknobs').getBoundingClientRect().bottom,c=[...m.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height>1&&x.getBoundingClientRect().bottom>B+1).length;const L=[];const go=(e,d)=>{for(const k of e.children){const h=Math.round(k.getBoundingClientRect().height);if(h)L.push('.'+(k.className||k.tagName).toString().replace(/ /g,'.')+':'+h);}};go(m);const mb=[...m.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height>1).map(x=>Math.round(x.getBoundingClientRect().height));return 'hidden '+c+' smallest '+Math.min(...mb)+' box '+Math.round(m.getBoundingClientRect().height)+' '+L.join(' ')}""",q)
      print(W,H,q,r);
      if H==702: await pg.screenshot(path=OUT + f'/wr-{q}.png')
      await pg.close()
    await b.close()
asyncio.run(main())
print('pictures in', OUT)
