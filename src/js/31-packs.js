/* ---------- SONG PACKS (v1.0 rework) ----------
   The last card pick of the walk. A pack is one coherent song recipe for one style: every transition of the same kind
   sounds the same all song long, and the biggest version is kept for the way into the PEAK.
   - era, pump, swing: the style's sounds and feel (only used where you have not chosen your own). Tempo comes from the
     world deal: a fresh groove draws it from the pack's home range (PACK_TEMPO below); a pack pick never moves it, and
     a tempo you set by hand (bpmSet) is yours and carries into the next groove
   - fill:  [block-end fill, mid-block fill]      fillRate: how many of the planned fills actually play
   - build: [the normal build-up, the big one into the PEAK]     drop: [normal landing, the big landing]
   - down:  [into the BREAK, into the OUTRO]      mid: the one way the beat breathes inside a repeated block
   - brk:   what the BREAK is made of              blk: what INTRO, RIDE and OUTRO play, and filter positions per block
   - map:   the song's own order of blocks, taken from arrangement breakdowns of real tracks in that style and fitted to the length you chose
            (letter = block, number = how many in a medium song, small letter = left out when the song is short)
   - sig:   an optional signature move (keyUp: the peak jumps up a whole tone the second time round)
   WHERE THE NUMBERS COME FROM: 23 reference songs through the Song Analyzer (14 filter/disco house, 6 modern disco, 3 classic disco)
   plus genre research for the styles the corpus does not cover (machine disco, Italo, cosmic, garage, jack, boogie).
   Corpus findings used here: build-ups are short (2-3 bars, half of them exactly 2); the filter opening is the main build (65-75%),
   risers and swells come second in filter house (48%), snare rolls are a modern-disco thing (62% there, 9-22% in filter house),
   the kick drops out in about a third of builds; a song has about 2 builds and 2-4 drops; a breakdown is 8 bars and loses the bass
   (80-100%), keeping guitar + chords (filter house) or hook + chords (modern disco); drum fills are rare (a snare fill on 17-36%
   of phrase ends, kick and percussion fills under 10%); filter-house intros are drums + the guitar loop, the bass comes in later;
   tempo 120-131 (median 125) for filter house, 118-125 modern disco, 123-128 classic; swing 58-63% house, 53% modern, straight classic. */
/* v0.229 SONG LENGTH: separate from the pack. 8 forms from a radio edit to a 12-minute DJ cut (blocks of 8 bars; minutes depend on the tempo) */
const SONG_FORMS = {
  radio: [0, 8, 2, 4, 3, 4, 5, 6, 6, 4, 7],
  club: [0, 0, 1, 8, 2, 3, 4, 4, 5, 5, 6, 6, 3, 4, 6, 7, 7],
  classic: [0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 6, 6, 3, 3, 6, 6, 7, 7],
  extended: [0, 0, 0, 1, 1, 1, 8, 8, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 6, 6, 6, 7, 7, 7],
  dj: [0, 0, 0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 4, 6, 6, 2, 1, 1, 0, 0, 0, 0],
  twobreak: [0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 6, 3, 3, 1, 1, 7, 7, 7],
  hypnotic: [
    0, 0, 0, 1, 1, 1, 1, 8, 8, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 3, 3, 3, 2, 2, 1, 1, 1, 0, 0, 0, 7, 7
  ],
  djcut: [
    0, 0, 0, 0, 1, 1, 1, 1, 8, 8, 8, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 3, 3, 3, 4, 4, 6, 6, 2, 2, 1,
    1, 1, 0, 0, 0, 0
  ],
  long: [0, 0, 0, 1, 1, 1, 8, 8, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 6, 6, 6, 7, 7, 7],
  short: [0, 1, 8, 2, 3, 4, 4, 5, 6, 6, 3, 6, 7]
};
const FORMS = [
  ['radio', 'RADIO EDIT', 'straight to the hook, one break'],
  ['club', 'CLUB EDIT', 'short intro, one break, two peaks'],
  ['classic', 'CLASSIC', 'the full disco story'],
  ['extended', 'EXTENDED', 'longer grooves before every change'],
  ['dj', 'DJ EDIT', 'long beat-only intro and outro to mix in and out'],
  ['twobreak', 'TWO BREAKS', 'the whole story twice, with two breakdowns'],
  ['hypnotic', 'HYPNOTIC', 'long, slow-moving grooves, French-house style'],
  ['djcut', 'DJ CUT', 'the long version: about 12 minutes at club tempo']
];
/* Wim: a song starts as a radio edit unless you chose a length (this session or saved with the groove) */
const formOf = () => (SONG_FORMS[S.form] ? S.form : 'radio');
const formMins = k => {
  const n = (SONG_FORMS[k].length * 8 * 4 * 60) / (S.bpm || 120);
  return Math.floor(n / 60) + ':' + String(Math.round(n % 60)).padStart(2, '0');
};
/* the song as it stands, also when you moved, copied or removed tiles */
const ordMins = f => {
  const n = (songOrder().length * 8 * 4 * 60) / (S.bpm || 120);
  return ordOwn() ? Math.floor(n / 60) + ':' + String(Math.round(n % 60)).padStart(2, '0') : formMins(f);
};
/* the pack fades out at the end (unless ENDING says otherwise) */
const packFades = () => (curPack() || {}).end !== 'cold';
/* v1.734 corpus breaks (47 dance tracks, PACKS.md): classic/boogie/euro breaks halve the
   density but keep bass, kick, keys and guitar (100/100/100/88% of break bars); horns and
   density drop. House/cosmic breaks keep the house rule instead: bass and kick drop out. */
const BRK_PARTS = {
  discoBreak: ['drums', 'perc', 'bass'],
  sequencer: ['drums', 'perc', 'bass'], /* munich: the machine kick never stops */
  beatless: ['keys', 'hstr'],
  chordsOnly: ['keys'],
  percBass: ['perc', 'bass'],
  congaBreak: ['perc'],
  drumBreak: ['drums', 'perc', 'bass', 'chank'], /* philly: rhythm section + guitar, strings out */
  bassAlone: ['drums', 'perc', 'bass', 'chank'], /* rink: clap-along groove break */
  filterLoop: ['chank', 'keys'],
  hookBreak: ['drums', 'perc', 'bass', 'keys', 'lead'], /* modern: band under, hook last 2 bars */
  melody: ['drums', 'perc', 'bass', 'keys', 'lead'], /* italo: melody over the rhythm */
  topsOnly: ['drums', 'perc'],
  tomBreak: ['drums', 'perc', 'bass', 'keys'], /* sunset: toms + bass + chords, no kick, hook saved */
  deepBreak: ['perc', 'keys'] /* plateau: hats/perc + chords, patient */
};
/* v1.430 one list of every pack's setting k, the way the code reads it (PACK_LOCK = packTab('lock') is { philly: 1, rink: 1, ... }) */
function packTab(k) {
  const o = {};
  ALL_PACKS.forEach(p => p.x && p.x[k] !== undefined && (o[p.id] = p.x[k]));
  return o;
}
/* packs from before the rework live on as the pack that took over their style, so saved songs keep working */
const PACK_ALIAS = {
  mirror: 'philly',
  gospel: 'garage',
  minimal: 'jack',
  odyssey: 'cosmic',
  balearic: 'cosmic',
  afro: 'cosmic',
  dub: 'cosmic',
  tape: 'paris',
  radio: 'modern'
};
/* the id -> pack index. DERIVATION (cards-out-of-code phase 2, step 1): built by
   derivePackBy(), which 05-data.js calls once the data files have landed — the
   same expression, so the index is unchanged. */
let PACK_BY = null;
function derivePackBy() {
  PACK_BY = Object.fromEntries(ALL_PACKS.map(p => [p.id, p]));
}
const curPack = () => (S.pack && (PACK_BY[S.pack] || PACK_BY[PACK_ALIAS[S.pack]])) || null;
/* UI audit Phase 5 (2026-12-21): a song always has a pack in use — your pick, or the default
   (the first pack offered for your style). The default only READS — the LENGTH shapes and the
   ARRANGE header — it never calls setPack, so an unpicked groove keeps its own pump and swing
   and the PACK tab still invites a real pick. */
const defPackId = () => songPackChoices()[0];
const packInUse = () => curPack() || PACK_BY[defPackId()] || null;
/* the parts a block plays under the current pack (the pack can re-cast INTRO, RIDE, OUTRO and the BREAK) */
function packParts(k) {
  const B = BLOCKS[k],
    pk = curPack();
  if (!pk) return B.parts;
  if (k === 5 && BRK_PARTS[pk.brk]) return BRK_PARTS[pk.brk];
  const o = pk.blk && pk.blk[B.id];
  return (o && o.parts) || B.parts;
}
/* SONG MAPS: every pack tells the song's story in its own order. Sources (arrangement breakdowns of real tracks, per style):
   modern disco: a 4-bar intro, the loop first, the bass only after about 20 bars, a short break a third of the way in, the main break at 60%, the peak after it, a short ending.
   filter house: the loop from bar one, the bass later, a break around 40% and a second one around 65% (your reference songs), the kick and bass dropping out for a few bars in between.
   classic disco: build up to the full band, break down to drums and percussion, then the bass comes back, then the guitar, then everything (the classic disco-mix break).
   Italo: a real verse and hook song, sections of 4 and 8 bars that keep swapping, one instrumental break, the hook again. machine disco: long, few changes, one break.
   deep house: a long percussion intro, a full song, and after the break the parts come back in steps. jack: beat-first, the hook rare, short breaks. */
/* v1.1 the songs waited too long for the full sound (the first PEAK came at 50-75% of the song): every map now has a shorter intro and a first, short PEAK right after the first HOOK,
   at about a third of the song; the BREAK and the long PEAK still come after it */
const MAP_CODE = { I: 0, R: 1, G: 8, A: 2, B: 3, H: 4, K: 5, P: 6, O: 7 },
  _poCache = {};
let PKORD_OLD = false;
function packOrder(pk, form) {
  pk = pk === undefined ? curPack() : pk;
  form = form || formOf();
  const base = SONG_FORMS[form];
  if (!pk || !pk.map) return base;
  const key = pk.id + '|' + form + (PKORD_OLD ? '|o' : '') + (PKLONG_OLD ? '|l' : '');
  if (_poCache[key]) return _poCache[key];
  /* STAGE 0 R5 (pack fences, 2026-12-22): the map's hard rule starts here — a step written
     in a pack's map may not be fitted away. Lowercase segments used to carry min 0, so the
     proportional fit could round a named step down to nothing and the song silently lost
     it. When the form has room for every segment (segment count <= song length), every
     segment keeps at least one block. Longer maps at short forms keep the old fitting. */
  const segN = pk.map.split(' ').length,
    segMin = segN <= base.length ? 1 : null;
  let segs = pk.map
    .split(' ')
    .map(x => ({
      k: MAP_CODE[x[0].toUpperCase()],
      n: +x.slice(1),
      min: segMin != null ? segMin : x[0] === x[0].toUpperCase() ? 1 : 0
    }));
  /* TWO BREAKS tells the story twice (unless the pack already has two breaks); the DJ lengths get long ends to mix in and out */
  if (form === 'twobreak' && segs.filter(x => x.k === 5).length < 2) {
    const body = segs.slice(1, -1);
    segs = [segs[0], ...body, ...body.map(x => ({ ...x })), segs[segs.length - 1]];
  }
  if (form === 'dj' || form === 'djcut') {
    segs[0].n *= 2;
    segs[segs.length - 1].n *= 2;
  }
  /* v1.133 EXTENDED: a longer intro too (it had 8 bars at 7 minutes) */
  if (form === 'extended') segs[0].n *= 1.5;
  const N = base.length,
    tot = segs.reduce((a, x) => a + x.n, 0);
  segs.forEach(x => {
    x.want = (x.n * N) / tot;
    x.c = Math.max(x.min, Math.round(x.want));
  });
  let sum = segs.reduce((a, x) => a + x.c, 0),
    guard = 200;
  while (sum > N && guard-- > 0) {
    const c = segs.filter(x => x.c > x.min).sort((a, b) => b.c - b.want - (a.c - a.want))[0];
    if (!c) break;
    c.c--;
    sum--;
  }
  while (sum < N && guard-- > 0) {
    const c = segs.slice().sort((a, b) => b.want - b.c - (a.want - a.c))[0];
    c.c++;
    sum++;
  }
  const out = [];
  segs.forEach(x => {
    for (let i = 0; i < x.c; i++) out.push(x.k);
  });
  /* v1.133 RADIO EDIT: straight to the big moment. The RIDE and GROOVE A blocks before the first PEAK move to just after it (same length) */
  if (form === 'radio') {
    const p = out.indexOf(6);
    if (p > 0) {
      const moved = [];
      /* a pack that saves its hook for the drop (no HOOK before the first PEAK: SUNSET) keeps its walk up to it: all of it moved behind the PEAK, the drop came
         after 8 bars and then 40 bars of one verse */
      const keepUp = !PKORD_OLD && !out.slice(0, p).includes(4) && !out.slice(0, p).includes(3);
      let left = keepUp ? 2 : 0;
      for (let i = p - 1; i > (keepUp ? left : 0); i--) if (out[i] === 1 || out[i] === 2) moved.unshift(...out.splice(i, 1));
      const q = out.indexOf(6);
      /* v1.430 the RIDE (drums, percussion and bass alone) straight after the first PEAK sounded like a mistake: it comes back as VERSE B.
         STAGE 0 R5: only where VERSE B is in the pack's map — the conversion may not introduce a block type the map doesn't have. */
      const hasB = pk.map.split(' ').some(x => x[0].toUpperCase() === 'B');
      out.splice(q + 1, 0, ...moved.map(k => (k === 1 && hasB ? 3 : k)));
      out._keepUp = keepUp;
    }
  }
  let done = peakCap(breakRuns(quickStart(out, form), form, pk), pk);
  if (!PKLONG_OLD && form !== 'radio') done = longStory(done);
  /* the walk up to a saved drop goes up: the RIDE before the VERSE, never after it */
  if (out._keepUp) {
    const a = done.indexOf(2),
      r = done.indexOf(1);
    if (a > 0 && r > a && r < done.indexOf(6)) [done[a], done[r]] = [1, 2];
  }
  return (_poCache[key] = done);
}
/* v1.731 PEAK CAP (measured 11 packs x 3 seeds, CLASSIC): map fitting inflated PEAK to 8-9 of 21 blocks
   (paris, sunset), so the peak stopped being a peak and sunset peaked at block 3. No pack now peaks
   more than 6 blocks in 21 at any length (cap is a share). Excess peaks breathe as HOOK; a peak that
   comes before any HOOK in the first third becomes VERSE B instead, so the hook is not spent early
   and the first real peak lands later. The last peak (the finish) and a sane first peak are kept. */
/* THE LONGER LENGTHS (measured 2026-12-25, 210 whole songs): SUNSET went round one verse for 48 bars and then ended PEAK, verse, PEAK, verse, PEAK.
   One of those late PEAKs now stands in the middle of the long walk of verses (same blocks, same length);
   verses still wedged between PEAKs stand together as one 16-bar verse. A mix-in over 48 bars hands the rest to the RIDE or GUITAR IN after it. */
var PKLONG_OLD = false;
function longStory(out) {
  const o = out.slice(),
    lead = o.findIndex(k => k !== 0);
  for (let i = 6; i < lead && (o[lead] === 1 || o[lead] === 8); i++) o[i] = o[lead];
  const v = k => k === 2 || k === 3,
    big = k => k === 4 || k === 6,
    wedges = () => o.map((k, i) => (v(k) && o[i - 1] === 6 && o[i + 1] === 6 ? i : -1)).filter(i => i >= 0);
  for (let g = 0; g < 4; g++) {
    const w = wedges();
    if (!w.length) break;
    let best = null;
    for (let i = o.findIndex(big); i >= 0 && i < o.length; i++) {
      if (!v(o[i]) || v(o[i - 1])) continue;
      let j = i;
      while (v(o[j])) j++;
      if (j - i >= 5 && (!best || j - i > best[1] - best[0])) best = [i, j];
    }
    if (!best) break;
    const at = (best[0] + best[1]) >> 1,
      from = w[w.length - 1] - 1;
    if (from < best[1]) break;
    o.splice(from, 1);
    o.splice(at, 0, 6);
  }
  for (let g = 0; g < 6; g++) {
    const i = wedges().find(x => v(o[x + 2]) && o[x + 3] === 6);
    if (i == null) break;
    [o[i], o[i + 1]] = [o[i + 1], o[i]];
  }
  return o;
}
function peakCap(out, pk) {
  const o = out.slice(),
    cap = Math.max(2, Math.floor((o.length * 6) / 21));
  /* STAGE 0 R5 + P3 (pack fences, 2026-12-22): an excess peak becomes VERSE B, never HOOK.
     The old conversion to HOOK is what put HOOK blocks into SUNSET and PLATEAU, whose maps
     contain none (their story is the hook saved for the peak) — the absent-type rule wins
     over the early-peak rescue too, so the pre-hook conversion is VERSE B as well. If a
     pack's map has no VERSE B either, fall back to HOOK where the map has one; if it has
     neither, the peak stays (nothing legal to convert it to). */
  const types = pk && pk.map ? new Set(pk.map.split(' ').map(x => MAP_CODE[x[0].toUpperCase()])) : null,
    conv = !types || types.has(3) ? 3 : types.has(4) ? 4 : null;
  let peaks = o.filter(k => k === 6).length,
    guard = 60;
  while (peaks > cap && guard-- > 0) {
    const at = o.map((k, i) => (k === 6 ? i : -1)).filter(i => i >= 0),
      last = at[at.length - 1];
    let best = -1,
      bestScore = -1;
    at.forEach(i => {
      if (i === last) return;
      let score = 0;
      if (o[i - 1] === 6) score += 2; /* inside a peak run: breathe in the middle */
      if (o[i + 1] === 6) score += 2;
      if (i < o.length / 3 && !o.slice(0, i).includes(4)) score += 3; /* peaking before the hook even arrives */
      if (i === at[0] && i >= 4) score -= 4; /* a well-placed first peak stays */
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    if (best < 0 || conv == null) break;
    o[best] = conv;
    peaks--;
  }
  return o;
}
/* v1.430 NO WALLPAPER: stretching a map to a long song made long runs of one block (4 HOOKs in a row, up to 8 PEAKs = 64 bars).
   A run is now at most 3 blocks (4 in the long DJ and HYPNOTIC lengths, where long is the point); the blocks over that take the run's partner
   (HOOK and VERSE A take turns, VERSE A and VERSE B, a PEAK breathes with a HOOK), placed so the run is cut in halves: H H A H H, not H H H H.
   The song keeps its length. Inside a run that is left, the blocks are shaped as a phrase (runShape) */
/* v1.430 A RUN IS A PHRASE: when the same groove block plays 2 to 4 times in a row, each time round does something else, so something
   changes every 16 bars: the 1st as it is; the 2nd strips back (the hook rests for 4 bars while the strings play, or in a VERSE the
   percussion sits out and the second half switches groove); the 3rd adds (GROOVE B the whole block, strings on); a 4th strips again.
   The build into what comes next stays the pack's own */
function runShape(P, k, v) {
  if (![2, 3, 4, 6].includes(k)) return;
  const F = songOrder(),
    i = S.songPos || 0;
  if (F[i] !== k) return;
  let a = i,
    z = i;
  while (a > 0 && F[a - 1] === k) a--;
  while (z + 1 < F.length && F[z + 1] === k) z++;
  const n = z - a + 1,
    j = i - a;
  /* STAGE 0 R1+R2 (pack fences, 2026-12-22): shaping now starts at the run's THIRD statement
     (j >= 2) — a run's first repeat comes back exactly as it left, per the repeat rule. The
     shape is ONE per block per song (seeded by the block and the groove), not the old
     position parity that alternated ADD/STRIP down the run. And STRIP no longer flips the
     groove halfway through the block: one block, one groove. */
  if (n < 2 || j < 2) return;
  const shape = rng(k * 331 + ((S.seed && S.seed[0]) || 0))() < 0.5 ? 'strip' : 'add';
  const hookBlk = k === 4 || k === 6;
  P.forEach(b => (b.run = shape));
  if (shape === 'strip') {
    if (hookBlk)
      for (let q = 0; q < 4; q++) {
        if (!P[q].hook) continue;
        P[q].hook = false;
        P[q].strings = P[q].strings || 'line';
      }
    else for (let q = 0; q < 4; q++) P[q].parts = P[q].parts.filter(p => p !== 'perc');
  } else
    P.forEach(b => {
      b.groove = 'B';
      if (hookBlk || b.parts.includes('keys')) b.strings = b.strings || 'line';
    });
}
const RUN_MATE = { 2: 4, 3: 2, 4: 2, 6: 4 };
function breakRuns(out, form, pk) {
  const cap = form === 'dj' || form === 'djcut' || form === 'hypnotic' ? 4 : 3,
    o = out.slice();
  /* STAGE 0 R5 (pack fences, 2026-12-22): the run-mate must be a type the pack's map has —
     the fixed mate table could replace a block with a type the map never wrote. Fall back
     through VERSE B / VERSE A / HOOK in that order; if none is in the map, the run stands
     uncapped rather than inventing a section. */
  const types = pk && pk.map ? new Set(pk.map.split(' ').map(x => MAP_CODE[x[0].toUpperCase()])) : null,
    mateFor = k => {
      if (!types) return RUN_MATE[k];
      for (const m of [RUN_MATE[k], 3, 2, 4]) if (m != null && m !== k && types.has(m)) return m;
      return null;
    };
  for (let i = 0; i < o.length; ) {
    let j = i;
    while (j < o.length && o[j] === o[i]) j++;
    const n = j - i,
      mate = mateFor(o[i]);
    /* a long mix-in or mix-out stays a mix-in: a full VERSE dropped into the middle of it was a 32-bar accident */
    const end = !PKLONG_OLD && (o[i] === 0 || o[i] === 7);
    if (n > cap && mate != null && !end) {
      /* one partner block for every cap blocks, spread evenly */
      const cuts = Math.floor(n / (cap + 1)) || 1;
      for (let c = 1; c <= cuts; c++) o[i + Math.round((c * n) / (cuts + 1))] = mate;
      continue; /* look at the halves again */
    }
    i = j;
  }
  return o;
}
/* v1.185 A: Wim found most songs built up too slowly (the hook came after 40-56 bars). At most 2 warm-up blocks (INTRO, RIDE, GROOVE IN, VERSE A)
   come before the first HOOK, VERSE B, BREAK or PEAK; each extra one lengthens a later HOOK, VERSE or PEAK run, so the song keeps its length. The DJ, HYPNOTIC and EXTENDED lengths keep their long intros */
function quickStart(out, form) {
  if (form === 'dj' || form === 'djcut' || form === 'hypnotic' || form === 'extended') return out;
  const p = out.findIndex(k => k === 4 || k === 6 || k === 3 || k === 5);
  if (p <= 2) return out;
  const pre = out.slice(0, p),
    keep = [pre[0]],
    warm = pre.slice(1).find(k => k === 1 || k === 8);
  if (pre.lastIndexOf(2) > 0) keep.push(2);
  else if (warm != null) keep.push(warm);
  /* STAGE 0 R5 (pack fences, 2026-12-22): quickStart may shorten a warm-up RUN but may not
     delete a distinct map step — a warm-up type dropped here that appears nowhere else in
     the song (RIDE and GROOVE IN vanished from 7 of 11 packs this way) keeps one block. */
  const restAll = out.slice(p);
  [...new Set(pre)].forEach(t => {
    if (!keep.includes(t) && !restAll.includes(t)) keep.push(t);
  });
  /* the song keeps its length: each dropped warm-up block makes a later HOOK, VERSE or PEAK run one block longer, spread over the song */
  const rest = out.slice(p);
  let extra = pre.length - keep.length,
    guard = 50;
  const runs = [];
  for (let i = 0; i < rest.length; i++) if ((rest[i] === 4 || rest[i] === 2 || rest[i] === 6) && rest[i + 1] !== rest[i]) runs.push(i);
  let r = 0;
  while (extra > 0 && runs.length && guard-- > 0) {
    const at = runs[r % runs.length];
    rest.splice(at, 0, rest[at]);
    for (let j = 0; j < runs.length; j++) if (runs[j] >= at && j !== r % runs.length) runs[j]++;
    runs[r % runs.length]++;
    r++;
    extra--;
  }
  return keep.concat(rest);
}
/* v1.142 S.revOrder: the short review song plays instead (v1.480: REVIEW › PACKS › WHOLE PACK) */
/* ordOwn: the order you dragged together yourself (34c-tile-hands.js) */
const songOrder = () => S.revOrder || repOrder(ordOwn() || packOrder());

/* v1.1 PACK MOVES: every pack gets its own way of building, changing and moving, so the packs sound more different from each other.
   leave:   what drops out for a build into the HOOK or the PEAK (stage 1): 'bass' (bars 5-8), 'kick' (bars 7-8) or 'both'. Stage 2 is the pack's own build. Live-band packs keep everybody in
   gap:     stage 3, half a beat of silence right before the drop (machine and live-band packs play straight through)
   rev:     a reverse swell sucks into every step up
   throw:   'hook' = the hook's last notes fly off into the echo at a block change; 'dub' = a clap-and-rim echo throw
   stagger: after the BREAK the band comes back one part per bar, in this order (the classic disco-mix return); other packs slam back in
   move:    the one small change inside repeated groove blocks: filterDip (the filter ducks mid-block), hookRest (the hook rests 2 bars every other time),
            hookOct (the hook jumps an octave in the second half), percJoin (percussion only joins halfway), hatDrop (the hats sit out bar 5), chordsOut (no chords for the first 2 bars every other time) */
const PACK_MOVES = packTab('moves');
/* v1.1 SIGNATURE MOVES ("a bit wild"): one or two moves per pack that no other pack has.
   paris:  the filter slams shut on bar 8 of a groove and whooshes open into the next one; the whole mix stutters on the last beat before the HOOK or PEAK
   modern: a held-back drop: the first PEAK lands without the bass for one bar, then the bass slams in on bar 2 with a sub boom; a stutter before it
   philly: a string run up into every other groove block and a string stab to land on
   munich: the bass jumps up an octave for bars 7-8 every other block; in a build the lows are filtered away bar by bar
   italo:  laser volleys mid-block and in the builds; the mix stutters on the way down into the BREAK
   cosmic: every other block spaces out: bars 7-8 drop to the hats in a rising reverb; the BREAK ends on a tape stop
   garage: a sub boom opens every HOOK and PEAK; every other groove ends with one bar of only drums and bass
   jack:   a stutter ends every other groove; in bar 4 of the PEAK the hats make way for a whistle (the kick stays)
   rink:   a bass solo: bar 8 of every other block is only bass and percussion; a crash on every beat of the bar before the HOOK or PEAK
   plateau: the intro has no kick, only the chords and the hats; the strings play whole VERSE B blocks and rest in VERSE A
   sunset: a string stab opens the song and every PEAK; the toms answer in bar 4 and bar 8 of the BREAK; one chime shimmer, once in the whole song (the first VERSE B) */
function packWild(P, k, v) {
  const pk = curPack(),
    Mv = packMv();
  if (!pk || !Mv) return;
  const id = pk.id,
    odd = v % 2 === 1,
    grv = k === 2 || k === 3,
    b7 = P[7],
    solo = (b, parts) => {
      b.parts = parts;
      b.hook = false;
      b.strings = null;
      b.tomFill = false;
      b.fill = null;
    };
  if (id === 'paris') {
    if (grv && odd) {
      P[6].sweep = Math.min(P[6].sweep, 0.6);
      b7.sweep = Math.min(b7.sweep, 0.3);
    }
  } else if (id === 'philly') {
    if ((grv || k === 4) && odd) b7.strRun = true;
    if ((grv || k === 4) && v > 0 && !odd) P[0].stab = true;
  } else if (id === 'munich') {
    if ((grv || k === 6) && odd) {
      P[6].bassOct = 12;
      b7.bassOct = 12;
    }
  } else if (id === 'italo') {
    if ((grv || k === 4) && odd && !P[3].tomFill) P[3].fill = 'laser';
  } else if (id === 'cosmic') {
    if (grv && odd) {
      P[6].hatsOnly = b7.hatsOnly = true;
      P[6].wash = 2;
    }
    if (k === 5) b7.powerDown = true;
  } else if (id === 'garage') {
    if (k === 4 || k === 6) P[0].boom = true;
    /* STAGE 0 R1 (pack fences, 2026-12-22): the signature solo bar is MATERIAL (the band
       drops to two parts), so it follows the repeat rule like packMove's material moves —
       from the block's third statement onward, and on every statement after that. The old
       odd-visit parity put it on the first repeat and took it away again on the second. */
    if (grv && v >= 2) solo(b7, ['drums', 'bass']);
    /* BLOCK-DESIGN (c)/(d) FLAGGED EXCEPTION: the bar-8 solo is the pack's signature
       phrase-end punctuation (see the pack list above) — retiming it to the seam would
       stretch a one-bar strip into a half-block. It stays as written; the walk's
       material gate names and counts it (6 in the 66-song walk). */
  } else if (id === 'jack') {
    if (grv && odd) b7.stutter = true;
    if (k === 6) {
      P[3].noHat = true;
      P[3].whistle = true;
    }
  } else if (id === 'rink') {
    if ((grv || k === 4) && v >= 2) solo(b7, ['bass', 'perc']); /* STAGE 0 R1: as garage above.
       BLOCK-DESIGN (c)/(d) FLAGGED EXCEPTION: as garage's — the bar-8 bass solo is a
       phrase-end signature; it stays, named and counted by the walk's material gate (6). */
  } else if (id === 'plateau') {
    /* the intro is chords and cymbals only; strings play through every VERSE B and stay out of VERSE A */ if (k === 0)
      P.forEach(b => {
        b.hatsOnly = true;
        b.noKick = true; /* v1.731 chords + cymbals only: no kick, and no bass joining halfway (30-blocks) */
        b.kickHP = false;
        b.tomFill = false;
      });
    if (k === 3)
      P.forEach(b => {
        if (!b.hush) b.strings = b.strings || 'line';
      });
    if (k === 2)
      P.forEach(b => {
        b.strings = null;
      });
  } else if (id === 'lateroom') {
    /* LATE ROOM: the last two bars of every other groove sink, and come back without a sign */
    if (grv && odd) {
      P[6].sweep = Math.min(P[6].sweep, 0.62);
      b7.sweep = Math.min(b7.sweep, 0.42);
    }
  } else if (id === 'blackout') {
    /* BLACKOUT: the lights go out: from the third groove on, its last bar is the pad alone; a low boom opens every PEAK */
    if (grv && v >= 1) solo(b7, ['keys']);
    if (k === 6) P[0].boom = true;
    if (k === 5) P.forEach(b => (b.strings = null)); /* the pad alone in the BREAK */
  } else if (id === 'afterhours') {
    /* AFTER HOURS: every other groove empties to the hats in a growing room */
    if (grv && odd) {
      P[6].hatsOnly = b7.hatsOnly = true;
      P[6].wash = 2;
    }
  } else if (id === 'firstlight') {
    /* FIRST LIGHT: the arp plays the whole BREAK, every VERSE B and the second half of the intro */
    if (k === 5 || k === 3) P.forEach(b => !b.hush && (b.strings = 'line'));
    if (k === 0) P.slice(4).forEach(b => (b.strings = 'line'));
  } else if (id === 'sunset') {
    if (k === 0 || k === 6) P[0].stab = true;
    if (k === 5) {
      if (P[3]) P[3].tomFill = true;
      if (!b7.hush) b7.tomFill = true;
    }
    if (k === 3 && v === 0 && P[4]) P[4].chime = true;
  }
}
/* the wild part of a staged build (bars 5-8 before the HOOK or PEAK) */
function packWildBuild(at) {
  const pk = curPack();
  if (!pk || !packMv()) return;
  const id = pk.id,
    x7 = at(7);
  if (!x7) return;
  if (id === 'paris' || id === 'modern') {
    if (!x7.hush) x7.stutter = true;
  } else if (id === 'munich') {
    for (let i = 4; i < 8; i++) {
      const x = at(i);
      if (x) x.hp = 0.15 * (i - 3);
    }
  } else if (id === 'italo') {
    if (!x7.tomFill && !x7.roll) x7.fill = 'laser';
  } else if (id === 'rink') {
    x7.crash4 = true;
  }
}
/* v1.1 EPIC BUILDS, the idea of Orbitron 9000's launch (a build that keeps growing, then a clear drop) made from what disco and house records use.
   Only for the big build (into the PEAK, or out of the BREAK into the HOOK), over its last 4 bars:
   roll:   a drum roll that doubles up: quarter notes in bar 6, 8ths in bar 7, 16ths in bar 8 (clap, snare, kick, hat, toms climbing from low to high, or congas)
   filter: the low-pass opens over the 4 bars (filter house)      hp: the lows are filtered away bar by bar (house)
   swell:  a string swell in bars 7 and 8 (played by the pack, also without a strings part)      run: a string run up in bar 8      timp / chime: timpani roll, chime shimmer (classic disco)
   stab4:  a string stab on every beat of bar 8      laser: laser volley at the end      wash: a rising reverb
   kickOut: the kick leaves for bars 7-8      rev: a reverse cymbal into the drop
   The drop is the pack's own landing (crash, clap stack, stab or boom) with the full band; the ride cymbal comes in for the block after.
   noRiser: the disco packs lose the noise riser of their normal build; the house and synth packs keep theirs.
   v1.011: on the reference records only about 1 build in 10 has a drum roll and 1 in 3 drops the kick, so the roll stays in the packs whose style it is
   (modern, philly, rink, sunset) and the kick leaves for 2 bars only in paris and cosmic, 1 bar elsewhere. */
const PACK_EPIC = packTab('epic');
function packEpic(at) {
  const pk = curPack();
  if (!pk || !packMv()) return;
  const E = PACK_EPIC[pk.id];
  if (!E) return;
  const x7 = at(7);
  if (!x7) return;
  /* STAGE 0 R6: at plan time the epic landing is sunk onto the plan being written (PTB),
     so the sequencer can apply it when the NEXT block starts; at playback time it keeps
     going to S.landEpic as before */
  if (typeof PTB !== 'undefined' && PTB) PTB._landEpic = 'ride';
  else S.landEpic = 'ride';
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (!x) continue;
    if (E.noRiser) x.riser = 0;
    if (E.roll && i >= 5) {
      x.eroll = { k: E.roll, st: i - 4 };
      x.roll = 0;
      if (i === 7) {
        x.tomFill = false;
        x.fill = null;
      }
    }
    if (E.filter) x.sweep = Math.min(x.sweep, 0.35 + 0.2 * (i - 4));
    if (E.hp) x.hp = Math.max(x.hp || 0, 0.16 * (i - 3));
    if (E.swell && i >= 6) x.eswell = true;
    if (E.kickOut && i >= (KICK_LONG[pk.id] ? 6 : 7)) x.noKick = true;
  }
  if (E.run) x7.strRun = true;
  if (E.timp) x7.timp = true;
  if (E.chime) x7.chime = true;
  if (E.stab4) x7.stab4 = true;
  if (E.laser && !x7.fill) x7.fill = 'laser';
  if (E.rev) x7.revIn = true;
  if (E.wash) {
    const x6 = at(6);
    if (x6) x6.wash = 2;
  }
}
/* v1.185 BUILD FIGURES, no doubling grid rolls (8ths to 16ths was too kindergarten):
   a light bar gets a few ghost notes off the beat, a strong bar a syncopated break figure a drummer would play, landing hard on the last 16th */
const BFIG_GHOST = [3, 7, 10, 14],
  BFIG_A = [2, 5, 7, 10, 12, 13, 15],
  BFIG_B = [3, 6, 8, 11, 13, 14, 15],
  BFIG_ACC = { 7: 0.85, 10: 0.8, 15: 1, 13: 0.8 };
function buildFig(t, bs, amt, hit, jit) {
  const j = jit ? jit() * 0.4 : 0;
  if (amt < 0.6) {
    if (BFIG_GHOST.includes(bs)) hit(t + j, 0.18 + 0.25 * amt);
    return;
  }
  const F = S.seed && S.seed[3] ? BFIG_A : BFIG_B;
  if (F.includes(bs)) hit(t + j, (0.35 + 0.4 * amt) * (BFIG_ACC[bs] || 0.6));
}
/* the pack's build accent (snare, clap, toms or congas): ghosts in the middle bars, the break figure in the last */
function epicRoll(e, t, bs) {
  const k = e.k,
    amt = e.st >= 3 ? 0.9 : e.st === 2 ? 0.45 : 0;
  if (!amt) return;
  const hit =
    k === 'clap'
      ? (tt, v) => clap(tt, v)
      : k === 'kick'
        ? (tt, v) => kick(tt, v * 0.9)
        : k === 'hat'
          ? (tt, v) => hat(tt, false, v)
          : k === 'conga'
            ? (tt, v) => bongo(tt, bs % 4 < 2, v)
            : k === 'tom'
              ? (tt, v) => tomHit(tt, bs < 8 ? 'tomH' : bs < 13 ? 'tomM' : 'tomL', v)
              : (tt, v) => snare(tt, v);
  buildFig(t, bs, amt, hit);
}
const packMv = () => {
  const pk = curPack();
  return (pk && S.packMoves !== false && PACK_MOVES[pk.id]) || null;
};
/* the build in stages, and the transition extras, on the last bars of a block (at(i) = bar i of the block) */
function packStages(at, big, up, epic) {
  const Mv = packMv();
  if (!Mv) return;
  const x7 = at(7);
  if (!x7) return;
  if (epic) packEpic(at);
  if (big) {
    if (Mv.leave === 'bass' || Mv.leave === 'both')
      for (let i = 4; i < 8; i++) {
        const x = at(i);
        if (x) x.bassOut = true;
      }
    if (Mv.leave === 'kick' || Mv.leave === 'both')
      for (let i = 6; i < 8; i++) {
        const x = at(i);
        if (x) x.noKick = true;
      }
    if (Mv.gap && !x7.hush) x7.gap8 = true;
    packWildBuild(at);
  }
  if (up && Mv.rev) x7.revIn = true;
  if (big) {
    if (Mv.throw === 'hook') x7.throwHook = true;
    else if (Mv.throw === 'dub' && !x7.hush) x7.dub = true;
  }
}
/* after the BREAK: the band returns one part per bar */
function packStagger(prev, P) {
  const Mv = packMv(),
    pk = curPack();
  if (!Mv || !P || !P[0]) return;
  /* modern's held-back drop: the first PEAK lands without the bass, which slams in on bar 2 */
  if (pk.id === 'modern' && P[0].blk === 6 && prev !== 6 && ((S.visits && S.visits[6]) || 1) === 1 && P[1]) {
    /* softened: the kick stays, only the bass waits one bar */ P[0].bassOut = true;
    P[1].boom = true;
  }
  if (!Mv.stagger || prev !== 5 || P[0].blk === 5) return;
  Mv.stagger.forEach((p, j) => {
    for (let i = 0; i <= j && i < 4; i++) {
      const b = P[i];
      if (!b) continue;
      b.parts = b.parts.filter(q => q !== p);
      if (p === 'hstr') b.strings = null;
      if (p === 'bass') b.bassOut = true;
    }
  });
}
/* the small change inside repeated groove blocks (v = how often this block has played before) */
function packMove(P, k, v) {
  const Mv = packMv();
  if (!Mv || !Mv.move || ![2, 3, 4, 6].includes(k)) return;
  const m = Mv.move,
    odd = v % 2 === 1,
    cut = (b, p) => {
      b.parts = b.parts.filter(q => q !== p);
    };
  /* STAGE 0 R1 (pack fences, 2026-12-22): the pack's move IS its one named variation, so its
     MATERIAL moves (the hook resting, the perc joining late, the chords dropping) apply from
     the block's third statement onward and on every statement after that — the old visit
     parity made the same block alternate between two materials forever, so no repeat ever
     came back as itself. The gesture moves (filter dip, hat drop, hook octave) keep their
     old rhythm: they are phrase colour, not material. */
  const mat = v >= 2;
  if (m === 'filterDip') {
    if (P[3]) P[3].sweep = Math.min(P[3].sweep, 0.72);
    if (P[4]) P[4].sweep = Math.min(P[4].sweep, 0.58);
  } else if (m === 'hookRest') {
    /* BLOCK-DESIGN (c) RETIME (2026-12-22): the hook used to rest on bars 5-6 and return
       at bar 7 — a return inside the phrase (27 of the walk's 108 inside-phrase material
       changes). A rest can only end on a legal join, so the breath is now the whole
       second half: the hook rests from the seam and returns at the next block boundary.
       The rest doubles (2 bars to 4); that is the recorded cost of the retime. */
    if (mat && k !== 6) for (let i = 4; i < 8; i++) P[i].hook = false;
  } else if (m === 'hookOct') {
    if (odd) for (let i = 4; i < 8; i++) if (P[i].hook) P[i].hookOct = true;
  } else if (m === 'percJoin') {
    if (mat && k !== 6) for (let i = 0; i < 4; i++) cut(P[i], 'perc');
  } else if (m === 'hatDrop') {
    if (!P[4].tomFill) P[4].noHat = true;
  } else if (m === 'chordsOut') {
    /* BLOCK-DESIGN (c) RETIME (2026-12-22): no chords for the first HALF (was: the first
       2 bars) — the chords' return used to land at bar 3, inside the phrase (9 of the
       walk's 108); it now lands on the halfway seam, the same join percJoin already used. */
    if (mat && k !== 6) for (let i = 0; i < 4; i++) cut(P[i], 'keys');
  }
}
/* plan time: the pack re-casts the block (parts, filter), remakes the BREAK with its own way out, lets the beat breathe on repeats and places its fills */
/* v1.1 A1 the pack's effect story: a flanger sweep on the big build into the PEAK, a slow phaser over the BREAK, phased hats in the grooves */
const PACK_A11 = packTab('a11');
/* v1.321 packs where bass and hook lock together in the hook sections (the disco and funky house ones; the hypnotic MUNICH, COSMIC and PLATEAU keep the bass apart) */
const PACK_LOCK = packTab('lock');
/* v1.311 which part each pack shifts half a beat later, and where: the bass on the offbeat in the last PEAK (the house move), the chord stabs
   between the beats in GROOVE B, or the hook pushing against the beat the second time it comes. MUNICH and COSMIC keep everything in place */
const PACK_SHIFT = packTab('shift');
const PACK_PARTY = packTab('party');
const PACK_FX = packTab('fx');
function fxMark(P, kind) {
  if (kind === 'flanger')
    P.forEach((b, i) => {
      b.fx = 'flanger';
      b.fxAmt = 0.15 + (0.85 * i) / (P.length - 1);
    });
  else if (kind === 'phaser')
    P.forEach(b => {
      b.fx = 'phaser';
      b.fxAmt = 0.7;
    });
  else if (kind === 'phaserLite')
    P.forEach(b => {
      b.fx = 'phaser';
      b.fxAmt = 0.35;
    });
  else if (kind === 'hatsph')
    P.forEach(b => {
      b.fx = 'hatsph';
      b.fxAmt = 0.75;
    });
}
/* VERSE B VAMP: in these packs VERSE B plays two chords and a bassline of its own (the hook keeps its shape, the sample loop rests: it was cut to fit the verse chords).
   STRIP-DOWN: in these packs the four bars before the last PEAK are only the kick and the hook */
/* PACK HANDS (v1.006): which filter each pack rides, and where. rise: the HOOK block opens the filter bar by bar; dip: the BREAK closes it, then opens it again;
   wave: VERSE B closes it halfway and back; close: the OUTRO closes it to the end. Twenty documented dance records: knob moves played by hand carry acid, filter house and deep house */
const PACK_HAND = packTab('hand');
/* BASS BREAK (v1.007): in these packs the BREAK strips the song to the bass alone, then the band comes back one part at a time:
   bass, then hats, then guitar, then chords and the kick. The bass never stops (the classic disco breakdown, and the long break of late-90s filter house) */
/* v1.104 FLY-IN packs: a part that comes in plays its first note a 16th early (see barStart). The house packs only: the disco packs keep their band timing */
const PACK_FLY = packTab('fly');
const packFly = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_FLY[pk.id]);
};
const PACK_BASSBRK = packTab('bassBrk'); /* v1.102 jack: the break keeps its percussion */
const packBassBrk = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_BASSBRK[pk.id]);
};
function bassBreak(P) {
  const n = P.length,
    steps = [['bass'], ['bass', 'drums'], ['bass', 'drums', 'chank', 'keys'], ['bass', 'drums', 'chank', 'keys']];
  P.forEach((b, i) => {
    /* BLOCK-DESIGN (c) RETIME (2026-12-22): the staircase used to climb in three steps —
       bass, then drums at bar 3, then the band at the seam. The drums' join landed inside
       the phrase (21 of the walk's 108 inside-phrase material changes). The steps now
       land on the block's joins only: the bass opens alone for the first half, the whole
       band lands on the halfway seam. The middle step (hats only) goes with the join it
       belonged to; the kick still waits for the band (st < 2 covered bars 0-3 before,
       and covers the same bars now). */
    const st = i < n / 2 ? 0 : 2;
    b.parts = steps[st].slice();
    if (st >= 1 && curPack() && curPack().id === 'jack') b.parts.push('perc');
    b.hatsOnly = st === 1;
    b.kickOnly = false;
    /* v1.734 corpus: the kick rarely leaves a classic break (100% of break bars);
       it waits only for the bass-alone opening, then the band is back */
    b.noKick = st < 2 ? true : b.noKick;
    b.strings = null;
    b.vox = false;
    b.hook = false;
    b.smp = false;
    b.bassBrk = 1;
    b.bassOut = false;
  });
}
function handPlan(P, k, pk) {
  const H = PACK_HAND[pk.id];
  if (!H || S.packMoves === false) return;
  const n = P.length,
    mv = k === 4 ? 'rise' : k === 5 ? 'dip' : k === 3 ? 'wave' : k === 7 ? 'close' : null,
    p = mv && H[mv];
  if (!p) return;
  const curve = mv === 'rise' ? [0.3, 1] : mv === 'close' ? [1, 0.25] : mv === 'dip' ? [1, 0.3, 1] : [1, 0.55, 1],
    at = q => {
      const s = q * (curve.length - 1),
        j = Math.min(curve.length - 2, Math.floor(s));
      return curve[j] * Math.pow(curve[j + 1] / curve[j], s - j);
    };
  P.forEach((b, i) => {
    b.hand = { p, a: +at(i / n).toFixed(3), z: +at((i + 1) / n).toFixed(3) };
  });
}
const PACK_VAMP = {} /* v1.415 Wim: dropped NEW CHORDS from the song packs (was munich, italo, rink, sunset, philly, modern, cosmic, plateau) */,
  PACK_STRIP = packTab('strip');
/* BIG FINISH: in these packs the strings double the hook an octave up through the last PEAK (slow hooks only: a fast arp on strings turns to mush) */
const PACK_STRDBL = packTab('strDbl');
function finalPeak() {
  if (!S.auto) return false;
  const F = songOrder(),
    i = S.songPos || 0;
  if (F[i] !== 6) return false;
  let j = i;
  while (F[j] === 6) j++;
  return j - i <= 2 && !F.slice(j).includes(6);
}
function hookSlow() {
  try {
    const A = patFor('lead', 'A');
    return A.filter(Boolean).length <= 20 && !A.some(e => e && (e.arp != null || e.ac != null));
  } catch (e) {
    return false;
  }
}
const packVamp = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_VAMP[pk.id]);
};
/* 2026-12-25 (the packs measured with a singer in them): the strip before the last PEAK also hit a HOOK that came straight after the BREAK (Philly, Roller): the band was back for
   one to three bars and gone again for four, so 16 bars in a row sounded like a break. After a BREAK the band stays; the pack's normal build leads into the PEAK */
let PKRET_OLD = false;
function lastPeakNext() {
  if (!S.auto) return false;
  const F = songOrder(),
    i = (S.songPos + 1) % F.length;
  if (!PKRET_OLD && S.songPos > 0 && F[S.songPos - 1] === 5) return false;
  let j = i;
  while (F[j] === 6) j++;
  return F[i] === 6 && F[S.songPos] !== 6 && !F.slice(j).includes(6);
}
/* v1.124 PACK KNOBS: four chips on the pack sheet, five steps each, the middle one = the pack as it was. Kept per pack (S.pkKn).
   VIBE: brightness and space. BREAK: how full or empty the break gets, and how much of the break melody plays.
   BUILD: how big the rise into the HOOK and the PEAK is. MOVES: how many fills and small drop-outs. Every step sounds right. */
const PK_KN = [
  ['vibe', 'VIBE', ['SOFT', 'MELLOW', 'AS PACK', 'HOT', 'WILD']],
  ['brk', 'BREAK', ['SHORT', 'LIGHT', 'AS PACK', 'DEEP', 'EMPTY']],
  ['build', 'BUILD', ['NONE', 'SMALL', 'AS PACK', 'BIG', 'HUGE']],
  ['moves', 'MOVES', ['STEADY', 'FEW', 'AS PACK', 'MORE', 'LOTS']]
];
function pkKn(k) {
  const o = S.pkKn && S.pkKn[S.pack];
  return o && o[k] != null ? o[k] : 2;
}
/* v1.125 SONG TRICKS, each pack its own:
   KEY UP: the second PEAK a whole tone up (was PHILLY only). ECHO OUT: the song's last bar plays one beat, then everything rings out in the echo.
   BASS TEASE: the two bars before the drop into the PEAK, only the bass, muffled; it opens on the drop (BUILD knob: off at NONE / SMALL).
   FALSE DROP: in the BREAK a rise, a cut... and the break goes on (MOVES knob: off at STEADY / FEW).
   SOLO: the second GROOVE B hands the hook's place to an improvised lead over the chords. */
const PACK_KEYUP = {}, /* v1.623 Wim: no key change moves */
  PACK_ECHOOUT = packTab('echoOut'),
  PACK_TEASE = packTab('tease'),
  PACK_FALSE = packTab('falseDrop'),
  /* v1.133 into the PEAK: stop = the band drops out for the last bar, rev = a reversed crash swells into the drop */
  PACK_TRANS = packTab('trans'),
  /* [sound, the layer it stands for]: if you muted or skipped that layer, the solo falls back on your hook's own sound */
  PACK_SOLO = packTab('solo');
function packPlan(P, k, v) {
  const pk = curPack();
  if (!pk) return;
  /* v1.431 a move switched off on this tile (TILE PACK MOVES in 33-blockset.js) */
  const on = id => S._tileBare || tileOn(k, id);
  if (k === 3 && packVamp() && !(CH_A || (S.patB && S.patB.ch && pbTileOf(BLOCKS[k].id, blkSet(BLOCKS[k].id)) === 'B'))) /* your own chords for pattern B win over the pack's */
    P.forEach(b => {
      b.vb = 1;
      b.smp = false;
    }); /* THE HOOK DEVELOPS over the song (every pack): the first block that carries it plays a sketch (the notes on the 8ths only), the last PEAK blocks add a quiet harmony a third above the long notes */
  /* STAGE 0 R1 (pack fences, 2026-12-22): the ladder keeps its two ends — the sketch on the
     first hook statement, the harmony on the final peak — and loses its middle step as a
     MATERIAL stage. 'grow' was never read for notes (the sequencer reads only sketch and
     harm); it survives here as a local that drives the hand-filter rise and the arp's rise
     below, so the second hook statement sounds through a filter move — a gesture — instead
     of being stamped a different material from its neighbours. */
  let devGrow = false;
  if (S.packMoves !== false && S.auto && P.some(b => b.hook) && on('hook')) {
    const F = songOrder(),
      i = S.songPos || 0,
      HB = q => q === 4 || q === 6;
    /* v1.028 THE HOOK GROWS, a ladder of three steps: the first time only the notes on the beat (a sketch), the second time the whole hook
       behind a filter that opens bar by bar, and in the last PEAK the whole hook with a harmony and an echo thrown every 4th bar */
    const n = F.slice(0, i + 1).filter(HB).length;
    if (HB(k) && F.findIndex(HB) === i && (S.visits ? S.visits[k] || 0 : 0) <= 1)
      P.forEach(b => {
        if (b.hook) b.hookDev = 'sketch';
      });
    else if (finalPeak())
      P.forEach(b => {
        if (b.hook) b.hookDev = 'harm';
      });
    else if (HB(k) && n === 2) devGrow = true;
  }
  /* v1.429 the arp follows the song (arpFx in 24-generators.js reads arpE) */
  if (S.packMoves !== false && S.auto && on('arp')) {
    const F = songOrder(),
      i = S.songPos || 0,
      toPeak = k !== 6 && F[i + 1] === 6,
      E = { 0: 'thin', 1: 'thin', 8: 'thin', 5: 'hold', 6: 'peak', 7: 'fade' }[k];
    P.forEach(b => {
      const e = b.hookDev === 'sketch' ? 'thin' : devGrow ? 'rise' : toPeak && b.i >= 4 ? 'rise' : E;
      if (e) b.arpE = e;
    });
  }
  if (S.packMoves !== false && S.auto && on('run')) runShape(P, k, v);
  /* v1.430 VERSE LINE: the verses get the strings playing the hook, simplified (verseLine in 50-sequencer.js), where neither the hook nor the strings play */
  if (S.packMoves !== false && S.auto && (k === 2 || k === 3) && on('verse')) P.forEach(b => (b.verseLine = true));
  if (on('hand')) handPlan(P, k, pk);
  if (devGrow && !P.some(b => b.hand) && on('hand')) {
    const N = P.length;
    P.forEach((b, j) => {
      const at = q => 0.3 * Math.pow(1 / 0.3, q);
      b.hand = { p: 'lead', a: +at(j / N).toFixed(3), z: +at((j + 1) / N).toFixed(3) };
    });
  }
  if (k === 6 && PACK_STRDBL[pk.id] && S.packMoves !== false && finalPeak() && hookSlow() && on('strdbl'))
    P.forEach(b => {
      if (b.hook) b.strDbl = true;
    });
  {
    const F = PACK_FX[pk.id] || {};
    if (k === 5 && F.brk && on('fx')) fxMark(P, F.brk);
    if ([2, 3, 4, 6].includes(k) && F.groove && on('fx')) fxMark(P, F.groove);
    const Z = PACK_A11[pk.id] || {};
    if (k === 6 && Z.ride && RIDE_PACKS[pk.id]) P.forEach(b => (b.ridePk = true));
    /* v1.321 THE LOCK in the hook sections: the bass borrows two of the hook's hits a bar (50-sequencer.js) */
    if (PACK_LOCK[pk.id] && S.packMoves !== false && P.some(b => b.hook) && on('lock'))
      P.forEach(b => b.hook && (b.bassLock = true));
    /* v1.311 HALF-BEAT SHIFT: one part plays its same notes half a beat (an 8th) later, for one section only: a new feel, nothing new to learn */
    const H = PACK_SHIFT[pk.id];
    if (H && S.packMoves !== false && S.auto && on('shift')) {
      const F = songOrder(),
        nHook = F.slice(0, (S.songPos || 0) + 1).filter(q => q === 4 || q === 6).length;
      if ((H.at === 'peak' && k === 6 && finalPeak()) || (H.at === 'grvB' && k === 3) || (H.at === 'hook2' && (k === 4 || k === 6) && nHook === 2))
        P.forEach(b => (b.halfShift = H.p));
    }
    const Y = on('party') ? PACK_PARTY[pk.id] || {} : {};
    if (k === 5 && Y.brk) P.forEach(b => (b.clapAlong = true));
    if (k === 6 && Y.land) {
      P[0].clapLand = true;
      P[1].clapLand = true;
    }
  }
  const r = rng(k * 61 + v * 17 + pk.id.length),
    B = BLOCKS[k],
    o = pk.blk && pk.blk[B.id];
  if (o) {
    if (o.parts && k !== 5) P.forEach(b => (b.parts = o.parts.slice()));
    if (o.sweep) P.forEach((b, i) => (b.sweep = Math.min(b.sweep, o.sweep[0] + ((o.sweep[1] - o.sweep[0]) * i) / 7)));
    if (o.set) P.forEach(b => Object.assign(b, o.set));
  }
  if (k === 5 && BRK_PARTS[pk.brk]) {
    P.forEach((b, i) => {
      b.parts = BRK_PARTS[pk.brk].slice();
      /* v1.731 break identity: the hook carries the whole break only where that IS the pack
         (italo melody); modern's hook break lets it in for the last half into the drop.
         BLOCK-DESIGN (c) RETIME (2026-12-22): the entry used to land at bar 7 (i >= 6),
         inside the phrase (12 of the walk's 108 inside-phrase material changes, the keys
         dropping with it); it now lands on the halfway seam (i >= 4), so the hook plays
         the break's whole second half and the entry is the block's one claimed change. */
      if (b.parts.includes('lead')) b.hook = pk.brk === 'melody' || i >= 4;
      if (pk.brk === 'beatless') b.strings = b.strings || 'swell';
      if (pk.brk === 'topsOnly' || pk.brk === 'tomBreak') b.noKick = true;
      /* the block's stock riser + snare roll make way for the pack's own big build */ b.riser = 0;
      b.roll = 0;
    });
    /* what comes after this break? Another break block: nothing happens yet. Anything smaller
      (the band coming back one part at a time): no build, just a fill into it.
      STAGE 0 R6 (pack fences, 2026-12-22): the HOOK/PEAK case no longer applies the pack's big
      build HERE. Builds are decided once, at plan time, by planTransBuild (below) and rationed
      to the song's two biggest steps — the break's exit keeps its build only when it is the
      song's rationed break exit. Applying it in this branch as well would double it and would
      keep the shown plan different from the played one. */
    const nx = S.auto && S.playing && typeof peekNext === 'function' ? peekNext() : 6;
    if (nx === 5) {
      P[7].hush = false;
      P.forEach(b => (b.pkBuild = 'none'));
    } else if (nx !== 6 && nx !== 4) {
      P[7].hush = false;
      P[7].tomFill = true;
    }
    /* v1.435 HOOK TEASE: into the HOOK or the PEAK, the break's last bar is the hook alone behind a closed filter, so the drop lands on
       something you already know */
    if (
      (nx === 6 || nx === 4) &&
      S.packMoves !== false &&
      (S._tileBare || tileOn(k, 'tease')) &&
      S.players.lead &&
      !S.players.lead.mute &&
      S.walk.cur.lead
    ) {
      P[7].teaseHook = true; /* made in blockPlan, last, so nothing after the pack puts the band back */
    }
  }
  if (S.packMoves !== false) {
    if (k === 7 && PACK_ECHOOUT[pk.id] && P[7] && on('echo')) P[7].echoOut = true;
    if (k === 5 && PACK_FALSE[pk.id] && pkKn('moves') >= 2 && P[3] && P[2] && on('falseDrop')) {
      P[2].riser = 1;
      P[3].roll = 0.6;
      P[3].hush = true;
      /* v1.751 ENGINE CONFLICTS 3: this roll is the pack's signature, not a stock roll —
         the roll conversion below (non-roll packs turn stock rolls into tom fills) used
         to zero it in this same function, before coherencePass ever saw it */
      P[3].fdRoll = 1;
      P[4] && (P[4].noKick = true);
    }
    /* STAGE 0 R1: the VERSE B solo lead is a repeat variation — it starts at the third
       statement (v >= 2), not the first repeat, and stays from then on */
    if (k === 3 && v >= 2 && PACK_SOLO[pk.id] && on('solo')) P.forEach(b => (b.soloLead = PACK_SOLO[pk.id]));
  }
  /* v1.124 BREAK knob: SHORT keeps bass and guitar in, DEEP drops the percussion, EMPTY leaves only chords, strings and the melody */
  if (k === 5 && S.packMoves !== false) {
    const bk = pkKn('brk');
    if (bk === 0) P.forEach(b => (b.parts = [...new Set([...b.parts, 'bass', 'chank'])]));
    else if (bk === 3) P.forEach(b => (b.parts = b.parts.filter(q => q !== 'perc')));
    else if (bk === 4)
      P.forEach(b => {
        b.parts = b.parts.filter(q => q === 'keys' || q === 'lead' || q === 'hstr');
        b.strings = b.strings || 'swell';
      });
  }
  /* inside the long groove blocks the beat breathes, the same way every time, and only when a block comes round again
     (v1.124 MOVES: STEADY none, MORE also the first time round, LOTS a second one) */
  const mvK = S.packMoves === false ? 2 : pkKn('moves');
  if (mvK === 4 && [2, 3, 4, 6].includes(k) && pk.mid && pk.mid !== 'none' && on('mid')) {
    const mv = Array.isArray(pk.mid) ? pk.mid[pk.mid.length - 1] : pk.mid;
    if (mv !== 'none' && P[1] && P[1].parts.includes('drums') && !P[1].tomFill) {
      if (mv === 'kickDrop') P[1].noKick = true;
      else P[1][mv] = true;
    }
  }
  if (mvK > 0 && [2, 3, 4, 6].includes(k) && (v > 0 || mvK >= 3) && pk.mid && pk.mid !== 'none' && on('mid')) {
    P.forEach(b => (b.midMv = 1));
    const mv = Array.isArray(pk.mid) ? pk.mid[0] : pk.mid,
      bar = v % 2 ? 3 : 5;
    if (mv !== 'none' && P[bar] && P[bar].parts.includes('drums') && !P[bar].tomFill) {
      if (mv === 'kickDrop') P[bar].noKick = true;
      else P[bar][mv] = true;
    }
  }
  if (on('vhook')) verseHook(P, k, v, pk);
  if (S.packMoves !== false && !ROLL_PACKS[pk.id])
    P.forEach(b => {
      if (!b.roll || b.fdRoll || b.rollBuilt)
        return; /* v1.751 signature rolls (FALSE DROP, builds) are not converted */
      b.roll = 0;
      if (b.i === 7 && !b.hush) b.tomFill = true;
    });
  /* fills: the pack's own fill on block ends, its second fill mid-block.
     v1.762+ CONFLICTS 21 (fill-accounting merge, measured first): this loop used to roll the
     pack's fillRate here, and lvlPlan rolled the level's share later — two uncoordinated
     thinnings of the same fills (measured on v1.761: of 224 planned fills over 297 plans,
     the pack roll alone removed 108 before the level policy ever saw them, and the finals
     matched neither the level claim nor the product of the two). Now this loop only
     converts the fill and honours the tile's fill switch, and stamps the pack factor on
     the bar (b._fillPk = fillRate x MOVES factor); lvlPlan applies it together with the
     level share in ONE roll, so the level policy is the single accounting place. */
  const fSw = !S._tileBare && (tileAt(tileNow(k)).sw || {}).fill;
  P.forEach(b => {
    if (b.tomFill && b.parts.includes('drums')) {
      if (!on('fill')) {
        b.tomFill = false;
        return;
      }
      b._fillPk = (pk.fillRate ?? 1) * [0.2, 0.6, 1, 1.5, 2.2][mvK];
      const f = fSw || (b.i === 7 ? pk.fill[0] : pk.fill[1] || pk.fill[0]);
      b.tomFill = f === 'tom';
      if (f === 'snareRoll') {
        b.roll = 0.7;
        b._fillRoll = 1;
      } else if (f !== 'tom') b.fill = f;
    }
  });
}
/* v1.431 THE WAY IN belongs to the tile it leads into: its tile can switch it off (mv.in = 0) or swap it (sw.in), and the same for its landing */
const tileNext = () => (S.auto && S.mode === 'track' ? tileAt((S.songPos + 1) % songOrder().length) : {});
const tileInOn = () => (tileNext().mv || {}).in !== 0;
const tileInSw = () => (tileNext().sw || {}).in || null;
function tileLand(d) {
  const X = tileNext();
  if ((X.mv || {}).land === 0) return null;
  return (X.sw || {}).land || d;
}
/* the song goes UP: the build lands on the bars before the switch (decided 4 bars ahead), the drop on bar 1 of the new block.
   One build and one landing per pack; the big ones are kept for the way into the PEAK and out of the BREAK */
function packBuild(pk, b, r) {
  const P = S.plan;
  if (!P) return;
  const at = i => (i === S.pbar ? b : P[i]),
    nk = typeof peekNext === 'function' ? peekNext() : null,
    bu = S.packMoves === false ? 2 : pkKn('build'),
    big = bu >= 3 || (bu === 2 && (nk === 6 || (S.blk === 5 && nk === 4)));
  S.landDrop = tileLand((big && pk.drop[1]) || pk.drop[0]);
  const own = S.plan[0] && blkSet(BLOCKS[S.plan[0].blk].id).build;
  if (own && own !== 'auto') {
    return; /* v1.757 CONFLICTS 22: the dead build-name state (written here, read nowhere) is deleted */
  } /* v0.231: the block's own BUILD-UP choice wins */
  if (P[0] && P[0].pkBuild && (P[0].pkBuild !== 'none' || nk === 5)) {
    if (nk === 5) S.landDrop = null;
    return;
  } /* the BREAK already carries its build */
  if (PACK_STRIP[pk.id] && S.packMoves !== false && nk === 6 && S.blk !== 5 && lastPeakNext()) {
    applyBuild('kickHook', at);
    return;
  }
  if (bu === 0 || !tileInOn()) {
    if (!tileInOn()) S.landDrop = tileLand(null);
    return;
  } /* v1.124 BUILD: NONE (v1.431 or the next tile's WAY IN switched off) */
  if (PACK_TEASE[pk.id] && bu >= 2 && nk === 6 && S.blk !== 5) [6, 7].forEach(i => at(i) && (at(i).bassTease = true));
  {
    const tr = PACK_TRANS[pk.id],
      x7 = at(7);
    if (tr && x7 && nk === 6 && bu >= 2 && pkKn('moves') >= 2) {
      if (tr.includes('rev')) x7.revCrash = true;
      if (tr.includes('stop') && !x7.bassTease) x7.bandStop = true;
    }
  }
  const id = tileInSw() || (big && pk.build[1]) || pk.build[0];
  S.landDrop = tileLand(S.landDrop);
  applyBuild(id, at);
  /* v1.216 DRAMA, not volume (Wim): the band holds its breath for the last 8th before a drop into the HOOK or the PEAK; only the reverb tails ring */
  /* v1.441 SYNERGY: every step into the HOOK or the PEAK, not only the big builds: the band lands on the one together */
  if ((nk === 4 || nk === 6) && S.blk !== nk && at(7)) at(7).dropGap = true;
  packOpen(at, pk);
  packStages(at, big || nk === 4 || nk === 6, bu !== 1, big);
  packTame(at, pk);
  markBloom(at);
  /* v1.1: every step up into the HOOK or the PEAK is staged */
  {
    const F = PACK_FX[pk.id] || {},
      bx = S.plan[0] && blkSet(BLOCKS[S.plan[0].blk].id).fx;
    if ((PACK_PARTY[pk.id] || {}).whistle) {
      const x = at(7);
      if (x) x.whistle = true;
    }
    {
      const Z = PACK_A11[pk.id] || {},
        x = at(7);
      if (x && Z.chime && (big || nk === 5)) x.chime = true;
      if (x && Z.timp && big) x.timp = true;
    }
    if (big && F.build === 'flanger' && (!bx || bx === 'auto'))
      for (let i = 4; i < 8; i++) {
        const x = at(i);
        if (x) {
          x.fx = 'flanger';
          x.fxAmt = 0.25 * (i - 3);
        }
      }
  }
}
/* STAGE 0 R6 — BUILDS AT PLAN TIME (pack fences, 2026-12-22)
   The staged build used to exist only at playback: packBuild rewrote bars 4-7 of the live
   plan four bars before every step up, decided while playing — so the plan the song tiles
   showed was never the plan that played, and a ten-entry song got ten staged builds where
   the pack headers intend about two. Now blockPlan calls this pass for the block at the
   current song position: the outgoing transition is computed from the order, and the FULL
   staged build (the pack's build, the filter opening, the epic stages, the bloom) is written
   into the plan for exactly two transitions per song — into the FIRST peak, and out of the
   BREAK into a hook or peak for the last time. Every other step up gets the drop gap alone
   (v1.441: the band lands on the one together). The landing (the drop onto the next block)
   and the epic ride are sunk onto the plan as _landNext / _landEpic; the sequencer applies
   them at the block switch and skips packBuild for any plan this pass already settled
   (P._ptb). The pack's own named transition extras (the strip pack's kickHook into the last
   peak, the tease, the reverse/stop) keep their own conditions — they are separate systems,
   not the staged build. The way DOWN (packDown) writes gestures on bar 7 only and stays at
   playback time, as does packStagger (the next block's entrance, not a build). */
let PTB = null;
function planTransBuild(P, k, v) {
  if (!S.auto || S.mode !== 'track') return;
  const pk = curPack();
  if (!pk) return;
  const F = songOrder(),
    i = S.songPos || 0;
  if (F[i] !== k) return; /* plans for other positions (display, pre-planning) carry no transition */
  P._ptb = true;
  const nk = F[(i + 1) % F.length];
  if (nk === k) return;
  const up =
    nk === 6 && k !== 5
      ? Math.max(1, blockEnergy(nk) - blockEnergy(k))
      : blockEnergy(nk) - blockEnergy(k);
  if (up <= 0) return;
  const at = q => P[q],
    bu = S.packMoves === false ? 2 : pkKn('build');
  let tA = -1,
    tB = -1;
  for (let q = 0; q + 1 < F.length; q++) {
    if (tA < 0 && F[q] !== 6 && F[q + 1] === 6) tA = q;
    if (F[q] === 5 && (F[q + 1] === 4 || F[q + 1] === 6)) tB = q;
  }
  const big = i === tA || i === tB;
  P._landNext = tileLand((big && pk.drop[1]) || pk.drop[0]);
  const own = blkSet(BLOCKS[k].id).build;
  if (own && own !== 'auto') return; /* the block's own BUILD-UP choice wins, as in packBuild */
  if (P[0] && P[0].pkBuild) {
    if (P[0].pkBuild === 'none' || nk === 5) P._landNext = null;
    return;
  } /* the BREAK already settled this transition */
  if (PACK_STRIP[pk.id] && S.packMoves !== false && nk === 6 && k !== 5 && lastPeakNext()) {
    applyBuild('kickHook', at);
    P.forEach((b, q) => q >= 4 && (b._built = 1));
    return;
  }
  if (bu === 0 || !tileInOn()) {
    if (!tileInOn()) P._landNext = tileLand(null);
    return;
  }
  if (PACK_TEASE[pk.id] && bu >= 2 && nk === 6 && k !== 5)
    [6, 7].forEach(q => at(q) && (at(q).bassTease = true));
  {
    const tr = PACK_TRANS[pk.id],
      x7 = at(7);
    if (tr && x7 && nk === 6 && bu >= 2 && pkKn('moves') >= 2) {
      if (tr.includes('rev')) x7.revCrash = true;
      if (tr.includes('stop') && !x7.bassTease) x7.bandStop = true;
    }
  }
  if (!big) {
    if ((nk === 4 || nk === 6) && at(7)) at(7).dropGap = true;
    return;
  }
  const id = tileInSw() || pk.build[1] || pk.build[0];
  applyBuild(id, at);
  P.forEach((b, q) => q >= 4 && (b._built = 1)); /* the walk reads this stamp: build bars are transition property, not block identity */
  if ((nk === 4 || nk === 6) && at(7)) at(7).dropGap = true;
  packOpen(at, pk);
  PTB = P;
  packStages(at, true, bu !== 1, true);
  PTB = null;
  packTame(at, pk);
  markBloom(at);
  {
    const Fx = PACK_FX[pk.id] || {},
      bx = blkSet(BLOCKS[k].id).fx;
    if ((PACK_PARTY[pk.id] || {}).whistle) {
      const x = at(7);
      if (x) x.whistle = true;
    }
    const Z = PACK_A11[pk.id] || {},
      x = at(7);
    if (x && Z.chime) x.chime = true;
    if (x && Z.timp) x.timp = true;
    if (Fx.build === 'flanger' && (!bx || bx === 'auto'))
      for (let q = 4; q < 8; q++) {
        const y = at(q);
        if (y) {
          y.fx = 'flanger';
          y.fxAmt = 0.25 * (q - 3);
        }
      }
  }
  /* the build writes bars 4-7 after the claims passes, exactly as packBuild did at playback:
     re-apply the one-move rule so the build cannot re-stack a settled bar */
  try {
    for (let q = 4; q < 8; q++) if (P[q]) oneMovePerBar(P[q]);
  } catch (e) {
    quiet(e);
  }
}
/* the song goes DOWN: one move into the BREAK, one into the OUTRO */
function packDown(pk, b, r) {
  if (!tileInOn()) return;
  const nk = typeof peekNext === 'function' ? peekNext() : null,
    id = tileInSw() || (nk !== 5 && pk.down[1]) || pk.down[0],
    P = S.plan,
    B = S.pbar === 7 ? b : P[7];
  if (!B) return;
  {
    const Mv = packMv();
    if (Mv && Mv.throw === 'hook' && (nk === 5 || nk === 7)) B.throwHook = true;
    if (Mv && pk.id === 'italo' && nk === 5) B.stutter = true;
  }
  B.tomFill = false;
  B.fill = null;
  B.dub = false;
  /* the pack decides whether the echo throw is there */ if (id === 'gap') B.hush = true;
  else if (id === 'dub') {
    B.hush = true;
    B.dub = true;
  } else if (id === 'powerDown') B.powerDown = true;
  else if (id === 'stutter') B.stutter = true;
  else if (id === 'thinOut') {
    B.thin = true;
    B.noKick = true;
  } else if (id === 'filterDown') {
    for (let i = S.pbar; i < 8; i++) {
      const x = i === S.pbar ? b : P[i];
      if (x) x.sweep = Math.min(x.sweep, 1 - (0.68 * (i - 3)) / 4);
    }
  }
}
/* bar 1 of the new block */
function packLand(id, P) {
  const b = P[0];
  if (!b) return;

  if (id === 'crash') b.crash = true;
  else if (id === 'stab') {
    b.stab = true;
    b.crash = true;
  } else if (id === 'boom') {
    b.boom = true;
    b.crash = true;
  } else if (id === 'clapStack') {
    b.crash = true;
    b.clapStack = true;
  } else if (id === 'voxHit') {
    b.crash = true;
    b.voxHit = true;
  } else if (id === 'octDrop') {
    b.crash = true;
    P[0].bassOct = -12;
    if (P[1]) P[1].bassOct = -12;
  } else if (id === 'filterSlam') {
    b.sweep = 0.15;
    b.crash = true;
  } else if (id === 'seqIn') {
    /* v1.211 MUNICH: no crash; the sequencer bass and the hats come back alone for a bar, the kick joins on bar 2 */
    b.crash = false;
    b.noKick = true;
    b.sweep = Math.min(b.sweep || 1, 0.45);
    /* the kick lands on bar 2 with the crash */
    if (P[1]) P[1].crash = true;
  } else if (id === 'kickBack') {
    /* v1.211 WAREHOUSE JACK: no crash; for one bar only the kick, the bass and the percussion slam back, then the rest */
    b.crash = false;
    if (b.parts) b.parts = b.parts.filter(p => p === 'drums' || p === 'bass' || p === 'perc');
    b.clapStack = true;
  } else if (id === 'softLand') {
    /* v1.211 DEEP PLATEAU: no crash at all, the filter just opens over the first bar */
    b.crash = false;
    b.sweep = Math.min(b.sweep || 1, 0.55);
  } else if (id === 'dubDrop') {
    /* v1.216 COSMIC SLOW (the chime drop was too faint): a crash and a clap thrown into a long dub echo */
    b.crash = true;
    b.dubDrop = true;
  } else if (id === 'kickClap') {
    /* v1.216 WAREHOUSE JACK: a crash, a double kick and a stacked clap */
    b.crash = true;
    b.clapStack = true;
    b.kickDbl = true;
  } else if (id === 'bassUp') {
    /* v1.216 ROLLER BOOGIE: the bass jumps up an octave for the first two bars of the drop, bouncy */
    b.crash = true;
    P[0].bassOct = 12;
    if (P[1]) P[1].bassOct = 12;
  } else if (id === 'chime') {
    /* v1.211 COSMIC SLOW: a crash and a bell chord ringing high in the reverb */
    b.crash = true;
    b.chime = true;
  } else if (id === 'tomFlam') {
    /* v1.211 ROLLER BOOGIE: a crash with a big tom flam on the one */
    b.crash = true;
    b.tomFlam = true;
  } else if (id === 'chordHit') {
    /* v1.211 SUNSET DISCO: a crash and the full chord held for a bar on top of the hook's entry */
    b.crash = true;
    b.chordHit = true;
  }
}
/* the signature key change: up a whole tone from the second peak on, back down for the outro and when you stop */
function keyLift(on) {
  const want = on ? 2 : 0;
  if ((S.keyLift || 0) === want) return;
  S.key = (S.key - (S.keyLift || 0) + want + 12) % 12;
  S.keyLift = want;
  applyScale();
}

/* ---------- the sounds of the moves ---------- */
/* a sine boom that bends down: the deep-house drop */
function subBoom(t) {
  const o = osc('sine', 58, t),
    g = G(0);
  o.frequency.setValueAtTime(58, t);
  o.frequency.exponentialRampToValueAtTime(31, t + 1.1);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.6, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
  o.connect(g).connect(M.cut || M.drums);
  o.start(t);
  o.stop(t + 1.5);
}
/* power-down: the whole mix slides dark and quiet over the last beat, like a tape machine switched off */
function powerDown(t, dur) {
  if (!M.out) return;
  M.sweepLP.frequency.cancelScheduledValues(t);
  M.sweepLP.frequency.setValueAtTime(16000, t);
  M.sweepLP.frequency.exponentialRampToValueAtTime(140, t + dur);
  const g = M.out.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(1, t);
  g.linearRampToValueAtTime(0.12, t + dur);
  g.setValueAtTime(1, t + dur + 0.004);
}
/* reverb swell: the room send rises over the build and falls back on the drop */
function washBuild(t, dur) {
  if (!M.roomSend) return;
  const g = M.roomSend.gain,
    base = M.roomBase ?? (M.roomBase = g.value);
  g.cancelScheduledValues(t);
  g.setValueAtTime(base, t);
  g.linearRampToValueAtTime(Math.max(base, Math.min(0.9, base + 0.5)), t + dur);
  g.setTargetAtTime(base, t + dur, 0.35);
}
/* a string run up the scale on the last two beats */
/* v1.433 the run climbs the scale onto a note of the chord that comes next (it used to start on the key's root whatever the chord),
   and a run note on a beat that would rub against the chord under it steps down to its neighbour */
function strRun(t, d, x) {
  const nci = x ? x.nci : S.ciNow,
    top = pcNear((S.key + CH[nci].off) % 12, 76),
    segs = x ? ciSegs({ ...x, bs: 8 }, 8) : [[0, 8, S.ciNow]],
    ciOf = j => (segs.find(([o, n]) => j >= o && j < o + n) || segs[0])[2];
  for (let j = 0; j < 8; j++) {
    /* v1.494 chord-aware steps (like the flourish runs): a plain scale run rubbed the sounding chord on off-beats too */
    const m = scStepC(top, j - 8, ciOf(j));
    hsNote(t + (8 + j) * d, m, d * 0.95, 0);
  }
}
/* the drum fills */
function packFill(f, t, bs, d) {
  const k = bs - 12;
  if (bs < 10) return;
  if (f === 'conga') {
    bongo(t, bs % 2 === 0, 0.5 + 0.05 * (bs - 10));
    return;
  }
  if (k < 0) return;
  if (f === 'pickup') snare(t, 0.45 + 0.14 * k);
  else if (f === 'hatRoll') {
    hat(t, false, 0.5 + 0.1 * k);
    hat(t + d / 2, false, 0.45 + 0.1 * k);
  } else if (f === 'clapRoll') clap(t, 0.4 + 0.11 * k);
  else if (f === 'laser') {
    if (k % 2 === 0) pew(t);
  } else if (f === 'kickRoll') kick(t, 0.5 + 0.1 * k);
  else if (f === 'cowbell') {
    if (k % 2 === 0) cowbell(t, 0.6 + 0.1 * k);
  } else if (f === 'rimRoll') hit('rim', t, 0.3 + 0.1 * k, -0.15, M.drums);
}

/* ---------- the PACK step of the walk: four cards, each a pack ---------- */
function dealPacks() {
  const cur = curPack(),
    pool = packsOn().filter(p => p !== cur),
    out = cur ? [cur] : [];
  /* v1.184 the packs of your groove's sound world come first */
  const wid = typeof worldId === 'function' ? worldId() : null,
    mine = pool.filter(p => wid && PACK_WORLD[p.id] === wid);
  mine.forEach(p => {
    if (out.length < 5) {
      out.push(p);
      pool.splice(pool.indexOf(p), 1);
    }
  });
  while (out.length < 5 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out.map(p => ({ p: 'pack', pk: p.id, title: p.n, sub: p.d, rs: rint() }));
}
/* the pack card preview: the song as bars (taller = more playing), the story as a gold line (higher = brighter, wider or fuller), and one line of text */
function storyAt(st, pr, blk) {
  if (st === 'brighten') return pr;
  if (st === 'openMix') return blk === 7 ? 0.35 : Math.min(1, pr * 2.5);
  if (st === 'strings') return pr;
  if (st === 'creep') return Math.min(1, pr * 1.6);
  if (st === 'space') return pr;
  return 0.7 + 0.3 * pr;
}
function packPrev(c) {
  const p = PACK_BY[c.pk],
    st = PACK_STORY[p.id],
    F = packOrder(p),
    n = F.length,
    W = 100,
    H = 30,
    box = el('span', 'wprev pstory');
  let svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 2) + '" preserveAspectRatio="none" aria-hidden="true">';
  F.forEach((k, i) => {
    const h = Math.max(2, (blockEnergy(k) / 7) * (H - 6));
    svg +=
      '<rect x="' +
      ((i * W) / n + 0.4).toFixed(2) +
      '" y="' +
      (H - h).toFixed(1) +
      '" width="' +
      (W / n - 0.8).toFixed(2) +
      '" height="' +
      h.toFixed(1) +
      '" fill="' +
      (BLK_HUE[BLOCKS[k].id] || '#8d8791') +
      '" fill-opacity="' +
      (k === 5 ? 0.45 : 0.75) +
      '"/>';
  });
  let d = '';
  F.forEach((k, i) => {
    const x = ((i + 0.5) * W) / n,
      y = H - 2 - storyAt(st, n > 1 ? i / (n - 1) : 0, k) * (H - 6);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  });
  svg +=
    '<path d="' +
    d +
    '" fill="none" stroke="#e9b949" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  box.innerHTML = svg;
  /* v1.135 the card shows the song in its section colours and the pack's three most distinctive tricks */
  const tg = el('span', 'packtags pkmini');
  packTags(p.id)
    .filter(t => t !== 'HOOK GROWS' && t !== 'PACK MOVES OFF')
    .slice(0, 3)
    .forEach(t => tg.append(el('span', '', t)));
  if (!tg.childNodes.length) tg.append(el('span', '', STORY_NAME[st]));
  box.append(tg);
  /* STAGE 0 R7 (pack fences, 2026-12-22): the fit read. Two measured facts about THIS groove
     under this pack's story, counted from the dealt patterns: how busy the verse's groove
     runs against the hook's (the v1.723 gap — a verse denser than its hook reads as the song
     going down at the chorus), and whether this hook can be sketched (the pack's first hook
     statement plays the sketch only when the hook is slow enough). A read, not a verdict:
     nothing is rejected or re-dealt on it. */
  try {
    const gd = grooveDensity();
    if (gd)
      box.append(
        el(
          'span',
          'packtags pkmini pkdens',
          'VERSE ' + gd.verse + ' · HOOK ' + gd.hook + ' NOTES/BAR · HOOK SKETCH ' + (hookSlow() ? 'YES' : 'NO')
        )
      );
  } catch (e) {
    quiet(e);
  }
  return box;
}
/* R7's instrument: pattern onsets per bar of the dealt patterns — the core band on groove B
   (what VERSE B plays) against the core band plus the hook on groove A (what HOOK plays).
   The same count, run over dealt grooves in the pack walk, is the standing density gate. */
function grooveDensity() {
  if (!S.players || !S.players.lead) return null;
  const count = (part, which) => {
    const P = patFor(part, which);
    if (!P || !P.length) return 0;
    return P.filter(Boolean).length / (P.length / 16);
  };
  const core = g => CORE.reduce((a, p) => a + count(p, g), 0);
  return { verse: Math.round(core('B')), hook: Math.round(core('A') + count('lead', 'A')) };
}
const PACK_ERA = Object.fromEntries(ALL_PACKS.map(p => [p.id, p.era]));
/* each pack's home tempo range: corpus dance median 116 [108-124], filter house 120-131,
   classic live pace ~116, cosmic slow, warehouse peak-time. A fresh deal (startup, new groove) draws
   its tempo uniformly from the range of the pack in force (packDealBpm below, called by newLoop in
   46e); a pack pick itself never moves the tempo — the v1.735 pack-pick nudge was deleted on Wim's
   word (2026-12-16: "the world selection randomize the bpm … on startup or when starting a new
   groove"). A tempo set by hand (bpmSet) is the player's and carries over the deal untouched. */
const PACK_TEMPO = {
  paris: [122, 126],
  modern: [112, 118],
  philly: [114, 120],
  munich: [118, 124],
  italo: [116, 122],
  cosmic: [108, 114],
  garage: [122, 126],
  jack: [122, 126],
  rink: [112, 118],
  sunset: [114, 120],
  plateau: [118, 124],
  lateroom: [120, 126],
  blackout: [122, 127],
  afterhours: [118, 124],
  firstlight: [120, 125]
};
/* the tempo a world deals a fresh groove (Wim, 2026-12-16): a uniform integer draw over the
   pack's home range above, dealt by newLoop at startup and at every new groove — never a nudge
   on a pack pick (the nudge is deleted and returns under no flag state). 0 = the pack has no
   home range, so the deal keeps the flat default. BPMWORLD_OLD restores the pre-draw deal
   (the flat 118 of v1.888 and before) for tests and A/B. */
let BPMWORLD_OLD = false;
function packDealBpm(id) {
  const r = PACK_TEMPO[id];
  if (!r) return 0;
  return r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
}
/* choosing a pack: its pump and swing (unless you set them yourself) and its era of default
   sounds. Never the tempo (the world deals that at newLoop) and never the song length:
   radio edit is the default, your choice stays yours */
function setPack(id, user) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  if (user && id !== S.pack && typeof songPushHist === 'function') songPushHist(); /* UI audit Phase 5: a pack pick is a song edit */
  S.pack = id;
  if (PACK_PUMP[id] != null && !S.pumpSet) S.pump = PACK_PUMP[id];
  if (PACK_BY[id] && !S.swingSet) S.swing = PACK_BY[id].swing; /* v1.731 pack swing wins over the drum card */
  S.era = PACK_ERA[id] || 'disco';
  for (const k in _poCache) delete _poCache[k];
  if (ctx) ['keys', 'lead', 'hstr', 'chank'].forEach(p => setLPF(p));
  try {
    topLiftSet();
  } catch (e) {
    quiet(e);
  }
}
function pickPack(c) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  ensureAudio();
  if (S.playing) {
    stop();
    S.tasterResume = 1;
  }
  setPack(c.pk, true);
  if (typeof refresh === 'function') refresh();
  S.walk.cur.pack = c;
  const p = PACK_BY[c.pk],
    t = ctx.currentTime + 0.05;
  packTaster(p);
  sgtSay(
    rnd(SGT.pack.ok) +
      ' ' +
      p.n.charAt(0) +
      p.n.slice(1).toLowerCase() +
      ': ' +
      p.d +
      '. ' +
      (PACK_VAMP[p.id] ? 'VERSE B gets two chords of its own.' : 'Hear it all in the TRACK step.')
  );
  refreshWalk();
  saveSoon();
}

/* v0.221 TASTER: every pack sounds different. Two bars at your tempo: its build with its fill, then its drop and one bar of groove */
function packTaster(p) {
  if (!ctx) return;
  const d = 60 / S.bpm / 4,
    t0 = ctx.currentTime + 0.08,
    b1 = t0,
    b2 = t0 + 16 * d,
    bld = p.build[0],
    dr = p.drop[0],
    fl = p.fill[0],
    ci = S.slots[0],
    ci2 = S.slots[1] ?? S.slots[0];
  const thin = bld === 'lighten' || bld === 'stripDown',
    noK = bld === 'kickDrop' || bld === 'stripDown',
    half = bld === 'halfTime';
  for (let s = 0; s < 16; s++) {
    const t = b1 + s * d;
    if (s % 4 === 0 && !noK && !(half && s % 8)) kick(t, 0.9);
    if (s % 4 === 2) hat(t, false, 0.5);
    if (!thin && !half && (s === 4 || s === 12)) clap(t, 0.7);
    if (half && s === 8) snare(t, 0.8);
    if (s >= 10) packFill(fl, t, s, d);
    if (bld === 'crash4' && s >= 8 && s % 4 === 0) crash(t, 0.5);
    if (bld === 'snareBuild' && s >= 8) buildFig(t, s, 0.9, snare);
    if (bld === 'hookTease' && s % 4 === 0)
      try {
        leadNote(t, chordTone(ci, ((s / 4) % 3) + 4, 50), d * 2, false, {});
      } catch (e) {
        quiet(e);
      }
  }
  if (bld === 'riser' || bld === 'stripDown' || bld === 'sweepRiser') riser(b1 + 8 * d, b2);
  if (bld === 'revSnare') revSnare(b2, 0.9);
  if (bld === 'strRun') strRun(b1, d);
  if (bld === 'washBuild') washBuild(b1, 16 * d);
  if (bld === 'stringSwell')
    try {
      chordNotes(ci, 62).forEach(m => hsNote(b1 + 4 * d, m, 12 * d, 0));
    } catch (e) {
      quiet(e);
    }
  if ((bld === 'sweepUp' || bld === 'sweepRiser') && M.sweepLP) {
    M.sweepLP.frequency.cancelScheduledValues(b1);
    M.sweepLP.frequency.setValueAtTime(500, b1);
    M.sweepLP.frequency.exponentialRampToValueAtTime(18000, b2);
  }
  if (dr === 'filterSlam' && M.sweepLP) {
    M.sweepLP.frequency.setValueAtTime(700, b2);
    M.sweepLP.frequency.exponentialRampToValueAtTime(18000, b2 + 8 * d);
  }
  if (!['seqIn', 'kickBack', 'softLand'].includes(dr)) crash(b2, 0.9);
  if (dr === 'boom') subBoom(b2);
  if (dr === 'chime') chimeSweep(b2);
  if (dr === 'dubDrop') dubThrow(b2, ci);
  if (dr === 'kickClap') kick(b2 - d * 0.5, 0.9);
  if (dr === 'tomFlam') {
    tomHit(b2 - 0.018, 'tomH', 0.8);
    tomHit(b2, 'tomL', 1);
  }
  if (dr === 'chordHit')
    try {
      keysNote(b2, chordNotes(ci, 55), 16 * d, { vel: 0.11 });
    } catch (e) {
      quiet(e);
    }
  if (dr === 'stab') stringStab(b2, ci);
  if (dr === 'clapStack' || dr === 'kickBack' || dr === 'kickClap') {
    clap(b2, 1);
    clap(b2 + 0.011, 0.8);
    clap(b2 + 0.024, 0.6);
  }
  if (dr === 'voxHit') {
    const k = S.vox.findIndex(q => q.buf);
    if (k >= 0) playVox(k, b2);
  }
  const root = bassRoot(ci) + (dr === 'octDrop' ? -12 : 0);
  for (let s = 0; s < 16; s++) {
    const t = b2 + s * d;
    if (s % 4 === 0 && !(dr === 'seqIn' && s < 16)) kick(t, 1);
    if (s % 4 === 2) hat(t, true, 0.45);
    else hat(t, false, 0.35);
    if (s === 4 || s === 12) clap(t, 0.8);
    if ([0, 3, 6, 8, 10, 14].includes(s))
      try {
        bassNote(t, root + (s === 6 || s === 14 ? 12 : 0) - (dr === 'octDrop' ? 0 : 0), d * 1.6, { v: 0.9 });
      } catch (e) {
        quiet(e);
      }
    if (s === 2 || s === 10)
      try {
        keysNote(t, chordNotes(s < 8 ? ci : ci2, 55), d * 1.5, {});
      } catch (e) {
        quiet(e);
      }
  }
  if (S.tasterResume) {
    S.tasterResume = 0;
    setTimeout(
      () => {
        if (!S.playing) start();
      },
      (32 * d + 0.3) * 1000
    );
  }
}

const PACK_PUMP = Object.fromEntries(ALL_PACKS.map(p => [p.id, p.pump]));

/* v0.231: the build-up moves, shared by the packs and the block settings */
function applyBuild(id, at) {
  /* v1.0 rework: three builds straight from the reference songs: the filter opens with a riser on the last 2 bars; the same with the kick out; a snare roll with a riser */
  if (id === 'sweepRiser') {
    /* v1.757 CONFLICTS 21: builds close the sweep with Math.min, but never on a bar whose sweep the user's tile set (filtTile) */
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.42 + 0.14 * (i - 4));
    at(6).riser = 2;
  } else if (id === 'bigFilter') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.3 + 0.17 * (i - 4));
    at(6).riser = 2;
    at(6).noKick = true;
    at(7).noKick = true;
    at(7).tomFill = false;
    at(7).fill = null;
  } else if (id === 'rollRiser') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.5 + 0.13 * (i - 4));
    at(6).roll = 0.45;
    at(7).roll = 0.95;
    /* v1.751 ENGINE CONFLICTS 3: a build roll is the pack's signature, not a stock roll —
       paris's big build IS rollRiser, yet paris is not a ROLL_PACK, so packTame and the
       packPlan conversion used to zero the build's own rolls in the same pass */
    at(6).rollBuilt = 1;
    at(7).rollBuilt = 1;
    at(7).tomFill = false;
    at(7).fill = null;
    at(6).riser = 2;
  } else if (id === 'riser') {
    at(6).riser = 2;
  } else if (id === 'revSnare') {
    at(7).revIn = true;
    at(6).riser = at(6).riser || 2;
  } else if (id === 'sweepUp') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.42 + 0.14 * (i - 4));
  } else if (id === 'strRun') {
    at(7).strRun = true;
  } else if (id === 'snareBuild') {
    at(6).roll = 0.45;
    at(7).roll = 0.95;
    at(6).rollBuilt = 1; /* v1.751 signature roll, see rollRiser */
    at(7).rollBuilt = 1;
    at(7).tomFill = false;
    at(7).fill = null;
  } else if (id === 'kickDrop') {
    at(6).noKick = true;
    at(7).noKick = true;
  } else if (id === 'washBuild') {
    at(6).wash = 2;
  } else if (id === 'crash4') {
  /* v0.221 */
    at(7).crash4 = true;
    at(6).roll = at(6).roll || 0.35;
  } else if (id === 'lighten') {
    at(4).thin = at(5).thin = true;
    at(6).thin = at(7).thin = true;
    at(7).noKick = true;
  } else if (id === 'stripDown') {
    at(5).thin = true;
    at(6).hatsOnly = at(7).hatsOnly = true;
    at(6).riser = at(6).riser || 2;
  } else if (id === 'kickHook') {
    for (let i = 4; i < 8; i++) {
      const x = at(i);
      if (!x) continue;
      x.parts = ['drums'];
      x.kickOnly = true;
      x.hook = true;
      x.strings = null;
      x.vox = false;
      x.tomFill = false;
      x.fill = null;
      x.smp = false;
    }
    if (at(7)) at(7).roll = 0.7;
  } else if (id === 'halfTime') {
    at(6).halfTime = at(7).halfTime = true;
  } else if (id === 'hookTease') {
    for (let i = 4; i < 8; i++) {
      at(i).hook = true;
      at(i).sweep = Math.min(at(i).sweep, 0.38 + 0.12 * (i - 4));
    }
  } else if (id === 'stringSwell') {
    at(6).strings = at(7).strings = 'swell';
  } else if (id === 'chime') {
  /* v1.1 A2 the loop repeats 1 bar, 1/2, 1/4, 1/8 into the drop (no loop loaded: the filter build with the kick out) */
    at(7).chime = true;
  } else if (id === 'timp') {
    at(7).timp = true;
    at(7).roll = 0;
  } else if (id === 'loopShrink') {
    if (typeof SMP !== 'undefined' && SMP && S.smp && S.smp.on) {
      [16, 8, 4, 2].forEach((n, j) => {
        const x = at(4 + j);
        x.loopRpt = n;
        x.smp = true;
      });
      for (let i = 4; i < 8; i++) at(i).sweep = Math.min(at(i).sweep, 0.6 + 0.1 * (i - 4));
    } else applyBuild('bigFilter', at);
  }
  markBloom(at);
}

/* v1.011 SONG PACKS CLOSER TO THE RECORDS (33 full songs measured against 26 real records):
   - builds open the filter (72% of the builds on the records); a build that doesn't already gets a low-pass that opens over its last 4 bars
   - drum rolls are an accent of the packs whose style they are, not of every build
   - the kick leaves for 2 bars only in paris and cosmic; elsewhere for the last bar of a build at most */
const ROLL_PACKS = packTab('rolls'),
  KICK_LONG = { paris: 1, cosmic: 1 };
function packOpen(at, pk) {
  if (S.packMoves === false) return;
  const x4 = at(4),
    x7 = at(7);
  if (!x4 || !x7 || x4.sweep < 0.8 || x4.kickOnly) return;
  /* the live-band packs open more gently, so the band never sounds muffled */
  const lo = pk.id === 'philly' || pk.id === 'rink' ? 0.62 : 0.48;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (x && !x.filtTile) x.sweep = Math.min(x.sweep, lo + ((0.84 - lo) * (i - 4)) / 3);
  }
}
function packTame(at, pk) {
  if (S.packMoves === false) return;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (!x) continue;
    if (!ROLL_PACKS[pk.id] && x.roll && !x.rollBuilt) {
      /* v1.751 only stock rolls are tamed; a build's own roll (rollBuilt) is the signature */
      x.roll = 0;
      if (i === 7 && !x.hush && !x.fill) x.fill = pk.fill[0] === 'tom' ? null : pk.fill[0];
      if (i === 7 && pk.fill[0] === 'tom') x.tomFill = true;
    }
    /* the BREAK keeps its own kick-less bars */
    if (!KICK_LONG[pk.id] && i < 7 && x.noKick && !x.kickOnly && x.blk !== 5) x.noKick = false;
  }
}
/* v1.011 with no vocal loaded the hook carries part of the verses (on records the singer is there): VERSE B plays it in its second half,
   VERSE A from its second time on plays a sketch of it. SUNSET and PLATEAU save the full hook for the drop: their verses only get the sketch */
function verseHook(P, k, v, pk) {
  /* STAGE 0 R2 (pack fences, 2026-12-22): the verse hook now runs from bar 0 of the block or
     not at all — the old second-half-only application was the mid-block hook switch (402
     measured mid-block hook changes) — and VERSE A gets it from its first statement too,
     like VERSE B always did: the corpus says the verse has its own lead figure, and the
     sketch is that figure's quiet form. Song mode only (S.auto), as before; a recorded
     vocal still owns the verse outright. */
  if (S.packMoves === false || !S.auto || (k !== 2 && k !== 3)) return;
  if (S.vox && S.vox.some(q => q.buf)) return;
  const loop = typeof SMP !== 'undefined' && SMP && S.smp && S.smp.on,
    save = pk.id === 'sunset' || pk.id === 'plateau';
  for (let i = 0; i < 8; i++) {
    const b = P[i];
    if (!b || b.hook || (loop && b.smp) || !b.parts.includes('drums')) continue;
    b.hook = true;
    if (save || k === 2) b.hookDev = 'sketch';
  }
}
/* v1.011 BLOOM: while a build opens the filter, the notes open up with it: chords, strings, hook and guitar ring longer and sit deeper in the hall,
   growing bar by bar; on the drop the mix is dry and tight again (the hall's own tail rings out naturally) */
function markBloom(at) {
  const x4 = at(4),
    x7 = at(7);
  if (!x4 || !x7 || x7.sweep < x4.sweep + 0.15) return;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (x && x.sweep < 0.97) x.bloom = Math.max(x.bloom || 0, (i - 3) / 4);
  }
}
const BLOOM = [];
function bloomBar(b, nb, t, dur) {
  const a = (b && b.bloom) || 0,
    z = a && nb && nb.bloom > a ? nb.bloom : a;
  if (S.bloom === false) return;
  if (a) {
    BLOOM.push([t, t + dur, a, z]);
    if (BLOOM.length > 6) BLOOM.shift();
  }
  if (!M.verbSend) return;
  const g = M.verbSend.gain,
    base = ((S.fxNow && S.fxNow.rv) || 0) * 0.8;
  if (!a) {
    if (S.bloomOn) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(base, t, 0.1);
      S.bloomOn = 0;
    }
    return;
  }
  S.bloomOn = 1;
  g.cancelScheduledValues(t);
  g.setValueAtTime(base + 0.34 * a, t);
  g.linearRampToValueAtTime(base + 0.34 * z, t + dur);
}
function bloomAt(t) {
  for (let i = BLOOM.length - 1; i >= 0; i--) {
    const [s, e, a, z] = BLOOM[i];
    if (t >= s && t < e) return a + ((z - a) * (t - s)) / (e - s);
  }
  return 0;
}
/* how much longer a note rings in a bloom: k = 1 doubles it at the top of the build */
const bloomLen = (t, k) => (BLOOM.length ? 1 + k * bloomAt(t) : 1);
