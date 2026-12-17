"""Corpus leads, split: clearly named INSTRUMENT leads vs clearly SUNG leads (track name / voice program).
Same measures as hookstay.py. Run: python3 -I tools/lab/sidequest/<this>.py CORPUS_MIDI_DIR (the corpus is not in the repo).
usage: python3 -I corpus_leads.py MIDI_DIR EXCLUDED_JSON"""
import sys, os, re, glob, json, collections as C, statistics
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from corpus_analyze import parse_midi

ROOT, EXCL = sys.argv[1], sys.argv[2]
excl = {x['file'] for x in json.load(open(EXCL))['excluded']}
files = sorted(f for f in glob.glob(ROOT + '/**/*.mid', recursive=True) if os.path.relpath(f, ROOT) not in excl)
SUNG = re.compile(r'vocal|voice|vox|sing|lyric|choir|chorus|backing v|bv\b', re.I)
INST = re.compile(r'sax|trumpet|trombone|horn|brass|flute|piccolo|clarinet|oboe|violin solo|synth ?lead|lead ?synth|'
                  r'\blead\b|solo|melody|riff|hook|whistle|harmonica|organ lead|guitar lead|lead guitar', re.I)
TPL = {}
for r in range(12):
    TPL[(r, 'maj')] = {r, (r + 4) % 12, (r + 7) % 12}; TPL[(r, 'min')] = {r, (r + 3) % 12, (r + 7) % 12}

def chord_of(w):
    if sum(w) < 1e-6: return None
    best, bs = None, -1e9
    for k, t in TPL.items():
        s = sum(w[p] for p in t) - 0.4 * sum(w[p] for p in range(12) if p not in t) + 0.15 * w[k[0]]
        if s > bs: bs, best = s, k
    return best

def poly(ns):
    ns = sorted(ns, key=lambda n: n['start'])
    return sum(1 for i in range(1, len(ns)) if ns[i]['start'] < ns[i - 1]['start'] + .05) / max(1, len(ns))

R = {k: dict(sf=C.Counter(), ct=C.Counter(), mo=C.Counter(), nct=C.Counter(), cl=C.Counter(), dist=[], files=0)
     for k in ('inst', 'sung')}
for f in files:
    try: N = parse_midi(f)
    except Exception: continue
    by = C.defaultdict(list)
    for n in N:
        if n['ch'] != 9: by[n['part']].append(n)
    by = {p: v for p, v in by.items() if len(v) >= 24}
    if len(by) < 3: continue
    info = {}
    for p, v in by.items():
        prog, name = v[0]['prog'], v[0]['name'] or ''
        med = statistics.median(n['midi'] for n in v)
        bassy = (prog is not None and 32 <= prog <= 39) or 'bass' in name.lower() or med < 48
        info[p] = (prog, name, med, poly(v), bassy)
    bassk = [p for p, i in info.items() if i[4]]
    if not bassk: continue
    bk = max(bassk, key=lambda p: len(by[p]))
    cand = {}
    for p, (prog, name, med, pl, bassy) in info.items():
        if bassy or pl > 0.25 or med < 55: continue
        if SUNG.search(name) or (prog in (52, 53, 54, 85) and not INST.search(name)): cand.setdefault('sung', []).append(p)
        elif INST.search(name) and not re.search(r'string|pad|chord|piano|keys|rhythm|clav|bass', name, re.I):
            cand.setdefault('inst', []).append(p)
    for kind, ps in cand.items():
        lk = max(ps, key=lambda p: len(by[p]))
        r = R[kind]; r['files'] += 1
        lead = sorted(by[lk], key=lambda n: n['start'])
        harm = [n for p, v in by.items() if p not in (bk, lk) and not (p in ps) for n in v]
        if len(harm) < 40: continue
        end = max(n['start'] for n in N); nb = int(end // 4) + 1
        W = [[0.0] * 12 for _ in range(nb)]
        for n in harm:
            b = int(n['start'] // 4)
            if b < nb: W[b][n['midi'] % 12] += min(n['dur'], 4)
        ch = [chord_of(w) for w in W]
        BB = {}
        for n in by[bk]:
            if round((n['start'] % 4) * 4) == 0 and int(n['start'] // 4) not in BB: BB[int(n['start'] // 4)] = n['midi'] % 12
        bars = C.defaultdict(dict)
        for n in lead:
            st = round((n['start'] % 4) * 4)
            if st < 16: bars[int(n['start'] // 4)][st] = n['midi']
        for b in range(nb - 1):
            ra, rc = BB.get(b), BB.get(b + 1)
            if ra is None or rc is None or ra == rc or not ch[b] or not ch[b + 1]: continue
            D = (rc - ra) % 12
            for st in set(bars[b]) & set(bars[b + 1]):
                pa, pb = bars[b][st] % 12, bars[b + 1][st] % 12
                r['sf']['stay' if pa == pb else 'follow' if pb == (pa + D) % 12 else 'other'] += 1
        for i, n in enumerate(lead):
            b = int(n['start'] // 4)
            if b >= nb or not ch[b]: continue
            cps = TPL[ch[b]]
            q = (n['start'] % 4) * 4; strong = abs(q - round(q)) < .1 and round(q) % 4 == 0
            isct = n['midi'] % 12 in cps
            r['ct'][('strong' if strong else 'weak', isct)] += 1
            if i and n['start'] - lead[i - 1]['start'] <= 2:
                iv = abs(n['midi'] - lead[i - 1]['midi'])
                r['mo']['rep' if iv == 0 else 'step' if iv <= 2 else 'third' if iv <= 4 else 'leap5+'] += 1
            if not strong and not isct:
                prv = lead[i - 1]['midi'] if i else None; nxt = lead[i + 1]['midi'] if i + 1 < len(lead) else None
                by2 = lambda a: a is not None and 0 < abs(a - n['midi']) <= 2
                r['nct']['passing/neighbour' if by2(prv) and by2(nxt) else 'step one side' if by2(prv) or by2(nxt) else 'leapt both'] += 1
        for b in range(nb):
            s = {n['midi'] for n in lead if int(n['start'] // 4) == b}
            if s: r['dist'].append(len(s))
        # clash: lead vs every other pitched non-bass part sounding at once (sampled: <=4000 lead notes per file)
        hs = sorted(harm, key=lambda n: n['start'])
        j0 = 0
        for n in lead[:4000]:
            a0, a1 = n['start'], n['start'] + n['dur']
            while j0 < len(hs) and hs[j0]['start'] + 8 < a0: j0 += 1
            for o in hs[j0:]:
                if o['start'] >= a1: break
                if o['start'] + o['dur'] > a0:
                    ic = abs(n['midi'] - o['midi']) % 12; ic = min(ic, 12 - ic)
                    r['cl']['pairs'] += 1; r['cl']['semitone/m9'] += ic == 1; r['cl']['tritone'] += ic == 6
                    r['cl']['within2st'] += 0 < abs(n['midi'] - o['midi']) <= 2

print('files', len(files))
for k, r in R.items():
    print('==', k, 'files with such a lead', r['files'])
    t = sum(r['sf'].values()); print(f'  stay/follow/other n={t}: ' + ' '.join(f'{x} {r["sf"][x]/t*100:.0f}%' for x in ('stay', 'follow', 'other')))
    for w in ('strong', 'weak'):
        t = r['ct'][(w, True)] + r['ct'][(w, False)]; print(f'  triad tone on {w} beats {r["ct"][(w,True)]/t*100:.0f}% (n={t})')
    t = sum(r['mo'].values()); print(f'  motion n={t} ' + ' '.join(f'{x} {v/t*100:.0f}%' for x, v in sorted(r['mo'].items())))
    t = sum(r['nct'].values()); print(f'  weak non-chord tones n={t} ' + ' '.join(f'{x} {v/t*100:.0f}%' for x, v in r['nct'].items()))
    d = sorted(r['dist']); print('  distinct pitches/active bar median', d[len(d) // 2], 'mean %.1f' % (sum(d) / len(d)))
    p = r['cl']['pairs']; print(f'  lead vs other parts pairs {p} ' + ' '.join(f'{x} {r["cl"][x]/p*100:.1f}%' for x in ('semitone/m9', 'tritone', 'within2st')))
