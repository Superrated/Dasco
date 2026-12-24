/* ---------- HOW LOUD THE EXPORT IS (roadmap phase 2, 2026-12-24; targets from docs/calibrate.md) ----------
   The mix WAV (and the MP3 made from it) is set to one of three levels, chosen on the EXPORT sheet and kept per phone:
     CLUB       -9 LUFS   as loud as a finished club track; the packs came out between -9.4 and -11.7, now they are alike
     STREAMING  -14 LUFS  what the streaming services play at, so nothing gets turned down
     SOFT       -16 LUFS  room above it, for a singer or a mastering engineer
   Only the finished mix is touched, after the render: one gain, and where that would push a peak over -1 dBTP a look-ahead limiter (3 ms, both sides
   together, 90 ms back). The stems keep their own level. */
const EXP_LEVELS = [
  ['club', 'CLUB', -9, 'As loud as a finished club track. For a DJ, a phone or a friend.'],
  ['stream', 'STREAMING', -14, 'The level streaming services play at, so they leave it alone.'],
  ['soft', 'SOFT', -16, 'Quiet, with room on top. For a singer or a mastering engineer.']
];
const EXP_CEIL = Math.pow(10, -1 / 20);
let EXP_LEVEL = 'stream'; /* 2026-12-24: the clean master; CLUB squeezes 5 dB out of the peaks, so it is a choice, not the start */
try {
  EXP_LEVEL = localStorage.getItem('dd_explevel') || 'stream';
} catch (e) {
  quiet(e);
}
const expLevel = () => EXP_LEVELS.find(l => l[0] === EXP_LEVEL) || EXP_LEVELS[0];
function expLevelSet(k) {
  EXP_LEVEL = k;
  try {
    localStorage.setItem('dd_explevel', k);
  } catch (e) {
    quiet(e);
  }
}
/* where the samples start in a WAV made by stemTap (24 bit, stereo) */
async function wavDataAt(blob) {
  const u = new Uint8Array(await blob.slice(0, 1024).arrayBuffer()),
    v = new DataView(u.buffer);
  let o = 12;
  while (o + 8 <= u.length) {
    const n = v.getUint32(o + 4, true);
    if (v.getUint32(o, false) === 0x64617461) return { at: o + 8, n: Math.min(n, blob.size - o - 8) };
    o += 8 + n + (n % 2);
  }
  return null;
}
/* one pass: gain g, peaks held under c. Reads and writes in pieces, so a whole song never sits in memory as floats */
async function loudPass(blob, W, g, c, loop) {
  const sr = 48000,
    LA = 144,
    rel = 1 - Math.exp(-1 / (0.09 * sr)),
    atk = 1 - Math.exp(-4 / LA),
    out = [blob.slice(0, W.at)],
    SL = 6 * 65536,
    /* the last LA frames wait here until the limiter has seen what comes after them */
    dl = new Float32Array(LA * 2),
    pk = new Float32Array(LA);
  let env = 1,
    w = 0,
    seen = 0,
    hold = 1,
    left = 0;
  const N = Math.floor(W.n / 6),
    head = new Uint8Array(await blob.slice(0, W.at).arrayBuffer());
  let crc = crc32Up(0, head);
  /* a loop comes round again: the limiter starts in the state its end leaves it in, so the seam stays silent */
  const PR = loop ? 24000 : 0;
  for (let o = -PR * 6; o < N * 6 + LA * 6; o += o < 0 ? PR * 6 : SL) {
    const pre = o < 0,
      u = pre
        ? new Uint8Array(await blob.slice(W.at + (N - PR) * 6, W.at + N * 6).arrayBuffer())
        : o < N * 6
          ? new Uint8Array(await blob.slice(W.at + o, W.at + Math.min(N * 6, o + SL)).arrayBuffer())
          : new Uint8Array(0),
      last = !pre && o + SL >= N * 6 + LA * 6,
      n = u.length / 6,
      m = pre ? PR : last ? N + LA - o / 6 : SL / 6,
      q = new Uint8Array(6 * Math.max(0, m));
    let z = 0;
    for (let i = 0; i < m; i++) {
      let l = 0,
        r = 0;
      if (i < n) {
        const b = i * 6;
        l = (((u[b] | (u[b + 1] << 8) | (u[b + 2] << 16)) << 8) >> 8) * (g / 8388608);
        r = (((u[b + 3] | (u[b + 4] << 8) | (u[b + 5] << 16)) << 8) >> 8) * (g / 8388608);
      }
      const p = Math.max(Math.abs(l), Math.abs(r)),
        need = p > c ? c / p : 1;
      /* the lowest gain any waiting frame asks for, held while it waits */
      if (need <= hold) {
        hold = need;
        left = LA;
      } else if (--left <= 0) {
        hold = 1;
        for (let k = 0; k < LA; k++) if (pk[k] > c && c / pk[k] < hold) hold = c / pk[k];
        left = hold < 1 ? LA : 0;
      }
      env += (hold - env) * (hold < env ? atk : rel);
      const a = dl[w * 2],
        b2 = dl[w * 2 + 1],
        pa = pk[w];
      dl[w * 2] = l;
      dl[w * 2 + 1] = r;
      pk[w] = p;
      w = (w + 1) % LA;
      if (pre || seen++ < LA) continue;
      const e = pa * env > c ? c / pa : env;
      for (const x of [a * e, b2 * e]) {
        const s = Math.max(-8388608, Math.min(8388607, Math.round(x * 8388607)));
        q[z++] = s & 255;
        q[z++] = (s >> 8) & 255;
        q[z++] = (s >> 16) & 255;
      }
    }
    if (z) {
      out.push(q.subarray(0, z));
      crc = crc32Up(crc, q.subarray(0, z));
    }
    await new Promise(r => setTimeout(r, 0));
  }
  if (W.at + N * 6 < blob.size) {
    const tail = new Uint8Array(await blob.slice(W.at + N * 6).arrayBuffer());
    out.push(tail);
    crc = crc32Up(crc, tail);
  }
  return { blob: new Blob(out, { type: 'audio/wav' }), crc };
}
/* the mix at the chosen level: { blob, crc, ld (its loudness), g (dB) }, or null when there is nothing to do */
async function loudMake(blob, ld, lufs, loop) {
  if (!ld || !isFinite(ld.lufs)) return null;
  const W = await wavDataAt(blob);
  if (!W || W.n < 48000) return null;
  /* never more than 12 dB up: a nearly empty groove stays quiet */
  const top = 12;
  let g = Math.min(top, lufs - ld.lufs),
    c = EXP_CEIL * 0.97,
    best = null;
  /* the limiter takes a little loudness away and lets a little peak through between the samples: up to three corrections */
  for (let k = 0; k < 4; k++) {
    const over = ld.tp * Math.pow(10, g / 20) > EXP_CEIL,
      b = await loudPass(blob, W, Math.pow(10, g / 20), over ? c : 4, loop),
      l = await loudOfBlob(b.blob, 48000);
    best = { ...b, ld: l, g };
    if (!over || (l.tp <= EXP_CEIL * 1.012 && (Math.abs(l.lufs - lufs) < 0.3 || g >= top))) break;
    if (l.tp > EXP_CEIL) c *= (EXP_CEIL / l.tp) * 0.995;
    if (lufs - l.lufs > 0.1) g = Math.min(top, g + Math.min(1.5, lufs - l.lufs));
  }
  return best;
}
/* the effects on their own: everything the reverb and the echoes send back, so the dry stems plus this come close to the mix */
function fxStem() {
  const g = G(1);
  [M.verbRet, M.echoOut, M.slapPan, ...(M.lppPan || []), M.kfx && M.kfx.ecOut].forEach(n => n && n.connect(g));
  return g;
}
