/* DARK HOUSE (Wim, 2026-12-23, chat listening tests 1-15, docs/listening/chat-2026-12-23-space.txt): the HOUSE world has a second,
   late and hypnotic character next to the filtered loops. A tap on HOUSE plays the one, the Sergeant's bubble button swaps to the other.
   S.dark (saved with the groove) = this groove is a dark one.

   What makes it: a slow line played by the bass AND the hook two octaves up, soft rolling 16ths of the bass around it, a plucky arp an
   octave higher with a ping-pong echo, a pad that holds for two bars, minor-home chords, no stabs, no guitar, no fills over the pause.
   "The sounds themselves should provide the awesomeness with a dash of resonance on their filters": no drive anywhere.

   The cards are ordinary cards in the formats the app already has (own bass line, hookEv, ownEv), marked spec.night. A marked part is played by
   nightStep, straight from its pattern: none of the passes that re-voice, vary or decorate a line touches it (Wim heard those as distortion). */
const nightOn = () => !!S.dark;
const nightSpec = p => {
  const P = S.players[p];
  return (P && P.spec && P.spec.night) || null;
};

/* ---------- the lines: [step, scale steps from the chord's root, length], four bars; b = the same line with its answer (bars 13-16) ---------- */
const NIGHT_LINES = [
  { n: 'SLOW PULL', a: [[0, 0, 6], [6, 2, 6], [12, 6, 4], [16, 0, 11], [32, 2, 6], [38, 1, 6], [44, -1, 4], [48, 0, 11], [60, -1, 4]], b: [[44, 3, 4], [48, 4, 11], [60, 3, 4]] },
  { n: 'LONG SHADOW', a: [[0, 0, 11], [12, 2, 4], [16, 1, 6], [22, 0, 9], [32, 0, 11], [44, 2, 4], [48, 1, 6], [54, 0, 6]], b: [[44, 3, 4], [48, 4, 10], [60, 2, 4]] },
  { n: 'BACK ROOM', a: [[0, 0, 3], [6, 0, 3], [12, -1, 4], [16, 0, 6], [22, 2, 8], [32, 0, 3], [38, 0, 3], [44, -1, 4], [48, 2, 6], [54, 1, 6]], b: [[44, 2, 4], [48, 4, 6], [54, 3, 6], [60, 2, 4]] },
  { n: 'UNDERTOW', a: [[0, 0, 9], [10, 4, 5], [16, 2, 11], [32, 0, 9], [42, 4, 5], [48, 2, 6], [54, 0, 6]], b: [[42, 2, 5], [48, 4, 6], [54, 6, 8]] },
  { n: 'SLEEPWALK', a: [[0, 2, 6], [6, 0, 9], [16, 2, 6], [22, 1, 4], [28, 0, 4], [32, 2, 6], [38, 0, 9], [48, -1, 6], [54, 0, 8]], b: [[48, 4, 6], [54, 2, 4], [60, 0, 4]] },
  { n: 'NIGHT BUS', a: [[0, 0, 6], [8, 0, 3], [12, 2, 4], [18, 4, 9], [32, 0, 6], [40, 0, 3], [44, 2, 4], [50, 1, 9]], b: [[44, 4, 4], [50, 6, 6], [58, 4, 5]] },
  { n: 'LAST LIGHT', a: [[0, 4, 9], [12, 2, 4], [16, 0, 11], [32, 4, 9], [44, 2, 4], [48, 1, 6], [54, -1, 6]], b: [[44, 6, 4], [48, 4, 11], [60, 2, 4]] },
  /* the second batch (Wim, 2026-12-23: "Add some more cards as well"); always append, saved grooves keep the number */
  { n: 'COAT CHECK', a: [[0, 0, 4], [6, 0, 4], [12, 2, 4], [16, 1, 10], [28, -1, 4], [32, 0, 4], [38, 0, 4], [44, 2, 4], [48, 1, 6], [54, 0, 8]], b: [[44, 4, 4], [48, 3, 6], [54, 2, 8]] },
  { n: 'SMOKE BREAK', a: [[0, 0, 12], [20, 2, 4], [26, 1, 6], [32, 0, 12], [52, -1, 4], [58, 0, 5]], b: [[52, 4, 4], [58, 2, 5]] },
  { n: 'TWO STEPS DOWN', a: [[0, 2, 6], [6, 1, 6], [12, 0, 10], [32, 2, 6], [38, 1, 6], [44, 0, 6], [54, -1, 6]], b: [[44, 1, 4], [48, 2, 6], [54, 4, 8]] },
  { n: 'WET STREETS', a: [[0, 0, 6], [10, 6, 6], [16, 4, 8], [28, 2, 4], [32, 0, 6], [42, 6, 6], [48, 4, 10]], b: [[42, 4, 6], [48, 6, 6], [54, 4, 8]] },
  { n: 'HEARTBEAT', a: [[0, 0, 3], [4, 0, 3], [12, 2, 4], [16, 0, 3], [20, 0, 3], [28, -1, 4], [32, 0, 3], [36, 0, 3], [44, 2, 4], [48, 1, 3], [52, 1, 3], [60, 0, 4]], b: [[44, 3, 4], [48, 4, 3], [52, 4, 3], [60, 2, 4]] },
  { n: 'BACK DOOR', a: [[2, 0, 5], [8, 2, 4], [14, 0, 6], [24, -1, 6], [34, 0, 5], [40, 2, 4], [46, 0, 6], [56, 1, 6]], b: [[46, 4, 6], [56, 3, 6]] },
  { n: 'EMPTY BAR', a: [[0, 0, 6], [6, 2, 4], [12, 4, 12], [32, 0, 6], [38, 2, 4], [44, 3, 12]], b: [[44, 4, 6], [50, 6, 10]] },
  { n: 'LOW CEILING', a: [[0, 0, 8], [8, -1, 4], [12, 0, 8], [22, 1, 8], [32, 0, 8], [40, -1, 4], [44, 0, 8], [54, 2, 8]], b: [[44, 2, 8], [54, 4, 8]] }
];
const nightLine = (i, ans) => {
  const L = NIGHT_LINES[i % NIGHT_LINES.length];
  return ans ? L.a.filter(e => e[0] < L.b[0][0]).concat(L.b) : L.a;
};
/* the soft notes between the line's: [step in the bar, level 1-9, octave up]; x = the extra ones in bars 2 and 4 */
const NIGHT_ROLLS = [
  { n: 'rolling 16ths', g: [[3, 4], [5, 3], [10, 5], [11, 3, 1], [15, 4]], x: [[7, 3], [13, 4]] },
  { n: 'a soft gallop', g: [[3, 4], [7, 4], [11, 4], [15, 4]], x: [[10, 3]] },
  { n: 'offbeat notes', g: [[2, 5], [10, 5], [14, 4]], x: [[7, 3]] },
  { n: 'just the line', g: [], x: [] },
  { n: 'heavy on the and', g: [[2, 5], [6, 4], [10, 5], [14, 4]], x: [[15, 3]] },
  { n: 'octave drops', g: [[3, 4], [7, 4, 1], [10, 4], [15, 4, 1]], x: [[13, 3]] }
];
/* a scale step as the bass's own letter: R, the chord's 3rd, 5th, 7th, the key's 2nd, the 4th; d = an octave down */
const NIGHT_BT = ['0', '2', '3', '4', '5', '6', 'b'];
function nightBassText(l, r, ans) {
  const R = NIGHT_ROLLS[r % NIGHT_ROLLS.length],
    M0 = new Map();
  for (let b = 0; b < 4; b++)
    [...R.g, ...(b % 2 ? R.x : [])].forEach(([s, v, o]) => M0.set(b * 16 + s, `${b * 16 + s} ${o ? 'o' : '0'} 1 ${v}`));
  nightLine(l, ans).forEach(([s, d, len]) => M0.set(s, `${s} ${NIGHT_BT[((d % 7) + 7) % 7]} ${len} 9${d < 0 ? 'd' : ''}`));
  return [...M0.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]).join(',');
}
/* how the hook takes the bass's line */
const NIGHT_HOOKS = [
  { n: 'TOGETHER', d: 'the bass line, two octaves up', f: L => L },
  { n: 'CALL', d: 'plays two bars, leaves two', f: (L, ans) => (ans ? L : L.filter(e => e[0] < 28)) },
  { n: 'HIGH ANSWER', d: 'its second half an octave up', f: L => L.map(([s, d, l]) => [s, s >= 32 ? d + 7 : d, l]) },
  { n: 'FEWER NOTES', d: 'only the longest notes', f: L => [0, 32].flatMap(b => {
    const H = L.filter(e => e[0] >= b && e[0] < b + 32),
      m = H.map(e => e[2]).sort((x, y) => y - x)[1] || 0;
    return H.filter(e => e[2] >= m).slice(0, 3);
  }) },
  { n: 'LATE REPLY', d: 'leaves a bar, then answers', f: L => L.filter(e => e[0] % 32 >= 12) },
  { n: 'UP HIGH', d: 'the bass line, three octaves up', f: L => L.map(([s, d, l]) => [s, d + 7, l]) },
  { n: 'FIRST WORDS', d: 'only the first two notes, again and again', f: L => [0, 32].flatMap(b => L.filter(e => e[0] >= b && e[0] < b + 32).slice(0, 2)) },
  { n: 'CLIPPED', d: 'the same line in short notes', f: L => L.map(([s, d, l]) => [s, d, Math.min(l, 2)]) }
];
const nightHookEv = (l, h, ans) => NIGHT_HOOKS[h % NIGHT_HOOKS.length].f(nightLine(l, ans), ans).map(([s, d, len]) => [s, 0, len, '', d]);

/* ---------- the arps: [step, note]; dotted 8ths unless the shape says otherwise ---------- */
const NIGHT_TONES = ['R', '3', '5', '7', 'R+', '3+'];
const nightGrid = ix => ix.map((i, k) => [(k >= 11 ? 32 : 0) + (k % 11) * 3, i]).filter(e => e[1] >= 0);
const NIGHT_ARPS = [
  { n: 'SLOW CLIMB', d: 'dotted, with rests', ev: nightGrid([0, 1, 2, 3, -1, 2, 4, 3, 0, 2, 3, 0, 1, 2, 3, -1, 4, 5, 3, 2, -1, 3]) },
  { n: 'FALLING', d: 'dotted, comes down', ev: nightGrid([4, 3, 2, 1, -1, 3, 2, 0, -1, 2, 1, 5, 4, 3, 2, -1, 4, 3, 1, -1, 2, 0]) },
  { n: 'CIRCLES', d: 'three notes, turning', ev: nightGrid([0, 2, 3, 0, 2, 3, 0, 2, 4, 2, 3, 0, 2, 3, 0, 2, 3, 0, 2, 5, 4, 3]) },
  { n: 'STREET LAMPS', d: 'few notes, long echoes', ev: [[0, 2], [6, 3], [14, 4], [24, 3], [32, 2], [38, 5], [46, 4], [56, 1]] },
  { n: 'OFFBEATS', d: 'between the kicks', ev: [2, 6, 10, 14, 18, 22, 26, 34, 38, 42, 46, 50, 54].map((s, k) => [s, [0, 2, 3, 2, 1, 3, 4, 0, 2, 3, 5, 4, 3][k]]) },
  { n: 'RAIN', d: 'busier, in bunches', ev: [[0, 0], [2, 2], [3, 3], [6, 4], [11, 3], [14, 2], [19, 3], [22, 4], [27, 2], [32, 1], [34, 2], [35, 3], [38, 5], [43, 4], [46, 3], [51, 2], [54, 3], [59, 1]] },
  { n: 'LONG WAY UP', d: 'dotted, climbs four bars', ev: nightGrid([0, -1, 1, -1, 2, -1, 3, -1, 2, 3, -1, 0, 1, -1, 2, 3, -1, 4, -1, 5, 4, -1]) },
  { n: 'MORSE', d: 'one note, a code', ev: [[0, 2], [3, 2], [6, 2], [12, 2], [16, 3], [19, 3], [28, 2], [32, 2], [35, 2], [38, 2], [44, 2], [48, 4], [54, 3]] },
  { n: 'PENDULUM', d: 'low and high in turn', ev: nightGrid([0, 4, 0, 3, 0, 4, 0, 3, 1, 5, -1, 0, 4, 0, 3, 0, 4, 0, 5, 4, 3, -1]) },
  { n: 'AFTER THE CLAP', d: 'answers beats 2 and 4', ev: [[6, 2], [7, 3], [14, 4], [15, 3], [22, 2], [23, 3], [30, 5], [38, 2], [39, 3], [46, 4], [47, 3], [54, 3], [55, 2], [62, 0]] },
  { n: 'STARS', d: 'very few, very high', ev: [[4, 4], [18, 5], [30, 3], [40, 4], [51, 5], [60, 4]] },
  { n: 'SLOW WHEEL', d: 'quarter notes, round and round', ev: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56].map((s, k) => [s + (k % 2 ? 2 : 0), [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 3, 5, 4, 3, 2][k]]) }
];

/* ---------- the chords: minor home, few moves; a chord a bar, the pad holds as long as the chord stays ---------- */
const NIGHT_PROGS = [
  { n: 'LATE NIGHT', c: [0, 0, 2, 2] },
  { n: 'LONG ROAD', c: [0, 0, 4, 4] },
  { n: 'DEEP WATER', c: [0, 0, 0, 0] },
  { n: 'CITY SLEEPS', c: [0, 0, 4, 5] },
  { n: 'NO MOON', c: [0, 0, 5, 5] },
  { n: 'EMPTY FLOOR', c: [4, 4, 0, 0] },
  { n: 'COLD AIR', c: [0, 0, 3, 3] },
  { n: 'STILL WATER', c: [0, 0, 0, 2] },
  { n: 'LAST TRAIN', c: [0, 0, 0, 5] },
  { n: 'NEON RAIN', c: [0, 0, 1, 5] },
  { n: 'CELLAR STAIRS', c: [2, 2, 0, 0] },
  { n: 'DISTANT CITY', c: [0, 0, 2, 4] },
  { n: 'THE TUNNEL', c: [0, 4, 2, 2] },
  { n: 'GLASS TOWER', c: [0, 0, 1, 1] },
  { n: 'HOME BY DAWN', c: [4, 5, 0, 0] }
];

/* ---------- the deal ---------- */
const nightShuf = L => {
  const a = L.map((v, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const NIGHT_DRUMS = ['JACK', 'JERSEY', 'GARAGE', 'DEEP', 'SHUFFLE HOUSE', 'JACKIN', 'LATE CLAP', 'GARAGE SYNC', 'TRIBAL', 'GHETTO', 'TRIPLET SHUFFLE', 'FILTER HOUSE', 'PARIS 909', 'TWO-STEP'],
  NIGHT_KITS = ['SP12', '909', 'SP12', 'MINIMAL'];
/* the sounds of a deal: four different ones, the first of each list (the approved groove's) always among them */
/* a deal takes cards you did not see in the last hands first (the pools hold 7 to 15) */
const NIGHT_LAST = {};
function nightFresh(p, L) {
  const old = NIGHT_LAST[p] || [],
    a = nightShuf(L),
    got = [...a.filter(i => !old.includes(L[i].n)), ...a.filter(i => old.includes(L[i].n))];
  NIGHT_LAST[p] = [...got.slice(0, 4).map(i => L[i].n), ...old].slice(0, Math.max(0, Math.min(8, L.length - 4)));
  return got;
}
const NIGHT_SNDS = {
  keys: ['nightpad', 'nightchoir', 'nightstr', 'nightglow', 'nightslow', 'nightbreath', 'nighthollow'],
  bass: ['sub', 'nightreese', 'nightround', 'nightknock', 'nightpipe', 'nightrubber', 'juno'],
  lead: ['nightlead', 'nightreed', 'nightvox', 'nightorgan', 'nightglass', 'nightbrass'],
  hstr: ['nightarp', 'nightbell', 'nightwood', 'nightpulse', 'nightdrops', 'nightkeys']
};
/* Wim's blind picks of 2026-12-24, each against the approved sound (docs/listening/today-2026-12-24-v2.141-dark-sounds.txt): none clearly lost, so
   all stay; the ones he liked better come up three times as often as the ones that lost slightly, SAME sits between (2) */
const NIGHT_W = {
  nightvox: 3, nightglass: 3, nightpulse: 3, nighthollow: 3,
  nightbell: 1, nightdrops: 1, nightkeys: 1, nightstr: 1, nightglow: 1, nightslow: 1, nightbrass: 1
};
function nightPool(p) {
  const L = NIGHT_SNDS[p],
    /* a weighted draw without putting back */
    rest = L.slice(1).map(k => [Math.pow(Math.random(), 1 / (NIGHT_W[k] || 2)), k]).sort((a, b) => b[0] - a[0]).map(e => e[1]),
    out = [L[0], ...rest].slice(0, 4);
  return nightShuf(out).map(i => out[i]);
}
function nightDeal(p) {
  const nm = s => (SOUNDS[p].find(x => x[0] === s) || [0, s])[1],
    mk = (title, sub, snd, f) => ({ p, rs: rint(), snd, title, sub, dens: DEFDENS[p], f });
  if (p === 'keys') {
    const PADS = nightPool('keys'),
      OK = NIGHT_PROGS.filter(v => !progDim(v.c));
    return nightFresh('keys', OK)
      .slice(0, 4)
      .map((i, k) => {
        const v = OK[i],
          s = PADS[k];
        return mk(v.n, nm(s), s, { chords: v.c.slice(), rate: 1, col: 'nine', night: { v: 1 } });
      });
  }
  if (p === 'bass') {
    const H = nightSpec('lead'),
      L = nightFresh('bass', NIGHT_LINES),
      T = nightPool('bass');
    if (H && S.walk.cur.lead) L.splice(L.indexOf(H.l), 1), L.unshift(H.l); /* the hook is there already: its own line comes first */
    return L.slice(0, 4).map((l, k) => {
      const r = k === 0 ? 0 : k === 3 ? rnd([2, 3, 4]) : rnd([0, 1, 5]),
        s = T[k],
        n = NIGHT_LINES[l].n;
      return mk(n, nm(s) + ' · ' + NIGHT_ROLLS[r].n, s, { style: 'chic', own: nightBassText(l, r), ownN: n, night: { l, r } });
    });
  }
  if (p === 'lead') {
    const B = nightSpec('bass'),
      with1 = B && !S.players.bass.mute,
      /* TOGETHER is always in the hand, the other ways take turns */
      H = with1 ? [0, ...nightFresh('lead', NIGHT_HOOKS).filter(i => i > 0)] : null,
      L = nightShuf(NIGHT_LINES),
      T = nightPool('lead');
    return [0, 1, 2, 3].map(k => {
      const l = with1 ? B.l : L[k],
        h = with1 ? H[k] : 0;
      return mk(with1 ? NIGHT_HOOKS[h].n : NIGHT_LINES[l].n, 'line · ' + (with1 ? NIGHT_HOOKS[h].d : 'slow and low'), T[k], {
        kind: 'riff',
        hookEv: nightHookEv(l, h),
        night: { l, h }
      });
    });
  }
  if (p === 'hstr') {
    const T = nightPool('hstr');
    return nightFresh('hstr', NIGHT_ARPS)
      .slice(0, 4)
      .map((i, k) => {
        const A = NIGHT_ARPS[i];
        return mk(A.n, 'arp · ' + A.d, T[k], { ownEv: nightArpEv(i), ownV: 2, ownN: A.n, night: { a: i } });
      });
  }
  return null;
}
const nightArpEv = i =>
  NIGHT_ARPS[i % NIGHT_ARPS.length].ev.map(([s, k]) => [s, 0, 2, '', 0, null, 0, NIGHT_TONES[k]]);
/* drums come from the ordinary deal, drawn again until it holds four house beats (no disco or funk beat in here), on the late kits */
function nightDrums(D) {
  const ok = c => !c.mine && NIGHT_DRUMS.some(n => c.title === n + ' BEAT'),
    got = [],
    size = D.length;
  for (let k = 0; k < 10 && got.length < size; k++) {
    (k ? dealPassAll('drums') : D).forEach(c => ok(c) && got.length < size && !got.some(g => g.title === c.title || drumPicKey(previewPat(g)) === drumPicKey(previewPat(c))) && got.push(c));
  }
  /* a hand still short is filled with house beats drawn one by one: another picture first, then any other beat */
  for (let t = 0; t < 400 && got.length < size; t++) {
    const c = card('drums', true);
    if (ok(c) && !got.some(g => g.title === c.title || (t < 300 && drumPicKey(previewPat(g)) === drumPicKey(previewPat(c))))) got.push(c);
  }
  D = got.length ? got : D;
  D.filter(c => !c.mine).forEach((c, k) => {
    const s = NIGHT_KITS[k % 4];
    c.snd = s;
c.sub = String(c.sub || '').replace(/on a [^·]+?(?= ·|$)/, 'on a ' + (SOUNDS.drums.find(x => x[0] === s) || [0, s])[1]);
  });
  return D;
}
/* the second half's version: the same card with the line's answer in it */
function nightSeal(p) {
  const P = S.players[p],
    N = nightSpec(p);
  if (!N || P.kept) return;
  if (p === 'bass' && P.spec.own === nightBassText(N.l, N.r)) P.patB = parseBass(nightBassText(N.l, N.r, true), P.dens);
  if (p === 'lead' && JSON.stringify(P.spec.hookEv) === JSON.stringify(nightHookEv(N.l, N.h))) {
    const keep = P.spec;
    P.spec = { ...keep, hookEv: nightHookEv(N.l, N.h, true) };
    P.patB = GEN.lead(S.seed, P.dens, rng(P.rs));
    P.spec = keep;
  }
}

/* ---------- playing ---------- */
/* how far the filters are open: they rise over twelve bars and sink back over four */
const nightOpen = bar => {
  const b = ((bar % 16) + 16) % 16;
  return b < 12 ? 0.12 + 0.073 * b : 1 - 0.22 * (b - 12);
};
let NIGHT_OP = 0.3;
/* swap the pad's sound while it rings: the ringing one fades, the next beat starts a new one (the listening sheet) */
let NIGHT_REPAD = false;
function nightPadCut() {
  if (!ctx) return;
  const t = ctx.currentTime;
  (M.nightPads || []).forEach(g => {
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0, t, 0.05);
  });
  M.nightPads = [];
  NIGHT_REPAD = true;
}
const nightPadKeep = g => (M.nightPads = [...(M.nightPads || []).slice(-3), g]);
/* the pad's chord: root and octave low, the notes two chords share stay where they are (C4 to C5) */
function nightVoicing(ci) {
  const pcs = CH[ci].t.slice(1).map(t => (S.key + CH[ci].off + t) % 12),
    root = (S.key + CH[ci].off) % 12,
    nine = colourSnap(ci, 14),
    third = pcs[0];
  let r = 36;
  while (r % 12 !== root) r++;
  if (r < 38) r += 12;
  const all = [...pcs, (((S.key + CH[ci].off + nine) % 12) + 12) % 12];
  let up = [];
  for (let m = 60; m <= 72; m++) if (all.includes(m % 12)) up.push(m);
  /* two notes a half step apart: the one that also sounds elsewhere goes, else the third */
  for (let i = 0; i + 1 < up.length; i++)
    if (up[i + 1] - up[i] === 1) {
      const dbl = [up[i], up[i + 1]].find(m => up.some(q => q !== m && q % 12 === m % 12)),
        out = dbl != null ? dbl : up[i] % 12 === third ? up[i] : up[i + 1];
      up = up.filter(m => m !== out);
      i = -1;
    }
  return [r, r + 12, ...up.slice(-4)];
}
/* the root the three lines share, as steps from the key's own note (bass 28-39, hook two octaves up, arp four): so the line keeps its shape
   in every key, and as low as a phone and a club both play it */
const nightTonic = () => 28 + ((((S.key - 28) % 12) + 12) % 12);
function nightRel(ci) {
  let r = ((CH[ci].off % 12) + 12) % 12;
  if (r > 6 && nightTonic() + r - 12 >= 28) r -= 12;
  return r;
}
/* in the song: the hook first, the arp with it from the second half of the block, as in the approved groove */
const nightArpOn = b => !!(b.hook && nightSpec('hstr') && (b.i ?? 0) % 8 >= 4);
/* plays the step of a marked part; true = done, false = the ordinary player takes it */
function nightStep(p, x) {
  const N = nightSpec(p);
  if (!N || togOn(x) || (x.b && x.b._bld)) return false;
  const P = S.players[p],
    ans = x.bar % 16 >= 12 && P.patB && P.patB.length,
    e = p === 'keys' ? null : (ans ? P.patB : P.pat)[x.s % (P.pat.length || 64)],
    t = x.t + 0.004,
    ci = x.ci;
  NIGHT_OP = nightOpen(x.bar);
  if (p === 'keys') {
    /* a new breath where the chord changes, and every two bars while it stays */
    const at = (b, s) => slotAtS(b, s),
      prev = x.bs >= 8 ? at(x.bar, x.bs - 1) : at(x.bar - 1, 15);
    const fresh = NIGHT_REPAD && x.bs % 4 === 0;
    if (!fresh && (x.bs % 8 !== 0 || (x.bs === 8 && prev === ci))) return true;
    if (!fresh && x.bs === 0 && x.bar % 2 && prev === ci && !(x.b && x.b.i === 0)) return true;
    NIGHT_REPAD = false;
    let n = 8 - (x.bs % 8);
    while (n < 32 - ((x.bar % 2) * 16 + x.bs) && at(x.bar + ((x.bs + n) >> 4), (x.bs + n) % 16) === ci) n += 8;
    const V = nightVoicing(ci).map(m => m + voiceOct('keys'));
    keysVoice(t, V, n * x.d, { ci, vel: 0.07 * kn('keys', 'vel', 1) });
    return true;
  }
  if (!e) return true;
  if (p === 'bass') {
    const R = bassRoot(ci),
      deg = e.tone === 'o' ? 7 : e.anch || e.auto || e.ap != null ? -1 : NIGHT_BT.indexOf(e.tone) /* the key's own steps, as the hook reads them */,
      m0 = (deg >= 0 ? scStep(R, deg) - (e.dn ? 12 : 0) : bassPitchAt(e, x.bs, ci, ci, null, null)) - R + nightTonic() + nightRel(ci),
      m = m0 + (m0 < 28 ? 12 : 0) + voiceOct('bass') + ((x.b && x.b.bassOct) || 0),
      soft = (e.v ?? 1) < 0.7;
    bassVoice(t, m, Math.min(e.len * (soft ? 0.62 : 0.8), e.len * 0.94) * x.d * kn('bass', 'len', 1), { v: e.v, len: Math.min(e.len, 4) });
    if (!soft) BASS_NOW = { m, abs: S.abs, len: e.len || 1 };
    return true;
  }
  if (p === 'lead') {
    /* the root next to the key's own, as the bass has it, so the two stay the same line */
    const home = nightTonic() + 24,
      up = nightRel(ci),
      raw = e.c != null ? hookCPitch(e, ci) - chordTone(ci, 0, 50) : null,
      m1 = raw != null ? home + up + raw : hookPitchRaw(e, ci, x.s),
      m = m1 + (m1 < 52 ? 12 : 0) /* where the bass turns up at its floor, the hook goes along */ + voiceOct('lead') + (x.b && x.b.hookOct ? 12 : 0);
    leadNote(t, m, e.len * x.d * 0.94 * kn('lead', 'len', 1), 0, { kind: hookTone(), hpass: 1, nodbl: 1, riff: 1, vel: e.v ?? 0.9 });
    return true;
  }
  if (e.t !== 'line' || !e.bt) return false;
  const r = nightTonic() + 48 + nightRel(ci),
    m = r + hookBtPitch(e.bt, ci, 76) - hookBtPitch('R', ci, 76) - (r > 82 ? 12 : 0) + voiceOct('hstr');
  hsVoice(t, m, 2 * x.d, 0, 1, false);
  return true;
}

/* ---------- the four sounds, on the page (their entries are in 44f-entries.js) ---------- */
/* DARK LEAD: two saws and a triangle an octave down, two filters in a row, the first one rings a little. No drive */
function nightLeadVoice(t, m, len, g0) {
  const op = 0.55 + 0.52 * NIGHT_OP,
    top = 2100 * op,
    low = 620 * op + 180,
    lp = BQ('lowpass', 340, 5.9),
    l2 = BQ('lowpass', 560, -2),
    g = G(0);
  lp.frequency.setValueAtTime(340, t);
  lp.frequency.exponentialRampToValueAtTime(top, t + 0.07);
  lp.frequency.setTargetAtTime(low, t + 0.09, 0.24);
  l2.frequency.setValueAtTime(560, t);
  l2.frequency.exponentialRampToValueAtTime(top * 1.7, t + 0.08);
  l2.frequency.setTargetAtTime(low * 1.9, t + 0.1, 0.26);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(g0, t + 0.014);
  g.gain.setTargetAtTime(g0 * 0.72, t + 0.05, 0.25);
  g.gain.setTargetAtTime(0, t + Math.max(0.06, len), 0.07);
  lp.connect(l2).connect(g).connect(M.lead);
  [['sawtooth', -9, 1, 0], ['sawtooth', 9, 1, 0], ['triangle', 0, 0.8, -12]].forEach(([w, c, q, oc]) => {
    const o = osc(w, mtof(m + oc), t),
      a = G(q);
    o.detune.value = c;
    o.connect(a).connect(lp);
    o.start(t);
    o.stop(t + len + 0.6);
  });
}
/* the arp's echo: four repeats a dotted 8th apart, left and right in turn; one set for the whole part */
function nightEcho(t) {
  let E = M.nightE;
  if (!E) {
    E = M.nightE = { in: G(1), d: [] };
    [[0.46, -0.75], [0.3, 0.75], [0.2, -0.6], [0.12, 0.6]].forEach(([g0, x], k) => {
      const dl = ctx.createDelay(4),
        lp = BQ('lowpass', 2300 - k * 300, 0.5),
        p = ctx.createStereoPanner();
      p.pan.value = x;
      dl.delayTime.value = (45 / S.bpm) * (k + 1);
      E.in.connect(dl).connect(lp).connect(G(g0)).connect(p).connect(M.hstr);
      E.d.push(dl);
    });
    E.bpm = S.bpm;
  }
  if (E.bpm !== S.bpm) {
    E.d.forEach((dl, k) => dl.delayTime.setTargetAtTime((45 / S.bpm) * (k + 1), t, 0.02));
    E.bpm = S.bpm;
  }
  return E.in;
}
/* DARK ARP: a pluck that is all filter: it opens and is shut again in 85 ms */
function nightArpVoice(t, m, g0) {
  const out = G(1),
    n = Math.round((t * S.bpm) / 45),
    top = 2145 * Math.pow(2, NIGHT_OP * 1.7) * (n % 5 === 0 ? 1.2 : 0.92),
    lp = BQ('lowpass', top, 5.9),
    l2 = BQ('lowpass', 4800, 0.5),
    g = G(0);
  out.connect(M.hstr);
  out.connect(nightEcho(t));
  lp.frequency.setValueAtTime(top, t);
  lp.frequency.exponentialRampToValueAtTime(700, t + 0.085);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(g0 * (n % 5 === 0 ? 1.2 : 0.92), t + 0.002);
  g.gain.setTargetAtTime(0, t + 0.012, 0.05);
  lp.connect(l2).connect(g).connect(out);
  [['sawtooth', -8, 1, 0], ['sawtooth', 8, 1, 0], ['square', 0, 0.5, -12]].forEach(([w, c, q, oc]) => {
    const o = osc(w, mtof(m + oc), t),
      a = G(q);
    o.detune.value = c;
    if (!oc && n % 4 === 3) {
      o.frequency.setValueAtTime(mtof(m - 2), t);
      o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.05);
    }
    o.connect(a).connect(lp);
    o.start(t);
    o.stop(t + 0.36);
  });
}
/* DARK PAD: four slow saws a note, wide, under two gentle filters that open to the middle of the chord; choir = a layer of voices on top */
function nightPadVoice(t, notes, len, vel, choir) {
  if (PLAN_ONLY()) return;
  const op = NIGHT_OP * 0.78,
    dest = M._dest || M.keys,
    T = Math.max(0.4, len),
    att = Math.min(0.9, T * 0.4),
    lv = 0.05 * (0.6 + 0.4 * op) * ((vel || 0.07) / 0.07) * Math.sqrt(6 / Math.max(3, notes.length)),
    o = G(0),
    hp = BQ('highpass', 130, 0.6),
    dp = BQ('peaking', 330, 0.9),
    lp = BQ('lowpass', 500, 1.2),
    l2 = BQ('lowpass', 900, -2),
    f0 = 420 * Math.pow(2, op * 2.1),
    end = t + T + 1.3;
  dp.gain.value = -4;
  o.gain.setValueAtTime(0.0001, t);
  o.gain.linearRampToValueAtTime(lv, t + att);
  o.gain.setValueAtTime(lv, t + Math.max(att, T - 0.35));
  o.gain.linearRampToValueAtTime(0, t + T + 1.1);
  o.connect(hp).connect(dp).connect(dest);
  nightPadKeep(o);
  [[lp, 1], [l2, 1.7]].forEach(([f, k]) => {
    f.frequency.setValueAtTime(f0 * k, t);
    f.frequency.linearRampToValueAtTime(f0 * k * 1.75, t + T * 0.55);
    f.frequency.linearRampToValueAtTime(f0 * k * 1.15, t + T + 1);
  });
  const dr = osc('sine', 0.13, t),
    dg = G(38);
  dr.connect(dg).connect(lp.frequency);
  dr.start(t);
  dr.stop(end);
  /* the whole pad opens with the groove: muffled at first, wide by the end */
  const l3 = BQ('lowpass', 480 * Math.pow(2, 4.2 * op), -2);
  lp.connect(l2).connect(l3).connect(o);
  const eco = typeof ecoFx === 'function' && ecoFx();
  notes.forEach((m, i) =>
    (eco ? [-9, 9] : [-11, -4, 5, 12]).forEach((c, j) => {
      const x = osc('sawtooth', mtof(m), t),
        p = ctx.createStereoPanner(),
        a = G((i === 0 ? 0.5 : 0.32) * (eco ? 1.4 : 1));
      p.pan.value = Math.max(-1, Math.min(1, (j % 2 ? 1 : -1) * (0.25 + 0.12 * i)));
      x.detune.setValueAtTime(c, t);
      x.detune.linearRampToValueAtTime(c * (i % 2 ? 0.4 : 1.5), t + T);
      x.connect(a).connect(p).connect(lp);
      x.start(t);
      x.stop(end);
    })
  );
  if (!choir) return;
  /* the voices: saws through three vowel bands that move from ooh to aah as the groove opens */
  const mid = G(0.75 + 0.35 * op),
    bd = BQ('lowpass', 300, 0.6);
  [[330, 600, 2, 1, 1], [760, 1040, 2.6, 0.5, 0.6], [2300, 2400, 2.5, 0.06, 0.1]].forEach(([a, b, q, ga, gb]) => {
    const f = a + (b - a) * op,
      bp = BQ('bandpass', f, q);
    bp.frequency.setValueAtTime(f, t);
    bp.frequency.linearRampToValueAtTime(f * 1.12, t + T);
    mid.connect(bp).connect(G(ga + (gb - ga) * op)).connect(l3);
  });
  mid.connect(bd).connect(G(0.5)).connect(l3);
  notes.slice(1).forEach((m, i) =>
    (eco ? [1] : [-9, 1, 10]).forEach((c, j) => {
      const x = osc('sawtooth', mtof(m), t),
        v = osc('sine', 4.3 + 0.37 * j + 0.21 * i, t),
        vg = G(7),
        p = ctx.createStereoPanner();
      p.pan.value = [-0.6, 0.05, 0.6][j];
      x.detune.value = c;
      v.connect(vg).connect(x.detune);
      x.connect(G(0.42)).connect(p).connect(mid);
      x.start(t);
      v.start(t);
      x.stop(end);
      v.stop(end);
    })
  );
}

/* ---------- the mix: clean channels, the bass past its shaper, the pump of the approved groove ---------- */
const NIGHT_MIX = { pump: 0.62, swing: 0.56, grit: 0, pgrit: { lead: 0, hstr: 0, bass: 0, keys: 0, drums: 0.2 }, lpf: { bass: 700 } };
/* a channel with its dirt at zero in a dark groove has no shaper at all (setDrive, 40-audio.js) */
const nightClean = p => nightOn() && gritOf(p) < 0.005;
function nightBus() {
  if (!M.bassSh || !M.bassShC) return;
  const c = nightClean('bass');
  M.bassSh.curve = c ? null : M.bassShC;
  M.bassIn.gain.value = c ? 1.08 : 0.8;
}
/* a loaded or undone groove can change character while the audio runs */
function nightSync() {
  if (!ctx || !M.bassSh) return;
  /* what the shapers were last set for: a groove loaded over another dark one must land too (2026-12-24: the tape stayed dirty) */
  const sig = JSON.stringify([nightOn(), S.grit, S.pgrit]);
  if (M.nightIs === sig || (M.nightIs == null && !nightOn())) return;
  M.nightIs = sig;
  setGrit();
  PL.forEach(p => setDrive(p));
  nightBus();
}
function nightMix(on) {
  S.dark = !!on;
  if (on) {
    S.pump = NIGHT_MIX.pump;
    S.swing = NIGHT_MIX.swing;
    S.pumpSet = S.swingSet = true;
    S.grit = NIGHT_MIX.grit;
    S.pgrit = { ...(S.pgrit || {}), ...NIGHT_MIX.pgrit };
    S.lpf = { ...(S.lpf || {}), ...NIGHT_MIX.lpf };
  } else {
    S.pumpSet = S.swingSet = false;
    S.grit = 0.3; /* the app's own (10-state.js) */
    Object.keys(NIGHT_MIX.pgrit).forEach(p => S.pgrit && delete S.pgrit[p]);
    if (S.lpf) delete S.lpf.bass;
  }
  if (typeof M !== 'undefined') M.nightIs = ''; /* the next groove that lands sets the shapers again, also when it is as dark as the last */
  if (ctx) {
    setGrit();
    PL.forEach(p => {
      setDrive(p);
      setLPF(p);
    });
  }
}
/* no guitar in HOUSE unless you pick one (Wim, 2026-12-23); since 2026-12-24 (Wim: "Ok") the bright HOUSE brings one now and then by
   itself: 1 in 4, the palm-muted sound behind a low-pass, tucked under the chords. DARK HOUSE never */
let HOUSE_GTR = 0.25;
const HOUSE_GTR_LP = 1800;
function nightGuitar(w) {
  if (S.lpf && S.lpf.chank === HOUSE_GTR_LP) delete S.lpf.chank;
  if (S.walk.cur.chank) return;
  const some = w === 'french' && !S.dark && Math.random() < HOUSE_GTR;
  S.players.chank.mute = w === 'french' && !some;
  if (some) {
    S.gtrSnd = 'muted';
    S.lpf = { ...(S.lpf || {}), chank: HOUSE_GTR_LP };
  }
  if (ctx) setLPF('chank');
}
/* HOUSE on the STYLE step: which of the two; the other one is in the bubble */
const nightBtn = c => [
  nightOn() ? 'BRIGHTER' : 'DARKER',
  () => {
    styleSnap(true);
    pickStyleGo(c, !nightOn());
  }
];
