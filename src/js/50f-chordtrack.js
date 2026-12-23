/* ---------- THE SIMPLIFICATION, STEP 1: THE SHARED CORE (2026-12-16) ----------
   Spec: ~/workspace/dasco-simplification/SPEC.md. Until now every note-correctness
   mechanism (chordFix, hookReshape, strFollow, the chank guard, rubGuard, the FIT
   doctrine) privately reconstructed which chord is sounding and what is legal
   against it, and the reconstructions drifted — that drift is the recurring fault
   class of 2026-12 (hook half-step shift, strings turn fault, chank x keys).
   This file is the foundation the programme replaces them with:

   1. THE CHORD TRACK. The groove carries its own step->chord table: 128 entries
      (the 8-bar loop, 16 steps a bar), computed by replaying setCi — the very
      function the sequencer consults at every step — over synthetic step objects,
      exactly the way ciSegs already borrows it, with the chord state it touches
      (CH[14], S.ciNow, S.bsNow) restored afterwards. One lookup, one answer,
      app-wide. Each entry also carries the chord's spelled and colour pitch
      classes, precomputed in the groove's key, so legal() is arithmetic only.
      The track is a derived cache, not saved state: chordTrack() rebuilds it
      whenever the fingerprint of everything setCi reads has changed, so an
      edit can never leave a stale track behind. revPlanNotes warms it after
      prep() — the app's plan-finalisation point, where the plan the sequencer
      plays is the plan that gets measured. NOTHING CONSUMES THE TRACK YET:
      no guard reads it, no dealt note changes. Parts migrate onto it one at a
      time in later steps, census-diffed.

      Known boundary, stated not smoothed: S.flTurn is chosen by the flourish
      DURING playback (50b-flourish), so a track built at finalisation cannot
      know the flourish's turn bar in advance; the second half of that one bar
      is the single place the track can differ from what sounds. The census
      proof in the step-1 bench names every mismatch and checks it lives there.

   2. legal(step, pitch, len, next) — THE ONE LEGALITY FUNCTION. The index card:

        chord   = the track's chord at that step (root R, in the groove's key)
        spelled = R + CH.t + CH.v        (the chord's own tones, as written)
        colour  = R + every tone the app's colour grammar can add for that
                  chord type — colourIntervals under ALL its branches,
                  minus the spelled tones
        spelled pitch class  -> 'spelled'
        colour pitch class   -> 'colour'
        a short note (<= 1 step) whose next note in the line lands on a
          spelled or colour tone within a tone (<= 2 semitones)
                             -> 'passing'
        anything else        -> 'illegal'

      That is the whole law. It reconciles the existing tables instead of
      inventing a new one: the spelled set is chordPcs (t ∪ v), the colour set
      is colourIntervals — the union gtrGuard already keeps by, and a superset
      of the FIT doctrine's fitSpellPcs (t ∪ colourIntervals of the dealt
      colour; the difference — the v tones a colour voicing doesn't carry,
      e.g. the 9th under a 'triad' colour — is counted in the step-1 drift
      map, not hidden). The colour set is per chord TYPE, not per dealt
      colour: the keys-fault diagnosis (~/workspace/dasco-keys-fault/REPORT.md,
      class M3) proved the keys' voicings draw on colour branches beyond the
      one the keys card dealt — a law keyed to the dealt colour alone
      convicts colour the app itself voices (245 of 387 illegal-classed keys
      notes in the step-1 drift run were tones some branch of the grammar
      adds for that chord). Every branch's added tones are scale-snapped by
      colourSnap, so the wider set invents nothing: it is the app's own
      grammar, read whole. A held note is
      judged at every step it sounds: legality is per step, so a note legal
      where it starts can be illegal where it rings, which is the held-note
      fault shape (the strings seam, the keys' held tones) stated as a lookup.
      User notes are not exempted here — legal() only classifies; mayAlter
      stays the absolute gate on who may be MOVED, exactly as before. */

let CHTRACK = null,
  CHTRACK_FP = '';
/* everything setCi / slotAt / colourIntervals consult, in one string: if any of
   it changed since the track was built, the track is rebuilt before it is read */
function chtrackFingerprint() {
  return [
    typeof domSoftMode === 'function' ? domSoftMode() : typeof DOMSOFT === 'undefined' ? 0 : DOMSOFT,
    S.key,
    S.scale,
    (S.slots || []).join(','),
    S.chordRate,
    S.split || 0,
    (S.half || []).join(','),
    S.turnaround ? 1 : 0,
    S.passing || '',
    S.flTurn == null ? '' : S.flTurn,
    S.mode || '',
    S.blk,
    S.pbar || 0,
    S.songPos || 0,
    S.chorusLift === false ? 0 : 1,
    typeof chordColour === 'function' ? chordColour() : '',
    typeof VB !== 'undefined' && VB ? VB.join(',') : '',
    typeof chorusRot === 'function' ? chorusRot() : 0
  ].join('|');
}
/* the colour branches of the app's grammar: the dealt colours (COLOURS)
   plus 'sus2', which colourIntervals also speaks */
const LEGAL_COLOURS = [...COLOURS, 'sus2'];
/* one track entry for a chord: the index, its root pitch class in the groove's
   key, and the spelled / colour pitch-class sets legal() reads */
function chtrackEntry(ci) {
  if (ci == null || !CH[ci]) return { ci: null, root: null, spelled: [], colour: [] };
  const C = CH[ci],
    rp = (((S.key + C.off) % 12) + 12) % 12,
    pc = iv => (((rp + iv) % 12) + 12) % 12,
    spelled = [...new Set([...C.t, ...C.v].map(pc))].sort((a, b) => a - b),
    colourSet = new Set();
  for (const col of LEGAL_COLOURS) for (const iv of colourIntervals(ci, col)) colourSet.add(pc(iv));
  const colour = [...colourSet].filter(p => !spelled.includes(p)).sort((a, b) => a - b);
  return { ci, root: rp, spelled, colour };
}
function buildChordTrack() {
  const keep14 = CH[14] ? { ...CH[14] } : null,
    keepNow = [S.ciNow, S.bsNow],
    byCi = {},
    trk = [];
  for (let v = 0; v < 128; v++) {
    const x = { t: 0, d: 0, track: S.mode === 'track' && S.plan, s: v % 64, bs: v % 16, bar: Math.floor(v / 16) };
    try {
      setCi(x);
    } catch (e) {
      quiet(e);
    }
    const ci = x.ci == null ? null : x.ci;
    trk.push(ci == null ? chtrackEntry(null) : byCi[ci] || (byCi[ci] = chtrackEntry(ci)));
  }
  if (keep14) CH[14] = keep14;
  [S.ciNow, S.bsNow] = keepNow;
  CHTRACK = trk;
  CHTRACK_FP = chtrackFingerprint();
  return trk;
}
/* the groove's chord track: built at plan finalisation, rebuilt on any change
   to the state it was derived from — a caller can never read a stale track */
function chordTrack() {
  return CHTRACK && CHTRACK_FP === chtrackFingerprint() ? CHTRACK : buildChordTrack();
}
/* the chord sounding at a step of the loop (the track's entry for it) */
function chordAt(step) {
  const trk = chordTrack();
  return trk[((Math.round(step) % 128) + 128) % 128];
}
/* THE legality function (the index card in the header is its whole spec).
   step: a step of the 128-step loop. pitch: a MIDI note. len/next, when the
   caller knows them, are the note's length in steps and the next pitch in the
   same line — they only feed the passing rule; without them a note that is
   neither spelled nor colour is illegal. Returns 'spelled' | 'colour' |
   'passing' | 'illegal'. Classifies only; moves nothing. */
function legal(step, pitch, len, next) {
  const e = chordAt(step);
  if (!e || e.ci == null || !isFinite(pitch)) return 'illegal';
  const pc = ((Math.round(pitch) % 12) + 12) % 12;
  if (e.spelled.includes(pc)) return 'spelled';
  if (e.colour.includes(pc)) return 'colour';
  if (len != null && len <= 1 && next != null && isFinite(next) && Math.abs(next - pitch) <= 2) {
    const np = ((Math.round(next) % 12) + 12) % 12;
    if (e.spelled.includes(np) || e.colour.includes(np)) return 'passing';
  }
  return 'illegal';
}
