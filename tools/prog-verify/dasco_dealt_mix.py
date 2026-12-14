import sys
from playwright.sync_api import sync_playwright
import json,collections,sys
JS="""([n,old])=>{PROG_OLD=old;const out=[];const packs=Object.keys(PACK_BY);for(const pk of packs){for(let i=0;i<n;i++){try{revDeal(90000+i*7, PACK_BY[pk]);
 out.push({pk, slots:S.slots.slice(), rate:S.chordRate||1, split:S.split||0, world:(worldNow()||{}).n||''})}catch(e){}}}return out}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--mute-audio']);pg=b.new_page();pg.goto('http://localhost:8768/index.html');pg.wait_for_timeout(1500)
    pg.evaluate("()=>ensureAudio()")
    R=pg.evaluate(JS,[150,len(sys.argv)>1])
json.dump(R,open('/tmp/prog/dasco.json','w'))
def bars(r):
    s=r['slots']; return [s[(b//2)%4] for b in range(8)] if r['rate']==2 else [s[b%4] for b in range(8)]
cnt=collections.Counter();hold=[0,0];per=collections.defaultdict(collections.Counter);rate=collections.Counter()
for r in R:
    B=bars(r);rate[r['rate']]+=1
    for blk in (B[:4],B[4:]):
        k=len(set(blk));cnt[k]+=1;per[r['pk']][k]+=1
    for i in range(1,8): hold[1]+=1;hold[0]+=B[i]==B[i-1]
t=sum(cnt.values())
print('deals',len(R),' chordRate',dict(rate))
print('Dasco 4-bar blocks distinct chords %',{k:round(c/t*100,1) for k,c in sorted(cnt.items())})
print('Dasco hold-continuation share of bars',round(hold[0]/hold[1]*100,1),'%')
for p,c in sorted(per.items()):
    tt=sum(c.values());print('  ',p.ljust(10),{k:round(x/tt*100) for k,x in sorted(c.items())})
