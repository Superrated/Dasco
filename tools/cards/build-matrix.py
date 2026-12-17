#!/usr/bin/env python3
"""Rebuild tools/cards/pair-matrix.json from pairtime.py output, one file per Sound World (tools/cards/README.md).

    python3 tools/cards/build-matrix.py VERSION pair_french.jsonl pair_italo.jsonl pair_live.jsonl

hooks = note trouble (hs_rub + hs_crowd), ontop and busy = the timing measures (tools/lab/pairtime.py), all rounded,
rows = hook card, one row per world, columns = strs. null = the hook played no note in that world's groove (a hook
grown from the bass that found nothing to grow from): convert.mjs leaves that world out of the mean.
"""
import json, sys, os, datetime
ver, paths = sys.argv[1], sys.argv[2:]
D = {}
for p in paths:
    for l in open(p):
        r = json.loads(l); D.setdefault(r['world'], {})[(r['hook'], r['str'])] = r['m']
worlds = sorted(D); hooks = sorted({h for w in D for h, _ in D[w]}); strs = sorted({s for w in D for _, s in D[w]})
def table(f):
    return {h: [[(round(f(D[w][(h, s)])) if (h, s) in D[w] else None) for s in strs] for w in worlds] for h in hooks}
out = {
    'note': f"Hook x strings per Sound World, notes and timing: hooks = pair trouble (hs_rub + hs_crowd, tools/lab/hookstr.py), "
            f"ontop = % of strings onsets that start inside a sounding hook note, busy = % of beats where both parts start two "
            f"notes or more (tools/lab/pairtime.py). tools/lab/matrix.mjs --mode=pair --seeds=1 --world=W, {ver}, "
            f"{datetime.date.today().isoformat()}. One dealt groove per world; rows = hook card, columns = strings (see strs), one row "
            f"per world in the order of worlds; null = the hook played nothing in that groove. Rebuild: tools/cards/README.md.",
    'worlds': worlds, 'strs': strs,
    'hooks': table(lambda m: m.get('hs_rub', 0) + m.get('hs_crowd', 0)),
    'ontop': table(lambda m: m['ontop']),
    'busy': table(lambda m: m['busy']),
}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pair-matrix.json')
json.dump(out, open(path, 'w'), separators=(',', ':')); open(path, 'a').write('\n')
print(f"{len(hooks)} hooks x {len(strs)} strings x {len(worlds)} worlds -> {path}")
