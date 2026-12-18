"""before/after of an override render: python3 tools/hook-params/cmp.py (after OVR=... node render.mjs)"""
import json,statistics as st
A=json.load(open('tools/hook-params/measure.json'));B=json.load(open('tools/hook-params/measure-ovr.json'))
def row(m):
    g=lambda n,ph,f:m['m%d'%n][ph][f]
    return dict(up=100*st.mean(g(n,'sus','hUp') for n in(60,72)),harsh=100*st.mean(g(n,'sus','harsh') for n in(60,72)),harshE=100*st.mean(g(n,'early','harsh') for n in(60,72)),
      k3=100*st.mean(g(n,'sus','k3') for n in(60,72)),lvl=st.mean(g(n,'early','rmsDb') for n in(60,72,84)),sus=st.mean(g(n,'sus','rmsDb') for n in(60,72,84)),trem=m.get('trem72',0),tremHi=m.get('trem84',0),atk=m['attackMs'],gap=m['gapDb'],top=100*g(84,'sus','hUp'),h12=100*g(72,'sus','h12'))
for k in B:
    a,b=row(A[k]),row(B[k]);print(k);
    for n,r in(('  old',a),('  new',b)): print(n,' '.join('%s %6.2f'%(x,y) for x,y in r.items()))
    print('   level change early %+.2f dB, sustain %+.2f dB'%(b['lvl']-a['lvl'],b['sus']-a['sus']))
