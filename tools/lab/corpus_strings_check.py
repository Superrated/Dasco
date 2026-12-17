import sys, os, glob, collections, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus_analyze as ca
D = sys.argv[1]
files = sorted(os.path.join(r,x) for r,_,fs in os.walk(D) for x in fs if x.endswith('.mid'))
tot = 0; byprog = collections.Counter(); byname = collections.Counter(); files_str = 0; synth = 0; meds = []
ambiguous = 0
for f in files:
    try: N = ca.parse_midi(f)
    except Exception: continue
    tot += 1
    by = collections.defaultdict(list)
    for n in N:
        if n['ch'] != 9: by[n['part']].append(n)
    got = False; gotS = False
    for p, ns in by.items():
        prog, name = ns[0]['prog'], (ns[0]['name'] or '').lower()
        isprog = prog is not None and 40 <= prog <= 47
        isname = 'string' in name or 'violin' in name or 'cello' in name or 'viola' in name
        if isprog or isname:
            got = True; byprog[prog] += 1; byname[('name' if isname else '') + ('prog' if isprog else '')] += 1
            meds.append(statistics.median(n['midi'] for n in ns))
            if isprog and not isname and name and not any(k in name for k in ('str', 'vln', 'orch', 'ens')): ambiguous += 1
        if prog is not None and 48 <= prog <= 51: gotS = True
    files_str += got; synth += gotS
print('files', tot, 'with GM-strings/named-strings part', files_str, 'with GM 48-51 ensemble/synth strings', synth)
print('how identified', dict(byname))
print('GM programs', dict(byprog.most_common(10)))
print('program-only parts whose track name says something else', ambiguous)
q = sorted(meds); print('median register of strings parts: p25 %d p50 %d p75 %d' % (q[len(q)//4], q[len(q)//2], q[3*len(q)//4]))
