"""DISCO GROOVE SCORE (prototype): 0 = crap, 1 = a great disco pattern.
Reads a groove folder (info.json with the played notes + stems as wav) or a plain note list.
Rhythm sub-scores come from the notes (exact), sound sub-scores from the stems."""
import json, glob, os, sys, wave
import numpy as np

KICK = {35, 36}; SNARE = {38, 39, 40}; HAT = {42, 44, 46}; OHAT = {46}
PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']


def bell(x, lo, hi, soft):
    """1 inside [lo, hi], falling off smoothly outside (soft = distance to drop to ~0.37)"""
    if x < lo: return float(np.exp(-((lo - x) / soft) ** 2))
    if x > hi: return float(np.exp(-((x - hi) / soft) ** 2))
    return 1.0


def grid(ev, bpm):
    """16th-step index for every note; the grid's origin is the one that fits the notes best"""
    st = 60 / bpm / 4
    T = np.array([e[1] for e in ev])
    best, org = 1e9, T.min()
    for o in np.linspace(T.min() - st / 2, T.min() + st / 2, 41):
        d = np.abs(((T - o) / st) - np.round((T - o) / st)).mean()
        if d < best: best, org = d, o
    return org, st


def rhythm(info):
    ev = [e for e in info['ev'] if e[0] != 'vox']
    bpm = info['bpm']
    org, st = grid(ev, bpm)
    nsteps = int(round(8 * 16))
    # 0 ON THE GRID: how far notes sit from their 16th (share of a 16th); swing moves odd 16ths late on purpose, so those count half
    dv = []
    for e in ev:
        x = (e[1] - org) / st
        k = round(x)
        dv.append(abs(x - k) * (0.5 if k % 2 else 1))
    gd = float(np.mean(dv))
    R0 = {'_grid_dev': round(gd, 3), 'on_grid': bell(gd, 0, 0.08, 0.07)}
    def steps(pred):
        s = set()
        for e in ev:
            if pred(e):
                k = int(round((e[1] - org) / st))
                if 0 <= k < nsteps: s.add(k)
        return s
    kick = steps(lambda e: e[0] == 'drums' and e[2] in KICK)
    snare = steps(lambda e: e[0] == 'drums' and e[2] in SNARE)
    hats = steps(lambda e: e[0] == 'drums' and e[2] in HAT)
    part = {p: steps(lambda e, p=p: e[0] == p) for p in PITCHED}
    R = dict(R0)
    # 1 PULSE: a kick on every beat (four on the floor)
    beats = range(0, nsteps, 4)
    R['pulse'] = sum(1 for b in beats if b in kick) / len(beats)
    # 2 BACKBEAT: snare or clap on 2 and 4
    bb = [b for b in range(4, nsteps, 16)] + [b for b in range(12, nsteps, 16)]
    R['backbeat'] = sum(1 for b in bb if b in snare) / len(bb)
    # 3 OFFBEAT HATS: a hat on the "and" of every beat
    ob = range(2, nsteps, 4)
    R['offbeat_hats'] = sum(1 for b in ob if b in hats) / len(ob)
    # 4 SYNCOPATION of the band (bass, chords, guitar, hook): share of onsets on weak 16ths + offbeat 8ths, an inverted U (medium is best)
    mel = [k for p in ['bass', 'keys', 'chank', 'lead'] for k in part[p]]
    w = [k % 4 for k in mel]
    sync = (sum(1 for x in w if x in (1, 3)) + 0.5 * sum(1 for x in w if x == 2)) / max(1, len(w))
    R['_sync'] = round(sync, 2)
    R['syncopation'] = bell(sync, 0.30, 0.62, 0.15)
    # 5 BASS AGAINST THE KICK: disco bass moves in the gaps (share of bass notes not on a kick), medium-high is best
    b = part['bass']
    off = sum(1 for k in b if k not in kick) / max(1, len(b))
    R['_bass_off_kick'] = round(off, 2)
    R['bass_vs_kick'] = bell(off, 0.45, 0.9, 0.2) if b else 0.2
    # 6 DENSITY: onsets per bar of the pitched parts (hypnotic, not empty, not cluttered)
    dens = sum(len(part[p]) for p in PITCHED) / 8
    R['_density'] = round(dens, 1)
    R['density'] = bell(dens, 10, 30, 8)
    # 7 INTERLOCK: chords, guitar and hook leave room for each other (low overlap of their 16ths)
    # v2: only ACCENTS clash (loud hits, >= 75% of the part's loudest); soft strums and ghost notes are texture, a busy 16th guitar is disco
    acc = {}
    for p in ['keys', 'chank', 'lead']:
        V = [e[4] for e in ev if e[0] == p]
        if not V: continue
        th = 0.75 * max(V)
        acc[p] = steps(lambda e, p=p, th=th: e[0] == p and e[4] >= th and (p != 'chank' or e[3] > 0.1))  # muted guitar chops are rhythm, not a clash
    P3 = [acc[p] for p in acc if acc[p]]
    ov = []
    for i in range(len(P3)):
        for j in range(i + 1, len(P3)):
            ov.append(len(P3[i] & P3[j]) / max(1, min(len(P3[i]), len(P3[j]))))
    R['_overlap'] = round(float(np.mean(ov)) if ov else 0, 2)
    R['interlock'] = bell(R['_overlap'], 0, 0.35, 0.3)
    # 8 LOOP IDENTITY: bars repeat (hypnotic) with a little variation; average similarity of each bar to bar 1 / bar 5
    allk = set().union(*part.values())
    bars = [set(k % 16 for k in allk if bi * 16 <= k < bi * 16 + 16) for bi in range(8)]
    sims = []
    for bi in range(1, 8):
        a, c = bars[bi], bars[0 if bi < 4 else 4]
        sims.append(len(a & c) / max(1, len(a | c)))
    rep = float(np.mean(sims))
    R['_repeat'] = round(rep, 2)
    R['loop_identity'] = bell(rep, 0.7, 1.0, 0.12)
    # 9 IN KEY: pitched notes inside the scale
    # a note is in harmony when it is in the scale OR in the chord that sounds in that bar (borrowed chords, like the minor iv, are on purpose)
    sc = {(info['root'] + s) % 12 for s in info['scaleSteps']}
    barpc = {}
    for e in ev:
        if e[0] == 'keys':
            bi = int(((e[1] - org) / st) // 16)
            barpc.setdefault(bi, set()).add(e[2] % 12)
    ok = tot = 0
    for e in ev:
        if e[0] in PITCHED:
            bi = int(((e[1] - org) / st) // 16)
            tot += 1
            if e[2] % 12 in sc or e[2] % 12 in barpc.get(bi, set()) | barpc.get(bi - 1, set()): ok += 1
    ink = ok / max(1, tot)
    R['_in_key'] = round(ink, 3)
    kn = [e[2] for e in ev if e[0] == 'keys']
    kin = sum(1 for m in kn if m % 12 in sc) / max(1, len(kn)) if kn else 1
    R['_chords_in_scale'] = round(kin, 2)
    R['in_key'] = min(bell(ink, 0.93, 1, 0.08), bell(kin, 0.7, 1, 0.15))
    return R


def rd(p):
    w = wave.open(p)
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return a.reshape(-1, w.getnchannels()).mean(1), w.getframerate()


def bandpow(m, sr, lo, hi):
    N = 8192; f = np.fft.rfftfreq(N, 1 / sr); acc = 0
    for i in range(0, len(m) - N, N // 2): acc = acc + np.abs(np.fft.rfft(m[i:i + N] * np.hanning(N))) ** 2
    return acc[(f >= lo) & (f < hi)].sum() + 1e-20


def sound(folder):
    S = {}
    mix, sr = rd(folder + '/mix.wav')
    # 10 CLARITY: low mids (200-500 Hz) against 1-4 kHz, <= 0 dB is clean
    mud = 10 * np.log10(bandpow(mix, sr, 200, 500) / bandpow(mix, sr, 1000, 4000))
    S['_mud_db'] = round(float(mud), 1)
    S['clarity'] = bell(-mud, 0, 99, 4)
    # 11 HOOK HEARD: hook against chords above 700 Hz
    hk, _ = rd(folder + '/hook.wav'); ch, _ = rd(folder + '/chords.wav')
    hd = 10 * np.log10(bandpow(hk, sr, 700, 8000) / bandpow(ch, sr, 700, 8000))
    S['_hook_db'] = round(float(hd), 1)
    S['hook_heard'] = bell(hd, -1, 99, 6)
    # 12 KICK AND BASS SHARE THE LOW END: how much their low envelopes overlap in time (less is cleaner)
    dr, _ = rd(folder + '/drums.wav'); bs, _ = rd(folder + '/bass.wav')
    from scipy.signal import butter, sosfiltfilt
    lp = butter(4, 150, 'lowpass', fs=sr, output='sos')
    h = int(sr * 0.01)
    e1 = np.sqrt(np.convolve(sosfiltfilt(lp, dr) ** 2, np.ones(h) / h, 'same')); e2 = np.sqrt(np.convolve(sosfiltfilt(lp, bs) ** 2, np.ones(h) / h, 'same'))
    e1 /= e1.max() + 1e-12; e2 /= e2.max() + 1e-12
    ov = float(np.sum(np.minimum(e1, e2)) / (np.sum(e2) + 1e-12))
    S['_kick_bass_overlap'] = round(ov, 2)
    S['low_end'] = bell(ov, 0, 0.45, 0.25)
    return S


def danceability(folder):
    import essentia.standard as es
    a = es.MonoLoader(filename=folder + '/mix.wav')()
    d, _ = es.Danceability()(a)
    return float(d)


W = {'on_grid': 1.5, 'pulse': 2.0, 'backbeat': 1.0, 'offbeat_hats': 1.0, 'syncopation': 1.5, 'bass_vs_kick': 1.5, 'density': 1.0,
     'interlock': 1.0, 'loop_identity': 1.0, 'in_key': 1.0, 'clarity': 0.8, 'hook_heard': 0.8, 'low_end': 0.8, 'dance': 0.6}


GATES = ['pulse', 'on_grid', 'in_key', 'loop_identity']
def total(parts):
    """weighted geometric mean: one weak part pulls the whole score down; three deal-breakers (no four-on-the-floor, off the grid, out of key) cap it outright"""
    lw = sum(W[k] * np.log(max(1e-3, parts[k])) for k in W if k in parts)
    g = float(np.exp(lw / sum(W[k] for k in W if k in parts)))
    for k in GATES:
        if k in parts: g *= parts[k] ** 0.5
    return g


if __name__ == '__main__':
    out = []
    for fd in sorted(glob.glob(sys.argv[1] if len(sys.argv) > 1 else 'renders/*/')):
        fd = fd.rstrip('/')
        if not os.path.exists(fd + '/info.json'): continue
        info = json.load(open(fd + '/info.json'))
        P = rhythm(info); P.update(sound(fd))
        dz = danceability(fd); P['_essentia'] = round(dz, 2); P['dance'] = bell(dz, 1.4, 9, 0.5)
        sc = total(P)
        out.append({'groove': os.path.basename(fd), 'pack': info['pack'], 'score': round(sc, 2), 'parts': {k: round(v, 2) for k, v in P.items()}, 'cards': info['cards']})
    json.dump(out, open(os.path.dirname(os.path.dirname(fd + '/')) + '/../scores.json' if False else os.path.join(os.path.dirname(fd), 'scores.json'), 'w'), indent=1)
    for o in sorted(out, key=lambda o: -o['score']):
        p = o['parts']
        print(f"{o['score']:.2f} {o['groove']:22} pulse {p['pulse']:.2f} back {p['backbeat']:.2f} hats {p['offbeat_hats']:.2f} sync {p['_sync']:.2f}->{p['syncopation']:.2f} bass {p['_bass_off_kick']:.2f}->{p['bass_vs_kick']:.2f} dens {p['_density']:5.1f}->{p['density']:.2f} ovl {p['_overlap']:.2f} rep {p['_repeat']:.2f} key {p['_in_key']:.2f} mud {p['_mud_db']:+.1f} hook {p['_hook_db']:+.1f} kb {p['_kick_bass_overlap']:.2f} ess {p['_essentia']:.2f}")
