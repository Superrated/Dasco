#!/usr/bin/env python3
"""HOOK SURPRISE CHECK (2026-12-19, Wim: "it's a math problem"). An expectation model in the IDyOM manner (Pearce): each
note of a melody gets an information content IC = -log2 p(note | what came before), from two viewpoints multiplied
(the pitch interval in semitones, the onset gap in 16ths), each a variable-order model (orders 0-2, PPM-C style escape)
blended from a LONG-TERM memory (the records' sung melodies and hook tracks, whole songs) and a SHORT-TERM memory (the
melody so far: how much the hook teaches itself), weighted by the inverse entropy of each prediction.

    python3 tools/lab/hook_surprise.py DASCOPRIV /tmp/hookpairs.jsonl EXPORT.txt [--json OUT]

DASCOPRIV = the private corpus checkout (roles/roles.json, corpus MIDI, sections/sections8-roles.json). The pairs file is
tools/lab/hook_pairs.mjs's output; EXPORT = a TODAY ratings export (the blind picks). Prints the records' real hooks and
sung melodies (each scored with its own song left out of the long-term memory) next to Dasco's hooks, and the rated pairs:
winner vs loser per measure. Numbers only; no melody is stored or copied. Standard library only.
"""
import json, math, os, re, sys, collections, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import corpus_roles as CR  # noqa: E402

ORDERS = 2
IOI_CLS = [1, 2, 3, 4, 6, 8, 12, 16, 32]


def ioi_sym(g):
    return min(IOI_CLS, key=lambda c: abs(c - g)) if g <= 24 else 32


def int_sym(d):
    return max(-12, min(12, d))


def line_from(notes):
    """notes [(start16, midi)] -> the top line: one note per onset (the highest), as (start16, midi)"""
    by = {}
    for s, m in notes:
        k = round(s * 2) / 2
        if k not in by or m > by[k]:
            by[k] = m
    return sorted(by.items())


def events(line):
    """(interval symbol, ioi symbol) per note after the first; the first note's context is 'start'"""
    ev = []
    for i in range(1, len(line)):
        ev.append((int_sym(line[i][1] - line[i - 1][1]), ioi_sym(line[i][0] - line[i - 1][0])))
    return ev


ALPH = {0: [int_sym(d) for d in range(-12, 13)], 1: IOI_CLS}


class Model:
    def __init__(self):
        self.c = [collections.defaultdict(collections.Counter) for _ in range(ORDERS + 1)]

    def add_seq(self, seq, sign=1):
        for i, x in enumerate(seq):
            for o in range(ORDERS + 1):
                if i - o < 0:
                    break
                ctx = tuple(seq[i - o:i])
                self.c[o][ctx][x] += sign

    def dist(self, hist, alph):
        """PPM-C blending with escape, highest order first; returns {symbol: p}"""
        p = {a: 0.0 for a in alph}
        mass = 1.0
        for o in range(min(ORDERS, len(hist)), -1, -1):
            ctx = tuple(hist[len(hist) - o:]) if o else ()
            C = self.c[o].get(ctx)
            if not C:
                continue
            tot = sum(v for v in C.values() if v > 0)
            types = sum(1 for v in C.values() if v > 0)
            if tot <= 0:
                continue
            for a in alph:
                if C.get(a, 0) > 0:
                    p[a] += mass * C[a] / (tot + types)
            mass *= types / (tot + types)
        for a in alph:
            p[a] += mass / len(alph)
        return p


def entropy(p):
    return -sum(v * math.log2(v) for v in p.values() if v > 0)


def blend(ps):
    """IDyOM-style: weights 1/entropy (b=1), weighted geometric mean, renormalised"""
    ws = [1 / max(entropy(p), 1e-3) for p in ps]
    keys = ps[0].keys()
    q = {k: math.exp(sum(w * math.log(max(p[k], 1e-12)) for w, p in zip(ws, ps)) / sum(ws)) for k in keys}
    z = sum(q.values())
    return {k: v / z for k, v in q.items()}


def score_line(line, ltm, loo=None):
    """IC per note (from the second note), plus the long-term-only and short-term-only parts.
    loo: (model_int, model_ioi) count tables of the melody's own song to leave out (subtracted then restored)."""
    ev = events(line)
    if loo:
        for v in (0, 1):
            for seq in loo[v]:
                ltm[v].add_seq(seq, -1)
    stm = [Model(), Model()]
    out = []
    hist = [[], []]
    for e in ev:
        ic = icl = ics = 0.0
        for v in (0, 1):
            pl = ltm[v].dist(hist[v], ALPH[v])
            ps = stm[v].dist(hist[v], ALPH[v]) if hist[v] else {a: 1 / len(ALPH[v]) for a in ALPH[v]}
            pb = blend([pl, ps]) if hist[v] else pl
            ic += -math.log2(pb[e[v]])
            icl += -math.log2(pl[e[v]])
            ics += -math.log2(ps[e[v]])
            hist[v].append(e[v])
            stm[v].c = [collections.defaultdict(collections.Counter) for _ in range(ORDERS + 1)]
            stm[v].add_seq(hist[v])
        out.append((ic, icl, ics))
    if loo:
        for v in (0, 1):
            for seq in loo[v]:
                ltm[v].add_seq(seq, 1)
    return out, ev


def measures(line, ltm, loo=None):
    sc, ev = score_line(line, ltm, loo)
    if len(sc) < 4:
        return None
    ic = [x[0] for x in sc]
    starts = [s for s, _ in line[1:]]
    half = 64  # 4 bars of 16ths: the second time round
    first = [x for x, s in zip(ic, starts) if s < half]
    second = [x for x, s in zip(ic, starts) if s >= half]
    m, sd = st.mean(ic), (st.pstdev(ic) if len(ic) > 1 else 0)
    spikes = [s for x, s in zip(ic, starts) if x > m + sd]
    return {
        'notes': len(line),
        'ic': m,                                      # surprise per note
        'ic_sd': sd,                                  # how uneven: flat vs spiky
        'ltm': st.mean(x[1] for x in sc),             # how unusual for the style
        'stm': st.mean(x[2] for x in sc),             # how much it repeats itself
        'learn': (st.mean(first) - st.mean(second)) if first and second else None,  # surprise drop on the repeat
        'spike_share': len(spikes) / len(ic),         # share of notes that stand out
        'spike_bar4': (sum(1 for s in spikes if s % 64 >= 48) / len(spikes)) if spikes else None,  # where they fall
        'info': sum(ic),                              # total information in 8 bars
        'ioi_rep': sum(1 for i in range(1, len(ev)) if ev[i][1] == ev[i - 1][1]) / max(1, len(ev) - 1),
    }


def load_corpus(priv):
    roles = json.load(open(os.path.join(priv, 'roles', 'roles.json')))
    root = os.path.join(priv, 'corpus', 'disco-reference-midi', 'midi')
    seqs = {}
    for fid, r in roles.items():
        if r.get('conf') not in ('high', 'med'):
            continue
        tracks = set((r.get('vocal') or []) + (r.get('hook') or []))
        if not tracks:
            continue
        path = os.path.join(root, fid + '.mid')
        if not os.path.exists(path):
            continue
        try:
            notes = CR.parse(path)[0]
        except Exception:
            continue
        per = collections.defaultdict(list)
        for n in notes:
            k = f"t{n['tr']}c{n['ch']}"
            if k in tracks:
                per[k].append((n['start'] * 4, n['midi']))
        S = [[], []]
        for k, ns in per.items():
            ev = events(line_from(ns))
            S[0].append([e[0] for e in ev])
            S[1].append([e[1] for e in ev])
        seqs[fid] = S
    ltm = [Model(), Model()]
    for S in seqs.values():
        for v in (0, 1):
            for seq in S[v]:
                ltm[v].add_seq(seq)
    return ltm, seqs


def picks(export):
    out = {}
    for l in open(export):
        p = l.split(' | ')
        if len(p) < 4:
            continue
        m = re.search(r'picked: (.+?) \((same|slight|strong), blind\)', l)
        if m:
            out[p[0].strip()] = (m.group(1), m.group(2))
    return out


def fmt(v):
    return '-' if v is None else (f'{v:.2f}' if isinstance(v, float) else str(v))


def summary(rows, keys):
    return {k: st.median([r[k] for r in rows if r.get(k) is not None]) for k in keys if any(r.get(k) is not None for r in rows)}


def main(a):
    priv, pairs_f, export = a[0], a[1], a[2]
    ltm, seqs = load_corpus(priv)
    n_ev = sum(len(s) for S in seqs.values() for s in S[0])
    print(f'long-term memory: {len(seqs)} songs, {n_ev} melody notes (sung melodies and hook tracks, whole songs)\n')
    keys = ['notes', 'ic', 'ic_sd', 'ltm', 'stm', 'learn', 'spike_share', 'spike_bar4', 'info', 'ioi_rep']
    # the records' 8-bar sections: real hooks (lead) and sung melodies (vox), own song left out
    secs = json.load(open(os.path.join(priv, 'sections', 'sections8-roles.json')))
    ref = {'lead': [], 'vox': []}
    for s in secs:
        if s.get('roles') != 'trusted':
            continue
        loo = seqs.get(s['id'])
        for part in ('lead', 'vox'):
            ns = [(n[1], n[3]) for n in s['notes'] if n[0] == part]
            if len(ns) < 6:
                continue
            m = measures(line_from(ns), ltm, loo)
            if m:
                m['world'] = s['world']
                ref[part].append(m)
    # Dasco's rated pairs
    P = picks(export)
    dasco, pairs = [], []
    for l in open(pairs_f):
        g = json.loads(l)
        ms = []
        for sd in g['sides']:
            m = measures(line_from([(n[0], n[2]) for n in sd['notes']]), ltm)
            ms.append(m)
            if m:
                dasco.append(m)
        pk = P.get(g['id'])
        if not pk or any(m is None for m in ms):
            continue
        labels = [sd['label'] for sd in g['sides']]
        pairs.append({'id': g['id'], 'pick': pk[0], 'how': pk[1], 'labels': labels, 'm': ms})
    print('MEDIANS            ' + ' '.join(f'{k:>11}' for k in keys))
    for name, rows in (('records: hooks', ref['lead']), ('records: sung', ref['vox']), ('Dasco: all sides', dasco)):
        sm = summary(rows, keys)
        print(f'{name:18} ' + ' '.join(f'{fmt(sm.get(k)):>11}' for k in keys) + f'   (n={len(rows)})')
    print('\nRATED PAIRS: winner minus loser (decisive picks only); + means the winner has more of it')
    dec = [p for p in pairs if p['how'] != 'same']
    print(f'{len(pairs)} pairs, {len(dec)} decisive\n')
    print('measure        mean diff   winner higher / lower   (strong picks only)')
    res = {}
    for k in keys:
        diffs, strong = [], []
        for p in dec:
            w = p['labels'].index(p['pick']) if p['pick'] in p['labels'] else None
            if w is None:
                continue
            a_, b_ = p['m'][w].get(k), p['m'][1 - w].get(k)
            if a_ is None or b_ is None:
                continue
            diffs.append(a_ - b_)
            if p['how'] == 'strong':
                strong.append(a_ - b_)
        if not diffs:
            continue
        hi, lo = sum(1 for d in diffs if d > 0), sum(1 for d in diffs if d < 0)
        shi, slo = sum(1 for d in strong if d > 0), sum(1 for d in strong if d < 0)
        res[k] = {'mean': st.mean(diffs), 'hi': hi, 'lo': lo, 'strong_hi': shi, 'strong_lo': slo}
        print(f'{k:14} {st.mean(diffs):>9.2f}   {hi:>6} / {lo:<6}          {shi} / {slo}')
    print('\nper pair (winner first):')
    for p in dec:
        w = p['labels'].index(p['pick']) if p['pick'] in p['labels'] else 0
        W, L = p['m'][w], p['m'][1 - w]
        print(f"  {p['id']:28} {p['how']:6}  notes {W['notes']:>3} vs {L['notes']:<3} ic {W['ic']:.2f} vs {L['ic']:.2f}  "
              f"stm {W['stm']:.2f} vs {L['stm']:.2f}  ltm {W['ltm']:.2f} vs {L['ltm']:.2f}")
    if '--json' in a:
        json.dump({'ref': {k: summary(v, keys) for k, v in ref.items()}, 'dasco': summary(dasco, keys), 'pairs': res},
                  open(a[a.index('--json') + 1], 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1:])
