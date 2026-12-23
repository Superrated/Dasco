"""Restores the band's drawings (2026-12-23, Wim: "can you do it better?"). Nothing is redrawn: the background removal had
eaten the black with the backdrop (grey pupils, no outlines, a grey ghost line round every animal, loose specks).
Reads the originals from git, writes the faces, the head crops and the stage figures:
    python3 tools/band-art/restore.py <outdir> [ref]   (faces go to art/, stage-*.webp to the repo root)"""
import io, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N

OUT, REF = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else '363a880')
SZ = 128   # a frame: 128 for the faces, 192 for the full figures on the start screen
INK = np.array([26, 14, 22])
E8 = np.ones((3, 3), bool)
def load(n):
    return np.array(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{REF}:{n}.webp']))).convert('RGBA')).astype(float)
def sat_lum(c):
    mx, mn = c.max(-1), c.min(-1)
    return (mx - mn) / np.maximum(mx, 1), c @ [.299, .587, .114]
def box(x0, y0, x1, y1):
    m = np.zeros((SZ, SZ), bool); m[y0:y1, x0:x1] = True; return m
METAL = {'lead': box(84, 40, 128, 128), 'drums': box(84, 62, 128, 128)}   # the microphone, the drum stand: really grey
def guitar():
    a = load('art/bandsrc-bass')[:, :128]
    im = Image.new('1', (128, 128))
    ImageDraw.Draw(im).polygon([(15, 126), (16, 119), (24, 113), (31, 113), (33, 118), (40, 118), (48, 109), (56, 106), (62, 106), (61, 114), (66, 115),
        (80, 108), (102, 98), (104, 95), (110, 94), (117, 92), (119, 96), (119, 105), (112, 109), (106, 108), (90, 116), (72, 126)], fill=1)
    m, c = np.array(im) & (a[..., 3] > 110), a[..., :3].copy()
    teal = c[..., 1] > c[..., 0] * 1.08
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    red = np.stack([np.minimum(255, g * 1.62), r * .8 + g * .56, r * .8 + b * .58], -1)   # the coral of her guitar on the stage
    c = np.where(teal[..., None], red, c)
    s, l = sat_lum(c)
    c[(s < .25) & (l < 150)] = INK
    c[m & ~N.binary_erosion(m, N.generate_binary_structure(2, 1), border_value=1)] = INK
    return m, c
def frame(a, p, k, f):
    c, solid = a[..., :3].copy(), a[..., 3] > 110
    keep = METAL.get(p, np.zeros((128, 128), bool)) if SZ == 128 else np.zeros((SZ, SZ), bool)
    if SZ == 192:
        if p == 'lead':
            keep = box(118, 55, 192, 192)
            # three of Lola's frames still had the dark backdrop as a box behind her
            dark = solid & (np.abs(c - np.array([32, 21, 27])).max(-1) < 14)
            lab, n = N.label(dark)
            for i in range(1, n + 1):
                m = lab == i
                if m.sum() > 60: solid &= ~m
        if p in ('bass', 'hstr'): keep = box(0, 150, 192, 192)   # his boots, her legs
        if p == 'drums': keep = ~box(62, 26, 136, 98)   # the stands and cymbals are really grey
    s, l = sat_lum(c)
    grey = (s < .2) & (l < 196)
    # 1. the ghost line: grey pixels on the outside edge, peeled off
    for _ in range(4):
        edge = solid & N.binary_dilation(~N.binary_fill_holes(solid), E8)
        solid &= ~(edge & grey & ~keep)
    # 2. loose specks
    lab, n = N.label(solid, E8)
    if n > 1:
        sz = N.sum(solid, lab, range(1, n + 1))
        big = np.isin(lab, [i + 1 for i, z in enumerate(sz) if z == max(sz)])
        near = N.binary_dilation(big, E8, 6)
        ok = []
        for i, z in enumerate(sz):                       # a coloured bit beside the body (a tuning peg, a cymbal) stays
            m = lab == i + 1; ys = np.where(m)[0]
            if z >= 40 and np.ptp(ys) > 3 or z >= 5 and (m & near).any() and (s[m] > .3).mean() > .5 and np.ptp(ys) > 1: ok.append(i + 1)
        solid = np.isin(lab, ok)
    # 3. black again where it went grey (pupils, lashes, rims, shadows)
    if p != 'keys':
        g = solid & (s < .22) & (l < 185) & ~keep
        t = np.clip((l - 150) / 35, 0, 1)[..., None]
        dark = INK + (np.clip(l - 60, 0, 90) * .25)[..., None]
        c = np.where(g[..., None], dark * (1 - t) + c * t, c)
    # 4. Otto: his mouth and arm lines had come out white; and the drum is one colour in every frame
    if p == 'drums':
        s2, l2 = sat_lum(c)
        purple = solid & (c[..., 2] > c[..., 1] * 1.25) & (c[..., 0] < 190) & (l2 < 160)
        white = solid & (s2 < .2) & (l2 > 185)
        pupil = N.binary_dilation((l2 < 70) & solid, E8, 3)
        near = N.uniform_filter(purple.astype(float), 7) > .42
        line = white & near & ~pupil & ~keep & (box(0, 0, 192, 70) if SZ == 192 else True)
        c[line] = [58, 30, 88]
        if k == 'bandsrc' and f == 0:
            m = box(50, 68, 96, 112) & solid & (c[..., 1] > c[..., 0] * 1.12) & (c[..., 2] > c[..., 0] * 1.05)
            v = (c[m] @ [.299, .587, .114]) / 130
            c[m] = np.clip(np.outer(v, [232, 98, 92]), 0, 255)
    if p == 'perc' and SZ == 128:   # Mambo's arm and drum outlines had come out white
        s2, l2 = sat_lum(c)
        c[solid & (s2 < .22) & (l2 > 165) & box(0, 72, 128, 128)] = [52, 26, 22]
    if p == 'chank' and SZ == 128:  # Foxy's guitar was cut down to its lowest edge: she plays the Sergeant's model, in her coral
        c[121:], solid[121:] = c[120], solid[120] & box(26, 0, 106, 128)[120]
        solid &= ~box(106, 106, 128, 128)
        m, g = GUITAR
        c[m], solid = g[m], solid | m
    # 5. small holes closed, then one clean dark outline round the whole figure
    filled = N.binary_closing(np.pad(solid, 3), E8, 1)[3:-3, 3:-3] | solid
    c[filled & ~solid] = INK
    ring = N.binary_dilation(filled, N.generate_binary_structure(2, 1)) & ~filled
    c[ring] = INK
    o = np.zeros((SZ, SZ, 4), np.uint8)
    o[..., :3] = np.clip(c, 0, 255); o[..., 3] = np.where(filled | ring, 255, 0)
    o[o[..., 3] == 0] = 0
    return o
GUITAR, strips = guitar(), {}
for p in ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr']:
    for k, n in (('bandsrc', 6), ('bandx', 3)):
        a = load(f'art/{k}-{p}')
        o = np.concatenate([frame(a[:, i * 128:i * 128 + 128], p, k, i) for i in range(n)], 1)
        q = Image.fromarray(o[..., :3]).quantize(160, dither=0).convert('RGB')   # pixel art: few colours, small file
        o[..., :3] = np.where(o[..., 3:] > 0, np.array(q), 0)
        Image.fromarray(o).save(f'{OUT}/{k}-{p}.webp', lossless=True, quality=100, method=6)
        if k == 'bandsrc': strips[p] = o
# the small faces (the step strip, the writer's jump row): the head out of the restored drawing, not a 32-pixel redraw
HEAD = {'drums': (5, 24, 14, 74), 'bass': (0, 8, 4, 78), 'keys': (5, 24, 14, 80), 'chank': (0, 23, 6, 80), 'perc': (0, 26, 6, 70), 'lead': (1, 26, 26, 72), 'hstr': (3, 34, 6, 60)}
for p, (f, x, y, w) in HEAD.items():
    Image.fromarray(strips[p][y:y + w, f * 128 + x:f * 128 + x + w]).save(f'{OUT}/pxsrc-{p}.webp', lossless=True, quality=100, method=6)
SZ = 192
for p in ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr']:
    a = load(f'stage-{p}')
    o = np.concatenate([frame(a[:, i * 192:i * 192 + 192], p, 'stage', i) for i in range(6)], 1)
    q = Image.fromarray(o[..., :3]).quantize(160, dither=0).convert('RGB')
    o[..., :3] = np.where(o[..., 3:] > 0, np.array(q), 0)
    Image.fromarray(o).save(f'{OUT}/stage-{p}.webp', lossless=True, quality=100, method=6)
