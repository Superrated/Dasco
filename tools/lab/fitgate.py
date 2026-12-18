#!/usr/bin/env python3
"""THE ANSWER FITTER'S GATE (2026-12-18, the ANSWER step, stage 2; lane file docs/handoffs/answer-step.md).
Reads tools/lab/strdeal.mjs lines on stdin (one line per dealt strings card, planned over its groove) and prints,
per world and over all, the three numbers the fitter answers to:

  inside   % of the answer's onsets that start INSIDE a sounding hook note (not on its onset): pairtime.py's `ontop`,
           the timing number that follows Wim's stars. Goal: 0.
  rub      % of the answer's notes that sound against a hook note of an 8th or longer a semitone, a tone or a minor
           9th away (|d| = 1, 2 or 13 semitones) for a 16th or more while both ring. Goal: 0. (The hook's 16th
           passing notes are left out: a melody passes over a held note, the fitter does not chase it.)
  rub16    the same, counting the hook's 16th notes too (a diagnostic, not the gate)
  turns    hand-overs between the hook alone and the answer alone, per 8 bars (interplay.py's hs_turns). Records
           2.9, Wim's 4-star grooves 2, his low grooves 11: keep it near 2-3, do not let the fitter push it up.
  cards    how many cards were measured, and `hit` = % of cards with any inside start or any rub.

    node tools/lab/strdeal.mjs --n=50 > /tmp/a.jsonl && python3 tools/lab/fitgate.py < /tmp/a.jsonl     (while building, ~15 s)
    node tools/lab/strdeal.mjs --n=200 ...                                                          (the commit's numbers, ~1 min)
    python3 tools/lab/fitgate.py /tmp/a.jsonl /tmp/b.jsonl      before / after, side by side
The band's own strings notes (hits it plays with any strings card) are left out, like pairtime.py does.
"""
import sys, json
from collections import defaultdict


def card(g):
    N = g['notes']
    if g.get('band'):
        B = {(round(a, 2), round(b, 2)) for a, b in g['band']}
        N = [n for n in N if not (n[0] == 'hstr' and (round(n[1], 2), round(n[2], 2)) in B)]
    H = [n for n in N if n[0] == 'lead' and 0 <= n[1] < 128]
    S = [n for n in N if n[0] == 'hstr' and 0 <= n[1] < 128]
    if not S:
        return None
    hl = lambda h: max(0.25, h[2])
    hon = sorted(set(round(h[1], 2) for h in H))
    son = sorted(set(round(s[1], 2) for s in S))
    inside = 0
    for t in son:
        d = min((abs(t - h) for h in hon), default=99)
        if d >= 0.5 and any(h[1] + 0.5 <= t < h[1] + hl(h) - 0.25 for h in H):
            inside += 1
    rub = rub16 = 0
    for s in S:
        a0, a1 = s[1], s[1] + max(0.25, s[2])
        R = [h for h in H if min(a1, h[1] + hl(h)) - max(a0, h[1]) >= 1 and abs(round(h[3]) - round(s[3])) in (1, 2, 13)]
        rub16 += bool(R)
        rub += any(h[2] >= 1.75 for h in R)
    q = lambda x: int(round(x))
    snd = lambda P: {k for n in P for k in range(q(n[1]), max(q(n[1]) + 1, q(n[1] + max(n[2], .5))))}
    Hs, Ss = snd(H), snd(S)
    seq = []
    for k in range(128):
        x = 'h' if k in Hs and k not in Ss else 's' if k in Ss and k not in Hs else None
        if x and (not seq or seq[-1] != x):
            seq.append(x)
    return dict(inside=100 * inside / len(son), rub=100 * rub / len(S), rub16=100 * rub16 / len(S), turns=max(0, len(seq) - 1),
                hit=100.0 if inside or rub else 0.0)


def table(path_or_stdin):
    f = open(path_or_stdin) if path_or_stdin else sys.stdin
    W = defaultdict(list)
    for line in f:
        line = line.strip()
        if not line:
            continue
        g = json.loads(line)
        if g.get('err'):
            continue
        m = card(g)
        if m is None:
            continue
        W[g.get('world') or '-'].append(m)
        W['ALL'].append(m)
    out = {}
    for w, L in W.items():
        out[w] = {k: sum(m[k] for m in L) / len(L) for k in ('inside', 'rub', 'rub16', 'turns', 'hit')}
        out[w]['cards'] = len(L)
    return out


def main():
    a = sys.argv[1:]
    T = [table(p) for p in a] if a else [table(None)]
    worlds = sorted({w for t in T for w in t}, key=lambda w: (w == 'ALL', w))
    keys = ['inside', 'rub', 'rub16', 'turns', 'hit', 'cards']
    head = '| world | ' + ' | '.join(k if len(T) == 1 else f'{k} before -> after' for k in keys) + ' |'
    print(head + '\n|---|' + '---|' * len(keys))
    for w in worlds:
        cells = []
        for k in keys:
            v = [t.get(w, {}).get(k) for t in T]
            fmt = lambda x: '-' if x is None else (f'{x:.0f}' if k == 'cards' else f'{x:.1f}')
            cells.append(' -> '.join(fmt(x) for x in v))
        print(f'| {w} | ' + ' | '.join(cells) + ' |')


if __name__ == '__main__':
    main()
