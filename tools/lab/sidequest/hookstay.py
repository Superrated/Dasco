"""Hook note-system side quest: Dasco dealt hooks measured with the corpus stay/follow method
(tools/stay-follow/notes_stay_or_follow.py, same bar/beat-1-bass logic) plus chord-tone, motion and clash shares.
usage: python3 hookstay.py deal.json [deal2.json ...]"""
import json, sys, collections as C

def pc(x): return x % 12

def groups(g):
    k = (g['card'] or 'GROWN|GROWN').split('|')[-1]
    if g['hk'] == 'arp': k = 'arp-kind'
    return ['ALL', k, 'stayflag' if g['stay'] else 'reshflag' if g['resh'] else 'noflag']

def run(path):
    D = json.load(open(path))
    sf = C.defaultdict(C.Counter); fit = C.Counter()
    ct = C.Counter(); mo = C.Counter(); nct = C.Counter(); clash = C.Counter(); dist = []
    for g in D:
        N = g['notes']; key = set(g['scale'])
        lead = sorted([n for n in N if n[0] == 'lead'], key=lambda n: n[1])
        bass = [n for n in N if n[0] == 'bass']
        # bar -> beat-1 bass pc, lead pos -> pitch (16th grid, first 16 steps), as the corpus tool
        BB = {}
        for n in bass:
            if round(n[1] % 16) == 0 and int(n[1] // 16) not in BB: BB[int(n[1] // 16)] = pc(n[3])
        bars = C.defaultdict(dict)
        for n in lead: bars[int(n[1] // 16)][round(n[1] % 16) % 16] = n[3]
        for b in range(7):
            ra, rc = BB.get(b), BB.get(b + 1)
            if ra is None or rc is None or ra == rc: continue
            Dd = (rc - ra) % 12
            for st in set(bars[b]) & set(bars[b + 1]):
                pa, pb = pc(bars[b][st]), pc(bars[b + 1][st])
                k = 'stay' if pa == pb else 'follow' if pb == (pa + Dd) % 12 else 'other'
                for G in groups(g): sf[G][k] += 1
        # per-note shares
        for i, n in enumerate(lead):
            s, m, cps = n[1], n[3], set(n[6])
            strong = abs(s - round(s)) < .05 and round(s) % 4 == 0
            isct = pc(m) in cps
            ct[('strong' if strong else 'weak', isct)] += 1
            if i:
                iv = abs(m - lead[i - 1][3])
                if lead[i][1] - lead[i - 1][1] <= 8:
                    mo['rep' if iv == 0 else 'step' if iv <= 2 else 'third' if iv <= 4 else 'leap5+'] += 1
            if not strong and not isct:
                prv = lead[i - 1][3] if i else None; nxt = lead[i + 1][3] if i + 1 < len(lead) else None
                by = lambda a: a is not None and 0 < abs(a - m) <= 2
                nct['passing/neighbour' if by(prv) and by(nxt) else 'step one side' if by(prv) or by(nxt) else 'leapt both'] += 1
                nct['inkey' if pc(m) in key else 'outkey'] += 1
        for b in range(8):
            dist.append(len({n[3] for n in lead if int(n[1] // 16) == b}))
        # clashes: hook vs strings / keys sounding at the same time
        for q in ('hstr', 'keys'):
            other = [n for n in N if n[0] == q]
            for n in lead:
                a0, a1 = n[1], n[1] + n[2]
                for o in other:
                    if o[1] < a1 and o[1] + o[2] > a0:
                        ic = abs(n[3] - o[3]) % 12; ic = min(ic, 12 - ic)
                        clash[(q, 'pairs')] += 1
                        if ic == 1: clash[(q, 'semitone/m9')] += 1
                        if ic == 6: clash[(q, 'tritone')] += 1
                        if 0 < abs(n[3] - o[3]) <= 2: clash[(q, 'within2st')] += 1
    print('==', path, 'grooves', len(D))
    for G in sorted(sf, key=lambda k: -sum(sf[k].values())):
        t = sum(sf[G].values())
        print(f'  stay/follow/other  {G:10s} n={t:5d}  ' + ' '.join(f'{k} {sf[G][k]/t*100:4.0f}%' for k in ('stay', 'follow', 'other')))
    for w in ('strong', 'weak'):
        t = ct[(w, True)] + ct[(w, False)]
        print(f'  chord tone on {w} beats: {ct[(w,True)]/t*100:.0f}% (n={t})')
    t = sum(mo.values()); print('  motion n=%d ' % t + ' '.join(f'{k} {v/t*100:.0f}%' for k, v in sorted(mo.items())))
    t = nct['passing/neighbour'] + nct['step one side'] + nct['leapt both']
    print('  weak non-chord tones n=%d: ' % t + ' '.join(f'{k} {nct[k]/t*100:.0f}%' for k in ('passing/neighbour', 'step one side', 'leapt both', 'inkey', 'outkey')))
    dd = sorted(x for x in dist if x); print('  distinct pitches per active bar: median', dd[len(dd) // 2], 'mean %.1f' % (sum(dd) / len(dd)))
    for q in ('hstr', 'keys'):
        p = clash[(q, 'pairs')]
        print(f'  hook vs {q}: pairs {p}  ' + ' '.join(f'{k} {clash[(q,k)]/p*100:.1f}%' for k in ('semitone/m9', 'tritone', 'within2st')))

for f in sys.argv[1:]: run(f)
