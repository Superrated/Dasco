#!/usr/bin/env python3
"""THE LOCK PASS, lab prototype (2026-12-19, Wim: "not changing cards but adapting cards"; docs/archive/lanes/glue.md).

Each new layer adapts the layers dealt before it (WALK order: bass, keys, guitar, hook, strings): timing and lengths
only, never a pitch, never which card. Applied to captured notes (deal.mjs rows), so it shows whether the numbers move
before anything is built in the app.

    python3 tools/lab/lock.py IN.json OUT.json [--rules=snap,hold,clear]

  snap   SHARED STARTS: an earlier part's note (a chord = one group) starting one 16th from a later part's start, where
         the later part does not start on the earlier note's own 16th, moves onto the later part's start. Never off a
         beat (a note on a quarter stays), never across a bar line or a chord change, never a bass note on a kick;
         its end stays where it was (the length takes up the move). One move per note.
  hold   ENDS LOCK: an earlier part's note that stops one or two 16ths before a later part's start, with nothing of
         its own starting in between, holds to that start (the band cuts off and comes in together).
  clear  OUT OF THE WAY: an earlier part's held note (an 8th or longer) that a later part starts inside, within a
         fifth in pitch of it, ends at that start.
Notes only, diagnostic. A rule earns its place in the app only if glue.py moves toward the records.
"""
import sys, json
ORDER = ['bass', 'keys', 'chank', 'lead', 'hstr']
import os
SKIPNEW = set(filter(None, os.environ.get('SKIPNEW', '').split(',')))
SKIPOLD = set(filter(None, os.environ.get('SKIPOLD', '').split(',')))
HOLDSKIP = set(filter(None, os.environ.get('HOLDSKIP', '').split(',')))
SKIPPAIR = set(filter(None, os.environ.get('SKIPPAIR', '').split(',')))
HOLDGAP = float(os.environ.get('HOLDGAP', '2'))


def q(s): return int(round(s))


def lock(g, rules):
    N = g['notes']
    kick = {q(n[1]) for n in N if n[0] == 'kick'}
    chord_at = {}
    for n in N:
        if n[0] in ORDER: chord_at.setdefault(q(n[1]), n[5])
    def chord(s):
        best = None
        for t in sorted(chord_at):
            if t <= s: best = chord_at[t]
        return best
    groups = {p: {} for p in ORDER}
    for i, n in enumerate(N):
        if n[0] in ORDER and 0 <= n[1] < 128: groups[n[0]].setdefault(q(n[1]), []).append(i)
    moved = set()
    starts = lambda p: set(groups[p])
    for j, new in enumerate(ORDER):
        if not groups[new]: continue
        snap_ok = new not in SKIPNEW
        for old in ORDER[:j]:
            G = groups[old]
            if not G: continue
            S_new = starts(new)
            if 'snap' in rules and snap_ok and old not in SKIPOLD and (old + '>' + new) not in SKIPPAIR:
                for s in sorted(list(G)):
                    if s in S_new or s % 4 == 0 or (old, s) in moved: continue
                    if old == 'bass' and s in kick: continue
                    for t in (s - 1, s + 1):
                        if t not in S_new or t in G or t // 16 != s // 16 or t < 0 or t > 127: continue
                        if chord(t) != chord(s): continue
                        idx = G.pop(s)
                        for i in idx:
                            n = N[i]; end = n[1] + n[2]; n[1] = float(t); n[2] = max(0.5, end - t)
                        # the note before ends where this one now begins
                        prev = [u for u in G if u < t]
                        if prev:
                            u = max(prev)
                            for i in G[u]:
                                if N[i][1] + N[i][2] > t: N[i][2] = max(0.5, t - N[i][1])
                        G[t] = idx; moved.add((old, t))
                        break
            if 'hold' in rules:
                S = sorted(G)
                for k, s in enumerate(S):
                    nxt = S[k + 1] if k + 1 < len(S) else 128
                    for i in G[s]:
                        n = N[i]; end = n[1] + n[2]
                        for t in sorted(S_new):
                            if end + 0.25 < t <= end + HOLDGAP + 0.25 and old not in HOLDSKIP and t <= nxt and t // 16 == q(end - 0.01) // 16:
                                n[2] = t - n[1]; break
            if 'clear' in rules:
                newp = [n for n in N if n[0] == new]
                for s, idx in G.items():
                    for i in idx:
                        n = N[i]
                        if n[2] < 1.75: continue
                        for m in newp:
                            if n[1] + 0.75 < m[1] < n[1] + n[2] - 0.25 and abs(m[3] - n[3]) <= 7:
                                n[2] = m[1] - n[1]
                                break
    return g


def main():
    a = sys.argv[1:]
    rules = {'snap', 'hold', 'clear'}
    for x in list(a):
        if x.startswith('--rules='): rules = set(x[8:].split(',')); a.remove(x)
    G = json.load(open(a[0]))
    for g in G:
        if not g.get('err'): lock(g, rules)
    json.dump(G, open(a[1], 'w'))


if __name__ == '__main__':
    main()
