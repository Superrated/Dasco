#!/usr/bin/env python3
"""Part B: bass world-gate strength sweep. Per k: pooled + per-world bass octave
jumps, clash, densities, and dealt bass-style shares per world."""
import glob, statistics, sys
from collections import defaultdict, Counter
from analyze import load, features

WORLDS = ['live', 'boogie', 'italo', 'cosmic', 'french', 'ny']

def family(title):
    t = (title or '-').rsplit(' ', 1)
    return t[0] if len(t) == 2 and t[1].isdigit() else title

for path in sorted(glob.glob('partB-k*.jsonl')):
    k = path.split('-k')[1].replace('.jsonl', '')
    recs = [r for r in load(path) if r.get('ev')]
    F = [(features(r), r) for r in recs]
    pool_j = statistics.mean(f['bass_jumps'] for f, r in F)
    pool_c = statistics.mean(f['clash'] for f, r in F)
    pool_b = statistics.mean(f['bass_bar'] for f, r in F)
    pool_p = statistics.mean(f['pitched_bar'] for f, r in F)
    print(f"\nk={k}  n={len(F)}  bass jumps/bar {pool_j:.2f}  clash {pool_c:.2f}  bass notes/bar {pool_b:.2f}  pitched/bar {pool_p:.1f}")
    for w in WORLDS:
        sub = [(f, r) for f, r in F if r.get('wid') == w]
        if len(sub) < 10:
            print(f'   {w:<7} n={len(sub)} (too few)')
            continue
        j = statistics.mean(f['bass_jumps'] for f, r in sub)
        styles = Counter(family(r['cards'].get('bass')) for f, r in sub)
        top = ', '.join(f'{s} {c/len(sub)*100:.0f}%' for s, c in styles.most_common(3))
        print(f'   {w:<7} n={len(sub):<4} jumps/bar {j:.2f}   top bass families: {top}')
