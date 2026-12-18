#!/usr/bin/env python3
"""RECORD FIT — does each layer sound like it came from the same record as the rest of the band?

A small model trained on the reference corpus (8-bar full-action sections, Dascopriv): every real part with its own band
against fakes (the same kind of part from another record, transposed to the band's key; the part moved one bar; the
part moved one 8th). It reads 17 relative measures (clashes, chord tones, notes held over a change, onsets against
kick / snare / band, doubling, register gaps, density, where long notes start) plus 64 more (v2, 2026-12-18: the
intervals its notes make with the bass and the band, where in the bar it starts, where it starts together with the bass
and the band), so it works in every key. The swaps come from the same world where possible (finer fit, not genre).
On records it has never seen it picks the real part out of four candidates ~75% of the time (chance 25%, best hand rule
61%, the 17 measures alone 69%). A DIAGNOSTIC, not a gate: it measures corpus-likeness, not Wim's taste (it did not follow his 23 stars).
Not the ANSWER step's "fitter" (ansFit, 24b-talk.js): this one is RECORD FIT.

Standard library only (training uses numpy when present, same model, faster).

  python3 tools/lab/recordfit.py train SECTIONS8.json            # refit tools/lab/recordfit.json (+ the held-out test)
  python3 tools/lab/recordfit.py score deal.json                 # per layer, per groove, lowest / highest cards
  python3 tools/lab/recordfit.py score deal.json --vs other.json # before / after on the same seeds
  python3 tools/lab/recordfit.py score deal.json --json          # per groove, per layer, for another script

deal.json: any deal.mjs / notes.mjs / strdeal output, or sections8.json itself (rows [part, step, len, midi, ...]).
Scores are 0..1 per layer ("how record-like is this layer with this band"); a groove's score = the mean of its layers.
"""
import json, math, os, random, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
WEIGHTS = os.path.join(HERE, 'recordfit.json')
STEPS = 128
PITCHED = ['bass', 'chank', 'hstr', 'keys', 'lead']
CONS = {0, 3, 4, 5, 7, 8, 9}
FEATS = ['clash_m2', 'clash_tt', 'onset_in_band_pcs', 'onset_cons_bass', 'held_over_change',
         'on_kick', 'on_snare', 'on_band_onsets', 'onset_jaccard', 'in_band_gaps', 'doubling',
         'reg_gap_min', 'reg_vs_band', 'density_ratio', 'long_start_on_change', 'pos_corr_kick',
         'pos_corr_bass']
PLAIN = {'bass': 'bass', 'chank': 'guitar', 'hstr': 'strings', 'keys': 'keys', 'lead': 'hook'}


# ---------------------------------------------------------------- notes -> parts
def parts_of(notes):
    p = defaultdict(list)
    for n in notes:
        part = n[0]
        if part == 'perc':
            continue
        try:
            t, d, m = float(n[1]), float(n[2]), int(n[3])
        except (TypeError, ValueError):
            continue
        p[part].append((t % STEPS, max(d, 0.25), m))
    return p


def roll(notes):
    snd = [set() for _ in range(STEPS)]
    ons = [set() for _ in range(STEPS)]
    for t, d, p in notes:
        s = int(round(t)) % STEPS
        ons[s].add(p)
        e = max(s + 1, int(round(t + d)))
        for k in range(s, e):
            snd[k % STEPS].add(p)
    return snd, ons


def median(xs):
    xs = sorted(xs)
    n = len(xs)
    if not n:
        return 60.0
    return float(xs[n // 2]) if n % 2 else (xs[n // 2 - 1] + xs[n // 2]) / 2


def pc_hist(notes):
    h = [0.0] * 12
    for _, d, p in notes:
        h[p % 12] += d
    s = sum(h) or 1e-9
    return [x / s for x in h]


def corr(a, b):
    n = len(a)
    ma, mb = sum(a) / n, sum(b) / n
    va = sum((x - ma) ** 2 for x in a)
    vb = sum((x - mb) ** 2 for x in b)
    if va < 1e-12 or vb < 1e-12:
        return 0.0
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(va * vb)


def change_points(snd):
    pcs = [frozenset(p % 12 for p in s) for s in snd]
    out = set()
    for i in range(STEPS):
        a, b = pcs[i - 1], pcs[i]
        if b and len(a ^ b) >= 2 and len(b - a) >= 1:
            out.add(i)
    return out


def posh(ons):
    h = [0.0] * 16
    for i in range(STEPS):
        if ons[i]:
            h[i % 16] += 1
    return h


# ---------------------------------------------------------------- the 17 measures
def features(X, band):
    """X: the layer's notes [(step, len, midi)]; band: dict part -> notes (every other part)."""
    pband = [n for k, v in band.items() if k in PITCHED for n in v]
    xs, xo = roll(X)
    cs, co = roll(pband)
    _, ko = roll(band.get('kick', []))
    _, so = roll(band.get('snare', []))
    bs, bo = roll(band.get('bass', []))
    m2 = tt = tot = 0
    for i in range(STEPS):
        if not xs[i] or not cs[i]:
            continue
        tot += 1
        ivs = {(a - b) % 12 for a in xs[i] for b in cs[i]}
        m2 += 1 if (1 in ivs or 11 in ivs) else 0
        tt += 1 if 6 in ivs else 0
    tot = max(tot, 1)
    x_on = [i for i in range(STEPS) if xo[i]]
    n_on = max(len(x_on), 1)
    in_pcs = sum(1 for i in x_on if cs[i] and {p % 12 for p in xo[i]} <= {p % 12 for p in cs[i]})
    cons_b = sum(1 for i in x_on if bs[i] and all(((a - b) % 12) in CONS for a in xo[i] for b in bs[i]))
    nb = sum(1 for i in x_on if bs[i]) or 1
    cps = change_points(cs)
    held = held_tot = longs = longs_on = 0
    for t, d, p in X:
        s = int(round(t)) % STEPS
        e = int(round(t + d))
        if d >= 4:
            longs += 1
            if any(((s + o) % STEPS) in cps for o in (-1, 0, 1)):
                longs_on += 1
        for c in cps:
            cc = c if c > s else c + STEPS
            if s < cc < e:
                held_tot += 1
                if (p % 12) not in {q % 12 for q in cs[c]}:
                    held += 1
    k_on = {i for i in range(STEPS) if ko[i]}
    s_on = {i for i in range(STEPS) if so[i]}
    c_on = {i for i in range(STEPS) if co[i]}
    xset = set(x_on)
    dbl = sum(1 for i in x_on if xo[i] & co[i])
    meds = [median([p for _, _, p in v]) for k, v in band.items() if k in PITCHED and v]
    mx = median([p for _, _, p in X])
    reg_gap = min(abs(mx - m) for m in meds) if meds else 24
    reg_band = mx - (sum(meds) / len(meds) if meds else 60)
    counts = [sum(1 for o in roll(v)[1] if o) for k, v in band.items() if k in PITCHED and v]
    dens = math.log((len(x_on) + 1) / (sum(counts) / len(counts) + 1)) if counts else 0.0
    xp = posh(xo)
    return [m2 / tot, tt / tot, in_pcs / n_on, cons_b / nb, held / max(held_tot, 1),
            len(xset & k_on) / n_on, len(xset & s_on) / n_on, len(xset & c_on) / n_on,
            len(xset & c_on) / max(len(xset | c_on), 1), len(xset - c_on) / n_on, dbl / n_on,
            reg_gap, reg_band, dens, longs_on / max(longs, 1), corr(xp, posh(ko)), corr(xp, posh(bo))]


def extra(X, band):
    """64 more: intervals of the layer's onsets against the bass and the band (2 x 12, shares), where in the bar it starts
    (16), and where it starts together with the bass / the band (2 x 16) — the interlock on the grid."""
    pband = [n for k, v in band.items() if k in PITCHED for n in v]
    _, xo = roll(X)
    cs, co = roll(pband)
    bs, bo = roll(band.get('bass', []))
    ivb = [0.0] * 12
    ivc = [0.0] * 12
    for i in range(STEPS):
        for a in xo[i]:
            for b in bs[i]:
                ivb[(a - b) % 12] += 1
            for b in cs[i]:
                ivc[(a - b) % 12] += 1
    sb, sc = sum(ivb) or 1e-9, sum(ivc) or 1e-9
    px, pb, pc = [x / 8 for x in posh(xo)], [x / 8 for x in posh(bo)], [x / 8 for x in posh(co)]
    return [x / sb for x in ivb] + [x / sc for x in ivc] + px + [a * b for a, b in zip(px, pb)] + [a * b for a, b in zip(px, pc)]


def measures(X, band):
    return features(X, band) + extra(X, band)


def vec(part, f):
    return f + [1.0 if part == q else 0.0 for q in PITCHED]


def layers(notes):
    """yield (part, measures) for every pitched layer with a band around it"""
    p = parts_of(notes)
    for part in PITCHED:
        X = p.get(part, [])
        if len(X) < 4:
            continue
        band = {k: v for k, v in p.items() if k != part}
        if sum(len(v) for k, v in band.items() if k in PITCHED) < 4:
            continue
        yield part, measures(X, band)


# ---------------------------------------------------------------- the model (standardized logistic regression)
def sigmoid(z):
    return 1 / (1 + math.exp(-max(-30, min(30, z))))


def fit_logistic(X, y, l2=3.0, epochs=600, lr=0.5):
    try:
        import numpy as np  # training only, when present: same model, ~100x faster
        A = np.array(X, float)
        t = np.array(y, float)
        mu, sd = A.mean(0), A.std(0)
        sd[sd == 0] = 1
        Z = (A - mu) / sd
        n = len(t)
        wt = np.where(t == 1, n / (2 * t.sum()), n / (2 * (n - t.sum())))
        w = np.zeros(Z.shape[1])
        b = 0.0
        for _ in range(epochs):
            e = (1 / (1 + np.exp(-np.clip(b + Z @ w, -30, 30))) - t) * wt
            b -= lr * e.mean()
            w -= lr * (Z.T @ e / n + l2 * w / n)
        return {'mu': mu.tolist(), 'sd': sd.tolist(), 'w': w.tolist(), 'b': float(b)}
    except ImportError:
        pass
    n, d = len(X), len(X[0])
    mu = [sum(r[j] for r in X) / n for j in range(d)]
    sd = [math.sqrt(sum((r[j] - mu[j]) ** 2 for r in X) / n) or 1.0 for j in range(d)]
    Z = [[(r[j] - mu[j]) / sd[j] for j in range(d)] for r in X]
    pos = sum(y)
    wpos, wneg = n / (2 * pos), n / (2 * (n - pos))  # balanced classes
    w = [0.0] * d
    b = 0.0
    for _ in range(epochs):
        gw = [0.0] * d
        gb = 0.0
        for z, t in zip(Z, y):
            e = (sigmoid(b + sum(wi * zi for wi, zi in zip(w, z))) - t) * (wpos if t else wneg)
            gb += e
            for j in range(d):
                gw[j] += e * z[j]
        b -= lr * gb / n
        w = [wj - lr * (gw[j] / n + l2 * wj / n) for j, wj in enumerate(w)]
    return {'mu': mu, 'sd': sd, 'w': w, 'b': b}


def predict(m, x):
    return sigmoid(m['b'] + sum(w * (xi - mu) / sd for w, xi, mu, sd in zip(m['w'], x, m['mu'], m['sd'])))


# ---------------------------------------------------------------- training on the records
def transpose(notes, k):
    return [(t, d, p + k) for t, d, p in notes]


def shift(notes, s):
    return [((t + s) % STEPS, d, p) for t, d, p in notes]


def key_match(donor, band_notes):
    hc, hd = pc_hist(band_notes), pc_hist(donor)
    best = max(range(12), key=lambda k: sum(hd[(i - k) % 12] * hc[i] for i in range(12)))
    return transpose(donor, best if best <= 6 else best - 12)


def samples(sections, rng):
    secs = [parts_of(s['notes']) for s in sections]
    worlds = [s.get('world') for s in sections]
    by_part = defaultdict(list)
    for i, p in enumerate(secs):
        for part in PITCHED:
            if len(p.get(part, [])) >= 4:
                by_part[part].append(i)
    rows = []  # (record, part, kind, measures, set id)
    for i, p in enumerate(secs):
        for part in PITCHED:
            X = p.get(part, [])
            if len(X) < 4:
                continue
            band = {k: v for k, v in p.items() if k != part}
            pband = [n for k, v in band.items() if k in PITCHED for n in v]
            if len(pband) < 4:
                continue
            sid = f'{i}:{part}'
            rows.append((i, part, 'real', measures(X, band), sid))
            pool = [j for j in by_part[part] if j != i and worlds[j] == worlds[i]]
            if len(pool) < 3:  # same world where it can (finer fit, not genre), any record otherwise
                pool = [j for j in by_part[part] if j != i]
            for j in rng.sample(pool, 3):
                rows.append((i, part, 'keyswap', measures(key_match(secs[j][part], pband), band), sid))
            rows.append((i, part, 'slide1bar', measures(shift(X, 16), band), sid))
            rows.append((i, part, 'slide8th', measures(shift(X, 2), band), sid))
    return rows


def auc(pos, neg):
    allv = sorted([(v, 1) for v in pos] + [(v, 0) for v in neg])
    r = rank_sum = 0
    i = 0
    while i < len(allv):  # average ranks for ties
        j = i
        while j < len(allv) and allv[j][0] == allv[i][0]:
            j += 1
        avg = (i + j + 1) / 2
        rank_sum += avg * sum(1 for k in range(i, j) if allv[k][1])
        i = j
    return (rank_sum - len(pos) * (len(pos) + 1) / 2) / (len(pos) * len(neg))


def train(path):
    sections = json.load(open(path))
    rows = samples(sections, random.Random(7))
    recs = sorted({r[0] for r in rows})
    rnd = random.Random(1)
    rnd.shuffle(recs)
    fold = {r: k % 5 for k, r in enumerate(recs)}
    score = [0.0] * len(rows)
    for k in range(5):
        tr = [r for r in rows if fold[r[0]] != k]
        m = fit_logistic([vec(r[1], r[3]) for r in tr], [1 if r[2] == 'real' else 0 for r in tr])
        for idx, r in enumerate(rows):
            if fold[r[0]] == k:
                score[idx] = predict(m, vec(r[1], r[3]))
    print(f'records {len(sections)}  layers {sum(1 for r in rows if r[2] == "real")}  samples {len(rows)}')
    print('held-out test (5 folds by record):')
    real = [s for s, r in zip(score, rows) if r[2] == 'real']
    for kind in ['keyswap', 'slide1bar', 'slide8th']:
        print(f'  real vs {kind:9s} AUC {auc(real, [s for s, r in zip(score, rows) if r[2] == kind]):.2f}')
    sets = defaultdict(list)
    for s, r in zip(score, rows):
        if r[2] in ('real', 'keyswap'):
            sets[r[4]].append((s, r[2] == 'real'))
    hits = [max(v)[1] for v in sets.values() if len(v) == 4]
    print(f'  pick the real layer out of 4: {100 * sum(hits) / len(hits):.0f}% (chance 25%)')
    for part in PITCHED:
        h = [max(v)[1] for k, v in sets.items() if len(v) == 4 and k.endswith(':' + part)]
        print(f'    {PLAIN[part]:8s} {100 * sum(h) / len(h):3.0f}%  (n={len(h)})')
    # records' own held-out scores per layer: the bands for `score`
    bands = defaultdict(list)
    for s, r in zip(score, rows):
        if r[2] == 'real':
            bands[r[1]].append(s)
    groove = defaultdict(list)
    for s, r in zip(score, rows):
        if r[2] == 'real':
            groove[r[0]].append(s)
    m = fit_logistic([vec(r[1], r[3]) for r in rows], [1 if r[2] == 'real' else 0 for r in rows])
    q = lambda xs, f: sorted(xs)[int(f * (len(xs) - 1))]
    out = {'about': 'RECORD FIT weights, fitted by tools/lab/recordfit.py train on the 8-bar corpus sections (numbers only)',
           'feats': FEATS + ['iv_bass_%d' % k for k in range(12)] + ['iv_band_%d' % k for k in range(12)] + ['pos_%d' % k for k in range(16)] + ['with_bass_%d' % k for k in range(16)] + ['with_band_%d' % k for k in range(16)] + ['is_' + p for p in PITCHED], **{k: [round(x, 6) for x in v] for k, v in m.items() if k != 'b'},
           'b': round(m['b'], 6),
           'records': {'groove': {'p25': q([sum(v) / len(v) for v in groove.values()], .25),
                                  'p50': q([sum(v) / len(v) for v in groove.values()], .5),
                                  'p75': q([sum(v) / len(v) for v in groove.values()], .75)},
                       **{p: {'p25': q(v, .25), 'p50': q(v, .5), 'p75': q(v, .75)} for p, v in bands.items()}}}
    for k in ('p25', 'p50', 'p75'):
        for g in out['records'].values():
            g[k] = round(g[k], 3)
    json.dump(out, open(WEIGHTS, 'w'), indent=1)
    print(f'\nwrote {os.path.relpath(WEIGHTS)}')
    print('weights (standardized; + = record-like):')
    for f, w in sorted(zip(out['feats'], m['w']), key=lambda x: -abs(x[1]))[:15]:
        print(f'  {f:20s} {w:+.2f}')


# ---------------------------------------------------------------- scoring Dasco grooves
def load_model():
    return json.load(open(WEIGHTS))


def score_file(path, m):
    data = json.load(open(path))
    out = []
    for g in data:
        sc = {part: predict(m, vec(part, f)) for part, f in layers(g.get('notes', []))}
        out.append({'id': g.get('id', g.get('seed')), 'world': g.get('world'), 'titles': g.get('titles') or {},
                    'layers': sc, 'groove': sum(sc.values()) / len(sc) if sc else None})
    return out


def report(res, m, vs=None):
    R = m['records']
    gs = [r['groove'] for r in res if r['groove'] is not None]
    q = lambda xs, f: sorted(xs)[int(f * (len(xs) - 1))] if xs else float('nan')
    print(f'RECORD FIT on {len(gs)} grooves (0..1, how record-like each layer is with its band)\n')
    print('                      median  bottom q  top q   records: median  bottom q')
    print(f'  groove              {q(gs, .5):.2f}    {q(gs, .25):.2f}      {q(gs, .75):.2f}            {R["groove"]["p50"]:.2f}     {R["groove"]["p25"]:.2f}')
    for part in PITCHED:
        v = [r['layers'][part] for r in res if part in r['layers']]
        if not v:
            continue
        below = 100 * sum(1 for x in v if x < R[part]['p25']) / len(v)
        print(f'  {PLAIN[part]:18s}  {q(v, .5):.2f}    {q(v, .25):.2f}      {q(v, .75):.2f}            {R[part]["p50"]:.2f}     {R[part]["p25"]:.2f}'
              f'   {below:3.0f}% below the records\' bottom quarter')
    print(f'\n  grooves above the median record: {100 * sum(1 for x in gs if x > R["groove"]["p50"]) / max(len(gs), 1):.0f}%')
    weak = defaultdict(int)
    for r in res:
        if r['layers']:
            weak[min(r['layers'], key=r['layers'].get)] += 1
    print('  weakest layer per groove: ' + ', '.join(f'{PLAIN[k]} {v}' for k, v in sorted(weak.items(), key=lambda x: -x[1])))
    byw = defaultdict(list)
    for r in res:
        if r['groove'] is not None and r['world']:
            byw[r['world']].append(r['groove'])
    if byw:
        print('  per world (median): ' + ', '.join(f'{w} {q(v, .5):.2f}' for w, v in sorted(byw.items())))
    cards = defaultdict(list)
    for r in res:
        for part, v in r['layers'].items():
            t = r['titles'].get(part)
            if t:
                cards[(part, t)].append(v)
    cl = sorted((sum(v) / len(v), k, len(v)) for k, v in cards.items() if len(v) >= 3)
    if cl:
        print('\nlowest cards (3+ grooves):')
        for s, k, n in cl[:12]:
            print(f'  {s:.2f}  {PLAIN[k[0]]:8s} {k[1]}  (x{n})')
        print('highest cards:')
        for s, k, n in cl[-6:][::-1]:
            print(f'  {s:.2f}  {PLAIN[k[0]]:8s} {k[1]}  (x{n})')
    if vs is not None:
        b = {r['id']: r for r in vs}
        pairs = [(b[r['id']], r) for r in res if r['id'] in b]
        print(f'\nBEFORE -> AFTER on {len(pairs)} shared grooves (mean change; + = more record-like)')
        d = [a['groove'] - o['groove'] for o, a in pairs if a['groove'] is not None and o['groove'] is not None]
        print(f'  groove   {sum(d) / max(len(d), 1):+.3f}   changed {sum(1 for x in d if abs(x) > 1e-6)} / {len(d)}')
        for part in PITCHED:
            d = [a['layers'][part] - o['layers'][part] for o, a in pairs if part in a['layers'] and part in o['layers']]
            if d:
                print(f'  {PLAIN[part]:8s} {sum(d) / len(d):+.3f}   changed {sum(1 for x in d if abs(x) > 1e-6)} / {len(d)}')


def main():
    a = sys.argv[1:]
    if not a or a[0] not in ('train', 'score'):
        print(__doc__)
        sys.exit(1)
    if a[0] == 'train':
        train(a[1])
        return
    m = load_model()
    opt = lambda k: next((x.split('=', 1)[1] for x in a if x.startswith(f'--{k}=')), None)
    vsf = opt('vs') or (a[a.index('--vs') + 1] if '--vs' in a else None)
    files = [x for x in a[1:] if not x.startswith('--') and x != vsf]
    res = score_file(files[0], m)
    if '--json' in a:
        print(json.dumps(res))
        return
    report(res, m, score_file(vsf, m) if vsf else None)


if __name__ == '__main__':
    main()
