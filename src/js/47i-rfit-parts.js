/* RECORD FIT ON THE OTHER PARTS' REDEAL (record-fit lane, stage 4 step 3, 2026-12-20; the hook was step 2, 47g).
   REDEAL ON RETURN (47d-redeal.js) deals three new cards for a layer you go back to, ranked by fitScore's preview
   against the whole band. Now the corpus judge plays them too, as it already does for the hook: on a redeal of the
   keys, guitar, strings or bass, the best few candidates are put on the part one by one inside rfitCapture (47g)
   with the whole band standing, scored by rfitScore (47e), and their rank moves by w x (score - the judged mean).
   THE BASS JOINS, REDEAL ONLY (2026-12-21, Wim: "add the bass to judged redeal only — leave first deals as
   they are"): fitScoreIn's register-lane table (47-groove.js) has no bass entry, so a bass candidate's deal
   score is NaN and a boost added to NaN moves nothing. The wider repair (a working bass score on first deals
   too) was measured in the bass-lane prep and declined by Wim — it changes nearly every first deal — so the
   lane exists only inside a judged bass redeal: stepCandidates lends it (38, the dealt and candidate
   median) for the mint and stepRank for the final re-score of the four offered, each restoring it after,
   and this judge ranks the pool between them. A first deal's bass
   score stays NaN byte-for-byte, and a blind redeal is exactly as before. One honesty note: for the bass the
   judged side is a bundle — the whole fitScoreIn stack (density, melodic, the rub against the standing band)
   ranks the pool for the first time AND the records judge the best few — where the other parts' judged side
   is the judge alone on an already-ranked pool; the rfredeal-bass TODAY item says so on its face.
   Census (tools/lab/rfredeal.mjs, 40 grooves, fresh app per arm):
   keys score 0.597 -> 0.778, clash 0.096 -> 0.081, top changed 29/40; guitar 0.562 -> 0.680, clash
   0.116 -> 0.111, 20/39; strings 0.503 -> 0.552, clash 0.071 -> 0.084, 13/39; bass (2026-12-21, the
   redeal-only lane) 0.564 -> 0.673, clash 0.103 -> 0.090, top changed 36/40; rank ~460-485 ms a part on
   the bench (the hook judge ~400-510), live deals capped by the budget below.
   The budget is the redeal's own (you pressed NEW CARDS for it): the top 12 candidates, 1.5 s on a live deal —
   the same numbers redealReturn lends the hook judge. A part's FIRST deal is not judged (stage 3's dealer rules
   steer that; the lane file keeps full deals out of scope), and the hook keeps its own judge (47g).
   RFIT_REDEAL_OFF = the redeal as before (TODAY items: kind rfredeal, side B = the same groove with the part
   redealt blind). The judge only re-ranks the cards a redeal already offers: a kept, pinned, locked or written
   part is never redealt by the app, and no note is rewritten — mayAlter and the MUTATE marks are untouched. */
let RFIT_REDEAL_OFF = false;
const RFIT_REDEAL = {
  top: 12 /* candidates planned (the redeal's pool is 22; the hook's redeal judges 12 too) */,
  w: 6 /* rank points per judge point above the candidates' mean, as the hook's RFIT_HOOK.w */,
  budget: 1500 /* ms, live deals only: stop planning more candidates past this (you pressed for it) */
};
let RFIT_REDEAL_MS = 0; /* how long the last ranking took (dev / lab) */
const RFIT_REDEAL_PARTS = ['keys', 'chank', 'hstr', 'bass']; /* the bass with its redeal-only lane (see header) */
/* the part's player as applyCard (46a-cards.js) leaves it for card c, without the screen, the sound engine or
   the save — rfitPutHook's pattern, per part; the tone vars are setSnd's (45-sounds.js), set directly so no
   audio work happens. Planning reads them (the bass's ghost notes follow its tone, the keys' sustain class
   follows its sound), so a candidate is judged as the sound it would actually play. */
function rfitPutPart(p, c) {
  const P = S.players[p];
  P.mor = null;
  if (c.f && c.f.kn) {
    S.kn = S.kn || {};
    S.kn[p] = { ...(S.kn[p] || {}), ...c.f.kn };
  }
  if (p === 'hstr' && S.kn && S.kn.hstr) delete S.kn.hstr.style;
  P.kept = false;
  P.lock = false;
  P.spec = { ...c.f };
  /* a keys card that deals no colour of its own plays the band's pick, from the card's own seed (applyCard) */
  if (p === 'keys' && P.spec.col == null) {
    const hc = harmColPick((((c.rs || 0) >>> 0) % 997) / 997);
    if (hc) P.spec.col = hc;
  }
  P.rs = c.rs;
  P.dens = c.dens;
  if (p === 'bass') {
    S.bassStyle = c.f.style;
    S.bassTone = c.snd;
  }
  if (p === 'keys') {
    /* a keys card brings the progression: the band is judged against the chords this card deals */
    S.slots = c.f.chords.slice();
    S.half = c.f.half ? c.f.half.slice() : null;
    S.slotBass = (c.f.slash || [null, null, null, null]).slice();
    S.chordRate = c.f.rate === 2 ? 2 : 1;
    S.parallel = !!c.f.par;
    if ('top' in c.f) {
      S.keysTop = c.f.top || null;
      S.passing = c.f.pass || false;
      S.keysLift = c.f.lift || null;
      S.keysRock = c.f.rock || null;
    }
    S.keysSound = c.snd;
  }
  if (p === 'chank') S.gtrSnd = c.snd;
  if (p === 'hstr') S.strSnd = c.snd;
  if (S.walk && S.walk.cur) S.walk.cur[p] = c;
  regen(p);
}
/* the judge's score for card c on part p in the band as it stands (null: no score) */
function rfitPartScore(p, c) {
  const rows = rfitCapture(() => rfitPutPart(p, c), (c.rs >>> 0) + 7);
  if (!rows.length) return null;
  const r = rfitScore(rows, p);
  return r[p] == null ? null : r[p];
}
const rfitPartOn = p =>
  !RFIT_REDEAL_OFF &&
  S.mode === 'walk' &&
  S.walk &&
  S.walk.cur &&
  S.walk.cur[p] &&
  S.walk.cur[p].title &&
  RFIT_PITCHED.filter(q => q !== p && S.walk.cur[q] && S.walk.cur[q].title).length >= 2;
/* stepCandidates' pool C for a redeal of part p (REACH_ALL, from redealReturn): the top RFIT_REDEAL.top by
   c._score are planned and judged; c._score moves by w x (score - mean of the judged) — rfitHookRank's shape */
function rfitPartRank(p, C) {
  RFIT_REDEAL_MS = 0;
  if (!RFIT_REDEAL_PARTS.includes(p) || !rfitPartOn(p) || !C.length) return;
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    prePlan();
  } catch (e) {
    quiet(e);
  }
  const L = C.slice()
    .sort((a, b) => b._score - a._score)
    .slice(0, RFIT_REDEAL.top);
  /* the time budget only for a live deal (the dice are the browser's own): a seeded deal (TODAY items, the lab,
     tests) must deal the same cards on every phone and every visit, so it plans all of them */
  if (READY.stop) READY.stop(L); /* thinking ahead (47j-ready.js): the candidates, not the marks */
  const timed = Math.random === NATIVE_RANDOM || READY.live,
    got = [];
  for (const c of L) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (timed && readyMark(c) === undefined && got.length >= 2 && now - t0 > RFIT_REDEAL.budget) break;
    const m = readyMark(c),
      s = m === undefined ? rfitPartScore(p, c) : m;
    if (s != null) {
      c._rfit = s;
      got.push(c);
    }
  }
  if (got.length >= 2) {
    const mean = got.reduce((a, c) => a + c._rfit, 0) / got.length;
    got.forEach(c => {
      c._rfitAdd = RFIT_REDEAL.w * (c._rfit - mean);
      c._score += c._rfitAdd;
    });
  }
  RFIT_REDEAL_MS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
}
