import json
from playwright.sync_api import sync_playwright
JS="""([a,b])=>{ ensureAudio(); if(!REV)REV={open:false}; const out=[]; const nm=(p,id)=>{const s=(SOUNDS[p]||[]).find(q=>q[0]===id);return s?s[1]:id};
 for(let i=a;i<b;i++){ const pk=PACKS[i%PACKS.length]; revDeal(50000+i*37, pk);
   const r={i, pack:pk.id, world: typeof worldId==='function'?worldId():S.world, bpm:S.bpm, scale:S.scale, slots:S.slots.slice(), cards:{}, snd:{}};
   for(const p of REV_PARTS){ r.cards[p]=(S.walk.cur[p]||{}).title||'-'; r.snd[p]=nm(p,sndId(p)); }
   r.borrowed = S.slots.filter(ci=>CH[ci] && ((SCALES[S.scale]||SCALES.aeolian).s||[]).indexOf(((CH[ci].off%12)+12)%12)<0).length;
   out.push(r);} return out; }"""
R=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--mute-audio'])
  for c in range(0,2000,250):
    pg=b.new_page(); pg.set_default_timeout(300000); pg.goto('http://localhost:8766/index.html'); pg.wait_for_timeout(1200)
    R+=pg.evaluate(JS,[c,c+250]); pg.close()
  b.close()
json.dump(R,open('/tmp/clean/pairs.json','w')); print(len(R))
