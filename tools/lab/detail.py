#!/usr/bin/env python3
"""DETAILED MEASURES ON A GROOVE'S NOTES (2026-12-18, Wim: "as detailed metrics on the 200 grooves and the corpus
loops"). Six groups, all from the note rows alone, the same code for a dealt groove and for an 8-bar section cut from
a record (corpus_sections.py), so the two sit on one ruler. Rows: [part, step, len, midi, vel, chordIndex, chordPcs];
parts bass keys chank lead hstr + kick snare drums (hats).

    measure(g) -> {name: number or None}       GROUPS -> {group: [names]}       chords(g) -> the chord per half bar

look.py shows a group with --set=shape|hook|bassline|feel|registers|harmony (or all). Bands in refs.json.
A measure with too few events in a groove is None, never 0. Nothing here has a limit: these describe, they do not flag.

SHAPE - how the 8 bars are built
  loop_bass .. loop_hstr  the length of the part's rhythm loop in bars (1, 2, 4 or 8: the shortest block that repeats)
  loop_mean      mean of those over the parts that play
  rhythm_58      how alike the rhythm of bars 5-8 is to bars 1-4, % (which 16ths start a note; pitch ignored)
  dev_b4, dev_b8 % of the parts whose rhythm in bar 4 / bar 8 differs from their own usual bar
  dev_other      the same for the other six bars, mean
  dev_at_turn    of all part-bars that differ from the usual bar: % that sit in bar 4 or bar 8 (25 = no preference)
  build          starts per bar, trend over the 8 bars in % per bar (above 0 = it gets busier)
  turn_dens      starts in bars 4 and 8 against the other bars, % (100 = the same)
  drum_fill      kick + snare starts in the last half of bars 4 and 8 against their usual half bar, % (100 = no fill)
HOOK - the lead line as a melody (the top note at each start)
  hk_notes_bar   starts per bar            hk_range   lowest to highest, semitones     hk_register  median pitch
  hk_step        % of moves of 1-2 semitones    hk_leap  % of moves of 5+     hk_same  % repeated notes
  hk_up          % of the moves that go up
  hk_motif       % of three-move shapes that come back at least once (the line repeats its own figures)
  hk_rest_bars   bars of the 8 with no hook start
  hk_phrases     phrases in 8 bars (a phrase ends at a silence of a beat or more)
  hk_phrase_len  mean phrase length, beats           hk_gap  mean silence between phrases, beats
  hk_on_one      % of phrases that start on beat one       hk_pickup  % that start in the last beat of a bar
  hk_long_end    % of phrases whose last note is their longest
  hk_end_chord   % of phrases that end on a note of the chord sounding (root, 3rd or 5th)
  hk_call        how alike the rhythm of bars 3-4 is to bars 1-2, % (call and answer on one rhythm)
  hk_offbeat     % of starts on the off 16ths (the e and the a)
BASSLINE
  bs_notes_bar   starts per bar          bs_range  semitones          bs_len  mean note length, 16ths
  bs_on_one      % of bars with a bass start on beat one
  bs_root        % of bass starts on the root of the chord sounding     bs_fifth  on its fifth    bs_other  neither root, 3rd nor 5th
  bs_octave      % of moves that are an octave        bs_step  % of 1-2 semitones      bs_same  % repeated notes
  bs_offbeat     % of starts on the off 16ths         bs_8th_off  % on the off 8ths (the "and")
  bs_rest        % of the 16ths on which the bass is silent
  bs_approach    % of chord changes the bass walks into (a note 1-2 semitones from the new root, in the beat before)
FEEL - timing and loudness (a file with every note on the grid, or every note equally loud, gives None)
  swing          how much later the off 16ths start than the on ones, % of a 16th (pitched parts and hats)
  tm_bass .. tm_hstr  the part's mean distance from the grid, % of a 16th (above 0 = late)
  tm_spread      spread of all pitched starts around the grid, % of a 16th
  off_grid       % of pitched starts more than a tenth of a 16th off the grid
  vel_range      loud to soft (90th against 10th percentile) of the pitched notes, % of the loudest
  acc_beat       loudness of the starts on the beats against those between, % (100 = the same)
  acc_shared     % of a part's loudest quarter of starts that land with one of another part's loudest
REGISTERS
  rg_span        lowest to highest of the pitched notes (5th to 95th percentile), semitones
  rg_bass_gap    from the bass (its 75th percentile) up to the lowest other part (its 25th), semitones
  rg_kg_overlap  how much of the narrower of keys / guitar lies inside the other's range, %
  rg_ls_overlap  the same for hook / strings
  rg_top_changes how often another part takes over the top voice, per 8 bars
  rg_mid         parts sounding between G3 and C5, mean per 16th
  rg_low2        % of the 16ths with two parts or more sounding below C3
HARMONY IN TIME - chords are read from the notes per half bar (root + major / minor + 7th), the same way for both
  ch_changes     chord changes in the 8 bars        ch_distinct  different chords
  ch_minor       % of the half bars on a minor chord    ch_7th  % with a 7th sounding    ch_dom  % major with a flat 7th
  tone_lead, tone_bass, tone_hstr, tone_keys, tone_chank  % of the part's starts ON A BEAT that are root, 3rd or 5th
  colour         % of all pitched sounding time on a note that is not root, 3rd or 5th
  top_move_keys, top_move_hstr  how far the part's top note moves at a chord change, semitones (mean)
PLACEMENT - where each part sits and where in the bar it starts (added 2026-12-18, align-to-corpus plan stage 0; counted
per NOTE, like the viewer's heat maps, so a four-note chord counts four times)
  rng_<p>        the part's range, 5th to 95th percentile of its pitches, semitones   (p = bass keys chank lead hstr)
  med_<p>        its median pitch (MIDI note)             share_<p>  its share of all pitched starts, %
  beat_<p>       % of its starts on the beats (1st 16th of a beat)      and_<p>  on the "and" (3rd 16th of a beat)
  inb_<p>        % on the in-between 16ths (2nd and 4th of a beat)  -- beat + and + inb = 100
  kg_gap         distance between the median pitch of keys and of guitar, semitones
  low_share      % of the pitched starts below C2 (MIDI 36)
  str_b4, str_b8   % of the strings' starts that fall in bar 4 / in bar 8 (12.5 = even)
  cv_lead, cv_hstr  how uneven the part's starts per bar are: spread as % of the mean
  sn_last16      % of the snare's hits on the last 16th of a bar
"""
import statistics as st, collections

PIT = ['bass', 'keys', 'chank', 'lead', 'hstr']
GROUPS = {
    'shape': ['loop_bass', 'loop_keys', 'loop_chank', 'loop_lead', 'loop_hstr', 'loop_mean', 'rhythm_58', 'dev_b4', 'dev_b8',
              'dev_other', 'dev_at_turn', 'build', 'turn_dens', 'drum_fill'],
    'hook': ['hk_notes_bar', 'hk_range', 'hk_register', 'hk_step', 'hk_leap', 'hk_same', 'hk_up', 'hk_motif', 'hk_rest_bars',
             'hk_phrases', 'hk_phrase_len', 'hk_gap', 'hk_on_one', 'hk_pickup', 'hk_long_end', 'hk_end_chord', 'hk_call', 'hk_offbeat'],
    'bassline': ['bs_notes_bar', 'bs_range', 'bs_len', 'bs_on_one', 'bs_root', 'bs_fifth', 'bs_other', 'bs_octave', 'bs_step',
                 'bs_same', 'bs_offbeat', 'bs_8th_off', 'bs_rest', 'bs_approach'],
    'feel': ['swing', 'tm_bass', 'tm_keys', 'tm_chank', 'tm_lead', 'tm_hstr', 'tm_spread', 'off_grid', 'vel_range', 'acc_beat', 'acc_shared'],
    'registers': ['rg_span', 'rg_bass_gap', 'rg_kg_overlap', 'rg_ls_overlap', 'rg_top_changes', 'rg_mid', 'rg_low2'],
    'harmony': ['ch_changes', 'ch_distinct', 'ch_minor', 'ch_7th', 'ch_dom', 'tone_lead', 'tone_bass', 'tone_hstr', 'tone_keys',
                'tone_chank', 'colour', 'top_move_keys', 'top_move_hstr'],
    'placement': [f'{k}_{p}' for k in ('rng', 'med', 'share', 'beat', 'and', 'inb') for p in PIT]
                 + ['kg_gap', 'low_share', 'str_b4', 'str_b8', 'cv_lead', 'cv_hstr', 'sn_last16'],
}


def q(s): return min(127, max(0, int(round(s))))
def pct(a, b, least=4): return 100 * a / b if b >= least else None
def mean(v, least=1): return st.mean(v) if len(v) >= least else None
def jac(a, b): return 100 * len(a & b) / len(a | b) if a | b else None


def prep(g):
    N = [n for n in g['notes'] if 0 <= n[1] < 128]
    P = {p: sorted([n for n in N if n[0] == p], key=lambda n: (n[1], n[3])) for p in PIT + ['kick', 'snare', 'drums']}
    on = {p: {q(n[1]) for n in P[p]} for p in P}
    snd = {p: set() for p in PIT}
    for p in PIT:
        for n in P[p]:
            a = q(n[1]); snd[p].update(range(a, min(128, max(a + 1, int(round(n[1] + max(n[2], 0.5)))))))
    return N, P, on, snd


def line(L):
    """the top note at each start: [(grid step, pitch, length, exact step)]"""
    by = {}
    for n in L:
        s = q(n[1])
        if s not in by or n[3] > by[s][1]: by[s] = (s, n[3], n[2], n[1])
    return [by[s] for s in sorted(by)]


def chords(g):
    """the chord per half bar, read from the notes: [(root pc, 'maj' | 'min', has a 7th, is dominant) or None] x 16"""
    N = [n for n in g['notes'] if n[0] in PIT and n[1] < 128 and n[1] + max(n[2], .5) > 0]
    out = []
    for w in range(16):
        a, b = w * 8, w * 8 + 8; wt = [0.0] * 12; bw = [0.0] * 12
        for n in N:
            ov = min(b, n[1] + max(n[2], .5)) - max(a, n[1])
            if ov <= 0: continue
            wt[n[3] % 12] += ov * (2 if n[0] == 'bass' else 1)
            if n[0] == 'bass': bw[n[3] % 12] += ov
        tot = sum(wt)
        if tot < 2: out.append(None); continue
        best = None
        for r in range(12):
            for ql, third, other in (('maj', 4, 3), ('min', 3, 4)):
                s = wt[r] + 0.8 * wt[(r + third) % 12] + 0.6 * wt[(r + 7) % 12] - 0.5 * wt[(r + other) % 12] + 1.0 * bw[r]
                if best is None or s > best[0]: best = (s, r, ql)
        _, r, ql = best
        m7, M7 = wt[(r + 10) % 12], wt[(r + 11) % 12]
        has7 = max(m7, M7) > 0.06 * tot
        out.append((r, ql, has7, ql == 'maj' and m7 > 0.06 * tot and m7 >= M7))
    return out


def _loop(steps):
    """shortest block of 1, 2, 4 bars whose rhythm repeats through the 8 bars (8 = none does)"""
    if len(steps) < 4: return None
    for L in (1, 2, 4):
        blocks = [frozenset(s - b * 16 * L for s in steps if b * 16 * L <= s < (b + 1) * 16 * L) for b in range(8 // L)]
        sims = [jac(set(blocks[i]), set(blocks[i + 1])) for i in range(len(blocks) - 1)]
        sims = [x for x in sims if x is not None]
        if sims and st.mean(sims) >= 80: return L
    return 8


def measure(g):
    N, P, on, snd = prep(g)
    here = [p for p in PIT if P[p]]
    if len(here) < 2: return {}
    r = {}
    ch = chords(g)
    chord_at = lambda s: ch[min(15, int(s) // 8)]
    triad = lambda c: {c[0], (c[0] + (4 if c[1] == 'maj' else 3)) % 12, (c[0] + 7) % 12}

    # ---- shape
    loops = {}
    for p in PIT:
        loops[p] = _loop(on[p]); r['loop_' + p] = loops[p]
    r['loop_mean'] = mean([v for v in loops.values() if v])
    sims = [jac({s for s in on[p] if s < 64}, {s - 64 for s in on[p] if s >= 64}) for p in here]
    r['rhythm_58'] = mean([x for x in sims if x is not None])
    dev = collections.Counter(); devtot = 0
    for p in here:
        bars = [frozenset(s - b * 16 for s in on[p] if b * 16 <= s < b * 16 + 16) for b in range(8)]
        usual = collections.Counter(bars).most_common(1)[0][0]
        for b in range(8):
            if bars[b] != usual: dev[b] += 1; devtot += 1
    r['dev_b4'] = 100 * dev[3] / len(here); r['dev_b8'] = 100 * dev[7] / len(here)
    r['dev_other'] = 100 * st.mean(dev[b] for b in (0, 1, 2, 4, 5, 6)) / len(here)
    r['dev_at_turn'] = pct(dev[3] + dev[7], devtot, 3)
    per = [sum(1 for p in here for s in on[p] if s // 16 == b) for b in range(8)]
    mb = st.mean(per)
    if mb:
        xs = list(range(8)); mx = 3.5
        r['build'] = 100 * sum((x - mx) * (y - mb) for x, y in zip(xs, per)) / sum((x - mx) ** 2 for x in xs) / mb
        oth = st.mean(per[b] for b in (0, 1, 2, 4, 5, 6))
        r['turn_dens'] = 100 * st.mean((per[3], per[7])) / oth if oth else None
    dr = sorted(on['kick'] | on['snare'])
    if len(dr) >= 16:
        half = [sum(1 for s in dr if h * 8 <= s < h * 8 + 8) for h in range(16)]
        usual = st.mean(half[h] for h in range(16) if h not in (7, 15))
        r['drum_fill'] = 100 * st.mean((half[7], half[15])) / usual if usual else None

    # ---- hook
    H = line(P['lead'])
    if len(H) >= 6:
        pit = [h[1] for h in H]; mv = [b - a for a, b in zip(pit, pit[1:])]
        r['hk_notes_bar'] = len(H) / 8; r['hk_range'] = max(pit) - min(pit); r['hk_register'] = st.median(pit)
        r['hk_step'] = pct(sum(1 <= abs(m) <= 2 for m in mv), len(mv)); r['hk_leap'] = pct(sum(abs(m) >= 5 for m in mv), len(mv))
        r['hk_same'] = pct(sum(m == 0 for m in mv), len(mv))
        mov = [m for m in mv if m]; r['hk_up'] = pct(sum(m > 0 for m in mov), len(mov))
        tri = [tuple(mv[i:i + 3]) for i in range(len(mv) - 2)]; c3 = collections.Counter(tri)
        r['hk_motif'] = pct(sum(c3[t] >= 2 for t in tri), len(tri))
        r['hk_rest_bars'] = sum(1 for b in range(8) if not any(h[0] // 16 == b for h in H))
        ph = [[H[0]]]
        for a, b in zip(H, H[1:]):
            if b[3] - (a[3] + max(a[2], .5)) >= 4: ph.append([b])
            else: ph[-1].append(b)
        r['hk_phrases'] = len(ph)
        r['hk_phrase_len'] = st.mean((x[-1][3] + max(x[-1][2], .5) - x[0][3]) / 4 for x in ph)
        gaps = [(b[0][3] - (a[-1][3] + max(a[-1][2], .5))) / 4 for a, b in zip(ph, ph[1:])]
        r['hk_gap'] = mean(gaps)
        r['hk_on_one'] = pct(sum(x[0][0] % 16 == 0 for x in ph), len(ph), 2)
        r['hk_pickup'] = pct(sum(x[0][0] % 16 >= 12 for x in ph), len(ph), 2)
        multi = [x for x in ph if len(x) >= 2]
        r['hk_long_end'] = pct(sum(x[-1][2] >= max(n[2] for n in x) for x in multi), len(multi), 2)
        ends = [(x[-1][1] % 12, chord_at(x[-1][0])) for x in ph]
        ends = [(pc, c) for pc, c in ends if c]
        r['hk_end_chord'] = pct(sum(pc in triad(c) for pc, c in ends), len(ends), 2)
        r['hk_call'] = mean([x for x in (jac({h[0] - o for h in H if o <= h[0] < o + 32}, {h[0] - o - 32 for h in H if o + 32 <= h[0] < o + 64}) for o in (0, 64)) if x is not None])
        r['hk_offbeat'] = pct(sum(h[0] % 2 == 1 for h in H), len(H))

    # ---- bassline
    B = line(P['bass'])
    if len(B) >= 6:
        pit = [b[1] for b in B]; mv = [y - x for x, y in zip(pit, pit[1:])]
        r['bs_notes_bar'] = len(B) / 8; r['bs_range'] = max(pit) - min(pit); r['bs_len'] = st.mean(max(b[2], .25) for b in B)
        r['bs_on_one'] = 100 * sum(1 for bar in range(8) if bar * 16 in on['bass']) / 8
        cs = [(b[1] % 12, chord_at(b[0])) for b in B]; cs = [(pc, c) for pc, c in cs if c]
        r['bs_root'] = pct(sum(pc == c[0] for pc, c in cs), len(cs)); r['bs_fifth'] = pct(sum(pc == (c[0] + 7) % 12 for pc, c in cs), len(cs))
        r['bs_other'] = pct(sum(pc not in triad(c) for pc, c in cs), len(cs))
        r['bs_octave'] = pct(sum(abs(m) == 12 for m in mv), len(mv)); r['bs_step'] = pct(sum(1 <= abs(m) <= 2 for m in mv), len(mv))
        r['bs_same'] = pct(sum(m == 0 for m in mv), len(mv))
        r['bs_offbeat'] = pct(sum(b[0] % 2 == 1 for b in B), len(B)); r['bs_8th_off'] = pct(sum(b[0] % 4 == 2 for b in B), len(B))
        r['bs_rest'] = 100 * sum(1 for s in range(128) if s not in snd['bass']) / 128
        chg = [w * 8 for w in range(1, 16) if ch[w] and ch[w - 1] and ch[w][:2] != ch[w - 1][:2]]
        if len(chg) >= 2:
            ap = 0
            for s in chg:
                root = ch[s // 8][0]
                if any(s - 4 <= b[0] < s and min((b[1] - root) % 12, (root - b[1]) % 12) in (1, 2) for b in B): ap += 1
            r['bs_approach'] = 100 * ap / len(chg)

    # ---- feel
    off = {p: [n[1] - round(n[1]) for n in P[p]] for p in PIT + ['drums', 'kick']}
    allp = [x for p in PIT for x in off[p]]
    if allp and any(abs(x) > 0.02 for x in allp):
        ev = [n[1] - round(n[1]) for p in PIT + ['drums'] for n in P[p] if int(round(n[1])) % 2 == 0]
        od = [n[1] - round(n[1]) for p in PIT + ['drums'] for n in P[p] if int(round(n[1])) % 2 == 1]
        if len(ev) >= 8 and len(od) >= 8: r['swing'] = 100 * (st.mean(od) - st.mean(ev))
        for p in PIT:
            if len(off[p]) >= 6: r['tm_' + p] = 100 * st.mean(off[p])
        r['tm_spread'] = 100 * st.pstdev(allp); r['off_grid'] = 100 * sum(abs(x) > 0.1 for x in allp) / len(allp)
    V = [(p, q(n[1]), n[4]) for p in PIT for n in P[p] if n[4] is not None]
    vs = sorted(v for _, _, v in V)
    if len(vs) >= 20 and vs[-1] > vs[0] + 1e-6:
        p10, p90 = vs[int(.1 * len(vs))], vs[int(.9 * len(vs))]
        r['vel_range'] = 100 * (p90 - p10) / vs[-1]
        bt = [v for _, s, v in V if s % 4 == 0]; ob = [v for _, s, v in V if s % 4]
        if len(bt) >= 6 and len(ob) >= 6: r['acc_beat'] = 100 * st.mean(bt) / st.mean(ob)
        loud = {}
        for p in here:
            L = sorted((v, s) for pp, s, v in V if pp == p)
            if len(L) >= 8 and L[-1][0] > L[0][0]: loud[p] = {s for v, s in L[-max(2, len(L) // 4):]}
        if len(loud) >= 2:
            tot = sum(len(x) for x in loud.values()); sh = sum(1 for p in loud for s in loud[p] if any(s in loud[o] for o in loud if o != p))
            r['acc_shared'] = 100 * sh / tot

    # ---- registers
    allm = sorted(n[3] for p in PIT for n in P[p])
    r['rg_span'] = allm[int(.95 * (len(allm) - 1))] - allm[int(.05 * (len(allm) - 1))]
    pc = lambda p, f: sorted(n[3] for n in P[p])[int(f * (len(P[p]) - 1))]
    if P['bass'] and len(here) > 1: r['rg_bass_gap'] = min(pc(p, .25) for p in here if p != 'bass') - pc('bass', .75)
    def overlap(a, b):
        if len(P[a]) < 4 or len(P[b]) < 4: return None
        a0, a1, b0, b1 = pc(a, .1), pc(a, .9), pc(b, .1), pc(b, .9)
        return 100 * max(0, min(a1, b1) - max(a0, b0) + 1) / (min(a1 - a0, b1 - b0) + 1)
    r['rg_kg_overlap'] = overlap('keys', 'chank'); r['rg_ls_overlap'] = overlap('lead', 'hstr')
    top = []
    for s in range(128):
        best = None
        for p in here:
            for n in P[p]:
                if q(n[1]) <= s < max(q(n[1]) + 1, int(round(n[1] + max(n[2], .5)))) and (best is None or n[3] > best[0]): best = (n[3], p)
        if best and (not top or top[-1] != best[1]): top.append(best[1])
    r['rg_top_changes'] = max(0, len(top) - 1)
    mid = lambda p, s: any(55 <= n[3] <= 72 and q(n[1]) <= s < max(q(n[1]) + 1, int(round(n[1] + max(n[2], .5)))) for n in P[p])
    low = lambda p, s: any(n[3] < 48 and q(n[1]) <= s < max(q(n[1]) + 1, int(round(n[1] + max(n[2], .5)))) for n in P[p])
    r['rg_mid'] = st.mean(sum(mid(p, s) for p in here) for s in range(0, 128, 2))
    r['rg_low2'] = 100 * st.mean(sum(low(p, s) for p in here) >= 2 for s in range(0, 128, 2))

    # ---- harmony
    C = [c for c in ch if c]
    if len(C) >= 8:
        r['ch_changes'] = sum(1 for w in range(1, 16) if ch[w] and ch[w - 1] and ch[w][:2] != ch[w - 1][:2])
        r['ch_distinct'] = len({c[:2] for c in C})
        r['ch_minor'] = 100 * sum(c[1] == 'min' for c in C) / len(C); r['ch_7th'] = 100 * sum(c[2] for c in C) / len(C)
        r['ch_dom'] = 100 * sum(c[3] for c in C) / len(C)
        for p in PIT:
            L = [(n[3] % 12, chord_at(q(n[1]))) for n in P[p] if q(n[1]) % 4 == 0]; L = [(x, c) for x, c in L if c]
            r['tone_' + p] = pct(sum(x in triad(c) for x, c in L), len(L), 6)
        tt = ct = 0.0
        for p in PIT:
            for n in P[p]:
                c = chord_at(q(n[1]))
                if c: d = max(n[2], .5); tt += d; ct += d * (n[3] % 12 not in triad(c))
        r['colour'] = 100 * ct / tt if tt else None
        for p in ('keys', 'hstr'):
            mvs = []
            for w in range(1, 16):
                if not (ch[w] and ch[w - 1]) or ch[w][:2] == ch[w - 1][:2]: continue
                a = [n[3] for n in P[p] if (w - 1) * 8 <= q(n[1]) < w * 8]; b = [n[3] for n in P[p] if w * 8 <= q(n[1]) < w * 8 + 8]
                if a and b: mvs.append(abs(max(b) - max(a)))
            r['top_move_' + p] = mean(mvs, 2)

    # ---- placement (stage 0 of docs/archive/reports/align-to-corpus-plan.md)
    tot_n = sum(len(P[p]) for p in PIT)
    for p in PIT:
        L = P[p]
        if len(L) < 6: continue
        ms = sorted(n[3] for n in L); sx = [q(n[1]) for n in L]
        r['rng_' + p] = ms[int(.95 * (len(ms) - 1))] - ms[int(.05 * (len(ms) - 1))]
        r['med_' + p] = st.median(ms); r['share_' + p] = 100 * len(L) / tot_n
        r['beat_' + p] = 100 * sum(x % 4 == 0 for x in sx) / len(sx)
        r['and_' + p] = 100 * sum(x % 4 == 2 for x in sx) / len(sx)
        r['inb_' + p] = 100 * sum(x % 2 == 1 for x in sx) / len(sx)
    if 'med_keys' in r and 'med_chank' in r: r['kg_gap'] = abs(r['med_keys'] - r['med_chank'])
    pn = [n for p in PIT for n in P[p]]
    if len(pn) >= 20: r['low_share'] = 100 * sum(n[3] < 36 for n in pn) / len(pn)
    if len(P['hstr']) >= 8:
        r['str_b4'] = 100 * sum(q(n[1]) // 16 == 3 for n in P['hstr']) / len(P['hstr'])
        r['str_b8'] = 100 * sum(q(n[1]) // 16 == 7 for n in P['hstr']) / len(P['hstr'])
    for p in ('lead', 'hstr'):
        if len(P[p]) >= 8:
            bars = [sum(1 for n in P[p] if q(n[1]) // 16 == b) for b in range(8)]
            r['cv_' + p] = 100 * st.pstdev(bars) / st.mean(bars)
    if len(P['snare']) >= 8: r['sn_last16'] = 100 * sum(q(n[1]) % 16 == 15 for n in P['snare']) / len(P['snare'])
    return r
