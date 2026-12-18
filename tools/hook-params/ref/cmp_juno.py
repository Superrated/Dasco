import json,math,statistics,sys
import os
HERE=os.path.dirname(os.path.abspath(__file__))
import re
src=open(os.path.join(HERE,'juno.py')).read().split("cat={r['Name']")[0]; exec(src)   # my own helpers (hz table reader, cutoff, times)
J=json.load(open(os.environ.get('OUT','/tmp/juno106.json')));raw={}
for m in re.finditer(r'MakePreset\("([^"]+)",\s*(.*?)\);',open(R+'KR106_Presets.h').read()): raw[m.group(1)]=[float(x) for x in m.group(2).split(',')]
def junoH(name,t,P=72):
    v=raw[name];f,res,env,vl,kbd,vca,A,D,S=v[10:19];inv=v[34]>0;o=int(v[29])-1
    a=atk_ms(A)/1000;tau=dr_ms(D)/1000/math.log(10)
    lvl=min(1,t/a) if t<a else S+(1-S)*math.exp(-(t-a)/tau)
    return cutoff(f,env,kbd,lvl,P-12*o,inv)/(440*2**((P-69)/12))
H=json.load(open(os.path.join(HERE,'..','hook2.json')))['HOOK2']
def oursH(k,t,P=72):
    p=H[k];hzn=440*2**((P-69)/12);fa=p.get('fa') or 0.002;fd=p.get('fd') or 0.3;fs=p.get('fs') or 0
    ta=fa/2.5*math.log(1.15/0.15)   # the engine's attack: aims at 1.15, stops at 1
    lvl=min(1,1.15*(1-math.exp(-t/(fa/2.5)))) if t<ta else fs+(1-fs)*math.exp(-(t-ta)/(fd/3))
    return p['cut']*(hzn/261.6)**(0.5 if p.get('kt') is None else p['kt'])*2**((p.get('fe') or 0)*lvl)*2**((p.get('vel') or 0)*0.15)/hzn
T=(0.03,0.12,0.25,0.5,1.0)
print('filter opening in harmonics of the note at C5, by time into the note (s): '+' '.join(map(str,T)))
jb=[p['name'] for p in J if p['cat']=='Brass'];rows=[]
for n in jb: r=[junoH(n,t) for t in T];rows.append(r);print('  JUNO %-20s'%n[:20],' '.join('%5.1f'%x for x in r))
print('  JUNO brass median    ',' '.join('%5.1f'%statistics.median(r[i] for r in rows) for i in range(len(T))))
jp=[p['name'] for p in J if p['cat']=='Pad/Strings'];rows=[[junoH(n,t) for t in T] for n in jp]
print('  JUNO pad/str median  ',' '.join('%5.1f'%statistics.median(r[i] for r in rows) for i in range(len(T))))
for k in ['warmbrass','obbrass','p5brass','hornens','softhorns','frenchfilter','spacelead','junopoly','odyssey','fatsoft']:
    print('  OURS %-20s'%k,' '.join('%5.1f'%oursH(k,t) for t in T))
