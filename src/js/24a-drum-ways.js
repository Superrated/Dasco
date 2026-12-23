/* ---------- v2.111 DRUM WAYS: the same beat, played the ways the records play it ----------
   Counted 2026-12-23 on 223 disco records (Dascopriv, channel 10; a pattern counts for a record when at least 15 % of its bars play it):
   hats   closed on the 8ths 78 records, all 16ths 29, the beats 26, 8ths without the last 17, two and two (XX..) 13, gallop (X.XX) 10, offbeats 7;
          open on the last offbeat 54, on every offbeat 48, on the and of 2 and 4 five.
   kick   four on the floor 104 records, one and three 48; the pickups before a bar line mostly on step 15 (X.X.), then a push into 3 or 1.
   backbeat 2 and 4 in 177; a clap layer in 79, a clap on 4 only in 13, a soft snare on the last 16th in 8.
   The app dealt 75 % of its bars with one closed hat pattern and 80-90 % with the open hat of those five records: a rule from v1.1 overwrote what each
   beat had written. A dealt card now carries spec.vary: its own number (rs) picks the hats, the pickups and the clap layer, weighted per world, so
   ANOTHER plays the same beat another way.
   HOME HATS (Wim, blind, 2026-12-23, three tests of three in LIVE and HOUSE: docs/listening/chat-2026-12-23-drums.txt): the hats the app always had, 8ths with
   the open hat on the and of 2 and 4 and a rim on step 11, are what three cards in four play (HAT_HOME); the ways of the records are the fourth. Grooves saved before it, and beats you wrote, are untouched. DRUMWAYS_OFF = the old way. */
let DRUMWAYS_OFF = false;
/* closed, open */
const HAT_WAYS = {
  own: null,
  e8l: ['7.5.7.5.7.5.7...', '..............8.'],
  e8: ['7.5.7.5.7.5.7.5.', ''],
  off: ['7...7...7...7...', '..8...8...8...8.'],
  s16: ['7354735473547354', ''],
  s16l: ['73547354735473..', '..............8.'],
  s16o: ['73.473.473.473.4', '..8...8...8...8.'],
  gal: ['7.547.547.547.54', ''],
  two: ['75..75..75..75..', ''],
  up: ['..7...7...7...7.', '']
};
const HAT_HOME = 0.75;
const HAT_W = {
  live: { own: 3, e8l: 3, e8: 1.5, off: 3, s16: 1, s16l: 1, s16o: 0.7, gal: 0.7, two: 1, up: 0.5 },
  boogie: { own: 3, e8l: 3, e8: 2, off: 2.5, s16: 1.2, s16l: 0.8, s16o: 0.5, gal: 0.8, two: 1, up: 0.4 },
  italo: { own: 3, e8l: 1.2, e8: 1.2, off: 4, s16: 0.7, s16l: 0.4, s16o: 1, gal: 0.7, two: 1.6, up: 0.4 },
  cosmic: { own: 3, e8l: 1, e8: 2.2, off: 2, s16: 0.5, s16l: 0.3, s16o: 0.3, gal: 1.8, two: 0.4, up: 0.6 },
  french: { own: 2.5, e8l: 0.6, e8: 1.6, off: 2, s16: 2, s16l: 0.8, s16o: 1.6, gal: 1, two: 0.3, up: 0.6 },
  ny: { own: 2, e8l: 0.6, e8: 0.5, off: 5.5, s16: 0.4, s16l: 0.3, s16o: 2.4, gal: 0.3, two: 0.2, up: 0.4 }
};
/* what bars 2 and 4 do when bar 1 is the plain kick: [bar 2, bar 4, weight] */
const KICK_FF = '9...9...9...9...',
  KICK_13 = '9.......9.......',
  KICK_ENDS = {
    [KICK_FF]: [
      [KICK_FF, '9...9...9...9.7.', 3],
      ['9...9...9...9.7.', '9...9...9...9.7.', 2],
      [KICK_FF, '9...9...9.7.9...', 1.5],
      [KICK_FF, '9..79...9...9...', 1],
      ['9...9...9...9..6', '9...9...9...9.7.', 0.8],
      [KICK_FF, KICK_FF, 1.5]
    ],
    [KICK_13]: [
      ['9.......9.....7.', '9.......9.....7.', 2],
      [KICK_13, '9.....7.9.......', 1.5],
      ['9......79.......', '9......79.......', 1.5],
      [KICK_13, '9.......9.7.....', 1.2],
      ['9.....7.9.....7.', '9.....7.9.7.....', 1]
    ]
  };
function wayPick(r, L, w) {
  let t = r() * L.reduce((a, x) => a + w(x), 0);
  for (const x of L) if ((t -= w(x)) < 0) return x;
  return L[L.length - 1];
}
function drumWays(T, r) {
  const wid = typeof worldId === 'function' ? worldId() : null,
    W = HAT_W[wid] || HAT_W.live,
    out = { ...T },
    x16 = (s, n) => (s || '................').repeat(4).slice(0, n || 64),
    home = r() < HAT_HOME,
    way = wayPick(r, Object.keys(W), k => W[k]),
    hat = home ? null : HAT_WAYS[way],
    ends = KICK_ENDS[T.k.slice(0, 16)],
    kick = ends && r() < 0.6 ? wayPick(r, ends, e => e[2]) : (r(), null),
    clap = r(),
    last = r();
  if (home) out.home = 1;
  if (hat) {
    out.ch = hat[0];
    out.oh = hat[1];
    delete out.ph;
    delete out.ho;
  }
  if (kick) out.k = T.k.slice(0, 16) + kick[0] + T.k.slice(0, 16) + kick[1];
  if (T.sn && !T.cp) {
    if (clap < 0.18) out.cp = '....6.......6...';
    else if (clap < 0.3) out.cp = '............7...';
  } /* the snare always stays (Wim, blind, 2026-12-23: a card that dropped it for a soft clap lost; 177 of the 223 records keep it on 2 and 4) */
  if (out.sn && last < 0.14) {
    const s = x16(out.sn, 64).split('');
    if (s[31] === '.') s[31] = '4';
    if (s[63] === '.') s[63] = '4';
    out.sn = s.join('');
  }
  return out;
}
/* one step of a beat played as written, with BUSY (the card sits at 0.6; pattern B plays 0.08 busier) */
/* the home hats on one step: the beat's own loudness where it wrote one */
function homeHats(T, s, e, seed) {
  const b = s % 16,
    L = T.oh ? T.oh.length : 16,
    on = m => [...Array(L).keys()].some(i => i % 8 === m && vel(T.oh, i)),
    late = T.oh && on(2) && !on(6),
    oh = !T.oh ? (b % 8 === 6 ? 0.65 : 0) : late ? (b % 8 === 6 ? vel(T.oh, s - 4) : 0) : b % 8 === 2 ? 0 : vel(T.oh, s),
    c = vel(T.ch, s);
  e.oh = oh;
  e.ch = b % 2 ? 0 : c ? Math.min(1, Math.max(0.5, c * 1.2)) : oh ? 0 : b % 4 ? 0.5 : 0.6;
  if (b % 8 === 2 && !late && vel(T.oh, s)) e.ch = Math.max(e.ch, 0.62);
  if (!e.rim && b === 10 && seed && seed[s % 32] && !e.k && !e.sn && !e.cp) e.rim = 0.6;
}
function drumWayStep(T, s, d, seed) {
  const b = s % 16,
    e = { k: vel(T.k, s), sn: vel(T.sn, s), cp: vel(T.cp, s), oh: vel(T.oh, s), ph: vel(T.ph, s), ho: vel(T.ho, s), rd: vel(T.rd, s), rs: vel(T.rs, s), lz: vel(T.lz, s), rim: vel(T.rim, s) },
    c = vel(T.ch, s);
  if (c) e.ch = Math.min(1, Math.max(b % 2 ? 0.34 : 0.5, c * 1.2));
  if (T.home) homeHats(T, s, e, seed);
  if (d > 0.6) e.gh = vel(T.gh, s);
  if (d < 0.5) {
    /* calm: no 16ths, no pushes, no extras; under 0.38 the hats keep the beats and the open hat the last offbeat */
    if (b % 2) e.ch = e.ph = e.oh = 0;
    if (b % 4 && e.k < 0.95) e.k = 0;
    e.rim = e.rs = e.lz = e.gh = 0;
    if (d < 0.38) {
      if (b % 4) e.ch = 0;
      if (b !== 14) e.oh = 0;
      if (!(b % 8) || b % 4) e.sn = e.cp = 0;
    }
  } else if (d > 0.69) {
    /* busy: the 16ths between the hats, then a kick into every second bar and open offbeats */
    if (b % 2 && !e.ch && !e.oh && (b % 4 === 3 || d > 0.75)) e.ch = b % 4 === 3 ? 0.42 : 0.34;
    if (d > 0.75) {
      if (s % 32 === 30 && !e.k) e.k = 0.78;
      if (b % 4 === 2 && !e.oh) {
        e.oh = 0.7;
        e.ch = 0;
      }
      if ((b === 7 || b === 9) && !e.sn && !e.cp) e.gh = e.gh || 0.3;
    }
  }
  return e;
}
