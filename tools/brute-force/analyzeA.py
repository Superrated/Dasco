#!/usr/bin/env python3
"""Part A: per-card and per-pair clash statistics over the large-N deal render."""
import json, statistics, sys
from collections import defaultdict
from analyze import load, features

recs = [r for r in load(sys.argv[1] if len(sys.argv) > 1 else 'partA.jsonl') if r.get('ev')]
print(f'deals: {len(recs)}')
F = []
for r in recs:
    f = features(r)
    f['cards'] = r['cards']
    f['wid'] = r.get('wid', '')
    f['j'] = r.get('j')
    F.append(f)
json.dump(F, open('partA-features.json', 'w'))

clashes = sorted(f['clash'] for f in F)
n = len(clashes)
def pct(p): return clashes[min(n - 1, int(p * n))]
print(f"clash: mean {statistics.mean(clashes):.2f}  median {pct(0.5):.2f}  p90 {pct(0.9):.2f}  p99 {pct(0.99):.2f}  max {clashes[-1]:.2f}")
print(f"held:  mean {statistics.mean(f['held'] for f in F):.2f}   rub: mean {statistics.mean(f['rub'] for f in F):.2f}")
print(f"hook absent: {sum(1 for f in F if not f['hook_present'])}/{n}   bass jumps/bar mean {statistics.mean(f['bass_jumps'] for f in F):.2f}")
P90 = pct(0.9)

def agg(keyfn, min_n=1):
    g = defaultdict(list)
    for f in F:
        g[keyfn(f)].append(f['clash'])
    rows = []
    for k, v in g.items():
        if len(v) >= min_n:
            rows.append((k, len(v), statistics.mean(v), sum(1 for x in v if x >= P90) / len(v)))
    return rows

print('\n== per-card (n>=30), worst mean clash first ==')
for part in ['bass', 'lead', 'hstr', 'keys', 'chank', 'drums', 'perc']:
    rows = sorted(agg(lambda f, p=part: f['cards'].get(p, '-')), key=lambda r: -r[2])
    print(f'-- {part} --')
    for k, cnt, mean, wd in rows[:6]:
        print(f'  {k:<38} n={cnt:<5} mean clash {mean:5.2f}  worst-decile share {wd*100:4.0f}%')

print('\n== per-pair (n>=15), worst mean clash first ==')
for pa, pb in [('bass', 'lead'), ('lead', 'hstr'), ('keys', 'chank'), ('bass', 'hstr')]:
    rows = sorted(agg(lambda f, a=pa, b=pb: (f['cards'].get(a, '-'), f['cards'].get(b, '-')), min_n=15), key=lambda r: -r[2])
    print(f'-- {pa} x {pb} ({len(rows)} pairs with n>=15) --')
    for (a, b), cnt, mean, wd in rows[:8]:
        print(f'  {a} + {b:<38} n={cnt:<4} mean clash {mean:5.2f}  worst-decile share {wd*100:4.0f}%')
    rows_wd = sorted(rows, key=lambda r: -r[3])
    print(f'  by worst-decile share: ' + '; '.join(f'{a}+{b} ({cnt}x, {wd*100:.0f}%)' for (a, b), cnt, mean, wd in rows_wd[:4]))

print('\n== worst 10 deals ==')
for f in sorted(F, key=lambda x: -x['clash'])[:10]:
    c = f['cards']
    print(f"  j={f['j']} clash {f['clash']:.1f} held {f['held']:.1f} | bass {c.get('bass')} | lead {c.get('lead')} | hstr {c.get('hstr')} | keys {c.get('keys')} | chank {c.get('chank')}")
