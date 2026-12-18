#!/usr/bin/env python3
"""INTERPLAY BETWEEN PARTS (2026-12-18, Wim: "the interplay between parts. Go wild") - who starts when, who answers
whom, who lands together. Notes only, on the 16th grid (an onset is rounded to its nearest 16th, so swing and pushes
of under half a step do not count as apart). Rows as deal.mjs / notes.mjs write them:
[part, step, len, midi, vel, chordIndex, chordPcs]; parts bass keys chank lead hstr + kick snare.

    measure(g) -> {name: number or None}      events(g) -> [(step, kind, text)]      grid(g, b0, b1) -> text lines

look.py shows these with --set=interplay; the bands live in refs.json (set "interplay": Wim's 4 stars / 2 stars or
fewer / dealt; no records band yet, the corpus is not in this repo; no limits, so nothing here raises a flag).
A measure with fewer than a handful of events in a groove is None, not 0.

THE RHYTHM SECTION
  bass_on_kick    % of bass starts that fall on a kick
  comp_on_kick    % of keys + guitar starts that fall on a kick
THE WEAVE (do the parts start together or take turns)
  gtr_bass_same   % of guitar starts that fall on a bass start
  keys_gtr_same   % of keys starts that fall on a guitar start
  hook_bass_same  % of hook starts that fall on a bass start
  lone            % of the 16ths with a start where only ONE pitched part starts (parts taking turns)
  pile3           % of those 16ths where three or more pitched parts start at once
  cover           % of all 16ths on which some pitched part starts (how full the combined rhythm is)
  push_shared     % of the pushed 16ths (the last 16th before a beat) with a start that two or more parts share
SPACE
  sounding        pitched parts sounding per 16th, on average
  wall            % of 16ths on which every pitched part of the groove sounds
  thin            % of 16ths on which two parts or fewer sound
  density         pitched notes per bar (records' peaks: about 42-55, music guide 6.6)
THE HOOK AND ITS ANSWERS
  hook_gap_fill   where keys, guitar and strings start: 50 = no matter whether the hook sounds, above 50 = more in
                  the hook's gaps (they answer), below 50 = more on top of it
  hs_ontop        % of strings starts that land inside a sounding hook note (not on its start)
  hs_answer       % of strings starts that land while the hook is silent
  hs_turns        hand-overs between hook alone and strings alone, per 8 bars
  hs_thirds       % of the 16ths where hook and strings sound together a third or a sixth apart
  hb_contrary     when hook and bass both move at once: % of those moves in opposite directions
THE CHORDS AND THE PHRASE
  change_hit      at a chord change: % of the pitched parts that start a note right on it
  repeat_58       how alike bars 5-8 are to bars 1-4, % (same notes on the same 16ths), mean over the parts
  end_owners      how many parts play a new rhythm in the last half bar of bar 4 or bar 8 (a fill)
  bar_shape       how much the number of starts differs from bar to bar (spread as % of the mean; 0 = every bar alike)
"""
import statistics as st

PIT = ['bass', 'keys', 'chank', 'lead', 'hstr']
SHORT = {'bass': 'bass', 'keys': 'keys', 'chank': 'guitar', 'lead': 'hook', 'hstr': 'strings'}
KEYS = ['bass_on_kick', 'comp_on_kick', 'gtr_bass_same', 'keys_gtr_same', 'hook_bass_same', 'lone', 'pile3', 'cover',
        'push_shared', 'sounding', 'wall', 'thin', 'density', 'hook_gap_fill', 'hs_ontop', 'hs_answer', 'hs_turns',
        'hs_thirds', 'hb_contrary', 'change_hit', 'repeat_58', 'end_owners', 'bar_shape']


def q(s): return min(127, max(0, int(round(s))))


def _prep(g):
    N = [n for n in g['notes'] if 0 <= n[1] < 128]
    P = {p: [n for n in N if n[0] == p] for p in PIT}
    on = {p: {q(n[1]) for n in P[p]} for p in PIT}
    snd = {p: set() for p in PIT}
    for p in PIT:
        for n in P[p]:
            a = q(n[1]); b = max(a + 1, int(round(n[1] + max(n[2], 0.5))))
            snd[p].update(range(a, min(128, b)))
    kick = {q(n[1]) for n in N if n[0] == 'kick'}
    snare = {q(n[1]) for n in N if n[0] == 'snare'}
    return N, P, on, snd, kick, snare


def _pct(a, b, least=4): return 100 * a / b if b >= least else None


def _changes(P):
    """steps where the chord under the band changes (from the chord index the notes carry), step 0 included"""
    at = {}
    for p in PIT:
        for n in P[p]:
            if n[5] is not None: at.setdefault(q(n[1]), n[5])
    out = []; last = None
    for s in range(128):
        if s in at and at[s] != last:
            if last is not None or s == 0: out.append(s)
            last = at[s]
    return out


def measure(g):
    N, P, on, snd, kick, snare = _prep(g)
    here = [p for p in PIT if P[p]]
    if len(here) < 2: return {}
    r = {}
    both = lambda a, b: len(on[a] & on[b])
    r['bass_on_kick'] = _pct(len(on['bass'] & kick), len(on['bass'])) if kick else None
    comp = [s for p in ('keys', 'chank') for s in on[p]]
    r['comp_on_kick'] = _pct(sum(s in kick for s in comp), len(comp)) if kick else None
    r['gtr_bass_same'] = _pct(both('chank', 'bass'), len(on['chank'])) if on['bass'] else None
    r['keys_gtr_same'] = _pct(both('keys', 'chank'), len(on['keys'])) if on['chank'] else None
    r['hook_bass_same'] = _pct(both('lead', 'bass'), len(on['lead'])) if on['bass'] else None
    starts = {s: [p for p in here if s in on[p]] for s in range(128)}
    used = [s for s in starts if starts[s]]
    r['lone'] = _pct(sum(len(starts[s]) == 1 for s in used), len(used))
    r['pile3'] = _pct(sum(len(starts[s]) >= 3 for s in used), len(used))
    r['cover'] = 100 * len(used) / 128
    push = [s for s in used if s % 4 == 3]
    r['push_shared'] = _pct(sum(len(starts[s]) >= 2 for s in push), len(push))
    cnt = [sum(s in snd[p] for p in here) for s in range(128)]
    r['sounding'] = st.mean(cnt)
    r['wall'] = 100 * sum(c == len(here) for c in cnt) / 128
    r['thin'] = 100 * sum(c <= 2 for c in cnt) / 128
    r['density'] = sum(len(P[p]) for p in PIT) / 8
    H = snd['lead']
    if P['lead']:
        gap = [s for s in range(128) if s not in H]
        oth = [s for p in ('keys', 'chank', 'hstr') for s in on[p]]
        if len(gap) >= 8 and len(H) >= 8 and len(oth) >= 8:
            dg = sum(s not in H for s in oth) / len(gap); do = sum(s in H for s in oth) / len(H)
            r['hook_gap_fill'] = 100 * dg / (dg + do) if dg + do else None
    if P['lead'] and P['hstr']:
        S = sorted(on['hstr'])
        r['hs_ontop'] = _pct(sum(s in H and s not in on['lead'] for s in S), len(S))
        r['hs_answer'] = _pct(sum(s not in H for s in S), len(S))
        seq = []
        for s in range(128):
            x = 'h' if s in H and s not in snd['hstr'] else 's' if s in snd['hstr'] and s not in H else None
            if x and (not seq or seq[-1] != x): seq.append(x)
        r['hs_turns'] = max(0, len(seq) - 1)
        tog = [(h[3], x[3]) for s in sorted(H & snd['hstr'])
               for h in P['lead'] if q(h[1]) <= s < max(q(h[1]) + 1, int(round(h[1] + max(h[2], .5))))
               for x in P['hstr'] if q(x[1]) <= s < max(q(x[1]) + 1, int(round(x[1] + max(x[2], .5))))]
        r['hs_thirds'] = _pct(sum(abs(a - b) % 12 in (3, 4, 8, 9) for a, b in tog), len(tog), 8)
    if P['lead'] and P['bass']:
        top = lambda L: {s: max(n[3] for n in L if q(n[1]) == s) for s in {q(n[1]) for n in L}}
        th, tb = top(P['lead']), top(P['bass']); sh, sb = sorted(th), sorted(tb)
        prev = lambda order, t, s: next((t[x] for x in reversed(order) if x < s), None)
        mv = []
        for s in sorted(set(th) & set(tb)):
            ph, pb = prev(sh, th, s), prev(sb, tb, s)
            if ph is None or pb is None or th[s] == ph or tb[s] == pb: continue
            mv.append((th[s] > ph) != (tb[s] > pb))
        r['hb_contrary'] = _pct(sum(mv), len(mv), 4)
    ch = _changes(P)
    if ch: r['change_hit'] = st.mean(100 * sum(c in on[p] for p in here) / len(here) for c in ch)
    sim = []
    for p in here:
        A = {(q(n[1]), n[3]) for n in P[p] if n[1] < 63.5}; B = {(q(n[1]) - 64, n[3]) for n in P[p] if n[1] >= 63.5}
        if A | B: sim.append(100 * len(A & B) / len(A | B))
    r['repeat_58'] = st.mean(sim) if sim else None
    r['end_owners'] = len(_fills(P))
    bars = [sum(1 for s in used if s // 16 == b for _ in starts[s]) for b in range(8)]
    r['bar_shape'] = 100 * st.pstdev(bars) / st.mean(bars) if st.mean(bars) else None
    return r


def _fills(P):
    """parts that play something new in the last half bar of bar 4 or bar 8: two or more starts there that the same
    half bar of the three bars before does not have (the rhythm only: a 16th none of those bars starts a note on)"""
    out = []
    for p in PIT:
        new = 0
        for end in (48, 112):   # bar 4, bar 8 start
            cell = lambda b0: {q(n[1]) - b0 for n in P[p] if b0 + 8 <= q(n[1]) < b0 + 16}
            seen = cell(end - 16) | cell(end - 32) | cell(end - 48)
            new += len(cell(end) - seen)
        if new >= 2: out.append(p)
    return out


def events(g):
    """located interplay events for the fault list: pile-ups, strings on top of the hook, phrase-end fills"""
    N, P, on, snd, kick, snare = _prep(g)
    here = [p for p in PIT if P[p]]; out = []
    for s in range(128):
        L = [p for p in here if s in on[p]]
        if len(L) >= 4: out.append((s, 'pile-up', ' + '.join(SHORT[p] for p in L) + ' start together'))
        if s in on['hstr'] and s in snd['lead'] and s not in on['lead']:
            out.append((s, 'on top', 'strings start inside a hook note'))
    for p in _fills(P): out.append((56, 'fill', f"{SHORT[p]} plays something new at the end of bar 4 or 8"))
    return out


def grid(g, b0=1, b1=8):
    """who starts when: one row per part, x = a start on that 16th, - = still sounding"""
    N, P, on, snd, kick, snare = _prep(g)
    s0, s1 = (b0 - 1) * 16, b1 * 16
    row = lambda cells: ''.join(('|' if s % 16 == 0 else '') + cells.get(s, '.' if s % 4 == 0 else ' ') for s in range(s0, s1))
    out = ['        ' + ''.join(('|' + str(s // 16 + 1).ljust(16)) for s in range(s0, s1, 16))]
    out.append(f"{'kick':<8}" + row({s: 'x' for s in kick}))
    out.append(f"{'snare':<8}" + row({s: 'x' for s in snare}))
    for p in PIT:
        if not P[p]: continue
        c = {s: '-' for s in snd[p]}; c.update({s: 'x' for s in on[p]})
        out.append(f"{SHORT[p]:<8}" + row(c))
    n = {s: sum(s in on[p] for p in PIT) for s in range(128)}
    out.append(f"{'starts':<8}" + row({s: str(n[s]) for s in n if n[s]}))
    return out
