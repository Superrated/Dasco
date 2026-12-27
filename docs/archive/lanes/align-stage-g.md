# Handoff: align-to-corpus, STAGE G (variety). DONE 2026-12-18 in the stage F chat, re-scoped to the guitar (v1.932):
# read `docs/listening/scoreboard-2026-12-18-stage-g.md`. What follows is the handoff as written before the re-scope.

Suggested model: Fable for the generator design, Sonnet helpers for bulk patterns and test lists. Branch: `beta`
(v1.931 or later); work on a branch off it, behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage G + decisions), `docs/listening/scoreboard-2026-12-18-stage-f.md`,
`docs/HANDOFF.md`, CLAUDE.md.

**Where stage F left it:** `HOOKSTEP_OLD` (00-core.js) is on beta, unjudged: three TODAY items `hookstep-arp-*` and BIG MIC.
If Wim has rated them, file the ratings in `docs/listening/` and park the items when stage G adds its own (the queue
tests name the queue: `today_listening_sheet`, `today_ratings_migration`, `today_queue_reset`, `today_batches_of_six`,
the sheet-order check; all 4 items today). Save the board on v1.931 as stage G's baseline.

**The job (plan, stage G):** per 100 grooves the bass has 36 different one-bar rhythms (records 66), keys 29 (64),
guitar 26 (76), hook 31 (66), strings 24 (45). More rhythms per part: variations of a card's rhythm at deal time
(stage B's machinery) and new patterns where a library is thin. Target: at least 50 per 100 for every part.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` BEFORE any change; after, `--vs /tmp/before.json` (private
corpus repo `Superrated/Dascopriv` cloned next to the checkout as `../dascopriv`). 20-groove scorecard both sides for
anything that moves saved grooves.

**Lessons from stage F:**
- Split a measure before steering on it: the hook's leaps were 6% of deals at 78% (the grown arp), not the cards at
  large. `tools/lab/deal.mjs` now writes `hook: {kind, grown, flav}` per groove for this.
- A dealer term re-deals: 113 of 200 grooves got another hook card, and the strings after it. Unrelated board rows
  move up to 0.6 spreads. Judge a generator change with the dealer term off (`--pre='HOOKSTEP.leapW=0;HOOKSTEP.rngW=0'`).
- A dealer term against a fault can reward the emptiest card: at `leapW` 2, ONE NOTE STAB doubled. Watch the top
  cards per setting, not only the measure. This matters for variety: stage G must not undo it, nor stage F undo G.
- `grownSide(old, flav)` grows a hook for any saved groove from fixed dice: the cheapest honest A/B for a generator.
- Open, not stage G's: hooks jump across a silence 45.7% (records 30.2%); see the hook to-do.
