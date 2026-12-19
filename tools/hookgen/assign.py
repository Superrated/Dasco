#!/usr/bin/env python3
"""THE HOOK GENERATOR, stage 2: which candidate goes on which fresh groove (the TODAY batch).

    python3 tools/hookgen/assign.py /tmp/grooves.jsonl [--per-world=8] [--per-groove=2] > tools/hookgen/out/batch1.json

Reads grooves.mjs (every shortlisted candidate on every free fresh groove of its world, through the item's own code
path, plus each groove's dealt hook = side A) and measures each plan with the same rulers as filter.py: the hook's
trouble (semitone rubs + 1.5 x tritones + 2 x out-of-key, % of its sounding steps), hook x strings rubs, how much of
the loop the hook sounds, phrase length / phrases / call, RECORD FIT. A pairing is allowed when the candidate's trouble
on that groove is no worse than the groove's own dealt hook + 2 points and it sounds in at least 6 of the 8 bars
(the band's talk map may rest it). Then greedily, best pairing first: one item per candidate, at most --per-groove
items per groove, at most --per-world items per world, and no role taking more than half a world's items.
"""
import json, os, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lab'))
import matrix, look, detail, recordfit  # noqa: E402

args = sys.argv[1:]
opt = lambda k, d: next((int(a.split('=')[1]) for a in args if a.startswith(f'--{k}=')), d)
PW, PG = opt('per-world', 8), opt('per-groove', 2)
RF = recordfit.load_model()
GEN = {}
for w in ('live', 'italo', 'french'):
    for c in json.load(open(os.path.join(HERE, 'out', f'ranked-{w}.json')))['ranked']:
        GEN[c['n']] = c


def measure(g):
    N = g['notes']
    P = [n for n in N if n[0] in ('bass', 'keys', 'chank', 'lead', 'hstr')]
    hf = matrix.hook_faults(P)
    sc = set(g['scalePcs'])
    H = [n for n in P if n[0] == 'lead']
    ook = 100 * sum(1 for n in H if n[3] % 12 not in sc and n[3] % 12 not in n[5]) / max(1, len(H))
    lm = look.metrics({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in P], 'scale': g['scalePcs']})
    dm = detail.measure({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in N], 'scale': g['scalePcs']})
    snd = set()
    for n in H:
        a = int(round(n[1]))
        snd.update(range(a, min(128, max(a + 1, int(round(n[1] + max(n[2], .5)))))))
    rf = {part: recordfit.predict(RF, recordfit.vec(part, f)) for part, f in recordfit.layers(N)}
    r = lambda v, d=1: None if v is None else round(v, d)
    return {'trouble': r(hf['rub_any'] + 1.5 * hf['tri_any'] + 2 * ook), 'hs_rub': r(lm.get('hs_rub') or 0),
            'cover': r(100 * len(snd) / 128), 'bars': len({int(n[1] // 16) for n in H}), 'phrase_len': r(dm.get('hk_phrase_len')),
            'phrases': dm.get('hk_phrases'), 'call': r(dm.get('hk_call'), 0), 'on_top': r(lm.get('hook_on_top'), 0), 'rfit': r(rf.get('lead'), 2)}


A, C = {}, []
for line in open(args[0]):
    line = line.strip()
    if not line:
        continue
    g = json.loads(line)
    if g.get('err'):
        continue
    m = measure(g)
    if g['side'] == 'A':
        A[g['grv']] = {'world': g['world'], 'hstr': g['hstr'], 'm': m}
    else:
        C.append({'grv': g['grv'], 'world': g['world'], 'cand': g['side'], 'm': m})

ok = [c for c in C if c['m']['trouble'] <= A[c['grv']]['m']['trouble'] + 2 and c['m']['bars'] >= 6 and c['m']['hs_rub'] <= max(1, A[c['grv']]['m']['hs_rub'])]
key = lambda c: c['m']['trouble'] + 4 * c['m']['hs_rub'] - 6 * (c['m']['rfit'] or 0) + 0.3 * GEN[c['cand']].get('rank', 50)
ok.sort(key=key)
used_c, per_g, per_w, role_w = set(), collections.Counter(), collections.Counter(), collections.Counter()
items = []
for c in ok:
    r = GEN[c['cand']]['r']
    if c['cand'] in used_c or per_g[c['grv']] >= PG or per_w[c['world']] >= PW or role_w[(c['world'], r)] >= PW // 2:
        continue
    used_c.add(c['cand']); per_g[c['grv']] += 1; per_w[c['world']] += 1; role_w[(c['world'], r)] += 1
    items.append({**c, 'role': r, 'skel': GEN[c['cand']]['d'], 'A': A[c['grv']]})
items.sort(key=lambda c: (['live', 'italo', 'french'].index(c['world']), c['grv']))
json.dump({'items': items, 'pairs_ok': len(ok), 'pairs': len(C)}, sys.stdout, indent=1)
e = sys.stderr
e.write(f"{len(ok)} of {len(C)} pairings allowed; {len(items)} items, per world {dict(per_w)}\n")
e.write(f"{'groove':6} {'world':6} {'candidate':15} {'role':6} {'trouble A>B':>12} {'cover A>B':>10} {'phrlen A>B':>11} {'rfit A>B':>10}  dealt hook strings\n")
for c in items:
    a, b = c['A']['m'], c['m']
    f = lambda x: '-' if x is None else x
    e.write(f"{c['grv']:6} {c['world']:6} {c['cand']:15} {c['role']:6} {f(a['trouble']):>5} > {f(b['trouble']):<5} {f(a['cover']):>4} > {f(b['cover']):<4} {f(a['phrase_len']):>4} > {f(b['phrase_len']):<5} {f(a['rfit']):>4} > {f(b['rfit']):<4} {c['A']['hstr']}\n")
