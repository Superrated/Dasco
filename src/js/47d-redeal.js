/* REDEAL ON RETURN (Wim, 2026-12-18, master plan "after the phases" idea 1).
   Going back to a layer you already picked, after picking later layers, used to show the old deal: cards scored
   against the layers BEFORE it only (reached() = earlier steps), so they knew nothing of the hook or strings you
   chose since. Now, when the band around that layer has changed since it was dealt, the dealer deals again with
   every picked layer counting (REACH_ALL in 47-groove.js): three new cards that fit the whole band, and the card you
   picked stays as the fourth (Wim's choice), so going back never costs you what you had.
   - The drum step keeps its four drummers: the three new cards are the other three drummers with new patterns.
   - Nothing changed around the layer since its deal (same picks elsewhere): no redeal, the cards stay as they were.
   - A bass changed on a return visit flags the layers dealt to the old bass (chords, guitar, hook, strings) with a
     dot on their step: "worth a redeal". They keep playing as they are; visiting one redeals it and clears the dot.
   REDEAL_OFF = true brings back the old behaviour. It changes which cards are OFFERED, not how any groove sounds,
   so it has no TODAY item (a share across deals cannot be judged as one A/B groove). */
let REDEAL_OFF = false,
  REDEAL_ARR = null; /* the bass pick you arrived on the bass step with */
const REDEAL_PARTS = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr'],
  REDEAL_STALE = ['keys', 'chank', 'lead', 'hstr']; /* the layers dealt to fit the bassline */
const bandPicked = p => !!(S.walk && S.walk.cur && S.walk.cur[p] && S.walk.cur[p].title);
const pickSig = c => (c ? c.title + '/' + (c.sub || '') + '/' + (c.rs ?? '') : '');
/* what the rest of the band is right now, as one string: a deal remembers it, a return visit compares */
function bandSig(p) {
  return REDEAL_PARTS.filter(q => q !== p && bandPicked(q))
    .map(q => q + ':' + pickSig(S.walk.cur[q]))
    .join('|');
}
function redealMark(p) {
  (S.walk.dealSig = S.walk.dealSig || {})[p] = bandSig(p);
}
/* v1.970 (Wim, 2026-12-19: "leave redeal for when you press the redeal button"): going back no longer redeals by
   itself (REDEAL_AUTO = true brings that back); NEW CARDS on such a layer is the redeal (redealBand) */
let REDEAL_AUTO = false;
/* a picked band layer with some layer after it picked too: NEW CARDS deals for the whole band */
function redealBand(p, i) {
  if (REDEAL_OFF || !REDEAL_PARTS.includes(p) || !bandPicked(p) || !S.walk.cards[p]) return false;
  return WALK.slice(i + 1).some(q => REDEAL_PARTS.includes(q) && bandPicked(q));
}
/* due: as redealBand, and the band around it changed since its deal */
function redealDue(p, i) {
  if (!redealBand(p, i)) return false;
  return !S.walk.dealSig || S.walk.dealSig[p] !== bandSig(p);
}
function redealReturn(p) {
  const cur = S.walk.cur[p];
  if (typeof prePlan === 'function') prePlan();
  let fresh;
  REACH_ALL = true;
  /* v1.970: you pressed for it, so the hook judge may take longer: 12 candidates judged with the whole band, 1.5 s cap */
  const rh = typeof RFIT_HOOK !== 'undefined' ? { top: RFIT_HOOK.top, budget: RFIT_HOOK.budget } : null;
  if (rh) Object.assign(RFIT_HOOK, { top: 12, budget: 1500 });
  try {
    fresh = dealPass(p);
  } finally {
    REACH_ALL = false;
    if (rh) Object.assign(RFIT_HOOK, rh);
  }
  const same = c => c && c.title === cur.title && (c.sub || '') === (cur.sub || '') && c.rs === cur.rs;
  let L = fresh.filter(c => c && !same(c) && c.title !== cur.title);
  if (p === 'drums' && cur.drummer) L = L.filter(c => c.drummer !== cur.drummer);
  /* a pick written in MINE (no card spec behind it) stays reachable there, not as a card: four new cards then */
  const card = !!(cur.f && !cur.mine && cur.sub !== 'my pick' && cur.sub !== 'yours'),
    out = card ? [...L.slice(0, 3), cur] : L.slice(0, 4);
  redealMark(p);
  if (S.walk.stale) delete S.walk.stale[p];
  return out;
}
/* leaving the bass step: if the bass you leave with is not the one you came with, the later layers that were dealt to
   the old bass get the dot */
function redealBassLeft(arrived) {
  if (REDEAL_OFF || !bandPicked('bass') || pickSig(S.walk.cur.bass) === arrived) return;
  const st = (S.walk.stale = S.walk.stale || {});
  REDEAL_STALE.forEach(q => {
    if (bandPicked(q)) st[q] = 1;
  });
}
