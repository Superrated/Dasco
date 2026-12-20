#!/usr/bin/env python3
"""BATCH COMPARISON on the records' real hooks (2026-12-19). For ranked files (filter.py output): per generator type, how many
survive, and the top cards' played numbers against the records' real hooks / sung melodies (tools/lab/bands_hook_real.json)
and the library in the same grooves.
    python3 tools/hookgen/compare.py WORLD RAW.json RANKED.json [--top=14] [--label=batch3]"""
import sys, os, json, statistics as st, collections
HERE = os.path.dirname(os.path.abspath(__file__))
REAL = json.load(open(os.path.join(HERE, '..', 'lab', 'bands_hook_real.json')))
K = ['hk_phrase_len', 'hk_phrases', 'hk_call', 'hk_motif', 'hk_step', 'hk_leap', 'hk_offbeat', 'hk_on_one', 'sounds', 'on_top']
a = sys.argv[1:]; top = int(next((x[6:] for x in a if x.startswith('--top=')), 14)); lab = next((x[8:] for x in a if x.startswith('--label=')), '')
a = [x for x in a if not x.startswith('--')]
W, raw, rk = a[0], json.load(open(a[1])), json.load(open(a[2]))
typ = lambda c: (c.get('gen') or {}).get('type') or c.get('r')
allc = collections.Counter(typ(c) for c in raw)
kept = collections.Counter(typ(c['card']) for c in rk['ranked'])
fam = lambda t: 'vocal' if t in ('MELODY', 'LINE') else 'hook'
print(f"== {W} {lab}: {len(rk['ranked'])} of {len(raw)} survive  " + '  '.join(f"{t} {kept[t]}/{allc[t]}" for t in sorted(allc)))
T = rk['ranked']   # the top cards of each family (pick.py's role caps take from both)
def med(v):
    v = [x for x in v if x is not None]; return st.median(v) if v else None
f = lambda x: '    -' if x is None else f"{x:5.1f}"
print(f"{'':16}" + ''.join(f"{k[3:] if k.startswith('hk_') else k:>9}" for k in K))
for fm in ('hook', 'vocal'):
    X = [c for c in T if fam(c['card'].get('r')) == fm][:top]
    if X: print(f"{'top ' + fm + ' n=' + str(len(X)):16}" + ''.join(f"{f(med([c['m'].get(k) for c in X])):>9}" for k in K))
    B = REAL[fm].get(W, {}) if REAL[fm].get(W, {}).get('n', 0) >= 5 else REAL[fm]['ALL']
    print(f"{'records ' + fm:16}" + ''.join(f"{f((B.get(k) or {}).get('med')):>9}" for k in K))
L = rk['library']
print(f"{'library mean':16}" + ''.join(f"{f(L.get(k)):>9}" for k in K))
for t in sorted(kept):
    X = [c for c in T if typ(c['card']) == t][:top]
    print(f"{'  ' + t + ' n=' + str(len(X)):16}" + ''.join(f"{f(med([c['m'].get(k) for c in X])):>9}" for k in K))
