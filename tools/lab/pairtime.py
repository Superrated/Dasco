#!/usr/bin/env python3
"""Hook x strings TIMING per plan (2026-12-17). Notes only, no audio. Reads matrix.mjs lines on stdin (or a .gz path).

    node tools/lab/matrix.mjs --mode=pair --seeds=1 --world=italo | python3 tools/lab/pairtime.py > pair_italo.jsonl
    python3 tools/lab/pairtime.py --rated notes.json        the same measures on notes.mjs output, by Wim's stars

Steps are 16ths, 128 = 8 bars. All rates are per strings onset (several notes starting together = one onset).
  flam   strings onsets 0.5-1.5 steps from the nearest hook onset: neither together nor clearly apart
  ontop  strings onsets that start inside a sounding hook note, not on its onset
  same   strings onsets together with a hook onset (closer than half a step)
  gap    strings onsets in the hook's silence, 2 steps or more from any hook onset
  busy   % of the 32 beats where BOTH parts start two notes or more: both busy at once
  hs_rub, hs_crowd, hs_shadow: hookstr.py, the note measures (unchanged ruler)
Not measured here: the strings against the chord changes. A held note that glides to the new chord starts no new
note, so the note roll cannot tell a glide from a note held over (use strings_held.mjs for that).
The band also plays strings notes of its own (hits and answers with the band, whatever the strings card is):
matrix.mjs and strdeal.mjs send them along as `band` and they are left out, so the numbers are the card's own.
On Wim's 23 rated grooves `ontop` follows the stars (card's own notes: 3.7 / 2.7 / 23.0 % at 4 / 3 / 2 stars or
fewer; with the band's hits in: 1.4 / 2.7 / 22.5); flam, same and busy do not. No ear test has been run on it:
it may steer the avoid list, it may not gate a deal on its own (HANDOFF, the metric rule).
"""
import sys, gzip, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hookstr

def measure(N):
    """N: rows [part, step, len, midi, ci, chordPcs]"""
    H = [n for n in N if n[0] == 'lead' and 0 <= n[1] < 128]
    S = [n for n in N if n[0] == 'hstr' and 0 <= n[1] < 128]
    if not H or not S: return None
    hon = sorted(set(round(h[1], 2) for h in H)); son = sorted(set(round(s[1], 2) for s in S))
    flam = ontop = same = gap = 0
    for t in son:
        d = min(abs(t - h) for h in hon)
        if d < 0.5: same += 1
        elif d <= 1.5: flam += 1
        if d >= 0.5 and any(h[1] + 0.5 <= t < h[1] + max(0.25, h[2]) - 0.25 for h in H): ontop += 1
        if d >= 2 and not any(h[1] <= t < h[1] + max(0.25, h[2]) for h in H): gap += 1
    busy = 0
    for b in range(32):
        hn = sum(1 for t in hon if b * 4 <= t < b * 4 + 4); sn = sum(1 for t in son if b * 4 <= t < b * 4 + 4)
        busy += (hn >= 2 and sn >= 2)
    n = len(son)
    r = dict(flam=100 * flam / n, ontop=100 * ontop / n, same=100 * same / n, gap=100 * gap / n, busy=100 * busy / 32,
             s_on=n, h_on=len(hon))
    h = hookstr.measure({'notes': [[p, s, l, m, 1, ci, ct] for p, s, l, m, ci, ct in N]})
    if h: r.update(hs_rub=100 * h['rub'], hs_crowd=100 * h['crowd'], hs_shadow=100 * h['shadow'])
    return r

def rated(path):
    G = [g for g in json.load(open(path)) if g.get('stars') and not g.get('err')]
    rows = []
    for g in G:
        m = measure([[n[0], n[1], n[2], n[3], n[5], n[6]] for n in g['notes']])
        if m: rows.append((g['stars'], m))
    grp = [('4 stars', [m for s, m in rows if s >= 4]), ('3 stars', [m for s, m in rows if s == 3]), ('2 or fewer', [m for s, m in rows if s <= 2])]
    keys = ['flam', 'ontop', 'same', 'gap', 'busy', 'hs_rub', 'hs_crowd']
    print('| | n | ' + ' | '.join(keys) + ' |\n|---|---|' + '---|' * len(keys))
    for name, L in grp:
        print(f'| {name} | {len(L)} | ' + ' | '.join(f"{sum(m.get(k, 0) for m in L) / max(1, len(L)):.1f}" for k in keys) + ' |')

def main():
    a = sys.argv[1:]
    if a and a[0] == '--rated': return rated(a[1])
    f = gzip.open(a[0], 'rt') if a else sys.stdin
    for line in f:
        line = line.strip()
        if not line: continue
        g = json.loads(line)
        if g.get('err'): continue
        N = g['notes']
        if g.get('band'):   # the band's own strings notes are not the card's: left out
            B = {(round(a, 2), round(b, 2)) for a, b in g['band']}   # by step and length: the card voices the band's hit
            N = [n for n in N if not (n[0] == 'hstr' and (round(n[1], 2), round(n[2], 2)) in B)]
        m = measure(N)
        if m is None: continue
        o = {k: g[k] for k in ('seed', 'world', 'hook', 'str', 'slot', 'avoided') if k in g}   # seed / slot / avoided: strdeal.mjs
        o['m'] = {k: round(v, 2) for k, v in m.items()}
        print(json.dumps(o))

if __name__ == '__main__':
    main()
