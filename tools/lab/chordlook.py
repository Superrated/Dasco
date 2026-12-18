#!/usr/bin/env python3
"""CHORD LOOK (2026-12-18, lane chord palettes): per Sound World, which chord colour is dealt, how often each part
plays the chord's 7th / 9th, and cross-layer tritones and semitone rubs (pairs of notes of different parts that sound
together), also by the chord quality under them. Notes only, fresh lab deals, a diagnostic and not a gate.

    node tools/lab/deal.mjs --n=480 --seed0=20000 > d.json && python3 tools/lab/chordlook.py d.json
"""
import json,sys
from collections import Counter,defaultdict
D=json.load(open(sys.argv[1]))
PIT=['bass','keys','chank','lead','hstr']
def qual(t):
    if len(t)<4: return '?'
    if t[1]==3: return 'm7b5' if t[2]==6 else 'm7'
    if t[1]==5: return 'sus'
    if t[3]==11: return 'maj7'
    if t[3]==10: return 'dom7'
    return 'six' if t[3]==9 else '?'
def role(iv,t):
    if iv==0: return 'root'
    if iv==t[1]: return '3rd'
    if iv==t[2]: return '5th'
    if iv==t[3]: return '7th'
    if iv in (1,2): return '9th'
    return 'other'
def grp(key):
    G=defaultdict(list)
    for g in D: G[key(g)].append(g)
    return G
def report(name,G):
    print('\n##',name)
    for k in sorted(G):
        gs=G[k]; cols=Counter(g['col'] for g in gs)
        q=Counter(); roles={p:Counter() for p in PIT}; tri=0; rub=0; pairs=0; trig=[]
        for g in gs:
            N=[n for n in g['notes'] if n[0] in PIT and 0<=n[1]<128 and n[5]!=14 and n[5]<len(g['ch'])]
            for n in N:
                root,t=g['ch'][n[5]]; roles[n[0]][role((n[3]-root)%12,t)]+=1
            # chord quality per step via keys/any note ci at that step
            st={}
            for n in N: st.setdefault(int(n[1]),n[5])
            for s,ci in st.items(): q[qual(g['ch'][ci][1])]+=1
            # cross-layer simultaneous pairs
            ev=sorted(N,key=lambda n:n[1]); gt=gp=0
            for i,a in enumerate(ev):
                for b in ev[i+1:]:
                    if b[1]>=a[1]+max(a[2],0.25): break
                    if a[0]==b[0]: continue
                    ic=abs(a[3]-b[3])%12; gp+=1
                    if ic==6: gt+=1
                    if ic in (1,11): rub+=1
            tri+=gt; pairs+=gp; trig.append(100*gt/max(gp,1))
        tq=sum(q.values()); trig.sort()
        print(f"{k:8} n={len(gs):3} tritone {100*tri/pairs:4.1f}% of pairs (grooves >3%: {100*sum(x>3 for x in trig)/len(trig):3.0f}%)  semitone rub {100*rub/pairs:4.1f}%  dom7 steps {100*q['dom7']/tq:3.0f}%  m7 {100*q['m7']/tq:3.0f}% maj7 {100*q['maj7']/tq:3.0f}%")
        if name=='world':
            print('         colour dealt:',', '.join(f"{c} {100*v/len(gs):.0f}%" for c,v in cols.most_common()))
            for p in ['keys','chank','hstr','lead','bass']:
                r=roles[p];t=sum(r.values()) or 1
                print(f"         {p:5} 7th {100*r['7th']/t:3.0f}%  9th {100*r['9th']/t:3.0f}%  other {100*r['other']/t:3.0f}%  (root/3rd/5th {100*(r['root']+r['3rd']+r['5th'])/t:3.0f}%)")
report('world',grp(lambda g:g['world']))
report('colour (all worlds)',grp(lambda g:g['col']))
report('world x triad-or-not',grp(lambda g:g['world']+('/triad' if g['col']=='triad' else '/7th+' )))
print('\n## 7ths played per part, by the groove colour')
for colset,nm in [(('triad',),'triad'),(('six',),'six'),(('sus',),'sus'),(('nine','seven','thirteen','spread','quartal'),'7th colours')]:
    roles={p:Counter() for p in PIT}; n=0
    for g in D:
        if g['col'] not in colset: continue
        n+=1
        for x in g['notes']:
            if x[0] in PIT and 0<=x[1]<128 and x[5]!=14 and x[5]<len(g['ch']):
                root,t=g['ch'][x[5]]; roles[x[0]][role((x[3]-root)%12,t)]+=1
    print(f"{nm:12} n={n:3} "+'  '.join(f"{p} 7th {100*roles[p]['7th']/max(sum(roles[p].values()),1):2.0f}% 9th {100*roles[p]['9th']/max(sum(roles[p].values()),1):2.0f}%" for p in PIT))
print('\n## tritone pairs by the chord quality under them')
tq=Counter();pq=Counter()
for g in D:
    N=sorted([n for n in g['notes'] if n[0] in PIT and 0<=n[1]<128 and n[5]!=14 and n[5]<len(g['ch'])],key=lambda n:n[1])
    for i,a in enumerate(N):
        qa=qual(g['ch'][a[5]][1])
        for b in N[i+1:]:
            if b[1]>=a[1]+max(a[2],0.25): break
            if a[0]==b[0]: continue
            pq[qa]+=1
            if abs(a[3]-b[3])%12==6: tq[qa]+=1
T=sum(tq.values());P=sum(pq.values())
for k in pq: print(f"{k:5} {100*pq[k]/P:3.0f}% of pairs, {100*tq[k]/T:3.0f}% of tritones, rate {100*tq[k]/pq[k]:.1f}%")
