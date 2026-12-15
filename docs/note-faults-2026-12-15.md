# Note faults: why parts sound wrong against each other (Claude, 2026-12-15, v1.857)

For Muse. Assessment and measurement only: no app code changed, nothing published, no version bump.
Question from Wim: why do different parts sound wrong with each other, note-wise? Find simple faults first.
Scripts are in `tools/note-faults/` (headless Chrome at `/usr/bin/google-chrome`, built `dist/`, one port each).

## Ranked findings (main app unless marked)

### 1. Chord colours take the keys and guitar out of the key. The biggest core fault
- `colourIntervals(ci, col)` (`src/js/00-core.js:457`) builds each colour from **fixed intervals** that ignore the
  chord's quality and the scale. `keysChord` uses it, and since v1.737 `gtrFrag` (`42-voices.js:256`) does too.
  - `quartal` = `[5,10,15,20]` (4, ♭7, ♭3, ♭6) on any chord. On a major chord: ♭3 against 3, ♭7 against maj7.
  - `six` always adds a major 6 (9); `thirteen` and `six` a major 9 (14). Out of key in aeolian (♭6) and phrygian (♭2).
  - `sus` gives a half-step rub against a chord tone on most chords.
- Arithmetic over every in-key chord in every SCALES mode (`col.py`), the share of chords where the colour adds an
  out-of-key note / a note a half step above a chord tone:
  seven, spread, triad 0% / 0% · nine 12% / 2% · thirteen 35% / 2% · six 45% / 2% · sus 37% / 57% · sus2 30% / 0% ·
  quartal 67% / 90%.
- Dealt keys colours (300 deals): thirteen 86, six 62, sus 54, nine 52, triad 33, seven 13. So about 85% of dealt
  keys cards get a colour that can leave the key.
- 20 dealt grooves (`core.py`), each note against the chord sounding: keys 10.2% and guitar 8.1% of notes are out of
  key, almost none of them chord tones; 13 of 20 grooves affected. Strings 0.7%, hook 3.2%, bass 5.4% (bass 1.0% on beats).
- Example (`chk.py`): A harmonic minor, colour quartal, chord Am(maj7) A C E G♯: keys play A D G C (G natural against
  G♯), guitar C D F. In an E-major groove the chord table said Emaj7, keys played E7, guitar an Em shape.
- This explains why "chank + keys lead the cross-rubs" in every sweep.
- Fix direction: build each colour from the chord's own 3rd and 7th (`CH[ci].t`), and snap any added note into
  SCALE, falling back to a chord tone. `seven`/`spread`/`triad` already do this and are 100% clean. Needs a TODAY A/B
  (flag e.g. `COLOUR_OLD`).

### 2. The passing chord moves only the keys
- `setCi` (`50-sequencer.js:925`): from step 12 (or 14 for 'e'/'u'), only the keys read `x.kci`, a chord a half step
  from the next one. Since v1.182 bass, hook and guitar stay on the current chord, so the keys clash with the whole
  band on every chord change.
- Dealt on about 30% of stab keys cards (`46a-cards.js:968`).
- Same saved song, passing as dealt vs off (`pass.py`): 7.3% → 1.2% semitone clashes (song A), 14.6% → 11.9%
  (song B), 1.9% → 2.0% (song C). Keys out-of-key share is 18.6% with passing on vs 4.3% off.
- Fix direction: retire it, or move the whole band (the original design).

### 3. The pattern editors change what a card plays (START FROM WHAT I HAVE)
- `edcopy.py`: deal a card, render its played notes, copy it into the editor with START FROM WHAT I HAVE, render again.
  - Bass: 5 of 6 cards changed (EVOLVING 1 lost 12 of 37 notes; OCTAVE DISCO 12 8 of 53).
  - Hook: 4 of 6 changed. GROWN 27 → 135 notes; SHADOW GLOW 50 → 98; FUNKY MELODY 43 of 58; OPEN WINDOW 27 of 48.
  - Strings: 3 of 3 changed (HIGH HELD NOTE 17 of 45; PEDAL + PICKUPS 25 of 74; TREMOLO ANSWER 13 of 104).
  - Keys and guitar: not reached (the run was stopped).
- Control (`edctrl.py`, the same restore and render without the editor): 0 notes changed on 4 of 4 cards.
- **Whole-library sweep** (`editor_copy_all.py`, notes planned with schedStep + MREC, 8 bars; cards that plan
  differently twice without the editor are left out):
  | part | cards changed | notes changed | worst |
  |---|---|---|---|
  | bass | 32 of 40 | 8.4% | TIGHT FUNK 16 12/60, STRUT GROOVE 13 10/48 (octave jumps on 6 cards, other wrong notes on 17, missing notes on 19) |
  | hook | 22 of 34 | 43.8% | GROWN 64 changes on 22 notes, MOTIF FOUR 80 changes on 36 notes, SWELL LINE 10/10 |
  | strings | 27 of 37 | 24.5% | COUNTER MELODY 16/17, GLIDING PAD 8/10, TRILL 160/208 |
  | keys | 19 of 19 | 45.2% | MIDNIGHT DRIVE 66/80, CHURCH STEPS 62/81 (22 of 41 keys cards also vary without the editor) |
  | guitar | 16 of 29 | 8.3% | GALLOP 52/222, ON THE AND 48/161 |
  **Why** (`editor_copy_why.py`: card events vs copied events, plus the original events with only `fix:true` added):
  1. The copy drops card markers: bass `dn:1` (octave down → the copy jumps up an octave, STRUT GROOVE 15),
     `slide`, hook `pi`/`nf`; approach `ap:"0"` becomes `ap:"l"`; soft notes v 0.5 become 0.78.
  2. The copy re-spells hook notes: every note gains `wc` (written-over chord, so it keeps the pitch of the chord it
     was copied on instead of following) and `h:1`; GROWN changes 70 of 72 notes from this alone (fix flag alone: 0).
     FRENCH STAIRS is written with different degrees (c 5 → 7).
  3. `fix:true` notes skip dealer adjustments (octave placement 50-sequencer.js:2369, CF2 2756, etc.): the original
     events with only `fix:true` added change FUNKY MELODY 28/36, OFFBEAT HOUSE 4 7/50, DUB HOLD 7 6/52.
  Fix direction: the copy keeps every card field and adds no pitch-changing field; a copied card plays through the
  card path until the user edits a note (e.g. mark copied notes `fromCard` instead of `fix`).
  MOTIF FOUR is the card `hook_scale_notes_become_keys` claims plays the same pitches: it compares pitch classes via
  rollNotes, not the planned notes. A fix is proven when this sweep reports 0 changed cards.
- The existing editor tests pass because each checks one card, pitch class only, via `rollNotes`, not the played sound.
- Suspects: the v1.833 scale-notes-to-keys conversion (`mineScaleToKeys`), v1.845 write-out, v1.846 AUTO ⚓ and v1.848
  written-over on copied notes.

### 4. Song-mode repeats move user-written notes
- `sibEvent` (`50-sequencer.js:744`) skips `anch`/`ap`/`ghost` but not `fix`/`lock`, which the rest of the engine
  uses to mark notes the user wrote.
- `sib.py`: over 8 repeat visits, about 41% of fix/lock bass notes and 44% of fix lead notes moved one step; anchored notes 0%.
- Fix direction: one shared `mayAlter(e)` check used by every transform.

### 5. ⚓ pinned notes are never checked against later chords (by design, unguarded)
- `hookPitchOf`: `if (e.anch) return autoW(...)`. A pinned note keeps its pitch over every chord, with no rub check.
  AUTO ⚓ (`autoPin`) does resolve rubs.
- Since v1.833 every scale-note hook opened in the editor (MOTIF FOUR, ONE NOTE, older hooks) becomes all-pinned.
- Not yet measured: how often pinned notes actually clash.

### 6. The sub-bass layer on slides (voices)
- `subNote` (`42-voices.js:73`): on a slide the sub sine glides with `setTargetAtTime(f, t, 0.03)`, about 100 ms to
  arrive, while the worklet bass arrives in about 30 ms. On 16th notes the sub is flat for most of the note
  (measured 2 semitones low at 20 ms, 0.5 at 60 ms).
- The sub drops notes at 50 and above by an octave (`m < 50 ? m : m - 12`), so a slide across 50 makes the sub glide
  the opposite way to the bass.
- Otherwise note-to-pitch is correct: 113 bass and 33 hook notes on pitch across 4 grooves (`pitch.py` + `pan.py`).

### 7. Dev and listening tools only
- `turn_seam_item` fails (reproducible): its bed lands on a bar where the bar-8 turn does not fire (`flBar` is
  `hash01(bar)`-seeded and fires on 62–72% of 8-bar ends), so OLD vs FIXED are identical. Check whether the TODAY
  item `turn-seam` plays identical sides; if so its rating is noise.
- Full suite on v1.857 with system Chrome: 111 of 131 passed. Failing: `turn_seam_item`, `hook_stay_riff_default`,
  `followup_rules` (bed progression `[5,7,0,0]`), `today_ab_changes_only_the_judged_part`,
  `today_ab_v1825_stay_batch`, `perf_layer_accents`, `no_strong_beat_clashes` (flaky: 1 of 4 runs), and the UI,
  hum and editor tests `magic_button_varies_written_notes` and `editor_hum_scope_and_grid_fill` (MAGIC and HUM IT
  moved behind 🧰 TOOLS in v1.856; probably stale), `hum_cleanup_repairs_tracker_mistakes`,
  `toast_clears_the_face_row`, `sample_it_cuts_and_chops`, `hook_dials_reach_every_hook`, `house_bounce_dodges_kick`,
  `hook_space_fit_grown`, `card_tags_are_explicit`, `batch4_sound_shape`. Confirm on a machine with Playwright's
  own Chromium.

### 8. Pinned TODAY/test beds no longer reproduce (listening tools)
- `TN_CACHE` (`48b-tonight.js:273`) keeps an item's dealt groove for ONE session, in memory only; its own comment says
  the deal reads state outside `S`. So each app session can deal an item differently, despite its pinned seed.
- The same drift explains a cluster of test failures: `followup_rules` (bench bed `[5,7,0,0]`, expected
  `[0,5,0,7]`), `perf_layer_accents` and `turn_seam_item` (same bench bed), `batch4_sound_shape` (pinned kgate item),
  `today_ab_changes_only_the_judged_part`, `today_ab_v1825_stay_batch`.
- Consequence: some TODAY A/Bs may compare grooves other than the ones they were built for, and a rating can be
  noise (turn-seam). Fix direction: persist the item snapshot (localStorage, keyed by item id + version), or make
  dealing depend only on the seed.

## Failing-test triage (v1.857, 20 of 131; system Chrome)
| Test | Verdict | Why |
|---|---|---|
| `magic_button_varies_written_notes`, `editor_hum_scope_and_grid_fill`, `auto_pin` | stale | v1.856 calm hook editor moved MAGIC, HUM IT and the AUTO ⚓ sound row behind 🧰 TOOLS; tests still look on the front |
| `toast_clears_the_face_row` | probably stale | first check fails (keypad not open in the test's flow) after the v1.856 rework; the toast position itself is untested |
| `house_bounce_dodges_kick` | stale | library has 10 bounce lines, test expects 8; on-kick share 8/301 = 2.7% is within its 5% |
| `followup_rules`, `perf_layer_accents`, `turn_seam_item`, `batch4_sound_shape`, `today_ab_changes_only_the_judged_part`, `today_ab_v1825_stay_batch` | real (tool) | finding 8: pinned beds and items no longer reproduce |
| `wrongness_mute_isolation` | real | muting the strings changes the keys' pitches (a mute-coupled read the wrongness fix missed) |
| `editor_rerate_fixes` | real, minor | strings keypad showed keys `R 2 4 4 5 6 7`: two 4s and no 3 on the dealt chord (sus-4 relabel); confusing even if intended |
| `card_tags_are_explicit` | probably real | strings and chord ("vibe") library cards lack explicit dealer tags (`strTags`, `vibeTags` false) |
| `hook_dials_reach_every_hook` | real, minor | VARY changes nothing on ONE NOTE STAB |
| `hook_stay_riff_default`, `hook_space_fit_grown` | borderline | 4 vs ≥5 diffs; GROWN in 19 vs ≥20 of 25 deals: thresholds on unrepeatable deals |
| `no_strong_beat_clashes` | flaky | unseeded deals; failed 1 of 4 runs |
| `hum_cleanup_repairs_tracker_mistakes`, `sample_it_cuts_and_chops` | unclear | not investigated; HUM/SAMPLE IT, not note faults |

## Scorecard (before/after for the fixes): light, runs beside other work
`tools/note-faults/scorecard.py`: 20 frozen saved grooves (`fixtures/grooves.json`), planned note-for-note without
rendering audio, at low CPU priority on one core: **about 40 seconds**. Scored per part: out-of-key %, chord tone on
beat %, rub %, clash %. Run-to-run noise ≤ 0.2 points, so a change of 1 point or more is real.

    python3 build.py
    python3 tools/note-faults/scorecard.py run new.json
    python3 tools/note-faults/scorecard.py compare tools/note-faults/baseline-v1.857.json new.json

Heavy option, run alone: `--songs` adds 4 full songs rendered offline (~1 min each at full CPU); compare those
against `baseline-v1.857-songs.json`.
Editor copy fix: `python3 tools/note-faults/editor_copy_all.py out.json bass lead hstr` (also low priority); done when
it reports 0 cards changed by copy.

v1.857 light baseline, 20 grooves: out-of-key bass 8.2 · keys 4.9 · guitar 3.6 · hook 5.8 · strings 3.2; chord tone
on beat 95.1 / 79.5 / 78.4 / 80.7 / 88.4; clash 7.2 / 9.4 / 7.0 / 14.2 / 10.4.

## What is healthy
- Bass: 98% chord tones on beats; never a half step above a chord tone on a beat.
- Hook: 87% and strings: 89% chord tones on beats. Progressions in key (45 of 57 chords fully in key; the rest are
  borrowed or harmonic-minor chords by design).
- Section seams: no clash concentration (4 full songs, first and last bar of each section 3.4% vs middle 4.8%).
- Saved grooves replay identically. Dealing does not: the same seed gives different grooves (`det3.py`), so measure
  fixes on saved grooves, not re-dealt seeds.

## Suggested order for the fix batch
1 (chord colours) → 2 (passing chord) → 3 (editor copy) → 4 (`mayAlter`) → 6 (sub slide) → 5 (pin guard, measure first).
1 and 2 change dealt sound, so they need TODAY A/B items per CLAUDE.md.
