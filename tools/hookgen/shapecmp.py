#!/usr/bin/env python3
"""PHASE 4b SHAPE FILLER, step 1: library cards as written vs filled, on the lab's own rulers.

    node tools/hookgen/plan.mjs --world=W --cands=/tmp/empty.json > /tmp/sf0-W.jsonl
    node tools/hookgen/plan.mjs --world=W --cands=/tmp/empty.json --pre='SHAPEFILL_ON=true' > /tmp/sf1-W.jsonl
    python3 tools/hookgen/shapecmp.py W /tmp/sf0-W.jsonl /tmp/sf1-W.jsonl [--json]

Per card, the same plans both sides (filter.per_plan: trouble = semitone rubs + 1.5 x tritones + 2 x out-of-key hook
notes, % of the hook's sounding steps; hk_step / hk_leap on the played line; hs_rub = hook x strings rubs). Only the
cards the filler wrote count in the table; the gate is filter.py's portability gate (worst six-scale context <= the
library's 75th percentile of worst contexts, mean <= its median), computed on the WRITTEN library both sides."""
import json, sys, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lab'))
import matrix, look, detail  # noqa: E402
ARGS = sys.argv[1:]
W, P0, P1 = ARGS[0], ARGS[1], ARGS[2]


def per_plan(g):
    """filter.per_plan's trouble / steps / leaps / hook x strings rubs, the same code (filter.py runs its whole pipeline
    on import, so the three measures are taken here from the same lab modules)"""
    N = g['notes']
    P = [n for n in N if n[0] in ('bass', 'keys', 'chank', 'lead', 'hstr')]
    hf = matrix.hook_faults(P)
    sc = set(g['scalePcs'])
    H = [n for n in P if n[0] == 'lead']
    ook = 100 * sum(1 for n in H if n[3] % 12 not in sc and n[3] % 12 not in n[5]) / max(1, len(H))
    r = {'trouble': hf['rub_any'] + 1.5 * hf['tri_any'] + 2 * ook}
    if g['port']:
        return r
    lm = look.metrics({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in P], 'scale': g['scalePcs']})
    r['hs_rub'] = lm.get('hs_rub') or 0
    dm = detail.measure({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in N], 'scale': g['scalePcs']})
    r['hk_step'], r['hk_leap'] = dm.get('hk_step'), dm.get('hk_leap')
    return r


def load(f):
    out = {}
    for line in open(f):
        if line.strip():
            g = json.loads(line)
            out[(g['hook'], g['ctx'])] = g
    return out


A, B = load(P0), load(P1)
rows = {}
for k, g0 in A.items():
    g1 = B.get(k)
    if not g1:
        continue
    h0 = [n for n in g0['notes'] if n[0] == 'lead']
    h1 = [n for n in g1['notes'] if n[0] == 'lead']
    moved = sum(1 for p, q in zip(h0, h1) if p[3] != q[3]) + abs(len(h0) - len(h1))
    r = rows.setdefault(k[0], {'moved': 0, 'notes': 0, 'own': [[], []], 'port': [[], []], 'step': [[], []], 'leap': [[], []], 'hs': [[], []]})
    r['moved'] += moved
    r['notes'] += len(h0)
    for side, g in ((0, g0), (1, g1)):
        m = per_plan(g)
        if g['port']:
            r['port'][side].append(m['trouble'])
        else:
            r['own'][side].append(m['trouble'])
            for key, kk in (('step', 'hk_step'), ('leap', 'hk_leap'), ('hs', 'hs_rub')):
                if m.get(kk) is not None:
                    r[key][side].append(m[kk])
mean = lambda v: st.mean(v) if v else float('nan')
worst = [max(r['port'][0]) for r in rows.values() if r['port'][0]]
means = [mean(r['port'][0]) for r in rows.values() if r['port'][0]]
q75 = sorted(worst)[int(.75 * (len(worst) - 1))] if worst else 0
med = st.median(means) if means else 0
gate = lambda r, s: bool(r['port'][s]) and max(r['port'][s]) <= q75 and mean(r['port'][s]) <= med
filled = {h: r for h, r in rows.items() if r['moved']}
out = {'world': W, 'cards': len(rows), 'filled': len(filled), 'gate_worst_q75': q75, 'gate_mean_med': med, 'per_card': {}}
for h, r in sorted(filled.items()):
    out['per_card'][h] = {k: [round(mean(r[k][0]), 2), round(mean(r[k][1]), 2)] for k in ('own', 'port', 'step', 'leap', 'hs')}
    out['per_card'][h]['port_worst'] = [round(max(r['port'][0]), 1) if r['port'][0] else None, round(max(r['port'][1]), 1) if r['port'][1] else None]
    out['per_card'][h]['moved_pct'] = round(100 * r['moved'] / max(1, r['notes']))
    out['per_card'][h]['gate'] = [gate(r, 0), gate(r, 1)]
agg = lambda k, s: round(mean([mean(r[k][s]) for r in filled.values() if r[k][s]]), 2)
out['summary'] = {k: [agg(k, 0), agg(k, 1)] for k in ('own', 'port', 'step', 'leap', 'hs')}
out['summary']['port_worst'] = [round(mean([max(r['port'][s]) for r in filled.values() if r['port'][s]]), 1) for s in (0, 1)]
out['summary']['gate_pass'] = [sum(gate(r, s) for r in filled.values()) for s in (0, 1)]
out['summary']['moved_pct'] = round(100 * sum(r['moved'] for r in filled.values()) / max(1, sum(r['notes'] for r in filled.values())))
if '--json' in ARGS:
    print(json.dumps(out, indent=1))
else:
    s = out['summary']
    print(f"{W}: {len(filled)} of {len(rows)} cards filled, {s['moved_pct']}% of their notes moved; written -> filled")
    for k, lab in (('own', 'trouble, own scale'), ('port', 'trouble, six scales (mean)'), ('port_worst', 'trouble, worst scale'),
                   ('step', 'steps %'), ('leap', 'leaps %'), ('hs', 'hook x strings rubs'), ('gate_pass', 'pass the portability gate')):
        print(f"  {lab:28s} {s[k][0]:>7} -> {s[k][1]}")
