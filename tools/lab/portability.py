#!/usr/bin/env python3
"""Summary of the hook portability test (tools/lab/portability.mjs): one row per hook card, ranked.

    python3 tools/lab/portability.py port.json [--md=report.md] [--json=summary.json]

Per card, over every (world band x scale x progression) it was played in:
  land  mean share of landing notes that fit the chord sounding then (legal: spelled or colour); land10 = the worst
        tenth of contexts (does it hold up EVERYWHERE, not on average)
  clash mean share of hook notes a semitone from another part; clash90 = the worst tenth
  ook   mean out-of-key share       leap  share of melodic moves of 5+ semitones (records ~25%, plan target <= 25%)
  motif share of 3-note shapes that repeat (records ~65%)       rest  bars of 8 without a hook note
HOLDS = worst-tenth landing >= 80%, worst-tenth clash <= 15%, leaps <= 35% (looser than the plan's 25%: chord-mode
cards are measured as written). Ranking: the worst-tenth clash, then leaps. Landing is ~100% by construction today
(93 of 94 cards are written as chord tones and the hook pass keeps them legal); it becomes the main gate once the
cards are scale melodies (plan 4.1-4.3). Thresholds and order are a proposal; parking a card is Wim's decision.
"""
import collections, json, statistics as st, sys

NOTE = 'Ranking and thresholds are a proposal for Wim (plan 4.3); nothing is parked by this report.'


def q(xs, p):
    xs = sorted(x for x in xs if x is not None)
    if not xs: return None
    return xs[min(len(xs) - 1, max(0, int(round(p * (len(xs) - 1)))))]


def mean(xs):
    xs = [x for x in xs if x is not None]
    return st.mean(xs) if xs else None


def main():
    d = json.load(open(sys.argv[1]))
    cards = {c['i']: c for c in d['cards']}
    by = collections.defaultdict(list)
    for r in d['rows']:
        if not r.get('err') and r.get('notes'): by[r['card']].append(r)
    S = []
    for i, R in by.items():
        c = cards[i]
        s = {'i': i, 'n': c['n'], 'r': c['r'], 'mode': c['mode'], 'contexts': len(R),
             'land': mean([r['land'] for r in R]), 'land10': q([r['land'] for r in R], 0.1),
             'clash': mean([r['clash'] for r in R]), 'clash90': q([r['clash'] for r in R], 0.9),
             'ook': mean([r['ook'] for r in R]), 'leap': mean([r['leap'] for r in R]),
             'motif': mean([r['motif'] for r in R]), 'rest': mean([r['rest'] for r in R]),
             'notes': mean([r['notes'] for r in R])}
        # where it fails: the scale and the progression of its worst contexts
        worst = sorted(R, key=lambda r: ((r['land'] if r['land'] is not None else 1), -r['clash']))[:max(1, len(R) // 10)]
        s['worst_scales'] = collections.Counter(r['scale'] for r in worst).most_common(2)
        s['worst_progs'] = collections.Counter(r['prog'] for r in worst).most_common(2)
        s['holds'] = (s['land10'] is None or s['land10'] >= 0.8) and (s['clash90'] or 0) <= 0.15 and (s['leap'] or 0) <= 0.35
        S.append(s)
    S.sort(key=lambda s: (s['clash90'] or 0, s['leap'] or 0, -(s['land10'] if s['land10'] is not None else 1)))
    f = lambda x: '  -  ' if x is None else '%4.0f%%' % (100 * x)
    lines = ['| # | card | role | land | land worst 10% | clash | clash worst 10% | out of key | leaps | motif repeats | rest bars | holds | fails most in |',
             '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    for k, s in enumerate(S, 1):
        fails = ', '.join(x for x, _ in s['worst_scales']) + ' · ' + ', '.join(x for x, _ in s['worst_progs'])
        lines.append('| %d | %s | %s | %s | %s | %s | %s | %s | %s | %s | %.1f | %s | %s |' % (
            k, s['n'], s['r'], f(s['land']), f(s['land10']), f(s['clash']), f(s['clash90']), f(s['ook']), f(s['leap']),
            f(s['motif']), s['rest'] or 0, 'yes' if s['holds'] else '**no**', fails))
    n_hold = sum(s['holds'] for s in S)
    head = ['%d cards, %d plans (%d worlds x 6 scales x the dealer\'s progressions + borrowed ones; the dealer\'s own scale guards applied).' % (
        len(S), sum(s['contexts'] for s in S), len(d['worlds'])),
        'Hold up everywhere (worst-tenth landing >= 80%%, worst-tenth clash <= 15%%, leaps <= 35%%): **%d of %d**.' % (n_hold, len(S)),
        'Library means: leaps %s (records ~25%%), motif repeats %s (records ~65%%), clash %s, landing %s.' % (
            f(mean([s['leap'] for s in S])), f(mean([s['motif'] for s in S])), f(mean([s['clash'] for s in S])), f(mean([s['land'] for s in S]))),
        NOTE]
    # where the library fails: by scale and by progression, over every card
    ctx = []
    for key, lab in (('scale', 'scale'), ('prog', 'progression')):
        G = collections.defaultdict(list)
        for R in by.values():
            for r in R: G[r[key]].append(r)
        rows = sorted(G.items(), key=lambda kv: -mean([r['clash'] for r in kv[1]]))
        ctx.append('| %s | plans | clash | out of key |\n|---|---|---|---|\n' % lab + '\n'.join(
            '| %s | %d | %s | %s |' % (k, len(v), f(mean([r['clash'] for r in v])), f(mean([r['ook'] for r in v]))) for k, v in rows))
    print('\n'.join(head) + '\n')
    print('\n\n'.join(ctx) + '\n')
    print('\n'.join(lines))
    md = next((a[5:] for a in sys.argv if a.startswith('--md=')), None)
    if md: open(md, 'w').write('\n\n'.join(['\n'.join(head)] + ctx + ['\n'.join(lines)]) + '\n')
    js = next((a[7:] for a in sys.argv if a.startswith('--json=')), None)
    if js: json.dump(S, open(js, 'w'), indent=1)


if __name__ == '__main__':
    main()
