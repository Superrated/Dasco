"""Where each layer sits in Dasco's mix today: the loudness of every stem (BS.1770 K-weighted, gated), relative to the
drums stem and to the mix, over the renders of tools/mix-corpus/render.py (the 20 frozen scorecard grooves).
usage: python3 layers.py RENDERDIR [OUT.json]

Caveats: stems are the parts WITHOUT the shared reverb, echo and pump (those live on the mix only), so a stem reads a
little drier and steadier than it sounds in the mix. A stem that is silent in a groove (no vocals dealt) is skipped
for that groove. Read the medians; render-to-render noise is ~1 dB."""
import sys, glob, json, os, numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter

STEMS = ['drums', 'bass', 'chords', 'hook', 'strings', 'guitar', 'perc', 'vocals']
FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../note-faults/fixtures/grooves.json')


def load(f):
    sr, x = wavfile.read(f)
    if x.dtype == np.int16: x = x / 32768.0
    elif x.dtype == np.int32: x = x / 2147483648.0
    x = x.astype(np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    return sr, x


def kweight(x, sr):
    """BS.1770 K-weighting: the high shelf (+4 dB above ~1.5 kHz) and the RLB high-pass (~38 Hz), computed for sr."""
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a1 = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * f0 / sr)
    a2 = [1, 2 * (K * K - 1) / (1 + K / Q + K * K), (1 - K / Q + K * K) / (1 + K / Q + K * K)]
    b2 = [1, -2, 1]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)


def lufs(x, sr):
    """Integrated loudness (400 ms blocks, 75 % overlap, absolute gate -70, relative gate -10)."""
    y = kweight(x, sr); n = int(0.4 * sr); h = n // 4
    if len(y) < n: return None
    z = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, len(y) - n + 1, h)])
    l = -0.691 + 10 * np.log10(z + 1e-20)
    z = z[l > -70]
    if not len(z): return None
    g = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[(-0.691 + 10 * np.log10(z + 1e-20)) > g]
    return float(-0.691 + 10 * np.log10(z.mean()))


def kick_proxy(d, sr):
    """the kick's own level: the drums stem below 150 Hz (the bass is its own stem; nothing else in drums lives there)."""
    _, x = load(f'{d}/drums.wav')
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / sr); X[f > 150] = 0
    return np.fft.irfft(X, n=len(x), axis=0)


def one(d):
    sr, mx = load(f'{d}/mix.wav')
    out = {'mix': lufs(mx, sr)}
    for s in STEMS:
        f = f'{d}/{s}.wav'
        if os.path.exists(f):
            _, x = load(f)
            out[s] = lufs(x, sr) if np.abs(x).max() > 1e-4 else None
    out['kick<150'] = lufs(kick_proxy(d, sr), sr)
    return out


if __name__ == '__main__':
    D = sorted(glob.glob(sys.argv[1] + '/[0-9]*'))
    fx = json.load(open(FIX)); fx = fx['grooves'] if isinstance(fx, dict) else fx
    res = {}
    for d in D:
        i = int(os.path.basename(d)); r = one(d); r['world'] = fx[i]['snap'].get('world') or fx[i]['snap'].get('pack')
        res[os.path.basename(d)] = r
    json.dump(res, open(sys.argv[2] if len(sys.argv) > 2 else sys.argv[1] + '-layers.json', 'w'), indent=1)
    rows = STEMS + ['kick<150']

    def table(sel, label):
        print(f'\n{label} ({len(sel)} grooves)')
        print(f'{"layer":10} {"vs drums":>9} {"p25..p75":>13} {"vs mix":>8} {"present":>8}')
        for s in rows:
            v = [r[s] - r['drums'] for r in sel if r.get(s) is not None and r.get('drums') is not None]
            m = [r[s] - r['mix'] for r in sel if r.get(s) is not None]
            if not v: print(f'{s:10} {"-":>9}'); continue
            p = np.percentile(v, [25, 50, 75])
            print(f'{s:10} {p[1]:9.1f} {p[0]:6.1f}..{p[2]:5.1f} {np.median(m):8.1f} {len(v):5d}/{len(sel)}')
        print(f'mix loudness median {np.median([r["mix"] for r in sel]):.1f} LUFS')

    table(list(res.values()), 'ALL')
    for w in sorted({r['world'] for r in res.values() if r['world']}):
        table([r for r in res.values() if r['world'] == w], str(w).upper())
