#!/usr/bin/env python3
"""Metric-by-metric equivalence comparison using the canonical analyzer
(~/workspace/bf-data/analyze.py). For each metric: mean over grooves for
Chromium reference run 1, Chromium reference run 2, and the Node run, plus
whether the Node value lies inside the reference runs' spread.

usage: compare.py <base1.jsonl> <base2.jsonl> <node.jsonl>
"""
import json, sys
sys.path.insert(0, '/home/hatch/workspace/bf-data')
from analyze import features

def load(p):
    return [json.loads(l) for l in open(p) if l.strip()]

def agg(recs):
    fs = [features(r) for r in recs if r.get('ev')]
    keys = [k for k in fs[0] if isinstance(fs[0][k], (int, float)) and fs[0][k] is not None]
    out = {}
    for k in keys:
        vals = [f[k] for f in fs if f[k] is not None]
        out[k] = sum(vals) / len(vals)
    return out, len(fs)

b1, n1 = agg(load(sys.argv[1]))
b2, n2 = agg(load(sys.argv[2]))
nd, n3 = agg(load(sys.argv[3]))
print(f'grooves: base1={n1} base2={n2} node={n3}')
print(f"{'metric':<18} {'chromA':>10} {'chromB':>10} {'node':>10} {'chromSpread':>12}  verdict")
worst = []
for k in sorted(b1):
    lo, hi = min(b1[k], b2[k]), max(b1[k], b2[k])
    spread = hi - lo
    inside = lo - 1e-9 <= nd[k] <= hi + 1e-9
    over = 0.0 if inside else min(abs(nd[k] - lo), abs(nd[k] - hi))
    rel = over / spread if spread > 0 else (0.0 if over == 0 else float('inf'))
    worst.append((rel, k))
    print(f"{k:<18} {b1[k]:>10.3f} {b2[k]:>10.3f} {nd[k]:>10.3f} {spread:>12.3f}  "
          f"{'INSIDE' if inside else 'outside by %.3f (%.2fx spread)' % (over, rel)}")
worst.sort(reverse=True)
print('\nworst relative deviations:', ', '.join(f'{k}={r:.2f}x' for r, k in worst[:4]))
