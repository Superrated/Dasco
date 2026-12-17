"""Hook x strings: how often a dealt hook card and a dealt strings card get in each other's way (card upgrade, stage 1).

    python3 tools/lab/hookstr.py deal1.json [deal2.json ...] > report.md

Input: deal.mjs output (one row per note: [part, step, len, midi, vel, ci, chordPcs], plus `titles` per groove).
Per groove, hook = 'lead', strings = 'hstr', over the 8-bar plan:
  shadow   strings onsets on the SAME pitch (same octave) as a hook onset 0.5-3 steps away, not together
           (the #18 fault: the same note twice, just apart in time)
  oshadow  the same, but a pitch class in another octave (less audible, reported apart)
  rub      hook and strings sounding together for >= 1 step a semitone / minor 9th apart (a major 7th is allowed)
  crowd    strings onsets within 2 semitones of a hook note sounding at that moment (same register, close)
  above    strings onsets above the hook's lowest note in the groove (register overlap; NOT a rule, Wim rejected it)
Rates are per strings onset (rub: per strings onset that meets a hook note). A groove is 'bad' when
shadow >= 10% or rub >= 5% or crowd >= 25%.
"""
import json, sys
from collections import defaultdict

def notes(g, part):
    return [n for n in g['notes'] if n[0] == part and 0 <= n[1] < 128]

def measure(g):
    H, S = notes(g, 'lead'), notes(g, 'hstr')
    if not H or not S:
        return None
    hlo = min(n[3] for n in H)
    sh = osh = rub = met = crowd = above = 0
    for s in S:
        st, sl, sm = s[1], max(0.25, s[2]), s[3]
        if sm > hlo: above += 1
        hit = ohit = False
        for h in H:
            d = abs(st - h[1])
            if 0.5 <= d <= 3:
                if h[3] == sm: hit = True
                elif (h[3] - sm) % 12 == 0: ohit = True
        sh += hit
        osh += ohit and not hit
        # hook notes sounding during this strings note
        sounding = [h for h in H if h[1] < st + sl and h[1] + max(0.25, h[2]) > st]
        if sounding: met += 1
        if any(abs(h[3] - sm) <= 2 and h[1] <= st + 0.01 and h[1] + max(0.25, h[2]) > st for h in H): crowd += 1
        for h in sounding:
            ov = min(st + sl, h[1] + max(0.25, h[2])) - max(st, h[1])
            iv = abs(h[3] - sm)
            if ov >= 1 and iv % 12 == 1 and iv <= 25:
                rub += 1
                break
    n = len(S)
    r = dict(n=n, shadow=sh / n, oshadow=osh / n, rub=rub / max(1, met), crowd=crowd / n, above=above / n)
    r['bad'] = r['shadow'] >= 0.10 or r['rub'] >= 0.05 or r['crowd'] >= 0.25
    return r

def main(paths):
    G = []
    for p in paths:
        G += json.load(open(p))
    rows = []
    for g in G:
        if g.get('err'):
            continue
        m = measure(g)
        if m:
            rows.append((g, m))
    keys = ['shadow', 'oshadow', 'rub', 'crowd', 'above']
    avg = lambda L, k: sum(x[k] for x in L) / len(L) if L else 0
    ms = [m for _, m in rows]
    print(f"# Hook x strings — {len(rows)} grooves with both parts (of {len(G)} dealt)\n")
    print('| | ' + ' | '.join(keys) + ' | bad grooves |')
    print('|---|' + '---|' * (len(keys) + 1))
    print('| all | ' + ' | '.join(f"{avg(ms, k):.1%}" for k in keys) + f" | {sum(m['bad'] for m in ms) / len(ms):.0%} |")
    byw = defaultdict(list)
    for g, m in rows:
        byw[g.get('world')].append(m)
    for w, L in sorted(byw.items(), key=lambda x: str(x[0])):
        print(f"| {w} ({len(L)}) | " + ' | '.join(f"{avg(L, k):.1%}" for k in keys) + f" | {sum(m['bad'] for m in L) / len(L):.0%} |")
    for part, label in (('lead', 'hook card'), ('hstr', 'strings card')):
        by = defaultdict(list)
        for g, m in rows:
            by[(g['titles'] or {}).get(part)].append(m)
        print(f"\n## Per {label} (dealt >= 8 times), worst first by bad grooves\n")
        print(f'| {label} | dealt | ' + ' | '.join(keys) + ' | bad |')
        print('|---|---|' + '---|' * (len(keys) + 1))
        L = [(t, v) for t, v in by.items() if len(v) >= 8]
        L.sort(key=lambda x: -(sum(m['bad'] for m in x[1]) / len(x[1])))
        for t, v in L:
            print(f"| {t} | {len(v)} | " + ' | '.join(f"{avg(v, k):.0%}" for k in keys) + f" | {sum(m['bad'] for m in v) / len(v):.0%} |")
    pair = defaultdict(list)
    for g, m in rows:
        T = g['titles'] or {}
        pair[(T.get('lead'), T.get('hstr'))].append(m)
    print('\n## Worst pairs (dealt >= 3 times)\n')
    print('| hook card | strings card | dealt | shadow | rub | crowd | bad |')
    print('|---|---|---|---|---|---|---|')
    P = [(k, v) for k, v in pair.items() if len(v) >= 3]
    P.sort(key=lambda x: -(sum(m['bad'] for m in x[1]) / len(x[1]) + avg(x[1], 'shadow')))
    for (h, s), v in P[:25]:
        print(f"| {h} | {s} | {len(v)} | {avg(v, 'shadow'):.0%} | {avg(v, 'rub'):.0%} | {avg(v, 'crowd'):.0%} | {sum(m['bad'] for m in v) / len(v):.0%} |")

if __name__ == '__main__':
    main(sys.argv[1:])
