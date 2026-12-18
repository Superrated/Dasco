#!/usr/bin/env python3
"""THE FOUR BASS LEANS, deal-weighted (bass card lane, 2026-12-18). Reads bass_cards.mjs's output (every BASS_LIB line in
the same dealt grooves per world, with each line's deal share in that world) and the corpus sections, and prints what a
player meets: the records' median and middle 80% against the DEALT mean (each line weighed by its deal share), per world,
for the measures the bass card rewrite steers, then the same per style.

    python3 tools/lab/bass_lean.py /tmp/bass_cards.json PATH/sections/sections8.json [--vs=/tmp/before.json] [--md=out.md]

--vs prints the dealt mean of an earlier bass_cards.mjs run beside it (same contexts, before / after).
HOUSE (french) is shown against the records for reference only: its targets come from research (offbeat bass is the
house idiom), not from the corpus. BOOGIE is parked."""
import sys, os, json, collections
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import look, scoreboard

KEYS = ['bs_notes_bar', 'bs_len', 'bs_on_one', 'bass_on_kick', 'bs_root', 'bs_other', 'bs_octave', 'bs_step', 'bs_range',
        'med_bass']
LEAN = {'bs_octave': 1, 'bs_on_one': 2, 'bs_root': 3, 'bs_other': 3, 'bs_step': 3, 'bs_notes_bar': 4, 'bs_len': 4}
WORLDS = ['live', 'italo', 'french', 'boogie']


def dealt(path):
    """world -> style -> [(share, metrics)] ; one metrics per line, averaged over its contexts"""
    D = json.load(open(path))
    acc = collections.defaultdict(list)
    share = {}
    for g in D:
        if g.get('err') or g['deck'] == 'skip' or not any(n[0] == 'bass' for n in g['notes']): continue
        k = (g['world'], g['style'], g['line'])
        acc[k].append(look.metrics(g)); share[k] = g.get('share', 0)
    out = collections.defaultdict(lambda: collections.defaultdict(list))
    for (w, s, i), M in acc.items():
        m = {}
        for key in KEYS:
            v = [x[key] for x in M if x.get(key) is not None]
            if v: m[key] = sum(v) / len(v)
        out[w][s].append((share[(w, s, i)], m, i))
    return out


def wmean(rows, key):
    t = sum(sh for sh, m, _ in rows if key in m)
    return sum(sh * m[key] for sh, m, _ in rows if key in m) / t if t else None


def main(a):
    cur = dealt(a[0]); R = json.load(open(a[1]))
    vs = next((dealt(x[5:]) for x in a if x.startswith('--vs=')), None)
    md = next((x[5:] for x in a if x.startswith('--md=')), None)
    rec = collections.defaultdict(list)
    for g in R:
        w = scoreboard.WMAP.get(g.get('world'))
        if w and any(n[0] == 'bass' for n in g['notes']): rec[w].append(look.metrics(g))
    out = []; P = out.append
    for w in WORLDS:
        if w not in cur: continue
        allr = [r for s in cur[w].values() for r in s]
        allv = [r for s in vs[w].values() for r in s] if vs and w in vs else None
        P(f'\n## {w.upper()} ({len(rec[w])} record sections)\n')
        P('| measure | lean | records p10 | p50 | p90 | ' + ('before | ' if allv else '') + 'dealt |')
        P('|---|---|---|---|---|' + ('---|' if allv else '') + '---|')
        for k in KEYS:
            v = [m[k] for m in rec[w] if m.get(k) is not None]
            if not v: continue
            b = f'{wmean(allv, k):.1f} | ' if allv else ''
            P(f'| {k} | {LEAN.get(k, "")} | {scoreboard.pct(v, .1):.1f} | {scoreboard.pct(v, .5):.1f} | {scoreboard.pct(v, .9):.1f} | '
              f'{b}**{wmean(allr, k):.1f}** |')
        tot = sum(sh for sh, _, _ in allr) or 1
        P('\n| style | share % | notes/bar | len | beat one % | on kick % | root % | other % | octave % | step % |')
        P('|---|---|---|---|---|---|---|---|---|---|')
        for s, rows in sorted(cur[w].items(), key=lambda t: -sum(r[0] for r in t[1])):
            sh = 100 * sum(r[0] for r in rows) / tot
            f = lambda k: wmean(rows, k)
            P(f'| {s} | {sh:.0f} | ' + ' | '.join(f'{f(k):.1f}' if f(k) is not None else '-' for k in
                                                  ['bs_notes_bar', 'bs_len', 'bs_on_one', 'bass_on_kick', 'bs_root', 'bs_other',
                                                   'bs_octave', 'bs_step']) + ' |')
    txt = '\n'.join(out)
    if md: open(md, 'w').write(txt + '\n')
    print(txt)


if __name__ == '__main__': main(sys.argv[1:])
