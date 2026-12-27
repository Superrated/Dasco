#!/usr/bin/env python3
"""HOOK PATTERNS REWRITTEN BY HAND (Wim 2026-12-17: "Rewrite all patterns. Use corpus reference and our musical
design document"). Today's card format; rhythm, lengths, accents, names and sounds stay, the pitches are new.

    python3 tools/cards/rewrite.py            report (before / after per card)
    python3 tools/cards/rewrite.py --write    data/hooks.json: ev = the new pattern, ev0 = the old one (HOOKPAT_OLD)

NEW holds, per card, one pitch per written note, in order, as a step of the key: 7 = the root, 9 = the third,
11 = the fifth, 14 = the root above (8, 10, 12, 13 = the notes between). The tool turns each into the card's own
language: chord-tone number + scale steps from it.

Written to docs/music-guide.md 6.1 and the records' instrument leads (docs/archive/reports/note-system-check-2026-12-17.md):
mostly steps (records 43%), few leaps of a fourth or more (15%), each phrase an arch or a fall after a rise, call
then answer on the same rhythm, long notes and phrase ends on root, third or fifth and reached by step, at most one
twist per card. Hook density, rests and grid are NOT taken from the corpus (HANDOFF) - that is why the rhythm stays.
Idempotent: reads ev0 when it is there. A first mechanical attempt (re-pitching every card by rule) was thrown
away: it flattened the cards' peaks and turned one-note chops into wiggles."""
import json, sys, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(ROOT, 'data', 'hooks.json')
NEW = {
    # call 3-4-5-4-3, answer 3-2-1 home; bar 4 lifts to the fifth with the sixth as a neighbour
    'VOCAL HOOK': [9, 10, 11, 10, 9,  9, 8, 7,  9, 10, 11, 10, 9,  9, 11, 12, 11],
    # 1-2-3-2 bounce; bar 2 jumps to the fifth (the twist); bar 4 keeps the card's own run up to the octave
    'FUNKY MELODY': [7, 8, 9, 8,  7, 8, 11, 9,  7, 8, 9, 8, 7,  7, 9, 11, 12, 13, 14],
    # one arch 1-3-4-2-1, then the same arch a third higher
    'OPEN WINDOW': [7, 9, 10, 8, 7,  9, 11, 12, 10, 9],
    # 4 falls to 3, up to 5, back 4-3; the second time its last note goes up instead
    'HALF LIGHT': [10, 9, 11, 10, 9,  10, 9, 11, 10, 11],
    # 5-5-6 up to the seventh; answer 7-5-3; the end sighs seventh to fifth
    'SAMPLED SOUL': [11, 11, 12, 13,  13, 11, 9,  11, 11, 12, 13,  13, 11],
    # arch 1-2-3-2-1, rise 2-3-5, fall 5-3-2-1, close 2-3-1
    'ANTICIPATE': [7, 8, 9, 8, 7,  8, 9, 11,  11, 9, 8, 7,  8, 9, 7],
    # pickup 2 into 3, up to 5; answer 4-3-1; the last bar walks 2-3-4-5 and settles on the third
    'HORN LINE': [8, 9, 11,  10, 9, 7,  8, 9, 11,  8, 9, 10, 11, 9],
    # 3-2-1, and a 1-2 pickup that leads back to the 3
    'EASY DOES IT': [9, 8, 7,  7, 8],
    # 1-2-3-4 walk with the third on beat 3; the last bar climbs to the sixth and falls to the third
    'WAH RIFF': [0, 1, 2, 3,  0, 1, 2,  0, 1, 2, 3,  0, 1, 3, 4, 5, 4, 2],
    # the run walks 1-2-3-4 into the held fifth; the held notes fall 5-3-1; the last run climbs to the octave
    'STRING RUN': [7, 7, 8, 9, 10,  11, 9, 7,  7, 7, 8, 9, 10,  7, 11, 12, 13, 14],
    # one arch over the four bars
    'SWELL LINE': [7, 9, 11, 9, 7],
    # asks 1-2-3, answers 3-2-1; the last bar reaches the fifth
    'QUESTION': [7, 8, 9,  9, 8, 7,  7, 8, 9,  7, 8, 9, 11, 9],
    # a falling line 8-7-6-5 over two bars, then a turn on top
    'HIGH WHISTLE': [14, 13,  12, 11,  14, 13,  14, 15, 14, 13],
    # 3-4-5 up, 5-4-3 down, at the end of each bar
    'GAP FILLER': [9, 10, 11,  11, 10, 9,  9, 10, 11,  9, 10, 11, 13],
    # two notes a step apart: down from the third, then up from the root
    'TWO NOTE': [9, 8,  7, 8,  9, 8,  7, 8, 9, 11],
    31: [4, 5, 6,  4, 3, 2,  4, 5, 6,  7, 6, 4],                  # ECHO CALL (the second): up 5-6-7, answer down 5-4-3
    34: [9, 10, 11, 9,  9, 10, 11, 12, 11],                       # GAP FILLER (the second): 3-4-5-3, then a turn over the fifth
    'LATE STAB': [7,  7, 8,  7,  7, 8, 9],
    # climbs by step to the fifth, peaks on the root above, comes down home
    'ARCH MOTIF': [0, 1, 2, 3, 4,  7, 6, 4, 2, 0,  0, 1, 2, 3, 4,  7, 6, 4, 2, 0],
    # a falling run 5-4-3-1; the last one starts from the octave
    'STRING RUN EARLY': [11, 10, 9, 7,  11, 10, 9, 7,  11, 10, 9, 7,  14, 13, 11, 9],
    'CALL LICK SPARSE': [9, 7,  9, 11,  9, 7,  14],
    'LATE CHOP SPARSE': [7, 9, 7, 11],
    'WAH RIFF FIT': [7, 7, 9,  7, 11,  7, 9,  14],
    'SAMPLED SOUL SPARSE': [9, 7, 9, 11],
    'VOCAL HOOK 2': [9, 7,  9, 11,  9, 7,  14],
    'SLOW SMILE': [7, 9,  11, 9],
    'ONE LOOK': [9, 10, 11, 10, 9],
    'QUIET FLOOR': [4, 7,  7, 8, 9, 7],
    # climbs 1-2-3, then 5 and 7; settles 7-5-3-1
    'FIRST BREATH': [7, 8, 9, 11, 13,  13, 11, 9, 7],
}
# ---- batch 3 (2026-12-17): stab and piano cards. N = the note stays as written (the chord hits).
# These cards are chords: their "pitch" is which inversion is hit, and a pianist moves a chord by inversion. Only
# the single-note answers between the hits were arpeggios; those now walk. The stab cards (STRUT STAB, MOVE STAB
# WARM, CHICAGO STRAIGHT, ONE NOTE STAB, OFFBEAT SHOTS) stay: a stab is a hit on a chord note, a passing note
# there would be an accented wrong note. GOSPEL FILL and CALL & LICK already run by step.
N = None
NEW.update({
    # the answer after the chords: 3-2, then 5-4; the last bar runs 5-6-7 up to the root
    'HOUSE PIANO': [N, N, N, 9, 8,  N, N, N, 11, 10,  N, N, N, 9, 8,  N, N, 11, 12, 13, 14],
    # the push walks 1-2 into the next bar; the end comes home 3-2-1
    'GOSPEL PUSH': [N, N, N, N,  N, N, 7, 8,  N, N, N, N,  N, N, N, 9, 8, 7],
})
# Left as written on purpose. The leap or the single note IS the card: OCTAVE PULSE, FOURTHS RIFF, FIFTH BOUNCE (+
# SPARSE), PING PONG, REPEAT AND LEAP, SLAP POPS, ONE NOTE, ONE NOTE SPACE, ECHO CALL (the first), LATE CHOP,
# ANSWER CHOP, GAP CHOP, GAP RIFF. Long held chord notes with nothing between them: SPACE THEME SOFT, WHISTLE SOFT.
# LATE SUMMER: every note sits on a beat, so every note is a chord note already.
# THE RULE THE FIRST DRAFT BROKE (test no_strong_beat_clashes): a note on a quarter beat is a chord note (root, third,
# fifth, seventh). The notes between the beats do the walking. main() refuses a card that breaks it.
# Dropped from the deal (HOOK_REST): LONG NOTE, FRENCH STAIRS, SPACE THEME.

def deg(e): return 2 * (e[1] % 4) + 7 * (e[1] // 4) + (e[4] if len(e) > 4 else 0)
def cs(d):
    o, r = divmod(d, 7)
    return (4 * (o + 1), -1) if r == 6 else (4 * o + r // 2, r % 2)
def shape(ds):
    iv = [abs(b - a) for a, b in zip(ds, ds[1:])]; n = max(1, len(iv))
    return [round(100 * sum(f(x) for x in iv) / n) for f in (lambda x: x == 1, lambda x: x == 2, lambda x: x >= 3, lambda x: x == 0)], iv

def main():
    J = json.load(open(P)); L = J['HOOK_LIB']; A = []; B = []; seen = set()
    for i, H in enumerate(L):
        key = i if i in NEW else H['n']
        if key not in NEW or key in seen or (key == H['n'] and any(L[j]['n'] == key for j in NEW if isinstance(j, int) and j == i)): continue
        seen.add(key)
        src = H.get('ev0') or H['ev']; ds = NEW[key]
        assert len(ds) == len(src), (key, H['n'], len(ds), len(src))
        new = []
        for e, d in zip(src, ds):
            if d is None: new.append(list(e)); continue
            c, sd = cs(d); f = e[3] if len(e) > 3 else ''
            new.append([e[0], c, e[2]] + ([f, sd] if sd else [f] if f else []))
        ds = [deg(e) if d is None else d for e, d in zip(src, ds)]
        onbeat = [(e[0], d) for e, d, w in zip(src, ds, NEW[key]) if w is not None and e[0] % 4 == 0 and d % 7 in (1, 3, 5)]
        assert not onbeat, (H['n'], 'a note of the key on a quarter beat (step, pitch):', onbeat)
        a, ia = shape([deg(e) for e in src]); b, ib = shape(ds); A += ia; B += ib
        print(f"{H['n']:14} step {a[0]:3} -> {b[0]:3}   third {a[1]:3} -> {b[1]:3}   fourth+ {a[2]:3} -> {b[2]:3}   repeat {a[3]:3} -> {b[3]:3}")
        if '--write' in sys.argv: H['ev0'] = src; H['ev'] = new
    assert seen == set(NEW), set(NEW) - seen
    for H in L:                                     # a card that left NEW goes back to its old pattern
        if 'ev0' in H and not any((k == H['n'] or (isinstance(k, int) and L[k] is H)) for k in NEW) and '--write' in sys.argv:
            H['ev'] = H.pop('ev0'); H['_back'] = 1
    for t, X in (('before', A), ('after', B)):
        n = len(X); print(f"{t:7} step {100*sum(x==1 for x in X)/n:3.0f}%  third {100*sum(x==2 for x in X)/n:3.0f}%  fourth or more {100*sum(x>=3 for x in X)/n:3.0f}%  repeat {100*sum(x==0 for x in X)/n:3.0f}%   ({n} intervals; records' leads 43 / - / 15 / 19)")
    if '--write' in sys.argv:
        T = open(P).read().split('\n'); k = 0          # the file keeps one card per line: only rewritten lines change
        a = T.index('  "HOOK_LIB": ['); z = T.index('  ],', a)
        for i in range(a + 1, z):
            if T[i].startswith('    {'):
                H = L[k]; k += 1
                back = H.pop('_back', 0)
                if ('ev0' in H or back) and json.loads(T[i].rstrip(',')) != H:
                    T[i] = '    ' + json.dumps(H, separators=(',', ':'), ensure_ascii=False) + (',' if T[i].endswith(',') else '')
        assert k == len(L)
        open(P, 'w').write('\n'.join(T)); assert json.load(open(P)) == J
        print('written data/hooks.json')
if __name__ == '__main__': main()
