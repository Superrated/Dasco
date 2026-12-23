"""How well does HUM IT read a hum? Build first, then
    python3 gen.py /tmp/hums && python3 bench.py /tmp/hums [folder with real hums ...]
Generated hums: found / extra notes against the known ones, onset on the right 16th. Real hums (any wav): every 16th against
librosa's pyin, a slower and better pitch tracker."""
import asyncio, base64, glob, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ui-walk'))
from serve import URL, async_playwright

READ = """async([b,bpm,steps])=>{ensureAudio();S.bpm=bpm;const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0)),buf=await ctx.decodeAudioData(u.buffer);
 const t=performance.now(),n=humNotes(buf,steps);return {n,tune:humNotes.tune||0,late:humNotes.late||0,ms:Math.round(performance.now()-t)}}"""

def match(truth, got, tol):
    """one to one, in order: same pitch (rounded, within a semitone's half), start within tol 16ths"""
    used, ok = set(), 0
    for s, m, l in truth:
        c = [(abs(g[0] - s), i) for i, g in enumerate(got) if i not in used and abs(g[0] - s) <= tol and abs(g[1] - m) <= .6]
        if c: used.add(min(c)[1]); ok += 1
    return ok

async def main():
    dirs = sys.argv[1:]; T = json.load(open(dirs[0] + '/truth.json')); tot = [0] * 4; rows = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); await pg.goto(URL); await pg.wait_for_timeout(1200)
        rd = lambda f, bpm, steps: pg.evaluate(READ, [base64.b64encode(open(f, 'rb').read()).decode(), bpm, steps])
        for k, t in T.items():
            r = await rd(f'{dirs[0]}/{k}.wav', t['bpm'], 64); g = r['n']
            v = [len(t['notes']), len(g), match(t['notes'], g, 0), match(t['notes'], g, 1)]
            q = rows.setdefault(k.rsplit('-', 1)[0], [0] * 4 + [0])
            for i in range(4): q[i] += v[i]; tot[i] += v[i]
            q[4] = max(q[4], r['ms'])
            if '-v' in os.environ.get('HB', ''): print(k, [(s, round(m, 1), l) for s, m, l in g])
        print(f"{'hum':14} notes  read  right on the 16th   right within one 16th   ms")
        F = lambda q, j: 200 * q[j] / max(1, q[0] + q[1])
        for k, q in rows.items(): print(f'{k:14} {q[0]:5} {q[1]:5} {F(q,2):12.0f} {F(q,3):20.0f} {q[4]:14}')
        print(f"{'ALL':14} {tot[0]:5} {tot[1]:5} {F(tot,2):12.0f} {F(tot,3):20.0f}")
        if len(dirs) > 1:
            import librosa, numpy as np
            A = [0] * 5
            print('\nreal hums: 16ths with a pitch, read right, wrong note, octave off, missed, extra')
            for f in sorted(x for d in dirs[1:] for x in glob.glob(d + '/*.wav')):
                y, sr = librosa.load(f, sr=22050, mono=True); y = y[:int(sr * 12)]; bpm = 118; sd = 60 / bpm / 4; steps = int((len(y) / sr - .3) / sd)
                c = f + '.pyin.npy'
                if os.path.exists(c): f0 = np.load(c)
                else:
                    f0 = librosa.pyin(y, fmin=70, fmax=1000, sr=sr, hop_length=220)[0]; np.save(c, f0)
                r = await rd(f, bpm, steps); g = [(s, m + r['tune'], l) for s, m, l in r['n']]; v = [0] * 5; L0 = max(0, .12 + r['late'])
                for s in range(steps):
                    a = f0[int((L0 + s * sd) * 100.2):int((L0 + (s + 1) * sd) * 100.2)]; w = a[~np.isnan(a)]
                    ref = np.median(librosa.hz_to_midi(w)) if len(w) > len(a) * .6 else None
                    spread = np.ptp(np.percentile(librosa.hz_to_midi(w), [15, 85])) if len(w) else 0
                    if ref is not None and spread > 1: continue  # sliding: no right answer
                    q = next((x for x in g if x[0] <= s < x[0] + x[2]), None)
                    if ref is None:
                        if q and not len(w): v[4] += 1
                        continue
                    if not q: v[3] += 1
                    elif abs(q[1] - ref) <= 1: v[0] += 1
                    elif abs(abs(q[1] - ref) - 12) <= 1: v[2] += 1
                    else: v[1] += 1
                for i in range(5): A[i] += v[i]
                n = max(1, sum(v[:4])); print(f'{os.path.basename(f):14} {n:4} | {100*v[0]/n:4.0f}% {100*v[1]/n:4.0f}% {100*v[2]/n:4.0f}% {100*v[3]/n:4.0f}%  {v[4]} | {len(g)} notes')
            n = max(1, sum(A[:4])); print(f"{'ALL':14} {n:4} | {100*A[0]/n:4.0f}% {100*A[1]/n:4.0f}% {100*A[2]/n:4.0f}% {100*A[3]/n:4.0f}%  {A[4]}")
        await b.close()
asyncio.run(main())
