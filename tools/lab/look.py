#!/usr/bin/env python3
"""LOOK AT A GROOVE'S NOTES — the roll, the faults, and the numbers against the reference bands.

    node tools/lab/notes.mjs rated saved seed:1000+20 > /tmp/n.json        (any deal.mjs output works too)
    python3 tools/lab/look.py /tmp/n.json                  one line per groove: every metric, flagged ones marked !
    python3 tools/lab/look.py /tmp/n.json r18              one groove: metrics vs records / Wim's 4 stars / dealt, + fault list
    python3 tools/lab/look.py /tmp/n.json r18 --roll [--parts=lead,hstr] [--bars=1-4]     + the piano roll
    python3 tools/lab/look.py /tmp/n.json --vs /tmp/other.json     same grooves, two states: what changed per metric
    python3 tools/lab/look.py /tmp/n.json --by=stars|world|lead|hstr   group averages (lead / hstr = the card title)
    python3 tools/lab/look.py /tmp/n.json --json           the metrics as JSON, for another script
    python3 tools/lab/look.py /tmp/n.json --set=interplay  another set of measures instead: interplay (interplay.py: who starts
                                                           when, who answers whom), shape, hook, bassline, feel, registers,
                                                           harmony (detail.py); several with commas, or all; works with the
                                                           list, a single groove, --by, --vs
    python3 tools/lab/look.py /tmp/n.json r18 --grid [--bars=1-4]    who starts when: one row per part (x start, - sounding)

Interplay (interplay.py) has bands from Wim's stars and dealt grooves only, and no limits: it never flags.
Metrics: coh.py's census (tritones, minor 9ths, close rubs, unisons), midimix.py's generic (hook doubled, hook on
top, crowding, inner 16ths, registers), hookstr.py (hook x strings), and out-of-key notes (outside the key AND the
chord sounding). Reference bands: tools/lab/refs.json. A flag (!) means past the band's limit, not "Wim hears it".
"""
import json, sys, os, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import coh, midimix, hookstr, interplay, detail
REFS = {k: v for k, v in json.load(open(os.path.join(HERE, 'refs.json'))).items() if not k.startswith('_')}
PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
nn = lambda m: f"{NAMES[m % 12]}{m // 12 - 1}"
pos = lambda s: f"{int(s // 16) + 1}.{int(s % 16 // 4) + 1}.{int(s % 4) + 1}"   # bar.beat.16th

def pitched(g): return [n for n in g['notes'] if n[0] in PITCHED and 0 <= n[1] < 128]

def metrics(g):
    N = pitched(g); T = [(n[0], n[1], n[2], n[3]) for n in N]
    if not T: return {}
    c = coh.census(T, 128); m = midimix.generic(T, 128)
    r = {k: c.get(k, 0.0) for k in ('tritone', 'm2_wide', 'm2_close', 'unison_oct')}
    r['hook_doubled'] = m.get('hook_doubled_pct'); r['hook_on_top'] = m.get('hook_on_top_pct')
    r['crowd3'] = m.get('crowd3_pct'); r['inner16'] = m.get('onset_entropy_inner')
    sc = set(g.get('scale') or [])
    if sc:
        r['out_of_key'] = 100 * sum(1 for n in N if n[3] % 12 not in sc and n[3] % 12 not in (n[6] or [])) / len(N)
    h = hookstr.measure(g)
    if h: r.update(hs_shadow=100 * h['shadow'], hs_rub=100 * h['rub'], hs_crowd=100 * h['crowd'])
    for p in PITCHED:
        if 'reg_' + p in m: r['reg_' + p] = m['reg_' + p]
    r['notes'] = {p: sum(1 for n in N if n[0] == p) for p in PITCHED}
    r.update(interplay.measure(g)); r.update(detail.measure(g))
    return r

def flagged(k, v):
    R = REFS.get(k)
    if R is None or v is None or 'limit' not in R: return False
    return v > R['limit'] if R['bad'] == 'hi' else v < R['limit']

def faults(g):
    """The actual events, located: (step, kind, text)."""
    N = pitched(g); out = []; sc = set(g.get('scale') or [])
    act = collections.defaultdict(list)
    for n in N:
        a = int(round(n[1])); b = max(a + 1, int(round(n[1] + max(n[2], .5))))
        for s in range(max(0, a), min(128, b)): act[s].append((n[0], n[3]))
    open_ = {}
    for s in range(129):
        here = set()
        L = list(set(act.get(s, [])))
        for i in range(len(L)):
            for j in range(i + 1, len(L)):
                (pa, ma), (pb, mb) = sorted((L[i], L[j]))
                if pa == pb: continue
                d = abs(ma - mb); ic = min(d % 12, 12 - d % 12)
                kind = 'tritone' if ic == 6 else 'rub' if ic == 1 and d <= 13 else 'min9/maj7' if ic == 1 else None
                if kind: here.add((kind, pa, ma, pb, mb))
        for k in list(open_):
            if k not in here:
                s0 = open_.pop(k); out.append((s0, k[0], f"{k[1]} {nn(k[2])} x {k[3]} {nn(k[4])}, {s - s0} step{'s' if s - s0 > 1 else ''}"))
        for k in here: open_.setdefault(k, s)
    H = [n for n in N if n[0] == 'lead']
    for x in N:
        if x[0] == 'hstr':
            d = [x[1] - h[1] for h in H if h[3] == x[3] and 0.5 <= abs(x[1] - h[1]) <= 3]
            if d: out.append((x[1], 'shadow', f"strings {nn(x[3])} {abs(min(d, key=abs)):.1f} steps {'after' if min(d, key=abs) > 0 else 'before'} the hook's {nn(x[3])}"))
        if sc and x[3] % 12 not in sc and x[3] % 12 not in (x[6] or []):
            out.append((x[1], 'out of key', f"{x[0]} {nn(x[3])}, {x[2]:g} steps"))
    return sorted(out)

def roll(g, parts, b0, b1):
    N = [n for n in g['notes'] if 0 <= n[1] < 128]
    s0, s1 = (b0 - 1) * 16, b1 * 16
    def grid(cells):   # cells: {step: char}; bars separated by |
        return ''.join(('|' if s % 16 == 0 else '') + cells.get(s, '.' if s % 4 == 0 else ' ') for s in range(s0, s1))
    print('      ' + ''.join(('|' + str(s // 16 + 1).ljust(16)) for s in range(s0, s1, 16)))
    ch = {}
    for n in sorted(N, key=lambda n: n[1]):
        if n[0] in PITCHED and n[6]: ch.setdefault(int(round(n[1])), tuple(n[6]))
    last = None; cells = {}
    for s in range(s0, s1):
        if s in ch and ch[s] != last:
            last = ch[s]; nm = NAMES[last[0]] if last else '?'
            for i, c in enumerate(nm): cells[s + i] = c
    print('chord ' + grid(cells) + '   (first tone of the chord at each change)')
    for dp in ('kick', 'snare'):
        print(f"{dp:<6}" + grid({int(round(n[1])): 'x' for n in N if n[0] == dp}))
    for p in parts:
        P = [n for n in N if n[0] == p and n[1] < s1 and n[1] + n[2] > s0]
        if not P: continue
        print(f"-- {p}: {len(P)} notes, {nn(min(n[3] for n in P))}-{nn(max(n[3] for n in P))}")
        for m in sorted({n[3] for n in P}, reverse=True):
            cells = {}
            for n in P:
                if n[3] != m: continue
                a = int(round(n[1])); b = max(a + 1, int(round(n[1] + n[2])))
                for s in range(a, b): cells[s] = '-'
                cells[a] = 'O' if abs(n[1] - a) < 0.06 else ('>' if n[1] > a else '<')   # > late, < early vs the grid
            print(f"{nn(m):<5} " + grid(cells))

def fmt(v): return '   -' if v is None else f"{v:5.1f}"
NOTE_KEYS = [k for k in REFS if not REFS[k].get('set')]
PLAY_KEYS = [k for k in REFS if REFS[k].get('set') == 'interplay']
SETS = collections.OrderedDict([('notes', NOTE_KEYS)])
for k in REFS:
    if REFS[k].get('set'): SETS.setdefault(REFS[k]['set'], []).append(k)
ALL_KEYS = NOTE_KEYS + PLAY_KEYS + [k for G_ in detail.GROUPS.values() for k in G_]
KEYS = NOTE_KEYS

def main(a):
    a = list(a)
    if '--vs' in a:   # --vs FILE and --vs=FILE both work
        i = a.index('--vs'); a[i:i + 2] = ['--vs=' + a[i + 1]]
    opts = {x.split('=')[0]: (x.split('=', 1) + [''])[1] for x in a if x.startswith('--')}
    pos_args = [x for x in a if not x.startswith('--')]
    global KEYS
    want = [x for x in (opts.get('--set') or 'notes').split(',') if x]
    if 'all' in want: want = list(SETS)
    KEYS = [k for x in want for k in SETS.get(x, [])] or NOTE_KEYS
    G = json.load(open(pos_args[0])); ids = pos_args[1:]
    for i, g in enumerate(G): g.setdefault('id', 'seed' + str(g.get('seed', i)))
    if '--vs' in opts:
        O = {g.get('id', 'seed' + str(g.get('seed'))): g for g in json.load(open(opts['--vs']))}
        rows = [(metrics(g), metrics(O[g['id']])) for g in G if g['id'] in O and not g.get('err')]
        print(f"{len(rows)} grooves in both files\n{'metric':<14}{'this':>8}{'other':>8}{'flagged this':>14}{'other':>8}   changed in")
        for k in KEYS:
            R = [(x.get(k), y.get(k)) for x, y in rows if x.get(k) is not None and y.get(k) is not None]
            if not R: continue
            print(f"{k:<14}{st.mean(r[0] for r in R):8.2f}{st.mean(r[1] for r in R):8.2f}{100 * sum(flagged(k, r[0]) for r in R) / len(R):13.0f}%{100 * sum(flagged(k, r[1]) for r in R) / len(R):7.0f}%   {sum(abs(r[0] - r[1]) > 1e-9 for r in R)} grooves")
        return
    if ids:
        G = [g for g in G if g['id'] in ids]
    M = [(g, metrics(g)) for g in G if not g.get('err')]
    if '--json' in opts:
        print(json.dumps([{'id': g['id'], 'stars': g.get('stars'), **m} for g, m in M])); return
    if '--by' in opts:
        by = collections.defaultdict(list)
        key = opts['--by']
        for g, m in M: by[str(g.get(key) if key in ('stars', 'world') else (g.get('titles') or {}).get(key))].append(m)
        print(f"{key:<20}{'n':>4} " + ' '.join(f"{k[:9]:>9}" for k in KEYS) + '  flagged')
        for t, L in sorted(by.items(), key=lambda x: -len(x[1])):
            cells = [st.mean([m[k] for m in L if m.get(k) is not None] or [0]) for k in KEYS]
            fl = sum(any(flagged(k, m.get(k)) for k in KEYS) for m in L) / len(L)
            print(f"{t[:20]:<20}{len(L):>4} " + ' '.join(f"{c:9.1f}" for c in cells) + f"  {fl:6.0%}")
        return
    if len(M) != 1:
        print(f"{'id':<10}{'*':>2} " + ' '.join(f"{k[:9]:>9}" for k in KEYS) + '  flags')
        for g, m in M:
            cells = [(fmt(m.get(k)) + ('!' if flagged(k, m.get(k)) else ' ')) for k in KEYS]
            print(f"{g['id']:<10}{str(g.get('stars') or ''):>2} " + ' '.join(f"{c:>9}" for c in cells) + f"  {sum(c.endswith('!') for c in cells)}  {(g.get('comment') or '')[:40]}")
        return
    g, m = M[0]
    T = g.get('titles') or {}
    print(f"{g['id']}  {g.get('stars') or ''}{'★ ' if g.get('stars') else ''}{g.get('comment') or ''}")
    print(f"world {g.get('world')} · {g.get('bpm')} bpm · key {NAMES[g['key'] % 12] if g.get('key') is not None else '?'} · drummer {g.get('drummer')} · v{g.get('version')}")
    print('cards: ' + ', '.join(f"{p} {T[p]}" for p in T if T[p]) + (' | sounds: ' + ', '.join(f"{p} {s}" for p, s in (g.get('sounds') or {}).items()) if g.get('sounds') else ''))
    print('notes: ' + ', '.join(f"{p} {m['notes'][p]} (median {nn(int(m['reg_' + p]))})" for p in PITCHED if m['notes'].get(p) and 'reg_' + p in m))
    print(f"\n{'':2}{'metric':<64}{'this':>6}{'records':>9}{'4★':>6}{'≤2★':>6}{'dealt':>7}")
    for k in NOTE_KEYS:
        R = REFS[k]; v = m.get(k)
        f = lambda x: f"{x:g}" if x is not None else '-'
        print(f"{'!' if flagged(k, v) else ' ':2}{R['label']:<64}{fmt(v):>6}{f(R.get('records')):>9}{f(R.get('stars4')):>6}{f(R.get('stars2')):>6}{f(R.get('dealt')):>7}")
    for name in [x for x in SETS if x != 'notes' and (x in want or (x == 'interplay' and want == ['notes']))]:
        print(f"\n{'':2}{name + ' (no limits: a lead, not a verdict)':<64}{'this':>6}{'records':>9}{'4★':>6}{'3★':>6}{'≤2★':>6}{'dealt':>7}{'ρ★':>7}")
        for k in SETS[name]:
            R = REFS[k]; v = m.get(k)
            f = lambda x: f"{x:g}" if x is not None else '-'
            print(f"{'':2}{R['label'][:64]:<64}{fmt(v):>6}{f(R.get('records')):>9}{f(R.get('stars4')):>6}{f(R.get('stars3')):>6}{f(R.get('stars2')):>6}{f(R.get('dealt')):>7}{R.get('rho', 0):>+7.2f}")
    F = faults(g) + interplay.events(g)
    cnt = collections.Counter(k for _, k, _ in F)
    print('\nfaults: ' + (', '.join(f"{n} {k}" for k, n in cnt.most_common()) or 'none'))
    lim = int(opts.get('--faults') or 30)
    for s, k, t in sorted(F, key=lambda f: (-int(f[2].split(', ')[-1].split(' ')[0]) if f[1] in ('tritone', 'rub', 'min9/maj7') else 0, f[0]))[:lim]:
        print(f"  {pos(s):<8} {k:<10} {t}")
    if len(F) > lim: print(f"  … {len(F) - lim} more (--faults=N)")
    if '--grid' in opts:
        b = (opts.get('--bars') or '1-8').split('-'); b0, b1 = int(b[0]), int(b[-1])
        for x in range(b0, b1 + 1, 4):
            print(); print('\n'.join(interplay.grid(g, x, min(b1, x + 3))))
    if '--roll' in opts:
        b = (opts.get('--bars') or '1-8').split('-'); b0, b1 = int(b[0]), int(b[-1])
        parts = (opts.get('--parts') or ','.join(PITCHED)).split(',')
        for x in range(b0, b1 + 1, 4):
            print(); roll(g, parts, x, min(b1, x + 3))

if __name__ == '__main__':
    main(sys.argv[1:])
