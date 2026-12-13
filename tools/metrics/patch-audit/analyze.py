#!/usr/bin/env python3
"""Patch audit analysis: per-WAV metrics, per-family median/IQR, flag rules
per good-synth-patch-research.md section 5.

Metrics (all labelled in output):
- level: RMS dB (whole file), peak dB, crest dB
- bands: energy shares on the SUSTAIN portion (middle 60% of the file) —
  sub 20-60, low 60-120, lomid 120-400, mid 400-2000, harsh 2-5k,
  bright 5-10k, air 10k+; centroid on sustain portion
- f0prom: spectral peak prominence in the family f0 search band on the
  sustain portion (peak bin energy / median bin energy in band, dB) —
  a fundamental-presence PROXY
- stereo: interchannel correlation (whole + lowpassed <150 Hz),
  mono fold-down loss dB
- wash: envelope floor ratio = p10/p90 of 50 ms RMS envelope (PROXY —
  in-phrase tails are masked; a high floor can be density, not reverb)
- dc: DC offset; clip: fraction of samples at |x| >= 0.9999
"""
import json, math, os, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

RD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'renders')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'analysis')

BANDS = [('sub', 20, 60), ('low', 60, 120), ('lomid', 120, 400),
         ('mid', 400, 2000), ('harsh', 2000, 5000), ('bright', 5000, 10000),
         ('air', 10000, 24000)]
F0BAND = {'bass': (30, 250), 'lead': (150, 1500), 'keys': (100, 1200),
          'hstr': (200, 2000), 'chank': (80, 800)}


def metrics(path, part):
    sr, d = wavfile.read(path)
    if d.dtype == np.int16:
        d = d.astype(np.float64) / 32768.0
    elif d.dtype == np.int32:
        d = d.astype(np.float64) / 2147483648.0
    else:
        d = d.astype(np.float64)
    if d.ndim == 1:
        d = np.stack([d, d], axis=1)
    L, R = d[:, 0], d[:, 1]
    mono = 0.5 * (L + R)
    n = len(mono)
    rms = float(np.sqrt(np.mean(mono ** 2)))
    peak = float(np.max(np.abs(d)))
    m = {'rms_db': 20 * math.log10(max(rms, 1e-9)),
         'peak_db': 20 * math.log10(max(peak, 1e-9)),
         'crest_db': 20 * math.log10(max(peak, 1e-9) / max(rms, 1e-9)),
         'dc': float(np.mean(mono)),
         'clip_frac': float(np.mean(np.abs(d) >= 0.9999))}
    # sustain portion: middle 60%
    a, b = int(n * 0.2), int(n * 0.8)
    seg = mono[a:b]
    # spectrum of sustain portion (Hann, averaged over 8192-blocks)
    N = 8192
    win = np.hanning(N)
    acc = None
    cnt = 0
    for i in range(0, len(seg) - N, N // 2):
        X = np.abs(np.fft.rfft(seg[i:i + N] * win)) ** 2
        acc = X if acc is None else acc + X
        cnt += 1
    P = acc / max(cnt, 1)
    fr = np.fft.rfftfreq(N, 1 / sr)
    tot = P[(fr >= 20) & (fr < 24000)].sum()
    for name, lo, hi in BANDS:
        m['sh_' + name] = float(P[(fr >= lo) & (fr < hi)].sum() / max(tot, 1e-12))
    band = (fr >= 20) & (fr < 16000)
    m['centroid'] = float((fr[band] * P[band]).sum() / max(P[band].sum(), 1e-12))
    if part in F0BAND:
        lo, hi = F0BAND[part]
        sel = (fr >= lo) & (fr < hi)
        pb = P[sel]
        m['f0prom_db'] = float(10 * math.log10(max(pb.max(), 1e-12) /
                                               max(np.median(pb), 1e-12)))
    # stereo
    def corr(x, y):
        x = x - x.mean(); y = y - y.mean()
        return float((x * y).sum() / max(np.sqrt((x * x).sum() * (y * y).sum()), 1e-12))
    m['corr'] = corr(L, R)
    sos = butter(4, 150, 'low', fs=sr, output='sos')
    m['corr_low'] = corr(sosfilt(sos, L), sosfilt(sos, R))
    e_st = float(np.mean(L ** 2) + np.mean(R ** 2))
    e_mo = float(np.mean(mono ** 2)) * 2
    m['mono_loss_db'] = float(10 * math.log10(max(e_st, 1e-12) / max(e_mo, 1e-12)))
    # wash proxy: envelope floor ratio, 50 ms windows
    w = int(sr * 0.05)
    env = np.array([np.sqrt(np.mean(mono[i:i + w] ** 2))
                    for i in range(0, n - w, w)])
    env = env[env > 0]
    if len(env) > 10:
        m['floor_ratio'] = float(np.percentile(env, 10) / np.percentile(env, 90))
    return m


def main():
    mans = {}
    for f in os.listdir(RD):
        if f.startswith('manifest') and f.endswith('.json'):
            man = json.load(open(os.path.join(RD, f)))
            suf = man.get('suffix', '')
            for r in man.get('renders', man.get('rows', [])):
                mans[(r['part'], r['id'], suf)] = r
    rows = []
    for f in sorted(os.listdir(RD)):
        if not f.endswith('.wav') or '__' not in f:
            continue
        stem = f[:-4]
        part, rest = stem.split('__', 1)
        suf = ''
        pid = rest
        if rest.endswith('__B'):
            suf, pid = '__B', rest[:-3]
        mm = metrics(os.path.join(RD, f), part)
        mm.update({'part': part, 'id': pid, 'suffix': suf, 'file': f})
        man = mans.get((part, pid, suf))
        if man:
            mm['mean_db_vol'] = man['meanDb']
            mm['pat'] = man['patHash']
        rows.append(mm)
        print(f"{part:6s} {pid:14s} {suf or 'A':2s} rms {mm['rms_db']:6.1f} "
              f"harsh {mm['sh_harsh']:.3f} cent {mm['centroid']:6.0f} "
              f"floor {mm.get('floor_ratio', 0):.2f} corr {mm['corr']:.2f}")
    json.dump(rows, open(os.path.join(OUT, 'metrics.json'), 'w'), indent=1)
    print(len(rows), 'rows ->', os.path.join(OUT, 'metrics.json'))


if __name__ == '__main__':
    main()
