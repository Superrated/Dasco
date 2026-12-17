#!/usr/bin/env python3
"""Lab before/after on identical seeds: two deal.mjs outputs (same --n, same --seed0), one table.

    python3 tools/lab/beforeafter.py before.json after.json [--json=out.json]

Per part: notes, out-of-key %, held over a change % (POOLED: held notes of the part ringing >= 1 step into a
new chord whose pitch class is not in it, over all held notes of the part; midimix.py's per-groove figure is the
mean of per-groove ratios, shown as well), cross-layer semitone rubs and tritones (coh.py census, per 100
sounding pairs). Then: grooves note-identical, grooves where each part changed, errors.
Paired seeds make the strings-pass A/B exact; across ARND (a dice re-roll) the two sides are different grooves,
so read that comparison as distributions only.
"""
import collections, json, os, statistics as st, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import coh, midimix  # noqa: E402

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']
NAME = {'bass': 'bass', 'keys': 'keys', 'chank': 'guitar', 'lead': 'hook', 'hstr': 'strings'}


def holdover(g):
    """per part: (held notes, held over a change) with midimix's rule, counted not averaged"""
    N = [n for n in g['notes'] if n[0] in midimix.ROLE and 0 <= n[1] < 128]
    ch_at = {}
    for n in N:
        if n[6]: ch_at.setdefault(int(round(n[1])), frozenset(n[6]))
    keys = sorted(ch_at)

    def chord(s):
        best = None
        for k in keys:
            if k <= s: best = ch_at[k]
            else: break
        return best
    tot, hold = collections.Counter(), collections.Counter()
    for n in N:
        a = int(round(n[1])); e = int(round(n[1] + n[2]))
        c0 = frozenset(n[6]) if n[6] else None
        if not c0 or e - a < 2: continue
        tot[n[0]] += 1
        for s in range(a + 1, min(128, e)):
            c = chord(s)
            if c and c != c0:
                if n[3] % 12 not in c: hold[n[0]] += 1
                break
    return tot, hold


def measure(G):
    R = {'notes': collections.Counter(), 'ook': collections.Counter(), 'held': collections.Counter(),
         'over': collections.Counter(), 'over_mean': collections.defaultdict(list), 'pairs': 0, 'rub': 0, 'tri': 0,
         'err': 0}
    for g in G:
        if g.get('err'): R['err'] += 1
        sc = set(g.get('scale') or [])
        for n in g['notes']:
            if n[0] in PARTS and 0 <= n[1] < 128:
                R['notes'][n[0]] += 1
                if sc and n[3] % 12 not in sc: R['ook'][n[0]] += 1
        t, h = holdover(g)
        for p in t:
            R['held'][p] += t[p]; R['over'][p] += h[p]; R['over_mean'][p].append(100 * h[p] / t[p])
        c = coh.census([(n[0], n[1], n[2], n[3]) for n in g['notes'] if n[0] in coh.PITCHED and 0 <= n[1] < 128], 128)
        t = c.get('tot', 0)  # census gives rates per sounding pair; back to counts so the pool is exact
        R['pairs'] += t
        R['rub'] += c.get('m2_close', 0) * t / 100
        R['tri'] += c.get('tritone', 0) * t / 100
    return R


def sig(g, p):
    return sorted((n[1], n[2], n[3]) for n in g['notes'] if n[0] == p)


def main():
    a, b = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
    assert [g['seed'] for g in a] == [g['seed'] for g in b], 'seeds differ'
    A, B = measure(a), measure(b)
    pct = lambda x, y: 100 * x / y if y else 0
    out = {'n': len(a), 'parts': {}}
    print('%d grooves, identical seeds\n' % len(a))
    print('%-8s %13s %15s %23s %15s' % ('part', 'notes', 'out-of-key %', 'held over change % (pooled)', 'mean/groove %'))
    for p in PARTS:
        r = {k: (pct(A['ook'][p], A['notes'][p]), pct(B['ook'][p], B['notes'][p])) for k in ['ook']}
        r['over'] = (pct(A['over'][p], A['held'][p]), pct(B['over'][p], B['held'][p]))
        r['over_n'] = ((A['over'][p], A['held'][p]), (B['over'][p], B['held'][p]))
        r['over_mean'] = tuple(st.mean(X['over_mean'][p]) if X['over_mean'][p] else 0 for X in (A, B))
        r['notes'] = (A['notes'][p], B['notes'][p])
        out['parts'][p] = r
        print('%-8s %6d>%6d %7.2f>%6.2f %9.2f>%5.2f (%d/%d>%d/%d) %7.2f>%5.2f' % (
            NAME[p], *r['notes'], *r['ook'], *r['over'], A['over'][p], A['held'][p], B['over'][p], B['held'][p], *r['over_mean']))
    for k, lab in (('rub', 'close rubs'), ('tri', 'tritones')):
        out[k] = (pct(A[k], A['pairs']), pct(B[k], B['pairs']))
        print('cross-layer %-14s per 100 pairs: %.2f > %.2f' % (lab, *out[k]))
    same = sum(1 for x, y in zip(a, b) if all(sig(x, p) == sig(y, p) for p in PARTS))
    chg = {NAME[p]: sum(1 for x, y in zip(a, b) if sig(x, p) != sig(y, p)) for p in PARTS}
    out.update(identical=same, changed=chg, errors=(A['err'], B['err']))
    print('note-identical grooves: %d/%d; changed per part: %s; errors %d > %d' % (same, len(a), chg, A['err'], B['err']))
    js = next((x[7:] for x in sys.argv if x.startswith('--json=')), None)
    if js: json.dump(out, open(js, 'w'), indent=1)


if __name__ == '__main__':
    main()
