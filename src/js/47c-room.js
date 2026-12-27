/* ---------- CARD ROOM (card upgrade, stage 1; Wim 2026-12-17: "the card should be compatible") ----------
   Measured on 1,000 dealt grooves (docs/archive/reports/card-upgrade-stage1.md): hook and strings collide as often as two parts
   dealt blind to each other would (a strings note repeating a hook note in the same octave 1-6 sixteenths apart:
   6.4% dealt, 6.5% with the strings of another groove). The cause is register: nearly every strings card lives
   at a median of 75-83 and so do the melodic hooks; where the two medians are within half an octave the fault is
   ~10% of strings notes, an octave apart ~3%. So every card carries its HOME register (ROOM_HOME, measured,
   tools/lab/room_table.py), and a strings card whose home is less than 7 semitones under or 9 above the playing hook's home plays
   an octave away: under a high hook (home >= 74), above a low one when that stays <= 90, else under.
   NOT "strings always under the hook" (Wim rejected it, and the lab agrees: 36% of grooves flagged vs 30% as dealt).
   The move rides voiceOct('hstr'), on top of the OCTAVE knob. STRROOM_OLD = strings where they were. */
let STRROOM_OLD = true; /* default OFF until Wim has judged it: in the lab it helps hook x strings a little and costs a little against keys and guitar */
const ROOM_HOME = {
  "lead": {
    "BASS GLOW": 66,
    "BROKEN ARP": 70,
    "CALL & LICK": 76,
    "CALL LICK SPARSE": 74,
    "CHICAGO STRAIGHT": 74,
    "DOWN ARP": 69,
    "EASY DOES IT": 68,
    "FIRST BREATH": 79,
    "FRENCH STAIRS": 76,
    "FUNKY MELODY": 76,
    "GAP CHOP": 68,
    "GAP RIFF": 72,
    "GOSPEL FILL": 71,
    "GOSPEL ROLLS": 63,
    "GROWN": 77,
    "HALF LIGHT": 75,
    "HIGH WHISTLE": 87,
    "HORN LINE": 78,
    "HOUSE PIANO": 74,
    "HOUSE PIANO STABS": 64,
    "ITALO TRIPLETS": 64,
    "LATE CHOP": 68,
    "LATE STAB": 74,
    "LONG NOTE": 72,
    "MOTIF FOUR": 66,
    "MOVE STAB WARM": 73,
    "OCTAVE POP": 77,
    "OCTAVE PULSE": 71,
    "OCTAVE SHADOW": 78,
    "OFFBEAT SHOTS": 53,
    "ONE LOOK": 76,
    "ONE NOTE": 69,
    "ONE NOTE STAB": 66,
    "OPEN WINDOW": 76,
    "PING PONG": 69,
    "PULSE ARP": 74,
    "QUIET FLOOR": 74,
    "REPEAT AND LEAP": 62,
    "SAMPLED SOUL": 79,
    "SHADOW ANSWER": 74,
    "SHADOW GLOW": 72,
    "SHADOW LINE": 68,
    "SHADOW POP": 66,
    "SHADOW STABS": 70,
    "SPACE ARP": 66,
    "SPACE THEME": 81,
    "STRING RUN": 74,
    "STRUT STAB": 72,
    "TWO NOTE": 77,
    "TWO-HAND BOUNCE": 69,
    "VOCAL HOOK": 75,
    "VOCAL HOOK 2": 76,
    "WAH RIFF": 70,
    "WAH RIFF FIT": 69
  },
  "hstr": {
    "ANSWER FALL": 81,
    "ANSWER LINE": 81,
    "BORROWED": 84,
    "CALL + SWELL": 79,
    "CELLO ANSWER": 80,
    "CHOPPED": 82,
    "CLAVE HITS": 79,
    "CLIMBING LINE": 84,
    "CONTRARY MOTION": 80,
    "COUNTER MELODY": 72,
    "CREEP": 79,
    "DISCO OCTAVES": 81,
    "DOTTED HITS": 79,
    "FALLING LINE": 81,
    "FALLS": 79,
    "FAST OSTINATO": 76,
    "GATED TREMOLO": 76,
    "GLIDING PAD": 69,
    "HELD OCTAVES": 82,
    "HIGH HELD NOTE": 81,
    "HIGH LINE": 82,
    "HOLDS THE BASS": 77,
    "LOFT STAB": 78,
    "LONG FIRST": 81,
    "OCTAVE ANSWER": 79,
    "OCTAVE LIFT": 78,
    "OCTAVE PULSE": 81,
    "OFFBEAT ENTRY": 80,
    "OFFBEAT HITS": 79,
    "ONE HELD NOTE": 78,
    "OSTINATO": 81,
    "PEDAL + PICKUPS": 80,
    "PHRASE-END RUNS": 83,
    "PIZZICATO PATTERN": 80,
    "PUSHED HITS": 78,
    "RAIN FALLS": 80,
    "ROLL INTO THE ONE": 79,
    "SCALE RUNS": 82,
    "SLOW BLOOM": 75,
    "SOARING OCTAVES": 80,
    "STAB + ECHO": 78,
    "SWELL + DROP": 74,
    "SWELL + HIT": 76,
    "SWELL + REPEATS": 74,
    "THE SIGH": 86,
    "TREMOLO": 79,
    "TREMOLO ANSWER": 77,
    "TREMOLO RISE": 75,
    "TWO STABS": 79,
    "VIOLIN RISE": 84,
    "WALKING OCTAVES": 77
  }
};

const roomTitle = p => {
  const f = S.players && S.players[p] && S.players[p].spec;
  if (!f) return null;
  if (p === 'lead') return f.grown ? 'GROWN' : f.gram && f.hookEv ? (f.gramR === 'RIFF' ? 'FRESH RIFF' : 'FRESH LINE') : f.hookN || (f.kind === 'arp' ? 'SPACE ARP' : null);
  return f.style ? String(STR_NAMES[f.style] || '').toUpperCase() : f.fromBass === 'hold' ? 'HOLDS THE BASS' : f.fromHook ? (STR_HOOK[f.fromHook] || {}).n || null : null;
};
/* octaves the strings move to stay clear of the hook: -1, 0 or 1 */
function strRoom() {
  if (STRROOM_OLD) return 0;
  const hT = ROOM_HOME.lead[roomTitle('lead')],
    s = ROOM_HOME.hstr[roomTitle('hstr')];
  if (hT == null || s == null) return 0;
  const h = hT + 12 * kn('lead', 'oct', 0);
  /* clear already: under the hook by 7 or more (the hook on top is the records' order), or above it by 9 or more */
  if (s - h <= -7 || s - h >= 9) return 0;
  return h >= 74 ? -1 : s + 12 <= 90 ? 1 : -1;
}
