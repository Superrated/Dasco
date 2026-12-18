"""STAGE E diagnostic (align-to-corpus plan, harmony): what keys and guitar play against the chord, per world, dealt vs records.

    node tools/lab/deal.mjs --n=200 --seed0=50000 > /tmp/d.json
    python3 tools/lab/harmlook.py /tmp/d.json ../dascopriv/sections/sections8.json [/tmp/d_after.json]

Chord per half bar = the board's own reader (detail.chords), on both sides, so dealt and records use one ruler.
Per part (keys, chank, hstr, lead, bass): share of note-time on the root, 3rd, 5th, flat 7th, major 7th, other.
Also ch_7th / ch_dom (board) and, for dealt grooves, the colour the keys card dealt.
"""
import json, sys, os, collections
sys.path.insert(0, os.path.dirname(__file__))
import detail
import scoreboard as sb

PARTS = ['keys', 'chank', 'hstr', 'lead', 'bass']


def deg(iv, ql):
    if iv == 0: return 'root'
    if iv == (4 if ql == 'maj' else 3): return '3rd'
    if iv == 7: return '5th'
    if iv == 10: return 'b7'
    if iv == 11: return 'M7'
    return 'other'


def look(G, wkey):
    W = collections.defaultdict(lambda: {p: collections.Counter() for p in PARTS})
    S7 = collections.defaultdict(list); SD = collections.defaultdict(list); COL = collections.defaultdict(collections.Counter)
    for g in G:
        if g.get('err'): continue
        w = wkey(g)
        if not w: continue
        ch = detail.chords(g)
        C = [c for c in ch if c]
        if len(C) < 8: continue
        S7[w].append(100 * sum(c[2] for c in C) / len(C)); SD[w].append(100 * sum(c[3] for c in C) / len(C))
        if 'col' in g: COL[w][g['col']] += 1
        for n in g['notes']:
            if n[0] not in PARTS or not (0 <= n[1] < 128): continue
            c = ch[min(15, int(n[1]) // 8)]
            if not c: continue
            d = max(n[2], .5)
            W[w][n[0]][deg((n[3] - c[0]) % 12, c[1])] += d
    return W, S7, SD, COL


def row(cnt):
    t = sum(cnt.values()) or 1
    return '  '.join('%s %4.1f' % (k, 100 * cnt[k] / t) for k in ('root', '3rd', '5th', 'b7', 'M7', 'other'))


def main():
    dealt = json.load(open(sys.argv[1])); rec = json.load(open(sys.argv[2]))
    after = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else None
    wd = lambda g: {'cosmic': 'italo', 'ny': 'live'}.get(g.get('world'), g.get('world'))
    wr = lambda g: sb.WMAP.get(g.get('world'))
    sides = [('dealt', look(dealt, wd))] + ([('after', look(after, wd))] if after else []) + [('records', look(rec, wr))]
    for w in ('live', 'boogie', 'italo', 'french'):
        print('== %s' % w.upper())
        for name, (W, S7, SD, COL) in sides:
            m = lambda v: sum(v) / len(v) if v else float('nan')
            print('  %-8s ch_7th %4.1f  ch_dom %4.1f  n=%d  %s' % (name, m(S7[w]), m(SD[w]), len(S7[w]),
                  ' '.join('%s:%d' % kv for kv in COL[w].most_common()) if COL[w] else ''))
            for p in PARTS:
                print('     %-6s %s' % (p, row(W[w][p])))


if __name__ == '__main__':
    main()
