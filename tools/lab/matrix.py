#!/usr/bin/env python3
"""CARD MATRIX ruler: reads matrix.mjs lines on stdin, writes one compact metrics line per plan.

    node tools/lab/matrix.mjs --mode=port ... | python3 tools/lab/matrix.py > port.jsonl
    python3 tools/lab/matrix.py --report port.jsonl [pair.jsonl]   the ranked tables (markdown)

Per plan: look.py's metrics (the same ruler as every other lab number: tritone, close rubs, hook doubled, hook on
top, out of key, hook x strings rub/crowd/shadow) plus the HOOK's own faults against each other part, per step the
hook sounds: rub (semitone within 13), tritone, out-of-key hook notes (outside key and chord).
"""
import json, sys, os, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import look

PARTS = ['bass', 'keys', 'chank', 'hstr']

def hook_faults(N):
    """The hook's own clashes, per step it sounds: a true semitone (1 or 13 apart; a major 7th is not counted) or a
    tritone against another part, where at least one of the two notes is outside the chord sounding (two chord tones
    are the chord's own colour: a dominant chord carries its tritone, an m9 its 9th against the 3rd)."""
    act = collections.defaultdict(list)
    for p, s, l, m, ci, ct in N:
        a = int(round(s)); b = max(a + 1, int(round(s + max(l, .5))))
        for x in range(max(0, a), min(128, b)): act[x].append((p, m, set(ct or [])))
    lead_steps = 0; rub = collections.Counter(); tri = collections.Counter(); raw = collections.Counter()
    for x in range(128):
        L = [(m, c) for p, m, c in act[x] if p == 'lead']
        if not L: continue
        lead_steps += 1
        for p in PARTS:
            O = [(m, c) for q, m, c in act[x] if q == p]
            r = t = rr = False
            for a, ca in L:
                for b, cb in O:
                    d = abs(a - b); ic = min(d % 12, 12 - d % 12)
                    out = (a % 12 not in ca) or (b % 12 not in cb)
                    if d in (1, 13):
                        rr = True
                        if out: r = True
                    if ic == 6 and out: t = True
            rub[p] += r; tri[p] += t; raw[p] += rr
    n = max(1, lead_steps)
    r = {f'rub_{p}': 100 * rub[p] / n for p in PARTS}
    r.update({f'tri_{p}': 100 * tri[p] / n for p in PARTS})
    r['rub_any'] = sum(r[f'rub_{p}'] for p in PARTS); r['tri_any'] = sum(r[f'tri_{p}'] for p in PARTS)
    r['rub_raw'] = sum(100 * raw[p] / n for p in PARTS)
    r['lead_steps'] = lead_steps
    return r

def run():
    for line in sys.stdin:
        line = line.strip()
        if not line: continue
        g = json.loads(line)
        N = g['notes']
        G = {'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in N], 'scale': g['scalePcs']}
        r = look.metrics(G) if not g.get('err') else {}
        r.pop('notes', None)
        sc = set(g['scalePcs']); H = [n for n in N if n[0] == 'lead']
        r['hook_ook'] = 100 * sum(1 for n in H if n[3] % 12 not in sc and n[3] % 12 not in n[5]) / max(1, len(H))
        r['hook_n'] = len(H)
        r.update(hook_faults(N))
        out = {k: g[k] for k in ('seed', 'world', 'scale', 'natural', 'hook', 'str', 'err')}
        out['m'] = {k: (round(v, 2) if isinstance(v, float) else v) for k, v in r.items()}
        print(json.dumps(out))

if __name__ == '__main__':
    run()
