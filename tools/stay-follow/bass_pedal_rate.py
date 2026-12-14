import mido, glob, os, collections, json, sys
ROOT='/tmp/corpus/dasco-corpus-and-metrics/corpus/disco-reference-midi/midi'
files=sorted(glob.glob(ROOT+'/*.mid')+glob.glob(ROOT+'/*/*.mid'))
TPL={}
for r in range(12):
    TPL[(r,'maj')]={r,(r+4)%12,(r+7)%12}; TPL[(r,'min')]={r,(r+3)%12,(r+7)%12}
def chord_of(w):
    if sum(w)<1e-6: return None
    best=None;bs=-1e9
    for k,t in TPL.items():
        s=sum(w[p] for p in t)-0.4*sum(w[p] for p in range(12) if p not in t)
        s+=0.15*w[k[0]]
        if s>bs: bs=s;best=k
    return best
def load(f):
    m=mido.MidiFile(f); tpb=m.ticks_per_beat; groups=collections.defaultdict(list); prog={}
    for ti,tr in enumerate(m.tracks):
        t=0;on={}
        for msg in tr:
            t+=msg.time
            if msg.type=='program_change': prog[(ti,msg.channel)]=msg.program
            if msg.type=='note_on' and msg.velocity>0: on[(msg.channel,msg.note)]=t
            elif msg.type in('note_off','note_on'):
                k=(msg.channel,msg.note)
                if k in on:
                    s=on.pop(k); groups[(ti,msg.channel)].append((s/tpb,max(1,t-s)/tpb,msg.note))
    return groups,prog
def poly(ns):
    ns=sorted(ns); ov=0
    for i in range(1,len(ns)):
        if ns[i][0]<ns[i-1][0]+0.05: ov+=1
    return ov/max(1,len(ns))
stats={'bass':collections.Counter(),'lead':collections.Counter()}
pos={'bass':collections.Counter(),'lead':collections.Counter()}
fit={'bass':collections.Counter(),'lead':collections.Counter()}
perfile=[];used=0;ped=collections.Counter();pf=collections.Counter()
for f in files:
    try: G,P=load(f)
    except Exception as e: continue
    gs={k:v for k,v in G.items() if k[1]!=9 and len(v)>=24}
    if len(gs)<3: continue
    info={k:(sum(n[2] for n in v)/len(v),poly(v),P.get(k,0)) for k,v in gs.items()}
    bc=[k for k,i in info.items() if 32<=i[2]<=39 and i[0]<60]
    if not bc: bc=[k for k,i in info.items() if i[0]<50 and i[1]<0.2]
    if not bc: continue
    bk=max(bc,key=lambda k:len(gs[k]))
    lc=[k for k,i in info.items() if k!=bk and i[1]<0.12 and i[0]>=60 and not(32<=i[2]<=39)]
    lk=max(lc,key=lambda k:len(gs[k])) if lc else None
    harm=[n for k,v in gs.items() if k not in(bk,lk) for n in v]
    if len(harm)<40: continue
    end=max(n[0] for v in gs.values() for n in v); nb=int(end//4)+1
    W=[[0.0]*12 for _ in range(nb)]
    for s,d,p in harm:
        b=int(s//4)
        if b<nb: W[b][p%12]+=min(d,4)
    ch=[chord_of(w) for w in W]
    used+=1; fs={'bass':collections.Counter(),'lead':collections.Counter()}
    BB={}
    for s0,d0,p0 in gs[bk]:
        if round((s0%4)*4)==0: BB[int(s0//4)]=p0%12
    for b in range(nb-1):
        a,c=ch[b],ch[b+1]
        if not a or not c or a==c: continue
        if b in BB and b+1 in BB:
            ped['pairs']+=1; ped['bass same']+= BB[b]==BB[b+1]
            if BB[b]==BB[b+1]: pf[os.path.basename(f)]+=1
    perfile.append((os.path.basename(f),dict(fs['bass']),dict(fs['lead'])))
print(ped, round(ped['bass same']/ped['pairs']*100),'% of chord changes keep the bass on the same note'); print('songs with >=8 such bars',sum(1 for v in pf.values() if v>=8),'of',used)
