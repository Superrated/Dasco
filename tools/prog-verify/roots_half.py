import mido,glob,collections,os,json,statistics as st,sys
ROOT='/tmp/corpus/dasco-corpus-and-metrics/corpus/disco-reference-midi/midi'
files=sorted(glob.glob(ROOT+'/*.mid')+glob.glob(ROOT+'/*/*.mid'))
def bars_of(m):
    tpb=m.ticks_per_beat;ev=[]
    for tr in m.tracks:
        t=0
        for msg in tr:
            t+=msg.time
            if msg.type=='time_signature': ev.append((t,msg.numerator*4/msg.denominator))
    ev=sorted(set(ev)) or [(0,4.0)]
    if ev[0][0]>0: ev=[(0,4.0)]+ev
    return [(t/tpb,b) for t,b in ev]
def bar_index(x,sig):
    # x in beats -> bar number following time-signature changes
    n=0
    for k,(t,b) in enumerate(sig):
        nt=sig[k+1][0] if k+1<len(sig) else 1e12
        if x<nt: return n+int((x-t)//b), (x-t)%b, b
        n+=int(round((nt-t)/b))
    return n,0,4
def load(f):
    m=mido.MidiFile(f);tpb=m.ticks_per_beat;G=collections.defaultdict(list);P={};names={}
    for ti,tr in enumerate(m.tracks):
        t=0;on={}
        for msg in tr:
            t+=msg.time
            if msg.type=='track_name': names[ti]=msg.name.lower()
            if msg.type=='program_change': P[(ti,msg.channel)]=msg.program
            if msg.type=='note_on' and msg.velocity>0: on[(msg.channel,msg.note)]=t
            elif msg.type in('note_off','note_on') and (msg.channel,msg.note) in on:
                s=on.pop((msg.channel,msg.note)); G[(ti,msg.channel)].append((s/tpb,max(1,t-s)/tpb,msg.note))
    return m,G,P,names
TPL={}
for r in range(12):
    for q,iv in (('maj',(0,4,7)),('min',(0,3,7))): TPL[(r,q)]=[(r+i)%12 for i in iv]
out={}
for f in files:
    m,G,P,names=load(f); sig=bars_of(m)
    gs={k:v for k,v in G.items() if k[1]!=9 and len(v)>=16}
    if not gs: continue
    def isbass(k):
        p=P.get(k,-1); nm=names.get(k[0],'')
        return (32<=p<=39) or 'bass' in nm
    mean={k:sum(n[2] for n in v)/len(v) for k,v in gs.items()}
    bc=[k for k in gs if isbass(k) and mean[k]<62] or [k for k in gs if mean[k]<52]
    bk=max(bc,key=lambda k:len(gs[k])) if bc else None
    nb=bar_index(max(n[0] for v in gs.values() for n in v),sig)[0]+1
    nb=nb*2
    BW=[[0.0]*12 for _ in range(nb)]; HW=[[0.0]*12 for _ in range(nb)]
    for k,v in gs.items():
        for s,d,p in v:
            b,off,bl=bar_index(s,sig)
            if b>=nb: continue
            if bl!=4: continue
            b=b*2+(1 if off>=2 else 0)
            w=min(d,2-(off%2))
            if k==bk: BW[b][p%12]+=w
            else: HW[b][p%12]+=w
    rootA=[];rootB=[]
    for b in range(nb):
        bw=BW[b];hw=HW[b]
        rootA.append(max(range(12),key=lambda p:bw[p]) if sum(bw)>0 else None)
        tot=[bw[p]*1.5+hw[p] for p in range(12)]
        if sum(tot)<0.5: rootB.append(None);continue
        best=max(TPL,key=lambda c:sum(tot[p] for p in TPL[c])-0.5*sum(tot[p] for p in range(12) if p not in TPL[c])+0.6*bw[c[0]])
        rootB.append(best[0])
    w=f.split('/midi/')[1]; world=w.split('/')[0] if '/' in w else 'classic'
    out[w]={'world':world,'A':rootA,'B':rootB,'bass':bool(bk)}
json.dump(out,open('/tmp/prog/roots_half.json','w'))
print(len(out),'with bass',sum(v['bass'] for v in out.values()))
