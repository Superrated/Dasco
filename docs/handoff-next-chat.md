# Handoff for the next agent (2026-12-23, main v2.101)

Read in this order: `CLAUDE.md`, this file, `docs/HANDOFF.md`. Everything is pushed; no half-finished work, no open branches.
The app is called **Groove** on screen (repo: Dasco).

## State

- **main v2.101 is live** and has everything (Wim: "continue working on main"). GitHub: green, the old reds are in `tests/known-reds.txt`.
- beta (/beta/) stands at the same commit and is not used for now. It has its own phone storage: grooves saved there are not in the main app
  (BACKUP there, restore here).

## What comes next (Wim's own order)

0. **NOW (2026-12-23): the UI in order.** Wim: "Then we will go over each screen. Lets simplify without nerfing too much"; his ear tests wait.
   v2.080 did pop-ups (all at the bottom; DONE / CLOSE / CANCEL rule in `sheet()`, 70-sheets.js), long mixer sliders, and the MINE library
   (cards were unreachable behind its arrows). v2.082: THE CARDS (short lines `cardSay`, 46a-cards.js; all 11 steps in view, BAND button gone, LAYERS opens from the big face)
   and the band's drawings restored (`tools/band-art/restore.py`: the background removal had eaten the black; nothing is redrawn, and the rule
   "never code-drawn" in band-batch-b.md stands). v2.082: the portraits now come out of the full-body stage figures (`tools/band-art/portraits.py`, after restore.py). v2.084: the four step icons (`tools/band-art/icons.py`) and a looser stage (`STAGE_LAYOUT`, 05-band.js). v2.085: the silent phone test at first start (`70e-phone-test.js`, the quality half of package C; the latency half is not built).
   His A56 on v2.086 (PERF TEST): RICH 838, LIGHT 418, PEAK 854, 0 stutters, 0 stalls, one 460 ms freeze when 7 cards are tapped in a second. The lines
   900 / 850 stand; a second phone is still wanted. The tweak page is done (v2.090). Next, screen by screen; the tile editor is done (v2.091: four tabs, `BS_DOORS`, every text whole, test `tile_editor_texts_fit`); done in v2.102:
   small text (0% of a tweak page under 12px, was 43%) and HUM (one big button, tools after a take; the reader rewritten, `tools/hum-bench/`).
   HUM left: his own voice on his A56 is the judge; words of the arrows are EARLIER / LATER (a 16th) / LOWER / HIGHER.
   SAMPLE IT (v2.093, `49i-basics-flips.js`): tabs LOOP / FLIPS / TWEAK (v2.097: a card tapped twice opens TWEAK: its pieces, OTHER PIECES, five knobs, UNDO; the rest behind ⋯; the 3 loops are waves with one word). LOOP = pitch, the loop's BPM, PLAYS (2 bars to 1 beat + PIECE), EQ CUT, TIMESTRETCH.
   FLIPS = four dealt cards (`FLIP_CARDS`, one per family), `flipBest` picks of 30 orders by chords + kick (`FLIPBEST_OFF`). The 3 cuts have PLAYS too; timing behind FIX TIMING.
   v2.095 after a test with real records (`tools/sampler-bench/`): new tempo finder (`TEMPO_OLD`), bar line from chord changes (`HALF_BIAS`), a key shift costs
   something per half step (`shiftCost`: a vocal went up 5 for nothing), flip cards retuned and level (`db`), VINYL SPEED takes IN KEY off, PITCH steps fit the chords, STOP stops the loop (`smpHush`).
   v2.096 the flip cards play to the chords: `FLIP_MAKE` picks the pieces for the four bars (chord fit, kick on kick, snare on snare); check with `tools/sampler-bench/cards.mjs`. Wim: "Don't over complicate though".
   v2.099: the loop's card belongs to pattern A / B (`slotGo`, `smpView2`, 49i); B's pages now include SAMPLE IT. DERIVE / DEAL NEW B never come back empty (`pbBirthAny`; the loop
   is off while a birth listens). Grooves are stored packed (`discodasco_crate2`, lz-string, 46f-grooves.js; always go through `crateList` / `crateWrite`). LUFS display eased.
   v2.100 after 117 real digs (`tools/sampler-bench/dig.py`): the music crates dig in the netlabels and Jamendo only (`DIGOPEN_OLD`): no audiobooks, no chart hits marked free; a beat first.
   Wim's answers: no pads, cutting on the hits maybe later, stem separation: offered a test page (Demucs in the browser, ~84 MB) to hear on his phone.

   **FINAL REFINEMENT PASS, layer by layer (Wim, 2026-12-23): he asks "rate this layer", gets scores + a ranked list, says go.** Layer 1 STYLE is done
   (v2.103, `46k-style-step.js`): guide chords under the drums on that step only (`guideStep`, live only), your tempo / key / scale stays when a style is
   tapped (`S.bpmMine`, `S.keyMine`; the bubble's button lets go), UNDO in BACK's seat, TAP tempo, six scales with full names (`scaleChips`, also in
   KEY & TEMPO), sour-chord guard on a style tap, and a style tapped while a new groove's kits render no longer leaves the band silent (`kitGateNow`).
   Next: DRUMS.

1. (The old failing tests: all 30 done, v2.091. `tests/known-reds.txt` holds only six coin flips on random deals.) Some of the last 15 hid real faults:
   the ANCHOR row was gone on phones of 640-700 px, a PLAY IN hint pointed nowhere, and an unedited copy did not play the same notes as its card.
   A copy now plays the original card (`X.src`, `ownCopy`, 56-mine.js) until the first edit.
   v2.092: GitHub's "new failure" there was real: ONE LOOK's copy lost bar 2, six more cards lost it at the first edit. Test `every_hook_card_copies_whole`.
   Still random now and then (also before this change): `editor_rerate_fixes`
   (a sus chord gives two keys named 4 on the strings writer: same family as the 6/9 point below).
2. (Main publish: done, v2.086.)
3. **His ear:** the TODAY queue (`TODAY_NOW`, 48a-today-items.js). Newest: `hookair-f169-live`, `hookair-f158-italo`. When he exports ratings:
   save them in `docs/listening/`, act on them, park the items.
4. Small open points, mentioned to him or seen, not asked for:
   - PHRYGIAN: only 39% of its progressions contain the note that makes it phrygian. Idea: a few cards of its own.
   - A 6/9 chord gives two identical keys on the pitched writers (6 and 7 show the same note).

## Harmony and screens (v2.089, v2.090, Wim: "Fix all", 2026-12-23)

- **Chords before bass** (`WALK`, 46a-cards.js). TODAY items dealt from a seed keep the old order (`WALKORD_OLD`).
- **Two chords in a bar**: `S.half[slot]`, chosen in the chord sheet (SPLIT THIS BAR / JOIN). Use `slotAtS(bar, bs)`, not `slotAt(bar)`, for "the chord at this
  step". Old `S.split` still plays; `halfOwn()` converts it. CHORD LASTS = 1 or 2 bars.
- **The home anchor**: staying parts hang on the key (`ancCi` for the hook, `holdCi` for the rest). `S.ancV` 2 = new grooves; without it slot 1, as saved.
- **The long rub** (`seamRub`, `heldAvoid`, 00-core.js): a held colour note gives way to what another part holds. Clashing grooves 51 -> 23 of 450.
- **Tweak pages**: knob names 13 px, the value shows while you turn; MORE on the chords' and hook's PATTERN (`chipsMore`), his yes to the plan replaces
  "every chip in sight" of 14 Dec; KEY button on the chords step; BASS ⇅ RIDES only on the bass step.
- The build stops when one function name is defined in two files. PERF TEST's RAPID freeze was the test's own dealing. The slow buffer expires (`latFallback`).
- Open: on one seeded groove 2 of 20 ARP TOP starts sit on a string note's tail; a copied bass card can still differ from the card in 1-5 of ~50 notes.
- Waits for his ear: `anckey-f104-italo`, `anckey-f139-live`, `seamrub-f155-italo`, and 18 items that never showed before.

His A56 on v2.088: RICH 672 (838 on v2.086), PEAK 696 (854), LIGHT 393 (418), 0 stutters.

## Performance (v2.088)

He saw it on his own PERF sheet. Same machine, RICH ms/s: v1.820 337, v1.964 381, v2.066 407, v2.087 404; song peak 329 -> 417. Not one cause: 2x oversampling on
the bass bite and the tape (he had rated it "same"), HOOK FILTER 2, the chord bed (THE GLUE), a few more desk filters. v2.088 won back about half or more without
changing the sound: the hook ladder in one pass (bit-identical on all 75 patches), one ladder for patches without spread, oversampling only in exports,
the desk's filters k-rate on RICH. `tools/lab/worklet-cost.mjs` (in quickcheck push) now warns when the synths get over 6 % heavier.
Left: the chord bed costs about 10 of 150 in the synths; idle desk about 200 of 360 here. His next PERF sheet is the judge.

## How Wim works

- Phone only, short messages with typos, often a screenshot with a red circle. Work out what the circle touches before you act.
- He is not a developer: say what he sees and hears, no code words. Lead with the result, keep it short.
- He sends the next wish while you work: finish or fold it in, and answer every question he asked.
- A question gets a measured answer and a recommendation. Taste (what goes, what stays) is his: propose a ranked list, wait for his yes.
- Publish to main without asking, +.001 each time. Show a picture of a changed screen at 360x702.
- Settled, do not bring back: hold gestures, scrolling, SAVE MY SOUND, DOUBLED and OVER CHORDS buttons, step arrows and counter, a second dice.
  The drums keep their eight knobs on MAIN.

## Traps that cost time

- **His app window is about 360x702.** Many short-phone rules stop at `max-height: 700px` (or 720). A screen that fits 640 and 844 can be broken
  on his. Check 702 every time: `tools/ui-walk/` (README there).
- `git fetch` updates only main here. Use `git fetch -q origin beta:refs/remotes/origin/beta`, else origin/beta looks stale.
- `python3 build.py` for local tests, `python3 build.py --beta` before a beta commit; `--bump` is for main, on beta set `VERSION` in 00-core.js by hand.
- Removing or moving a button: hints (`SGT_HINTS`, `BAND_HINTS`, 46i-hints.js), `mutate.test.mjs` (knob lists per page) and tests that look
  for it on its old page (`knob_value_mapping`, `tweak_page_honesty_batch`, `one_dice_tweak`).
- `STR_GROUPS` looks like a screen list but weighs the string deal (`strBaseW`).
- Drum pads react to pointer events, not to `.click()`: dispatch pointerdown + pointerup + click in tests.
- A hook dealt in a test can be an arp or a scale-note card, which open another writer: use a fixed hook (`mineStart('lead', false)`).
- `mi-worklet.js` changes: prove the voices are unchanged at rest with `node tools/lab/voice-diff.mjs <old worklet>`.
- `record_fit_redeal_today_items` (harness) fails now and then in a full run and passes 6 of 6 alone: a random deal, not yet traced.
- `tools/lab/parity.py` reads 10/24, on old main (v2.066) too: Node plays about 16 chord notes per groove that Chrome does not (the glue bed?). It was
  23/24 on v1.964, so the Node scorecard may judge chords the app does not play. Worth a look before trusting its `keys` line.

## The reds

The list the machine reads is `tests/known-reds.txt` (GitHub is green when nothing outside it fails); the groups below are for whoever fixes them.

**Local only:** `mine_writes_what_the_cards_play` (`bassSel`, 🔊 ACCENT) fails on this kind of cloud machine (font width) and passes on GitHub.
**Coin flips on random deals:** `stage2_talk_fed_per_section`, `no_strong_beat_clashes`, `honesty2_deals`, `sustain_match_deals_sustaining_sounds`,
`wrongness_mute_isolation` (failed 6 of 6 locally on 2026-12-23, on the version before too: look at it first), `fit_report_only_never_moves_a_note`.

**The 29 in CI's full suite on v2.079.** The groups are a first reading of the error lines, not a diagnosis; check each on its own. None is new
since v2.070.

- *Stops on a button or element that is not there* ("reading 'click'" / 'getBoundingClientRect'), most likely tests of screens that changed:
  `anchor_marks_match_the_engine`, `auto_pin`, `calm_hook_editor`, `chord_keypad`, `drum_editor_transport_and_jump`, `drum_tap_grid`,
  `editor_hum_scope_and_grid_fill`, `editor_keypad_v2`, `layer_browsing_faces`, `pitched_keypad_topbar_and_sound_list`,
  `play_in_colours_length`, `strings_marks_creep_and_runup`.
- *Expects an older layout or wording:* `dig_ahead_variety_and_stash`, `editor_rerate_fixes`, `keypad_sus_fifth_and_toast`, `layout_four_phones`
  (wants 44px targets where the 360x640 rows are smaller), `mine_one_way_on_every_layer`, `modes_mixer_library`, `song_master_finish`,
  `toast_clears_the_face_row`.
- *The TODAY queue:* `hunt_fix_retired_sheet_items`, `today_queue_reset`, `today_snap_guard` (`seed.map is not a function`).
- *Could be a real fault in the music, look before you touch the test:* `arranger_articulation_marks`, `engine_conflicts_fixed` (the BREAK's roll),
  `engine_conflicts2_fixed` (FOLLOW OFF rewrote a written note), `hunt_fix_editor_copy_identity`, `variation_levels_assign_and_escalate`,
  `wrongness_hooktrue_arch`.

## First ten minutes

```
git fetch -q origin beta:refs/remotes/origin/beta && git status -sb
python3 build.py && node tools/harness/run.mjs | tail -1        # expect 150/150
python3 tests/run.py auto_pin calm_hook_editor                   # two of the old reds, to see how they fail
python3 tools/ui-walk/writers.py                                 # what his phone shows
```
