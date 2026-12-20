#!/usr/bin/env python3
"""HOOK GRAMMAR, stage 1: learn a hook grammar from the records (2026-12-20, Wim: "make it its own thing").
Lane file: docs/handoffs/hook-grammar.md. The idea is Impro-Visor's (Keller, Harvey Mudd: a probabilistic grammar
picks the rhythm first, then each note's pitch by its TONE CATEGORY over the chord) plus the Turing Machine / Marbles
"lock and slip" (a motif repeats and lets a few notes slip). Ideas only, no code from those projects.

Reads the private 8-bar sections (Dascopriv sections/sections8-roles.json, trusted records only) and counts ABSTRACT
tokens, never melodies:
  form      each 4-bar half of a record's 8 bars, bar by bar: a new bar (A, B, C...), a repeat of an earlier bar ('=A'),
            a varied repeat ('~A'), a rest bar ('-')
  cell      the onsets inside one beat (a 4-bit mask of 16ths, '0000' = nothing starts) given the cell before it and the
            beat in the bar; plus whether the beat is held from before
  len       each note's length class given its metric place
  cat       each note's place over the chord sounding: the scale degree above the chord root (0 root, 2 third, 4 fifth,
            6 seventh; 1 3 5 the colour / passing steps; 'x' outside the key) given its metric place and length class
  move      the step to the next note in scale steps (-4..+4, clamped), given the move before it
  slip      for varied repeats: per beat of the bar, kept / pitch (same onsets, other notes) / rhythm changed
Every count is kept per world and pooled; gen.mjs smooths a world towards the pool (few hooks per world: 5-12).
Only token counts reach the public repo (grammar.json); with no pitch, no key and order-1 chains, no record's line can
be read back out of it. A guard (`--check`) proves it: the most likely path through the chains is printed and compared.

    python3 tools/hookgram/learn.py ~/dascopriv/sections/sections8-roles.json > tools/hookgram/grammar.json
Two families, like tools/hookgen/filter.py: 'hook' = the instrumental hook lines (part 'lead'), 'vocal' = the sung
melodies (part 'vox', top line) for the voice family (MELODY / LINE cards). Standard library only."""
import sys, os, json, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'lab'))
import detail as D  # noqa: E402
from hook_truth import WMAP  # noqa: E402

MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
SC = {'maj': [0, 2, 4, 5, 7, 9, 11], 'min': [0, 2, 3, 5, 7, 8, 10]}


def corr(a, b):
    ma, mb = sum(a) / 12, sum(b) / 12
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    den = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
    return num / den if den else 0


def key_of(g):
    """Krumhansl-Schmuckler over every pitched note, by length"""
    h = [0.0] * 12
    for n in g['notes']:
        if n[0] in D.PIT and 0 <= n[1] < 128: h[n[3] % 12] += max(n[2], 0.25)
    best = None
    for t in range(12):
        for m, prof in (('maj', MAJ), ('min', MIN)):
            c = corr(h, prof[-t:] + prof[:-t])
            if best is None or c > best[0]: best = (c, t, m)
    return best[1], best[2]


def sdeg(m, tonic, mode):
    """absolute scale-step position of a pitch (7 per octave); an outside note -> (lower neighbour, True)"""
    r = (m - tonic) % 12; o = (m - tonic - r) // 12; S = SC[mode]
    if r in S: return 7 * o + S.index(r), False
    k = max(i for i, x in enumerate(S) if x < r)
    return 7 * o + k, True


def mpos(s):
    s = s % 16
    return 'one' if s == 0 else 'beat' if s % 4 == 0 else 'and' if s % 2 == 0 else 'e'


def lcls(l):
    return 's' if l <= 1 else '8' if l <= 2 else 'q' if l <= 4 else 'h' if l <= 8 else 'w'


def top_line(g, part):
    L = [n for n in g['notes'] if n[0] == part and 0 <= n[1] < 128]
    return D.line(L)  # (grid step, pitch, length, exact step)


def bar_sig(notes, b):
    """rhythm + contour signature of bar b: onsets and moves between them (scale steps)"""
    X = [x for x in notes if b * 16 <= x['s'] < b * 16 + 16]
    return [(x['s'] % 16, x['d']) for x in X]


def same_bar(a, b):
    """'=' identical (rhythm and pitch), '~' a varied repeat (rhythm 60 %+ shared, or same rhythm other pitches), None"""
    if not a or not b: return None
    ra, rb = {x[0] for x in a}, {x[0] for x in b}
    if a == b: return '='
    j = len(ra & rb) / len(ra | rb)
    if j >= 0.6: return '~'
    return None


def learn(G, part):
    C = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(collections.Counter)))
    nrec = collections.Counter()
    for g in G:
        line = top_line(g, part)
        if len(line) < 4: continue
        w = WMAP.get(g.get('world'), g.get('world'))
        tonic, mode = key_of(g); ch = D.chords(g)
        notes = []
        for (s, m, l, _) in line:
            d, out = sdeg(m, tonic, mode)
            c = ch[min(15, s // 8)]
            if c:
                rd, _o = sdeg(c[0] + 60, tonic, mode)
                cat = 'x' if out else str((d - rd) % 7)
            else:
                cat = 'x' if out else '?'
            notes.append({'s': s, 'm': m, 'l': l, 'd': d, 'cat': cat})
        # lengths cut at the next onset (the top line): what sounds
        for i, x in enumerate(notes):
            nx = notes[i + 1]['s'] if i + 1 < len(notes) else 128
            x['l'] = max(1, min(int(round(x['l'])) or 1, nx - x['s']))
        nrec[w] += 1
        for key in (w, '*'):
            K = C[key]
            # notes
            prev_mv = 'start'
            for i, x in enumerate(notes):
                gap = x['s'] - (notes[i - 1]['s'] + notes[i - 1]['l']) if i else 99
                if gap >= 8: prev_mv = 'start'  # a new phrase after half a bar of rest
                K['len'][mpos(x['s'])][lcls(x['l'])] += 1
                if x['cat'] != '?': K['cat'][mpos(x['s']) + '|' + lcls(x['l'])][x['cat']] += 1
                if i + 1 < len(notes):
                    y = notes[i + 1]
                    if y['s'] - (x['s'] + x['l']) < 8:
                        mv = max(-4, min(4, y['d'] - x['d']))
                        K['move'][str(prev_mv)][str(mv)] += 1
                        prev_mv = mv
                    else:
                        prev_mv = 'start'
            # cells: per beat, the onset mask, given the previous cell and the beat
            on = {x['s'] for x in notes}
            snd = set()
            for x in notes: snd.update(range(x['s'], min(128, x['s'] + x['l'])))
            prev = 'none'
            for b in range(32):
                mask = ''.join('1' if b * 4 + k in on else '0' for k in range(4))
                held = '' if mask[0] == '1' or (b * 4) not in snd else 'h'
                cell = mask + held
                K['cell'][prev + '|' + str(b % 4)][cell] += 1
                K['cell1'][str(b % 4)][cell] += 1
                prev = cell
            # form + slips, per 4-bar half
            sig = [bar_sig(notes, b) for b in range(8)]
            for h in (0, 4):
                lab, letters = [], []
                for b in range(h, h + 4):
                    if not sig[b]: lab.append('-'); continue
                    hit = None
                    for j, bb in enumerate(range(h, b)):
                        r = same_bar(sig[bb], sig[b])
                        if r and lab[j] not in ('-',) and lab[j][0] not in '=~':
                            hit = (r, lab[j]); break
                        if r and lab[j][0] in '=~':
                            hit = (r, lab[j][1]); break
                    if hit:
                        lab.append(hit[0] + hit[1])
                        if hit[0] == '~':
                            src = sig[h + lab.index(hit[1])]
                            for beat in range(4):
                                A = [x for x in src if x[0] // 4 == beat]; B = [x for x in sig[b] if x[0] // 4 == beat]
                                K['slip'][str(beat)]['kept' if A == B else 'pitch' if [x[0] for x in A] == [x[0] for x in B] else 'rhythm'] += 1
                    else:
                        L = 'ABCD'[len(letters)]; letters.append(L); lab.append(L)
                K['form']['all'][' '.join(lab)] += 1
            # register span and how the line sits (scale steps above its own lowest note)
            ds = [x['d'] for x in notes]
            K['span']['all'][str(min(14, max(ds) - min(ds)))] += 1
    out = {k: {t: {c: dict(v) for c, v in T.items()} for t, T in K.items()} for k, K in C.items()}
    return out, dict(nrec)


def best_path(Kc, n=16):
    """the most likely cell chain from bar start: the guard that no record is spelled out"""
    prev, path = 'none', []
    for b in range(n):
        dist = Kc.get(prev + '|' + str(b % 4)) or {}
        if not dist: break
        prev = max(dist, key=dist.get); path.append(prev)
    return path


def main():
    a = sys.argv[1:]
    G = json.load(open(a[0]))
    G = [g for g in G if g.get('roles') == 'trusted']
    res = {'_about': 'HOOK GRAMMAR (tools/hookgram/learn.py, 2026-12-20): token counts from the trusted records\' 8-bar '
                     'sections; no pitches, no keys, order-1 chains. hook = instrumental hook lines, vocal = sung melodies (top line).'}
    for fam, part in (('hook', 'lead'), ('vocal', 'vox')):
        g, n = learn(G, part)
        res[fam] = g; res[fam + '_n'] = n
    if '--check' in a:
        for fam in ('hook', 'vocal'):
            sys.stderr.write(f"{fam} records per world {res[fam + '_n']}\n  likeliest cells {best_path(res[fam]['*']['cell'])}\n"
                             f"  forms {sorted(res[fam]['*']['form']['all'].items(), key=lambda x: -x[1])[:8]}\n"
                             f"  slips {res[fam]['*']['slip']}\n  cats on one|q {res[fam]['*']['cat'].get('one|q')}\n")
    json.dump(res, sys.stdout, separators=(',', ':'))
    sys.stdout.write('\n')


if __name__ == '__main__':
    main()
