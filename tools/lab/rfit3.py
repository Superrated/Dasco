#!/usr/bin/env python3
"""RECORD FIT STAGE 3 (2026-12-19): the three dealer rules' own numbers, dealt grooves against the records.

    python3 tools/lab/rfit3.py deal.json [more.json ...]          (deal.mjs output; records from ../dascopriv)

Per world (FRENCH = HOUSE is not steered by the rules, shown for reference), the means of:
  ct_keys / ct_chank / ct_hstr / ct_lead  % of the part's notes ON THE BEAT that are tones of the sounding chord
                     (dealt: the chord the app played, colour included; records have no chord labels, so their
                     line is the triad measure tone_* from bands_world.json, read as a floor)
  off                % of the band's starts (bass, keys, guitar, hook, strings) off the beat   records 59 (52-67)
  lone / pile3       of the 16ths where a pitched part starts: % with one part alone / three or more together
  kg_same            % of keys starts that fall on a guitar start
Diagnostic beside the scorecard, never a gate.
"""
import json, os, sys, statistics as st, collections
PIT = ['bass', 'keys', 'chank', 'lead', 'hstr']
WM = {'philly': 'live', 'sunset': 'live', 'classic': 'live', 'rink': 'boogie', 'garage': 'boogie', 'italo': 'italo', 'cosmic': 'italo',
      'munich': 'italo', 'paris': 'french', 'jack': 'french', 'modern': 'french', 'plateau': 'french'}


def meas(notes, chords=True):
    N = [n for n in notes if n[0] in PIT and 0 <= n[1] < 128]
    on = {(n[0], int(round(n[1])) % 128) for n in N}
    if len(on) < 20:
        return None
    r = {}
    steps = collections.Counter(s for _, s in on)
    r['off'] = 100 * sum(1 for _, s in on if s % 4) / len(on)
    r['lone'] = 100 * sum(1 for s in steps if steps[s] == 1) / len(steps)
    r['pile3'] = 100 * sum(1 for s in steps if steps[s] >= 3) / len(steps)
    K = {s for p, s in on if p == 'keys'}; G = {s for p, s in on if p == 'chank'}
    if len(K) >= 4 and G:
        r['kg_same'] = 100 * len(K & G) / len(K)
    if chords:
        for p in ['keys', 'chank', 'hstr', 'lead']:
            L = [n for n in N if n[0] == p and int(round(n[1])) % 4 == 0 and n[6]]
            if len(L) >= 4:
                r['ct_' + p] = 100 * sum((n[3] % 12) in n[6] for n in L) / len(L)
    return r


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    rec = os.environ.get('DASCO_RECORDS', os.path.join(root, '..', 'dascopriv', 'sections', 'sections8.json'))
    R = collections.defaultdict(list)
    for x in json.load(open(rec)):
        m = meas(x['notes'], False); w = WM.get(x['world'])
        if m and w:
            R[w].append(m); R['all'].append(m)
    B = json.load(open(os.path.join(root, 'tools', 'lab', 'bands_world.json')))
    files = sys.argv[1:]
    D = []
    for f in files:
        d = collections.defaultdict(list)
        for x in json.load(open(f)):
            m = meas(x['notes'])
            if m:
                d[x['world']].append(m)
                if x['world'] != 'french': d['steered'].append(m)
        D.append(d)
    keys = ['ct_keys', 'ct_chank', 'ct_hstr', 'ct_lead', 'off', 'lone', 'pile3', 'kg_same']
    for w in ['steered', 'live', 'boogie', 'italo', 'french']:
        print(f'== {w}' + ('  (live + boogie + italo)' if w == 'steered' else ''))
        print('  measure   records  ' + '  '.join(f'{os.path.basename(f)[:14]:>14}' for f in files))
        for k in keys:
            if k.startswith('ct_'):
                rw = ['live', 'boogie', 'italo'] if w == 'steered' else [w]
                rv = st.mean(B[q]['tone_' + k[3:]]['rec'] for q in rw)
                rs = f'{rv:5.1f}*'
            else:
                L = [v[k] for q in (['live', 'boogie', 'italo'] if w == 'steered' else [w]) for v in R[q] if k in v]
                rs = f'{st.mean(L):5.1f} ' if L else '   - '
            cols = []
            for d in D:
                L = [v[k] for v in d[w] if k in v]
                cols.append(f'{st.mean(L):14.1f}' if L else f'{"-":>14}')
            print(f'  {k:9} {rs}   ' + '  '.join(cols))
    print('* records: triad tones on the beat (bands_world.json tone_*), a floor for the dealt chord-tone share')


if __name__ == '__main__':
    main()
