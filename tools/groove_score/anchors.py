"""Anchor grooves for calibrating the scale: GREAT (written by the research doc's rules), MEDIOCRE (correct but bland), BROKEN.
Notes: [part, time, midi, len, vel]. A minor / A Dorian at 120 BPM, 8 bars."""
import random
bpm = 120; st = 60 / bpm / 4
A = 45  # A2


def put(ev, part, bar_steps, pitch, ln=0.1, vel=0.8, bars=range(8)):
    for b in bars:
        for s in bar_steps(b) if callable(bar_steps) else bar_steps:
            ev.append([part, (b * 16 + s) * st, pitch(b, s) if callable(pitch) else pitch, ln, vel(b, s) if callable(vel) else vel])


def drums_disco(ev, fills=True):
    put(ev, 'drums', [0, 4, 8, 12], 36, vel=1)
    put(ev, 'drums', [4, 12], 39, vel=0.9)
    put(ev, 'drums', [0, 4, 8, 12], 42, vel=0.5)  # closed on the beats
    put(ev, 'drums', [2, 6, 10, 14], 46, vel=0.8)  # open on the offbeats
    if fills:
        put(ev, 'drums', [13, 14, 15], 47, vel=0.8, bars=[3, 7])  # tom fill ends of 4-bar phrases
        put(ev, 'drums', [15], 46, vel=0.9, bars=[1, 5])
    put(ev, 'perc', [3, 7, 11, 15], 63, vel=0.5)


CHORDS = [[57, 60, 64, 67], [55, 59, 62, 65], [53, 57, 60, 64], [55, 59, 62, 65]]  # Am7 G7 Fmaj7 G7-ish, close voiced
ROOT = [45, 43, 41, 43]


def great_philly():
    ev = []; drums_disco(ev)
    # bass: 2-bar question + answer, root on the kick, octave in the gaps, a third and an approach note (DOC rules)
    q = [(0, 0), (3, 12), (6, 0), (8, 0), (11, 12), (14, 3)]
    a = [(0, 0), (3, 12), (6, 0), (8, 0), (10, 7), (14, -1)]
    for b in range(8):
        for s, iv in (q if b % 2 == 0 else a):
            r = ROOT[b % 4]
            ln = 0.25 if s in (0, 8) else 0.1
            ev.append(['bass', (b * 16 + s) * st, r + iv, ln, 1 if s in (0, 8) else 0.6])
    # chords: offbeat 16th stabs, voice-led, a push into the next chord
    for b in range(8):
        for s in (2, 7, 10, 15):
            c = CHORDS[(b + (1 if s == 15 else 0)) % 4]
            for m in c: ev.append(['keys', (b * 16 + s) * st, m, 0.12, 0.8])
    # guitar: 16th chank, accents on the off 8ths, muted elsewhere
    for b in range(8):
        for s in range(16):
            ln = 0.22 if s in (6, 14) else 0.07
            ev.append(['chank', (b * 16 + s) * st, 64 + (s % 2), ln, 1 if s in (6, 14) else 0.5])
    # hook: one-bar motif, 3 notes after the beat, answered with one changed note every 2 bars
    for b in range(8):
        ph = [(1, 76), (3, 79), (9, 81)] if b % 2 == 0 else [(1, 76), (3, 79), (9, 84 if b % 4 == 3 else 79)]
        for s, m in ph: ev.append(['lead', (b * 16 + s) * st, m, 0.15, 0.9])
    return ev


def great_munich():
    ev = []; drums_disco(ev)
    # sequencer bass in 8ths: root - octave, transposing as one shape, a passing third every 2nd bar
    for b in range(8):
        r = ROOT[b % 4]
        for s in range(0, 16, 2):
            iv = 12 if s % 4 == 2 else 0
            if b % 2 == 1 and s == 14: iv = 3
            ev.append(['bass', (b * 16 + s) * st, r + iv, 0.1 if iv else 0.2, 0.9 if iv == 0 else 0.6])
    for b in range(8):
        for s in (6, 14):
            for m in CHORDS[b % 4]: ev.append(['keys', (b * 16 + s) * st, m, 0.3, 0.7])
    for b in range(8):
        motif = [(1, 72), (5, 76), (7, 79), (13, 76)] if b % 2 == 0 else [(1, 72), (5, 76), (7, 81), (13, 79)]
        for s, m in motif: ev.append(['lead', (b * 16 + s) * st, m, 0.12, 0.9])
    for b in range(8):
        for s in (3, 7, 11, 15): ev.append(['chank', (b * 16 + s) * st, 64, 0.07, 0.6])
    return ev


def great_filter():
    ev = []; drums_disco(ev)
    for b in range(8):
        r = ROOT[b % 2 * 2]
        for s, iv, ln in ((1, 0, 0.25), (6, 0, 0.1), (9, 0, 0.25), (11, 3, 0.1), (14, 7, 0.1)):
            if b % 2 == 1 and s == 14: iv = 12
            ev.append(['bass', (b * 16 + s) * st, r + iv, ln, 0.9])
    for b in range(8):
        for s in (2, 5, 10, 13):
            for m in CHORDS[(b // 2) % 2 * 2]: ev.append(['keys', (b * 16 + s) * st, m, 0.1, 0.8 if s in (2, 10) else 0.6])
    for b in range(8):
        hk = [(3, 76), (7, 74), (15, 72)] if b % 4 != 3 else [(3, 76), (7, 77), (15, 79)]
        for s, m in hk: ev.append(['lead', (b * 16 + s) * st, m, 0.15, 0.9])
    return ev


def mediocre_basic():
    """correct but bland: bass on every beat on the root, whole-note chords on 1, hook running 8ths up and down, no fills"""
    ev = []; drums_disco(ev, fills=False)
    put(ev, 'bass', [0, 4, 8, 12], lambda b, s: ROOT[b % 4], ln=0.4, vel=0.9)
    for b in range(8):
        for m in [45, 52, 57, 60]: ev.append(['keys', b * 16 * st, m, 1.9, 0.8])
    sc = [69, 71, 72, 74, 76, 77, 79, 81]
    for b in range(8):
        for i, s in enumerate(range(0, 16, 2)):
            ev.append(['lead', (b * 16 + s) * st, sc[i] if b % 2 == 0 else sc[7 - i], 0.2, 0.9])
    return ev


def mediocre_busy():
    """everything a bit too much: 16th octave bass runs (the style Wim dropped), chords on every 8th, a hook that never repeats"""
    ev = []; drums_disco(ev, fills=False)
    for b in range(8):
        for s in range(16): ev.append(['bass', (b * 16 + s) * st, ROOT[b % 4] + (12 if s % 2 else 0), 0.08, 0.8])
    for b in range(8):
        for s in range(0, 16, 2):
            for m in CHORDS[b % 4]: ev.append(['keys', (b * 16 + s) * st, m, 0.1, 0.8])
    random.seed(5)
    for b in range(8):
        for s in sorted(random.sample(range(16), 6)): ev.append(['lead', (b * 16 + s) * st, random.choice([69, 72, 74, 76, 79, 81, 84]), 0.12, 0.9])
    return ev


def mediocre_static():
    """a loop that sits still: one held root bass, one chord, a hook of one repeated note on every beat, copy-paste bars"""
    ev = []; drums_disco(ev, fills=False)
    put(ev, 'bass', [0], 45, ln=1.9, vel=0.9)
    for b in range(8):
        for m in CHORDS[0]: ev.append(['keys', (b * 16 + 0) * st, m, 1.9, 0.7])
    put(ev, 'lead', [0, 4, 8, 12], 76, ln=0.2, vel=0.9)
    return ev


INFO = {'bpm': bpm, 'root': 9, 'scaleSteps': [0, 2, 3, 5, 7, 9, 10]}
ANCHORS = {'GREAT philly': great_philly, 'GREAT sequencer': great_munich, 'GREAT filter house': great_filter,
           'MEDIOCRE basic': mediocre_basic, 'MEDIOCRE too busy': mediocre_busy, 'MEDIOCRE static': mediocre_static}
