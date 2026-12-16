#!/usr/bin/env node
/* Cards-out-of-code, phase 3 — the strings tables of 23-string-moves.js
   (STR_CONV, STR_WRITTEN, STR_OST) become data/strings.json, and the
   bars 3-4 that str4() used to build at deal time are baked into
   STR_TAIL alongside them. Wim's direction 2026-12-15: cards live
   outside the code. Design: ~/workspace/dasco-cards-data/DESIGN.md §1.4.

   This script is the PROVENANCE of data/strings.json: it evaluates the
   pre-extraction 23-string-moves.js in a vm and writes the finished
   tables as JSON. The data file is the artefact now; this script stays
   in tools/ so the move can be re-run against a pristine checkout (git
   worktree at the pre-extraction commit) and its output compared byte
   for byte.

     node tools/extract-phase3.mjs [--src DIR] [--out DIR]

   --src defaults to the repo's src/js, --out to the repo's data/.
   Exit is non-zero if any table is missing, any baked tail is wrong,
   or the JSON round-trip does not reproduce the evaluated structures
   exactly.

   THE FORMATS (the comments that lived with the code):
   - STR_WRITTEN (v1.0, written lines replacing random walks):
     [step, scale degree (7 = the key note an octave up), length in
     16ths, slide] over 4 bars. Each note still lands on the nearest
     note of the chord, so a line follows the progression. A card picks
     one of the lines for its style.
   - The conversational cards (v1.762, written at last — they were
     one-line stubs since v1.567): same format; a 5th field names a
     non-line event: 'h' a chord hit (4th field = accent), 'w' a swell,
     'f' a fall, 't' a tremolo span of that length. Rests are the
     conversation: bars 1-2 state, bars 3-4 answer or turn, spread over
     the phrase. Pitch still goes through hsPitch, so a colour note
     (borrowed) is kept unless it would rub a half step — Wim's v1.556
     rule.
   - STR_OST (v1.0 written ostinatos): 4 bars, one character per note
     slot (ost = 8ths, fastost = 16ths, slowost = quarters). 0-5 = which
     note of the chord, '.' = a rest. Each entry is
     [slot multiplier, note length, pattern strings]. fastost's
     patterns breathe (v1.0: bursts of 16ths with a breath after each —
     it ran through 14 of every 16 steps).

   THE BAKE (str4): at deal time the strings generator
   (24-generators.js) builds bars 1-2 (a 32-step grid) for the
   procedural styles and str4(st, p, r) writes bars 3-4 over a doubled
   copy of it, using one of 36 tiny builders in its W table. The
   builders retire here, per the DESIGN §1.4 ruling:
   - 25 styles' builders are deterministic and read nothing from the
     bars 1-2 grid except the doubling itself (swell, stab, offbeat,
     trem, falls, susrep, bloom, pushed, dotted, clave, octpulse,
     tremrise, tremgate, rain, offfalls, swellhit, twostabs, roll,
     runs, swelldrop, quarter, discooct, callswell, and the two
     no-op builders glidepad and countermel). For each of them this
     script rebuilds the style's canonical bars 1-2 (CANON32 below,
     transcribed verbatim from the constant-only branches of the
     generator in 24-generators.js at the extraction commit), runs
     the old str4 over it and stores steps 32-63 as STR_TAIL[style].
     The runtime str4 splices the tail onto the dealt bars 1-2; the
     seeded deal sweep over every style proves the splice reproduces
     the old builder output note for note.
   - 10 builders (held, answer, climb, descend, counter, fastost,
     slowost, ost, pizzost, phraseruns) could never run: those styles
     always reach str4 holding a finished 64-step phrase (written,
     ostinato or classic), so the `p.length < 64` call never fires
     for them. They retire unexecuted, with the table.
   - ONE builder stays code: the walk (the old W.line fallback, used
     by soar, octanswer, highhold and octwalk). It is not a phrase
     but a deal-time random walk — each deal walks differently, so
     there is no finished phrase to bake; freezing one sampled walk
     into data would change what those four styles deal. It is the
     family's named exception, kin to strClassic in 24-generators.js,
     which also still generates at deal time. The runtime str4 falls
     back to it for any style with no baked tail, exactly as the old
     (W[st] || W.line) fallback did.

   What stays code in 23-string-moves.js: strWritten and strOst (they
   act on the data), the walk, loadStrings, and the strings dealer
   terms elsewhere. Provenance of the formats: DESIGN §1.4. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, dflt) => {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : dflt;
};
const SRC = arg('src', join(root, 'src', 'js'));
const OUT = arg('out', join(root, 'data'));

/* pick / clamp exactly as 00-core.js defines them (str4's only helpers) */
const pick = (r, a) => a[Math.floor(r() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* rng exactly as 00-core.js defines it — the bake's builders are
   deterministic, but str4's signature takes r, so hand it a seeded one */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const src = readFileSync(join(SRC, '23-string-moves.js'), 'utf8');
const ctx = vm.createContext({ console, pick, clamp });
vm.runInContext(src + '\n;globalThis.__T = { STR_CONV, STR_WRITTEN, STR_OST, str4 };', ctx, {
  filename: '23-string-moves.js'
});
const { STR_CONV, STR_WRITTEN, STR_OST, str4 } = ctx.__T;
if (!Array.isArray(STR_CONV) || !STR_CONV.length) throw new Error('STR_CONV missing or empty');
if (!STR_WRITTEN || !Object.keys(STR_WRITTEN).length) throw new Error('STR_WRITTEN missing or empty');
if (!STR_OST || !Object.keys(STR_OST).length) throw new Error('STR_OST missing or empty');
if (typeof str4 !== 'function') throw new Error('str4 missing');

/* CANON32: each deterministic str4 style's bars 1-2, transcribed
   verbatim from the constant-only branches of the hstr generator in
   24-generators.js at the extraction commit (the branches read no
   knob, no seed and no r — the grid is a constant of the style). */
const blank = () => Array(32).fill(null);
const CANON32 = {
  swell() {
    const p = blank();
    p[0] = { t: 'swell', len: 14 };
    p[16] = { t: 'swell', len: 14 };
    return p;
  },
  stab() {
    const p = blank();
    p[0] = { t: 'stab' };
    p[30] = { t: 'hit' };
    return p;
  },
  offbeat() {
    const p = blank();
    [2, 6, 10, 18, 22, 26, 30].forEach((s, k) => {
      p[s] = { t: 'hit', v: k === 2 || k === 6 ? 1 : 0.7 };
    });
    return p;
  },
  trem() {
    const p = blank();
    for (let s = 0; s < 32; s++) if (s % 16 < 8) p[s] = { t: 'trem', v: s % 4 === 0 ? 1 : 0.6 };
    return p;
  },
  falls() {
    const p = blank();
    [0, 4, 8, 12, 16, 20, 24, 28].forEach((s, k) => {
      p[s] = { t: 'drip', v: k % 4 === 0 ? 1 : 0.8 };
    });
    return p;
  },
  susrep() {
    const p = blank();
    p[0] = { t: 'swell', len: 15 };
    for (let s = 2; s < 32; s += 2) if (s !== 16) p[s] = { t: 'trem', v: s % 4 === 2 ? 0.8 : 0.55 };
    p[16] = { t: 'swell', len: 15 };
    return p;
  },
  bloom() {
    const p = blank();
    p[0] = { t: 'swell', len: 30 };
    return p;
  },
  pushed() {
    const p = blank();
    [6, 14, 22, 30].forEach((s, k) => {
      p[s] = { t: 'hit', v: k % 2 ? 1 : 0.75 };
    });
    return p;
  },
  dotted() {
    const p = blank();
    [0, 3, 16, 19].forEach((s, k) => {
      p[s] = { t: 'hit', v: k % 2 ? 0.75 : 1 };
    });
    return p;
  },
  clave() {
    const p = blank();
    [0, 3, 6, 10, 12, 16, 19, 22, 26, 28].forEach((s, k) => {
      p[s] = { t: 'hit', v: s % 16 === 0 ? 1 : 0.7 };
    });
    return p;
  },
  octpulse() {
    const p = blank();
    for (let s = 0; s < 32; s += 2) if (s % 16 < 12) p[s] = { t: 'line', i: s % 4 ? 14 : 7, len: 1 };
    return p;
  },
  tremrise() {
    const p = blank();
    for (let s = 0; s < 32; s++) p[s] = { t: 'trem', v: 0.25 + (0.75 * s) / 31 };
    return p;
  },
  tremgate() {
    const p = blank();
    for (let s = 0; s < 32; s++) if (s % 4 < 2) p[s] = { t: 'trem', v: s % 8 === 0 ? 1 : 0.7 };
    return p;
  },
  rain() {
    const p = blank();
    for (let s = 0; s < 32; s += 2)
      if (s % 16 < 12) p[s] = { t: 'drip', v: s % 8 === 0 ? 1 : 0.85 - 0.04 * (s % 16) };
    return p;
  },
  offfalls() {
    const p = blank();
    [2, 6, 10, 14, 18, 22, 26, 30].forEach((s, k) => {
      p[s] = { t: 'drip', v: k % 2 ? 0.75 : 0.95 };
    });
    return p;
  },
  swellhit() {
    const p = blank();
    p[0] = { t: 'swell', len: 12 };
    p[14] = { t: 'hit' };
    p[16] = { t: 'swell', len: 12 };
    p[30] = { t: 'hit' };
    return p;
  },
  twostabs() {
    const p = blank();
    p[0] = { t: 'stab' };
    p[16] = { t: 'stab' };
    return p;
  },
  roll() {
    const p = blank();
    p[0] = { t: 'stab' };
    p[16] = { t: 'hit', v: 0.8 };
    [26, 27, 28, 29, 30, 31].forEach((s, k) => {
      p[s] = { t: 'hit', v: 0.75 + k * 0.05 };
    });
    return p;
  },
  runs() {
    const p = blank();
    for (let k = 0; k < 4; k++) {
      p[12 + k] = { t: 'run', i: 7 + k };
      p[28 + k] = { t: 'run', i: 9 + k };
    }
    p[0] = { t: 'stab' };
    return p;
  },
  swelldrop() {
    const p = blank();
    p[0] = { t: 'swell', len: 12 };
    p[12] = { t: 'fall' };
    p[16] = { t: 'swell', len: 12 };
    p[28] = { t: 'fall' };
    return p;
  },
  quarter() {
    const p = blank();
    for (let s = 0; s < 28; s += 4) p[s] = { t: 'hit', v: s % 16 === 0 ? 1 : s % 8 === 4 ? 0.75 : 0.55 };
    return p;
  },
  discooct() {
    const p = blank();
    [2, 6, 10, 14, 18, 22, 26, 30].forEach((s, k) => {
      p[s] = { t: 'line', i: k % 2 ? 14 : 7, len: 2 };
    });
    return p;
  },
  callswell() {
    const p = blank();
    p[0] = { t: 'stab' };
    [4, 6, 8].forEach((s, k) => {
      p[s] = { t: 'line', i: 11 + k, len: 2 };
    });
    p[16] = { t: 'swell', len: 14 };
    return p;
  },
  glidepad() {
    const p = blank();
    p[0] = { t: 'gpad' };
    p[16] = { t: 'gpad' };
    return p;
  },
  countermel() {
    const p = blank();
    [0, 8, 16, 24].forEach(s => (p[s] = { t: 'cm', strong: s % 16 === 0 }));
    return p;
  }
};

/* bake: run the old str4 over each style's canonical bars 1-2 and
   keep steps 32-63. The first half must come back untouched (str4
   only ever writes bars 3-4 over the doubling) — assert it. */
const STR_TAIL = {};
for (const st of Object.keys(CANON32)) {
  const p = CANON32[st]();
  const q = str4(st, p, rng(1234567));
  if (!Array.isArray(q) || q.length !== 64) throw new Error('str4(' + st + ') did not return 64 steps');
  if (JSON.stringify(q.slice(0, 32)) !== JSON.stringify(p))
    throw new Error('str4(' + st + ') touched bars 1-2 — the tail splice would not reproduce it');
  STR_TAIL[st] = q.slice(32);
}

const T = { STR_CONV, STR_WRITTEN, STR_OST, STR_TAIL };

/* canonical form: object keys sorted, array order kept — the round-trip ruler */
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object')
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

mkdirSync(OUT, { recursive: true });
const text = JSON.stringify(T, null, 2) + '\n';
if (canon(JSON.parse(text)) !== canon(T)) throw new Error('round-trip mismatch: strings.json');
writeFileSync(join(OUT, 'strings.json'), text);
console.log('strings.json written,', text.length, 'bytes');
console.log(
  'counts: STR_CONV', T.STR_CONV.length,
  '| STR_WRITTEN', Object.keys(T.STR_WRITTEN).length, 'styles,',
  Object.values(T.STR_WRITTEN).reduce((a, v) => a + v.length, 0), 'lines',
  '| STR_OST', Object.keys(T.STR_OST).length,
  '| STR_TAIL', Object.keys(T.STR_TAIL).length, 'styles'
);
