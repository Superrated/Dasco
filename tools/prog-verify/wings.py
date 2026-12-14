import json,collections,statistics as st
D=json.load(open('/tmp/prog/roots.json'))
for M in 'AB':
  covs=[];newr=[];res=collections.Counter()
  for n,v in D.items():
    if 'plateau/Fatboy' in n: continue
    R=v[M];s0=next((i for i,x in enumerate(R) if x is not None),None)
    if s0 is None: continue
    B=[tuple(R[i:i+4]) for i in range(s0,len(R)-3,4) if None not in R[i:i+4]]
    if len(B)<6: continue
    canon=lambda b:min(b[i:]+b[:i] for i in range(4))
    C=collections.Counter(canon(b) for b in B); home,hc=C.most_common(1)[0]
    hs=set(home); cov=hc/len(B); covs.append(cov)
    nr=sum(1 for b in B if set(b)-hs)/len(B); newr.append(nr)
    # one-progression: >=85% blocks use only home roots ; strong contrast: >=15% blocks bring a new root
    only=1-nr
    res['one-progression (>=85% of blocks only home roots)' if only>=0.85 else 'contrast: new roots in >=15% of blocks']+=1
  t=sum(res.values())
  print(M,t,{k:round(c/t*100,1) for k,c in res.items()},' home exact-block coverage median',round(st.median(covs)*100),'%  new-root block share median',round(st.median(newr)*100),'%')
