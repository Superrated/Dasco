"""Generated hums with known notes: python3 gen.py OUTDIR. Every hum carries what real people do on a phone: scoops, vibrato, loose
timing, a late phone, singing a bit flat, drifting, breath and room noise. truth.json: [step, midi, length in 16ths] per hum."""
import json, os, sys
import numpy as np, soundfile as sf

SR = 44100
LEAD = 0.12  # voxGuided keeps this much before bar 1
# four-bar lines in steps: (step, semitones from the singer's home note, length)
LINES = {
    'hook':  [(0,0,2),(2,3,2),(4,7,3),(8,5,2),(10,3,2),(12,0,4),(16,0,2),(18,3,2),(20,7,3),(24,10,4),(32,0,2),(34,3,2),(36,7,3),(40,5,2),(42,3,2),(44,0,4),(48,-2,3),(52,0,8)],
    'bass':  [(0,0,3),(4,0,2),(6,0,2),(8,7,2),(10,10,2),(12,12,3),(16,0,3),(20,0,2),(22,0,2),(24,5,2),(26,3,2),(28,-2,3),(32,0,3),(36,0,2),(38,0,2),(40,7,2),(42,10,2),(44,12,3),(48,5,3),(52,3,3),(56,0,6)],
    'fast':  [(0,0,1),(2,0,1),(3,3,1),(5,5,1),(6,7,2),(10,5,1),(11,3,1),(12,0,2),(16,0,1),(18,0,1),(19,3,1),(21,5,1),(22,7,2),(26,10,1),(27,7,1),(28,5,2),(32,0,1),(34,0,1),(35,3,1),(37,5,1),(38,7,2),(42,5,1),(43,3,1),(44,0,2),(48,3,3),(52,0,6)],
    'long':  [(0,7,8),(8,5,6),(16,3,12),(32,7,8),(40,10,6),(48,0,14)],
}
# name: line, home midi, syllable, bpm, timing sd ms, late ms, cents flat, drift cents, level, noise, vibrato cents
CASES = {
    'clean-mid':     ('hook', 57, 'da',  118,  0,   0,   0,   0, .30, .0003, 15),
    'amateur-mid':   ('hook', 55, 'da',  118, 22,  50, -30, -40, .15, .002,  30),
    'low-male':      ('hook', 45, 'mm',  116, 18,  40, -15, -20, .12, .002,  20),
    'high-female':   ('hook', 67, 'mm',  122, 18,  40,  25,   0, .12, .002,  35),
    'late-phone':    ('hook', 57, 'da',  120, 15, 130,   0,   0, .15, .002,  20),
    'half-flat':     ('hook', 57, 'da',  120, 15,  30, -48,   0, .15, .002,  20),
    'quiet-noisy':   ('hook', 57, 'mm',  118, 18,  40, -15, -20, .02, .002,  25),
    'bass-dum':      ('bass', 45, 'dum', 118, 18,  40, -10, -15, .15, .002,  10),
    'bass-low':      ('bass', 40, 'dum', 120, 18,  40, -10, -15, .15, .002,  10),
    'bass-legato':   ('bass', 48, 'mm',  112, 18,  40, -10, -15, .15, .002,  15),
    'fast-da':       ('fast', 55, 'da',  118, 12,  40, -10,   0, .15, .002,  10),
    'fast-dum':      ('fast', 50, 'dum', 124, 12,  40, -10,   0, .15, .002,  10),
    'long-vibrato':  ('long', 60, 'da',  116, 20,  50, -10, -30, .15, .002,  70),
}
FORM = {'mm': [(250, 60, 1), (1000, 200, .08), (2200, 300, .03)], 'da': [(700, 90, 1), (1150, 110, .6), (2600, 160, .2)], 'dum': [(420, 80, 1), (950, 110, .35), (2400, 200, .08)]}

def hum(line, home, syl, bpm, tsd, late, flat, drift, level, noise, vib, seed):
    R = np.random.default_rng(seed); sd = 60 / bpm / 4
    N = int((LEAD + 64 * sd + .4) * SR); f = np.zeros(N); amp = np.zeros(N); prev = None
    notes = LINES[line]
    for k, (s, iv, ln) in enumerate(notes):
        t0 = LEAD + s * sd + late / 1000 + R.normal(0, tsd / 1000)
        gap = {'mm': .015, 'da': .04, 'dum': .06}[syl]
        t1 = LEAD + (s + ln) * sd + late / 1000 - gap
        a, b = max(0, int(t0 * SR)), min(N, int(t1 * SR)); n = b - a
        if n < 400: continue
        t = np.arange(n) / SR
        m = home + iv + (flat + drift * s / 64 + R.normal(0, 14)) / 100
        frm = m - R.uniform(.5, 2) if prev is None or a - prev[1] > .1 * SR else prev[0]
        g = np.exp(-t / .028)                                  # the scoop / glide into the note
        pit = m + (frm - m) * g + vib / 100 * np.sin(2 * np.pi * 5.4 * t + R.uniform(0, 6)) * np.clip((t - .12) / .15, 0, 1)
        pit += np.interp(t, np.linspace(0, max(t[-1], .01), 12), R.normal(0, .07, 12))
        f[a:b] = pit
        dec = {'mm': 5, 'da': 1.8, 'dum': .35}[syl]
        env = np.minimum(1, t / (.012 if syl != 'mm' else .035)) * np.exp(-t / dec) * np.minimum(1, (n / SR - t) / .03)
        amp[a:b] = np.maximum(amp[a:b] * .0, env * R.uniform(.75, 1.1)); prev = (m, b)
    x = np.zeros(N); hz = np.where(f > 0, 440 * 2 ** ((f - 69) / 12), 0)
    ph = 2 * np.pi * np.cumsum(hz * (1 + R.normal(0, .004, N))) / SR
    for h in range(1, 26):
        w = sum(g * np.exp(-.5 * ((hz * h - c) / (bw * 1.6)) ** 2) for c, bw, g in FORM[syl]) + .03 / h
        x += np.where((hz > 0) & (hz * h < 9000), w * h ** -.6, 0) * np.sin(h * ph)
    x *= amp; x /= np.abs(x).max() + 1e-9
    b = np.convolve(R.normal(0, 1, N), [.5, .3, .2], 'same')
    x = x * level + b * (noise + .015 * level * amp)
    # a phone's small microphone hears little below 110 Hz
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(N, 1 / SR); X *= (fr / 110) ** 2 / np.sqrt(1 + (fr / 110) ** 4)
    return np.fft.irfft(X, N), [[s, home + iv, ln] for s, iv, ln in notes]

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); T = {}
    for k, (name, c) in enumerate(CASES.items()):
        for take in range(3):
            x, n = hum(*c, seed=100 * k + take); sf.write(f'{out}/{name}-{take}.wav', x, SR, subtype='PCM_16')
            T[f'{name}-{take}'] = dict(bpm=c[3], home=c[1], part='bass' if c[0] == 'bass' else 'lead', notes=n)
    json.dump(T, open(f'{out}/truth.json', 'w'))
    print(len(T), 'hums in', out)
