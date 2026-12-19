#!/usr/bin/env python3
"""THE GLUE's gauges (2026-12-19): how much the band sounds as one block, dealt grooves vs the records' 8-bar sections.

    node tools/lab/deal.mjs --n=200 --seed0=50000 > /tmp/d.json
    python3 tools/lab/glue.py /tmp/d.json [../dascopriv/sections/sections8.json] [--vs /tmp/other.json]

Per world and pooled: wall / thin / sounding / push_shared / pile3 / lone (tools/lab/interplay.py), bs_rest, per-part
coverage (sounding 16ths of 128, interplay's rounding), held = % of 16ths where some pitched part sounds a note of a
quarter or longer (the bed). --vs prints a second deal file's numbers next to the first (a flag's before/after).
Records: world names mapped as in the viewer (classic -> live etc.). Notes only, diagnostic, never a gate.
"""
import sys, os, json, statistics as st, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import interplay as ip

_spec = importlib.util.spec_from_file_location('viewer_build', os.path.join(HERE, 'viewer', 'build.py'))
_vb = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_vb)
WMAP = _vb.WMAP
COLS = ['wall', 'thin', 'sounding', 'push_shared', 'pile3', 'lone', 'held', 'bs_rest',
        'c_bass', 'c_keys', 'c_chank', 'c_lead', 'c_hstr']


def gauges(g):
    r = ip.measure(g)
    if not r: return None
    N, P, on, snd, kick, snare = ip._prep(g)
    out = {k: r.get(k) for k in ('wall', 'thin', 'sounding', 'push_shared', 'pile3', 'lone')}
    out['bs_rest'] = 100 * sum(1 for s in range(128) if s not in snd['bass']) / 128
    for p in ip.PIT: out['c_' + p] = 100 * len(snd[p]) / 128
    held = set()
    for p in ip.PIT:
        for n in P[p]:
            if n[2] >= 3.5:
                a = ip.q(n[1]); held.update(range(a, min(128, int(round(n[1] + n[2])))))
    out['held'] = 100 * len(held) / 128
    return out


def load(path, records=False):
    G = json.load(open(path))
    if isinstance(G, dict): G = G.get('grooves') or list(G.values())
    out = []
    for g in G:
        if g.get('err'): continue
        if records:
            g = dict(g)
            for k in ('notes', 'parts'):
                if isinstance(g.get(k), str): g[k] = eval(g[k], {'None': None})
            g['world'] = WMAP.get(g['world'], g['world'])
        m = gauges(g)
        if m: m['world'] = g.get('world'); out.append(m)
    return out


def table(rows):
    T = {}
    for w in ['ALL', 'live', 'boogie', 'italo', 'french']:
        R = [r for r in rows if w == 'ALL' or r['world'] == w]
        if not R: continue
        T[w] = {c: (st.mean([r[c] for r in R if r.get(c) is not None]) if any(r.get(c) is not None for r in R) else None)
                for c in COLS}
        T[w]['n'] = len(R)
    return T


def main():
    a = sys.argv[1:]
    vs = None
    if '--vs' in a: i = a.index('--vs'); vs = a[i + 1]; del a[i:i + 2]
    deal = a[0]; rec = a[1] if len(a) > 1 else os.path.join(HERE, '..', '..', '..', 'dascopriv', 'sections', 'sections8.json')
    D = table(load(deal)); V = table(load(vs)) if vs else None
    Rr = table(load(rec, True)) if os.path.exists(rec) else {}
    f = lambda x: '   -  ' if x is None else '%6.1f' % x
    print('world   ' + ' '.join('%6s' % c[:6] for c in COLS))
    for w in D:
        print('%-7s ' % w + ' '.join(f(D[w][c]) for c in COLS) + '   dealt n=%d' % D[w]['n'])
        if V and w in V: print('%-7s ' % '  vs' + ' '.join(f(V[w][c]) for c in COLS))
        if w in Rr: print('%-7s ' % '  rec' + ' '.join(f(Rr[w][c]) for c in COLS) + '   records n=%d' % Rr[w]['n'])


if __name__ == '__main__': main()
