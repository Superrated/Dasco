"""The four step icons to the band's standard (2026-12-23, Wim): STYLE is the stage's own disco ball, VOCALS is Lola's own microphone;
SAMPLE IT (a record under a needle) and MIX (a desk) are drawn here, large, then brought down to 128 px in few colours with the band's outline.
   python3 tools/band-art/icons.py <dir with the finished stage-lead.webp> <outdir>"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
SRC, OUT = sys.argv[1], sys.argv[2]
E8, E4 = np.ones((3, 3), bool), N.generate_binary_structure(2, 1)
INK = (24, 12, 22)
def finish(rgb, on, k=40, spark=()):
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).quantize(k, dither=0).convert('RGB')
    c = np.array(im)
    ring = N.binary_dilation(on, E4) & ~on; ring |= N.binary_dilation(on | ring, E8) & ~on
    c[ring] = INK; a = on | ring
    o = np.dstack([c * a[..., None], a * 255]).astype(np.uint8)
    for x, y, r in spark:                      # gold twinkles with their own thin outline
        for col, g in ((INK, 1), ((255, 214, 92), 0)):
            for d in range(-r - g, r + g + 1):
                for px, py in((x + d, y), (x, y + d)):
                    for e in range(-g, g + 1):
                        for qx, qy in((px + e, py), (px, py + e)):
                            if 0 <= qx < 128 and 0 <= qy < 128 and (g == 0 or o[qy, qx, 3] == 0): o[qy, qx] = (*col, 255)
        for qx in range(-2, 3):                # a fuller heart
            for qy in range(-2, 3):
                if abs(qx) + abs(qy) <= 2 and 0 <= x + qx < 128 and 0 <= y + qy < 128: o[y + qy, x + qx] = (255, 236, 160, 255)
        o[y, x] = (255, 255, 245, 255)
    return Image.fromarray(o)
yy, xx = np.mgrid[:128, :128]
# STYLE: the stage's ball, with the room's teal and pink in its mirrors
pl = np.array(Image.open('stage-plate.webp').convert('RGB')).astype(float)
cx, cy, R = 448, 70, 60.5
b = pl[cy - 62:cy + 58, cx - 64:cx + 64]; c = np.zeros((128, 128, 3)); c[4:124] = b; c = np.roll(c, 0, 0)
d = np.hypot(xx - 64, yy - 66); on = d < R
t = np.clip((xx - 64) / 60 + (yy - 66) / 160, -1, 1); l = c.mean(-1, keepdims=True) / 255
teal, pink = np.array([64, 214, 205.]), np.array([255, 92, 168.])
w = np.clip(np.abs(t) * 1.15 - .18, 0, .82)[..., None] * (.55 + .45 * (1 - np.abs(l - .55) * 1.2))
tint = np.where((t < 0)[..., None], teal, pink) * (.25 + l * 1.0)
c = c * (1 - w) + tint * w
finish(c, on, 48, [(12, 22, 6), (117, 30, 5), (110, 112, 6)]).save(f'{OUT}/tilesrc-style.webp', lossless=True, method=6)
# VOCALS: Lola's microphone, its head and neck, doubled the pixel-art way (EPX keeps the edges clean)
m = np.array(Image.open(f'{SRC}/stage-lead.webp').convert('RGBA'))[:, 4 * 192:5 * 192]
def epx(a):
    h, w = a.shape[:2]; P = a; p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    U, D_, L, R_ = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    eq = lambda i, j: (i == j).all(-1, keepdims=True)
    o = np.zeros((h * 2, w * 2, 4), a.dtype)
    o[::2, ::2] = np.where(eq(L, U) & ~eq(L, D_) & ~eq(U, R_), U, P); o[::2, 1::2] = np.where(eq(U, R_) & ~eq(U, L) & ~eq(R_, D_), R_, P)
    o[1::2, ::2] = np.where(eq(D_, L) & ~eq(D_, R_) & ~eq(L, U), L, P); o[1::2, 1::2] = np.where(eq(R_, D_) & ~eq(R_, U) & ~eq(D_, L), D_, P)
    return o
q = epx(m[92:154, 134:186]); on = (q[..., 3] > 0) & (q[..., :3].sum(-1) > 90)
on = N.binary_fill_holes(on); lab, n = N.label(on); on = lab == 1 + np.argmax(N.sum(on, lab, range(1, n + 1)))
xs, ys = np.where(on.any(0))[0], np.where(on.any(1))[0]; q, on = q[ys[0]:, xs[0]:xs[-1] + 1], on[ys[0]:, xs[0]:xs[-1] + 1]
c = np.zeros((128, 128, 3)); O = np.zeros((128, 128), bool); x0 = 64 - q.shape[1] // 2; h = min(122, q.shape[0])
c[6:6 + h, x0:x0 + q.shape[1]] = q[:h, :, :3]; O[6:6 + h, x0:x0 + q.shape[1]] = on[:h]
l = c.mean(-1, keepdims=True) / 255; s = np.clip((xx - 64) / 50, -1, 1)[..., None]
c = c * .74 + .26 * np.where(s < 0, teal, pink) * l * 1.15 * np.abs(s) + .26 * c * (1 - np.abs(s))
finish(c * 1.06, O, 36, [(16, 24, 6), (112, 20, 5), (113, 92, 6)]).save(f'{OUT}/tilesrc-vox.webp', lossless=True, method=6)
K = 8; Z = 128 * K
def down(im): return np.array(im.resize((128, 128), Image.LANCZOS)).astype(float)
def mask(fn):
    im = Image.new('L', (Z, Z)); fn(ImageDraw.Draw(im)); return np.array(im.resize((128, 128), Image.BOX)) > 127
def S(*v): return [int(q * K) for q in v]
# SAMPLE IT: a record, two sheens of light across the grooves, a coral and gold label, a needle in the groove
cx, cy, R = 60, 66, 57
d = np.hypot(xx + .5 - cx, yy + .5 - cy); an = np.arctan2(yy - cy, xx - cx)
g = 30 + 9 * (np.floor(d / 2.6) % 2)
sheen = np.clip(np.cos((an + 2.35) * 2), 0, 1) ** 9
c = np.stack([g * 1.05, g * .9, g * 1.08], -1)
top = (np.sin(an) < 0)[..., None]
c = c + sheen[..., None] * np.where(top, np.array([90, 190, 190.]), np.array([225, 95, 160.])) * (.62 + .38 * (np.floor(d / 2.6) % 2))[..., None]
c[(d > 53.5)] = [62, 50, 66]; c[(np.abs(d - 41) < .9) | (np.abs(d - 29.5) < .8)] = [16, 10, 18]
lb = d < 21; c[lb] = [238, 96, 88]; c[lb & (yy < cy - 3) & (d < 21)] = [250, 128, 104]; c[(d < 21) & (d > 18.4)] = [255, 206, 92]
c[(np.abs(yy - cy - 8) < 1.6) & (d < 15)] = [255, 206, 92]; c[(np.abs(yy - cy + 9) < 1.2) & (d < 13)] = [255, 232, 190]
c[d < 3.6] = [255, 240, 205]; c[d < 1.9] = INK
on = d < R
arm = Image.new('RGBA', (Z, Z)); D = ImageDraw.Draw(arm)
def limb(pts, w, col): D.line([tuple(S(*p)) for p in pts], fill=col, width=int(w * K), joint='curve'); [D.ellipse(S(p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2), fill=col) for p in pts]
P = [(112, 18), (110, 62), (88, 92)]
limb(P, 10.5, INK); limb(P, 6, (168, 176, 196)); limb([(p[0] - 1.1, p[1] - .4) for p in P], 2.2, (240, 246, 255))
D.ellipse(S(100, 6, 124, 30), fill=INK); D.ellipse(S(102.2, 8.2, 121.8, 27.8), fill=(214, 160, 52)); D.ellipse(S(104, 9, 119, 24), fill=(255, 210, 96)); D.ellipse(S(108.5, 14.5, 115.5, 21.5), fill=(150, 98, 30))
h = [(92, 84), (98, 92), (85, 105), (77, 97)]
D.polygon([tuple(S(*p)) for p in h], fill=INK, outline=INK, width=int(4.5 * K)); D.line([tuple(S(*p)) for p in h + h[:2]], fill=INK, width=int(4.5 * K), joint='curve'); D.polygon([tuple(S(*p)) for p in h], fill=(255, 206, 92)); D.polygon([tuple(S(*p)) for p in [(92, 84), (95, 88), (82, 101), (77, 97)]], fill=(255, 236, 160))
A = down(arm); a = A[..., 3:] / 255; c = c * (1 - a) + A[..., :3] * a; on = on | (A[..., 3] > 127)
finish(c, on, 44).save(f'{OUT}/tilesrc-sample.webp', lossless=True, method=6)
# MIX: a small desk with wooden cheeks, lamps, four faders in the parts' colours
im = Image.new('RGB', (Z, Z)); D = ImageDraw.Draw(im); rr = lambda x0, y0, x1, y1, r, f: D.rounded_rectangle(S(x0, y0, x1, y1), int(r * K), fill=f)
rr(5, 10, 123, 118, 9, (120, 66, 38)); rr(5, 10, 123, 60, 9, (164, 96, 54)); D.rectangle(S(5, 40, 123, 60), fill=(142, 80, 45))
for y in(24, 47, 72, 97): D.line([tuple(S(6, y)), tuple(S(14, y + 3))], fill=(96, 50, 30), width=K); D.line([tuple(S(114, y + 2)), tuple(S(122, y))], fill=(96, 50, 30), width=K)
rr(15, 10, 113, 118, 4, (24, 88, 92)); rr(15, 10, 113, 114, 4, (38, 132, 132)); rr(17, 12, 111, 36, 3, (56, 164, 160)); rr(17, 14, 111, 112, 3, (40, 138, 138))
COL = [(238, 120, 74), (164, 150, 236), (250, 180, 40), (238, 118, 164)]; LV = [70, 52, 84, 60]
for i, (co, y) in enumerate(zip(COL, LV)):
    x = 28.5 + i * 23.8
    D.ellipse(S(x - 8.5, 17, x + 8.5, 34), fill=INK); D.ellipse(S(x - 7, 18.4, x + 7, 32.4), fill=tuple(int(q * .72) for q in co)); D.ellipse(S(x - 6, 18.6, x + 5, 29.6), fill=co)
    a = -2.3 + i * 1.15; D.line([tuple(S(x, 25.4)), tuple(S(x + 6 * math.sin(a), 25.4 - 6 * math.cos(a)))], fill=(255, 246, 224), width=int(2.4 * K))
    rr(x - 3, 42, x + 3, 108, 3, INK); rr(x - 1.2, y, x + 1.2, 106, 1, co)
    for t in range(5): D.line([tuple(S(x - 8.5, 48 + t * 13.4)), tuple(S(x - 5, 48 + t * 13.4))], fill=(150, 214, 206), width=int(1.4 * K))
    rr(x - 9.5, y - 7.5, x + 9.5, y + 8.5, 3, INK); rr(x - 7.8, y - 6, x + 7.8, y + 6.8, 2, tuple(int(q * .66) for q in co)); rr(x - 7.8, y - 6, x + 7.8, y + 3.4, 2, co); rr(x - 7.8, y - 6, x + 7.8, y - 3.4, 1.4, tuple(min(255, int(q * .55 + 125)) for q in co)); rr(x - 7.8, y - 1.1, x + 7.8, y + .9, .4, (255, 248, 230))
finish(down(im), mask(lambda D: D.rounded_rectangle(S(5, 10, 123, 118), 9 * K, fill=255)), 96).save(f'{OUT}/tilesrc-mix.webp', lossless=True, method=6)
