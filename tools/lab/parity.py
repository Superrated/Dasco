#!/usr/bin/env python3
"""Node plan vs Chrome playback, note for note (plan of attack 1.2: "Node plan = Chrome playback").

    python3 build.py
    python3 tools/lab/parity.py [fixtures.json ...] [--out=parity.json]

Default fixtures: the 20 frozen scorecard grooves + the frozen test grooves (fixtures/test-grooves.json).
Per groove, Chrome runs the scorecard's own RUN_JS (voiced LIGHT plan: real voices built, schedStep, MT tapped)
and Node runs tools/fastlane/plan.mjs (PLAN_ONLY). Both emit [part, t0, t1, midi, chordPcs, step]. A note is
keyed (part, step, midi) with its length in ms (equal within TOL_MS); the groove matches when every note pairs up.
Each groove is run twice in Chrome first: a groove whose two Chrome runs differ is page noise, not a planner gap.
"""
import asyncio, json, os, subprocess, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'note-faults'))
import scorecard as sc  # noqa: E402

FIXDIR = os.path.join(ROOT, 'tools', 'note-faults', 'fixtures')


TOL_MS = 3  # lengths equal within float noise (a length that ends on a .5 ms boundary rounds either way)


def keyed(r):
    """(part, step, midi) -> sorted lengths in ms"""
    k = {}
    for n in r['notes']: k.setdefault((n[0], n[5], n[3]), []).append((n[2] - n[1]) * 1000)
    return {a: sorted(b) for a, b in k.items()}


def unmatched(a, b):
    """notes of a with no partner in b (same part, step, pitch; length within TOL_MS)"""
    out = []
    for key, la in a.items():
        lb = list(b.get(key, []))
        for x in la:
            j = next((i for i, y in enumerate(lb) if abs(x - y) <= TOL_MS), None)
            if j is None: out.append(key + (round(x),))
            else: lb.pop(j)
    return out


async def chrome(fx):
    from playwright.async_api import async_playwright
    url = sc.serve(); out = []
    async with async_playwright() as pw:
        b = await sc.browser(pw)
        for g in fx:
            runs = []
            for _ in range(2):
                c, pg = await sc.fresh(b, url)
                runs.append(await pg.evaluate(sc.RUN_JS, {'snap': g['snap'], 'song': False})); await c.close()
            out.append(runs)
            print('chrome', g['seed'], len(runs[0]['notes']), len(runs[1]['notes']), flush=True)
        await b.close()
    return out


def node(path, n):
    return json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools/fastlane/plan.mjs'), path, '--n=%d' % n],
                                     check=True, capture_output=True, text=True).stdout)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    outp = next((a[6:] for a in sys.argv[1:] if a.startswith('--out=')), None)
    paths = args or [os.path.join(FIXDIR, 'grooves.json'), os.path.join(FIXDIR, 'test-grooves.json')]
    rows = []
    for p in paths:
        fx = json.load(open(p))
        ch = asyncio.run(chrome(fx)); nd = node(p, len(fx))
        for g, (c1, c2), n in zip(fx, ch, nd):
            a, a2, b = keyed(c1), keyed(c2), keyed(n)
            diff = unmatched(a, b) + unmatched(b, a)
            per = Counter(k[0] for k in diff)
            rep = not unmatched(a, a2) and not unmatched(a2, a)
            rows.append({'fixture': os.path.basename(p), 'seed': g['seed'], 'label': g.get('label', ''),
                         'chrome_notes': len(c1['notes']), 'node_notes': len(n['notes']),
                         'chrome_repeatable': rep, 'match': not diff, 'diff_notes': len(diff), 'diff': diff[:40],
                         'diff_by_part': dict(per), 'err': [c1['err'], n['err']]})
    print('\n%-18s %8s %-13s %6s %6s %5s %4s  %s' % ('fixture', 'seed', 'label', 'chrome', 'node', 'rep', 'eq', 'differing notes'))
    for r in rows:
        print('%-18s %8s %-13s %6d %6d %5s %4s  %s' % (r['fixture'][:18], r['seed'], r['label'], r['chrome_notes'], r['node_notes'],
              'yes' if r['chrome_repeatable'] else 'NO', 'yes' if r['match'] else 'NO',
              r['diff_notes'] and ('%d %s' % (r['diff_notes'], r['diff_by_part'])) or ''))
    rep = [r for r in rows if r['chrome_repeatable']]
    print('\nmatch: %d/%d grooves; among Chrome-repeatable grooves %d/%d' %
          (sum(r['match'] for r in rows), len(rows), sum(r['match'] for r in rep), len(rep)))
    if outp: json.dump(rows, open(outp, 'w'), indent=1)


if __name__ == '__main__':
    main()
