"""Every step, writer and sheet once at 360x702: the buttons, knobs and inputs on it, and a picture. For "what can go?" questions."""
from serve import *


JS="""()=>{const v=x=>{const r=x.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(x).visibility!=='hidden'};const sh=document.querySelector('#sheet');const open=sh&&v(sh)&&document.querySelector('#box')&&v(document.querySelector('#box'));const R=open?document.querySelector('#box'):document.body;
 const t=x=>x.innerText.replace(/\\s+/g,' ').trim().slice(0,34);const small=[...R.querySelectorAll('button')].filter(x=>v(x)&&x.getBoundingClientRect().height<36).length;
 return (open?'[SHEET] ':'')+'B'+[...R.querySelectorAll('button')].filter(v).length+' small'+small+' :: '+[...R.querySelectorAll('button')].filter(v).map(t).join(' | ')+' ## KN '+[...R.querySelectorAll('.knob b')].filter(v).map(t).join(',')+' ## IN '+[...R.querySelectorAll('input,select,summary')].filter(v).map(x=>x.type||x.innerText).join(',')}"""


async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':360,'height':702});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]))
    await pg.goto(URL);await pg.wait_for_timeout(1500)
    n=[0]
    async def snap(name,js=None,wait=350):
      try:
        if js: await pg.evaluate(js)
        await pg.wait_for_timeout(wait);r=await pg.evaluate(JS);print('\n@',n[0],name,'\n ',r);await pg.screenshot(path=OUT + f'/c{n[0]:02d}.png');n[0]+=1
      except Exception as e: print('\n@ FAIL',name,str(e)[:140])
    await snap('start')
    await pg.evaluate("()=>{ensureAudio();revDeal(6121,PACK_BY['cosmic']);stop();S.mode='walk';S.wTweak=false;refresh()}")
    W=await pg.evaluate("WALK");print(W)
    for i,w in enumerate(W): await snap('step '+w,f"()=>{{try{{closeSheet()}}catch(e){{}};S.wTweak=false;goStep({i});refreshWalk()}}")
    for w in('key','feel','sample'): await snap('knobs '+w,f"()=>{{const i=WALK.indexOf('{w}');if(i>=0)goStep(i);S.wTweak=true;refreshWalk();drawKnobs('{w}')}}")
    for q in('drums','bass','keys','chank','lead','hstr'): await snap('write '+q,f"()=>{{try{{closeSheet()}}catch(e){{}};goStep(WALK.indexOf('{q}'));S.wTweak=true;refreshWalk();document.querySelector('#wedit').click()}}",700)
    await snap('arp top',"()=>{S.mineMode=null;try{mineClosed()}catch(e){};goStep(WALK.indexOf('lead'));S.wTweak=true;S.kPg={...S.kPg,lead:'top'};refreshWalk();drawKnobs('lead')}")
    for s in ['menuSheet()','libSheet("grooves")','newGrooveAsk()','grooveSaveSheet()','clipSheet()','exportAllAsk()','backupSheet()','helpSheet(0)','setSheet()','keySheet()','layerSheet()','reportSheet()','sndSheet("lead")','sndSheet("bass")','sndSheet("drums")','kitSoundSheet()','lfoSheet("lead")','humSheet()','rhythmSheet()','strumSheet()','strStyleSheet()','slotSheet(0)','flourishSheet()']:
      await snap(s,"()=>{try{closeSheet()}catch(e){};"+s+"}")
    await pg.evaluate("()=>{try{closeSheet()}catch(e){}}")
    await snap('song',"()=>{[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='SONG').click()}",900)
    print(er);await b.close()
asyncio.run(main())
print('pictures in', OUT)
