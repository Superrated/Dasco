#!/usr/bin/env python3
"""THE LOCK PASS gauge (2026-12-19): one interlock distance to the records\x27 8-bar sections (mean |dealt - records| / records
over 11 measures: interplay lone / pile3 / push_shared / gtr_bass_same / keys_gtr_same / hook_bass_same / bass_on_kick /
comp_on_kick, glue thin / bs_rest / c_keys).   python3 tools/lab/lockdist.py DEAL.json [MORE.json ...]  (run from the repo root)
Notes only, diagnostic, never a gate."""
import json,sys;sys.path.insert(0,'tools/lab');import interplay as ip, glue, statistics as st
K=['lone','pile3','push_shared','gtr_bass_same','keys_gtr_same','hook_bass_same','bass_on_kick','comp_on_kick']
def M(path,rec=False):
  G=json.load(open(path)); R=[]
  for g in G:
    if g.get('err'):continue
    if rec:
      g=dict(g)
      for k in ('notes','parts'):
        if isinstance(g.get(k),str): g[k]=eval(g[k],{'None':None})
    m=ip.measure(g); x=glue.gauges(g)
    if m: m.update({k:x[k] for k in ('thin','held','bs_rest','c_keys')}); R.append(m)
  return {k:st.mean([r[k] for r in R if r.get(k) is not None]) for k in K+['thin','bs_rest','c_keys']}
rec=M('../dascopriv/sections/sections8.json',True)
for p in sys.argv[1:]:
  d=M(p); D=sum(abs(d[k]-rec[k])/rec[k] for k in d)/len(d)
  print('%-10s dist=%.3f '%(p.split('/')[-1],D)+' '.join('%s=%.0f'%(k[:8],d[k]) for k in d))
print('records              '+' '.join('%s=%.0f'%(k[:8],rec[k]) for k in rec))
