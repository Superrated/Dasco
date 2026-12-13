#!/usr/bin/env python3
"""TASTE CHECK — what the clash count cannot see (2026-12-13).

The clash count only looks for half-steps sounding together. Wim's "off key"
groove (levels-peak-b, v1.782) scored 0 rubs yet sounded wrong: a chromatic
progression (F9-Fm9-C9-G9 in C mixolydian) under a hook that bounced on the
bare A-Eb tritone. This check measures exactly those things, per groove:

  borrowed  share of bars whose harmony (keys + guitar + strings + bass)
            plays 2+ pitch classes outside the song's scale
  harm_out  share of harmony notes outside the scale
  tritone   hook moves of exactly 6 semitones, per 4 bars (top line)
  leaps     share of hook moves bigger than a 5th that are not octaves
  hook_out  share of hook notes outside the scale

A groove is FLAGGED when the harmony is mostly borrowed AND the hook is
unsettled (tritones or awkward leaps), or when either side is extreme.
It flags suspects for ears; it does not judge taste. Thresholds are first
guesses to be checked against Wim's verdicts — if ears and this check
disagree, the check loses (metric rule, HANDOFF).

Input: a RENDER 50 json (render-node.js / pinned-probe.py output).
  python3 taste.py out.json            -> table + flagged list
  python3 taste.py out.json --json x   -> also write per-groove numbers
"""
import json, sys, collections

HARM = ('keys', 'chank', 'hstr', 'bass')
SCALES = {  # fallback if a render has no scale pitch classes
    'ionian': [0, 2, 4, 5, 7, 9, 11], 'dorian': [0, 2, 3, 5, 7, 9, 10], 'phrygian': [0, 1, 3, 5, 7, 8, 10],
    'lydian': [0, 2, 4, 6, 7, 9, 11], 'mixolydian': [0, 2, 4, 5, 7, 9, 10], 'aeolian': [0, 2, 3, 5, 7, 8, 10],
    'harmonic': [0, 2, 3, 5, 7, 8, 11], 'melodic': [0, 2, 3, 5, 7, 9, 11], 'penta': [0, 3, 5, 7, 10],
    'blues': [0, 3, 5, 6, 7, 10], 'majpenta': [0, 2, 4, 7, 9]}


def scale_of(meta):
    if meta.get('sc'): return set(meta['sc'])
    s = SCALES.get(meta.get('scale'), SCALES['aeolian'])
    return {(p + meta.get('key', 0)) % 12 for p in s}


def taste(meta, ev):
    """ev: [part, step, midi, ...] with step in 16ths from the loop start."""
    sc = scale_of(meta)
    bars = collections.defaultdict(set); hn = ho = 0
    for e in ev:
        if e[0] in HARM and 0 <= e[1] < 128:
            pc = e[2] % 12; bars[int(e[1] // 16)].add(pc); hn += 1; ho += pc not in sc
    nb = max(1, len(bars))
    borrowed = sum(1 for b in bars.values() if len(b - sc) >= 2) / nb
    hook = sorted([e for e in ev if e[0] == 'lead' and 0 <= e[1] < 128], key=lambda e: (e[1], -e[2]))
    top, seen = [], set()
    for e in hook:
        k = round(e[1], 1)
        if k not in seen: seen.add(k); top.append(e[2])
    iv = [abs(b - a) for a, b in zip(top, top[1:]) if b != a]
    tritone = sum(1 for x in iv if x == 6) / 2  # 8 bars -> per 4 bars
    leaps = sum(1 for x in iv if x > 7 and x != 12) / max(1, len(iv))
    hook_out = sum(1 for e in hook if e[2] % 12 not in sc) / max(1, len(hook))
    why = []
    if borrowed >= .5 and (tritone >= 1.5 or leaps >= .3): why.append('borrowed harmony under an unsettled hook')
    if borrowed >= .75: why.append('most bars borrow notes from outside the key')
    if tritone >= 3: why.append('hook keeps jumping a tritone')
    if leaps >= .45: why.append('hook mostly leaps')
    if hook_out >= .3: why.append('hook mostly outside the key')
    return dict(borrowed=round(borrowed, 2), harm_out=round(ho / max(1, hn), 2), tritone=round(tritone, 1),
                leaps=round(leaps, 2), hook_out=round(hook_out, 2), flag=why)


def from_render(g):
    t0, d = g['t0'], g['d']
    return [[e[0], (e[1] - t0) / d, e[2]] for e in g['ev']]


if __name__ == '__main__':
    d = json.load(open(sys.argv[1])); rows = []
    for g in d['grooves']:
        r = taste(g['meta'], from_render(g)); r['i'] = g['i']; r['cards'] = g['cards']; rows.append(r)
    print(f"{d.get('version')}: {len(rows)} grooves, {sum(1 for r in rows if r['flag'])} flagged")
    for k in ('borrowed', 'harm_out', 'tritone', 'leaps', 'hook_out'):
        v = sorted(r[k] for r in rows); print(f"  {k:9s} median {v[len(v)//2]}  p90 {v[int(len(v)*.9)]}")
    for r in rows:
        if r['flag']: print(f"  #{r['i']:>2} {r['cards'].get('lead','?'):18s} {r['cards'].get('keys','?'):22s} {'; '.join(r['flag'])}")
    if '--json' in sys.argv: json.dump(rows, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
