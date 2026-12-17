#!/usr/bin/env python3
"""Between-parts agreement, one table: the numbers that track Wim's stars (docs/diagnosis-2026-12-17.md).
   python3 tools/lab/agree.py deal.json [more.json ...]
Rows are deal.mjs note rows [part, step, len, midi, ...]. Per file, pooled over grooves:
  tritones, minor 9ths (upper note a semitone above, any octave), major 7ths, unison/octave among cross-part
  note pairs per step (coh.py's coverage); hook notes doubled (another part sounds its pitch class at its attack);
  hook is the top voice (share of hook steps); grooves with a tritone rate above 1%."""
import sys, json, collections
PITCHED = ('bass', 'keys', 'chank', 'lead', 'hstr')
def measure(G):
    c = collections.Counter(); hook = dbl = top = hsteps = 0; bad = 0
    for g in G:
        act = collections.defaultdict(list); gc = collections.Counter()
        for r in g['notes']:
            p, s0, ln, m = r[0], r[1], r[2], r[3]
            if p not in PITCHED: continue
            a = int(round(s0)); b = max(a + 1, int(round(s0 + max(ln, .5))))
            for s in range(max(0, a), min(128, b)): act[s].append((p, m, s == a))
        for s, L in act.items():
            u = list({(p, m): (p, m, on) for p, m, on in L}.values())
            hk = [x for x in u if x[0] == 'lead']
            if hk:
                hsteps += 1
                if max(x[1] for x in hk) >= max(x[1] for x in u): top += 1
                for x in hk:
                    if x[2]:
                        hook += 1
                        if any(y[0] != 'lead' and (y[1] - x[1]) % 12 == 0 for y in u): dbl += 1
            for i in range(len(u)):
                for j in range(i + 1, len(u)):
                    if u[i][0] == u[j][0]: continue
                    lo, hi = sorted((u[i][1], u[j][1])); d = hi - lo; gc['tot'] += 1
                    if d % 12 == 6: gc['tri'] += 1
                    elif d % 12 == 1: gc['m9'] += 1
                    elif d % 12 == 11: gc['M7'] += 1
                    elif d % 12 == 0: gc['uni'] += 1
        c.update(gc)
        if gc['tot'] and 100 * gc['tri'] / gc['tot'] > 1: bad += 1
    t = c['tot'] or 1
    return dict(tritone=100 * c['tri'] / t, min9=100 * c['m9'] / t, maj7=100 * c['M7'] / t, unison=100 * c['uni'] / t,
                doubled=100 * dbl / (hook or 1), hooktop=100 * top / (hsteps or 1), grooves_tri=100 * bad / len(G))
if __name__ == '__main__':
    print(f"{'file':28} tritone%  min9%  maj7%  unison%  hook doubled%  hook on top%  grooves >1% tritones")
    for f in sys.argv[1:]:
        r = measure(json.load(open(f)))
        print(f"{f.split('/')[-1][:28]:28} {r['tritone']:7.2f} {r['min9']:6.2f} {r['maj7']:6.2f} {r['unison']:8.1f} {r['doubled']:13.1f} {r['hooktop']:13.1f} {r['grooves_tri']:10.0f}%")
