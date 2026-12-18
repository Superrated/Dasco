"""Hook patch assessment from parameters.
Part A = numbers computed from the parameter table alone (the engine's own cutoff formula).
Part B = numbers measured on a Node render of the same parameters (render.mjs)."""
import json,statistics as st,math
H=json.load(open('tools/hook-params/hook2.json'));M=json.load(open('tools/hook-params/measure.json'))
P=H['HOOK2'];ban=set(H['DEAL_BAN'])|set(H['LEAD_SKIP']);off={'housepiano','dxclav','dxclav3'};TRIM=H.get('TRIM') or {}
inw=lambda k:[w[:2].upper() for w,v in H['worlds'].items() if k in v]
hz=lambda m:440*2**((m-69)/12)
def harm(p,m,env,vel=0.9):   # how many harmonics of the note the filter lets through (cutoff / note pitch)
    c=p.get('cut',2000)*(hz(m)/261.6)**(0.5 if p.get('kt') is None else p['kt'])*2**((p.get('fe') or 0)*env)*2**((p.get('vel') or 0)*(vel-0.75))
    return c/hz(m)
rows=[]
for k,m in M.items():
    if k in off or k=='acidline': continue
    p=P[k];L=p.get('L',[]);dx='dx' in p;g=lambda n,ph,f:m['m%d'%n][ph][f]
    main=[l for l in L if (l.get('o') or 0)==0] or L
    r=dict(id=k,name=p.get('n'),w=','.join(inw(k)),dealt=k not in ban and bool(inw(k)),dx=dx,
      waves='+'.join((l.get('w')+('x%d'%l['u'] if l.get('u',1)>1 else '')+('%+d'%l['o'] if l.get('o') else '')) for l in L) if not dx else 'DX FM',
      voices=sum(l.get('u',1) for l in L),det=max([l.get('det',0) for l in L]+[0]),
      saw=any(l.get('w') in('saw','sq','sync') for l in L),pure=all(l.get('w') in('sin','tri','noise') or (l.get('w')=='fm' and (l.get('fi') or 0)<1) for l in L) if not dx else False,
      lowlayer=any((l.get('o') or 0)<0 for l in L) or (H['LEAD_PARTNER'].get(k,[0,0])[1]<0),
      cho=p.get('cho') or 0,drv=p.get('drv') or 0,res=p.get('res') or 0,fd=p.get('fd') or 0.3,a=p.get('a') or 0,rel=p.get('r') or 0.15,
      hS=[harm(p,n,p.get('fs') or 0) for n in(60,72,84)] if not dx else None, hP=[harm(p,n,1) for n in(60,72,84)] if not dx else None,
      # measured
      up=st.mean(g(n,'sus','hUp') for n in(60,72)), upE=st.mean(g(n,'early','hUp') for n in(60,72)),
      harsh=st.mean(g(n,'sus','harsh') for n in(60,72)), harshE=st.mean(g(n,'early','harsh') for n in(60,72)), k3=st.mean(g(n,'sus','k3') for n in(60,72)),
      body=g(72,'sus','h12'), bodyTop=g(84,'sus','h12'), upTop=g(84,'sus','hUp'), upLow=g(60,'sus','hUp'),
      atk=m['attackMs'],gap=m['gapDb'],lvl=st.mean(g(n,'early','rmsDb') for n in(60,72,84))+(TRIM.get(k) or 0),
      velUp=m['m72']['early']['hUp']-m['soft']['hUp'])
    rows.append(r)
med=st.median(r['lvl'] for r in rows if r['dealt'])
for r in rows:
    f=[]
    # the project's own warm recipe (44f-patch-data.js): detuned saws, filter mostly closed and moving slowly, chorus, a little drive
    rec=[r['saw'] and r['voices']>=3 and 5<=r['det']<=16, (r['hS'] is not None and 1.5<=r['hS'][1]<=6), r['fd']>=0.3, r['cho']>=0.3, 0.25<=r['drv']<=0.65, r['lowlayer']]
    r['recipe']=sum(rec); r['rec']=''.join('✓' if x else '·' for x in rec)
    if r['up']<0.004 and r['voices']<3: f.append('THIN')       # a held note is almost only its fundamental, and one voice
    if r['harsh']>0.12: f.append('HARSH')                       # 2-5 kHz share in the sustain (research doc: 0.15 = dominance)
    elif r['harshE']>0.25: f.append('BITE')                     # bright only in the attack
    if r['upLow']>0.03 and r['upTop']<r['upLow']*0.1: f.append('DULLS-UP')   # loses its harmonics towards the top octave
    if r['gap']>-10: f.append('SMEAR')                          # an 8th-note line leaves the gaps < 10 dB down
    if r['atk']>45: f.append('SLOW')
    if abs(r['lvl']-med)>4: f.append('LVL%+.0f'%(r['lvl']-med))
    if r['hS'] and r['hS'][1]<1.2: f.append('CLOSED')           # sustain cutoff at or under the note itself at C5
    r['flags']=f
json.dump(rows,open('tools/hook-params/assess.json','w'))
if __name__=='__main__':
    rows.sort(key=lambda r:(not r['dealt'],-r['recipe'],r['up']))
    print('%-12s %-11s %-22s %3s %4s | %-6s %-14s %-14s | %5s %6s %6s %5s %5s %5s | %s'%('patch','worlds','layers','v','det','recipe','harm sus C4/5/6','harm peak','up%','harsh%','atkH%','atk','gap','lvl','flags'))
    for r in rows:
        hs='/'.join('%.1f'%x for x in r['hS']) if r['hS'] else '-';hp='/'.join('%.0f'%x for x in r['hP']) if r['hP'] else '-'
        print('%-12s %-11s %-22s %3d %4.0f | %-6s %-14s %-14s | %5.1f %6.1f %6.1f %5.0f %5.0f %+5.1f | %s'%(r['id'],r['w'] if r['dealt'] else '(not dealt)',r['waves'][:22],r['voices'],r['det'],r['rec'],hs,hp,100*r['up'],100*r['harsh'],100*r['harshE'],r['atk'],r['gap'],r['lvl']-med,' '.join(r['flags'])))
