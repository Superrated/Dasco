/* ---------- THE BAND MOVES (Wim, 2026-12-24, blind on a FRENCH groove he had called "still a bit boring": "a spot on") ----------
   A finished groove used to play every part, at the same level, from the first bar to the last. Now eight bars go somewhere:
     bars 1-4   percussion and strings wait; the hook and the chords start muffled
     bar 4      the drums hold their breath on the last beat
     bars 5-8   percussion and strings come in, the filters keep opening
     bar 8      the bass drops out and the drums stop halfway, then everybody lands on the one
   Every second time round bar 8 is left whole, so the band's own show move (the relay, 50r-showtime.js) keeps its place.

   Playback only, no written note changes: a part that waits is out of x.on(p), never out of x.on(p, mus), so the others still play
   around it. Only in the groove, and only once it is finished (the VOCALS, SAMPLE and MIX steps): on a layer's own step you must hear that layer.
   Songs have their own arrangement. Not in DARK HOUSE (46l-night.js plays its own way), not under SOLO, not in the loop export
   (a DAW wants the parts whole), not in the listening sheets. Switch: MENU > FLOURISHES > BAND MOVES (kept on this phone). */
let GMOVE_OFF = false,
  GMOVE_FORCE = false; /* the chat renders: play the moves in an export too */
const GMV_FILT = { lead: [420, 7000], keys: [380, 4200] }; /* Hz, muffled -> open; never above the part's own FILTER knob */
let gmvWant = (() => {
  try {
    return localStorage.getItem('dd_moves') !== '0';
  } catch (e) {
    return true;
  }
})();
function gmvSet(on) {
  gmvWant = !!on;
  try {
    localStorage.setItem('dd_moves', on ? '1' : '0');
  } catch (e) {
    quiet(e);
  }
  if (!on) gmvReset();
}
const gmvOn = x =>
  !GMOVE_OFF &&
  gmvWant &&
  !x.track &&
  S.mode === 'walk' &&
  S.walk.step >= WALK.indexOf('vox') &&
  !S.walkSolo &&
  !S.solo &&
  !S.walkIn &&
  S.barLoop == null &&
  !NOTE_ONLY &&
  !nightOn() &&
  (GMOVE_FORCE || (!OFFBUSY && !(typeof REV !== 'undefined' && REV && REV.open)));
/* bar 8 without the bass: every other time round */
const gmvDrop = x => x.bar % 16 === 7 && gmvOn(x);
/* does this part wait on this step? (x.on, 50-sequencer.js) */
function gmvRest(p, x) {
  if (!gmvOn(x)) return false;
  const b = x.bar % 8;
  if (p === 'perc' || p === 'hstr') return b < 4;
  if (p === 'drums') return (b === 3 && x.bs >= 12) || (gmvDrop(x) && x.bs >= 8);
  return p === 'bass' && gmvDrop(x);
}
/* the filters, one step a beat */
function gmvStep(x) {
  if (x.bs % 4) return;
  if (!gmvOn(x)) {
    gmvReset();
    return;
  }
  const k = Math.min(1, (((x.bar % 8) * 16 + x.bs) / 128) * 1.1);
  for (const p in GMV_FILT) {
    /* a part whose LFO rides its filter is left alone; an LFO on the level, the echo or the hall (PADS MOVE deals one) shares no node with this move */
    if (!M.lpf || !M.lpf[p] || (S.lfo && S.lfo[p] && S.lfo[p].on && lfoTgt(S.lfo[p]) === 'filt')) continue;
    const [lo, hi] = GMV_FILT[p],
      top = Math.min(hi, lpfChan(p)),
      from = Math.min(lo, top);
    M.lpf[p].frequency.setTargetAtTime(from * Math.pow(top / from, k), x.t, x.bar % 8 === 0 && x.bs === 0 ? 0.01 : x.d * 2);
    gmvStep.on = true;
  }
}
function gmvReset() {
  if (!gmvStep.on) return;
  gmvStep.on = false;
  for (const p in GMV_FILT)
    if (M.lpf && M.lpf[p] && ctx) {
      M.lpf[p].frequency.cancelScheduledValues(ctx.currentTime);
      setLPF(p);
    }
}
