import sys, os, json, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus_analyze as A
K = ['notes_per_bar','lead_notes_bar','hook_notes_per_active_bar','hook_rest_bars_pct','hook_phrase_gap_beats_median',
     'hook_step_pct','hook_leap_pct','hook_repeat_note_pct','hook_register_median','hook_minus_strings_register',
     'hook_motif_repeat_bar_pct','hook_interval_3gram_repeat_pct','bass_notes_bar','bass_octave_jumps_per_bar',
     'beat_offbeat_pct','inner_16th_pct','syncopation_pct','repeat_bar_pct','clash_total','clash_held_close']
def conv(g):
    out = []
    for n in g['notes']:
        p = n[0]
        if not (0 <= n[1] < 128): continue
        if p in ('kick', 'snare', 'drums', 'perc'):
            out.append({'part': 'drums', 'ch': 9, 'start': n[1] / 4, 'dur': .25, 'midi': 36 if p == 'kick' else 38, 'prog': None, 'name': 'drums'})
        else:
            out.append({'part': p, 'ch': 0, 'start': n[1] / 4, 'dur': max(n[2], .5) / 4, 'midi': n[3],
                        'prog': 48 if p == 'hstr' else None, 'name': {'lead': 'lead', 'bass': 'bass'}.get(p, p)})
    return out
def md(v):
    v = [x for x in v if isinstance(x, (int, float))]
    return round(st.median(v), 1) if v else None
res = {}
for f in ['notes-deal.json', 'notes-rated.json']:
    G = json.load(open('./' + f))
    if 'rated' in f: G = [g for g in G if g.get('stars')]
    R = [A.metrics(str(i), conv(g)) for i, g in enumerate(G)]
    res[f] = (G, R)
pk = json.load(open('./peak-metrics.json'))
allp = [r for v in pk.values() for r in v]
G, R = res['notes-rated.json']
S = [g['stars'] for g in G]
print(f"{'metric':32s} {'rec-peak':>8s} {'deal100':>8s} {'rated4*':>8s} {'rated<=2':>8s}")
for k in K:
    print(f"{k:32s} {str(md([r.get(k) for r in allp])):>8s} {str(md([r.get(k) for r in res['notes-deal.json'][1]])):>8s} "
          f"{str(md([r.get(k) for r,s in zip(R,S) if s>=4])):>8s} {str(md([r.get(k) for r,s in zip(R,S) if s<=2])):>8s}")
json.dump({'deal': res['notes-deal.json'][1], 'rated': R, 'stars': S}, open('./dasco-same-ruler.json', 'w'), default=str)
