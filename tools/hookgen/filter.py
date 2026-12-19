#!/usr/bin/env python3
"""THE HOOK GENERATOR, stage 1 step 4-5 (the filters and the ranked candidate file). Reads plan.mjs lines (candidates
and the library baseline planned in the same grooves), measures every plan with the lab's own rulers, and cuts the
candidates down in the handoff's order:

  (a) portability   the hook's own trouble in every scale (tools/lab/matrix.py hook_faults: semitone rubs + 1.5 x
                    tritones + 2 x out-of-key hook notes, % of the hook's sounding steps): the worst scale context must
                    not exceed the library's 75th percentile of worst contexts, the mean not its median
  (b) note faults   the same trouble in the world's own scale, plus hook x strings rubs (look.py hs_rub): not above
                    the library's median
  (c) phrase numbers on the PLAYED notes (the band's talk map included): phrase length, phrases per 8 bars, call and
                    answer on one rhythm, hook on top, how much of the loop the hook sounds, and (batch 2) moves by step
                    and leaps; each against the world's records (tools/lab/bands_world.json, sd units) for the ranking;
                    a card whose mean falls outside the records' p10-p90 on phrase length / phrases / call is cut
  (d) RECORD FIT    the hook layer's score (tools/lab/recordfit.py): a tie-breaker, not a gate (its hook model is 62 %)
  (e) distinct      rhythm + contour signature unlike every library card and every candidate ranked above it

    python3 tools/hookgen/filter.py live /tmp/plan-live.jsonl tools/hookgen/out/raw-live.json > tools/hookgen/out/ranked-live.json

Writes the ranked candidates (each with its numbers) as JSON; a summary table goes to stderr. Standard library only.
"""
import json, sys, os, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.join(HERE, '..', 'lab')
sys.path.insert(0, LAB)
import matrix, look, detail, recordfit  # noqa: E402

WORLD, PLAN, RAW = sys.argv[1], sys.argv[2], sys.argv[3]
BANDS = json.load(open(os.path.join(LAB, 'bands_world.json')))[WORLD]
RF = recordfit.load_model()
TARGET_COV = {'live': 57, 'italo': 57, 'french': 57}.get(WORLD, 57)  # records: the hook sounds on ~57 % of the loop


def per_plan(g):
    N = g['notes']
    P = [n for n in N if n[0] in ('bass', 'keys', 'chank', 'lead', 'hstr')]
    G = {'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in N], 'scale': g['scalePcs']}
    r = {}
    hf = matrix.hook_faults(P)
    sc = set(g['scalePcs'])
    H = [n for n in P if n[0] == 'lead']
    ook = 100 * sum(1 for n in H if n[3] % 12 not in sc and n[3] % 12 not in n[5]) / max(1, len(H))
    r['trouble'] = hf['rub_any'] + 1.5 * hf['tri_any'] + 2 * ook
    r['hook_n'] = len(H)
    if g['port']:
        return r
    lm = look.metrics({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in P], 'scale': g['scalePcs']})
    r['hs_rub'] = lm.get('hs_rub') or 0
    r['hook_on_top'] = lm.get('hook_on_top')
    dm = detail.measure(G)
    for k in ('hk_phrase_len', 'hk_phrases', 'hk_call', 'hk_step', 'hk_leap', 'hk_range', 'hk_notes_bar', 'hk_motif'):
        r[k] = dm.get(k)
    snd = set()
    for n in H:
        a = int(round(n[1]))
        snd.update(range(a, min(128, max(a + 1, int(round(n[1] + max(n[2], .5)))))))
    r['cover'] = 100 * len(snd) / 128
    sc_rf = {part: recordfit.predict(RF, recordfit.vec(part, f)) for part, f in recordfit.layers(N)}
    r['rfit'] = sc_rf.get('lead')
    return r


def mean(v):
    v = [x for x in v if x is not None]
    return st.mean(v) if v else None


rows = collections.defaultdict(lambda: {'port': [], 'nat': []})
lib = {}
for line in open(PLAN):
    line = line.strip()
    if not line:
        continue
    for x in line.split('\n'):
        g = json.loads(x)
        if g.get('err'):
            continue
        rows[g['hook']]['port' if g['port'] else 'nat'].append(per_plan(g))
        lib[g['hook']] = g['lib']

raw = {H['n']: H for H in json.load(open(RAW))}
LIBJ = json.load(open(os.path.join(HERE, '..', '..', 'data', 'hooks.json')))['HOOK_LIB']

def agg(name):
    R = rows[name]
    a = {'port_mean': mean([r['trouble'] for r in R['port']]), 'port_worst': max([r['trouble'] for r in R['port']] or [0]),
         'nat_trouble': mean([r['trouble'] for r in R['nat']]), 'hs_rub': mean([r['hs_rub'] for r in R['nat']])}
    for k in ('hk_phrase_len', 'hk_phrases', 'hk_call', 'hook_on_top', 'cover', 'rfit', 'hk_step', 'hk_leap', 'hk_range', 'hk_notes_bar', 'hk_motif'):
        a[k] = mean([r.get(k) for r in R['nat']])
    return a

A = {n: agg(n) for n in rows}
L = [a for n, a in A.items() if lib[n]]
q = lambda v, p: sorted(v)[min(len(v) - 1, int(p * len(v)))]
G_PW = q([a['port_worst'] for a in L], .75)
G_PM = q([a['port_mean'] for a in L], .5)
G_NT = q([a['nat_trouble'] for a in L], .5)
G_HS = q([a['hs_rub'] or 0 for a in L], .5)


def phrase_dist(a):
    """how far the card's played phrase numbers sit from the world's records, in the records' own spread"""
    d, out = 0, []
    for k, tk in (('hk_phrase_len', 'hk_phrase_len'), ('hk_phrases', 'hk_phrases'), ('hk_call', 'hk_call'), ('hook_on_top', 'hook_on_top'),
                  ('hk_step', 'hk_step'), ('hk_leap', 'hk_leap')):
        b = BANDS.get(tk)
        if a.get(k) is None or not b:
            d += 1
            continue
        z = abs(a[k] - b['rec']) / b['sd']
        d += z
        if k in ('hk_phrase_len', 'hk_phrases', 'hk_call') and not (b['p10'] <= a[k] <= b['p90']):
            out.append(k)
    if a.get('cover') is not None:
        d += abs(a['cover'] - TARGET_COV) / 20
    return d, out


def sig(ev):
    """rhythm (onsets of bars 1-2) + contour (sign of each move of written pitch)"""
    pit = lambda e: 2 * (e[1] % 4) + 7 * (e[1] // 4) + (e[4] if len(e) > 4 else 0)
    on = frozenset(e[0] for e in ev if e[0] < 32)
    mv = tuple((pit(b) > pit(a)) - (pit(b) < pit(a)) for a, b in zip(ev, ev[1:]) if a[0] < 32)
    return on, mv


def alike(s1, s2):
    j = len(s1[0] & s2[0]) / max(1, len(s1[0] | s2[0]))
    m = sum(x == y for x, y in zip(s1[1], s2[1])) / max(1, max(len(s1[1]), len(s2[1])))
    return j > 0.8 and m > 0.75


LIBSIG = [sig(H['ev']) for H in LIBJ if H.get('ev')]
cands = []
for n, a in A.items():
    if lib[n]:
        continue
    why = []
    if a['port_worst'] > G_PW or a['port_mean'] > G_PM:
        why.append('a:portability')
    if a['nat_trouble'] > G_NT or (a['hs_rub'] or 0) > G_HS:
        why.append('b:faults')
    pd, out = phrase_dist(a)
    if out:
        why.append('c:' + '+'.join(out))
    a['phrase_dist'] = round(pd, 2)
    H = raw[n]
    s = sig(H['ev'])
    if any(alike(s, t) for t in LIBSIG):
        why.append('e:like a library card')
    cands.append({'n': n, 'r': H['r'], 'd': H['d'], 'm': {k: (round(v, 2) if isinstance(v, float) else v) for k, v in a.items()}, 'cut': why, 'card': H, '_sig': s})

# rank the survivors: phrase distance first, trouble second, RECORD FIT as the tie-breaker
def score(c):
    m = c['m']
    return m['phrase_dist'] + 0.08 * (m['nat_trouble'] or 0) + 0.04 * (m['port_mean'] or 0) - 1.5 * (m['rfit'] or 0)

kept = sorted([c for c in cands if not c['cut']], key=score)
picked = []
for c in kept:
    if any(alike(c['_sig'], p['_sig']) for p in picked):
        c['cut'] = ['e:like a better candidate']
        continue
    picked.append(c)
for i, c in enumerate(picked):
    c['rank'] = i + 1
    c['score'] = round(score(c), 3)
out = {'world': WORLD, 'gates': {'port_worst': G_PW, 'port_mean': G_PM, 'nat_trouble': G_NT, 'hs_rub': G_HS},
       'records': {k: BANDS.get(k) for k in ('hk_phrase_len', 'hk_phrases', 'hk_call', 'hook_on_top')},
       'library': {k: round(mean([a[k] for a in L]), 2) for k in ('port_mean', 'port_worst', 'nat_trouble', 'hk_phrase_len', 'hk_phrases', 'hk_call', 'hook_on_top', 'cover', 'rfit', 'hk_step', 'hk_leap')},
       'counts': dict(collections.Counter(w.split(':')[0] for c in cands for w in c['cut'][:1])) | {'kept': len(picked), 'all': len(cands)},
       'cut_by_role': {r: dict(collections.Counter(w.split(':')[0] for c in cands if c['r'] == r for w in c['cut'][:1])) for r in sorted({c['r'] for c in cands})},
       'role_means': {r: {k: round(mean([c['m'][k] for c in cands if c['r'] == r]) or 0, 2) for k in ('port_mean', 'port_worst', 'nat_trouble', 'hs_rub', 'phrase_dist')} for r in sorted({c['r'] for c in cands})},
       'ranked': [{k: v for k, v in c.items() if k != '_sig'} for c in picked]}
json.dump(out, sys.stdout, indent=None)
e = sys.stderr
e.write(f"{WORLD}: {len(cands)} candidates, {len(picked)} kept; first cut by {out['counts']}\n")
e.write(f"gates: {out['gates']}\nlibrary means: {out['library']}\n")
e.write(f"{'rank':>4} {'name':14} {'role':6} {'phrlen':>6} {'phr':>4} {'call':>5} {'top':>4} {'cov':>4} {'trbl':>5} {'port':>5} {'rfit':>5}  shape\n")
for c in picked[:15]:
    m = c['m']
    f = lambda k, d=1: '-' if m.get(k) is None else f"{m[k]:.{d}f}"
    e.write(f"{c['rank']:>4} {c['n']:14} {c['r']:6} {f('hk_phrase_len'):>6} {f('hk_phrases'):>4} {f('hk_call',0):>5} {f('hook_on_top',0):>4} {f('cover',0):>4} {f('nat_trouble'):>5} {f('port_mean'):>5} {f('rfit',2):>5}  {c['d']}\n")
