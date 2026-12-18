/* ---------- THE PART SPREAD (align-to-corpus stage D, 2026-12-18) ----------
   Measured on 200 dealt grooves against 217 record sections: the keys covered 10 semitones (records 18) around D4, the
   guitar's own centre, and their top note moved 1.1 semitones at a chord change (3.4); the strings sat at F5 (records
   B flat 4); 5% of all starts were below C2 (9%). Wider and separate homes, as on the records:
   - KEYS: the top note of the chords walks a small line over the four bars (the TOP LINE mechanism every chord card
     can already carry), the voicing opens (the second note from the top an octave down), the floor and the ceiling
     make room for it. The guitar stays where it is: the keys move up and out of its octave.
   - STRINGS: a card whose middle note in this groove is at or above the world's gate plays an octave
     lower, and the two lifts that pushed the section up again (out of the guitar's lane, out of the hook's lane) rest.
   - BASS: the key note sits between F1 and E2 (it was G1 to F sharp 2), so two more keys use the low octave.
   EVERYTHING IS IN THIS TABLE. To adjust: change a number. To switch one part off: on: false. To revert the lot:
   SPREAD_OLD = true (TODAY items spread-*; reset by tnResetAB). HOUSE (french) is not steered (plan, decision 4):
   add 'french' to worlds to try it there. */
let SPREAD_OLD = false;
/* STRINGS LOWER (Wim, 2026-12-18, after the STRING SOUND sheet: "lower register needed", and "I would suggest to lower the
   string register"): the strings spread is back ON with the guards stage D lacked (CELLO ANSWER went two octaves down and
   was "just noise"): one octave down at most, all lifts counted (voiceOct), and only when the card's lowest note stays at
   or above SPREAD.hstr.floor. STRLOW_OFF = the strings where they were (v1.929-v1.940); reset by tnResetAB. Decided 2026-12-18 (Wim: "I know it will be good"):
   on, without rating the three items. */
let STRLOW_OFF = false;
let SPREAD_ONLY = null; /* TODAY: 'keys' | 'hstr' | 'bass' = only that part is spread (the items judge one part at a time) */
const SPREAD = {
  worlds: ['live', 'boogie', 'italo', 'cosmic', 'ny'] /* Sound Worlds (S.world); 'french' = HOUSE is left out */,
  keys: {
    on: true,
    line: [69, 72, 76, 72] /* the top note's target per bar (arch); every other groove plays it upside down */,
    open: true /* the second note from the top goes down an octave */,
    floor: 52 /* nothing of the chord under E3 (and always above the bass) */,
    over: 7 /* the chords' top may sit this far above the hook's middle note (it was 0: always under it) ... */,
    minTop: 72 /* ... and may always reach C5, however low the hook plays */,
    cap: 79 /* with the guitar playing the chords stayed at or under C5 (72) */
  },
  hstr: {
    floor: 60 /* STRINGS LOWER: a card only goes down when its lowest note stays at C4 or above */,
    on: true /* Wim's ear, 2026-12-18: CELLO ANSWER two octaves down was "just noise", the held note slightly better high: the strings stay
      where they were. true = the lowering below (if tried again: one octave at most, see docs/todo/strings-layer-todo.md) */,
    gate: { live: 79, boogie: 82, italo: 78, all: 79 } /* a card whose middle note in this groove is here or higher plays an octave down:
      the section then sits in the octave under the gate (records: LIVE 71, BOOGIE 74, ITALO 70) */,
    lanes: true /* STRINGS LOWER: the lifts out of the guitar's and the hook's lane stay (stage D turned them off, and with the
      octave down that made two octaves: CELLO ANSWER, groove #5). false = no lift */,
    width: 0 /* STRINGS LOWER: the voicing stays as it was (0.34 opened it and put notes under C4); 0.34 = stage D's open chords */,
    home: {} /* a card's home by name, only read when the roll cannot be measured (then CARD ROOM's table, then homeDefault) */,
    homeDefault: 79
  },
  bass: { on: true, low: 29 /* the lowest key note (F1); 31 = as before */ }
};
/* the part's settings, or null when the spread does not apply (old flag, part off, a world that is not steered) */
function spreadCfg(p) {
  if (SPREAD_OLD || (SPREAD_ONLY && SPREAD_ONLY !== p)) return null;
  const c = SPREAD[p];
  if (!c || !c.on || (p === 'hstr' && STRLOW_OFF)) return null;
  const w = spreadWorld();
  return !w || SPREAD.worlds.includes(w) ? c : null;
}
/* the Sound World the groove was made in: S.world only. (worldId() answers with the PACK's own world tag, which is not
   what the records are grouped by, and falls back to the drum kit, which changes while a groove is being loaded: a
   part that bakes pitches at that moment, like a hook made from the bassline, would bake the wrong octave.) No Sound
   World (an old groove, a fresh app) = steered. */
const spreadWorld = () => (typeof WORLDS !== 'undefined' && WORLDS[S.world] ? S.world : null);
/* KEYS: the top line for this bar. A chord card's own TOP LINE wins; without one the spread gives every groove the
   arch (or its mirror, by the groove's key and first chord, so it does not change while a groove plays). The line
   comes down as far as it must to stay under the hook's middle note, where the chords are folded anyway. */
function spreadTopLine() {
  const c = spreadCfg('keys');
  if (!c || !c.line) return null;
  let L = c.line;
  if ((S.key + (S.slots[0] || 0)) % 2) {
    const a = Math.min(...L),
      b = Math.max(...L);
    L = L.map(m => a + b - m);
  }
  const cap = spreadHookCap(typeof hookMid === 'function' ? hookMid() : null),
    over = cap == null ? 0 : Math.max(0, Math.min(7, Math.max(...L) - cap));
  return over ? L.map(m => m - over) : L;
}
/* KEYS: how high the chords may go over a playing hook (underHook folds what is above it) */
function spreadHookCap(cap) {
  const c = spreadCfg('keys');
  return c && cap != null ? Math.max(cap + c.over, c.minTop) : cap;
}
/* KEYS: open the voicing (drop 2), unless that would put a note under the floor */
function spreadOpen(v) {
  const c = spreadCfg('keys');
  if (!c || !c.open || !v || v.length < 3) return v;
  const n = v.slice().sort((a, b) => a - b),
    i = n.length - 2;
  if (n[i] - 12 < spreadKeysFloor(c)) return v;
  n[i] -= 12;
  return n.sort((a, b) => a - b);
}
const spreadKeysFloor = c => Math.max(c.floor, Math.min(57, (S.bassHi || 45) + 3));
/* ---------- KEYS UP (RECORD FIT stage 2, 2026-12-18; lane docs/handoffs/record-fit.md) ----------
   RECORD FIT on 100 dealt grooves (beta v1.949): the keys sat at D4 (median), the guitar's own middle, played 16th stabs
   (median length one step) and were the weakest layer of a groove a third of the time. Records put the keys above the
   guitar. One move, read per note (the TODAY item switches live):
   - floor: no chord note under this; a lower one goes up an octave (the voicing closes up, the top stays under the hook:
     underHook and the guitar cap in keysNote still fold what is above them).
   Tried and dropped: a one-step stab ringing an 8th (RECORD FIT keys 0.36 -> 0.34: the longer stabs rang over the chord
   changes). Only where THE PART SPREAD steers the keys (HOUSE is not steered). KEYSUP_OFF = the keys as before (reset
   by tnResetAB). */
let KEYSUP_OFF = false;
const KEYSUP = {
  floor: 60 /* C4: the keys' middle note D4 -> F#4. 62 (-> G4) scored the same on RECORD FIT but rubbed the hook more
    (scorecard hook clash +0.8 against +0.2 here) */
};
const keysUpOn = () => !KEYSUP_OFF && !!spreadCfg('keys');
function keysUpVoice(o) {
  if (!keysUpOn() || !o.length) return o;
  const fl = KEYSUP.floor;
  const n = o.map(m => (m < fl ? m + 12 : m)).sort((a, b) => a - b);
  return n.filter((m, i) => n.indexOf(m) === i);
}
/* STRINGS: where this card sits in THIS groove (its key, its chords): the middle note of the card as the piano roll
   draws it, measured without the spread. A card's register moves with the key by half an octave either way, so the
   measured table of card homes (CARD ROOM) is too coarse to decide an octave on; it is the fallback only. */
const _spreadHome = { k: null, v: null, busy: false };
function spreadStrHome(c) {
  const P = S.players && S.players.hstr;
  if (!P || !P.pat) return null;
  const k = [S.key, S.scale, (S.slots || []).join('.'), S.chordRate || 1, kn('hstr', 'width', 0.3)].join('|');
  if (_spreadHome.pat === P.pat && _spreadHome.k === k) return _spreadHome.v;
  let v = null;
  _spreadHome.busy = true;
  try {
    const ms = rollNotes('hstr')
      .map(n => n.m)
      .filter(isFinite)
      .sort((a, b) => a - b);
    if (ms.length) {
      v = ms[ms.length >> 1] - 12 * kn('hstr', 'oct', 0);
      _spreadHome.lo = ms[0] - 12 * kn('hstr', 'oct', 0);
    } else _spreadHome.lo = null;
  } catch (e) {
    v = null;
  }
  _spreadHome.busy = false;
  if (v == null) {
    const t = typeof roomTitle === 'function' ? roomTitle('hstr') : null;
    v = (t && (c.home[t] ?? (ROOM_HOME.hstr || {})[t])) ?? c.homeDefault;
  }
  _spreadHome.pat = P.pat;
  _spreadHome.k = k;
  _spreadHome.v = v;
  return v;
}
/* STRINGS: octaves the card moves to its home on the records: -1 or 0 */
function spreadStrOct() {
  if (_spreadHome.busy) return 0;
  const c = spreadCfg('hstr');
  if (!c) return 0;
  const home = spreadStrHome(c),
    w = spreadWorld(),
    gate = (w && c.gate[w]) ?? c.gate.all;
  if (home == null || home < gate) return 0;
  /* STRINGS LOWER: never under the floor (the lowest note measured in this groove, or the home a fifth under it) */
  const lo = _spreadHome.lo != null ? _spreadHome.lo : home - 7;
  return c.floor != null && lo - 12 < c.floor ? 0 : -1;
}
const spreadStrLanes = () => {
  const c = spreadCfg('hstr');
  return !c || c.lanes;
};
