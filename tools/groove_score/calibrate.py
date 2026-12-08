import sys,json,glob,numpy as np
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score import rhythm,W as W1,GATES
from score2 import excellence,GROUPS,GW,gmean
from anchors import ANCHORS,INFO
import controls_lib
def rawsym(info):
    C=rhythm(info);X=excellence(info)
    comp=gmean([C[k] for k in W1 if k in C],[W1[k] for k in W1 if k in C])
    for k in GATES: comp*=C[k]**0.5
    G={g:gmean([X[k] for k in ks]) for g,ks in GROUPS.items()};exc=gmean(list(G.values()),[GW[g] for g in G])
    return comp**0.35*exc**0.65,comp,exc,G,X
for n,f in ANCHORS.items():
    r,c,e,G,X=rawsym(dict(INFO,ev=f()))
    print(f"{r:.2f} comp {c:.2f} exc {e:.2f} {n:20}",' '.join(f"{k} {v:.2f}" for k,v in G.items()),'| low:',{k:v for k,v in X.items() if v<0.6})
for n,ev in controls_lib.cases().items():
    r,c,e,G,X=rawsym(dict(INFO,ev=ev));print(f"{r:.2f} comp {c:.2f} exc {e:.2f} {n}")
print('--- app grooves (notes only)')
R=[]
for f in sorted(glob.glob((sys.argv[1] if len(sys.argv) > 1 else 'renders') + '/*/info.json')):
    r,c,e,G,X=rawsym(json.load(open(f)));R.append(r)
print('app raw: median %.2f  p10 %.2f  p90 %.2f  min %.2f max %.2f'%(np.median(R),np.percentile(R,10),np.percentile(R,90),min(R),max(R)))
