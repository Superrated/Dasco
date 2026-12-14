import mido,glob,collections,statistics as st,sys
sys.path.insert(0,'/tmp/prog')
ROOT='/tmp/corpus/dasco-corpus-and-metrics/corpus/disco-reference-midi/midi'
files=sorted(glob.glob(ROOT+'/*.mid')+glob.glob(ROOT+'/*/*.mid'))
def load(f):
    m=mido.MidiFile(f);tpb=m.ticks_per_beat;G=collections.defaultdict(list);P={};N={}
    for ti,tr in enumerate(m.tracks):
        t=0;on={}
        for msg in tr:
            t+=msg.time
            if msg.type=='track_name':N[ti]=msg.name.lower()
            if msg.type=='program_change':P[(ti,msg.channel)]=msg.program
            if msg.type=='note_on' and msg.velocity>0:on[(msg.channel,msg.note)]=t
            elif msg.type in('note_off','note_on') and (msg.channel,msg.note) in on:
                s=on.pop((msg.channel,msg.note));G[(ti,msg.channel)].append((s/tpb,max(1,t-s)/tpb,msg.note))
    return G,P,N
def role(k,P,N):
    p=P.get(k,-1);n=N.get(k[0],'')
    if k[1]==9: return None
    if 0<=p<=7 or 16<=p<=20 or any(w in n for w in('piano','rhodes','keys','organ','clav','wurl','ep ')): return 'keys'
    if 24<=p<=31 or 'guit' in n or 'gtr' in n: return 'guitar'
    return None
S={r:{'groups':0,'single':0,'size3':0,'q':0,'odd':0,'off8':0,'durmid':0,'dur':[],'gpb':[],'bars':0,'step0':0} for r in('keys','guitar')}
nfile={'keys':0,'guitar':0};skipped={'keys':0,'guitar':0};EXCL=True
for f in files:
    try:G,P,N=load(f)
    except: continue
    for k,v in G.items():
        r=role(k,P,N)
        if not r or len(v)<20: continue
        nfile[r]+=1;v=sorted(v);grs=[]
        for s,d,p in v:
            if grs and s-grs[-1][0]<0.06: grs[-1][1].append((d,p))
            else: grs.append([s,[(d,p)]])
        sing=sum(len(n)==1 for _,n in grs)/len(grs)
        if EXCL and sing>0.8: skipped[r]+=1; continue
        X=S[r];bars=collections.Counter();b0=set()
        for s,notes in grs:
            X['groups']+=1;n=len(notes)
            if n>=2: X.setdefault('pit',[]).extend(p for d,p in notes);X['single']+=n==1;X['size3']+=n==3
            st16=round((s%4)*4)%16
            X['q']+=st16%4==0;X['odd']+=st16%2==1;X['off8']+=st16%4==2
            md=st.median(d for d,p in notes);X['dur'].append(md);X['durmid']+=0.5<=md<1
            b=int(s//4);bars[b]+=1
            if st16==0:b0.add(b)
        if bars:
            lo,hi=min(bars),max(bars);act=[bars.get(b,0) for b in range(lo,hi+1)]
            X['gpb'].append(st.median(act));X['bars']+=len(act);X['step0']+=len(b0)
for r,X in S.items():
    g=X['groups']
    print(r,'parts',nfile[r],'skipped mostly-single-note parts',skipped[r],'groups',g)
    print('  single-note %',round(X['single']/g*100,1),' size-3 %',round(X['size3']/g*100,1))
    print('  quarter grid %',round(X['q']/g*100,1),' odd 16ths %',round(X['odd']/g*100,1),' offbeat 8ths %',round(X['off8']/g*100,1))
    print('  bars with step-0 hit %',round(X['step0']/X['bars']*100,1),' median groups/bar (median of parts)',st.median(X['gpb']))
    print('  0.5-1 beat groups %',round(X['durmid']/g*100,1),' <0.25 beat %',round(sum(d<0.25 for d in X['dur'])/g*100,1),' >=1 beat %',round(sum(d>=1 for d in X['dur'])/g*100,1))

for r,X in S.items(): print(r,'median pitch of chord hits',st.median(X['pit']))
