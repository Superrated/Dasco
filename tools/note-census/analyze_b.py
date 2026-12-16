#!/usr/bin/env python3
"""CHECK B detailed, offline part: per-card played register from the
MIDI harvest + the absolute yardstick (reference corpus anchors)."""
import argparse, json, os, statistics, sys
from collections import defaultdict
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_a import load_grooves
from rig_paths import DEFAULT_RUN_DIR

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']

def dur_pitches(notes):
    return [p for st, p, ln in notes for _ in range(ln)]

def pct(ps, q):
    ps = sorted(ps)
    return ps[min(len(ps) - 1, int(q * len(ps)))] if ps else None

def main(run_dir=DEFAULT_RUN_DIR, reference_metrics=None):
    run_dir = Path(run_dir)
    G = load_grooves(run_dir)
    if reference_metrics:
        ref = json.load(open(reference_metrics))
        ref_med = sorted(r['hook_register_median'] for r in ref if r.get('hook_register_median'))
        print(f'reference hook medians: n={len(ref_med)} median={statistics.median(ref_med)} '
              f'p25={ref_med[len(ref_med)//4]} p75={ref_med[3*len(ref_med)//4]} '
              f'range={ref_med[0]}..{ref_med[-1]}')
    else:
        print('reference hook medians: skipped (no --reference-metrics supplied; '
              'the reference corpus is not part of this repository)')
    by_card = defaultdict(list)
    lane = {'lead-hstr': [], 'lead-keys': [], 'lead-bass': []}
    collide_bars = 0
    total_bars = 0
    for g in G:
        card = g['meta']['cards'].get('lead')
        ps = dur_pitches(g['notes']['lead'])
        if card and len(ps) >= 4:
            by_card[card].append(statistics.median(ps))
        med = {p: (statistics.median(dur_pitches(g['notes'][p])) if g['notes'][p] else None)
               for p in PARTS}
        if med['lead'] is not None:
            if med['hstr'] is not None:
                lane['lead-hstr'].append(med['lead'] - med['hstr'])
            if med['keys'] is not None:
                lane['lead-keys'].append(med['lead'] - med['keys'])
            if med['bass'] is not None:
                lane['lead-bass'].append(med['lead'] - med['bass'])
        # collision: whole bar of lead inside the keys+hstr band
        for b in range(8):
            lp = [pt for st, pt, ln in g['notes']['lead'] if st // 16 == b]
            band = [pt for p in ('keys', 'hstr') for st, pt, ln in g['notes'][p] if st // 16 == b]
            if len(lp) >= 3 and band:
                total_bars += 1
                if min(band) <= min(lp) and max(lp) <= max(band):
                    collide_bars += 1
    print(f'\nlane distances (Dasco deals): ' +
          '; '.join(f'{k} median {statistics.median(v):.0f} [{sorted(v)[len(v)//10]}..{sorted(v)[9*len(v)//10]}]'
                    for k, v in lane.items()))
    print(f'collision bars (whole lead bar inside keys/strings band): '
          f'{collide_bars}/{total_bars} = {collide_bars/max(1,total_bars):.1%}')
    rows = []
    for card, meds in by_card.items():
        allps = []
        rows.append((card, len(meds), statistics.median(meds)))
    rows.sort(key=lambda r: -r[2])
    print(f'\nper-card played median (harvest deals, cards with >=3 deals):')
    for card, n, med in rows:
        if n >= 3:
            print(f'  {card:26s} deals={n:2d} playedMedian={med:.0f}')
    json.dump({'rows': [(c, n, m) for c, n, m in rows],
               'lane': {k: [statistics.median(v), len(v)] for k, v in lane.items()},
               'collide': [collide_bars, total_bars]},
              open(run_dir / 'b_stats.json', 'w'), indent=1)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--run-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--reference-metrics',
                    help='optional metrics.json from the external reference corpus')
    a = ap.parse_args()
    main(a.run_dir, a.reference_metrics)
