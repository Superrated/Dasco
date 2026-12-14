import os
import json,statistics,os
ex=json.load(open('excluded.json'))['excluded']
exw={}
for e in ex: exw.setdefault(e['world'],set()).add(os.path.basename(e['file']))
rng={(x['world'],x['f']):x for x in json.load(open('rng.json'))}
MET=['bass_notes_bar','bass_octave_jumps_per_bar','bass_rest_bars_pct','hook_notes_per_bar','hook_rest_bars_pct','hook_register_median','chord_change_rate','root_change_rate','syncopation_pct','repeat_bar_pct','clash_total','notes_per_bar']
NICE={'bass_notes_bar':'bass notes/bar','bass_octave_jumps_per_bar':'bass octave jumps/bar','bass_rest_bars_pct':'bass rest bars %','hook_notes_per_bar':'hook notes/bar','hook_rest_bars_pct':'hook rest bars %','hook_register_median':'hook register','chord_change_rate':'chord changes','root_change_rate':'root changes','syncopation_pct':'syncopation %','repeat_bar_pct':'repeat bars %','clash_total':'clash %','notes_per_bar':'notes/bar','bpm':'tempo BPM','bass_span':'bass 4-bar span','lead_span':'hook 4-bar span','strings_span':'strings 4-bar span'}
def med(v):
    v=[x for x in v if isinstance(x,(int,float))]
    return round(statistics.median(v),2) if v else None
out={};lines=[]
for w in ['classic','cosmic','garage','italo','jack','modern','munich','paris','philly','plateau','rink','sunset']:
    d=json.load(open(f'an_{w}.json'))
    for x in d:
        r=rng.get((w,os.path.basename(x['name'])))
        x['bpm']=r and r['bpm']
        for k in ('bass','lead','strings'): x[k+'_span']=r and r.get(k,{}).get('win_med')
    keep=[x for x in d if os.path.basename(x['name']) not in exw.get(w,set())]
    row={}
    for m in MET+['bpm','bass_span','lead_span','strings_span']:
        a,b=med([x.get(m) for x in d]),med([x.get(m) for x in keep])
        row[m]=(a,b)
    out[w]={'n':(len(d),len(keep)),'metrics':row}
json.dump(out,open('cmp.json','w'),indent=1)
# print notable changes
for w,o in out.items():
    ch=[]
    for m,(a,b) in o['metrics'].items():
        if a is None or b is None: continue
        rel=abs(b-a)/max(abs(a),1e-9)
        if a!=b and (rel>=0.08 or (m.endswith('pct') and abs(b-a)>=4)): ch.append(f"{NICE[m]} {a}→{b}")
    print(w,o['n'],'; '.join(ch) or 'no big change')
