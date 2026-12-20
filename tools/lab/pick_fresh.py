#!/usr/bin/env python3
"""PICK THE TODAY GROOVES (2026-12-18, Wim: faster testing). For a change behind a flag, plays every fresh groove (f1..fN,
src/js/48e-fresh-grooves.js) with the change off and on and ranks them by how much the judged part(s) change, so a new
TODAY item lands on a groove where the change is clearly audible. Taken grooves (TODAY_FRESH_USED) are marked and listed last.

    python3 tools/lab/pick_fresh.py 'ANSFIT_OFF=true' --part=hstr            # the flag's OLD side, the judged part(s)
    python3 tools/lab/pick_fresh.py 'SHAPEFILL_ON=true' --part=lead --world=italo
    python3 tools/lab/pick_fresh.py 'SPREAD.bass.on=SPREAD.keys.on=false' --part=bass,keys --n=5

Columns: changed = notes of the judged part(s) that differ (pitch, start or length, either side), of = the part's notes on
the new side, other = notes of the OTHER pitched parts that changed: a knock-on (parts that step around the judged one, or
the dice drawn in another order); prefer a groove where it is small, so the A/B judges one change.
Pick from the top of the free list, one world per item, and list the picks in TODAY_FRESH_USED in the same commit.
About 15 s (two Node plans of every saved groove).
"""
import json, os, re, subprocess, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']


def plan(pre):
    cmd = ['node', os.path.join(ROOT, 'tools/lab/notes.mjs'), 'saved'] + ([f'--pre={pre}'] if pre else [])
    out = subprocess.run(cmd, cwd=ROOT, check=True, capture_output=True, text=True).stdout
    return {g['id']: g for g in json.loads(out) if re.fullmatch(r'f\d+', g['id'])}


def notes(g, parts):
    return Counter(tuple(n[:4]) for n in g['notes'] if n[0] in parts)


def used():
    src = open(os.path.join(ROOT, 'src/js/48e-fresh-grooves.js')).read()
    m = re.search(r'TODAY_FRESH_USED\s*=\s*\[(.*?)\];', src, re.S)
    return set(re.findall(r"'(f\d+)'", re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S))) if m else set()


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    opt = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
    if not a:
        print(__doc__)
        return
    pre, parts = a[0], set((opt.get('part') or 'hstr').split(','))
    others = set(PITCHED) - parts
    old, new = plan(pre), plan('')
    taken = used()
    rows = []
    for k in sorted(new, key=lambda x: int(x[1:])):
        if k not in old:
            continue
        g = new[k]
        if opt.get('world') and g.get('world') != opt['world']:
            continue
        A, B = notes(old[k], parts), notes(g, parts)
        ch = sum(((A - B) + (B - A)).values())
        oth = sum(((notes(old[k], others) - notes(g, others)) + (notes(g, others) - notes(old[k], others))).values())
        rows.append((k in taken, -ch, k, g.get('world'), ch, sum(B.values()), oth,
                     ' / '.join(f'{p} {(g.get("titles") or {}).get(p, "")}'.strip() for p in ('lead', 'hstr'))))
    rows.sort()
    n = int(opt.get('n') or 99)
    print(f'flag side A (old): {pre}   judged: {",".join(sorted(parts))}\n')
    print('| groove | world | changed | of | other | cards | taken |\n|---|---|---|---|---|---|---|')
    free = [r for r in rows if not r[0]][:n] + [r for r in rows if r[0]][:n]
    for t, _, k, w, ch, of, oth, cards in free:
        print(f'| {k} | {w} | {ch} | {of} | {oth} | {cards} | {"taken" if t else ""} |')
    best = {}
    for t, _, k, w, ch, *_ in rows:
        if not t and ch and w not in best:
            best[w] = k
    print('\nbest free groove per world: ' + (', '.join(f'{w} {k}' for w, k in sorted(best.items())) or 'none changes'))


if __name__ == '__main__':
    main()
