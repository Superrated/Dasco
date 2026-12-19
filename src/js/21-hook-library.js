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
/* HOOK PATTERNS REWRITTEN (2026-12-17, Wim: "Rewrite all patterns. Use corpus reference and our musical design
   document"; tools/cards/rewrite.py). A rewritten card carries ev (the new pattern: same rhythm, the pitches walk
   through the key) and ev0 (the pattern as it was). HOOKPAT_OLD = true plays ev0; hookPatSet swaps every such
   card and rebuilds the playing hook, so the TODAY A/B changes the card's notes only (parts that listen to the
   hook, like the strings, may answer it differently). Grooves saved before this keep the pattern they were saved
   with; new deals get the rewritten card. */
let HOOKPAT_OLD = false;
function hookPatSet(old, force) {
  HOOKPAT_OLD = !!old;
  if (!HOOK_LIB) return;
  const P = typeof S !== 'undefined' && S.players && S.players.lead,
    cur = P && P.spec && P.spec.hook != null ? hookOf(P.spec) : null;
  HOOK_LIB.forEach(H => {
    if (!H.ev0) return;
    if (!H.ev1) H.ev1 = H.ev;
    const want = HOOKPAT_OLD ? H.ev0 : H.ev1;
    if (H.ev !== want) {
      H.ev = want;
      H._shaped = null;
    }
  });
  /* force (the TODAY item only): a saved groove carries its own hook pattern, so both sides rebuild the hook from
     the card (measured: the old side comes back note for note, tools/lab/notes.mjs). Without force nothing that
     plays is touched: the swap only changes what the next deal or rebuild reads. */
  if (force && cur && cur.ev0 && !P.kept && typeof regen === 'function') regen('lead');
}
function hookOf(sp) {
  if (!sp || sp.hook == null) return null;
  /* THE HOOK GENERATOR (stage 2): a candidate card from the lab, played only by its TODAY item (21b-hook-gen.js);
     never dealt, never in HOOK_LIB, so no library number moves */
  if (sp.hookGen && typeof HOOK_GEN !== 'undefined') {
    const g = HOOK_GEN.find(x => x.n === sp.hookGen);
    if (g) return g;
  }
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
