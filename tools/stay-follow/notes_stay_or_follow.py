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
perfile=[];used=0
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
    BB=collections.defaultdict(dict)
    for s0,d0,p0 in gs[bk]:
        st0=round((s0%4)*4)
        if st0<16: BB[int(s0//4)][st0]=p0
    for role,key in(('bass',bk),('lead',lk)):
        if key is None: continue
        bars=collections.defaultdict(dict)
        for s,d,p in gs[key]:
            st=round((s%4)*4)
            if st>=16: continue
            bars[int(s//4)][st]=p
        for b in range(nb-1):
            a,c=ch[b],ch[b+1]
            if not a or not c: continue
            B1a,B1b=BB.get(b,{}).get(0),BB.get(b+1,{}).get(0)
            if B1a is None or B1b is None: continue
            ra,rc=B1a%12,B1b%12
            if role=='bass' and (a[0]!=ra or c[0]!=rc): continue   # confident bars only
            if ra==rc: continue
            D=(rc-ra)%12; A,B=bars.get(b,{}),bars.get(b+1,{})
            newc=TPL[(rc,c[1])] if c[0]==rc else {rc,(rc+7)%12}
            for st in set(A)&set(B):
                if role=='bass' and st==0: continue
                pa,pb=A[st]%12,B[st]%12
                k='stay' if pa==pb else 'follow' if pb==(pa+D)%12 else 'other'
                stats[role][k]+=1; fs[role][k]+=1
                pos[role][('onbeat' if st%4==0 else 'off')+':'+k]+=1
                if k=='stay':
                    fit[role]['fits' if pb in newc else 'rubs' if any((pb-q)%12 in(1,11) for q in newc) else 'colour']+=1
    perfile.append((os.path.basename(f),dict(fs['bass']),dict(fs['lead'])))
print('files used',used,'of',len(files))
for r in stats: 
    t=sum(stats[r].values()); print(r,t,{k:round(v/t*100) for k,v in stats[r].items()} if t else '')
    print(' pos',{k:v for k,v in sorted(pos[r].items())})
    ft=sum(fit[r].values()); print(' stayed notes vs new chord',{k:round(v/ft*100) for k,v in fit[r].items()} if ft else '')
# per file share of songs where bass stays >=30%
def share(role,th):
    n=s=0
    for fn,b,l in perfile:
        d=b if role=='bass' else l; t=sum(d.values())
        if t>=8: n+=1; s+= d.get('stay',0)/t>=th
    return s,n
print('songs bass stay>=30%',share('bass',.3),' >=60%',share('bass',.6))
print('songs lead stay>=30%',share('lead',.3),' >=60%',share('lead',.6))
