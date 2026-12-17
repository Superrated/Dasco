#!/usr/bin/env node
/* CARD FORMAT v2, the converter (card upgrade stage 2, 2026-12-17). Tools and data only: the app does not read v2 yet.

     node tools/cards/convert.mjs            writes data/v2/hooks.json and data/v2/strings.json
     node tools/cards/convert.mjs --check    exits 1 when the files on disk differ from a fresh conversion

   The format is in docs/card-format-v2.md. This is the automatic first conversion (plan-of-attack 4.3): today's
   cards in the new language, nothing rewritten by ear yet. Hand decisions live in tools/cards/declare.json and
   win over what the converter works out. */
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness/harness.mjs';

const app = await loadWholeApp();
const A = JSON.parse(
  evalIn(
    app,
    `JSON.stringify({styles:STR_STYLES,skip:STR_SKIP.concat(typeof HSTR_SKIP!=='undefined'?HSTR_SKIP:[]),role:STR_ROLE,names:STR_NAMES,
      home:ROOM_HOME,arps:Object.keys(ARP_PRESETS),deal:HOOK_LIB.map((H,i)=>hookDealOk(i)),sus:STR_SUSTAINING,world:STR_WORLD})`
  )
);
const HOOKS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hooks.json'), 'utf8')).HOOK_LIB;
const STR = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/strings.json'), 'utf8'));
const DECL = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/cards/declare.json'), 'utf8'));
/* the measured hook x strings matrix (tools/cards/pair-matrix.json): a hook card AVOIDS the strings cards whose pair
   trouble (notes), averaged over the Sound Worlds, is above AVOID_OVER, and the strings cards that enter ON TOP of
   it (timing: more than ONTOP_OVER % of their onsets start inside a sounding hook note; on Wim's 23 rated grooves
   that is 1 / 3 / 28 % at 4 / 3 / 2 stars or fewer, tools/lab/pairtime.py --rated). `avoid` is both together;
   `avoid_t` names the ones avoided for the timing alone. Every hook keeps at least KEEP strings cards (the cleanest
   ones); a hook that needed that floor is marked tight: it is a card to rewrite or park, not to pair. */
const PM = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/cards/pair-matrix.json'), 'utf8'));
const AVOID_OVER = 10,
  ONTOP_OVER = 10,
  KEEP = 12,
  idOf = Object.fromEntries(Object.entries(A.names).map(([id, n]) => [n.toUpperCase(), id]));
/* Wim 2026-12-17: a piano under a string pad is a sound he wants to keep. So a piano card never avoids a strings
   card that is a bed (pad, tremolo): the lab's "crowding" there is the style, not a fault. */
function avoidOf(n, piano) {
  const R = PM.hooks[n],
    T = (PM.ontop || {})[n];
  if (!R) return null;
  const bed = id => piano && DECL.strings[id] && DECL.strings[id].rel === 'bed';
  /* the mean over the worlds the hook played in (null = it played nothing there) */
  const avg = (M, k) => {
    const v = M.map(r => r[k]).filter(x => x != null);
    return v.length ? v.reduce((a, x) => a + x, 0) / v.length : 0;
  };
  const mean = PM.strs
    .map((s, k) => {
      const id = idOf[s],
        note = bed(id) ? 0 : avg(R, k),
        time = bed(id) || !T ? 0 : avg(T, k);
      return [id, note / AVOID_OVER + time / ONTOP_OVER, note, time];
    })
    .sort((a, b) => a[1] - b[1]);
  const good = x => x[2] <= AVOID_OVER && x[3] <= ONTOP_OVER,
    ok = mean.filter(good).length,
    keep = new Set((ok >= KEEP ? mean.filter(good) : mean.slice(0, Math.min(KEEP, mean.length))).map(x => x[0])),
    out = mean.filter(x => !keep.has(x[0]));
  return { avoid: out.map(x => x[0]).sort(), avoid_t: out.filter(x => x[2] <= AVOID_OVER).map(x => x[0]).sort(), tight: ok < KEEP ? 1 : 0, clean: ok };
}

/* ---------- hooks ---------- */
/* a chord-tone number (0 root, 1 third, 2 fifth, 3 seventh, +4 per octave) plus the card's scale-step offset, read
   over the home chord, as a step of the key: 0 = the key's root, 7 = the octave above */
const degOf = (c, sd) => 2 * (((c % 4) + 4) % 4) + 7 * Math.floor(c / 4) + (sd || 0);
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);

function hookV2(H, i) {
  const D = DECL.hooks[H.n] || {},
    ev = H.ev,
    chordHits = ev.some(e => /[hr]/.test(e[3] || '')),
    grown = !ev.length && (H.shadow || H.fits),
    isArp = H.r === 'ARP' || A.arps.includes(H.n);
  /* follow: chord = every note is a chord-tone number and moves with the chord (arps, stabs, chord-playing piano);
     key = every note is a step of the key and keeps its pitch while the chords move (the landing rule fits the
     marked notes). One field replaces stay / reshape. */
  const follow = D.follow || (isArp || chordHits || H.r === 'STAB' || H.r === 'PIANO' ? 'chord' : 'key');
  const out = { n: H.n, role: (D.role || H.r).toLowerCase(), follow, voice: chordHits ? 'chords' : 'line' };
  if (grown) {
    out.from = 'bass';
    out.grow = H.shadow || 'fits';
  }
  const bars = H.bars || (ev.some(e => e[0] >= 32) ? 4 : ev.some(e => e[0] >= 16) ? 2 : 1);
  if (ev.length) out.bars = bars;
  let last = null;
  const steps = [];
  out.notes = ev.map((e, k) => {
    const [s, c, len, fl = '', sd = 0] = e;
    if (follow === 'chord' || H.mode === 'scale') return sd ? [s, c, len, fl, sd] : fl ? [s, c, len, fl] : [s, c, len];
    const d = degOf(c, sd),
      next = ev[k + 1],
      gap = next ? next[0] - (s + len) : 99,
      /* a landing note: on beat 1 or 3, a quarter note or longer, an accent on a beat, or the note a phrase ends
         on (a quarter or more of silence after it). The landing rule fits these to the chord; the rest pass. */
      land = s % 8 === 0 || len >= 4 || (s % 4 === 0 && fl.includes('a')) || gap >= 4;
    if (last != null) steps.push(Math.abs(d - last));
    last = d;
    const m = (land ? 'L' : '') + fl;
    return m ? [s, d, len, m] : [s, d, len];
  });
  if (H.mode === 'scale') out.lang = 'scale-index'; /* MOTIF FOUR: already written in the scale, its own numbering */
  if (follow === 'key' && ev.length && H.mode !== 'scale') {
    const ds = out.notes.map(x => x[1]);
    out.span = [Math.min(...ds), Math.max(...ds)];
    out.shape = { step: pct(steps.filter(x => x === 1).length, steps.length), leap: pct(steps.filter(x => x >= 3).length, steps.length), repeat: pct(steps.filter(x => x === 0).length, steps.length) };
  }
  if (A.home.lead[H.n] != null) out.home = A.home.lead[H.n];
  const cover = new Set();
  ev.forEach(([s, , len]) => {
    if (len >= 4) for (let u = s; u < s + len; u++) cover.add(u);
  });
  if (ev.length) {
    out.busy = Math.round((ev.length * 4) / bars); /* notes per 4 bars as written */
    out.held = pct(cover.size, 16 * bars); /* % of the card under notes a quarter or longer */
  }
  for (const k of ['snd', 'echo', 'nf', 'osw', 'breath', 'full', 'ctop', 'dodge']) if (H[k] != null) out[k] = H[k];
  const av = avoidOf(H.n, out.role === 'piano');
  if (av) {
    out.avoid = av.avoid;
    if (av.avoid_t.length) out.avoid_t = av.avoid_t; /* avoided for the timing alone (the strings enter on top of the hook) */
    if (av.tight) out.tight = av.clean; /* how many strings cards are clean with it: fewer than the floor */
  }
  if (!A.deal[i]) out.park = 'not dealt today';
  if (D.park) out.park = D.park;
  out.was = i; /* its number in data/hooks.json, for the converter and the A/B only */
  return out;
}

/* ---------- strings ---------- */
const famOf = st => (STR.STR_WRITTEN[st] ? 'written' : STR.STR_OST[st] ? 'ostinato' : STR.STR_TAIL[st] ? 'figure' : 'code');
function strV2(st) {
  const D = DECL.strings[st];
  if (!D) throw new Error('tools/cards/declare.json has no strings entry for ' + st);
  const n = A.names[st].toUpperCase(),
    out = { id: st, n, role: D.role, rel: D.rel, tones: D.tones, source: famOf(st) };
  const home = A.home.hstr[n];
  if (home != null) out.home = home;
  out.held = D.held ? 1 : 0;
  if (A.skip.includes(st)) out.park = 'skipped today';
  return out;
}

const hooks = { v: 2, note: 'Card format v2 (docs/card-format-v2.md). Generated by tools/cards/convert.mjs from data/hooks.json; not read by the app yet.', cards: HOOKS.map(hookV2) };
const strings = {
  v: 2,
  note: 'Card format v2 (docs/card-format-v2.md). Declarations from tools/cards/declare.json; the patterns stay in data/strings.json and the code.',
  pair: DECL.pair,
  cards: A.styles.map(strV2)
};
const txt = o =>
  JSON.stringify(o, null, 1)
    .replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+("[^"]*"))?(?:,\s+(-?[\d.]+))?\s+\]/g, (m, a, b, c, d, e) => `[${[a, b, c, d, e].filter(x => x != null).join(',')}]`)
    .replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1,$2]')
    .replace(/\[(\s+"[a-z0-9]+",?)+\s+\]/g, m => m.replace(/\s+/g, ' ').replace('[ ', '[').replace(' ]', ']')) + '\n';
const files = { 'data/v2/hooks.json': txt(hooks), 'data/v2/strings.json': txt(strings) };
if (process.argv.includes('--check')) {
  let bad = 0;
  for (const f in files) if (!fs.existsSync(path.join(ROOT, f)) || fs.readFileSync(path.join(ROOT, f), 'utf8') !== files[f]) (bad = 1), console.log('STALE ' + f);
  process.exit(bad);
}
fs.mkdirSync(path.join(ROOT, 'data/v2'), { recursive: true });
for (const f in files) fs.writeFileSync(path.join(ROOT, f), files[f]);
const K = hooks.cards.filter(c => c.follow === 'key' && c.shape);
console.log(`hooks: ${hooks.cards.length} cards, follow key ${hooks.cards.filter(c => c.follow === 'key').length}, chord ${hooks.cards.filter(c => c.follow === 'chord').length}, from the bass ${hooks.cards.filter(c => c.from).length}`);
console.log(`key cards as converted: step ${Math.round(K.reduce((a, c) => a + c.shape.step, 0) / K.length)}%, leap ${Math.round(K.reduce((a, c) => a + c.shape.leap, 0) / K.length)}%, repeat ${Math.round(K.reduce((a, c) => a + c.shape.repeat, 0) / K.length)}% (mean of ${K.length} cards)`);
const AV = hooks.cards.filter(c => c.avoid);
console.log(`avoid lists: ${AV.length} hooks, ${AV.reduce((a, c) => a + c.avoid.length, 0)} of ${AV.length * PM.strs.length} pairs avoided (${AV.reduce((a, c) => a + (c.avoid_t || []).length, 0)} for the timing alone); tight (fewer than ${KEEP} clean strings cards): ${AV.filter(c => c.tight != null).map(c => c.n + ' ' + c.tight).join(', ')}`);
console.log(`strings: ${strings.cards.length} cards`);
process.exit(0);
