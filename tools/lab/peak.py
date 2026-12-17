import sys, os, json, statistics as st, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus_analyze as A
MIDI = sys.argv[1]
EXC = {e['file'] for e in json.load(open('tools/corpus-clean/excluded.json'))['excluded']}
worlds = {'classic': [f for f in sorted(os.listdir(MIDI)) if f.endswith('.mid')]}
for w in sorted(os.listdir(MIDI)):
    if os.path.isdir(os.path.join(MIDI, w)):
        worlds[w] = [w + '/' + f for f in sorted(os.listdir(os.path.join(MIDI, w))) if f.endswith('.mid')]
# admitted lists from world-summary sources.json (if present) to skip rejected staging; midi/ already holds admitted only
out = {}
for w, files in worlds.items():
    rows = []
    for f in files:
        if f in EXC: continue
        try: notes = A.parse_midi(os.path.join(MIDI, f))
        except Exception as e: continue
        pitched = [n for n in notes if n['ch'] != 9 and n['part'] not in ('drums', 'perc')]
        if not pitched: continue
        labels = A.classify(notes)
        end = max(n['start'] + n['dur'] for n in notes); bars = max(end / 4, .25)
        arr = A.arrangement(pitched, labels, bars)
        pk = []
        for s in arr['sections']:
            if s['label'] == 'peak': pk += list(range(s['bars'][0] - 1, s['bars'][1]))
        if len(pk) < 4: continue
        remap = {b: i for i, b in enumerate(pk)}
        sub = []
        for n in notes:
            b = int(n['start'] // 4)
            if b in remap:
                m = dict(n); m['start'] = n['start'] - 4 * b + 4 * remap[b]; m['dur'] = min(n['dur'], 4 * (b + 1) - n['start'] + 0.0001) if False else n['dur']
                sub.append(m)
        r = A.metrics(f, sub)
        # extras: lead active bars, kick-bass, lead/strings onset sharing
        lab = A.classify(sub)
        P = [n for n in sub if n['ch'] != 9 and n['part'] not in ('drums', 'perc')]
        nb = len(pk)
        lead = [n for n in P if lab.get(n['part']) == 'lead']
        r['peak_bars'] = nb
        r['lead_active_bar_pct'] = 100 * len({int(n['start'] // 4) for n in lead}) / nb if lead else None
        kick = {round(n['start'] / .25) for n in sub if n['ch'] == 9 and n['midi'] in (35, 36)}
        bass = {round(n['start'] / .25) for n in P if lab.get(n['part']) == 'bass'}
        r['bass_on_kick_pct'] = 100 * len(bass & kick) / len(bass) if bass and kick else None
        so = {round(n['start'] / .25) for n in P if n.get('prog') is not None and 40 <= n['prog'] <= 55 and lab.get(n['part']) != 'lead'}
        def fam(n):
            if lab.get(n['part']) in ('bass', 'lead'): return lab.get(n['part'])
            p = n.get('prog')
            if p is None: return 'other'
            return ['keys','keys','keys','guitar','bass','strings','strings','brass','reed','pipe','synth','pad','fx','ethnic','perc','fx'][p // 8]
        perbar = collections.defaultdict(set)
        for n in P: perbar[int(n['start'] // 4)].add(fam(n))
        r['families_per_bar'] = st.median(len(v) for v in perbar.values()) if perbar else None
        r['fam_set'] = sorted(set().union(*perbar.values())) if perbar else []
        lo = {round(n['start'] / .25) for n in lead}
        r['hook_str_shared_pct'] = 100 * len(lo & so) / len(lo) if lo and so else None
        fams = collections.Counter(lab.get(n['part'], 'other') for n in P)
        r['families'] = sorted(k for k, v in fams.items() if v / nb >= 1)
        r['n_families'] = len(r['families'])
        rows.append(r)
    out[w] = rows
json.dump(out, open('./peak-metrics.json', 'w'))
K = ['notes_per_bar', 'families_per_bar', 'lead_notes_bar', 'hook_notes_per_active_bar', 'lead_active_bar_pct', 'hook_rest_bars_pct',
     'hook_phrase_gap_beats_median', 'hook_step_pct', 'hook_leap_pct', 'hook_repeat_note_pct', 'hook_register_median',
     'hook_minus_strings_register', 'hook_motif_repeat_bar_pct', 'hook_interval_3gram_repeat_pct', 'hook_str_shared_pct',
     'bass_notes_bar', 'bass_octave_jumps_per_bar', 'bass_on_kick_pct', 'beat_offbeat_pct', 'inner_16th_pct',
     'syncopation_pct', 'repeat_bar_pct', 'clash_total', 'clash_held_close']
def md(v):
    v = [x for x in v if isinstance(x, (int, float))]
    return round(st.median(v), 1) if v else None
allr = [r for rs in out.values() for r in rs]
print('world', 'n', *K, sep='\t')
for w, rs in list(out.items()) + [('ALL', allr)]:
    print(w, len(rs), *[md([r.get(k) for r in rs]) for k in K], sep='\t')
