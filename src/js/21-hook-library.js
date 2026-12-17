/* ---------- HOOK LIBRARY (cards-out-of-code, phase 4: the hooks are data) ----------
   Every written hook card (HOOK_LIB), the sounds per role (HOOK_SND), the dealer tags
   per card name (HOOK_TAGS) and the two numbering anchors (HOOK_OLD, HOOK_NEW) live in
   data/hooks.json and land here through loadHooks(), which 05-data.js calls once the data
   files have arrived (the boot sits behind that barrier). The cards are in their FINAL
   shape: the pushes, the rewrite passes (sound rotation, the RIFF/MELODY/ARP thinning,
   the v1.109 refinements, the 4-star filters) and the stay / breath / reshape flags that
   used to run while this file loaded were evaluated once by tools/extract-phase4.mjs and
   baked in; to change a card, edit its line in data/hooks.json. Own hooks (56-mine.js)
   are pushed onto HOOK_LIB after load, as before. Never renumber or remove a card: saved
   grooves point at cards by number and name.
   HOOK_OLD = built-in cards before the v1.0 batch, HOOK_NEW = the size of that batch:
   hookOf moves old numeric-only saves past the new ones. Dealer tags (HOOK_TAGS) are
   attached by attachHookTags() behind the barrier, as before. */
let HOOK_LIB = null,
  HOOK_OLD = 0,
  HOOK_NEW = 0,
  HOOK_SND = null,
  HOOK_TAGS = null;
function loadHooks(d) {
  HOOK_LIB = d.HOOK_LIB;
  HOOK_OLD = d.HOOK_OLD;
  HOOK_NEW = d.HOOK_NEW;
  HOOK_SND = d.HOOK_SND;
  HOOK_TAGS = d.HOOK_TAGS;
}
function hookOf(sp) {
  if (!sp || sp.hook == null) return null;
  if (sp.hookN) {
    /* v1.797 fault-check F1: a spec whose number and name AGREE plays that exact
       card — duplicate names (ECHO CALL, IN THE GAPS) made name-first lookup
       silently substitute the first card of the name, so the second card was
       unreachable when dealt. Name search stays as the fallback for specs
       whose number no longer points at a card of that name (old saves). */
    const byNum = HOOK_LIB[sp.hook];
    if (byNum && byNum.n === sp.hookN && !byNum.del) return byNum;
    const h = HOOK_LIB.find(x => x.n === sp.hookN && !x.del);
    if (h) return h;
  }
  let i = sp.hook;
  if (i >= HOOK_OLD && !sp.hookN) i += HOOK_NEW;
  return HOOK_LIB[i % HOOK_LIB.length];
}
/* the dealer tags (HOOK_TAGS) land on the cards, called by 05-data.js behind the barrier */
function attachHookTags() {
  HOOK_LIB.forEach(H => (H.tags = HOOK_TAGS[H.n] || []));
}
