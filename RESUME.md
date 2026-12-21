# RESUME — UI audit fix programme, Group 8: Phase 6 (note writers as a page mode)

Lane started 2026-12-21 ~22:15 CET. Branch work/phase6-writers in this worktree.
Base: fetched beta head da5a595 = beta v2.048 (fetched explicitly 2026-12-21).
Source: ~/workspace/dascopriv-ui-audit/ui-audit-2026-12-21.md, Phase 6 section +
"Pattern editors: one look with the rest of the app" (§300) + §17/§18 + wide layout.
Tracker: ~/workspace/dascopriv-ui-audit/FIX-PROGRAMME.md (Groups 1–7 DONE).

NOTE: local audit-doc copy is AHEAD of the Dascopriv remote (carries Groups 5–7).
Doc update bases on the LOCAL copy; push attempted ONCE at the end; if the
approval times out, the local copy stays the record.

## Scope (Phase 6 bullets only)
1. Writer opens inside the layer page: step strip + Sgt. Groove stay at top;
   the middle swaps knobs for pads.
2. One roll component for tweak pages and writers: 4-bar overview + chord names.
3. One tab component: LOAD CARD / MY CARDS / WRITE become normal pill tabs.
4. One bottom bar: UNDO · SOLO · TOOLS · KNOBS · NEXT ▸. REDO, MAGIC, DICE → TOOLS.
5. Help line → Sgt. Groove bubble; status line one line in the app font.
6. Sound picker becomes the normal SOUND ▾ in its fixed spot.
7. Toasts get one fixed spot above the bottom bar.
8. Landscape: writer and knobs side by side.
Files named: src/js/56-mine.js, 56b-keypad.js, 46c-walk-screen.js, style.css.
DONE WHEN: knobs→notes keeps top and bottom of the screen exactly where they were.
CHECK: mine_one_way_on_every_layer, mine_writes_what_the_cards_play,
hunt_fix_editor_copy_identity.

## Constraints
- No sound change: scorecard +0.0 vs v2.048 (base da5a595, not the stale ref).
- Written notes mean exactly what they meant (the three named tests prove it).
- No screen gains scrolling at 390×844 or 360×640: tools/ui-audit/audit.py on
  writer/tweak states; also measure Group 4's flagged tweak-chip clip at 360×640.
- Group 5's editor fixes must survive (play-along readout, OTHER WAY, ACCENT in
  TOOLS, bright ■ STOP, picture ≥100px at 360×640).
- Stored state (layer/page) migrates deliberately — record what was done.
- If a sub-item needs a sound/data-model change: stop on that sub-item, flag it,
  ship the rest.

## Design (mapped 2026-12-21)
- mineSheet(p, tab) becomes the page-mode entry: hides any sheet raw, sets the
  walk step to p, sets S.mineMode = p (new SESSION_KEY), blanks #wknobs
  dataset.k, refreshWalk(). All 60+ internal redraw calls funnel through it.
- refreshWalkNow: MM = S.mineMode === current part → T forced, drawMine()
  builds .minepage.minebox inside #wknobs (head: card name + ✏ MINE tag +
  SOUND ▾ → sndSheet(p,false,back); pill tabs in .ktabs; then
  mineLib/mineMy/mineWrite into the same wrap). dataset.k key covers
  tab/kpGrid/mineLive/mineArp/mineNew/KP_STEP; mineSheet blanks it to force.
- One bar: #wbot in mine mode = UNDO (MINE_BAR.undo) · SOLO (#wdice, syncs
  S.mineSolo) · TOOLS (#wmtools, new shell button → MINE_BAR.tools) · KNOBS
  (#wedit relabelled → MINE_BAR.done) · NEXT ▸ (#wnext, unchanged; goStep
  hook exits or follows). MINE_BAR is a module-level registration set by each
  writer render; lib/own register undo=mineUndoAct, done=wTweak+closeSheet.
- Writers drop their own foot rows: pitched (TOOLS·DONE — TOOLS sheet loses
  its sndRow, sound is the head's), drums (UNDO·REDO·⋯·DONE — REDO moves
  into kpMoreSheet; ▦ GRID toggle joins the jobs row; sndRow's sound/solo
  leave, IDEAS row stays in tap-grid mode), stroke/chord (UNDO·MAGIC·⋯·DONE
  — MAGIC moves into kpMoreSheet; chord's blind ‹ › sound stepper goes, the
  head SOUND ▾ replaces it). Grid writer: bottom() loses DONE + 🔊 SOUND
  (bar/head cover them), BAR row loses UNDO (bar carries it); arp footer
  loses UNDO/DONE (bar), keeps ✎ WRITE NOTES. Start-chooser loses its DONE
  row (bar KNOBS exits). Lib/own footers lose UNDO/DONE (bar), keep pager.
- closeSheet gate: if the sheet was actually open over the page, closing it
  keeps the writing session (no mineClosed); if the sheet was already hidden,
  closeSheet is the writer exit it always was (mineClosed + mode off). This
  keeps hunt_fix's closeSheet-after-START-FROM semantics identical.
- goStep hook: leaving the mine part tidies via mineClosed; if the new step
  is another MINE part, MINE_FOLLOW re-opens the same tab there (the old
  jump faces' behaviour, now on the strip).
- Toast: the body:has(.kppic) top hacks go; #walk[data-mine] seats #toast
  above #wbot (value measured from screenshots).
- CSS: #box.minebox → .minebox (22 rules); #sheet .box <writer-token> rules
  get parallel .minepage selectors (script); kpGrowPic measures
  closest('.minebox').
- Roll bullet: NOT a painter swap — drawRoll carries hold-to-lock + ROLLV
  geometry + feel/sample painters; replacing it is a behaviour change outside
  the frame work. What ships: the writer picture is the page's 4-bar overview
  with chord names in the same slot the tweak roll occupied, and its labels
  move to the app font (Barlow Condensed) like the tweak roll's. Flagged in
  the doc as the one partial item.
- Landscape side-by-side: attempted last, time-boxed; flag if it fights.

## Baseline (pristine v2.048, this VM)
- mine_one_way_on_every_layer PASS, mine_writes_what_the_cards_play PASS,
  hunt_fix_editor_copy_identity FAIL at base (bass copy diffs on 6 dealt
  cards; deal-dependent — compare like-for-like after the change).

## Progress
- [x] Worktree + base confirmed (da5a595, v2.048); doc sections read.
- [x] Map writer/keypad/walk code vs tree; design above; baseline tests run.
- [ ] Implement.
- [ ] Gates: core, 3 named tests, sgt_hints, scorecard, audit.py, screenshots.
- [ ] Publish beta (merge + build.py --bump + push), verify remote.
- [ ] Dascopriv doc update (local copy; push once), tracker DONE.
