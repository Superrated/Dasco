#!/usr/bin/env python3
"""EVERY BASS CARD AGAINST THE RECORDS (2026-12-18). Reads bass_cards.mjs's output (each BASS_LIB line planned in the same
dealt grooves per world) and the corpus sections, and measures the bass with look.metrics (detail.py + interplay.py, the
scoreboard's ruler).

    python3 tools/lab/bass_cards.py /tmp/bass_cards.json PATH/sections/sections8.json [--md=out.md]

Per world: the records' band (p10 / p50 / p90) for every bass measure; the library (dealable lines, each line weighed once)
and the dealt deck against it; then every line with its distance (z = (line - records median) / records spread) on the
measures that are furthest out. Numbers only: no notes from the records leave the private repo."""
import sys, os, json, statistics as st, collections
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import look, scoreboard

KEYS = ['bs_notes_bar', 'bs_len', 'bs_rest', 'bs_on_one', 'bass_on_kick', 'bs_offbeat', 'bs_8th_off', 'bs_root', 'bs_fifth',
        'bs_other', 'bs_octave', 'bs_step', 'bs_same', 'bs_range', 'rng_bass', 'med_bass', 'bs_approach', 'loop_bass', 'tone_bass']
WORLDS = scoreboard.WORLDS
WNAME = {'live': 'LIVE', 'boogie': 'BOOGIE (parked)', 'italo': 'ITALO', 'french': 'HOUSE (not a corpus target)'}


def pct(v, f): return scoreboard.pct(v, f)


def main(a):
    D = json.load(open(a[0])); R = json.load(open(a[1]))
    md = next((x[5:] for x in a if x.startswith('--md=')), None)
    rec = collections.defaultdict(list)
    for g in R:
        w = scoreboard.WMAP.get(g.get('world'))
        if w and any(n[0] == 'bass' for n in g['notes']): rec[w].append(look.metrics(g))
    lines = collections.defaultdict(lambda: collections.defaultdict(list))  # (world) -> (style,line) -> [metrics]
    meta = {}
    for g in D:
        if g.get('err') or not any(n[0] == 'bass' for n in g['notes']): continue
        k = (g['style'], g['line']); meta[k] = (g['title'], g['deck'])
        lines[g['world']][k].append(look.metrics(g))
    out = []
    P = out.append
    P('# Every bass card against the records (2026-12-18)\n')
    P('Each BASS_LIB line was put into the same dealt grooves (5 per world, all other parts unchanged) and planned for 8 bars; '
      'the records are the 8-bar full-action sections of the private corpus (live = philly+sunset+classic, boogie = rink+garage, '
      'italo = italo+cosmic+munich). z = (line - records median) / (records p90 - p10), so |z| over 0.5 sits outside the '
      "records' middle 80%. Library = every dealable line weighed once (skipped lines left out).\n")
    for w in WORLDS:
        Rm = rec.get(w, []); L = lines.get(w, {})
        if not Rm or not L: continue
        band = {}
        for k in KEYS:
            v = [m[k] for m in Rm if m.get(k) is not None]
            if len(v) >= 8: band[k] = (pct(v, .1), pct(v, .5), pct(v, .9), len(v))
        lm = {s: {k: st.mean([m[k] for m in M if m.get(k) is not None]) if any(m.get(k) is not None for m in M) else None for k in KEYS}
              for s, M in L.items()}
        deal = [s for s in lm if meta[s][1] != 'skip']
        P(f'\n## {WNAME[w]}: {len(Rm)} record sections, {len(deal)} dealable lines ({len(lm) - len(deal)} skipped)\n')
        P('| measure | records p10 | p50 | p90 | library mean | library p10-p90 | lines inside the records\' middle 80% |')
        P('|---|---|---|---|---|---|---|')
        far = []
        for k, (lo, mid, hi, n) in band.items():
            v = [lm[s][k] for s in deal if lm[s][k] is not None]
            if not v: continue
            ins = 100 * sum(lo <= x <= hi for x in v) / len(v)
            mean = st.mean(v); sp = (hi - lo) or 1
            far.append((abs(mean - mid) / sp, k))
            P(f'| {k} | {lo:.1f} | {mid:.1f} | {hi:.1f} | **{mean:.1f}** | {pct(v, .1):.1f}-{pct(v, .9):.1f} | {ins:.0f}% |')
        far.sort(reverse=True)
        P('\nFurthest from the records (library mean, in records spreads): ' +
          ', '.join(f'{k} {d:.2f}' for d, k in far[:6]) + '\n')
        # per line: mean |z| over the measures, and its worst three
        rows = []
        for s in deal:
            zs = []
            for k, (lo, mid, hi, n) in band.items():
                x = lm[s][k]
                if x is None: continue
                zs.append(((x - mid) / ((hi - lo) or 1), k))
            if not zs: continue
            mz = st.mean(abs(z) for z, _ in zs)
            worst = sorted(zs, key=lambda t: -abs(t[0]))[:3]
            rows.append((mz, s, worst))
        rows.sort()
        P('| line | deck | mean abs z | furthest out (z) |')
        P('|---|---|---|---|')
        for mz, s, worst in rows:
            P(f'| {meta[s][0]} | {meta[s][1]} | {mz:.2f} | ' + ', '.join(f'{k} {z:+.2f}' for z, k in worst) + ' |')
    txt = '\n'.join(out)
    if md: open(md, 'w').write(txt + '\n')
    print(txt)


if __name__ == '__main__': main(sys.argv[1:])
