# Prepared builds — manifests

Five builds, packaged by Knipoog's side on 2026-12-14 after Wim reassigned
the post-cleanup queue to Claude ("Everything after hand off to Claude").
Each entry: patch file, base, files, rebase anchors (symbol/text, never line
numbers), the verification already gathered, and the gates to re-run after
applying.

**Common to all five**

- Every patch contains `src/` + `tests/` only. Built `index.html` / `dist/`
  are deliberately excluded — the source trees' built files sit on older or
  divergent bases; regenerate with `build.py` at publish time (bump once per
  publish, per repo custom).
- Every patch was verified with `git apply --check` against a pristine
  checkout of `a213c24` (v1.820) on 2026-12-14, and the band patch was
  additionally applied in full and compared file-by-file (see its entry).
- Nothing here applies until the cleanup batch lands. The cleanup's data
  split moves code into new files (`44f-patch-data.js`, `20b-hook-data.js`,
  `40b-kit-data.js`, `30b-pack-data.js`, `48a-today-items.js`,
  `46-cards-data.js`), so on the post-cleanup head these patches will NOT
  apply blindly — rebase by the anchors given per build, then re-run that
  build's gates.

---

## 1. Band batch — `band-batch.patch` (1,648,304 bytes)

**Publish order: 1st after the cleanup.**

**Base:** authored and verified on the v1.805 worktree (head `34c232e`), then
rebased onto `a213c24` by Knipoog's side with a 3-way apply so this patch is
against **a213c24**. The rebase was clean except `src/style.css`, where both
sides had appended blocks at end-of-file; resolved as keep-both (the
v1.815/v1.817 blocks from the intervening versions first, then the BAND C
block). Proof the rebase preserved the change set exactly: the rebased
diffstat is identical to the original (+219/−24, same 6 files), and the four
files whose base did not move between v1.805 and v1.820 (`05-band.js`,
`46e-editors-finish.js`, `81-welcome.js`, `shell.html`) are byte-identical
to the verified worktree versions after applying this patch.

**Files touched**

- `src/js/05-band.js` — `headFace()` expression wiring (★ celebration →
  happy, clash shake → wince, nod-off → sleepy) + `buildStage()` sprite
  scene.
- `src/js/46e-editors-finish.js` — finish screen builds the stage scene at
  the finished song's BPM.
- `src/js/81-welcome.js` — welcome stage scene (members walk in in Otto's
  count-in order); standalone welcome ball retired (the ball is in the
  scene).
- `src/shell.html` — `#bandsrc-*` strips swapped to the new bust-framed
  art, `#bandx-*` expression strips added, stage `<img>` refs.
- `src/style.css` — the BAND C block (expressions, stage, count-in).
- `tests/run.py` — new `stage_scene` test.

**Content:** all seven members regenerated bust-framed at one locked scale
(6 playing + 3 expression frames each; ~512 KB of strips embedded, +~120 KB
payload vs current). Sprite scene: empty stage plate + 7 full-body 6-frame
sprite strips as FILES, each member animated on its own tempo-derived
numbers (no lockstep); LIGHT = still.

**⚠ Wim's art verdict on the sprite scene is NOT yet given.** The batch is
built and verified, but the scene's look awaits Wim's verdict before
publishing. Do not publish this batch until he has seen the scene and
approved it.

**Binary assets — the one file-route step.** The 8 stage `.webp` files
(~694 KB total) cannot ride a text patch. They are copied into
`builds/band-assets/` in this handover so they travel with it:

| file | bytes | sha256 (first 12) |
|---|---|---|
| stage-plate.webp | 53,678 | b634acc5de0b |
| stage-drums.webp | 97,884 | 2e6879a3fbe0 |
| stage-bass.webp | 96,388 | b8189c06260d |
| stage-keys.webp | 108,960 | b8a0a20b9d08 |
| stage-chank.webp | 86,744 | 0b197c7c2aa1 |
| stage-hstr.webp | 73,502 | c7ec533c6b29 |
| stage-lead.webp | 70,548 | 76684d18b0e8 |
| stage-perc.webp | 105,954 | f033b8d09d0e |

At publish, these must be added beside `index.html` in the repo root AND in
`dist/` via the **GitHub file route** (the snapshot push is text-only) —
this is the one step in the whole queue that cannot go through the normal
patch/snapshot route.

**Publisher steps NOT in the patch** (still to do at publish time):

- Add the 8 stage files to the SW `FILES` precache list (not done in the
  source worktree — `sw.js` has no stage entries yet).
- Update `tools/band-art/README.md` (the new `bandx-*` ids + the stage
  files; the id→file map and Wim's one-picture-per-layer rule live there).
- Rebuild (`build.py`), bump once.

**Verification already gathered** (on the v1.805 worktree build): new
`stage_scene` test + covering set green (`layer_sheet` incl. icon
assertions, `band_batch_b`, `navigation_fixes`, `walk_all_steps`,
`phone_layout`); welcome fits without scrolling at 844 and 640 heights;
52px face-readability row passes for all seven members.

**Gates to re-run after applying:** build, then `stage_scene`,
`layer_sheet`, `band_batch_b`, `navigation_fixes`, `walk_all_steps`,
`phone_layout`; eyeball the welcome stage and the finish stage at 390×844
and on a short phone before pushing.

**Rebase anchors (post-cleanup):** `headFace()` and `buildStage()` in
`05-band.js`; the `#bandsrc-*` / `#bandx-*` img block in `shell.html`; the
`BAND C` comment header at the end of `style.css`; the `stage_scene` test
registration in `tests/run.py`.

---

## 2. Editor lane builds — `editor-builds.patch` (13,870 bytes)

**Publish order: 2nd after the cleanup.**

**Base:** `a213c24` (v1.820) — this is the diff of the engine clone's
unpushed working tree, so it applies directly.

**Files touched**

- `src/js/56-mine.js` — three fixes: (a) HUM IT scope — it opened the hook
  sheet from the drums/keys writers; it now stays in the writer it was
  tapped in; (b) the writer grid fills the full screen height; (c)
  drums/perc writer shows ALL lanes (it was showing a subset).
- `src/js/58b-tabs.js` — the two TAB picker fixes: single-note height
  weight in `tabPickSingle`, and the chord shift pass in `tabPickChord`
  ranking position first.
- `src/style.css` — writer-grid fill rules.
- `tests/run.py` — new test `editor_hum_scope_and_grid_fill` + TAB
  assertions.

**Measured results (editor lane, verified there):** writer tiles 40px →
144px tall (flex full height); Philly bass TAB median fret 16 → 11; Philly
guitar median fret 14 → 9; Modern guitar TAB output byte-identical (the
fixes only move what was actually high). Covering tests green in the lane,
incl. `export_tabs` and `export_lead_sheet`; regenerated sample TAB PDFs
(v7) were produced and checked there.

**Not Claude's / not in the patch**

- The prototype `tabgen.py` mirror of the TAB fixes lives outside the repo
  and is **already applied on Knipoog's side** — nothing to do. (Standing
  rule from Package A: if the fingering rules ever change again, the app
  file and the prototype must change together, flagged in HANDOFF.)
- The source tree also carries two unpushed `docs/todo/song-mode-todo.md`
  lines (a PDF sheet-music export item — that is Package A scope — and a
  deferred layer-browsing note). They are bookkeeping, deliberately left
  out of this patch; reconcile them at merge time, don't lose them.

**Gates to re-run after applying:** `editor_hum_scope_and_grid_fill`,
`export_tabs`, `export_lead_sheet`, writer neighbours, `phone_layout`.

**Rebase anchors (post-cleanup):** the HUM IT handler and the lane-list
construction in `56-mine.js`; `tabPickSingle` / `tabPickChord` in
`58b-tabs.js` (the cleanup does not split these files; anchors are for
safety if context lines moved).

---

## 3. iPhone session fix — `ios-session-fix.patch` (6,319 bytes)

**Publish order: 3rd after the cleanup.**

**Base:** `a213c24` (v1.820), applies directly.

**Files touched**

- `src/js/40-audio.js` (+12) — new `iosSession(type)` helper
  (feature-detects `navigator.audioSession`, try/catch with `quiet(e)`;
  a silent no-op where the API doesn't exist, so Android/desktop behaviour
  is unchanged) + `ensureAudio()` calls `iosSession('playback')` right
  after the live context is created and resumed. Because `resetAudio()`
  funnels back into `ensureAudio()`, every engine rebuild re-takes the
  playback session.
- `src/js/70-sheets.js` — the mic trap in `micStart` (verified as the
  app's ONLY `getUserMedia` caller; SING and HUM all funnel through it):
  `iosSession('auto')` immediately before the mic ask; `iosSession(
  'playback')` restored in the getUserMedia catch, in a new guard around
  the source-node creation (which also stops the tracks on a throw —
  previously that throw left the stream open), and in `micRec.stop()`
  (which covers user stop, guided-flow cancel, and the 12-second
  auto-stop).
- `tests/run.py` (+35) — new test
  `ios_audio_session_hands_back_for_the_mic` (fake `navigator.audioSession`
  asserts playback at engine start, 'auto' during the ask/take, 'playback'
  restored after refusal and after stop; helper no-ops without the API).

**Why:** on iOS, Safari puts Web Audio on the ambient session, so the
Ring/Silent switch mutes Dasco entirely. `audioSession.type = 'playback'`
(iOS 16.4+) fixes that; holding 'playback' makes WebKit reject
`getUserMedia`, hence the hand-back around every mic capture.

**Verification already gathered:** new test passes; neighbour run 8/9
(new test + hum ×2, vocal ×3, first_start, song_starts, groove_keeps).
The one failure, `hum_cleanup_repairs_tracker_mistakes`, was verified to
fail identically on pristine v1.820 — pre-existing and unrelated (flagged
for the test-hygiene list). No RENDER 50 — no musical/dealt-sound change.

**Gates to re-run after applying:** `python3 tests/run.py ios_audio_session
hum vocal first_start` (plus the song_starts/groove_keeps neighbours).

**Rebase anchors (post-cleanup):** in `40-audio.js`, the helper goes
directly above `function ensureAudio()`, after the `const offFull = …`
line; the call goes inside ensureAudio's live-context branch, immediately
after the `ctx.resume().catch(() => {});` that follows the `new AC(…)`
try/catch. In `70-sheets.js` `micStart`: hand-back after the
`await new Promise(r => setTimeout(r, 350));` line; restores in the
getUserMedia catch, the guarded source-creation block, and in
`micRec.stop()` after `stream.getTracks().forEach(t => t.stop());`.

---

## 4. LIGHT 32 kHz + recent-phone note — `light32-note.patch` (12,545 bytes)

**Publish order: 4th after the cleanup.**

**Base:** `a213c24` (v1.820), applies directly. Comments in the source tree
were written as v1.821; renumber at publish if the slot moved.

**Files touched**

- `src/js/40-audio.js` — `LIGHT_SR` 36000 → **32000** as the shipped
  default; new `LIGHT_SR36` (36000), `lightRate()` and `isLightRate(sr)`.
  The old rate stays reachable through the EXISTING mechanism: `LIGHT_AB`
  (the flag the `light-36k` item flips via `tnLight()`, reset by
  `tnResetAB()`) gains a third state `'old36'`; `ensureAudio` requests
  `lightRate()`.
- `src/js/41-drums.js` — `kitDown()` was hardwired 48k→36k (ratio 3/4,
  17.3 kHz cut) and would have played drums slow/low at 32k; generalised
  to any LIGHT rate (ratio in lowest terms, cut scaled to the same slice
  under Nyquist — 15,378 Hz at 32k), FIR cache now per-rate (`KIT_FIRS`).
  `kitSr()` recognises both LIGHT rates via `isLightRate`.
- `src/js/48b-tonight.js` — TODAY item **`light-32k`** appended (kind
  `light32` → `tnLight(v ? 'new' : 'old36')`, sides named '32 KHZ'/'36
  KHZ', seed 4702, pack philly; same seed-deal groove both sides, only the
  rate differs). Queue 50 → 51 items, active count unchanged at 41.
  **`light-36k` is retired in this patch** (`off: 'retired'`, ratings/code
  preserved) — deliberate: with 32k shipped, its NEW side would silently
  have become the 32k rate and Wim would have been rating a change the
  item does not name. One line un-retires it.
- `src/js/70-sheets.js` — `perfRun`'s rate mapping uses `isLightRate`;
  and the SETTINGS › PHONE AUDIO caption directly under the ENGINE row,
  exact text: "Runs best on a recent phone. On older phones Dasco switches
  to its lighter sound by itself." (Caption styling, no new controls, no
  button changed → no `SGT_HINTS` change; `sgt_hints` was run anyway and
  passes.)

**Verification already gathered**

- RENDER 50 (pinned Node harness): note plans **byte-identical** to
  pristine v1.820 (0/50 grooves differ). Stated plainly: this batch DOES
  change LIGHT's rendered sample rate on purpose — that is the change
  gated behind `light-32k`. No dealt/generated note, card, or RICH/export
  behaviour changes.
- Kit conversion (app's own code, headless Chromium): generalised
  `kitDown` at 36k is **sample-exact** vs pristine v1.820 (max abs diff
  0.0). At 32k, closed + open hat band energies track the 36k conversion
  within 0.85 dB in every band 4–14 kHz; the only large divergence is
  14–16 kHz — the 32k Nyquist edge itself, the trade Wim's blind pair
  already judged — not a conversion defect. `KIT_AIR` 0.065 kept
  unchanged for both rates.
- perfRender (paris groove, LIGHT, interleaved ABBA medians): 466.5 ms/s
  @36k → 415.4 ms/s @32k = **−11.0%** (−51 ms/s). Box-indicative only —
  Wim's phone PERF sheet after publish is the deciding instrument.
- Tests: 10/13 neighbours pass (incl. `today_listening_sheet` updated to
  51 ids, `today_ab_changes_only_the_judged_part`, `today_blind_pick`,
  `settings_survive_a_reload`, `every_setting_is_saved_or_session`,
  `first_start_and_autosave`, `phone_layout`,
  `lufs_readout_measures_known_signals`, `limiter_ceiling`,
  `walk_all_steps`). Failures all pre-existing/environmental, none from
  this batch: `today_ratings_migration` fails identically on pristine
  v1.820 (stale '1/36 rated' expectation — cleanup-sweep candidate);
  `load_and_stutters_per_engine` is on the known timing-dependent list
  and tripped wall-clock thresholds under box contention.

**Gates to re-run after applying:** `today_listening_sheet`,
`today_ab_changes_only_the_judged_part`, `today_blind_pick`, `sgt_hints`,
settings neighbours, `first_start_and_autosave`, `phone_layout`,
`lufs_readout_measures_known_signals`, `limiter_ceiling`,
`walk_all_steps`; RENDER 50 diff-0.

**Rebase anchors (post-cleanup):** in `40-audio.js` the `LIGHT_SR` block
sits directly after `latWatch()` and before `offFull`; `kitSr`/`kitDown`
sit at the top of `41-drums.js`, right after `kitName` (they are code and
stay in `41-drums.js` when `40b-kit-data.js` splits out); the cleanup
moves TODAY items to `48a-today-items.js` — `light-32k` appends after
`bclose-modern`, the `light-36k` retirement lands on the same item
wherever it now lives, `tnLight`/`tnApply`/`tnPlay` stay in the tonight
sheet file; the SETTINGS caption anchors on `row(lab('ENGINE'), eng),` in
`setSheet()`; `today_listening_sheet`'s `want_ids` list tail in
`tests/run.py`.

---

## 5. Storage persist one-liner — `persist-one-liner.patch` (689 bytes)

**Publish order: rides with any batch above (no dedicated version).**

**Base:** `a213c24` (v1.820), applies directly. Generated from the patch
text Wim approved in the file-management lane on 2026-12-14 ("do the one
line that tells Android don't delete this") — scope is ONLY this line: no
folder, no storage panel.

**File touched:** `src/js/80-main.js` — at boot, immediately after the
service-worker registration try/catch (the app's other "keep this app"
code, in the boot sequence just after `wire();`):

```js
/* STORAGE: ask the browser to keep Dasco's loops and vocals (IndexedDB) instead of
   clearing them when the phone runs low on space. Granted silently for an installed app. */
try {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
} catch (e) {
  quiet(e);
}
```

**Why:** loops/vocals live in IndexedDB and grooves in localStorage with
no `storage.persist()` call anywhere — quota is not the constraint,
eviction / clear-data is the risk.

**Verification at ship time:** boot with `navigator.storage` absent still
starts (feature detection); with it present, `persist()` is called once.
On Wim's phone after ship: no visible change expected — Chrome grants
persistence silently for an installed/high-engagement app; if it refuses,
the app behaves exactly as today. Actual eviction behaviour is not
testable (only Android decides, under real storage pressure).

**Rebase anchor (post-cleanup):** the `navigator.serviceWorker.register(
'sw.js')` block in `80-main.js`; insert after its closing brace.
