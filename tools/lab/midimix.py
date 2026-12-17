#!/usr/bin/env python3
"""MIDI-only 'mix + coherence' census. Notes as (part, start_step, len_steps, pitch[, vel, ct, scale]).
Generic metrics run on Dasco and corpus peaks alike; Dasco-only metrics use velocity, chord tones and scale."""
import sys, os, json, collections, statistics as st

ROLE = {'bass': 'bass', 'lead': 'lead', 'keys': 'keys', 'chank': 'guitar', 'hstr': 'strings'}

def generic(notes, nsteps, lead_part='lead', bass_part='bass'):
    r = {}
    by = collections.defaultdict(list)
    for n in notes: by[n[0]].append(n)
    act = collections.defaultdict(list)  # step -> sounding (part, pitch)
    on = collections.defaultdict(set)    # part -> onset steps
    for p, s0, ln, m in [(n[0], n[1], n[2], n[3]) for n in notes]:
        a = int(round(s0)); b = max(a + 1, int(round(s0 + max(ln, .5))))
        on[p].add(a)
        for s in range(max(0, a), min(nsteps, b)): act[s].append((p, m))
    # register crowding: steps where >= 3 different parts sound inside one 12-semitone window
    crowd = 0; steps = 0; mud = 0; mud_steps = 0; top = 0; lead_steps = 0
    for s, L in act.items():
        steps += 1
        ms = sorted(L, key=lambda x: x[1])
        best = 0
        for i in range(len(ms)):
            parts = {q for q, m in ms if ms[i][1] <= m < ms[i][1] + 12}
            best = max(best, len(parts))
        crowd += best >= 3
        low = {q for q, m in ms if m < 48 and q != bass_part}
        if any(m < 48 for q, m in ms): mud_steps += 1; mud += bool(low)
        lp = [m for q, m in ms if q == lead_part]
        if lp:
            lead_steps += 1
            others = [m for q, m in ms if q != lead_part]
            if not others or max(lp) >= max(others): top += 1
    r['crowd3_pct'] = 100 * crowd / steps if steps else None
    r['mud_pct'] = 100 * mud / mud_steps if mud_steps else None
    r['hook_on_top_pct'] = 100 * top / lead_steps if lead_steps else None
    # hook doubled by another part (same pitch class attacked within +-1 step)
    lead_on = [(int(round(n[1])), n[3] % 12) for n in by.get(lead_part, [])]
    oth = collections.defaultdict(set)
    for n in notes:
        if n[0] != lead_part: oth[int(round(n[1]))].add(n[3] % 12)
    if lead_on:
        dbl = sum(1 for s, pc in lead_on if any(pc in oth.get(s + k, ()) for k in (-1, 0, 1)))
        r['hook_doubled_pct'] = 100 * dbl / len(lead_on)
    # rhythmic lock: mean pairwise Jaccard of onset sets per bar between pitched parts
    parts = [p for p in on if len(on[p]) >= 4]
    jac = []
    for i in range(len(parts)):
        for j in range(i + 1, len(parts)):
            A, B = on[parts[i]], on[parts[j]]
            jac.append(len(A & B) / len(A | B))
    r['onset_jaccard'] = st.mean(jac) if jac else None
    # distinct onset positions per beat used by the band (how many different 16th slots carry an attack)
    pos = collections.Counter(s % 4 for p in on for s in on[p])
    tot = sum(pos.values())
    r['onset_entropy_inner'] = 100 * (pos[1] + pos[3]) / tot if tot else None
    # register lanes per part
    for p, L in by.items():
        ms = sorted(n[3] for n in L)
        if len(ms) >= 4:
            r['reg_' + p] = st.median(ms); r['span_' + p] = ms[int(.9 * (len(ms) - 1))] - ms[int(.1 * (len(ms) - 1))]
    return r

def dasco_extra(g):
    r = {}
    N = [n for n in g['notes'] if n[0] in ROLE and 0 <= n[1] < 128]
    scale = set(g.get('scale') or [])
    # out of key per part
    for p in ROLE:
        L = [n for n in N if n[0] == p]
        if L and scale: r['ook_' + p] = 100 * sum(1 for n in L if n[3] % 12 not in scale) / len(L)
    # velocity balance
    for p in ROLE:
        L = [n[4] for n in N if n[0] == p]
        if L: r['vel_' + p] = st.mean(L)
    # chord-change hold-over: a note attacked under one chord, still sounding >= 1 step into the next chord,
    # whose pitch class is not a tone of the new chord
    ch_at = {}
    for n in N:
        s = int(round(n[1]))
        if n[6]: ch_at.setdefault(s, frozenset(n[6]))
    keys = sorted(ch_at)
    def chord(s):
        best = None
        for k in keys:
            if k <= s: best = ch_at[k]
            else: break
        return best
    hold = collections.Counter(); held_tot = collections.Counter()
    for n in N:
        a = int(round(n[1])); e = int(round(n[1] + n[2]))
        c0 = frozenset(n[6]) if n[6] else None
        if not c0 or e - a < 2: continue
        held_tot[n[0]] += 1
        for s in range(a + 1, min(128, e)):
            c = chord(s)
            if c and c != c0:
                if n[3] % 12 not in c and (e - s) >= 1: hold[n[0]] += 1
                break
    for p in ROLE:
        if held_tot[p]: r['holdover_' + p] = 100 * hold[p] / held_tot[p]
    # anticipation disagreement: within 2 steps before a chord change, parts attacking the NEW chord vs the OLD one
    return r

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'dasco':
        G = json.load(open(sys.argv[2])); out = []
        for g in G:
            notes = [(n[0], n[1], n[2], n[3]) for n in g['notes'] if n[0] in ROLE and 0 <= n[1] < 128]
            r = generic(notes, 128); r.update(dasco_extra(g)); r['stars'] = g.get('stars'); r['world'] = g.get('world'); r['titles'] = g.get('titles')
            out.append(r)
        json.dump(out, open(sys.argv[3], 'w'))
    else:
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
            lp = [p for p, l in lab.items() if l == 'lead']; bp = [p for p, l in lab.items() if l == 'bass']
            sub = [(('lead' if lab.get(n['part']) == 'lead' else 'bass' if lab.get(n['part']) == 'bass' else n['part']),
                    (n['start'] - 4 * int(n['start'] // 4) + 4 * remap[int(n['start'] // 4)]) * 4, n['dur'] * 4, n['midi'])
                   for n in P if int(n['start'] // 4) in remap]
            r = generic(sub, 16 * len(pk)); r['file'] = f
            out.append(r)
        json.dump(out, open(sys.argv[3], 'w'))
    print(len(out))
