"""The band's portraits (2026-12-23, Wim: "better, not great yet: refine or redo"). They come out of the full-body stage figures, which are
drawn better than the old 128 px faces: Foxy holds her guitar, Odette plays. On top of restore.py: white contour lines back to dark ones, dark
backdrop patches out, flat colours, a two-pixel outline.   python3 tools/band-art/restore.py /tmp/art && python3 tools/band-art/portraits.py /tmp/art"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
from scipy.cluster.vq import kmeans2
D = sys.argv[1]
E8, E4 = np.ones((3, 3), bool), N.generate_binary_structure(2, 1)
INK = np.array([24, 12, 22.])
P = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr']
def sl(c):
    mx, mn = c.max(-1), c.min(-1); return (mx - mn) / np.maximum(mx, 1), c @ [.299, .587, .114]
def hue_near(c, p):   # the body colour a stray white line runs through
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    if p == 'drums': return (b > g * 1.2) & (r < 200)
    if p == 'perc': return (r > b * 1.25)
    if p == 'chank': return (g > r * 1.3) | (r > b * 1.6)
    return np.zeros(r.shape, bool)
def clean(a, p):
    c, on = a[..., :3].astype(float), a[..., 3] > 0
    h, w = on.shape
    s, l = sl(c)
    # the backdrop shut in between arms and body, behind the violin, between the stands
    if p in ('drums', 'perc', 'hstr', 'lead'):
        core = N.binary_opening(on & (l < 48), np.ones((5, 5)))
        patch = N.binary_dilation(core, E8, 3) & on & (l < 60)
        patch[:{'drums': 84, 'perc': 88, 'lead': 80, 'hstr': 30}[p] if h == 192 else 128] = False   # never the pupils
        if p == 'perc':   # between Mambo's arms: a plain shadow
            c[N.binary_dilation(patch, E8, 3) & on & ((s < .3) | (l < 60))] = [64, 34, 24]; s, l = sl(c)
        else: on = on & ~patch
    # white or grey lines through a coloured body: they were the dark contour
    if p in ('drums', 'perc', 'chank'):
        pale = on & (s < .24) & (l > 95)
        thin = pale & ~N.binary_dilation(N.binary_opening(pale, np.ones((3, 3))), E8)
        body = hue_near(c, p) & on & (l > 40)
        frac = N.uniform_filter(body.astype(float), 7) / np.maximum(N.uniform_filter(on.astype(float), 7), .05)
        lab, n = N.label(thin & (frac > .38), E8)
        mouth = N.binary_dilation(on & (c[..., 0] > 150) & (c[..., 1] < 95) & (c[..., 2] < 130) & (c[..., 0] > c[..., 2] * 1.4), E8, 5) if p == 'drums' else thin & False
        big = ~mouth & np.isin(lab, 1 + np.where(N.sum(np.ones_like(lab), lab, range(1, n + 1)) >= 5)[0]) if n else thin & False
        w8 = N.uniform_filter(body.astype(float), 7)[..., None]
        near = np.stack([N.uniform_filter(np.where(body, c[..., i], 0), 7) for i in range(3)], -1) / np.maximum(w8, .01)
        c = np.where(big[..., None], near * .34, c)
    if p == 'lead':   # lashes
        s, l = sl(c); yy, xx = np.mgrid[:h, :w]
        g = on & (s < .3) & (l > 60) & (l < 190) & (yy < 70) & N.binary_dilation((c[..., 0] > 200) & (c[..., 2] > 110) & (s > .25), E8, 4)
        c[g] = INK + 12
    # an outline two pixels wide, and no pale fringe inside it
    s, l = sl(c)
    edge = on & N.binary_dilation(~on, E8)
    c[edge & (s < .3) & (l < 175)] = INK
    ring = N.binary_dilation(on, E4, 1) & ~on
    ring |= N.binary_dilation(on | ring, E8) & ~on
    c[ring] = INK
    return c, on | ring
def flat(fr, k=52):   # one small palette for all frames of a player, stray pixels joined to their neighbours
    px = np.concatenate([c[m] for c, m in fr])
    rng = np.random.default_rng(7)
    cen, _ = kmeans2(px[rng.choice(len(px), min(len(px), 24000), False)], k, iter=25, minit='++', seed=7)
    out = []
    for c, m in fr:
        i = np.argmin(((c[:, :, None] - cen) ** 2).sum(-1), -1)
        for _ in range(2):
            st = np.stack([np.roll(i, d, ax) for d, ax in((1, 0), (-1, 0), (1, 1), (-1, 1))])
            alone = (st == i).sum(0) == 0
            best = (st[:, None] == st[None]).sum(1).argmax(0)
            to = np.take_along_axis(st, best[None], 0)[0]
            j = alone & (np.abs(cen[i] - cen[to]).max(-1) < 70)
            i = np.where(j, to, i)
        out.append((cen[i], m))
    return out
# where each portrait sits in the 192 px stage frame (x, y, size)
CROP = {'drums': (4, -3, 172), 'bass': (12, -5, 146), 'keys': (24, -3, 146), 'chank': (24, 0, 156), 'perc': (14, -3, 146), 'lead': (22, 2, 134), 'hstr': (30, -5, 150)}
# the head alone, for the strip of eleven steps and the writer's row (frame, x, y, size)
HEAD = {'drums': (1, 38, 20, 104), 'bass': (1, 34, -4, 104), 'keys': (0, 38, -4, 108), 'chank': (0, 36, 0, 96), 'perc': (0, 42, -4, 104), 'lead': (1, 54, 2, 84), 'hstr': (0, 34, -4, 90)}
def cut(o, x, y, w):
    q = np.zeros((w, w, 4), np.uint8); H, W = o.shape[:2]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + w)
    q[y0 - y:y1 - y, x0 - x:x1 - x] = o[y0:y1, x0:x1]; return q
if __name__ == '__main__':
    for p in P:
        a = np.array(Image.open(f'{D}/stage-{p}.webp').convert('RGBA'))
        fr = flat([clean(np.pad(a[:, i * 192:i * 192 + 192], ((0, 0), (0, 0), (0, 0))), p) for i in range(6)])
        o = [np.dstack([np.clip(c, 0, 255) * m[..., None], m * 255]).astype(np.uint8) for c, m in fr]
        Image.fromarray(np.concatenate(o, 1)).save(f'{D}/stage-{p}.webp', lossless=True, quality=100, method=6)
        x, y, w = CROP[p]
        Image.fromarray(np.concatenate([cut(q, x, y, w) for q in o], 1)).save(f'{D}/bandsrc-{p}.webp', lossless=True, quality=100, method=6)
        f, x, y, w = HEAD[p]
        Image.fromarray(cut(o[f], x, y, w)).save(f'{D}/pxsrc-{p}.webp', lossless=True, quality=100, method=6)
        # the three moods (happy, wince, sleepy) exist only as the old faces: the same cleaning
        a = np.array(Image.open(f'{D}/bandx-{p}.webp').convert('RGBA'))
        fr = flat([clean(a[:, i * 128:i * 128 + 128], p) for i in range(3)])
        Image.fromarray(np.concatenate([np.dstack([np.clip(c, 0, 255) * m[..., None], m * 255]).astype(np.uint8) for c, m in fr], 1)).save(f'{D}/bandx-{p}.webp', lossless=True, quality=100, method=6)
