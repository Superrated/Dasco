#!/usr/bin/env python3
"""CHECK C — strings sustain pairings on the play-path census.

This is the detailed-pass counterpart to sustain_deals.py.  It classifies
each dealt strings pattern with that module's pattern profile and patch
table, then cross-tabulates card class against patch sustain class on
capture_census.py output.  On the v1.885 audit census it reproduces the
published baseline exactly: 50 sustained-card x decaying-patch pairings
out of 152 sustained-card deals (330 grooves).

Classification note: pat_profile counts line, swell and ost pattern
events, as in the audit's classifier.  That is a written-pattern
classification, not proof that a swell figure sounds sustained; see the
rig README's caveats before treating any one pairing as an ear verdict.
"""
import argparse, json, os, sys
from collections import Counter, defaultdict
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig_paths import DEFAULT_RUN_DIR
from sustain_deals import PATCH, card_class, pat_profile


def analyse(rows):
    pairings = Counter()
    by_world = defaultdict(Counter)
    worst = Counter()
    sounds = Counter()
    for row in rows:
        meta = row['meta']
        cls = card_class(pat_profile(meta.get('hstrPat')))
        snd = meta['snd']['hstr']
        patch_cls, _ring = PATCH[snd]
        sounds[snd] += 1
        pairings[(cls, patch_cls)] += 1
        world = by_world[meta['pack']]
        for key in ('deals', 'sustained', 'mismatched'):
            world.setdefault(key, 0)
        world['deals'] += 1
        if cls == 'sustained':
            world['sustained'] += 1
            if patch_cls == 'DEC':
                world['mismatched'] += 1
                worst[(meta['cards']['hstr'], snd)] += 1
    sustained = sum(v for (cls, _), v in pairings.items() if cls == 'sustained')
    mismatched = pairings[('sustained', 'DEC')]
    return {
        'grooves': len(rows),
        'pairings': {f'{cls} x {patch}': n for (cls, patch), n in sorted(pairings.items())},
        'sustained_card_deals': sustained,
        'sustained_x_decaying': mismatched,
        'sustained_x_decaying_share_of_sustained': (mismatched / sustained) if sustained else 0,
        'sustained_x_decaying_share_of_all': (mismatched / len(rows)) if rows else 0,
        'by_world': {k: dict(v) for k, v in sorted(by_world.items())},
        'worst_pairings': [{'card': card, 'sound': snd, 'deals': n}
                           for (card, snd), n in worst.most_common()],
        'sound_distribution': dict(sounds.most_common()),
    }


def main(census_path=None, out_path=None):
    census_path = Path(census_path) if census_path else Path(DEFAULT_RUN_DIR) / 'census.jsonl'
    rows = [json.loads(line) for line in open(census_path)]
    result = analyse(rows)
    print(f"{result['grooves']} grooves")
    for name, n in result['pairings'].items():
        print(f'  {name:28s} {n}')
    print(f"\nMISMATCH sustained-card x decaying-patch: "
          f"{result['sustained_x_decaying']} / {result['sustained_card_deals']} "
          f"sustained-card deals ({result['sustained_x_decaying_share_of_sustained']:.1%}); "
          f"{result['sustained_x_decaying_share_of_all']:.1%} of all deals")
    print('\nby world (mismatched / sustained):')
    for world, v in result['by_world'].items():
        if v['sustained']:
            print(f"  {world:8s} {v['mismatched']:2d} / {v['sustained']:2d} "
                  f"({v['mismatched'] / v['sustained']:.0%})")
    print('\nworst pairings:', [(w['card'], w['sound'], w['deals'])
                                for w in result['worst_pairings'][:12]])
    out_path = Path(out_path) if out_path else census_path.parent / 'c_stats.json'
    json.dump(result, open(out_path, 'w'), indent=1)
    print(f'\nwrote {out_path}')
    return result


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--census', help='census JSONL (default: <rig>/runs/latest/census.jsonl)')
    ap.add_argument('--out', help='output JSON (default: beside the census file)')
    a = ap.parse_args()
    main(a.census, a.out)
