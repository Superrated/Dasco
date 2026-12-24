"""reads session.mjs: how often a pick was already picked in the last 4 grooves of the session (title / sound), how much the five commonest carry, how many are ever seen"""
import json, sys, collections
def an(f):
    R = json.load(open(f)); o = {}
    for p in dict.fromkeys(r[2] for r in R):
        P = [r for r in R if r[2] == p]; by = collections.defaultdict(list)
        for r in P: by[r[0]].append(r)
        rep = lambda k: 100 * sum(any(q[k] == s[i][k] for q in s[max(0, i - 4):i]) for s in by.values() for i in range(4, len(s))) / max(1, sum(max(0, len(s) - 4) for s in by.values()))
        off = 100 * sum(len(set(s[i][6]) & set(t for q in s[max(0, i - 3):i] for t in q[6])) / 4 for s in by.values() for i in range(3, len(s))) / max(1, sum(max(0, len(s) - 3) for s in by.values()))
        T, S = collections.Counter(r[3] for r in P), collections.Counter(r[5] for r in P); n = len(P)
        top = lambda C: 100 * sum(v for _, v in C.most_common(5)) / n
        o[p] = (rep(3), rep(5), off, top(T), top(S), len(T), len(S), T.most_common(4), S.most_common(4))
    return o
A = [an(f) for f in sys.argv[1:]]
print('part    same card in last 4 | same sound | offered again (3) | top-5 cards % | top-5 sounds % | cards seen | sounds seen')
for p in A[0]:
    print(f'{p:6s}', ' | '.join(' -> '.join(f'{a[p][k]:5.0f}' for a in A) for k in range(7)))
for a in A[-1:]:
    for p in a: print(p, a[p][7], a[p][8])
