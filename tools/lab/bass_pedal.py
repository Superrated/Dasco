#!/usr/bin/env python3
"""PEDAL BASS, records vs Dasco lines (2026-12-18, docs/archive/lanes/bass-cards.md). Heuristic: a pedal bar = the bass's main
note held from the bar before (60%+ of its sounding time) while the upper parts' chord root changes and differs from it.
    python3 tools/lab/bass_pedal.py PATH/sections/sections8.json /tmp/bass_cards.json
The last line weighs each line by its deal share (bass_cards.mjs), so it is what a player meets."""
import json,sys,collections,statistics as st
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import scoreboard
TRI=[(r,q) for r in range(12) for q in (4,3)]
def root(w):
    best=None;bs=-1
    for r,q in TRI:
        s=w[r]*1.0+w[(r+q)%12]*0.8+w[(r+7)%12]*0.7
        if s>bs:bs=s;best=r
    return best if bs>0 else None
def bars(g):
    B=[collections.Counter() for _ in range(8)];U=[[0.0]*12 for _ in range(8)]
    for n in g['notes']:
        p,s,l,m=n[0],n[1],max(n[2],.5),n[3]
        if s<0 or s>=128: continue
        b=int(s)//16
        if p=='bass': B[b][m%12]+=l
        elif p in('keys','chank','hstr'):
            U[b][m%12]+=l
    return B,U
def ped(g):
    B,U=bars(g);bp=[(b.most_common(1)[0][0] if b else None) for b in B];ur=[root(u) for u in U]
    # bass dominance: main pc share of bass duration in bar
    dom=[(b.most_common(1)[0][1]/sum(b.values()) if b else 0) for b in B]
    pbar=0;run=0;runs=0
    for i in range(8):
        if bp[i] is None or ur[i] is None: continue
        # pedal bar: bass's main pc same as previous bar's, bass dominant >=60%, upper root differs from bass pc
        if i>0 and bp[i]==bp[i-1] and dom[i]>=.6 and ur[i]!=bp[i] and ur[i-1] is not None and ur[i]!=ur[i-1]:
            pbar+=1
    allsame=len({x for x in bp if x is not None})==1 and len({x for x in ur if x is not None})>=2 and min(d for d in dom if d)>=.6
    return pbar,allsame
R=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'sections8.json'))
out=collections.defaultdict(list)
for g in R:
    w=scoreboard.WMAP.get(g['world'])
    if w and any(n[0]=='bass' for n in g['notes']) and any(n[0] in('keys','chank','hstr') for n in g['notes']): out[w].append(ped(g))
print('RECORDS: world n | % sections with a pedal bar | pedal bars per 8 | % whole-section pedal (one bass note, chords move)')
for w,v in out.items(): print(w,len(v),round(100*sum(1 for a,b in v if a)/len(v)),round(st.mean(a for a,b in v),2),round(100*sum(1 for a,b in v if b)/len(v)))
D=json.load(open(sys.argv[2] if len(sys.argv)>2 else '/tmp/bass_cards.json'))
o2=collections.defaultdict(list);ps=collections.defaultdict(list)
for g in D:
    if g['deck']=='skip':continue
    r=ped(g);o2[g['world']].append(r);ps[(g['world'],g['style'])].append(r[0])
print('DASCO LINES (each dealable line in 5 grooves)')
for w,v in o2.items(): print(w,len(v),round(100*sum(1 for a,b in v if a)/len(v)),round(st.mean(a for a,b in v),2),round(100*sum(1 for a,b in v if b)/len(v)))
print({k:round(st.mean(v),2) for k,v in ps.items() if k[0]=='live'})
# what a player meets: each line weighed by its deal share in that world (bass_cards.mjs 'share'), averaged over contexts
acc=collections.defaultdict(lambda:[0.0,0.0])
for g in D:
    if g['deck']=='skip' or not g.get('share'):continue
    a=acc[g['world']];a[0]+=g['share']*ped(g)[0];a[1]+=g['share']
print('DEALT (deal-weighted pedal bars per 8):',{w:round(a[0]/a[1],2) for w,a in acc.items() if a[1]})
