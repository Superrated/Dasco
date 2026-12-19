#!/usr/bin/env python3
"""THE RECORDS' HOOK NUMBERS, UNGUESSED (2026-12-19). The hook measures (detail.py HOOK group + coverage + on-top) on:
  old    the 8-bar sections as cut before (sections8.json: the lead named by track name, else the highest part: guessed)
  hook   the reviewed sections (sections8-roles.json, corpus_roles.py): only records whose instrumental hook is known
         (high / medium confidence) and plays in the 8 bars
  vocal  the same reviewed sections, the sung melody measured as if it were the lead
  dasco  a lab deal (deal.mjs), for the comparison
    python3 tools/lab/hook_truth.py OLD.json ROLES.json [DEAL.json] [--by-world] [--write tools/lab/bands_hook_real.json]
Notes only, diagnostic. Medians (the sections are few and skewed), n per column."""
import sys, os, json, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import detail as D, interplay as ip

K = ['hk_notes_bar', 'hk_rest_bars', 'hk_phrases', 'hk_phrase_len', 'hk_gap', 'hk_call', 'hk_motif', 'hk_step', 'hk_leap',
     'hk_same', 'hk_range', 'hk_register', 'hk_offbeat', 'hk_on_one', 'hk_end_chord', 'sounds', 'on_top']
WMAP = {'philly': 'live', 'sunset': 'live', 'classic': 'live', 'rink': 'boogie', 'garage': 'boogie', 'italo': 'italo',
        'cosmic': 'italo', 'munich': 'italo', 'paris': 'french', 'jack': 'french', 'modern': 'french', 'plateau': 'french'}


def load(p):
    G = json.load(open(p))
    if isinstance(G, dict): G = G.get('grooves') or list(G.values())
    return [g for g in G if not g.get('err')]


def extra(g):
    N = [n for n in g['notes'] if 0 <= n[1] < 128]
    L = [n for n in N if n[0] == 'lead']
    if len(L) < 4: return {}
    snd = set(); top = {}
    for n in N:
        if n[0] not in ip.PIT: continue
        a = ip.q(n[1]); b = max(a + 1, int(round(n[1] + max(n[2], .5))))
        for s in range(a, min(128, b)):
            if n[0] == 'lead': snd.add(s)
            top.setdefault(s, {}); top[s][n[0]] = max(top[s].get(n[0], 0), n[3])
    ot = [s for s in snd if top[s]['lead'] >= max(v for k, v in top[s].items())]
    return {'sounds': 100 * len(snd) / 128, 'on_top': 100 * len(ot) / len(snd) if snd else None}


def rows(G):
    out = []
    for g in G:
        if not any(n[0] == 'lead' for n in g['notes']): continue
        m = D.measure(g); m.update(extra(g)); m['world'] = WMAP.get(g.get('world'), g.get('world')); out.append(m)
    return out


def med(R, k):
    v = [r[k] for r in R if r.get(k) is not None]
    return (st.median(v), len(v)) if len(v) >= 3 else (None, len(v))


def main():
    a = sys.argv[1:]; byw = '--by-world' in a; a = [x for x in a if x != '--by-world']
    wr = None
    if '--write' in a: i = a.index('--write'); wr = a[i + 1]; del a[i:i + 2]
    old = load(a[0]); new = load(a[1]); deal = load(a[2]) if len(a) > 2 else []
    tr = [g for g in new if g.get('roles') == 'trusted']
    hook = [g for g in tr if any(n[0] == 'lead' for n in g['notes'])]
    voc = [dict(g, notes=[[('lead' if n[0] == 'vox' else ('x' if n[0] == 'lead' else n[0]))] + n[1:] for n in g['notes']]) for g in new
           if g.get('roles', '').startswith('trusted') and any(n[0] == 'vox' for n in g['notes'])]
    sets = [('old guess', rows(old)), ('real hook', rows(hook)), ('sung melody', rows(voc))] + ([('dasco', rows(deal))] if deal else [])
    if wr:
        out = {'_about': 'The records\' REAL hooks (corpus_roles.py review, high/medium confidence): "hook" = the instrumental hook line playing in the 8-bar section, "vocal" = the sung melody measured as a lead; per world and pooled: median, p10, p90, n. Small n per world for hooks (5-12): directions, not tight targets. Written by hook_truth.py --write (2026-12-19).'}
        for fam, R in (('hook', sets[1][1]), ('vocal', sets[2][1])):
            out[fam] = {}
            for w in ['ALL', 'live', 'boogie', 'italo', 'french']:
                X = [r for r in R if w == 'ALL' or r['world'] == w]; out[fam][w] = {'n': len(X)}
                for k in K:
                    v = sorted(r[k] for r in X if r.get(k) is not None)
                    if len(v) >= 3: out[fam][w][k] = {'med': round(st.median(v), 1), 'p10': round(v[int(.1 * (len(v) - 1))], 1), 'p90': round(v[int(.9 * (len(v) - 1))], 1), 'n': len(v)}
        json.dump(out, open(wr, 'w'), indent=1)
    for w in (['ALL', 'live', 'boogie', 'italo', 'french'] if byw else ['ALL']):
        S = [(n, [r for r in R if w == 'ALL' or r['world'] == w]) for n, R in sets]
        print(f"\n{w}: " + '  '.join(f"{n} n={len(R)}" for n, R in S))
        print(f"{'':15}" + ''.join(f"{n:>13}" for n, _ in S))
        for k in K:
            print(f"{k:15}" + ''.join(('%13.1f' % med(R, k)[0]) if med(R, k)[0] is not None else '%13s' % '-' for _, R in S))


if __name__ == '__main__':
    main()
