#!/usr/bin/env python3
"""CHECK D analysis: pin arms compared per groove and per hook card."""
import argparse, json, os, sys
from collections import Counter, defaultdict
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fitport
from rig_paths import DEFAULT_RUN_DIR, REPO_ROOT

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']

def notes_of(cap):
    out = []
    for p, st, m, ln in cap['ev']:
        if p not in PARTS:
            continue
        s = int(round(st))
        if s >= 128:
            continue
        out.append({'p': p, 'm': m, 's': s, 'e': s + min(max(1, round(ln)), 128 - s)})
    return out

def main(run_dir=DEFAULT_RUN_DIR, source_root=REPO_ROOT):
    run_dir = Path(run_dir)
    fitport._load_ch(str(source_root))
    rows = [json.loads(l) for l in open(run_dir / 'pin_ab.jsonl')]
    print(f'{len(rows)} grooves x 3 arms')
    tot = {a: Counter() for a in ('live', 'old', 'off')}
    per_card = defaultdict(lambda: {a: Counter() for a in ('live', 'old', 'off')})
    ident = []
    for r in rows:
        key = r['meta']['key']
        card = r['meta']['cards'].get('lead')
        fits = {}
        for arm in ('live', 'old', 'off'):
            cap = r['arms'][arm]
            if not cap:
                continue
            f = fitport.fit_pass(notes_of(cap), key, cap['ci'], 'fit')
            fits[arm] = f
            tot[arm]['offender'] += f['offender']
            tot[arm]['hard'] += f['offenderHard']
            tot[arm]['contacts'] += f['contacts']
            chg = sum(1 for o in f['offenders'] if o['change'])
            tot[arm]['change_offenders'] += chg
            pc = per_card[card][arm]
            pc['offender'] += f['offender']
            pc['grooves'] += 1
        if 'live' in fits and 'off' in fits:
            lv = {(n['s'], n['m']) for n in notes_of(r['arms']['live']) if n['p'] == 'lead'}
            of = {(n['s'], n['m']) for n in notes_of(r['arms']['off']) if n['p'] == 'lead'}
            if lv:
                ident.append(len(lv & of) / len(lv))
    for arm in ('live', 'old', 'off'):
        t = tot[arm]
        print(f'{arm:5s} contacts={t["contacts"]} OFFENDER={t["offender"]} '
              f'hard={t["hard"]} change-crossing={t["change_offenders"]}')
    if ident:
        import statistics
        print(f'lead identity live-vs-off: median share of notes unchanged '
              f'{statistics.median(ident):.1%} (n={len(ident)})')
    print('\nper-card (grooves>=2): live vs off offenders')
    helps = hurts = neutral = 0
    for card, arms in sorted(per_card.items()):
        if arms['live']['grooves'] < 2:
            continue
        l, o = arms['live']['offender'], arms['off']['offender']
        d = o - l
        cls = 'HELPS' if d > 0 else ('HURTS' if d < 0 else 'neutral')
        if d > 0:
            helps += 1
        elif d < 0:
            hurts += 1
        else:
            neutral += 1
        print(f'  {str(card):26s} grooves={arms["live"]["grooves"]} live={l} old={arms["old"]["offender"]} off={o} -> {cls}')
    print(f'cards: helps={helps} hurts={hurts} neutral={neutral}')
    json.dump({'tot': {a: dict(tot[a]) for a in tot}},
              open(run_dir / 'd_stats.json', 'w'), indent=1)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--run-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--source-root', default=str(REPO_ROOT),
                    help='repository root containing src/js/00-core.js')
    a = ap.parse_args()
    main(a.run_dir, a.source_root)
