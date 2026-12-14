import json,collections,statistics as st,sys
D=json.load(open('/tmp/prog/roots.json'))
M=sys.argv[1] if len(sys.argv)>1 else 'A'
def trim(R):
    i=0;j=len(R)
    while i<j and R[i] is None:i+=1
    while j>i and R[j-1] is None:j-=1
    return R[i:j]
spans=collections.Counter();holds=[0,0];agree=[0,0]
units=collections.Counter();inunit=collections.Counter();per_world=collections.defaultdict(collections.Counter);homecov=[];songs=0
four4=0;unit44=collections.Counter()
TOL=float(sys.argv[2]) if len(sys.argv)>2 else 0.9
WIN=int(sys.argv[3]) if len(sys.argv)>3 else 16
def period(seg,maxp=8,tol=None):
    tol=tol or TOL
    for p in (1,2,4,8):
        ok=sum(seg[k]==seg[k+p] for k in range(len(seg)-p))/(len(seg)-p)
        if ok>=tol: return p
    return None
def canon(seg,p):
    pat=tuple(seg[:p]);rots=[pat[i:]+pat[:i] for i in range(p)]
    # transposition-invariant? no: keep absolute roots (same song)
    return min(rots)
for name,v in D.items():
    R=trim(v[M]);A=trim(v['A']);B=trim(v['B'])
    if len(R)<16: continue
    songs+=1
    for a,b in zip(v['A'],v['B']):
        if a is not None and b is not None: agree[0]+=a==b;agree[1]+=1
    run=1
    for k in range(1,len(R)):
        if R[k] is None or R[k-1] is None:
            if R[k-1] is not None: spans[min(run,5)]+=1
            run=1;continue
        holds[1]+=1
        if R[k]==R[k-1]: holds[0]+=1;run+=1
        else: spans[min(run,5)]+=1;run=1
    spans[min(run,5)]+=1
    # windows of 16 bars, step 1
    cls=[]
    for i in range(0,len(R)-WIN+1):
        seg=R[i:i+WIN]
        if None in seg: cls.append(None);continue
        p=period(seg)
        cls.append((p,canon(seg,p)) if p else ('none',))
    real=[c for c in cls if c]
    if not real: continue
    top,cnt=collections.Counter(real).most_common(1)[0]
    cov=cnt/len(cls)
    if top[0]!='none' and cov>=0.4:
        p=top[0];n=len(set(top[1]))
        key='vamp' if n==1 else f'{p}-bar'
        units[key]+=1;inunit[n]+=1;per_world[v['world']][key]+=1
        if p==4: unit44[n]+=1
    else:
        units['sectioned']+=1;per_world[v['world']]['sectioned']+=1
tot=sum(spans.values())
print('method',M,'songs',songs,' A/B per-bar root agreement',round(agree[0]/agree[1]*100,1),'%')
print('bars per chord (spans):',{k:round(c/tot*100,1) for k,c in sorted(spans.items())})
print('hold-continuation share of bars',round(holds[0]/holds[1]*100,1),'%')
cl=sum(v for k,v in units.items() if k!='sectioned')
print('dominant unit (% of songs):',{k:round(c/songs*100,1) for k,c in units.most_common()})
print('chords in unit (% of classified):',{k:round(c/cl*100,1) for k,c in sorted(inunit.items())},' classified',cl)
print('4-bar units by chord count',dict(unit44),' 4 chords/4 bars songs:',unit44.get(4,0))
