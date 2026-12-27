#!/usr/bin/env python3
"""Card matrix report (stage 1): ranked hook cards (portability) and hook x strings pairs.

    python3 tools/lab/matrix_report.py port.jsonl [more.jsonl] --pairs pair.jsonl [more.jsonl] [--skip-world=boogie]

Ruler: per plan, the hook's own steps that sound a semitone (within 13) or a tritone against another part
(rub_any, tri_any: % of hook steps, summed over parts), held strings rubs and crowding against the hook (hs_rub,
hs_crowd), the hook doubled (hook_doubled), whole-band close rubs and tritones (m2_close, tritone), out-of-key hook
notes. These are the measures that follow Wim's stars (docs/archive/reports/card-upgrade-stage1.md, "Correction"); the shadow does not.
"""
import json, sys, collections, statistics as st

args = sys.argv[1:]
skip = {a.split('=')[1] for a in args if a.startswith('--skip-world=')}
args = [a for a in args if not a.startswith('--skip-world=')]
if '--pairs' in args:
    i = args.index('--pairs'); PORT, PAIR = args[:i], args[i + 1:]
else:
    PORT, PAIR = args, []

def load(paths):
    R = []
    for p in paths:
        for l in open(p):
            if l.strip():
                r = json.loads(l)
                if r['world'] not in skip and not r.get('err'): R.append(r)
    return R

M = lambda rows, k: st.mean(r['m'].get(k) or 0 for r in rows) if rows else 0
SCORE = lambda m: m.get('rub_any', 0) + 1.5 * m.get('tri_any', 0) + 2 * m.get('hook_ook', 0)

def port(R):
    by = collections.defaultdict(list)
    for r in R: by[r['hook']].append(r)
    ctx = len({(r['seed'], r['scale'], r['world']) for r in R})
    worlds = collections.Counter(r['world'] for r in R if r['hook'] == R[0]['hook'])
    print(f"## Portability: {len(by)} hook cards x {ctx} contexts (seed x scale; worlds {dict(worlds)})\n")
    print("Trouble = hook steps rubbing + 1.5 x tritone + 2 x out-of-key (% of the hook's sounding steps, all parts).")
    print("Worst scale = the scale where the card's trouble is highest, and how much higher than its own best scale.\n")
    rows = []
    for h, L in by.items():
        sc = collections.defaultdict(list)
        for r in L: sc[r['scale']].append(SCORE(r['m']))
        sm = {k: st.mean(v) for k, v in sc.items()}
        ws = max(sm, key=sm.get); bs = min(sm, key=sm.get)
        rows.append(dict(h=h, n=len(L), trouble=st.mean(SCORE(r['m']) for r in L), rub=M(L, 'rub_any'), tri=M(L, 'tri_any'),
                         ook=M(L, 'hook_ook'), dbl=M(L, 'hook_doubled'), hsr=M(L, 'hs_rub'), hsc=M(L, 'hs_crowd'),
                         m2=M(L, 'm2_close'), tt=M(L, 'tritone'), ws=ws, wsv=sm[ws], spread=sm[ws] - sm[bs],
                         notes=M(L, 'hook_n')))
    rows.sort(key=lambda x: -x['trouble'])
    allv = [x['trouble'] for x in rows]
    print(f"Median card trouble {st.median(allv):.1f}; quartiles {st.quantiles(allv, n=4)[0]:.1f} / {st.quantiles(allv, n=4)[2]:.1f}\n")
    print('| hook card | trouble | rub | tritone | out of key | doubled | str rub | str crowd | worst scale (+spread) | notes/8 bars |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for x in rows:
        print(f"| {x['h']} | {x['trouble']:.1f} | {x['rub']:.1f} | {x['tri']:.1f} | {x['ook']:.1f} | {x['dbl']:.0f} | {x['hsr']:.1f} | {x['hsc']:.1f} | {x['ws']} (+{x['spread']:.1f}) | {x['notes']:.0f} |")
    # scale table
    print('\n### By scale (all hook cards)\n')
    print('| scale | trouble | rub | tritone | out of key |'); print('|---|---|---|---|---|')
    sc = collections.defaultdict(list)
    for r in R: sc[r['scale']].append(r)
    for k, L in sorted(sc.items(), key=lambda kv: -st.mean(SCORE(r['m']) for r in kv[1])):
        print(f"| {k} | {st.mean(SCORE(r['m']) for r in L):.1f} | {M(L, 'rub_any'):.1f} | {M(L, 'tri_any'):.1f} | {M(L, 'hook_ook'):.1f} |")
    print('\n### By world (all hook cards)\n')
    print('| world | trouble | rub | tritone | out of key |'); print('|---|---|---|---|---|')
    wd = collections.defaultdict(list)
    for r in R: wd[r['world']].append(r)
    for k, L in wd.items():
        print(f"| {k} | {st.mean(SCORE(r['m']) for r in L):.1f} | {M(L, 'rub_any'):.1f} | {M(L, 'tri_any'):.1f} | {M(L, 'hook_ook'):.1f} |")
    return rows

def pairs(R):
    if not R: return
    ctx = sorted({(r['world'], r['scale']) for r in R})
    print(f"\n## Hook x strings, every pair planned together ({len(R)} plans; contexts {ctx})\n")
    print("Pair trouble = held strings semitone rubs against the hook (hs_rub, % of strings notes meeting the hook) +")
    print("strings starting within 2 semitones of a sounding hook note (hs_crowd): hookstr.py's two measures that follow")
    print("Wim's stars (4★ 1.5 / 2.8%, ≤2★ 5.9 / 5.9%).\n")
    P = lambda m: m.get('hs_rub', 0) + m.get('hs_crowd', 0)
    hk = collections.defaultdict(list); sk = collections.defaultdict(list); pr = collections.defaultdict(list)
    for r in R:
        v = P(r['m']); hk[r['hook']].append(v); sk[r['str']].append(v); pr[(r['hook'], r['str'])].append(v)
    allp = [st.mean(v) for v in pr.values()]
    print(f"{len(pr)} pairs. Median pair trouble {st.median(allp):.1f}. Share of pairs above 10: {100*sum(1 for v in allp if v > 10)/len(allp):.0f}%;"
          f" above 20: {100*sum(1 for v in allp if v > 20)/len(allp):.0f}%.\n")
    # how much is the hook card vs the strings card: variance explained by each factor's means
    grand = st.mean(allp)
    hm = {h: st.mean(v) for h, v in hk.items()}; sm = {s: st.mean(v) for s, v in sk.items()}
    tot = sum((st.mean(v) - grand) ** 2 for v in pr.values())
    hv = sum((hm[h] - grand) ** 2 for (h, s) in pr); sv = sum((sm[s] - grand) ** 2 for (h, s) in pr)
    resid = sum((st.mean(v) - hm[h] - sm[s] + grand) ** 2 for (h, s), v in pr.items())
    print(f"Spread of pair trouble explained: hook card {100*hv/tot:.0f}%, strings card {100*sv/tot:.0f}%, "
          f"the particular combination {100*resid/tot:.0f}%.\n")
    print('### Hook cards (mean over every strings card)\n'); print('| hook card | pair trouble | worst strings card |'); print('|---|---|---|')
    for h in sorted(hm, key=lambda h: -hm[h])[:25]:
        w = max((s for (hh, s) in pr if hh == h), key=lambda s: st.mean(pr[(h, s)]))
        print(f"| {h} | {hm[h]:.1f} | {w} ({st.mean(pr[(h, w)]):.0f}) |")
    print('\n### Strings cards (mean over every hook card)\n'); print('| strings card | pair trouble | clean with (lowest) |'); print('|---|---|---|')
    for s in sorted(sm, key=lambda s: -sm[s]):
        print(f"| {s} | {sm[s]:.1f} | {sum(1 for (h, ss) in pr if ss == s and st.mean(pr[(h, s)]) <= 5)} of {len(hm)} hooks ≤ 5 |")
    print('\n### Worst combinations (trouble far above what the two cards predict)\n'); print('| hook | strings | trouble | expected |'); print('|---|---|---|---|')
    ex = sorted(pr, key=lambda k: -(st.mean(pr[k]) - (hm[k[0]] + sm[k[1]] - grand)))[:15]
    for h, s in ex: print(f"| {h} | {s} | {st.mean(pr[(h, s)]):.0f} | {hm[h] + sm[s] - grand:.0f} |")

if PORT: port(load(PORT))
if PAIR: pairs(load(PAIR))
