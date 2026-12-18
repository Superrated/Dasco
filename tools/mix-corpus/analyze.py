"""Measure Dasco renders the way Song Analyzer v2 does (tonalDb per band rel. loudest, width side/(mid+side), RMS loudness),
plus per-stem energy shares and per-stem band levels. usage: python3 analyze.py RENDERDIR [label]"""
import sys, glob, json, os, numpy as np
from scipy.io import wavfile

EDGES = [20, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 1e9]
BANDS = ['20-60', '60-120', '120-250', '250-500', '500-1k', '1k-2k', '2k-4k', '4k-8k', '8k+']
STEMS = ['drums', 'perc', 'bass', 'chords', 'guitar', 'hook', 'strings']

def load(f):
    sr, x = wavfile.read(f)
    if x.dtype == np.int16: x = x / 32768.0
    elif x.dtype == np.int32: x = x / 2147483648.0
    x = x.astype(np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    return sr, x

def spec_bands(sig, sr, nfft=4096, hop=2048):
    win = np.hanning(nfft); n = (len(sig) - nfft) // hop
    fr = np.stack([sig[i*hop:i*hop+nfft] * win for i in range(n)])
    P = (np.abs(np.fft.rfft(fr, axis=1)) ** 2).sum(0)
    f = np.fft.rfftfreq(nfft, 1/sr)
    return np.array([P[(f >= EDGES[b]) & (f < EDGES[b+1])].sum() for b in range(9)])

def one(d):
    sr, mx = load(f'{d}/mix.wav')
    # skip the pre-roll silence / trim to the music
    L, R = mx[:, 0], mx[:, 1]; mid, side = (L+R)/2, (L-R)/2
    bm, bs = spec_bands(mid, sr), spec_bands(side, sr)
    tonal = 10*np.log10(bm / bm.max() + 1e-12)
    width = bs / (bm + bs + 1e-12)
    mono = mid; nz = np.abs(mono) > 1e-5
    loud = 10*np.log10((mono[nz]**2).mean())
    peak = 20*np.log10(np.abs(mx).max())
    st = {}; stb = {}
    for s in STEMS + ['vocals']:
        f = f'{d}/{s}.wav'
        if not os.path.exists(f): continue
        _, x = load(f); m = x.mean(1)
        st[s] = float((m**2).sum()); stb[s] = spec_bands(m, sr)
    tot = sum(st.values()) or 1
    # analyzer-style 4-stem balance: drums(+perc), bass, vocals, other
    four = {'drums': (st.get('drums', 0)+st.get('perc', 0))/tot, 'bass': st.get('bass', 0)/tot,
            'vocals': st.get('vocals', 0)/tot, 'other': sum(st.get(k, 0) for k in ['chords', 'guitar', 'hook', 'strings'])/tot}
    lvl = {s: 10*np.log10(st[s]/tot+1e-12) for s in st if st[s] > 0}
    # stem dB per band relative to the mix's loudest band (from the sum of stems)
    sumb = sum(stb.values()); ref = sumb.max()
    bandlvl = {s: (10*np.log10(stb[s]/ref+1e-12)).round(1).tolist() for s in stb if st[s] > 0}
    tilt = tonal[6:9].mean() - tonal[1:4].mean()
    return dict(tonal=tonal.round(2).tolist(), width=width.round(3).tolist(), loud=round(loud, 1), peak=round(peak, 1),
                tilt=round(float(tilt), 1), four={k: round(v, 3) for k, v in four.items()}, lvl={k: round(v, 1) for k, v in lvl.items()},
                bandlvl=bandlvl)

if __name__ == '__main__':
    D = sorted(glob.glob(sys.argv[1] + '/[0-9]*'))
    res = {os.path.basename(d): one(d) for d in D}
    out = sys.argv[2] if len(sys.argv) > 2 else sys.argv[1] + '.json'
    json.dump(res, open(out, 'w'), indent=1)
    T = np.array([r['tonal'] for r in res.values()]); W = np.array([r['width'] for r in res.values()])
    C = json.load(open(os.environ.get('CORPUS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../dascopriv/audio/analyzer-28-tracks.json'))))['tracks']
    CT = np.array([t['tonalDb'] for t in C]); CW = np.array([t['width'] for t in C])
    ctilt = CT[:, 6:9].mean(1) - CT[:, 1:4].mean(1)
    print(f"{'band':9} {'Dasco med':>9} {'(p10..p90)':>15} | {'corpus':>7} {'(p10..p90)':>15} | gap | width D / C")
    for b in range(9):
        print(f"{BANDS[b]:9} {np.median(T[:,b]):9.1f} ({np.percentile(T[:,b],10):6.1f}..{np.percentile(T[:,b],90):5.1f}) | {np.median(CT[:,b]):7.1f} ({np.percentile(CT[:,b],10):6.1f}..{np.percentile(CT[:,b],90):5.1f}) | {np.median(T[:,b])-np.median(CT[:,b]):+5.1f} | {np.median(W[:,b]):.2f} / {np.median(CW[:,b]):.2f}")
    print('tilt Dasco', np.median([r['tilt'] for r in res.values()]), ' corpus', round(float(np.median(ctilt)), 1))
    print('loud RMS Dasco', np.median([r['loud'] for r in res.values()]), ' corpus', np.median([t['loudnessDb'] for t in C]), ' peak D', np.median([r['peak'] for r in res.values()]))
    for k in ['drums', 'bass', 'vocals', 'other']:
        print(f"stem {k:7} Dasco {np.median([r['four'][k] for r in res.values()]):.3f}  corpus {np.median([t['stemBalance'][k] for t in C]):.3f}")
    print('stem share dB (median):', {s: round(float(np.median([r['lvl'][s] for r in res.values() if s in r['lvl']])), 1) for s in STEMS})
