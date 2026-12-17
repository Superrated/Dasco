import json, collections, statistics as st, sys
PITCHED = {'bass', 'keys', 'chank', 'lead', 'hstr'}
G = json.load(open(sys.argv[1]))
pair = collections.Counter(); kind = collections.Counter(); tot_pairs = 0
per_card = collections.defaultdict(list)
per_groove = []
for g in G:
    N = [n for n in g['notes'] if n[0] in PITCHED and 0 <= n[1] < 128]
    act = collections.defaultdict(list)
    for n in N:
        a = int(round(n[1])); b = max(a + 1, int(round(n[1] + max(n[2], .5))))
        for s in range(a, min(128, b)): act[s].append(n)
    tt = 0; tp = 0; w9 = 0; lay = collections.Counter()
    for s, L in act.items():
        u = list({(n[0], n[3]): n for n in L}.values())
        for i in range(len(u)):
            for j in range(i + 1, len(u)):
                a, b = u[i], u[j]
                if a[0] == b[0]: continue
                tp += 1
                d = abs(a[3] - b[3]); ic = min(d % 12, 12 - d % 12)
                if ic == 6 or (ic == 1 and d > 13):
                    k = 'tritone' if ic == 6 else 'wide_m2'
                    ct = set(a[6]) | set(b[6])
                    ina = a[3] % 12 in a[6]; inb = b[3] % 12 in b[6]
                    kind[(k, 'both chord tones' if ina and inb else 'one non-chord' if ina or inb else 'both non-chord')] += 1
                    if ic == 6:
                        tt += 1; pair[tuple(sorted((a[0], b[0])))] += 1
                        lay[a[0]] += 1; lay[b[0]] += 1
                        if not ina: lay['nc_' + a[0]] += 1
                        if not inb: lay['nc_' + b[0]] += 1
    tot_pairs += tp
    rate = 100 * tt / tp if tp else 0
    per_groove.append(rate)
    for p, t in (g.get('titles') or {}).items():
        if p in PITCHED: per_card[(p, t)].append(rate)
    g['_tri'] = rate; g['_lay'] = dict(lay)
print('tritone pair-steps by layer pair (%):')
T = sum(pair.values())
for k, v in pair.most_common(10): print('  ', '+'.join(k), round(100 * v / T, 1))
print('chord-tone status:')
for k, v in sorted(kind.items()): print('  ', k, v)
# which layer is the non-chord note in tritones
nc = collections.Counter()
for g in G:
    for k, v in g['_lay'].items():
        if k.startswith('nc_'): nc[k[3:]] += v
print('non-chord note side of tritones by layer:', nc.most_common())
mu = st.mean(per_groove)
print('mean tritone rate', round(mu, 2), 'median', round(st.median(per_groove), 2))
print('\nworst cards (n>=8, mean groove tritone rate vs overall):')
rows = [(p, t, len(v), st.mean(v)) for (p, t), v in per_card.items() if len(v) >= 8]
for p in ['lead', 'hstr', 'keys', 'chank', 'bass']:
    rs = sorted([r for r in rows if r[0] == p], key=lambda r: -r[3])
    print(p, 'worst:', [(t, n, round(m, 2)) for _, t, n, m in rs[:6]])
    print(p, 'best :', [(t, n, round(m, 2)) for _, t, n, m in rs[-4:]])
