# MAIN PUBLISH v2.066 — the whole beta line becomes main (2026-12-22, Wim's word: "Ok publish to main")

Main was v1.970 (+ stage-4 plan docs); beta was v2.065. The branches had diverged at v1.968 (`2dd3b92`).

**How:** merge of `origin/beta` into main (merge commit `3c6d6dd`, mirroring the v1.964 promotion's merge),
then `python3 build.py --bump` on the merged tree: main takes the tree's version line, 2.065 → **2.066**.
Four merge conflicts, all trivial: the VERSION line in `00-core.js` (took beta's 2.065), `docs/HANDOFF.md`
(took beta's live file; the "Now" line updated in the merge), `docs/master-plan.md` and
`docs/todo/chords-layer-todo.md` (kept both sides).

**Main-only content preserved** (the 17 main-only commits since v1.968):
- v1.970 NEXT CHORD picker glow (`48-rolledit.js` `slotHints`/`chordFlow` + `style.css`) — the only code delta
  vs beta in the merged tree; its changed-test passes.
- The stage-4 plan docs in `docs/plan-of-attack.md` (TUNE / CHORD cards, STAYS / RIDES, passing notes by scale
  step), `docs/scale-deal-research-2026-12-20.md`, the SCALE DEAL / HOOK GRAMMAR lane docs, `tools/hookgram/`,
  the master-plan CALL & RESPONSE EDITOR entry, and the per-layer todo updates.
- v1.969's booth RANGE CHECK fix was already on beta as its own commit (`ce5a997`), so the merge converged;
  the fix and its test `booth_range_check_hears_and_yields` are in the tree.

**What main gained:** everything beta shipped since v1.968 — band art q92, FUN FIRST / MUTATE, SCALE DEAL,
HOOK GRAMMAR's ear batch, judged redeal (keys/guitar/strings/bass), the cleanup flag-fold, the UI audit
programme (v2.042–v2.051), song-mode Stages 0–3 (pack fences, B layers, ARP ON TOP), the GROOVE rename,
the TODAY reorder, the test-hardening batch, the three test-drive fix batches, the dig-overwrite fix and
the A/B pattern build (B is a full pattern, born by derivation).

**Gates on the merged tree (before the bump):** Node harness 149/149; changed tests vs origin/beta 1/1
(the NEXT CHORD test); core 55/55; frozen-groove scorecard vs origin/beta **+0.0 on every number** (the
promotion changes no sound — it is beta's tree plus a UI-only glow and docs). Built page spot-check: title
"Groove", the only "Disco Dasco" strings left are the two internal ones the rename deliberately kept
(a vendor wrapper comment and the dev console prefix).
