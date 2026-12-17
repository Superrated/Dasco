#!/usr/bin/env python3
"""Cross-layer interval census: which vertical intervals sound between DIFFERENT parts, step by step.
Dasco notes: [part, step, len_steps, pitch, vel, ci, chordtones]; corpus: analyzer note dicts (beats)."""
import sys, os, json, collections, statistics as st
PITCHED = {'bass', 'keys', 'chank', 'lead', 'hstr'}

def census(notes, nsteps):
    """notes: list of (part, start_step, len_steps, pitch). Returns dict of rates and per-pair counts."""
    act = collections.defaultdict(list)
    for p, s0, ln, m in notes:
        a = int(round(s0)); b = max(a + 1, int(round(s0 + max(ln, .5))))
        for s in range(max(0, a), min(nsteps, b)): act[s].append((p, m, s == a))
    tot = 0; c = collections.Counter(); pair = collections.Counter(); beat_rub = 0; beat_tot = 0
    cl_steps = 0; steps = 0
    for s, L in act.items():
        u = list({(p, m): (p, m, on) for p, m, on in L}.values())
        if len(u) < 2: continue
        steps += 1; rub_here = False
        for i in range(len(u)):
            for j in range(i + 1, len(u)):
                (pa, ma, oa), (pb, mb, ob) = u[i], u[j]
                if pa == pb: continue
                d = abs(ma - mb); ic = min(d % 12, 12 - d % 12)
                tot += 1
                if s % 4 == 0: beat_tot += 1
                if ic == 1:
                    k = 'm2_close' if d <= 13 else 'm2_wide'
                    c[k] += 1; pair[tuple(sorted((pa, pb)))] += 1
                    if d <= 13: rub_here = True
                    if s % 4 == 0 and d <= 13: beat_rub += 1
                elif ic == 2: c['M2_close' if d <= 2 else 'M2_wide'] += 1
                elif ic == 6: c['tritone'] += 1
                elif ic == 0: c['unison_oct'] += 1
                else: c['cons'] += 1
        cl_steps += rub_here
    r = {k: 100 * v / tot for k, v in c.items()} if tot else {}
    r['rub_steps_pct'] = 100 * cl_steps / steps if steps else 0
    r['beat_rub_pct'] = 100 * beat_rub / beat_tot if beat_tot else 0
    r['pairs'] = {'+'.join(k): v for k, v in pair.items()}; r['tot'] = tot
    return r

def dasco_groove(g):
    return [(n[0], n[1], n[2], n[3]) for n in g['notes'] if n[0] in PITCHED and 0 <= n[1] < 128]

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'dasco':
        G = json.load(open(sys.argv[2]))
        out = []
        for g in G:
            r = census(dasco_groove(g), 128); r['titles'] = g.get('titles'); r['stars'] = g.get('stars'); r['world'] = g.get('world')
            out.append(r)
        json.dump(out, open(sys.argv[3], 'w'))
    else:  # corpus peaks
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import corpus_analyze as A
        MIDI = sys.argv[2]
        EXC = {e['file'] for e in json.load(open('tools/corpus-clean/excluded.json'))['excluded']}
        files = [f for f in sorted(os.listdir(MIDI)) if f.endswith('.mid')]
        for w in sorted(os.listdir(MIDI)):
            if os.path.isdir(os.path.join(MIDI, w)): files += [w + '/' + f for f in sorted(os.listdir(os.path.join(MIDI, w))) if f.endswith('.mid')]
        out = []
        for f in files:
            if f in EXC: continue
            try: notes = A.parse_midi(os.path.join(MIDI, f))
            except Exception: continue
            P = [n for n in notes if n['ch'] != 9 and n['part'] not in ('drums', 'perc')]
            if not P: continue
            lab = A.classify(notes); end = max(n['start'] + n['dur'] for n in notes)
            arr = A.arrangement(P, lab, max(end / 4, .25))
            pk = [b for s in arr['sections'] if s['label'] == 'peak' for b in range(s['bars'][0] - 1, s['bars'][1])]
            if len(pk) < 4: continue
            remap = {b: i for i, b in enumerate(pk)}
            sub = [(n['part'], (n['start'] - 4 * int(n['start'] // 4) + 4 * remap[int(n['start'] // 4)]) * 4, n['dur'] * 4, n['midi'])
                   for n in P if int(n['start'] // 4) in remap]
            r = census(sub, 16 * len(pk)); r['file'] = f; r['world'] = f.split('/')[0] if '/' in f else 'classic'
            out.append(r)
        json.dump(out, open(sys.argv[3], 'w'))
    print(len(out))
