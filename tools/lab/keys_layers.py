#!/usr/bin/env python3
"""KEYS LAYERS report (chords batch 2, stage A): reads keys_layers.mjs output, one file per world.

  python3 tools/lab/keys_layers.py /tmp/kl_live.json /tmp/kl_italo.json ...   [--md]

Per world and per card class (stab card / held card = own rhythm, mostly the glue's beds / pad sound), at each layer:
groups a bar (median and mean), bars with a hit on step 0, quarter-grid share (0/4/8/12), offbeat-8th share (2/6/10/14),
odd-16th share; played also the group size (1 note, 1-2 notes) and the gate. Then where written hits died between
the sequencer's read and the sound, by reason. Group = one 16th step of the keys (the played log is grouped by the
step PLAY.keys ran on; notes from outside PLAY.keys fall back to their onset rounded to the 16th)."""
import json, sys, statistics as st
from collections import Counter, defaultdict

MD = '--md' in sys.argv
files = [a for a in sys.argv[1:] if not a.startswith('--')]


def steps_of(arr):
    """a 128-long layer -> set of hit steps"""
    if not arr:
        return set()
    return {s for s, e in enumerate(arr) if e and (e == 1 or (isinstance(e, list) and e[0]))}


def measure(step_sets):
    """list of per-groove step sets (128 16ths each) -> dict of measures"""
    per_bar, b0, bars, n, q, o8, odd = [], 0, 0, 0, 0, 0, 0
    for S in step_sets:
        for b in range(8):
            hs = [s % 16 for s in S if s // 16 == b]
            per_bar.append(len(hs))
            bars += 1
            b0 += 0 in hs
            n += len(hs)
            q += sum(1 for s in hs if s % 4 == 0)
            o8 += sum(1 for s in hs if s % 4 == 2)
            odd += sum(1 for s in hs if s % 2 == 1)
    if not bars:
        return None
    return dict(med=st.median(per_bar), mean=n / bars, b0=b0 / bars, q=q / max(n, 1), o8=o8 / max(n, 1), odd=odd / max(n, 1))


def lib_measure(rhythms):
    sets = []
    for L in rhythms:
        S = {s for s in range(128) if (c := L[s % len(L)]) not in '. '}
        sets.append(S)
    return measure(sets)


def played_groups(g):
    """{step: [notes], len} from the MT log"""
    G = defaultdict(lambda: [set(), 0.0])
    for t, ln, m, bar, bs in g['played']:
        s = bar * 16 + bs if bar >= 0 else int(round(t)) % 128
        G[s][0].add(m)
        G[s][1] = max(G[s][1], ln)
    return G


def cls(g):
    return 'pad' if g['sus'] else 'held' if g['own'] else 'stab'


def fmt(m):
    if not m:
        return '   -'
    return f"{m['med']:4.1f} {m['mean']:4.1f}  {m['b0']*100:4.0f}%  {m['q']*100:4.0f}%  {m['o8']*100:4.0f}%  {m['odd']*100:4.0f}%"


HDR = 'layer                 med mean  step0  quart  off8  odd16'
for f in files:
    D = json.load(open(f))
    W = D['world']
    G = [g for g in D['grooves'] if not g['err']]
    print(f"\n=== {W.upper()}  ({len(G)} grooves{', pre ' + D['pre'] if D['pre'] else ''}) ===")
    C = Counter(cls(g) for g in G)
    print('card class picked:', dict(C), '| sounds:', dict(Counter(g['kk'] for g in G).most_common(6)))
    offer = Counter(sum(o['bed'] for o in g['keysOffer']) for g in G)
    print('beds among the 4 offered:', dict(sorted(offer.items())))
    # the library, per sound dealt in this world (each rhythm once)
    kinds = Counter(g['kk'] for g in G if not g['sus'])
    lib = [L for k in kinds for L in D['lib'].get(k, [])]
    print(HDR)
    print(f"{'library (stab sounds)':21} {fmt(lib_measure(lib))}")
    print(f"{'library KEYS_HELD':21} {fmt(lib_measure(D['lib']['__held']))}")
    for c in ['stab', 'held', 'pad', 'all']:
        gg = [g for g in G if c == 'all' or cls(g) == c]
        if not gg:
            continue
        print(f"-- {c} ({len(gg)})")
        rows = {
            'written': [steps_of(g['written']) for g in gg if g['written']],
            'raw (GEN.keys)': [steps_of(g['raw']) for g in gg if isinstance(g.get('raw'), list)],
            'shaped (knobs)': [steps_of(g['shaped']) for g in gg if isinstance(g.get('shaped'), list)],
            'stored (balance)': [steps_of(g['gen']) for g in gg],
            'fit': [steps_of(g['fit']) for g in gg if g['fit']],
            'seq reads': [{x[0] * 16 + x[1] for x in g['xp'] if x[2]} for g in gg],
            'played': [set(played_groups(g)) for g in gg],
        }
        for k, v in rows.items():
            print(f"{k:21} {fmt(measure(v))}")
        sizes, lens = Counter(), []
        for g in gg:
            for s, (ns, ln) in played_groups(g).items():
                sizes[min(len(ns), 5)] += 1
                lens.append(ln)
        tot = sum(sizes.values()) or 1
        print(f"{'played group size':21} 1 note {sizes[1]/tot*100:.1f}%  1-2 {(sizes[1]+sizes[2])/tot*100:.1f}%  3 {sizes[3]/tot*100:.0f}%  4+ {(sizes[4]+sizes[5])/tot*100:.0f}%  | gate median {st.median(lens) if lens else 0:.2f} 16ths")
        # losses: written -> seq reads, by step class; seq reads -> played, by reason
        lost, why = Counter(), Counter()
        added = 0
        called_missing = 0
        for g in gg:
            P = set(played_groups(g))
            called = {x[0] * 16 + x[1] for x in g['xp']}
            called_missing += 128 - len(called)
            for x in g['xp']:
                bar, bs, ex, pl, own, mel, en, pushed, tog, turn, gp = x
                s = bar * 16 + bs
                if ex and s not in P:
                    if tog:
                        r = 'tog (bar-8 ending)'
                    elif turn and bs >= 14:
                        r = 'turn push (next chord early)'
                    elif pushed and bs == 0:
                        r = 'step 0 already pushed'
                    elif not own and bs % 4 == 3 and not gp and (mel or en < 0.5):
                        r = 'room: s%4==3 (hook)' if mel else 'room: s%4==3 (energy)'
                    elif not own and mel and bs % 2 == 1 and bs != 15:
                        r = 'room: odd 16th (hook)'
                    else:
                        r = 'other (lift / funnel)'
                    why[r] += 1
                    why['@step0' if bs == 0 else '@other'] += 1
                if not ex and s in P:
                    added += 1
        nread = sum(len({x[0] * 16 + x[1] for x in g['xp'] if x[2]}) for g in gg) or 1
        print(f"{'seq read -> silent':21} {sum(v for k, v in why.items() if not k.startswith('@'))} of {nread} read hits "
              f"({sum(v for k, v in why.items() if not k.startswith('@'))/nread*100:.0f}%); at step 0: {why['@step0']}; added by play path: {added}; steps PLAY.keys never ran: {called_missing/len(gg):.1f}/groove")
        for k, v in why.most_common():
            if not k.startswith('@'):
                print(f"     {k:30} {v}")
