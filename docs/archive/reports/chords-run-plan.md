# Chords & progression layer — batched run plan (Claude, 2026-12-14)

Wim: "Plan a batched run on everything that needs to be done on the chord and progression layer."
Sources: Package D (`docs/archive/packages/package-d-progression-chords.md`), its verification (`docs/archive/reports/package-d-verification.md`), `docs/todo/chords-layer-todo.md`, the stay-or-follow findings (HANDOFF, editor plan sub-bullets).

Rules for every batch: one batch at a time, in order; measured before/after in the same terms as the records (per 4-bar block); new behaviour behind a flag with the old one reachable; TODAY A/B items in the same commit; covering tests + RENDER 50 numbers in the commit message; HANDOFF + this file + the chords to-do updated in the same push. Saved grooves keep their sound. Patterns stay 4 bars. Library entries are appended, never renumbered.

## First — v1.825 test debt (handed over by Knipoog) — DONE v1.826

The v1.825 suite stopped at 67/100. Fix the two known stale tests (`libraries_have_their_sizes` lead 94, `sgt_hints_point_at_real_buttons` NOTES→PLAY), rerun `honesty2_deals`, run the 33 never-run tests. Gives a clean baseline before any musical change.

## Batch 0 — Finish the evidence (research only, no app change) — DONE v1.826

- Re-measure Package D Evidence 4 (keys and chank against the records' keys and guitar) with independent code, as was done for the progressions.
- Measure half-bar chord changes in the records (Package D's 44% is an upper bound) and per-world hold rates.
- Output: one final target table per world, replacing the disputed numbers (3-chord ~35% not 18%, vamp ~12% of blocks not 21%, holds ~31%).

## Batch 1 — Progression dealer (new deals only) — DONE v1.828 (see HANDOFF)

Today: 70 progression cards = 1 vamp, 14 two-chord, 18 three-chord, 37 four-chord. Dealt: 4-chord blocks 36% (records ~14%), vamps 3% (11–15%), held bars 13% (~31%), 2 bars per chord in 0.8% of deals.

- 1a. `vibePick` weights per world toward the block targets (pooled: 1 chord ~12%, 2 ~39%, 3 ~35%, 4 ~14%; munich/garage/jack nearly no 4-chord, italo leaning 3-chord, modern keeping the most 4-chord).
- 1b. Deal 2 bars per chord at a real rate (records: 15% of chord spans), per world.
- 1c. Vamp variety: only one vamp card exists; if the targets need more, append a few (for example a i9 vamp and a IV vamp), no edits to existing cards.
- TODAY: old vs new deal on matched seeds, a few worlds.

## Batch 2 — Harmony phase 2, re-judged (lands or is rejected for good) — IN PROGRESS on branch work/harm2-phase2, handed to Knipoog 2026-12-14 17:05 (see HANDOFF)

- Rebuild from Package D's description: chords 19 ♭VI7, 20 V7♭9, 21 III9 appended; cards SLIDE HOME, HARMONIC TURN, PULL TO SIX; shuttle weight ×1.25 → ×1.0 (may be absorbed by Batch 1).
- Judge per world (≥100 in-world grooves per card, each card deals ≥2 per 50 in its worlds), safety gates unchanged (clash, hook rub, worst groove).
- TODAY: five items; verdict written in HANDOFF either way.

## Batch 3 — Keys play like the records

- Step 0 first: find where keys hits get lost between the written patterns and what plays (the suspect is the rule that thins keys under the hook).
- Then: single-note comping (arp worlds first), a hit on beat 1 more often, keys a bit busier. Chank density untouched.

## Batch 4 — Chord sound shape — DONE v1.832 (2026-12-14)

- Keys note lengths vary instead of one fixed length. (`KEYS_GATE_OLD`; 0.5–1 beat band 3.9% → 18.4%, corpus 18.6%)
- Chank chords lower — register −5 only (`GTR_REG_OLD`; median 67 → 63). The "smaller" sub-item was DROPPED on measurement: the chank-register report (2026-12-14) showed comping size-3 is 33.3% on the records vs Dasco's 39.3% — Claude's dispute was right, no size change built.
- RING chank that actually rings (about 1 hit in 20). (`GTR_RING_OLD`; ≥1-beat groups 0% → 1.9% pooled, 21–24% on RING-card deals; density identical)
- All three behind flags with TODAY items (`kgate-band`, `greg-lower`, `gring-ring`; queue 63→66). Old paths stay until Wim rates them. See HANDOFF v1.832.

## Batch 5 — How the other parts follow the chords — DONE by Knipoog in v1.825

Hook STAY for RIFF cards (key-anchored + rub repair), bass pedal bars, FOLLOW RESHAPE for MELODY/LINE cards. Left for this run: re-check them after Batch 1 changes the progressions (more vamps and 2-chord shuttles change how often STAY and pedal bars trigger), and Wim's pending section-2 FOLLOW OFF phone check.

## Batch 6 — Song sections (design first, Wim's verdict before build)

- One contrasting part with its own small progression (usually 2 chords) in disco worlds; house worlds use arrangement contrast first.

## Between batches

- Wim's listening round in TODAY on the new items (plus the still-unrated `chords-*` items).
- A short report: the before/after table and what changed.

## Open questions for Wim

- Publishing: settled — Knipoog's v1.825 note makes Claude publisher again.
