#!/usr/bin/env python3
"""GROOVE LAB VIEWER - the data for the small app (index.html beside this file): piano roll per groove, every measure
with its bands, flags, trends, and the across-the-set tables.

    python3 tools/lab/viewer/build.py OUT_DIR --dealt deal.json [--records sections8.json] [--rated rated.json] [--picks picks.json]

Writes OUT_DIR/index.html, grooves.json (one groove per line) and meta.json. OUT_DIR must be OUTSIDE this repo when
--records is given: the record sections are notes of released records (they live in the private corpus repo).
Flags: R = outside the middle 80% of the records (or past a limit in refs.json); T (taste) = on the low-stars side of the
halfway point between Wim's 4-star and 2-star means, only for measures whose link to his stars is 0.4 or more.
"""
import sys, os, json, random, shutil, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); LAB = os.path.dirname(HERE); sys.path.insert(0, LAB)
import look, detail, interplay

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr', 'kick', 'snare']
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
# measured against a record's sung melody, or needing everyone to sustain: shown, but they raise no R flag
NO_R = {'hs_answer', 'hs_ontop', 'hook_gap_fill', 'wall', 'hk_phrase_len', 'hk_phrases', 'hk_rest_bars', 'hook_doubled', 'crowd3', 'hook_on_top'}
WMAP = {'philly': 'live', 'sunset': 'live', 'classic': 'live', 'rink': 'boogie', 'garage': 'boogie', 'italo': 'italo', 'cosmic': 'italo',
        'munich': 'italo', 'paris': 'french', 'jack': 'french', 'modern': 'french', 'plateau': 'french'}
REFS = look.REFS
BANDSW = json.load(open(os.path.join(LAB, 'bands_world.json')))   # per-world records bands (scoreboard.py --write-bands)
MIN_W = 15                                                       # fewest records a world band may rest on


def arg(a, k):
    return a[a.index(k) + 1] if k in a else None


def r_flag(k, v, w=None):
    """w = the groove's Dasco world: its records' own middle 80% is used when that world has one (n >= MIN_W), else the pooled band"""
    R = REFS.get(k)
    if R is None or v is None: return 0
    if 'limit' in R: return (1 if R['bad'] == 'hi' else -1) if look.flagged(k, v) else 0
    if k in NO_R: return 0
    B = (BANDSW.get(w) or {}).get(k)
    if B and B['n'] >= MIN_W: return 1 if v > B['p90'] else -1 if v < B['p10'] else 0
    if R.get('rec_p10') is None or (R.get('records_n') or 0) < 100: return 0
    return 1 if v > R['rec_p90'] else -1 if v < R['rec_p10'] else 0


def t_flag(k, v):
    R = REFS.get(k)
    if R is None or v is None or abs(R.get('rho') or 0) < 0.4 or R.get('stars4') is None or R.get('stars2') is None: return 0
    mid = (R['stars4'] + R['stars2']) / 2
    return 1 if (v - mid) * (R['stars2'] - R['stars4']) > 0 else 0


def pack(g, ds):
    m = look.metrics(g)
    vals = {k: (round(v, 2) if isinstance(v, float) else v) for k, v in m.items() if k in REFS and isinstance(v, (int, float))}
    notes = [[PARTS.index(n[0]), round(n[1], 2), round(max(n[2], .25), 2), n[3], round(n[4] if n[4] is not None else 1, 2)]
             for n in g['notes'] if n[0] in PARTS and 0 <= n[1] < 128]
    ch = detail.chords(g)
    w4 = WMAP.get(g.get('world')) if ds == 'records' else g.get('world')
    rec = {'d': ds, 'id': g.get('id') or 'seed' + str(g.get('seed')), 'w': g.get('world') or '', 't': g.get('titles') or {},
           'm': vals, 'n': notes, 'ch': [(NAMES[c[0]] + ('m' if c[1] == 'min' else '') + ('7' if c[2] else '')) if c else '' for c in ch],
           'fr': {k: r_flag(k, v, w4) for k, v in vals.items() if r_flag(k, v, w4)}, 'ft': [k for k, v in vals.items() if t_flag(k, v)]}
    for k in ('stars', 'comment', 'bpm', 'bars', 'of'):
        if g.get(k) is not None: rec[k] = g[k]
    if g.get('key') is not None: rec['key'] = NAMES[g['key'] % 12]
    if ds == 'records': rec['w4'] = WMAP.get(rec['w'], '')
    return rec


def sameness(G):
    out = {}
    for p in detail.PIT:
        U = []
        for g in G:
            on = {detail.q(n[1]) for n in g['notes'] if n[0] == p and 0 <= n[1] < 128}
            if len(on) < 4: continue
            bars = [frozenset(s - b * 16 for s in on if b * 16 <= s < b * 16 + 16) for b in range(8)]
            U.append(collections.Counter(bars).most_common(1)[0][0])
        if len(U) < 20: continue
        rnd = random.Random(7); pairs = [(rnd.randrange(len(U)), rnd.randrange(len(U))) for _ in range(4000)]
        sims = [len(U[a] & U[b]) / len(U[a] | U[b]) for a, b in pairs if a != b and U[a] | U[b]]
        out[p] = {'n': len(U), 'distinct_per_100': round(100 * len(set(U)) / len(U), 1), 'alike': round(100 * st.mean(sims), 1)}
    return out


def world_id(D, Rc):
    keys = [k for k in REFS if (REFS[k].get('records_n') or 0) >= 150 or (REFS[k].get('records') is not None and 'limit' in REFS[k])]
    keys = [k for k in keys if sum(k in g['m'] for g in D) > .8 * len(D) and sum(k in g['m'] for g in Rc) > .8 * len(Rc)]
    mu = {k: st.mean([g['m'][k] for g in D + Rc if k in g['m']]) for k in keys}
    sd = {k: st.pstdev([g['m'][k] for g in D + Rc if k in g['m']]) or 1 for k in keys}
    vec = lambda g: [((g['m'].get(k, mu[k]) - mu[k]) / sd[k]) for k in keys]
    def cents(rows): 
        by = collections.defaultdict(list)
        for w, v in rows: by[w].append(v)
        return {w: [st.mean(c) for c in zip(*L)] for w, L in by.items()}, {w: len(L) for w, L in by.items()}
    dist = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
    def loo(rows):
        C, n = cents(rows); ok = 0
        for w, v in rows:
            best = None
            for w2, c in C.items():
                c2 = [(x * n[w2] - y) / (n[w2] - 1) for x, y in zip(c, v)] if w2 == w and n[w2] > 1 else c
                d = dist(v, c2)
                if best is None or d < best[0]: best = (d, w2)
            ok += best[1] == w
        return round(100 * ok / len(rows))
    dr = [(g['w'], vec(g)) for g in D if g['w']]; rr = [(g['w4'], vec(g)) for g in Rc if g.get('w4')]
    C, _ = cents(rr); conf = collections.defaultdict(collections.Counter)
    for w, v in dr: conf[w][min(C, key=lambda x: dist(v, C[x]))] += 1
    return {'measures': len(keys), 'dealt_loo': loo(dr), 'records_loo': loo(rr), 'chance': 25,
            'dealt_by_records': {w: dict(c) for w, c in conf.items()}}


def cards(D):
    out = {}
    for p in ['drums', 'bass', 'keys', 'chank', 'lead', 'hstr']:
        by = collections.defaultdict(list)
        for g in D:
            t = (g['t'] or {}).get(p)
            if t: by[t.rsplit(' ', 1)[0] if t.rsplit(' ', 1)[-1].isdigit() else t].append(g)
        rows = [{'card': t, 'n': len(L), 'r': round(st.mean(len(g['fr']) for g in L), 1), 't': round(st.mean(len(g['ft']) for g in L), 1)} for t, L in by.items() if len(L) >= 5]
        rows.sort(key=lambda r: -(r['r'] + 2 * r['t']))
        out[p] = {'worst': rows[:4], 'best': rows[-4:][::-1], 'cards': len(by)}
    return out


def heat(G):
    """where notes land, pooled over a set: per part the share of its starts on each 16th of the bar (pos), on each
    16th of the 8 bars (bars, 128), on each pitch (pitch, MIDI 24-100), and on each step above the root of the chord
    read from the notes (deg, 12)"""
    out = {}
    for p in PARTS:
        pos = [0] * 16; bars = [0] * 128; pitch = collections.Counter(); deg = [0] * 12; n = 0
        for g in G:
            ch = detail.chords(g) if p in detail.PIT else None
            for x in g['notes']:
                if x[0] != p or not 0 <= x[1] < 128: continue
                s = detail.q(x[1]); n += 1; pos[s % 16] += 1; bars[s] += 1
                if ch is not None:
                    pitch[x[3]] += 1; c = ch[min(15, s // 8)]
                    if c: deg[(x[3] - c[0]) % 12] += 1
        if n < 50: continue
        sh = lambda L: [round(100 * v / max(1, sum(L)), 2) for v in L]
        out[p] = {'n': n, 'pos': sh(pos), 'bars': sh(bars)}
        if p in detail.PIT: out[p].update(pitch=sh([pitch.get(m, 0) for m in range(24, 101)]), deg=sh(deg))
    return out


def main(a):
    out = a[0]; os.makedirs(out, exist_ok=True)
    sets = collections.OrderedDict()
    for k, R in REFS.items(): sets.setdefault(R.get('set') or 'notes', []).append(k)
    G = []; raw = {}
    for ds, key in (('dealt', '--dealt'), ('records', '--records'), ('rated', '--rated')):
        f = arg(a, key)
        if not f: continue
        L = [g for g in json.load(open(f)) if not g.get('err')]; raw[ds] = L
        G += [pack(g, ds) for g in L]
    D = [g for g in G if g['d'] == 'dealt']; Rc = [g for g in G if g['d'] == 'records']
    meta = {'sets': sets, 'refs': REFS, 'bandsw': BANDSW, 'no_r': sorted(NO_R), 'counts': collections.Counter(g['d'] for g in G), 'version': (raw.get('dealt') or [{}])[0].get('version'),
            'pop': {'sameness': {ds: sameness(raw[ds]) for ds in raw if ds != 'rated'}, 'cards': cards(D)}}
    if Rc and D: meta['pop']['worlds'] = world_id(D, Rc)
    meta['heat'] = {ds: heat(raw[ds]) for ds in raw}
    if arg(a, '--picks'): meta['picks'] = json.load(open(arg(a, '--picks')))
    with open(os.path.join(out, 'grooves.json'), 'w') as f:
        f.write('[\n' + ',\n'.join(json.dumps(g, separators=(',', ':'), ensure_ascii=False) for g in G) + '\n]\n')
    json.dump(meta, open(os.path.join(out, 'meta.json'), 'w'), ensure_ascii=False)
    shutil.copy(os.path.join(HERE, 'index.html'), os.path.join(out, 'index.html'))
    sys.stderr.write(f"{len(G)} grooves, grooves.json {os.path.getsize(os.path.join(out, 'grooves.json')) // 1024} KB\n")


if __name__ == '__main__':
    main(sys.argv[1:])
