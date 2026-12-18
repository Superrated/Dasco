#!/usr/bin/env python3
"""THE SCOREBOARD: how far the dealt grooves sit from the records, per world (align-to-corpus plan, stage 0, 2026-12-18).

    node tools/lab/deal.mjs --n=200 --seed0=50000 > /tmp/deal200.json                       (the fixed 200 seeds)
    python3 tools/lab/scoreboard.py /tmp/deal200.json PATH/sections/sections8.json            the table, pooled + per world
    python3 tools/lab/scoreboard.py ... --save /tmp/before.json                                keep the numbers
    python3 tools/lab/scoreboard.py ... --vs /tmp/before.json                                  what moved since (per measure)
    python3 tools/lab/scoreboard.py ... --world=italo --top=20                                 one world, longer worst list
    python3 tools/lab/scoreboard.py ... --write-bands tools/lab/bands_world.json               per-world record bands (numbers only)
    python3 tools/lab/scoreboard.py ... --all                                                  also list the measures that are not scored

DISTANCE of a measure = (mean of the dealt grooves - mean of the records) / the records' spread (sd), the dealt grooves
and the records of ONE world compared with each other (live, boogie, italo, house = the viewer's 'french'). The
POOLED row compares all 200 with all 217, the way the plan's first scoreboard did (that row is the continuity check).
INSIDE = share of single dealt grooves inside that world's records' middle 80% (p10-p90): what one groove looks like.

A measure is SCORED when it has records in the world for at least MIN_N sections and a spread above zero (pooled: 100),
and is not one of the measures the viewer leaves unflagged (NO_R: they compare against a sung melody or need everyone to
sustain). CHORDS = measures built on the chord read from the notes (that reading names the true root in about 65% of the
half bars on dealt grooves): shown, scored in the 'all' line, and left out of the 'no chords' line.

Goal of the plan: mean distance under 0.25, no scored measure beyond 1.0, per world. Run it on the same 200 seeds
before and after every stage (a Node deal is deterministic per seed; compare Node with Node).
"""
import sys, os, json, importlib.util, statistics as st, collections
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import look, detail

_spec = importlib.util.spec_from_file_location('viewer_build', os.path.join(HERE, 'viewer', 'build.py'))
_vb = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_vb)
WMAP, NO_R = _vb.WMAP, _vb.NO_R                       # corpus world -> Dasco world; the unflagged measures
WORLDS = ['live', 'boogie', 'italo', 'french']        # french = HOUSE in the app's wording
MIN_N, MIN_POOLED = 15, 100
CHORDS = {'ch_changes', 'ch_distinct', 'ch_minor', 'ch_7th', 'ch_dom', 'tone_lead', 'tone_bass', 'tone_hstr', 'tone_keys',
          'tone_chank', 'colour', 'top_move_keys', 'top_move_hstr', 'bs_root', 'bs_fifth', 'bs_other', 'bs_approach',
          'hk_end_chord', 'out_of_key'}
NOT_MEASURES = {'notes', 'change_hit'}
GROUP_ORDER = ['shape', 'interplay', 'hook', 'feel', 'harmony', 'bassline', 'registers', 'placement', 'notes']


def group_of(k):
    R = look.REFS.get(k)
    if R: return R.get('set') or 'notes'
    for g, ks in detail.GROUPS.items():
        if k in ks: return g
    return 'notes'


def pct(v, f):
    v = sorted(v); x = f * (len(v) - 1); i = int(x); j = min(i + 1, len(v) - 1)
    return v[i] + (v[j] - v[i]) * (x - i)


def load(path):
    G = [g for g in json.load(open(path)) if not g.get('err')]
    for i, g in enumerate(G): g.setdefault('id', 'seed' + str(g.get('seed', i)))
    return G


def measure_all(G):
    out = []
    for g in G:
        m = look.metrics(g)
        out.append({k: v for k, v in m.items() if k not in NOT_MEASURES and isinstance(v, (int, float))})
    return out


def band(vals):
    v = [x for x in vals if x is not None]
    if len(v) < 2: return None
    return {'n': len(v), 'mean': st.mean(v), 'sd': st.pstdev(v), 'p10': pct(v, .1), 'p50': pct(v, .5), 'p90': pct(v, .9)}


def compare(Dm, Rm, keys, need):
    """per key: dealt mean, records band, distance, inside; skipping keys that lack records or spread"""
    out = {}
    for k in keys:
        rv = [m[k] for m in Rm if m.get(k) is not None]; dv = [m[k] for m in Dm if m.get(k) is not None]
        if len(rv) < need or len(dv) < 5: continue
        b = band(rv)
        if not b or b['sd'] <= 1e-9: continue
        out[k] = {'dealt': st.mean(dv), 'dealt_n': len(dv), 'rec': b['mean'], 'rec_sd': b['sd'], 'rec_n': b['n'], 'p10': b['p10'], 'p90': b['p90'],
                  'dist': (st.mean(dv) - b['mean']) / b['sd'], 'inside': 100 * sum(b['p10'] <= x <= b['p90'] for x in dv) / len(dv)}
    return out


def summary(C, keys):
    d = [abs(C[k]['dist']) for k in keys if k in C]
    if not d: return None
    return {'n': len(d), 'mean': st.mean(d), 'q': sum(x <= .25 for x in d), 'h': sum(.25 < x <= .5 for x in d),
            'o': sum(.5 < x <= 1 for x in d), 'b': sum(x > 1 for x in d), 'inside': st.mean(C[k]['inside'] for k in keys if k in C)}


def board(D, R):
    """the whole result as one dict: {'pooled': {...}, world: {...}} each = {'measures': {k: ...}, 'groups': {...}, 'all': ..., 'nochords': ...}"""
    Dm, Rm = measure_all(D), measure_all(R)
    keys = sorted({k for m in Rm for k in m})
    res = {}
    sets = [('pooled', Dm, Rm, MIN_POOLED)]
    for w in WORLDS:
        sets.append((w, [m for g, m in zip(D, Dm) if g.get('world') == w], [m for g, m in zip(R, Rm) if WMAP.get(g.get('world')) == w], MIN_N))
    for name, d, r, need in sets:
        C = compare(d, r, keys, need)
        scored = [k for k in C if k not in NO_R]
        # continuity with the plan's first scoreboard: the 91 measures that had a pooled records band in refs.json
        old = [k for k in scored if (look.REFS.get(k, {}).get('records_n') or 0) >= 100 and look.REFS[k].get('rec_sd') and look.REFS[k].get('set') != 'placement']
        res[name] = {'grooves': len(d), 'records': len(r), 'measures': C, 'scored': scored, 'plan91': summary(C, old),
                     'groups': {g: summary(C, [k for k in scored if group_of(k) == g]) for g in GROUP_ORDER},
                     'all': summary(C, scored), 'nochords': summary(C, [k for k in scored if k not in CHORDS])}
    return res, Rm


def fmtrow(label, s):
    if not s: return f"  {label:<11}     -"
    return f"  {label:<11}{s['n']:>4}{s['mean']:>8.2f}{s['q']:>6}{s['h']:>5}{s['o']:>5}{s['b']:>6}{s['inside']:>8.0f}%"


def show(res, a, version):
    top = int(a.get('--top') or 10); only = a.get('--world')
    print(f"scoreboard: {res['pooled']['grooves']} dealt grooves (v{version}) vs {res['pooled']['records']} records' 8-bar sections")
    print("distance = (dealt mean - records mean) / records spread; inside = single dealt grooves inside the records' p10-p90\n")
    head = f"  {'':<11}{'n':>4}{'mean':>8}{'<=.25':>6}{'<=.5':>5}{'<=1':>5}{'>1':>6}{'inside':>9}"
    for name in ['pooled'] + WORLDS:
        if only and name not in ('pooled', only): continue
        S = res[name]
        print(f"== {name.upper() if name != 'french' else 'HOUSE (french)'}: {S['grooves']} grooves vs {S['records']} records, {len(S['scored'])} scored measures")
        print(head)
        for g in GROUP_ORDER: print(fmtrow(g, S['groups'].get(g)))
        print(fmtrow('ALL', S['all'])); print(fmtrow('no chords', S['nochords']))
        if name == 'pooled': print(fmtrow('plan 91', S['plan91']) + '   (the 2026-12-18 board: 0.42; 37/31/16/7)')
        ok = S['all'] and S['all']['mean'] < .25 and S['all']['b'] == 0
        print(f"  goal (mean < 0.25, none beyond 1): {'MET' if ok else 'not yet'}")
        if name != 'pooled' or only is None:
            W = sorted(S['scored'], key=lambda k: -abs(S['measures'][k]['dist']))[:top]
            print(f"  furthest {top}:  measure                      dist   dealt  records  (p10-p90)  inside")
            for k in W:
                c = S['measures'][k]
                print(f"     {k:<26}{' !chords' if k in CHORDS else '':>8}{c['dist']:>+7.2f}{c['dealt']:>8.1f}{c['rec']:>8.1f}  ({c['p10']:.1f}-{c['p90']:.1f}){c['inside']:>7.0f}%")
        print()


def vs(res, prev):
    print(f"changes since the saved board (distance, closer to 0 is better; only moves of 0.10 or more):\n")
    for name in ['pooled'] + WORLDS:
        if name not in prev: continue
        a, b = prev[name], res[name]
        sa, sb = a.get('all'), b['all']
        print(f"== {name}: mean distance {sa['mean']:.2f} -> {sb['mean']:.2f}   beyond 1: {sa['b']} -> {sb['b']}   inside: {sa['inside']:.0f}% -> {sb['inside']:.0f}%")
        rows = []
        for k in b['scored']:
            if k in a['measures']:
                d0, d1 = a['measures'][k]['dist'], b['measures'][k]['dist']
                if abs(abs(d1) - abs(d0)) >= .10: rows.append((abs(d1) - abs(d0), k, d0, d1))
        rows.sort()
        shown = rows if len(rows) <= 12 else rows[:6] + [None] + rows[-6:]
        for r in shown:
            if r is None: print('     ...'); continue
            dd, k, d0, d1 = r
            print(f"     {k:<26}{d0:>+7.2f} -> {d1:>+6.2f}   {'closer' if dd < 0 else 'FURTHER'}")
        print()


def bands_file(res):
    """numbers measured on the records, per world: public-safe (no notes)"""
    out = {'_about': 'Records bands per Dasco world (scoreboard.py --write-bands). rec = mean over the 8-bar full-action sections of the '
                     "world's records, sd = their spread, p10/p90 = the middle 80%, n = how many sections had the measure. "
                     'Worlds: live = philly+sunset+classic, boogie = rink+garage, italo = italo+cosmic+munich, french (HOUSE) = paris+jack+modern+plateau.'}
    for w in WORLDS:
        C = res[w]['measures']
        out[w] = {k: {'rec': round(c['rec'], 2), 'sd': round(c['rec_sd'], 2), 'p10': round(c['p10'], 2), 'p90': round(c['p90'], 2), 'n': c['rec_n']}
                  for k, c in sorted(C.items())}
    return out


def main(argv):
    a = {x.split('=')[0]: (x.split('=', 1) + [''])[1] for x in argv if x.startswith('--')}
    for i, x in enumerate(argv):
        if x in ('--save', '--vs', '--write-bands') and i + 1 < len(argv): a[x] = argv[i + 1]
    pos = [x for i, x in enumerate(argv) if not x.startswith('--') and not (i and argv[i - 1] in ('--save', '--vs', '--write-bands'))]
    D, R = load(pos[0]), load(pos[1])
    res, _ = board(D, R)
    version = D[0].get('version')
    if '--vs' in a:
        prev = json.load(open(a['--vs'])); vs(res, prev['board'])
    else:
        show(res, a, version)
    slim = {n: {k: v for k, v in S.items()} for n, S in res.items()}
    if '--save' in a: json.dump({'version': version, 'board': slim}, open(a['--save'], 'w'))
    if '--write-bands' in a: json.dump(bands_file(res), open(a['--write-bands'], 'w'), indent=0, sort_keys=False); print('bands written to', a['--write-bands'])
    if '--all' in a:
        S = res['pooled']
        print('not scored (pooled):', ', '.join(sorted(k for k in S['measures'] if k not in S['scored'])))


if __name__ == '__main__':
    main(sys.argv[1:])
