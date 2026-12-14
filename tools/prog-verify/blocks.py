import json,collections,re
D=json.load(open('/tmp/prog/roots.json'))
def key(n):
    b=n.split('/')[-1].lower(); b=re.sub(r'%2[0-9a-f]|[^a-z]','',b.split('__')[-1]); return b[:14]
seen=set();dups=[]
for n in sorted(D):
    k=key(n)
    if k in seen: dups.append(n)
    seen.add(k)
print('likely duplicate files',len(dups),dups[:12])
def shape(b):
    m={};s=[]
    for x in b:
        if x not in m:m[x]='ABCD'[len(m)]
        s.append(m[x])
    return ''.join(s)
for M in 'AB':
    cnt=collections.Counter();shp=collections.Counter();W=collections.defaultdict(collections.Counter)
    for n,v in D.items():
        if n in dups: continue
        R=v[M]
        st=next((i for i,x in enumerate(R) if x is not None),None)
        if st is None: continue
        for i in range(st,len(R)-3,4):
            b=R[i:i+4]
            if None in b: continue
            k=len(set(b));cnt[k]+=1;shp[shape(b)]+=1;W[v['world']][k]+=1
    t=sum(cnt.values())
    print('\nmethod',M,'4-bar blocks',t,' distinct roots per block:',{k:round(c/t*100,1) for k,c in sorted(cnt.items())})
    print(' top shapes',[(s,round(c/t*100,1)) for s,c in shp.most_common(10)])
    if M=='A':
        for w,c in sorted(W.items()):
            tt=sum(c.values());print('  ',w.ljust(8),tt,{k:round(x/tt*100) for k,x in sorted(c.items())})
