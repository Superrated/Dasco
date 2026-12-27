# Lane: MAIN PUBLISH — CLOSED, shipped as v1.964 (2026-12-19)

**Done.** Main = beta = v1.964. Report: `docs/archive/reports/main-publish-v1.964.md`. Open for Wim: `rfdeal-gtr-boogie` (left at
the beta default, see the report). Next lane: TAP THE HOOK (`docs/handoffs/tap-hook.md`).

**Re-run 2026-12-22 (Wim: "Ok publish to main"): shipped as main v2.066.** The whole beta line (v1.971–v2.065)
merged into main; main's own v1.969/v1.970 and docs preserved. Report: `docs/archive/reports/main-publish-v2.066.md`.

---

(The brief this lane was run from, kept for reference:)

# MAIN PUBLISH — beta's decided wins become main (decided by Wim, 2026-12-19 12:05: "1")

Read first: CLAUDE.md, docs/HANDOFF.md, this file, then the two newest exports in `docs/listening/`
(`today-2026-12-19-v1.962-shape-cards.txt` has every rating; older verdicts are in HANDOFF and the lane files).

## The brief

Main is v1.897, beta v1.963. Main still publishes in batches (Wim's app). Goal: one tested batch that brings beta to
main with Wim's clear wins as defaults, their old paths deleted, and the undecided pieces kept on and switchable.

1. **Find the branch relation first.** A shallow clone can't find the merge base (v1.859 is the oldest beta commit seen
   at depth 200): `git fetch --depth=1000 origin main beta`, then `git merge-base`. Beta most likely holds main's commits;
   if so, main = fast-forward or merge of beta plus this cleanup. Check for main-only commits before deciding.
2. **Make the strong wins the defaults and delete their old paths** (the rule: a flag's old path may go once Wim has
   rated it; ids, ratings and items stay as `off: 'retired'`). Strong blind wins (v1.962 export):
   - MIX voiced to the records, all three worlds strong: `MIXC_OLD` (mixc-*).
   - KEYS ABOVE THE GUITAR, LIVE strong (ITALO slight for as-before): `KEYSUP_OFF` (keysup-*). Wim on LIVE: "Awesome. Trumpet
     a bit too forward" (a level note for the hook's brass, separate).
   - THE HOOK WANDERS, strong: `HKWALK_OLD` (snd-hkwalk).
   - FILTER LADDER: the knob moves the synth voice's own filter only, both directions (Wim 2026-12-19 12:08: "no just the
     synth voice filter"; overrides the blind DOWN pick for the tone filter): `FLAD_OLD` deleted with its tone-filter path.
   - ANSWER IN BAR 8 COMES HOME (open, then home), strong: the `ansstep` side of `ANSWER_OLD`.
   - Earlier strong/settled decisions already marked "shipped on" in HANDOFF (strings lower, bass rewrite, etc.): confirm
     each one's flag status in HANDOFF and the lane files rather than re-deciding.
3. **Slight wins and draws:** keep the code, keep the flag at its beta default, keep the item retired-not-deleted. List them
   in the batch report (HOOK FILTER 2 slight x2, the glue pieces and lock pass draws, RECORD FIT hook judge 3 of 4 slight,
   seats mixed). Losses: switch to the winning side if the beta default is the loser (e.g. `seat-arp`: AS DEALT strong;
   `rfdeal-gtr-boogie`: AS DEALT strong; `snd-ovs` same) — check each against the code's current default.
   **The shape filler stays off** (`SHAPEFILL_ON`), undecided.
4. **Gates for a main publish:** `sh tools/quickcheck.sh` (with the scorecard), the Chrome scorecard `scorecard.py run`
   (~3 min) and `tools/lab/parity.py` (voices changed on beta: wander, oversampling, filter), `python3 build.py --bump`
   on main. Known failures on beta to carry, not fix here: `today_listening_sheet`, `written_over_and_progfit` (flaky),
   `warmer_values_are_the_defaults`, `honesty_batch`, `magic_button_varies_written_notes`, `hunt_fix_editor_copy_identity`.
5. **Docs in the same push:** HANDOFF "Now" (main = beta version), the per-layer todo lists, this lane file closed.
   Ask Wim only about taste or destructive choices; he dislikes small pushes (one batch).

## Why

The ratings of 2026-12-19 split cleanly: strong wins were sound, mix and register; note-rule work (glue, lock pass, shape
filler, generated hooks) drew or lost. Publishing the wins gives Wim's daily app the gains and a clean base for the next
stage (the hook diagnostic: a record's hook rhythm and shape on Dasco's band, test clip only, to learn whether the hook is
the ceiling).
