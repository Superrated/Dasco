# Disco Dasco — handoff: state of the app (2026-12-14)

Read this before starting work. `CLAUDE.md` carries the rules; this file
carries the state. Several assistants (Claude included) work this repo in
parallel lanes — this brief exists so nobody does the same work twice or
re-proposes something already decided.

## Claude, 2026-12-15 15:00: fewer tests per push (Wim: "limit the amount of tests that need to be run")
`tests/run.py --changed` runs only the tests that use the functions you changed since origin/main (+ start-up
check); `--core` runs 22 user-facing guards in ~2 min (22/22 green on v1.859, 1 m 43 s). CLAUDE.md test rule
updated to: --changed + --core before a push, never the full suite. Muse's v1.859 batch would have picked 58 of 142
with --changed. Runner change only; no app change, no publish.

## For Muse — Claude, 2026-12-15 13:50: the feel is there but too small to hear ("not a bad GM MIDI player")

Wim: how to not sound like a bad GM MIDI player? / "I thought we had drummer profiles for this?" — we do, and they
work EXACTLY as written (measured = code): `tools/note-faults/feel.py` (20 frozen grooves, notes as sent to voices).
- Looseness: `x.jit` = ±(1.2 ms + human()×9 ms), human() = disco 0.2×1.3 = 0.26 → ±3.5 ms, sd ≈ 2 ms (measured on
  bass and perc on the beat: sd 2.0 / 2.1 ms = effectively quantised). HUMAN knob max 0.45 → only ±5.2 ms.
- Push / lay-back: `DRUMMERS[].feel` × 1.5 = 3–6 ms (disco: hat +4.5, chank −6, keys +6). Measured hats +6 ms
  (late). Disco hats usually push slightly AHEAD.
- Loudness looseness `x.hv` = 1 − (0.06 + hu×0.25)×rand: only ever softer, at most −13%.
- Hook velocity range 0.74–1.15: the hook never plays soft. (Bass 0.23–1.0 is good.)
- Swing is shared fine (off 16ths +16–27 ms on bass/perc/guitar/hook). Note lengths vary well.
Below ~10 ms timing is barely heard as feel; real players drift ~5–15 ms, a pocket is ~10–20 ms.
Fix direction (ear decides, so a TODAY A/B with an `*_OLD` flag): looseness ~±8–10 ms on bass, guitar, hats, perc
(kick stays dead steady, as now); push/lay-back ~10–15 ms per part; hats slightly ahead in disco; let `x.hv` go both
ways; widen the hook's velocity range down to ~0.4; let the HUMAN knob reach further.
Not measured yet: kick/snare timing (they don't go through MT), whether harder notes also sound brighter per patch,
and how often every part plays at once in a song.

## For Muse — Claude, 2026-12-15 13:20: "bass first, then a chord card sounds bad instantly" (Wim: "isn't the whole point that this should work?")

Measured on v1.858 (4 seeds; deal drums+perc+bass, then apply each of the 4 offered keys cards; 8 bars planned,
`tools`-style MT capture). **The bass is not the problem:** after any chord card the bass's chord-tone share goes UP
(e.g. 72% → 77–100%); it follows the new progression. **The chord card's own added notes are:**
- quartal / six colour or a passing chord → keys play 12–28% of notes OUT OF KEY and clash a semitone with the bass
  (up to 7× in 8 bars): KEEP · CLAVINET (quartal) 24%, KEEP · M1 PIANO (six + passing) 28%, SALSOUL TURN (quartal +
  passing) 20%, ITALO DRAMA (passing 'e') 12%, DORIAN TURN (nine, rate 2) 14%.
- triad / seven colour without passing → clean: LATE NIGHT, SOUL TURN, FRENCH FILTER 0% out of key, ~0 bass clashes.
Why the dealer offers them anyway: `dealFit` scores a chord card's CHORDS against the bass, never the colour notes
the keys add on top (`colourIntervals`), so a card can score as a good fit and still play wrong notes.
This is note-faults findings 1 + 2 (chord colours, keys-only passing chord) showing up at the chord step.
Acceptance test (Wim's ear): pick any bass, try all four chord cards — none may sound off. Numbers: keys out-of-key
≈ 0% on every offered card. Optional guard: make `dealFit`/`fitScore` count the keys' colour notes against the key.

## Claude → Muse wrap-up, 2026-12-15 12:10 (Wim: "wrap up, hand over to Muse. I think we need an ear")

Where Claude's lane stands (no further work running):
- **On main:** v1.858 (TODAY items keep their groove, below) — pushed, **not yet on the public artifact**: Claude's
  publish was blocked by auto mode; whoever publishes next carries it.
- **Branch `claude/repeatable-deals` (NOT merged):** `revDeal` starts from a fixed key/scale, empty parts, no
  seen-card history (`S.dealSeen`), no personal taste (`pickPersonal`), fresh `keysFamLast` and `gtrLast`, all
  restored afterwards; `DEAL_INHERIT_OLD` gives the old deal. Same seed now deals identical chords, drums, perc,
  bass, guitar and keys across fresh pages and after earlier deals (before: almost everything varied). Still open:
  hook/strings can differ on the FIRST deal after a page load (timing-dependent, boot not settled).
  **It breaks `today_listening_sheet`** ("FIT GENTLE audibly touches the grown line": the re-deal guard now finds a
  groove whose grown line FIT moves) — every seeded TODAY/test groove changes once, so pinned expectations
  (`turn_seam_item`, `followup_rules`, `perf_layer_accents`, `batch4_sound_shape`, the `today_ab_*` pair, already
  red) need re-pinning on the new deals. Merge only together with that re-pin.
- **Measuring tools** (docs/archive/reports/note-faults-2026-12-15.md): light scorecard (~40 s, noise ≤ 0.2 pt), editor-copy sweep
  (done = 0 cards changed). Use them before/after each note fix.

**The ear (Wim's call: numbers alone are not enough now).** Suggested listening once the chord-colour and
passing-chord fixes are in, blind A/B on the phone (TODAY items, flags `COLOUR_OLD`-style per CLAUDE.md):
1. Chord colour: 4 grooves where keys/guitar measured out of key (scorecard top offenders), old vs fixed colour.
2. Passing chord: 2 grooves with `S.passing` on, as dealt vs off — the biggest single clash drop measured (7.3 → 1.2%).
3. Editor copy: one bass and one hook card (e.g. TIGHT FUNK 16, MOTIF FOUR), card vs START FROM WHAT I HAVE copy —
   should be SAME after the fix.
4. A control pair (identical sides) to check the ear's noise floor.
If the scorecard improves but Wim hears no difference, trust the ear and re-check what the metric counts.

## v1.859 — Muse: the fault-hunt fix batch (carries v1.858 to the public artifact)

One grouped publish of the 2026-12-15 fault hunt + Claude's note-faults findings
(full account: the hunt reports and `docs/archive/reports/note-faults-2026-12-15.md`). Wim's
rulings from the ear proofs: pedal rule ships, seam cut ships, bleed ships,
ensemble width does NOT change ("both ok"). Claude's v1.858 (below) was on
main but never reached the public artifact; this publish carries it.

- **Bleed, both halves** — `stop()` posts the worklet panic, and the panic
  branch now also offs the ps pool (the strings' posted voices; panic alone
  measured insufficient on the bench). No flag: stop behaviour, not dealt sound.
- **Strings pedal guard** (`PEDAL_OLD`, TODAY `str-pedal-guard`): a new long
  strings note no longer starts a semitone away from a still-ringing long one.
  Fixtures: pedal overlap 80.7 → 0 steps (xform-hook), 3446.7 → 0 (sweep-66).
- **Seam ring cut** (`SEAM_OLD`, TODAY `str-seam-cut`): at the phrase seam
  (step 48 of each 4-bar window, the judged pair's seam) a held strings note
  that the follow machinery would re-voice a semitone away is cut to end at
  the seam. Fixture: arp-paris seam rings 4 → 0.
- **`mayAlter(note)`** — one shared guard (`fix`/`anch`): song-mode siblings,
  articulation marks and the arranger no longer move user-written notes
  (Claude measured 40.6% of written bass / 43.8% of written lead moved).
- **Five mute doors closed** — fitPass, the patFor cache key (transitively),
  pocketBar, synAnswer, balance/fitScoreIn/busyClash no longer read mute
  switches, so muting a part cannot change other parts' notes. **Not
  conclusively verified**: the covering test (`wrongness_mute_isolation`)
  flips between runs on dealer variance (see suite note below) — the doors
  are in, the proof waits on repeatable deals.
- **dealInsert fallback** — a detected twin never silently stays (logged
  loudly if every candidate clashes). **ONE LOOK write-out** — the editor
  copy counts bars from its own events; bars 2+4 no longer write out empty.
- **Sheet exhibits retired** — percw-italo and breathe-sunset (sheet faults:
  sides note-identical / not the same hook; data, flags and ratings stay).
- **Chord colours** (`COLOUR_OLD`, TODAY `chord-colours-inkey`): colours are
  built from the chord's own 3rd/7th and snapped into the scale (Claude's
  finding 1: keys 10.2% / guitar 8.1% of notes out of key). Scorecard over
  his 20 frozen grooves: keys out-of-key 4.9% → 2.4%, keys rub 2.4% → 1.1%;
  the remainder is non-colour sources, not the recipes.
- **Passing chord** (`KPASS_OLD`, TODAY `keys-passing-chord`): the keys-only
  passing chord (v1.182) no longer sounds by default; Wim has not ruled —
  the TODAY item is the verdict. **Editor copy (A3)**: START FROM WHAT I
  HAVE now carries every pitch-relevant field (markers, written approaches,
  baked generated approaches, pedal/guard pitches re-spelled as anchors) and
  no longer re-spells scale copies at either conversion site; the acceptance
  test (`hunt_fix_editor_copy_identity`, played notes identical after an
  unedited copy) passes standalone. Residues, named in the test: pedal/turn
  bars re-pitch inside their zone only; one TIGHT FUNK 5 tone has no anchored
  form anywhere in the library and is dropped, never replaced wrong;
  generative patterns (GROWN, arp/motif, strings cm/FALLS/TRILL) copy from
  the card by design and are reported, not gated; held-line strings
  (OCTAVE ANSWER, SEESAW, HIGH HELD NOTE, GLIDING PAD) and BORROWED's beat-8
  losses in the sweep stay open.
- **Sub-bass slide** — glide 0.03 → 0.008 and the slide octave is chosen by
  closeness to the ringing sub (no opposite-way glides across note 50).
- **TODAY queue: 79 items, 62 ratable** (+ chord-colours-inkey,
  keys-passing-chord; − the two retired exhibits).
- **Tier B, report-only**: a joint capture over all parts' sounding pitches
  (the census's missing point) counts **30 held cross-part semitone contacts**
  in the fixed build — chank×keys 11, chank×lead 8, strings×keys 5,
  chank×strings 4, strings×lead 2, bass in none. Enforcement is a later
  decision on this data; nothing in this batch acts on it.
- Suite: **125/142**. The 17 reds are the known baseline (Claude's v1.857
  list + the protocol lane's seven) plus flakes with a named root cause:
  `corpus_fix_batch` and `wrongness_mute_isolation` flip on unseeded dealer
  variance (the pending `claude/repeatable-deals` merge addresses it), and
  `hunt_fix_editor_copy_identity` flaked once under full-suite load and
  passes standalone. Two tests that had pinned the faults themselves
  (`palette_follow_colour`, `hook_scale_notes_become_keys`) were re-pinned
  with the reasons recorded in the tests.
- Not tested: live phone; the colour/passing TODAY sides on the phone.

## v1.858 — Claude: TODAY items keep their groove across sessions (Wim, 2026-12-15: "stable ground")

Lane split agreed with Wim: Muse fixes the note faults (chord colours, passing chord, editor copy…); Claude builds
stable ground (TODAY stability, then repeatable dealing) and stays out of the dealer/voices/editor files Muse is in.
- `TN_CACHE` (48b-tonight.js) is now backed by localStorage `dd_today_snap`, keyed by item id + seed + pack + kind
  + side/line key: an item plays the SAME groove on every visit and after a reload, instead of re-dealing each
  session (the dealer reads state outside S, so a pinned seed did not pin the groove; ratings could compare
  grooves an item was never built for). Oldest entries are evicted when storage is full; `tnSnapClear()` forgets all.
- Grooves cached before v1.858 were session-only, so each item deals once more on its first visit after this
  update and is then fixed. Ratings untouched.
- New test `today_grooves_survive_a_reload` (scrambles the dealer after a reload; without the store 1 of 3 items
  re-deals differently). today_listening_sheet / blind_pick / ratings_migration / batches_of_six pass.
- No TODAY item: no dealt or generated sound changes.
- Scorecard is now LIGHT by default (notes planned without audio, low priority, ~40 s for 20 grooves; noise ≤ 0.2
  points) so it runs beside other work; see docs/archive/reports/note-faults-2026-12-15.md.

## For Muse — Claude: note-fault hunt on v1.857 (Wim, 2026-12-15; no code change, no publish)

Wim: "why do different parts sound wrong with each other, note-wise?" Full findings, numbers and fix directions:
`docs/archive/reports/note-faults-2026-12-15.md`; scripts in `tools/note-faults/`. In order of impact:
1. **Chord colours** (`colourIntervals`, used by keys and, since v1.737, guitar) use fixed intervals that ignore chord
   quality and scale. quartal/six/thirteen/sus put notes outside the key or a half step against the chord. Keys 10%
   and guitar 8% of notes out of key in 13 of 20 dealt grooves; only seven/spread/triad are clean.
2. **Passing chord moves only the keys** (`x.kci`): the keys clash with the band on every chord change.
   Measured 7.3% → 1.2% clashes with it off in one song.
3. **Editor START FROM WHAT I HAVE changes the card's sound**: bass 5 of 6, hook 4 of 6 (GROWN 27 → 135 notes),
   strings 3 of 3. The control without the editor changed nothing.
4. **Song-mode siblings move user-written notes** (`sibEvent` ignores `fix`/`lock`).
5. **⚓ pinned notes are never checked** against later chords; scale-note hooks become all-pinned since v1.833.
6. **Sub-bass on slides** lags about 100 ms and can glide opposite to the bass across note 50.
Dev only: `turn_seam_item` never exercises the turn (no turn on its bed's bar), so check the `turn-seam` TODAY item.
Full suite 111 of 131 on system Chrome; failing list in the findings doc.

## v1.857 — Muse: TODAY sheet in batches of 6 (Wim, 2026-12-15)

Wim asked for the TODAY sheet "clearly labeled as 6 items per batch" (05:57)
and again at 07:36 ("That doesnt work. Batch of 6") — the labelling did not
ride v1.856, so this is the priority publish. Sheet-only change
(48b-tonight.js + one CSS block); no item definitions, sides, seeds or rating
storage touched.

- **Batches of 6** — the sheet walks the queue in consecutive batches of six
  (`tdOrder()`): a gold header in the sheet's own style reads
  "BATCH 1 · 1 of 6 · 0 of 6 rated" (the item's place in the batch + the
  batch's rated count); the totals line below keeps its shape (queue
  position / 60 · rated · group). 60 active items = exactly 10 batches.
- **Batch 1 = the listening programme's set 1** — cabasa-b, cf2-bass-ends-b,
  wgate-philly-b, ff-cosmic-b, italo-bite, dub-growl, in that order.
  Queue-order finding: they did NOT already lead — in raw array order they
  sat at active positions 5, 3, 1, 4, 17, 18. The lead is a sheet-side
  ordering list (TD_SET1); no item data renumbered or rewritten, and the
  rest of the queue follows in its existing order.
- **Navigation stays inside the batch** — SKIP / BACK / star auto-advance
  clamp to the current batch; at a batch end the sheet says how much is
  left to rate. When a batch is fully rated a gold NEXT BATCH ▸ hop appears
  (PREV BATCH walks back any time); rated items stay in their batch showing
  their stars. Reopening resumes at the first unrated item in queue order.
- Blind A/B, star rating, COPY RESULTS text and totals, dev-mode gating:
  untouched.

Tests: today_listening_sheet (advance/resume assertions updated to the new
queue order — the cabasa star now advances to cf2-bass-ends-b),
today_blind_pick, today_ratings_migration (resume expectation updated:
cabasa-b leads), today_batches_of_six (NEW: batch-1 composition, header
text, in-batch clamp, NEXT/PREV BATCH hops) — all pass.
today_ab_changes_only_the_judged_part (percw-italo) and
today_ab_v1825_stay_batch (breathe-sunset) fail as they do on pristine main —
pre-existing, unseeded, in deal code this batch does not touch.
Screenshots: batch 1 open / one rated / last item / batch complete with
NEXT BATCH / batch 2 at 390×844, batch 1 at 360×640 — sheet fits, no scroll.
Conflict-marker grep over the whole shipped tree: clean.
Not tested: live phone, Pages freshness.

## v1.856 — Muse: Wim's chosen five, items 1–4 + the ear-decided riders

Built on branch work/calm-hook-batch (base v1.854), rebased onto v1.855 — clean
rebase, no conflicts; ANOTHER, PATTERN, RATE, the dealt snapshot and all four
items verified present in the merged source before building.

**Items 1–4 (from Claude's 2026-12-15 06:00 whole-app review; Wim chose all five):**
1. **Calm hook editor** — the keypad front went from **31 controls to 19 up front**
   (picture, readout, 8 degree keys, slim row incl. ⚓ PIN + ● PLAY IN, the 4 step
   acts, TOOLS, DONE) with **19 behind one TOOLS tap** (KEYPAD · TOOLS sheet: sound
   row, ghost KEEP, SAME/ANSWER/FILL, DICE/MIRROR/FLIP, BORROW A RHYTHM, TAP IT IN,
   MOOD, UNDO, HUM IT, MAGIC, FULL GRID, CLEAR). Nothing removed; the old ⋯ menu
   folds into the same sheet, so every tool lives in exactly one place. A waiting
   ghost suggestion marks the button "🧰 TOOLS · 👻". Freed height went to the
   picture (150→190) and taller degree keys. Bass/strings share `keypadWrite` and
   are calmed identically; guitar/drums/chords keep their own writers (untouched).
2. **One KEEP card in the chord deal** — the dealFit v1.460 rule capped at one
   keeper (`KEEP2_OLD` restores two). Seeded (mulberry32 987654321, 300 chord
   deals): **2 keepers in 300/300 → exactly 1 in 300/300, deal size still 4**.
   A deal-share rule, not one groove's sound — no TODAY item (no-twins precedent).
3. **Card names without numbers** — display-only `dispName()`: strips one trailing
   sibling index (STRUT GROOVE 7 → STRUT GROOVE); numbers that ARE the name survive
   (PARIS 909 BEAT, TR-808); `c.title` untouched (picks/dealing key on it as before).
   Collision-aware: two same-named cards in one deal both keep their numbers.
   Deliberately NOT stripped: MINE library rows / MY CARDS and REVIEW (flagged for Wim).
4. **Toast off the face row** — in keypad editors the toast re-anchors to top:181px
   (was 64–96, directly over the faces at y≈80); clear of faces and tabs at
   390×844 and 360×640; taps pass through it.

**The riders (Wim's ear verdicts, listening session 2026-12-15):**
- **basschk default flips to FREE** — the chord check LOST both exhibits (thin bed
  slight, full mix plain). `BASSCHK_OLD` polarity flipped: it now restores the
  checked v1.843–v1.855 way. TODAY item basschk-approaches retired as decided.
- **HOOKTRUE_OLD deleted** — hooktrue CONFIRMED on both exhibits (stellar pair +
  hooktrue-arch): hooks play as scored; the old re-voicing path is gone and the
  item is retired. Saved grooves already played as scored by default — no saved
  sound changes (covered by song_save_keeps_everything).
- **BRASS_OLD deleted** — the retune confirmed ("A = FIXED"); values baked into
  the patches, brass-fix retired.
- **hornens level down** — Wim's rider on the brass verdict: vel 0.92 → 0.80.
  His direct instruction, not a new audition — no TODAY item.

Tests: calm set (calm_hook_editor, toast_clears_the_face_row, one_keeper_chord_deal,
card_names_without_numbers, editor_keypad_v2, keypad_sus_fifth_and_toast,
phone_layout, sgt_hints_point_at_real_buttons, tweak_pages_coherence,
play_in_colours_length, honesty_batch, honesty2_deals, tweak_page_honesty_batch,
chord_keypad, short_patterns_written_out) + rider-adjacent (today counts/migration,
wrongness_basschk_substitutions, wrongness_hooktrue_arch, song_save_keeps_everything)
— see the publish report for the run; pre-existing failures named there, not fixed.
Conflict-marker grep over the whole shipped tree: clean.
Not tested: live phone, Pages freshness.

## v1.855 — Muse: tweak follow-up (closes the "Left for Muse" list in the v1.852–53 entry)

Built on branch work/tweak-followup, rebased onto v1.854 (Claude's 🎲 ANOTHER) — clean
rebase, no conflicts; ANOTHER, PATTERN and RATE all verified present in the merged source.

- **`S.dealt` saved with the groove**: 'dealt' joins SONG_KEYS, so the card-as-dealt
  snapshot travels with every crate save, tuck and session save; gold now survives a
  reload. Grooves saved before this carry no snapshot — grooveApply / grooveUntuck /
  bringBack clear it on load, so they fall back to the neutral-default gold rule exactly
  as before. The snapshot adds that one key and no other (a saved groove's sound is
  unchanged). This also fixes `every_setting_is_saved_or_session`, failing on pristine
  v1.853 with exactly `['dealt']`.
- **Chipless pages carry the card's feel line**: the chip band on pages with no chips of
  their own (chords PLAY + MIX, bass PATTERN + MIX, hook MIX) shows the card's own feel
  line (cardFeel) over the invisible fillers instead of dead air. The fillers are
  untouched, so band height and tab positions are unchanged (measured: same tab Y and
  34px band on chipped and chipless pages, before and after).
- **PATTERN**: the SHAPE tweak tab is renamed PATTERN everywhere user-facing (tab label,
  SGT_HINTS + BAND_HINTS, comments) — Wim's naming call, 2026-12-15. This also settles
  the SOUND ▾ vs SHAPE confusion from the v1.852–53 list: SOUND ▾ stays SOUND.
  SHAPE THE KIT ▸ is a different feature and keeps its name.
- **RATE**: the chords rate chip's caption CHORDS → RATE (Wim, 2026-12-15) — it collided
  with the chord-slot row's CHORDS label while driving a different store (S.chordRate vs
  S.slots); the slot row keeps CHORDS.
- **Chords PLAY page audited, no change**: no one-place-per-setting violations remain
  (the v1.833 audit already removed the duplicates); the remaining busyness is
  structural — two chip rows plus the slot row — and stays until Wim takes that call.

Tests: sgt_hints_point_at_real_buttons, tweak_finetunes, tweak_pages_coherence
(expectation updated to PLAY/PATTERN/MIX in the same commit), tweak_page_honesty_batch,
phone_layout, kit_sound_screen, editor_keypad_v2, song_save_keeps_everything,
every_setting_is_saved_or_session, dealt_snapshot_travels_with_the_groove (new),
chipless_pages_carry_the_feel_line (new), settings_survive_a_reload,
first_start_and_autosave — all pass on the rebased tree. Conflict-marker grep over the
whole shipped tree: clean. UI/state only, no sound change, no TODAY item.
Not tested: live phone, Pages freshness.

## 2026-12-15 06:17 — DECIDED by Wim, for Muse to build: 4-bar editing, 8-bar results (Claude; spec only, nothing built)

Context: Wim wants 8-bar phrases without 8-bar editing (phone). Ruled OUT again: a different progression in bars 5–8
(corpus: records keep the harmony — 2-chord shuttle 38%, vamp 21%, 4-in-4 the main unit in 5% of songs; 8-bar units
8.9%, mostly 2-bar holds = chordRate 2, already there; Faraldo 2017: "8-bar = a 4-bar pattern plus a small end
variation"). Also NOT chosen: "which round" per note (BOTH / 1ST / 2ND).
Wim chose two, with his rule: **ease of use over total control, and it must be obvious what it does.**
1. **Automatic second half for every layer (LOOP 8 on).** Bars 5–8 repeat bars 1–4 with a small build — a little
   busier in bars 7–8 (strings corpus: ~2.9 notes/bar in bars 1–2 → ~3.9 in 7–8; bar 5 keeps bar 1's rhythm ~half
   the time) — and the automatic bar-8 ending. Today only the hook (phrase8Pat: drop/thin bar 6, land the last
   note), the strings (str8Answer) and the bass ending (decided v1.769) do anything; drums, perc, chords, guitar
   should join. Deal/generated-sound change → flag + TODAY items (CLAUDE.md).
2. **A quick END for bar 8 — pick, don't write.** In the editor (and/or the tweak page), one obvious control with a
   few ready-made endings that replace bar 8 only, e.g. **AUTO · FILL · PICKUP · STOP · TURNAROUND** (names to
   test with Wim; each should show its effect in the picture, like the song tile pictures). One tap, hear it at the
   end of the next 8 bars. Writing a custom bar 8 is NOT wanted now (control < speed).
Open questions for Muse to settle with Wim: where END lives (editor bar strip vs tweak page vs both); whether END is
per part or one band-wide ending; mockup first (Wim's usual).

## 2026-12-15 06:00 — Claude: whole-app review at v1.854 (for Muse; no code change)

Looked at v1.854 on 390x844 (start, every layer's cards, mixer, bass tweak page, hook editor); no page errors. Not an
ear review — sound is judged by Wim's TODAY ratings. Overall ~8/10.
Scores: look & identity 8.5 · beginner card walk 8.5 · musical smarts (fit dealing, chord-aware editors, AUTO ⚓) 8.5 ·
pattern editors 8 · tweak page 7 · phone fit 8 (360x640 keys roll only ~42px) · code health 6.
Proposed next, in order (Wim has not chosen yet):
1. **Calm the editor.** The hook editor shows ~30 controls on one screen (tools rows, 11 keys, slim row, edit keys,
   footer). Keys + ● PLAY IN up front; SAME/ANSWER/FILL/DICE/MIRROR/FLIP and the sound row behind one tap.
2. **Chord cards: one KEEP card, not two.** After the bass, two of four chord cards are always the same progression
   with a different sound (KEEP · M1 PIANO / KEEP · M1 ORGAN, v1.460 rule in dealFit) — a wasted slot.
3. **Card names without database numbers.** "STRUT GROOVE 7", "OCTAVE DISCO 6", "AFTER THE KICK 15": the numbers say
   nothing; name the feel instead (no artist/track names).
4. **Glitch:** opening the hook editor, the toast "Your copy — the card itself is untouched." sits over the face row.
5. **Parallel-chat hygiene.** Today: a version clash about every hour, conflict markers pushed (fixed v1.853), one
   test failing steadily (`today_ab_changes_only_the_judged_part` on `str-deal`) and two flaky ones
   (`short_patterns_written_out` lead, `tweak_page_honesty_batch`). Suggest a pre-push check (build + a short smoke
   test list) and seeding the random deals in those tests.
6. **TODAY backlog:** 75 items (63 ratable) wait for Wim's ears; each rating lets a flag and an old path go.

## v1.854 — Claude: ONE DICE on the tweak page (Wim, 2026-12-15: "more like this — isn't that for the tweak card page?" → yes; then "only one dice button in total")

- **🎲 ANOTHER** replaces ↻ RE-ROLL (and the short-lived 🎲 LIKE THIS) on every band part's tools row — the only
  dice there. A press gives a new take of this card (reRoll) or a SIBLING card (`likeThis`) — the dice picks which
  first, the other if that changes nothing — and always a real change. Your own (MINE/yours) pattern only gets takes.
- Sibling = same family (bass style, hook kind+role, strings role — a hard rule when the deal has one), about as busy,
  still fitting the band (fitScore); keeps the sound, every knob, the progression (chord cards keep S.slots), the
  drummer and `S.dealt` (gold = changed from the card you dealt). Tries up to 8 candidates until the pattern really
  changes and was not heard in the last presses (`S.likeSeen`). One press = one UNDO step (walk screen UNDO, A/B).
  Code: `anotherOne`, `likeThis`, `likeCands`, `likeFam` (46d-tweak.js). ♪ NEW NOTES on the hook stays (not a dice).
- Hints: SGT_HINTS / BAND_HINTS RE-ROLL lines became 🎲 ANOTHER; help text (70-sheets) and a Sgt line updated.
- Tools rows did NOT grow (same count as before). Test `one_dice_tweak` (all 7 parts, both phones).
- No dealt sound change (a user action) — no TODAY item.
- Flaky, pre-existing (pass on rerun): `tweak_page_honesty_batch` ("roll mv marks"), `short_patterns_written_out` (lead),
  `today_ab_changes_only_the_judged_part` fails steadily on `str-deal` on main.
- Next (Wim's queue): make Sgt's suggested bar in the editor answer in your style (step/leap, density, favourite
  notes) instead of mirroring the bar before — the editor half of Captain Melody's "more like this". Then maybe
  STEP/LEAP + DENSITY for MAGIC, FIRST NOTE. Never started from earlier: social snippet spec + proof render, chank
  register measurement, bass cards vs records comparison, a survey of other layers for 8-bar patterns.

## v1.852–v1.853 — Claude: tweak pages cleanup (Wim's tweak review: "1 address, 2 fix, 3 and 4 yes, 5 small changes per screen") → Muse

**Shipped:**
1. **Gold = changed by you, against the card AS DEALT.** `applyCard` stores `S.dealt[p] = dealtSnap(p)` (length, repeats,
   octave, flourish, chord colour, top note, endings, slide-ins, hook doubling, call & answer); chips and
   `partTweaked` compare to it (`dealtOf`). A fresh card shows no gold and no "you have tweaks" line. `S.dealt` is
   not saved: after a reload the old neutral-default rule is the fallback.
2. **Tabs never move.** Every page's chip area is as tall as the fullest page's (invisible `.kfill` buttons), so
   PLAY / SHAPE / MIX sit at the same height on all three pages (checked on all 7 parts at 390×844).
3. **Plain chip words:** ↔ LENGTH (SHORT / NORMAL / LONG / HELD), CALL & ANSWER, REPEATS WHOLE LINE, TAKES TURNS
   (was HOOK GAPS), HOOK EVERY, CHORDS (was CHANGE), TOP NOTE (SMOOTH / SAME SHAPE / ARCHES / RISES / FALLS / WAVES,
   was VOICING), DOUBLES HOOK YES/NO, OVER CHORDS (ONE CHORD / KEY ONLY / EACH SCALE / LANDS ON CHORD / CHORD TONES /
   FIXES CLASHES, was FOLLOW OFF/HOME/SCALE/SNAP/CHORD/RESHAPE). `TAB_CHIPS`, SGT_HINTS and the Sgt chords line updated.
   Knob names (display only, `KNAME`; lanes/defaults keep the old key): WOW→WAH, LAYER→THICK, VARY→CHANGES,
   EVOLVE→DRIFT, CHOP→STUTTER, REGISTER→SPREAD.
4. **No more "as made" under a knob** (`knobText`): at its card's setting a knob names both directions with its own
   words, e.g. "calm ◂ ▸ busy", "thin ◂ ▸ heavy", "down ◂ ▸ up". LEVEL's word now follows the dial.
5. **Small layout fixes:** 3-knob pages spread across 3 columns, 6-knob pages in 2 rows of 3, the card's name in the
   tweak header is readable (white, t-s size).

**Left for Muse / ideas not done:**
- SOUND ▾ (pick the instrument) beside the SHAPE tab (shape it) is still easy to confuse — a naming call for Wim.
- The chords PLAY page is still the busiest (6 chips + 4 chord buttons + 4 knobs).
- Pages without chips now carry an empty band above the knobs (the price of steady tabs).
- `S.dealt` could be saved with the groove so gold survives a reload.

v1.852 went out with merge-conflict markers in style.css (a pull mid-wrap-up); v1.853 removes them (both sides kept, the keypad rub/live colours and these rules).

Tests: sgt_hints_point_at_real_buttons tweak_finetunes tweak_pages_coherence tweak_page_honesty_batch phone_layout
kit_sound_screen editor_keypad_v2 — 7/7 (tweak_page_honesty_batch passes again). UI only, no sound change, no TODAY item.

## v1.849 — Claude: plain-words cards, no twin cards, chord pictures in their own sound (Wim: "address 2 3 4" after the app review)

- **Plain words on the cards** (`cardFeel`, `cardSub` in 46a-cards.js; `PLAIN_OFF` = old line). Bass, chord and
  guitar cards say how they feel, measured from the card's own pattern: room (lots of space / steady / busy / very
  busy) + one more word (offbeat, bouncy, long notes, short notes; the bass says what its notes do: one note,
  octave jumps, walks around, root and fifth). Sound name stays; tags like legato / triads / slide-ins / 6/9 are gone
  from the card face. One-chord cards read "Cm all the way". KEEP cards say "keeps your bass".
- **Song tiles**: "level A/B/C/D" → soft / warmer / stronger / full power (34-songstrip.js).
- **No twin cards in a deal** (`dealNoTwins`, `dealSig` in 47-groove.js; `DEALSAME_OLD`). Two cards never play the
  same rhythm; chord cards never have the same chords AND the same plain-words feel. A chord twin re-rolls its rhythm
  (a pad twin turns into a stab sound); other parts swap in the best unused candidate with another rhythm and sound.
  Runs before the quota repair. 30 seeded deals × 6 parts: twins 31 → 0 (keys 15 → 0, perc 18 → 0, strings 7 → 0).
- **Bug fixed: chord pictures used the sound playing now** (`previewPat`, `KPREV_OLD`): `GEN.keys` reads
  `keysKind()`, so a pad card was drawn and SCORED by the dealer as a stab card (or the reverse). Cards now preview
  with their own sound, so held and stab cards look different and the fit score is right.
- No TODAY item: a twin rule is a share across deals, not one groove's sound (CLAUDE.md exception).
- Already failing on v1.846 before this (not from this batch): `followup_rules` (session bed progression
  [0,0,0,0], a pinned-seed bed) and `tweak_page_honesty_batch` (roll mv marks).
- **Wim's review note:** the "SONG opens empty" weak point was a test mistake on my side (wrong mode in the
  screenshot script); the real SONG screen is full.

## v1.851 — Claude: PLAY IN is back, a third colour, drag a note's length (Wim, 2026-12-15: "play in mode used to be there. It needs to be back. 2 and 3 try it out" + "ideas we can borrow from Captain Melody")

- **● PLAY IN** (bass, hook, strings keypads — 5th key of the slim row, red while on). The groove plays; a key lands on
  the step under the playhead (`mineLiveStep`, nearest 16th), counted from that bar's chord (wc stamped), its length how
  long the key is held (`kpHeldEnd`, document-level pointerup, so a release after the keys rebuilt still counts). The
  cursor follows the playhead; at a new bar the keys rebuild for its chord (not while a key is held). Overdub: a note
  replaces what was on its step; UNDO takes back one note. The old LIVE pads (grid writer) were no longer reachable from
  the melodic keypads — this replaces them there. `S.kpLive` (= part) resets wherever `S.mineLive` does.
- **Third colour.** `kpTen(p, e)`: 0 chord note (gold), 1 soft colour note (violet), 2 RUB — a colour note a half step
  above a chord note (orange #ec8a5f, `.kpkey.col.rub`) — the notes AUTO ⚓ resolves on a beat. Captain Melody splits by
  key degree (2/7 vs 4/6); this splits by what rubs over the chord that plays.
- **Tension strip** along the bottom of the picture: every written note in its colour (Captain Melody's tension view).
- **Long-press a note in the picture (380 ms), drag sideways:** its length follows the finger (1-16, never past the next
  note). A short tap still jumps to the bar.
- **No-scroll fix (pre-existing):** the Sergeant's suggestion row for an empty bar pushed the tall-phone bass keypad 27px
  past the screen; the picture now gives up 46px while it shows. Hidden during PLAY IN.
- KP_HINTS: ● PLAY IN once per keypad. Tests `play_in_colours_length` (both phones); key counts updated in
  `editor_keypad_v2`, `editor_rerate_fixes`. No dealt sound change (editor only) — no TODAY item.
- Flaky, pre-existing: `short_patterns_written_out` (lead) fails ~1 run in 4 on main too — it deals a random hook card.
- Captain Melody ideas NOT built yet (Wim to choose): "MORE LIKE THIS" (reverse-engineer: read your bar's step/leap,
  density, degrees → generate a sibling bar), STEP/LEAP and DENSITY sliders for MAGIC, FIRST NOTE (which chord note the
  phrase starts on), degree weights (LANES).

## v1.848 — Claude: the pattern and the progression together (Wim, 2026-12-15: "how to address that the pattern and the progression are interrelated?" → options 1 and 3)

- **Written over (1).** Every note typed on the bass, hook or strings keypad remembers the chord its bar played
  (`KP_WC`: bass e[8], hook e[7], strings e[9]; playback events `e.wc`; the bass line string carries it as a fifth
  token `c<i>`, after `_` when there are no flags). A ⚓ pinned or AUTO ⚓ note now plays the key it was typed on read
  from THAT chord (`wcOf`, `autoW` in 50-sequencer.js) — before, "3" typed over the A minor bar played the home
  chord's 3. Older notes get wc when a keypad opens (`kpStampWc`): pinned/AUTO notes the home chord they always
  sounded on, the rest their bar's chord, so nothing that played before changes. Follow notes ignore wc.
- **Progressions that fit (3).** A chord card is now scored under ITS chords (fitScore swaps them in) and `progFit`
  (47-groove.js) adds what the parts already on the groove would do over them: half-step rubs, plus half a point per
  AUTO ⚓ note that would have to move; your own/locked parts weigh `PROGFIT_OWN` = 5 vs 1.5. Note: after the bass, the
  first two chord cards still KEEP the bass's chords (v1.460) — the new ranking decides which NEW progressions are
  offered (cards 3-4). Measured: with an own AUTO line the top-3 chord cards misfit less (test), chord variety holds
  (one-chord deals 29→23 of 150, four-chord 20→23); for dealt basslines it barely changes anything (they follow the
  chords by construction). Hook rubs over the chords in the 150 test deals 6.7% → 4.5%.
- Flag `PROGFIT_OFF` (46a-cards.js, reset by `tnResetAB`, set for every non-progfit TODAY item so their grooves stay
  as rated). TODAY items `progfit-munich/paris/philly` (group PROGRESSIONS, kind `progfit`, TN_TRANS ['prog']): the
  groove's bass is a fixed hand-written AUTO line (`x.ownBass`), the question is the first NEW progression the chord
  deal offers, old ranking vs fit ranking. On these seeds the fit side's chords make the line rub/move 3-7x less.
- Tests `written_over_and_progfit`; `auto_pin` now expects the written chord; TODAY queue 75 / 63 ratable.
- Pre-existing (not this batch): `today_ab_changes_only_the_judged_part` fails on `str-deal` (sides identical) on main.

## v1.846 — Claude: AUTO ⚓ in the bass, hook and strings editors (Wim, 2026-12-15: "is there a way to auto pin notes? … in a musically meaningful way … build it")

- A gold **AUTO ⚓** switch in the sound row of the bass, hook and strings keypads (`O.auto`; spec `ownAuto`). On: the
  written notes are played from the HOME chord's pitch and judged against each new chord by `autoPin(m, ci, strong)`
  (50-sequencer.js): a chord note stays; a note a half step above a chord note stays between the beats (passing
  tension) but resolves down a half step on a beat; any other note of the key stays (colour); a note outside key and
  chord moves to the nearest chord note (or key note that is not an on-beat rub). Off: notes follow the chords as before.
- Held notes (hook, strings) that cross into a chord where they would rub are split at the bar line and resolve
  (`autoHeld`). Bass held notes are not split (yet). A note pinned with ⚓ is left alone either way.
- Picture: with AUTO on, unpinned notes that stay get a thin gold ring, moved notes a small gold arrow.
- Sound: only own patterns with AUTO switched on change; dealt cards untouched — no TODAY item (nothing dealt to A/B).
- Test `auto_pin` (both phones).

## v1.845 — Claude: short patterns written out in every editor (Wim, 2026-12-15: "that needs addressing first")

- `kpWriteOut(O, W)` (56b-keypad.js) runs when any keypad opens (melodic, drum/perc, guitar, chords): a pattern with
  `O.bars` < 4 is written out over all four bars (`evLoop`) and `O.bars` dropped — same notes, same sound, but bars
  3-4 now show in the picture and can be typed (before, a note typed there was dropped by the loop).
- **Bug fixed:** START FROM WHAT I HAVE (and ✎ EDIT in the roll) on a 2-bar card kept only bars 1-2 for drums, perc
  and hook (most perc cards and some drum/hook cards are 32 steps), so the copy's bars 3-4 played silent.
  `mineCopyBars(p, X)` gives the copy the card's length; the keypad then writes it out. Chords had this fixed in
  v1.840. Older own patterns saved before this keep their (silent) bars 3-4 — nothing can tell them apart.
- No dealt sound change; no TODAY item. Test: new short_patterns_written_out; editor tests pass.

## v1.844 — Claude: pattern editors, the five fixes from the re-rate (Wim, 2026-12-15: "All five")

Re-rate at v1.842 (390×844 + 360×640): bass 8 · hook 8 · drums/perc 7.5 · chords 7 · guitar 6.5 · strings 6. Fixed:
1. **Strings on the bass/hook ladder** — R 2 3 4 5 6 7 from the chord (they counted from the KEY), violet colour notes,
   slim 2↑ 3↑ 5↑ + ⚓ PIN, bar jobs in ladder space (`kpStrSet`/`kpStrOf` in 56b; `hookBtPitch(bt, ci, base)` now takes a
   register — 50 hook, 76 strings; `hsPitchRaw` reads `e.bt`, `e.anch` = pinned on the home chord). Own-strings ev:
   e[7] = bt, e[8] = pin. Older string notes without e[7] are untouched and play as before.
2. **Short phones:** `kpPicH` never below 72px from 630px up (56px below that); the melodic picture uses tighter margins
   under 100px. Every keypad still fits at 360×640.
3. **Chords:** short stabs drawn ≥7px wide; voicing in plain words with an explaining toast.
4. **Guitar:** POP NOTE key (`K.popN`, GNOTE) in the empty sixth slot; guitar keys taller (`.kpstroke`).
5. **→ and ⚓ explained:** `KP_HINTS` + `kpHint` in 46i-hints.js — Sgt. Groove says once per key what it does when a
   keypad opens (his layer hints skip #sheet, so the keypads have their own list; HINTS AGAIN resets both).
No dealt/generated sound change (only notes typed on the strings keypad read from the chord) — no TODAY item.
Tests: new editor_rerate_fixes (both phone sizes); editor_keypad_v2, chord_keypad, keypad_sus_fifth_and_toast,
keypad_pictures_and_stacking (guitar now 6 lane keys), mine_writes, editor_hum_scope_and_grid_fill, hook_scale,
sgt_hints, strings* pass.
**Left:** other keypads still ignore `O.bars` (only chords write 1-2-bar rhythms out); Wim to judge by ear and eye.

## v1.843 — wrongness fixes (Wim: "Definitely publish the wrong notes fix asap")

The listening session's audio-vs-notes hunt found four faults note checkers
cannot see, each ear-verified round by round with Wim (both wrong → less
wrong → better → a lot better → better). The fixed behaviour is the default;
the old behaviour stays reachable behind flags until the TODAY items are
rated.

- **synclead DELETED from dealing** (Wim's decision, first): removed from
  LEAD_SKIP's dealers, SOUNDS.lead (picker/editor), HOOK_SND / WORLDS /
  PACK_POOL pools and the PERF profile. The patch data stays in HOOK2, so a
  groove saved with synclead still loads and plays the real sound — it is
  simply never dealt or offered again. The perf-line TODAY item is retired
  (its subject no longer exists).
- **Ghost bass pitch**: a ghost note now silences the previous note's
  still-ringing sub at its own start — ghosts were HEARD at the previous
  note's pitch (written 35 sounded ≈42 on the hunt's deal).
- **BASSCHK_OLD — bass chord check**: bass approach/figure tones now get
  bassChkTone against the sounding chord, like every other part (a held Eb
  sat over Em9; flat-5/flat-9 approaches rubbed unchecked).
- **STRGLIDE_OLD — strings start on pitch**: StrVoice glided into every
  note from the previous pitch (60 ms, up to 3.1 st off); miCfg now posts
  hsSnap and the worklet starts each strings note on its own pitch.
- **HOOKTRUE_OLD — hook played as scored**: PLAY.lead plays hookPitchOf's
  pitch, marked tp — no play-time re-derivation and no chordFix "repair" of
  scored notes (stay-arch's written Ab played as A). On the v1.843 base the
  flag's old side is the shipped hookCPitch path (pitch-identical to the
  v1.832 path for every note without a keypad bt).
- **Mute is presence, not a switch**: part resolution (deal-time and
  play-time strLift, the keys register cap, the guitar's rub check, the
  verse-line gate) reads the written part, never another part's mute —
  muting the strings used to rewrite a bass figure.

TODAY: +3 WRONGNESS items (basschk-approaches, strsnap-start,
hooktrue-arch — playback-time A/Bs on the deals that exposed the faults);
queue 72 items / 60 ratable. Saved grooves replay as before except where a
fix above is the new default (deleted synclead still plays from saves).

Tests on the v1.843 tree: the covering set passes (today_listening_sheet,
today_ratings_migration, today_blind_pick, hook_stay_riff_default,
hook_reshape_and_breathing,
hook_scale_notes_become_keys, libraries_have_their_sizes, data_integrity,
song_save_keeps_everything, strings_styles_and_old_grooves,
saved_groove_bass_follows_chords, bass_pedal_bars,
bass_register_matches_the_records, strings_one_held_note,
strings_classic_moves, loop8_strings_answer, arranger_* ×3).
hook_stay_riff_default's baked-vs-old-follow expectation updated 42 → 5
differing notes with the reason in the test (HOOKTRUE: both sides now play
the scored pitch; baked == explicit HOME is still exact). Pre-existing
failures on pristine v1.842, unchanged by this batch:
today_ab_changes_only_the_judged_part (str-deal sides identical) and
today_ab_v1825_stay_batch (breathe-sunset deals no breathing card).

Publish addendum (2026-12-15): before publishing, the fix stack was rendered
against Wim's stellar Philly groove (the prog-philly-sus B deal he rated
"stellar") as a proof pair — pristine v1.842 vs the fixed build. Everything
was note-identical except the lead: HOOKTRUE's register component lifts the
riff notes +12 (the dealer scored GOSPEL FILL with the lift; the old player
never applied it, so the stellar groove had been playing an octave below
the scored pitch). Wim judged the blind pair (2026-12-15): **"A is a bit
cleaner" — A = the FIXED stack.** HOOKTRUE therefore ships at its built
default (played as scored), confirmed by ear on a groove he loves, not just
on the arch exhibit. Final tree re-verified at publish: the six wrongness_*
covering tests + TODAY queue expectations pass; the basschk scope shipped
is the verified one (8 of 9 measured substitutions; the ninth, step 62, is
the synergy band hit — a whole-band anticipation device, deliberately
exempt and documented in 50-sequencer.js). NOT tested: live phone playback
of v1.843, and GitHub Pages freshness after the push.

## v1.842 — Knipoog: screen review fixes, the rest of Claude's five (Wim: "4 first")

Completes the "Left for Muse" list in the v1.841 entry below — the
rest of Wim's "do all five", Claude having shipped part 1:

1. **Sample It text**: the HOW DIGGING WORKS block and the duplicate
   "TAP DIG: A RANDOM RECORD, CREDITED" line are gone
   (46h-sample-screen.js, 49a-sampler.js) — the DIG button says it.
2. **Card screen BASS FOLLOWS CHORDS** (#wfollow, 46c-walk-screen.js):
   gold only when off default. Gold = changed by you, the same
   convention as the tweak chips and the v1.841 MIX ON buttons.
3. **Tiny text raised to the t-s step (12px)** (style.css): walk card
   subs, chord picker subs (.chgrid small), song tile lines (.blksay)
   and part letters (.bpl i).
4. **Header key label** "E mix" → "E MIXO" (00-core.js keyLabel) —
   the short mode name the STYLE chips already use.

UI only: no sound change, no TODAY item, no buttons added or renamed,
SGT_HINTS unchanged. Built on the v1.841 union tree; remote head at
publish was 39fac27 (interleave fix 3/3) and the five touched source
files were verified byte-identical to that head first, so nothing had
to be rebased. Covering tests on the built v1.842 tree:
modes_mixer_library, one_mixer, song_master_finish, phone_layout,
sgt_hints_point_at_real_buttons, editor_keypad_v2 — 6/6. (The build
commit also ran chord_keypad, keypad_pictures_and_stacking and the
dig/backup set green on the same source; sample_it_cuts_and_chops and
followup_rules fail identically on the pristine base — pre-existing.)

Known leftovers, flagged in the build and deliberately NOT changed
here: the `.dighint` CSS rule is now dead (its block is gone) but
still sits in style.css — removing it is a separate tidy, not this
publish; and the guitar card's #wgfollow still turns gold in its
follow state — Claude's item named only the bass #wfollow, so the
guitar chip keeps its current behaviour until someone rules on it.

## v1.841 interleave fix (Knipoog, 2026-12-14)

The Arranger batch (v1.839, below) and Claude's v1.840/v1.841 landed
interleaved: the Arranger parts 2–4 were built on v1.838 and overwrote
the built files and this HANDOFF after v1.840/v1.841 had landed on top
of Arranger part 1. Repaired by union the same evening: the built
files were rebuilt from the combined source (Arranger batch +
v1.840 chord keypad + v1.841 screen review, VERSION 1.841) and the
v1.841 entry + pattern-editor handover section below were restored
verbatim. No source from either lane was lost. Covering tests on the
union tree: the Arranger six + editor_keypad_v2 + chord_keypad +
modes_mixer_library + phone_layout pass (today_listening_sheet passed
standalone after a load flake); `keypad_pictures_and_stacking` fails
standalone on this source — it fails the same way on the pre-fix
remote source, so it is the v1.837 lane's own open item (the 0.4 s
KP_STACK window is the suspect), not a merge casualty.

## v1.839 — Arranger batch: sibling phrases, band articulation marks, final-hook substitute chord (Knipoog, 2026-12-14)

From the JJazzLab / Band-in-a-Box deep dive (workspace report in the
`dasco-jjazzlab-biab` folder); built and published by Knipoog at Wim's
word, and named the **Arranger batch** at his word. Built locally on
v1.832, rebased
over v1.833–v1.837 before publish (renumbered 1.836 → 1.839 when
v1.836/v1.837 and another lane's v1.838 landed mid-publish): one conflict in tests/run.py (both
sides added tests at the same anchor — union kept; the splice dropped
`arranger_sibling_repeats`' `@test` decorator, caught because the
covering run picked 5 tests instead of 6 — restored, re-run 6/6). All
three transforms run on the sequencer's track path only (walk mode and
display copies keep the dealt patterns), each behind its own `*_OLD`
flag (`tnResetAB()` restores all three):

1. **Sibling phrases — `SIB_OLD`** (`blockPlan` visit stamps in
   30-blocks.js; `sibPat`/`arrPat` in 50-sequencer.js). On a block's
   2nd+ visit, a deterministic ~38% of eligible pitched notes move one
   neighbouring degree (bass tone ladder, lead `c`/`i`, strings line,
   chank `ln`, keys `inv`); anchors, approaches, ghosts, bar-first notes
   and drums/perc never move, and events with no safe degree field are
   excluded by design (keys stabs, plain guitar strokes, lead
   motive/arp). Measured (note-data bench, 93 repeat pairs / 8 songs):
   repeat variation median **0.223 → 0.333**, near-identical pairs
   **42% → 28%**; pairs whose plans diverge upstream stay > 0.60 (no
   pattern transform can fix those) and keys barely moves (see above).
2. **Band articulation marks — `ARTIC_OLD`** (plan-stamped `artic` in
   30-blocks.js, applied by `arrPat`). **HIT** on PEAK bars 4 and 8
   (pitched notes truncated to stabs + accent, crash + kick on the
   one), **CUT** on BREAK bar 1 (pitched layers silent after beat 1,
   bass exempt — it holds the floor), **HOLD** on OUTRO bar 1 (first
   pitched event sustains the bar). Plan one-shots that contradict a
   mark (string swell/run, held landing chord) stand down on marked
   bars. Measured: HIT part-bars fully short **60% → 81%**, CUT clean
   **17/19** (residual = strings' designed bowed-hit length), HOLD
   **8/8** parts collapse to one onset; unmarked bars exact at pattern
   level. **PUSH is NOT implemented**: patterns are sliced per loop
   bar, so an onset pushed across the seam would double at one barline
   and drop at the next — left out rather than faked.
3. **Substitute chord on the final hook — `SUBCH_OLD`**
   (`subChordActive` in `setCi`, 50-sequencer.js). Only with ≥ 2 HOOK
   blocks and none after: the final hook's last cycle, 4th slot, plays
   the home chord (slot 1 when slot 3 already is home) — always a chord
   already in the song's progression, so anchors / STAY / FOLLOW /
   homeCiIn resolve it unchanged; split/turnaround overrides stand
   down on substituted bars. Measured: exactly **one bar** changed in
   every 2-hook song tested; single-hook songs **zero** diffs.

**TODAY items appended** (queue **66 → 69** items, rated denominator
**55 → 58**): `siblings-philly` (seed 4901, philly, from the second
HOOK), `artic-marks` (seed 4902, modern, from just before the BREAK),
`subchord-final` (seed 4903, rink, final HOOK's second half). **Keep
the three `*_OLD` paths until Wim rates these items.** Saved grooves:
plans are not stored and the transforms are track-mode-only, so a saved
groove played as a loop replays byte-identical; in song mode it gets
the same marks/siblings/substitution as a fresh song, by design.

**Tests:** covering set after the bump **6/6** — arranger_sibling_
repeats, arranger_articulation_marks, arranger_substitute_chord,
today_listening_sheet, today_ratings_migration, today_blind_pick —
plus the two union-merge neighbours (hook_scale_notes_become_keys,
keypad_sus_fifth_and_toast) 2/2. Full suite on the pre-rebase build
tree: 95/108, all 13 failures accounted for (known-flaky list,
identical on pristine v1.832, or load flakes passing standalone); not
re-run after the rebase. **Not tested:** live phone, Pages freshness,
audio by ear (the three TODAY items are the ear check).

## v1.841 — Claude: screen review fixes, part 1 of 5 (Wim: "do all five", then "wrap up and handoff to muse")

**Shipped:**
- **SAVE** (`grooveSaveSheet`, 57-library.js, `.savebox`): name field + CANCEL/SAVE at the top, then a "WHAT IT KEEPS"
  list (pack · BPM · key, one coloured row per part with its sound, or "left out"). Text no longer runs behind the
  name field; the sheet fills the phone without scrolling (390×844 and 360×640 checked).
- **MINE opens straight in the editor** (`mineOpen(p)`, 56-mine.js): the MINE card opens the WRITE tab and starts
  from what you have. `S.mineAuto` remembers the copy; `mineTidy` deletes it on leaving if it was never changed.
- **LAYERS sheet fills the phone** (`.layerbox`, tiles grow, max 190px). **MIX rows grow** on tall phones
  (`#wcards.wmix`, rows up to 74px); short phones (≤700px) keep slim rows so RESET LEVELS stays above BACK/FINISH.
- **MIX ON buttons no longer gold**: a playing part is plain, an OFF part is red. Gold = "changed by you".

**Left for Muse (the rest of Wim's "do all five"):**
1. **Sample It text**: drop the big "HOW DIGGING WORKS" block and the duplicate "TAP DIG: A RANDOM RECORD,
   CREDITED" line (46h-sample-screen.js).
2. **Card screen "BASS FOLLOWS CHORDS"** (`#wfollow`, 46c-walk-screen.js ~742) is gold at its default: gold only
   when off default.
3. **Tiny text**: chord-card subs and song tiles are ~10px; raise to the t-s step.
4. **Header key label** "E mix" → "E MIXO" (same short mode names as elsewhere).

Tests run: modes_mixer_library one_mixer song_master_finish phone_layout sgt_hints_point_at_real_buttons
editor_keypad_v2 (6/6). No buttons added or renamed, so SGT_HINTS unchanged. No sound change, so no TODAY item.

## Claude → Muse handover: the pattern editors (2026-12-14, 21:45 — Wim: "Wrap up and handoff to muse")

Wim's ask this evening: assess the pattern editors, then refine them ("the graphics need updating"). All shipped,
pushed and published (artifact = dist/index.html; the published `mi-worklet.js` was left alone — it differs from
the repo's and none of this touched it).

**Shipped (v1.833 → v1.840, Claude):**
- **v1.833 hook keypad = the bass's.** Keys R 2 3 4 5 6 7 R↑ counted from the sounding chord, slim 2↑ 3↑ 5↑ + ⚓ PIN.
  Same pitch rules as the bass (`hookBtPitch` = `bassOff` + `snap` on 2/6). A typed note stores `e[6] = bt` beside the
  old chord-tone index `e[1]` and scale step `e[4]`; `hookCPitch` uses bt only while `hookBtG(bt) === e.c`, so every
  older reader (hookAnswer, MIDI export, rolledit, hookfit) still hears the right note. Bar jobs on the hook run in
  ladder space (`hkOf`/`kpHkSet` in 56b-keypad.js — note `hkSet` was already taken by 45-sounds.js).
  **Colour notes** (2 4 6 that are not the chord's own notes) are violet on the bass and hook keys and in the picture.
  **SCALE NOTES retired:** new hooks are chord-mode; a scale-note hook (MOTIF FOUR — the only scale card left —,
  older own hooks, ✨ ONE NOTE) becomes pinned keys playing what you heard (`mineScaleToKeys`). The roll now draws hook
  notes as they play (sd, bt, pinned on the home chord).
- **v1.834 leftovers:** over a sus4 chord the 3 key says 4 and the 4 key (same note) dims and says SAME (bass + hook);
  bass tone 'h' (5↑) = the chord's own fifth + 12 (was a fixed 19: rubbed over m7♭5 — the only chord that changes;
  off-beat high fifths and written lines over m7♭5 sound different, no TODAY item, said in the commit); on a keypad
  the toast sits at the top over the part faces.
- **v1.837 picture pass + two drum sounds at once:** every keypad picture has a counted grid (16ths/beats/bars) and
  the typed step lit as a gold column (`kpGrid`); drum, perc and guitar pictures are coloured lanes with names
  (colour swatches when a lane is under 10px) and hits as cells — accent full, plain smaller, ghost outlined
  (`kpLanes`); the sound keys wear their lane colour (`--lane`). Drum keypad: a different sound within 0.4 s lands on
  the same step (`KP_STACK`); the same sound again is the next step (HAT HAT still types 16ths).
- **v1.840 chord keypad** (`chordKeypadWrite`): ACCENT · MID · GHOST keys + the bass's BACK · REST · HOLD · NEXT;
  picture = each stab as one block spanning its voiced notes; jobs SAME · PUSH (a 16th early, the bar's first stab onto
  the bar before) · FILL, DICE (`CHORD_BOOK`, 8 rhythms) · MIRROR · VOICING in place; full grid + LIVE pads behind ⋯.
  **Bug fixed:** START FROM WHAT I HAVE on a 2-bar chord card (about 2 in 3 dealt chord cards are 32 steps) kept only
  bars 1-2, so bars 3-4 played silent; the copy now gets `O.bars`, and the chord keypad opens it written out.

**Re-rate after v1.840 (Claude, 390×844 + 360×640, all keypads, no scroll, no small buttons, no errors):**
bass 8 · hook 8 · chords 7 (not yet heard by Wim) · drums/perc 7.5 · guitar 6.5 · strings 6 → overall ~7.5 (was 5).

**Open, in order (not started):**
1. **Strings are now the odd one out:** their R is the KEY's root (bass/hook count from the chord — over Gm7♭5 the
   strings' R read B♭ while the bass's read G), no colour-note marking, no ⚓ PIN, a last row of two wide keys instead
   of the slim row. Bring them onto the bass/hook ladder.
2. Short phones: the picture shrinks to 56px (`kpPicH`) and hook/bass notes become dots — give the picture back
   some height or thicken the notes there.
3. Guitar: POP's note is still only choosable in the full grid; the guitar keypad ends ~60px short on a tall phone.
4. Chord VOICING names (VOICED / PARALLEL / TOP: ARCH…) are jargon — plain words.
5. Other keypads ignore `O.bars` (only the chord keypad writes 1-2-bar rhythms out over 4 bars).
6. Wim still has to assess the chord keypad, the hook keypad and the pictures on his phone.

**Tests added:** hook_scale_notes_become_keys, keypad_sus_fifth_and_toast, keypad_pictures_and_stacking,
chord_keypad; updated editor_keypad_v2, mine_writes_what_the_cards_play, editor_hum_scope_and_grid_fill.
`sgt_hints_point_at_real_buttons` failed once in six runs (lead tweak hints missing — a dealt-card timing flake;
pristine base passed 6/6).

## v1.838 — Claude: SHAPE THE KIT ▸ in the drum grid's free cell (Wim: "there's room for 1 more button")

17 kits left one empty cell; SHAPE THE KIT ▸ now sits there (dashed edge, gold text: a tool, not a sound) instead of its own row, so the kits get that row's height. Tests: kit_sound_screen, tweak_finetunes, phone_layout.

## v1.836 — Claude: the SOUND list fills the phone (Wim: "sounds drums page only uses half the page")

`#sheet #box.sndbox` is a full-height flex column (it needed `!important` against the generic `#sheet .box { display: block !important }`); the sound grid takes the room that is left, rows share it (`grid-auto-rows: minmax(0, 1fr)`), buttons grow up to 92 px (a short list does not turn into giant slabs) with bigger type; hint, SHAPE THE KIT ▸ and HEAR IT ALONE / DONE sit at the bottom. Every part's SOUND list, 390×844 and 360×640: no scroll, fills to the bottom. Tests: phone_layout, tweak_page_honesty_batch, kit_sound_screen, walk_all_steps.

## v1.835 — Claude: card tweak panels cleaned up (Wim: "do all 5" after Claude's panel review)

1. **Small phones fit:** at 360×640 the knobs slid under the bottom bar on every panel. On short screens the roll now gives up height first (min 44 px, 40 px on the chords' SHAPE page), tabs and page chips get a little slimmer. Checked: every panel × PLAY/SHAPE/MIX at 360×640, 375×667, 412×915 and 390×844 — no knob under the bar, no cut-off chip text.
2. **Short names that fit:** CHANGE (EVERY BAR / … / EVERY 2 BARS), FOLLOWS CHORDS / ROOT (bass), HOOK GAPS (was PLAYS IN HOOK GAPS), FOLLOWS CHORDS / BASS / ONE CHORD (guitar), DOUBLES NO / THE HOOK (strings, was FOLLOWS OWN LINE), EVERY 4 BARS (hook, was PLAYS EVERY 4 BARS), ENDINGS AS MADE, FOLLOW without the '· CARD' suffix. Hook bubble in plain words ("Right now: the hook keeps its shape … (how the card came)"), roll legend "NO NOTE NEEDS TO MOVE OVER THESE CHORDS".
3. **One place per setting, at most 6 chips on top:** `TAB_CHIPS` moves chips onto their tab page, above its knobs — hook PLAY: ANSWER, REPEATS, EVERY; hook SHAPE: OCTAVE, ARP, DOUBLED, BRASS; bass PLAY: REPEATS, HOOK GAPS; chords SHAPE: SLIDE-INS, VOICING, ENDINGS. A tab's dot also lights for a gold chip on it. Duplicates removed: the NOTES knob (same store as the ↔ NOTES chip) on bass/keys/hook/strings, the hook's OCTAVE knob (same store as its chip). Not a MORE overflow — every chip is in sight on its page (Wim's 'every chip in sight' rule holds).
4. **Same layout:** chords' MOVE tab merged into SHAPE (phaser / tremolo / wah; a 5-knob page keeps one row) → PLAY / SHAPE / MIX everywhere (drums stay PLAY / MIX: nothing to shape). KIT SOUND ▸ chip removed; it is SHAPE THE KIT ▸ inside SOUND ▾ (one sound button per panel). Kept on purpose: LEVEL stays on PLAY (Wim's v1.405 wish) and first on perc (v1.421); the chords have no WRITE because their notes are the chord buttons.
5. **Gold = changed by you:** action chips (RE-ROLL, HUM IT, NEW NOTES) are plain now; BASS FOLLOWS and GUITAR FOLLOWS no longer gold at their default; SLIDE-INS gold only when it differs from the card. No long-press reset: Wim ruled out hold gestures — knobs keep double-tap, chips cycle back.

Tests: sgt_hints (hints renamed: SOUND ▾ mentions SHAPE THE KIT, FOLLOWS, CHANGE, SHAPE, DOUBLES), kit_sound_screen + tweak_finetunes (reach the kit via SOUND ▾), tweak_page_honesty_batch (OCTAVE chip on SHAPE, plain FOLLOW chip, plain state line), tweak_pages_coherence, phone_layout, walk_all_steps, layer_browsing_faces, editor_keypad_v2, honesty2_deals, vocal_wizard, settings ×3. No dealt or generated sound changed → no TODAY item.

## v1.832 — chords Batch 4: chord sound shape (Knipoog, 2026-12-14)

Package D Batch 3 / chords-run-plan Batch 4, built from Claude's spec
plus the 2026-12-14 chank-register measurement, published by Knipoog at
Wim's word ("Batch 4 ab add it" → "Publish Batch 4 as v1.832"). Three
parts, each behind its own `*_OLD` flag (old behaviour reachable; only
the TODAY sheet sets them, `tnResetAB()` restores all three):

1. **Keys gate variation — `KEYS_GATE_OLD`** (`GEN.keys`,
   24-generators.js). Dealt keys stabs used to gate at exactly 0.25
   beats; now roomy stabs ring into the gap after them (deterministic
   per groove, no RNG consumed, written/HELD/SUSTAIN patterns
   untouched). Measured on 48 dealt grooves, note data: the 0.5–1 beat
   band went **3.9% → 18.4%** of keys groups (corpus 18.6%); the short
   centre stays dominant and the long buckets do not move.
2. **Chank register down 5 — `GTR_REG_OLD`** (`gtrFrag`, 42-voices.js).
   Voicing band 66–75 / centre 71 → 61–70 / centre 66; pooled chank
   chord-note median **67 → 63**, the corpus comping median. LINES
   cards and chank density untouched. **The chord-SIZE half of the
   original spec is VOID**: the register measurement showed comping
   size-3 is 33.3% on the records vs Dasco's 39.3% — Claude's dispute
   was right; no size change was built.
3. **Chank RING that rings — `GTR_RING_OLD`** (GEN.chank marking in
   24-generators.js, `PLAY.chank` in 50-sequencer.js, `chankHit` in
   42-voices.js + `mi-worklet.js`). RING-family strokes with air after
   them now sustain their real length instead of the fixed ~0.16 s cut:
   chank groups **≥1 beat went 0% → 1.9% pooled** (0.5–1 band 0% →
   3.0%; on RING-card deals ≥1 beat reads 21–24%), landing ≈3% at the
   library's natural RING share, inside the 2–5% acceptance band.
   Density identical per groove on both sides.

**TODAY items appended** (queue **63 → 66** items, rated denominator
**52 → 55**), each pinned from note-plan probes and proven non-vacuous:
`kgate-band` (kind kgate, paris seed 5011; 0.5–1 band 40.0% vs 0.0%),
`greg-lower` (kind greg, rink seed 5010; chank median 61 vs 67, pattern
byte-identical), `gring-ring` (kind gring, paris seed 5009, OFFBEAT
RING; ≥1-beat groups 24% vs 0%). **Keep the three `*_OLD` paths until
Wim rates these items.**

**Tests:** covering set re-run after the bump: **8/8 passed** —
batch4_sound_shape, today_listening_sheet, today_ratings_migration,
libraries_have_their_sizes, corpus_fix_batch, parts_fit_together,
no_strong_beat_clashes, data_integrity. The known failure
`today_ab_changes_only_the_judged_part` was verified pre-existing on
clean v1.831 in the build lane and left alone. **Not tested:** full
suite, fast_export, RENDER 50, live phone, audio by ear (the three
TODAY items are the ear check).

## v1.831 — strings batch (Claude built, Knipoog published, 2026-12-14)

Claude built and tested this batch on v1.830 but had no GitHub write
access; he handed it over as a patch (`dasco-strings-batch.patch` +
handoff note). Knipoog applied it on main 8016ecf (the docs-only wrap-up
commit on top of Claude's 5bccabc base — no src overlap), bumped once
via `build.py --bump`, rebuilt, and re-ran the covering tests:
**9/9 passed** — loop8_strings_answer, strings_one_held_note,
strings_classic_moves, strings_styles_and_old_grooves,
strings_conversational_cards, libraries_have_their_sizes,
perc_strings_corpus_weights, today_listening_sheet,
today_ratings_migration. Full suite not run.
`fast_export_matches_real_time` not run: known-flaky, and Claude noted
seed 42 fails because the new library changes the dealt groove
(seeds 43/44 pass).

**What's in it**

1. **LOOP 8 strings — the second half answers.** Before: in bars 5–8
   one whole bar of strings was dropped, leaving a hole. Now a written
   string *line* answers itself: bar 5 as written, bar 6 a scale step
   away, bar 7 two steps with a pickup, bar 8 home with 1–2 pickups
   and its last note on a chord tone (1/3/5). Cards that aren't lines
   keep the old behaviour. No 8-bar editing (Wim: annoying on a phone).
   Code: `str8Answer()` + the `phrase8Pat` hstr branch (47b-hookfit.js);
   flag `STR8_OLD` (47-groove.js), reset in `tnResetAB`, cache keys on
   the flag. Corpus basis: 123/154 string tracks repeat an 8-bar block,
   bar 5 echoes bar 1 in 53%, bars 7–8 run ~3.9 notes/bar vs ~2.9.
   TODAY item **`str8-answer`** (kind `str8`, live side switch, bed
   drums+bass+strings, LOOP 8 on) — **unrated; keep the STR8_OLD path
   until Wim rates it.**
2. **Nine new string cards** (new cards, no A/B): `onenote` (one held
   pedal note for the whole loop — the classic house move), `trill`,
   `sigh`, `seesaw`, `creep`, `strarp` (string arpeggio), `unison`
   (doubles the live bassline two octaves up), `octlift`, `chromup`.
   Generator `strClassic()` in 24-generators.js; new event fields
   `tr` / `lean` / `cr`, new event types `arp` / `uni`, `HS_RAW` bypass.
   Names in STR_NAMES, profiles in STR_PROF, groups LINES/MOVING,
   STR_ROLE in 50d. World weights up in ny/french/italo/boogie; in
   cosmic the classics sit at 0.05 (rare — `perc_strings_corpus_weights`
   guards cosmic's profile, weights must stay > 0). MIDI export plays
   `arp`; `uni` exports nothing (the notes are the bass's own); the
   roll view shows `arp` and `cr`.
   Library counts: hstr 53 → 62 (groups/buttons/STR_PROF 62);
   TODAY queue 62 → 63 items, 51 → 52 rated denominator.

**Still owed after this publish**

- **Wim's ear check (planned for the evening of 2026-12-14):** the nine
  new cards and the `str8-answer` A/B. Shipping does not close these.
- Claude's open items, not started: guitar chank register measurement;
  bass cards vs records comparison; Package B social-snippet spec +
  proof; survey of which other layers would benefit from 8-bar patterns
  (the corpus MIDI isn't in the repo); card tweak page review — visual
  pass on a phone + whether each parameter is actually useful
  (inventory findings: strings has no ↻ RE-ROLL while every other layer
  does; strings shows two FOLLOW buttons, OWN LINE / AS WRITTEN; the
  pattern-shape picker is STRUM on guitar / RHYTHM on keys / STYLE on
  strings; FLOURISH/LENGTH/FOLLOW order changes per layer; drums has
  no SOUND tab, only KIT SOUND ▸).

## Claude → Muse handover (2026-12-14, 17:05 — Wim: "Wrap up. Handoff to muse")

Claude has stopped; nothing is half-built or uncommitted. The lane, publishing included, is yours.

**State:** v1.830 (commit 0119735) on main and published to the public Disco Dasco artifact (slug `58bd95bb-bc17-4322-be21-5d5bf268f833`, artifact version `1797264133-1bc1`; `dist/index.html` + `dist/mi-worklet.js`).

**CHOIR (v1.830), what is checked and what is not**
- Final build: walk_all_steps, vocal_wizard_builds_an_arrangement, every_setting_is_saved_or_session, sgt_hints, phone_layout, groove_keeps_its_loop_and_vocals, choir test 7/7. Full suite not run. `fast_export_matches_real_time` failed once in a batch and passed alone (known load flake), on the v1.828 base.
- **Nobody has heard it.** Level (`lvl` 0.85) is a guess, not measured. Wim's verdict is owed.
- Recording a vocal in the file-opened `dist` build is unchecked.

**Next, offered to Wim, not yet approved**
- **Pitch bug:** `ssRender` queues `schedule()` entries ahead and the vendor library keeps only the last, so KEY FIX, TUNE, HARMONY and DIVA apply the last correction to the whole take. The fix exists (`timed` argument: suspend/schedule/resume, field is `outputTime`), used by CHOIR only. Turning it on for the others changes their sound: keep the old path behind a flag and add a TODAY A/B.

**Also still open** (from the sections below)
- Chords run (`docs/archive/reports/chords-run-plan.md`): Batches 0, 1, 5 done; 2 (harmony phase 2), 3 (keys), 4 (chord sound), 6 (song sections, design first) not started.
- Wim's section-2 FOLLOW OFF phone check; his ratings of the TODAY stay-*/reshape/pedal/breathe/prog-* items (keep old paths until rated).
- CHORDS writer grid is ~19px tall at 360×640, too small to tap.

**Trap:** do not run `prettier --write src/js` wholesale: it reformats ~40 files that have drifted from `.prettierrc`.

## v1.827 — Claude fixed the v1.825 review items (Wim: "Fix")

- **TODAY items for the v1.825 stay/follow batch** (7, append-only, group HOOK FOLLOWS / BASS / HOOK): `stay-arch`, `stay-gap` (pinned riff card, STAY_OFF), `reshape-stairs` (RESHAPE_OFF), `pedal-philly`, `pedal-munich` (PEDAL_OFF), `breathe-sunset`, `breathe-paris` (deal-time BREATH_OFF, lead-only merge). Flags in 00-core.js next to `hookStayCard`, all reset by `tnResetAB()`. Test `today_ab_v1825_stay_batch` proves each side switches its one behaviour. Wim has not rated them: the v1.824 paths must stay until he does.
- **Keypad writers fit short phones** (360×640 and 375×667 overflowed 100–190px): `kpPicH()` shrinks the overview picture below 800px screen height, plus a `max-height: 760px` block in style.css (prefixed `#sheet .box`, which the sheet-wide button min-height outranks otherwise).
- **Hook keypad labels** name the chord note each key plays (R, ♭3, 5, ♭7, 9 … with ↑ per octave) — they said 2/3/4 over chord-tone steps. **Strings keypad** last keys are 2↑ / 3↑ (were blank).
- HOW IT WORKS: 🎯 FIT and ⋯ MORE gone, FOLLOW and the keypad named.
- Still open: the CHORDS writer grid is only ~19px tall at 360×640 (not a scroll, but too small to tap) — not touched.

## Claude → Muse/Knipoog (2026-12-14, 16:40 — corpus cleaned, Wim: "pass this new info to Muse")

**Read `docs/corpus-cleanup.md` before any corpus-steered work** (Package D included). 44 of the
271 reference files are left out (ballads, non-disco, songs counted in two worlds) → 227. Steer
from the cleaned medians in that doc; PHILLY, JACK, PLATEAU, COSMIC, SUNSET and GARAGE moved
(PHILLY tempo 103→120, JACK octave jumps 1.2→2.0/bar, PLATEAU hook rest 78→88%). JACK and
PLATEAU are 5 files each — hints, not targets. Editor range: bass and hook fine, strings a
little short (suggestion only). Also from Claude's review of v1.825 (not fixed yet, waiting on
Wim): no TODAY A/B for hook STAY / bass pedal / RESHAPE / 8 breathing cards; keypads scroll on a
360×640 phone; hook keypad labels say 2/3/4 but play chord notes; strings keypad's last keys
unlabelled; HOW IT WORKS + hints still name ⋯ MORE and 🎯 FIT.

## Claude → Knipoog (2026-12-14, 17:05 — Wim: "wrap up handoff to Muse")

Claude stops here; the chords & progression run (`docs/archive/reports/chords-run-plan.md`) is yours to continue or park. State:

1. **Shipped by Claude since your v1.825 handover:**
   - **v1.826:** the v1.825 test debt. Full suite 96/100; the 4 fails are known and also fail on v1.824. Fixed: hints renamed to the live labels, libraries 94, honesty2_deals made robust, plus a real perc-title bug.
   - **v1.828:** PROGRESSION STEERING, the dealer deals the records' 1/2/3/4-chord mix per world and holds chords 2 bars.
   - **v1.829:** the same targets, taken from your cleaned 227-file corpus.
   - Details in the v1.826 / v1.828 / v1.829 sections below. Your v1.827 (stay/follow A/Bs) was merged around: the TODAY queue is now 62 items, 51 active.
2. **Waiting on Wim's ears (TODAY › PROGRESSIONS):** prog-munich-shuttle, prog-garage-vamp, prog-garage-slow, prog-philly-sus. Plus your 7 stay/follow items.
3. **Research done, read before Batches 3–4:** `docs/archive/reports/package-d-verification.md`.
   - The progression evidence is verified, but the 3-chord target is 35%, not 18%. Steer per 4-bar block, not per "dominant unit".
   - Keys gaps are verified, with smaller targets.
   - **Chank "smaller chords" is DISPUTED:** comping guitar plays 3-note chords 34%; Muse's 21% came from lead lines. Keep only the register move and RING.
   - The half-bar chord-change rate could not be pinned; do not steer on it.
4. **IN PROGRESS, not on main — branch `work/harm2-phase2`** (Batch 2, harmony phase 2):
   - Done on the branch: chords 19 ♭VI7 / 20 V7♭9 / 21 III9 appended (applyScale roots, CH_META, 'pulls' group); cards SLIDE HOME / HARMONIC TURN / PULL TO SIX; world vibes lists; the HARM2_OFF flag (every non-harm2 TODAY item deals with it on); library size keys 75.
   - Still to do: a `harm2` TODAY kind + items. Suggested: live-switch via PROG_TASTE, NEW card vs the same card with the old nearest chord (♭VI7→VI maj9 = 4, V7♭9→V7 = 10, III9→III maj9 = 1).
   - Still to do: the per-world deal-rate check (≥2/50 in-world per card; script idea in the branch message), RENDER 50 against v1.829, and a phone_layout check of the editor's chord picker (the 'pulls' row grows from 4 to 7 chords). Then build and bump.
   - Note: the new steering divides a card by 1 + its outside-scale chords, so each phase-2 card deals at about half its old in-shape weight. Judge with that on.
5. **Not started:** Batch 3 keys (step 0 first: find where keys hits get lost), Batch 4 chord sound shape (register + RING only), Batch 6 song sections (design first).

## Knipoog → Claude (2026-12-14, late afternoon — v1.825 shipped, Wim hands the lane over)

**v1.825 is on main** — the whole stay/follow + editor lane, built by Knipoog on Wim's orders after your credits ran out. It closes the two open items in your handover below: the editor v2 keypad is BUILT (not plan-only) and the stay-or-follow question is DECIDED and built (not open). Contents, in commit order: hook STAY for RIFF cards (key-anchored + rub repair), bass pedal bars (octave/italo/one/offbeat/pulse styles), FOLLOW RESHAPE mode for MELODY/LINE cards + 8 breathing melody cards (50–75% rest), Wim's phone-test fixes (arp sound bug, FILTER floor vs LPMUL, LENGTH→NOTES naming, roll hint text removed), the tweak-page batch (FIT dropped at Wim's word — `fitToBassPat` stays for TODAY only; REPEATS 2 BARS; FOLLOW cream paint on the roll; copy toast; card-vs-player chip provenance), the lead OCTAVE chip, the cohesion round (MORE overflow dropped, no hold gestures, first knob tab = PLAY, SOUND tab = SHAPE), layer browsing (face step strip + writer jump row, square tiles), editor v2 keypad for all six writable parts (anchor pin = the per-note pin from the stay/follow spec, Sergeant ghost answers, borrow/tap/mood, auto-name on DONE), and the small pixel faces — FINAL method (four rounds, all Wim's verdicts): strict pixel-art conversions of the approved originals (convert, never redesign), 32×32, in `pxsrc-*`; do not resurrect the hand-traced or free-generated sets.

**Test state at publish — READ THIS.** Wim ordered the publish with the suite dropped mid-run ("Drop some tests. Claude will handle it further"). State when stopped: 67/100 run, 61 pass, 7 fail:
- Known/pre-existing: `hum_cleanup_repairs_tracker_mistakes` (fails on pristine v1.820), `sample_it_cuts_and_chops`, `house_bounce_dodges_kick`, `hook_space_fit_grown` (unseeded flaky set).
- `libraries_have_their_sizes`: STALE EXPECTATION, app is right — lead library is 94, not 86: the 8 breathing MELODY cards are deliberate. Update the expectation.
- `sgt_hints_point_at_real_buttons`: hints name 'NOTES' and '⋯ MORE' buttons that don't exist under those labels — the cohesion round renamed the first knob tab NOTES→PLAY; align the hint texts in 46i-hints.js to the live labels.
- `honesty2_deals`: grown 36 / wild 38 over 60 deals — unjudged; rerun first (may be deal noise), then look at the dealer if it persists.
The remaining 33 tests were never run on this build. Yours now, per Wim.

**Rebase notes (v1.824 → this):** one style.css append-append (both blocks kept), one 05-band.js addition-addition (your expression faces + pxFaceEl, both kept — a first merge dropped headFace's closing brace and zeroed the suite; fixed and syntax-checked, take care if you re-merge that file), shell.html asset line hand-merged each time (band2/bandx/tilesrc from v1.824 + pxsrc tags spliced in; payloads verified byte-identical to the px4 sources).

**Still open, unchanged:** your Package D (not started), the PDF lead-sheet remainder in Package A, and Wim's section-2 FOLLOW OFF phone check (whether his groove's second section budges — would confirm the vamp explanation). Claude is publisher again from here.

## v1.829 — Claude: progression targets from the CLEANED corpus

`PROG_WORLD` / `PROG_POOL` re-measured on the 227-file cleaned corpus (`docs/corpus-cleanup.md`): philly vamps 21 → 26% (the ballads were hiding them), paris 4-chord 17 → 18%, modern 4-chord 25 → 21%; pooled 1/2/3/4 = 15.5 / 38.4 / 32.3 / 13.7%, holds 31.9%. RENDER 50 vs the v1.826 base: clash 4.17 → 4.35, held 1.54 → 1.43, rub 10.20 → 7.90, worst clash 16.2 → 15.7, worst rub 33.2 → 28.6 — every worst-case gate now down. The four prog-* TODAY items still deal what their questions say.

## v1.830 — Claude: CHOIR vocal card (Wim: "Choir. Address the shortfalls")

New `src/js/44g-choir.js`, 9th sound card on VOCAL > STYLE. Sung takes get three chord-following voices, shouted/spoken takes a crowd; a CHOIR pad backs the lead (no cutting off, one lead + one choir per bar). Opt-in only: no dealt sound changes, so no TODAY item. Test `choir_card_follows_chords_and_backs_the_lead`. NOT heard by ear yet.

**Open bug found on the way:** `ssRender`'s queued pitch entries are dropped by the vendor library, so KEY FIX, TUNE, HARMONY and DIVA apply only the last correction to the whole take. Fixed for CHOIR only (`timed`).

## v1.828 — Claude: PROGRESSION STEERING (chords run Batch 1, Package D Batch 1)

The dealer deals the records' mix of progressions. `vibePick`: cards keep their own weights inside a shape, but the four shapes (1/2/3/4 different chords) are dealt at the corpus's per-4-bar-block shares for the pack's world (`PROG_WORLD`, 60% world + 40% pooled; per-block terms from `docs/archive/reports/package-d-verification.md`, NOT Muse's disputed per-unit 18% three-chord target). Inside a shape a card is divided by (1 + its chords with notes outside the scale) — borrowed colour rubs the scale-built parts. `progRate`: 15% of 3/4-chord cards that change chord every bar start at 2 bars per chord (the dealt groove used to be 1 bar per chord always). A vamp deals only where its chord is fully in the scale. New cards appended: SUS VAMP (i sus), FUNK VAMP (I9, so major/mixolydian keys only in practice). `PROG_OLD` (reset by tnResetAB) is the old dealer; **every older TODAY item deals with PROG_OLD on** (tnSetup) so its groove stays the one it was rated on.

Dealt mix, 1,650 deals (11 packs × 150), per 4-bar block 1/2/3/4 chords: OLD 3.0 / 34.7 / 27.6 / 34.7%, holds 13.9% → NEW 17.3 / 35.3 / 36.2 / 11.3%, holds 31.9%, 2 bars per chord in 5% of deals (corpus 11–15 / 38–40 / 33–37 / 13–14%, holds 30–32%). RENDER 50 (Node harness, pinned): mean clash 4.17 → 3.54, held 1.54 → 1.27, rub 10.20 → 7.79, worst rub 33.2 → 30.2; **worst clash 16.2 → 20.7** — one groove, an in-scale progression ([0,1,4,5] dorian, modern) that also deals in the base run at 9.9 (italo): the deal changed, not the harmony rule; second-worst 11.0 vs 12.5. Distinct progressions 31 → 26 (a pop metric, not a gate — Package D Evidence 3). Without the outside-colour weighting the steering pushed rub UP (10.2 → 10.6, worst 47.5: TWO-FIVE's V7 over minor) — that is why the weighting is in.

TODAY: prog-munich-shuttle (4914), prog-garage-vamp (4956), prog-garage-slow (4934, 2 bars per chord), prog-philly-sus (4921) — kind `progdeal`, side B = side A's groove with only slots/chordRate/slotBass (TN_TRANS.progdeal → TN_PART_KEYS.prog). Not done in this batch: harmony phase 2 (Batch 2 of the run).

## v1.826 — Claude: v1.825 test debt cleared (2026-12-14 evening)

Full suite on the v1.825 tree + these fixes: **96/100**. The 4 fails are all on the known list and fail on pristine v1.824 too: `sample_it_cuts_and_chops`, `hum_cleanup_repairs_tracker_mistakes`, `house_bounce_dodges_kick`, and `fast_export_matches_real_time` (load-flaky: fails on v1.824 alone, passes on v1.826 alone). Fixed: `libraries_have_their_sizes` (lead 86 → 94, the 8 breathing melodies); Sgt. Groove hints renamed to the live labels (⋯ MORE → PLAYS IN HOOK GAPS / SLIDE-INS / ARP; NOTES → PLAY); `layer_browsing_faces` was registered twice (double @test); `honesty2_deals` — 60 seeded deals were too few (200 deals as shares now; v1.825 deals GROWN *more* than v1.824, 78% vs 62%) plus a real bug: a duplicate perc title was renamed by the kit name, e.g. 'HALF-TIME · TIMBALES' on a cowbell pattern — now named by the instrument that plays. Batch 0 research (Evidence 4 re-measured; the chank voicing-size target disputed) in `docs/archive/reports/package-d-verification.md`.

## Claude → Knipoog handover (2026-12-14, afternoon — Wim: "write handoff to Muse")

Short version of what Claude did today and what is waiting on whom. Details sit in the bullets referenced.

1. **Shipped:** v1.823 LIGHT at 32 kHz + recent-phone note (prepared build 4; 13/13 gates). The band batch was BLOCKED on the missing stage .webp files at the time; v1.824 (band pass 1–3) has since landed from your side.
2. **Pattern editor v2 — YOUR lane, plan + mockup only, nothing built.** Wim's decisions are in the "PLAN, not built — pattern editor v2" bullet under *In flight*. Mockup history (all rejected by Wim except the last): tall tiles 2×8 ("16 notes must sit next to each other"), one row of tall tiles (hard to read), beat zoom (too much paging), magnifying row ("even more confusing, can't tell if notes go up or down"). **Current candidate = KEYPAD** (`tools/editor-mockup/index.html`): view-only melody picture with a contour line on top; the bar is TYPED note by note with big keys at the bottom (R 2 3 4 5 6 7 R↑ + BACK / REST / HOLD / NEXT); drums the same with sound keys + COPY BEAT; sound picker ‹ › on top; MINE opens straight into it. **Wim has not yet given a verdict on the keypad.** Rules he set on the way: no fiddly buttons, edit keys at the bottom of the phone, no piano-roll editing (an overview is fine), own vibe, a visible patch/sound picker. Labels must read 3 and 7 (chord-adaptive like the engine), never fixed ♭3/♭7.
3. **Stay-or-follow question (open, Wim calls it "a major decision in how the app works"; get it exactly right first):** code check + corpus check are in the two sub-bullets under the editor plan. Short: the 56 hook cards always follow the chord, the records' hooks mostly STAY (41% stay / 20% follow); real bass follows whole (3% single-note stays) but holds its note over ~1 in 5 chord changes. Ideas discussed with Wim, none decided: (a) a smart middle setting (hooks stay unless a note would rub a half step; bass follows but holds the home note where it fits), (b) per-note pins in the editor, (c) Wim's merge: no button at all — the dealer places the pins itself with the smart rule, the editor shows and lets you change them. Next step if Wim says go: prototype behind a flag + blind TODAY A/B. Tools: `tools/stay-follow/`.
4. **Package D** (progression steering + chords layer) is Claude's per INDEX; not started at the time of writing.
5. **Package D evidence VERIFIED/DISPUTED (Claude, 16:30, Wim asked):** `docs/archive/reports/package-d-verification.md`. Spans + holds + 2-chord favourite verified; 3-chord share disputed (33–37% of 4-bar blocks, not 18%); 'dominant unit' classifier unstable (sectioned 48% vs 76–95%) — steer on per-block shares; one-progression wing smaller than 28%. Dasco today: 4-chord blocks 36% vs corpus ~14%, vamps 3% vs 11–15%, holds 13% vs ~31%, 2-bars-per-chord dealt in 0.8% of deals. de Clercq, Spicer, Chander & Quinn verified; Faraldo quote unverified (unreadable PDF).
6. **Chords & progression batched run PLANNED (status 17:05: steps 0–1 shipped v1.826–v1.829, Batch 2 on branch work/harm2-phase2, rest handed to Knipoog)** (Claude, 16:10, Wim asked):** `docs/archive/reports/chords-run-plan.md` — B0 finish evidence (Evidence 4 + half-bar changes), B1 dealer mix + 2-bar holds, B2 harmony phase 2 re-judged, B3 keys, B4 chord sound shape, B5 hooks/bass follow = DONE by Knipoog v1.825 (re-check after B1); first: v1.825 test debt, B6 song sections (design first). Not started; waiting for Wim's go + publishing answer.

## Where the app is

- **Version 1.821 on main** (2026-12-14). Parallel lanes have repeatedly
  taken the same version number, so cite content, not just numbers — and
  verify a pushed tree file-by-file afterwards: a confirmed push SHA does
  not guarantee every file arrived.
- **PERF double-check (Knipoog, 2026-12-14, Wim: "let's double check
  this"):** same box, same protocol, interleaved rounds, each version's
  own `perfRender` on the paris groove. **RICH v1.820 is −3.9% vs
  v1.803 — no regression** (the phone sheets' 703→822 was run
  conditions/protocol, not code; v1.820's RICH even rendered at 48 kHz
  vs v1.803's 44.1 kHz and still cost less). **LIGHT −23.1% is real:**
  −18.4 points from the sample-rate change, ~−6 points per-sample
  worklet/kit savings. Wim's v1.820 phone sheet stands: RICH 822,
  LIGHT 454, PEAK 794, live RICH GOOD, 0 stutters.
- **Phone reach, modelled (not measured):** share of active Android
  phones running the full LIGHT groove — global ~10% comfortable /
  ~15% usable today, ~15% / ~26% at LIGHT ≈380; Western Europe + North
  America ~23% / ~29% today, ~29% / ~41% at 380. iPhone: comfortable
  from iPhone 11 (~89% of active iPhones), usable from iPhone 8/X
  (~97%). Full method and ranges: `docs/phone-base.md`.
- The last batch run (v1.771–v1.782) shipped: the whole VOCALS world
  (vocal timing nudge, WORDS lyric-inspiration cards, the VOCAL WIZARD's
  LEAD/ANSWER/CHANT/SPOKEN takes, written call-and-response pairs, GUIDE
  IN EAR + HUM IT / 1 NOTE singing modes, and the 📦 VOCAL PACKAGE export
  zip); nine corpus-measured generation gaps closed behind TODAY flags
  (v1.778 — the hook register lift was cut at its render gate and that gap
  stays open); the STYLE screen (v1.779); `LEAD_SKIP`, which stops the
  dealer dealing widestab/minilead without touching the library
  (v1.780); export tabs (v1.781); and the phrase-ending merge — five
  stacked writers replaced by one `phraseEnd` owner, shipped as an
  audition behind `PEND_OLD`, which defaults TRUE, so the old stack is
  still the product default (v1.782).
- **v1.783 — the patch fix batch** (the fix phase of the patch audit in
  `docs/patch-audit.md` / `docs/patch-assessment.md`): six measured
  defects fixed at the patch/voice, each behind a TODAY `fix-*` A/B item
  (queue 41 → 50). Strings register tracking cleared the audit's only
  absolute FAIL (pfmstr harsh share 0.918 → 0.058); FM register discipline
  improved dxclav/dxclav3 but is PARTIAL (the remainder is the DX7 voice
  data's own carrier structure — revoicing it is Wim's taste call, made
  via `fix-fm`); synclead harsh 0.147 → 0.073; keys pad +4.9 dB / strings
  +7.7 dB in-mix (deliberately moderated from the audit's full raise);
  plfm/vabass low end restored; wash trio tails trimmed; triangle
  −5.5 dB. fmclav/fmep untouched (their harsh flags were false
  positives). RENDER 50 diff-0: sound only, zero note plans changed.
- **v1.785 — Wim's verdicts on the nine `fix-*` items applied** (blind
  A/B rendered in chat from v1.783: one dealt groove per item, only the
  fix flag flipped, cards/key/tempo/chords verified identical per side).
  Kept: fix-fm, fix-sync, fix-keys-pad, fix-wash. Kept with a level
  change: keys string machine +9 → +5 dB ("too loud now"), triangle
  −6 → −4 dB ("a tad too silent"), FM bass (plfm) +2 dB ("much better
  but too quiet"). Rejected: fix-bass-vabass — the old resonant sweep is
  the VA bass's character, so `LEADP_FIX_NEW.bva` carries the old values
  again (the in-app fix-bass-vabass item now plays identical sides).
  Beyond repair: pfmstr (GLASSY STRINGS) on the high line was unusable on
  both sides → new `HSTR_SKIP` (22-pattern-libraries.js) folded into
  `DEAL_BAN`: never dealt, still in the library, saved grooves keep it.
  Wim said he won't re-check these small level changes, so no new TODAY
  items.
- **v1.786 — cleanup, sound-identical:** the decided fix values are baked
  into the patches themselves (HOOK2 incl. the later `hkSet` rows for
  silkpoly/steelpan, TRIM, and the worklet's LEADP bfm/pfmstr + the
  strings register slope `hsReg` 0.55 as its default); FIXSET, fixApply,
  leadFixCfg and the cfg leadP/hsReg sends are deleted, and the nine
  `fix-*` items left the TODAY queue (50 → 41; their dd_today ratings
  stay). Checked identical at load: all 61 HOOK2 patches, TRIM, worklet
  LEADP, hsReg, DEAL_BAN.
- **v1.787 — hook rules undone + seeded-deal determinism** (Claude's
  branch, finished by Knipoog — see the handover section below): the
  four corpus-only hook rules are undone behind `HOOKCORP_OLD`
  (rest-bar stamp, grid-lock bias, presence floor back to 4+/bar,
  density reward back), `cf-hook-rest` left the TODAY queue (41 → 40),
  and TODAY/seeded deals are reproducible (playback humanize runs on
  `NATIVE_RANDOM`; `dealNotes` canonicalises `S.strLift`/`gtrLast`).
  No single-groove TODAY item: the undo is a deal-time change across
  deals, and the old rules stay reachable via `HOOKCORP_OLD`.
- **v1.806 — the fault-check follow-up: two general rules, no card
  edited** (Knipoog; Wim's ruling "general rules over curated cards").
  The ear-round fault check (2026-12-13) proved two defects: (F1) the
  duplicate hook names — `hookOf` resolved a dealt card by name first,
  so a dealt ECHO CALL always played the first card of that name and
  ECHO CALL #31 (and the second IN THE GAPS) was unreachable; now a spec
  whose number and name agree plays that exact card, name search stays
  as the fallback for mismatched specs, the no-name remap is untouched.
  (F2) Held lead notes were never re-voiced — keys/strings had the
  `ciSegs` rescue, the lead did not (GOSPEL PUSH's bar-1 hold ringing
  into bar 2's chord was the exhibit); `PLAY.lead` now segments a hold
  at chord boundaries and re-voices only the segments whose pitch rubs
  the new chord, shadow notes exempt, behind `HOLD_OLD` (shipped
  default = the rescue). TODAY gains `hold-gospel` (queue 40 → 41).
  Wim's ear on the rendered A/B (2026-12-13): hears the difference,
  no preference — the rescue is ear-neutral on the exhibit bed.
  Covering tests: new `followup_rules` + `today_listening_sheet`
  updated (queue 41). Known flake, pre-existing on v1.805:
  `hook_space_fit_grown`'s unseeded perc-quota sample fails ~2 of 3
  runs on the clean base too.
- **v1.821 — Phase 8 cleanup pass: data split + settled leftovers,
  behaviour-identical** (Wim's order, 2026-12-14; scope in the session
  brief). The big data literals now live in their own files, each
  loading just before its consumer: `44f-patch-data.js` (HOOK2,
  HOOK_MAP, HOOK_DROPPED, SOUNDS, STRAT + GTRP, STRP, TRIM, HOOK_SYN —
  out of 45-sounds.js; STRAT had to travel with GTRP, whose presets
  spread it at load), `20b-hook-data.js` (HOOK_LIB, HOOK_TAGS — out of
  21-hook-library.js), `40b-kit-data.js` (DSP, KITX, DBAL — out of
  41-drums.js; CYM808 stayed, it is woven into KITX), `30b-pack-data.js`
  (PACKS — out of 31-packs.js), `48a-today-items.js` (the TODAY queue —
  out of 48b-tonight.js), `46-cards-data.js` (SGT, MEM_CARDS, STR_NAMES,
  STR_TAGS, STR_WORLD, VIBE_TAGS, the WORLDS statement incl. WORLD_ERA /
  KIT_WORLD / DEAL_BAN, PACK_POOL — out of 46a-cards.js). Proof: a
  split-only build (stage-2 changes reverted) carries exactly the
  v1.820 build's lines — only block order and six blank separators
  differ — and RENDER 50 is diff-0 against v1.820. New test
  `data_integrity` lints the libraries (required fields, step ranges,
  duplicate names/ids); its first run found a THIRD accepted duplicate
  pair, GAP FILLER (the written CALL card and a generated SP card share
  the name — same class as ECHO CALL / IN THE GAPS, both reachable by
  index since v1.806; whitelisted in the test with the reason written
  there). Deleted as settled, each grep-proven unreferenced: the v1.782
  phrase-end merged path (`phraseEnd` / `PEND_OLD` — the deletion the
  v1.813 entry licensed; the shipped five-writer stack is untouched and
  the retired pend items' machinery went with it), `SYN_GROUPS`
  (50c-synergy), `WEAK_DEV` (40-audio; its own comments said unused
  since v1.429), the `arpRange` helper (24-generators). Test hygiene:
  `libraries_have_their_sizes` bass expectation 114 → 124 (the v1.812
  CLOSE BASS append — the test was already failing on v1.820 itself),
  and `phrase_end_single_owner` went with the merge it guarded. Left
  alone, as candidates for the next pass: the DICE table (46a — its
  consumer is gone), `crateSheet` (57-library — no caller found),
  ARP_WORLD (pure data, movable like the other tables) and XFORM
  (function-valued — not data, stays in 50b). **Full-suite
  verification of this tree is Claude's first check after publish**
  (Wim, 2026-12-14: "Leave the test suite to Claude") — run the whole
  suite on the published v1.821 tree and compare the failure set
  against the known pre-existing list: hook_space_fit_grown,
  one_mixer, song_file_cut_like_a_record, dig_a_vocal,
  clip_is_the_build_into_the_drop, drum_weights_match_the_records,
  parts_play_in_different_places, load_and_stutters_per_engine,
  song_master_finish, hum_cleanup_repairs_tracker_mistakes,
  today_ratings_migration. Two more to judge with that list in hand:
  house_bounce_dodges_kick (fails with the same signature on pristine
  v1.820 — looks pre-existing) and hook_dials_reach_every_hook (an
  unseeded sampling test; failed intermittently on pristine v1.820
  too, 1 of 4 spot runs).
  **DONE — Claude's full-suite check on v1.821 (2026-12-14 10:40):** 91
  tests, 88 pass. Failures: `house_bounce_dodges_kick` (same signature
  as pristine v1.820, pre-existing), `hum_cleanup_repairs_tracker_mistakes`
  (on the known list) and `turn_seam_item` — NOT a cleanup regression:
  it is flaky on pristine v1.820 too (a213c24 worktree: 2 fails in 4
  runs; v1.821: 4 fails in 5), an unseeded render in the test. Everything
  else on the known list passed this run (hook_space_fit_grown, one_mixer,
  song_file_cut_like_a_record, dig_a_vocal, clip_is_the_build_into_the_drop,
  drum_weights_match_the_records, parts_play_in_different_places,
  load_and_stutters_per_engine, song_master_finish, today_ratings_migration,
  hook_dials_reach_every_hook). Verdict: the cleanup is clean; the
  publisher queue may proceed.

## Performance batch (v1.808, a Claude chat at Wim's request — Knipoog's lane, read before touching)

- LIGHT runs the engine at 36 kHz (`LIGHT_SR`); drum/perc kits are built at 48 kHz and converted down. TODAY item `light-36k` A/Bs it (`LIGHT_AB`). **CORRECTION (2026-12-14):** the 36 kHz LIGHT engine rate arrived with v1.808, not v1.797 — the v1.803 tree has no `LIGHT_SR` at all and rendered every engine at the native rate; v1.802 only made `perfRender` measure at the rate the engine really played at (then native), so the v1.803 sheet's LIGHT 558 was honest for a native-rate LIGHT.
- Kits build in slices (PLAY answers at once); percussion too. Engine sleeps after 30 s stopped and silent.
- One stall on FAST turns SAFE; repeated stalls on SAFE step down to LIGHT, then reverbs off (`SHED`, session only). Slow phones start on SAFE (`dd_latslow`).
- `song_master_finish` fails: stale test, not an app bug. v1.801 dropped `data-mst` and moved the sliders to the MASTER tab; select by `aria-label` instead.

## In flight / next up — do not duplicate
- **PLAN, not built — pattern editor v2 (Wim 2026-12-14 10:50–10:57, with Claude; Knipoog's lane — agree who builds before starting; mockup first).** Decided: MINE opens straight into the editor, loaded with what you hear (LOAD CARD + MY CARDS → one 📂 CARDS button; CLEAR/HUM inside). NO piano roll for editing (Wim: against it); a 4-bar overview strip on top is VIEW ONLY, tap a bar to jump. Keep the tall tiles as Dasco's own look: drag the fill up/down to change the note (snaps to chord tones), tap = add/select, hold = loud/long/slide — the note-button row and EDIT NOTE row go. Drums: one lane of 16 per sound, loudness as brightness (no ACC/MID words). Bottom: UNDO · 📂 CARDS · 🎤 HUM · ✨ MAGIC · DONE + ⋯ (copy/paste/clear/copy-to-all/bars/solo). Own-vibe features Wim said yes to: light-up disco-floor tiles, write 1 bar → Dasco writes 3 (bar jobs SAME/ANSWER/BUILD/FILL), Sgt. Groove ghost suggestions (tap to keep), clash glow, pin tiles so MAGIC skips them, tap-it-in rhythm pad, per-sound haptics, spotlight instead of SOLO, undo tape, pattern becomes a card on DONE, DICE PER BAR, MIRROR & FLIP (reverse / upside-down answer bar), BORROW FROM THE BAND (copy one part's rhythm onto another, notes fitted). MOOD SLIDER (lazy↔pushy: timing + hit strength) — yes ONLY if it touches nothing else in the sound engine: it must edit this part's own pattern data only (stored offsets/velocities), never mixer/FX/swing/global feel, and must not fight Knipoog's human-feel rules. REJECTED: groove camera (snapshot cards).
  - **Editor v2 follow-up (Claude, 11:30):** Wim rejected the tall tiles, 2×8 layouts, beat zoom and the magnifying row; current mockup = KEYPAD (tools/editor-mockup/index.html: view-only melody picture with contour line on top, type the bar note by note with big keys R 2 3 4 5 6 7 R↑ + BACK/REST/HOLD/NEXT at the bottom, drums the same with sound keys; sound picker ‹ › on top). Code check behind the key labels: bass tones are chord-relative and adaptive (3/5/b = the sounding chord's own, 2/4/6 from its scale, on-beat rub fix) — so the keys must read 3 and 7, never fixed ♭3/♭7; only 5 notes in 2 funk lines use the fixed minor third, as a slide into the third (deliberate). Bass can only stay put all-or-nothing (bassFollow off; MOOG/PULSE keep one shape but move with the root) — no per-note pin, no FOLLOW for bass. All 56 hook cards are mode 'chord' (every hook note re-voices to each chord); key-anchored hooks exist only through FOLLOW OFF/HOME (playback option) and in hooks written in the roll editor (stored as key scale steps, fix:1). Editor plan: bass keys count from the chord, hook keys from the key, plus a per-note pin for bass.
  - **Corpus check: do notes stay or follow when the chord changes? (Claude 11:40, Wim asked; tools/stay-follow/, 270 of 271 accepted MIDI files, chords auto-detected per bar — rough numbers).** HOOK/LEAD (chord change = bass beat-1 note changes): at the same spot in the next bar the note STAYS 41%, FOLLOWS the chord 20%, is reshaped 39%; 71 of 168 songs keep ≥30% of lead notes put. Stayed lead notes vs the new chord: 46% chord tone, 41% colour, 14% semitone rub. → Dasco's 56 hook cards (all mode 'chord', always follow) are the opposite of the records. BASS: when it moves, it moves whole — in confident bars 78% follow, 19% reshape, 3% stay; partial stays are rare. But about 1 in 5 detected chord changes keep the bass's beat-1 note (a held/pedal bar; 116 of 270 songs have ≥8 such bars). → Musical middle setting (Wim: 'as much musical impact as possible'): HOOKS stay put and move only a note that would rub a half step (keeps ~86% of stayed notes, like the records); BASS follows, but holds the home note over the chords where it fits (pedal bars), rather than freezing single notes. Not built; needs Wim's go + TODAY A/B.

- **v1.822 — Claude applied prepared builds 2, 3 and 5 (Wim: ship the ready ones):** editor lane builds (all drum/perc lanes on screen at once, writer grid fills the sheet, HUM IT scope in the writer bottom row and LIVE, TAB picker fixes — note: the TAB fixes were NOT on main before this, despite the earlier note saying they were applied), iPhone audio session fix (Ring/Silent switch no longer mutes Dasco; mic hand-back), storage persist one-liner. Added: on short phones (≤720px tall) the lane names shrink with their lane and the lane tiles drop their text. Still waiting: build 1 (band batch, Wim's art verdict) and build 4 (LIGHT 32 kHz, Wim's earbuds rating). `hum_cleanup_repairs_tracker_mistakes` still fails as before (pre-existing).
- **Song-mode coherence (Claude, v1.816–v1.818, Wim's yes):** EDIT TILE fits the phone; song tiles are VERSE / VERSE B; one PACK label for the pack default in EDIT TILE; pack bar on every song tab; B controls only on VERSE B. Details in docs/todo/song-mode-todo.md.
- **UI consistency fixes (Claude, v1.815, Wim's yes):** 🎤 HUM IT only in the bass and hook writers (drums/perc/guitar/chords/strings opened "hum your hook"); HOW IT WORKS rewritten for GROOVE / SING / DIG and the 11 walk steps (the PICK A PACK page is gone, its line folded into THE SONG); GLIDING PAD / COUNTER MELODY / FALLS cards draw a picture again; the picked card's ✎ EDIT bar no longer covers the pattern; CHORDS MUTE sits left and MINE right like every other step; MINE's write tab closes with a gold DONE bottom right; the groove mixer says ON/OFF (was M); pop-up rows put the gold button on the right (save, share, open, vocal PLAN, hum). Dev sheets (review, TODAY) untouched. `song_master_finish` was already failing before this batch (`[data-mst]` sliders not found) — song-mode lane.
- **Crash hunt (Claude, 2026-12-14):** `tools/crash-hunt/hunt.py` taps the built app at random and records errors, swallowed errors and scrolling screens. 25,650 taps found two: MINE > WRITE > MAGIC threw `commit is not defined` (every tap), and a humanised drum hit on the first step could start before time 0. Both fixed; a second round was clean. Worth a run after UI batches.
- **PERFORMANCE LAYER SHIPPED v1.820 (Knipoog, 2026-12-14)** — the bench
  port is live: `perfNote` (42-voices.js) reads melody-placed accents
  (B5-M rule) + phrase-shaped human timing (B4) off the played line per
  patch profile (`PERF_PROF`: full ×12, brass ×5 incl. dxtrumpet's
  sibling dxbrass, line ×10, organ ×2, unlisted off); the voices add
  velocity/brightness/vibrato from the accent (never below the shipped
  note), full/brass get the growing vibrato + scoop + detuned twin,
  brass adds both switches (accented notes on the grid; front-loaded
  accent — DX nv/bright surge, layer-engine cutoff surge), full/brass
  widen the hook chorus (0.3 Hz ×1.6), dxtrumpet's plate is 0.40 under
  the layer. The clavs (off-worklet path) get timing + a velocity tilt
  instead. `PERF_OLD` (default off) restores the shipped behaviour.
  Riding in the same batch as its own flag + item: the TURN SEAM FIX
  (`TURN_OLD`, default = fixed) — PLAY.lead keeps the bar's own chord
  in the flourish turn window; the bench exhibit's climax is 74, not
  the transplanted 83. TODAY queue 45 → 50 (perf-trumpet, perf-brass,
  perf-flute, perf-line, turn-seam — the turn item pins the bench bed,
  C aeolian canonical, drums+bass+lead: a dealt groove can dodge the
  turn entirely). Tests: new `perf_layer_accents` (accent + timing
  maps locked to the bench measurements on trumpet and brass;
  PERF_OLD nulls) + `turn_seam_item` (the item's own setup: exactly
  one lead diff, step 120 83→74, bass identical) +
  `today_listening_sheet` at 46. Note-plan footprint: on the exhibit
  bed the ONLY pitch difference old-vs-new is the seam note — the
  layer moves no pitches by construction; a strict 50-deal plan diff
  is not reproducible with the current harness (an old-vs-old control
  diverges in the flourish regions on its own — see
  tools/metrics/render50/EQUIVALENCE.md finding 0), so no RENDER 50
  number is claimed for this batch.
- **Publisher queue (owners flipped by Wim, 2026-12-14):** cleanup
  (Knipoog, in flight — the last Knipoog-published batch) → band batch →
  editor lane builds → iPhone session fix → LIGHT 32 kHz + recent-phone
  note → storage persist one-liner (rides anywhere). **Everything after
  the cleanup is Claude's to apply and publish.** The five prepared
  builds are packaged as appliable patches + manifests in the repo
  handover (`builds/`): each was verified against a213c24, carries its
  own rebase anchors and re-run gates, and must be rebased by anchor
  onto the post-cleanup head — the data split moves the files they
  touch. The band batch additionally carries 8 stage `.webp` files
  that must go through the GitHub file route, and **must not publish
  until Wim has given his art verdict on the sprite scene** (built and
  verified; the look is unjudged). The 32 kHz batch ships TODAY-gated
  as the `light-32k` item; Wim's earbuds check on the blind pair is
  still owed. Knipoog's remaining role on these items: none.
- **v1.823 — Claude: prepared build 4 shipped, LIGHT at 32 kHz + recent-phone note** (Wim 10:44: "just make it 32 kilohertz" — no earbuds check, no rating owed). `LIGHT_SR` 32000 default, `LIGHT_SR36`/`lightRate()`/`isLightRate()`, `LIGHT_AB` gains 'old36'; `kitDown` generalised to any LIGHT rate (FIR cache per rate); SETTINGS › PHONE AUDIO caption "Runs best on a recent phone…". TODAY: `light-36k` retired, `light-32k` added BORN RETIRED (Wim decided; it keeps 36 kHz reachable). Rebased by anchor onto v1.822: the patch's TODAY hunk went to `48a-today-items.js`. Checked: a LIGHT engine reports sampleRate 32000 and plays. Gates green: today_listening_sheet today_ab_changes_only_the_judged_part today_blind_pick today_ratings_migration sgt_hints settings_survive_a_reload every_setting_is_saved_or_session first_start_and_autosave phone_layout lufs_readout_measures_known_signals limiter_ceiling walk_all_steps load_and_stutters_per_engine (13/13). RENDER 50 not re-run: the rebase moved only an item's location; the patch's own RENDER 50 was diff-0 (the rate changes no note plan). **Band batch still BLOCKED**: Wim approved the look ("the band, go") but the 8 stage .webp files never reached the repo (docs/builds/band-assets/ is missing) — they must be pushed via the GitHub file route, or attached in Claude's chat.
- **32 kHz — Wim's decision (2026-12-14): APPROVED.** Blind A/B pair
  rendered on the bench (BALEARIC + STRUT bed, strings, dxbrass hook;
  loudness matched to 0.00 dB; spectral proof the rates differ —
  36 kHz content to ~16.8 kHz, 32 kHz edge ~15.7 kHz, note plans
  identical). Wim listened in the car and picked the 32 kHz side as
  "the higher rate" — i.e. no audible dulling in the car's range.
  **Provisional pass only: the earbuds check is still outstanding** and
  the `light-32k` TODAY rating is the deciding gate; if his ears
  reverse it there, the default flips back, no new build needed.
- **Drum-room trim in LIGHT — still UNDECIDED.** It is the second
  sound decision in the perf-roads audit (≈ −10–15 ms/s). It does not
  ride with 32 kHz; it needs its own TODAY item and Wim's word.
- **Perf roads audit (Knipoog, 2026-12-14): `docs/perf-roads.md`.**
  The free roads do NOT close LIGHT 454 → 380: the graph is already
  well-gated (worklet idle skip, fxGate, plate already banked its
  saving); all no-risk roads together buy ~3–12 ms/s. LIGHT's floor is
  ~52% of its cost (≈235 of 454 is the always-on graph). The gap
  closes only with the two sound decisions above: 32 kHz (≈ −49) +
  drum-room trim (≈ −10–15) → ~378–392, inside the sheet's own ±8%
  wobble. Instrument warnings in the doc: the sheet's "idle synths
  107" and "idle rest 248" are not what their labels suggest.
- **Latency roads + per-phone self-test (Knipoog, 2026-12-14):
  `docs/latency-roads.md`.** Design ADOPTED, not yet built. Everyday
  latency is already good (interactive 29 ms on Wim's phone, taps
  3–14 ms). Three roads: (1) a numeric buffer probe chosen by the
  phone itself — mechanism measured (a 0.0027 s hint cut the reported
  total 42 → 10.9 ms on the test box; hints quantise non-monotonically,
  so no desk table can predict a phone); expected gain 0–14 ms per
  phone. (2) The 110 ms GROOVE tap block is a COLD BUILD, not the
  deal (warm swaps 3.7 ms median; first-ever swap 564 ms, ~500 ms of
  it `kit()`) — fix is pre-warming the next groove + paint-first
  feedback; deal-splitting is a mirage. (3) Metering out of the
  ScriptProcessor (~2–6 ms/s of main thread, phone estimate).
  Self-test = ONE first-start calibration, two halves (auto-quality
  picks the engine, then the latency half probes buffers on that
  engine, safest first, pass bar: zero stalls, margin ≥30 ms, worst
  tap <50 ms), stored per device as `dd_latcal`; the user's explicit
  SETTINGS choice still wins, heuristics remain the fallback, and
  `latWatch` keeps guarding live, stepping down the phone's own tested
  ladder. **Loopback upgrade (from the field research,
  `docs/latency-research.md` in the workspace package):** BandLab, FL
  Studio Mobile, Audio Evolution and n-Track all ship a speaker→mic
  loopback calibration and store one number per device — the self-test
  design is the industry standard; measuring acoustically beats
  Chrome's reported latency, which Chrome quantises to 8 ms steps.
  Audio Evolution's lesson: default one notch above the minimum
  buffer (2×), on purpose.
- **KNOWN BUG — LUFS/VU meter dies after any engine rebuild**
  (found in the latency audit; owner: Knipoog, fix rides the next
  60-ui.js touch — do not duplicate): `lufsTap()` (60-ui.js) creates a
  ScriptProcessor on the live context the first time the MASTER meter
  row is built and never clears `MSTL.proc`; `resetAudio()` closes
  that context, so after any engine rebuild (latency fallback, engine
  switch, rate change) `lufsTap()` early-returns forever and the meter
  silently never re-attaches for the rest of the session. Fix is three
  lines: clear `MSTL.proc` when the context closes / in `resetAudio`.
- **CALIBRATE — specced, not built (Wim's idea, 2026-12-14):
  `docs/calibrate.md`.** A one-time loudness calibration button on
  the MASTER page — NOT auto-gain: it renders the track offline via
  the export path, measures it with the export's own BS.1770
  (`loudNew/loudPush/loudDone`, ±0.1 LUFS), and writes the needed gain
  to the LOUDNESS slider's own parameter (target words STREAMING −14 /
  CLUB −9 / SOFT −16; ±12 dB clamp; true peak never over −1 dBTP).
  A calibration is a value, not a mode. Builds after the cleanup and
  auto-quality batches (shared files 40-audio / 60-ui / 70-sheets).
- **Pattern-editor lane (Wim, 2026-12-14):** a dedicated chat audited
  the shipped editor audit-first (friction priced in taps, real
  screenshots; findings stay in Knipoog's workspace until the build
  lands). **Wim's steer, same day: keep the current grid/ladder
  editor; add a MIDI roll view for OVERVIEW ONLY — no editing on the
  piano roll ever** (his standing stance since the v1.303 design).
  The overview carries a playhead + current-bar highlight, and
  tapping it jumps the grid to that bar (navigation only). For every
  part other than bass itself it also shows a thin aligned bassline
  strip under the edited part's roll — reference only, hidden when
  no bass is playing. Drag
  improvements belong on the grid tiles, never the roll. Do not
  start a parallel editor audit, and do not propose piano-roll
  editing.
- **Newly observed pre-existing test failure:**
  `hum_cleanup_repairs_tracker_mistakes` fails identically on the
  pristine v1.820 base (verified by the iPhone-fix lane, which touched
  no hum code). Not a regression from any 2026-12-14 work; added to
  the test-hygiene list (see TODO-DELTAS).
- **Package A — Score + TAB export (owner: Claude; spec:
  `docs/archive/packages/package-a-score-tab-export.md`).** Extends
  Claude's score-export queue item. Already shipped: TABs
  (v1.781, `58b-tabs.js`) and the MusicXML lead sheet (v1.795,
  `58c-score.js`). The work: a PDF lead sheet in the export pack
  (engraving route to be decided with the size measured — Verovio
  ≈ +7 MB is why v1.795 shipped MusicXML-out), an honest
  per-instrument PDF assessment (Wim: "maybe PDF export is hard
  since you need different things for different instruments"),
  and the chank register question
  answered with evidence + a recommendation. The TAB evidence
  (guitarist friend: "the frets seem a bit high"): the tab is
  pitch-faithful and, for literally playable chords, already
  prints the lowest legal position — the height is mostly the
  written part (chank at MIDI 61–80, median E5; Modern guitar
  prints median fret 15, 100% above 12, and that is forced). Two
  bounded rule defects were also found (the single-note picker's
  continuity-over-height weighting stranding Philly bass high;
  the chord shift pass ranking shift-count over position) — Wim
  pulled both fixes out of this package and had them applied in
  Knipoog's editor lane the same day, in the app (`58b-tabs.js`)
  and the Python prototype alike: bass height weight 0.35 → 1.4
  (Philly bass median fret 16 → 11), shift pass position-first
  (Philly guitar median 14 → 9, Modern byte-identical). Done —
  not Claude's work. The surviving guardrail: the app file and
  the prototype share the fingering rules and must stay mirrored;
  flag any change in HANDOFF. Never
  cap frets or force voicings down an octave in the tab — that
  falsifies playable pitches. Register revoicing, if Claude's
  evidence recommends it, is Wim's decision and a separate build.
- **Package B — Social snippet export (owner: Claude; spec:
  `docs/archive/packages/package-b-social-snippet-export.md`).**
  Research + spec ONLY — no build until Wim's go-ahead on the
  spec. Wim's ask (editor lane, 2026-12-14): a song export for
  social media snippets. The spec: pick a named section → a
  vertical 9:16 video (band/stage visual, title, hook caption)
  with the section mix rendered offline at platform loudness
  (the app's own BS.1770 machinery), out as one .mp4. The spec
  must price the honest constraints (video assembly in a PWA on
  a mid phone, ~10–20 MB per 30 s clip, render-time UX) from
  dated primary sources, and ship with one proof render from a
  real groove, labelled bench-proof if it is one. A parked spec
  is a successful outcome.
- **Package C — First-start calibration build (owner: Claude;
  spec: `docs/archive/packages/package-c-first-start-calibration.md`).**
  ONE calibration, two halves, replacing the v1.562 cores/RAM
  guess (`CAPABLE_DEV`): the quality half renders the real engine
  via `perfRender` and picks RICH/LIGHT (or states Wim's
  too-slow sentence once, with TRY ANYWAY); the latency half
  probes buffers on the chosen engine (`perfLatency` promoted,
  safest-first, pass bar zero stalls / margin ≥ ~30 ms / worst
  tap < ~50 ms), stored per device as `dd_latcal` with
  `latPick` precedence pref > calibration > heuristics and
  `latWatch` stepping down the phone's own tested ladder.
  **Threshold warning:** the auto-quality spec's numbers are ON
  HOLD and stale — the 36 kHz LIGHT rate arrived in **v1.808**
  (not v1.797), the v1.820 A56 sheet reads RICH 822 / LIGHT 454
  with ~17% session spread, and the old T_RICH = 800 would
  already demote the A56. Provisional T_RICH ≈ 900 / T_LIGHT =
  850, re-derived by the package's calibration protocol (mini
  score vs PERF LIVE on A56 + Pixel 6; LIVE wins disagreements).
  Prefer the acoustic loopback measurement over Chrome's
  reported latency (quantised to 8 ms steps) — BandLab / FL
  Studio Mobile / Audio Evolution / n-Track all ship loopback +
  a manual trim; Audio Evolution defaults one notch above the
  minimum buffer on purpose. **Interplay:** if Knipoog's light32
  batch lands first, LIGHT is 32 kHz — the calibration reads the
  rate from the engine at runtime and never hardcodes one.
  Manual pick always wins; any doubt defaults to LIGHT.
- **Package D — Progression steering + chords-layer alignment
  (owner: Claude; spec:
  `docs/archive/packages/package-d-progression-chords.md`).** Four
  batches, in order, each measured before/after against
  targets stated in the package. Evidence (condensed in full
  in the package; the corpus and worktrees behind it are not
  in the repo): a 271-song disco MIDI corpus — the records'
  repeating unit is a 2-chord oscillation in 38% of
  classified cycles, a one-chord vamp in 21%, 4 chords in
  only 14%, and the exact Dasco card shape (4 chords / 4
  bars) is the dominant unit of just 5% of songs; spans run
  78% 1-bar / 16% 2-bar (34.7% of bars are hold-
  continuations); 8-bar units are 8.9% of songs and run 2–6
  chords with 2-bar holds. The wings split (Summach's Chic
  vs Bee Gees types, counted): 28% one-progression / 72%
  sectioned-contrast — but the home unit still governs a
  median 56% of even contrast songs, and the typical
  contrast is one break of ~28% of the form, itself usually
  a 2-chord shuttle; garage (the solid house data point) is
  62% whole-song one-progression, core disco carries a real
  contrasting section in 73% of songs. Literature backing:
  Faraldo et al. 2017 (house loops normally 2 or 4 bars, one
  chord per measure, 8-bar = a 4-bar pattern plus a small
  end variation), Spicer 2017 (the Dorian i–IV shuttle is
  the disco/funk norm), de Clercq (chord durations mode 1.00
  bar, median 1.23) — and pop's canonical loop is FOUR
  chords (Nobile/Doll/Richards), so **the
  distinct-progressions count is a pop metric and no longer
  gates disco/house steering**. The batches: **(1)
  Progression steering** — vibePick weights to the per-world
  corpus cycle mix, harmonic-rhythm hold rates per world,
  and **harmony phase 2 RE-JUDGED** under the per-world
  protocol (≥100 in-world grooves per card, deal ≥2/50
  in-world; safety gates unchanged), then landed or
  formally rejected — its change set (chords 19 ♭VI7 / 20
  V7♭9 / 21 III9 appended, cards SLIDE HOME / HARMONIC TURN
  / PULL TO SIX, shuttle ×1.25 → ×1.0, V7♭9 in house-minor
  from the start) is described in full in the package
  because the worktree it was built in is not in the repo;
  it previously failed its gate only on the old
  distinct-count metric (PULL TO SIX's mixed-render 0/50
  against a 2.8–3.6% in-world simulation is an instrument
  limit, recorded in the package). **(2) Keys alignment** —
  STEP 0 verifies the thinning hypothesis before any fix
  (KEYS_LIB as written: median 4 hits, step 0 in 42% of
  patterns; as played: median 2 hits/bar, step 0 in 13.9% —
  the loss sits somewhere in the deal/sequencer path,
  lead-avoidance is the named suspect, not the verdict);
  then single-note comping (corpus 35.9% of keys groups vs
  Dasco 2.8%; arp worlds 54–70% vs 0–10%), step-0 anchoring
  toward the corpus's 62.2% of bars, keys density 2 →
  toward 4 groups/bar. **(3) Chords sound shape** — keys
  gate length varies (today every dealt sound's median is
  exactly 0.25 beats; the corpus's 0.5–1 beat band is 18.6%
  of groups vs Dasco 2.2%), chank voicings smaller + lower
  (size-3 39.3% → toward ~21%, register median 68 → toward
  62; **density explicitly untouched — median 6 groups/bar
  on both sides, settled**), chank RING sustaining ≥1 beat
  (corpus 5.0% of groups vs Dasco 0.0%; today's RING cards
  top out ~0.4 beats). **(4) Section contrast** — Phase 4
  scope, design + Wim's verdict before build, in packs/song
  mode: one contrasting section progression (~a quarter of
  the form, itself a small loop) in disco worlds; house
  worlds arrangement-contrast first. Guardrails across the
  package: patterns stay 4 bars; NO 8-slot progression
  cards and no progression-length UI (the evidence says no,
  twice); never renumber/remove library entries; saved
  grooves keep their sound (playback-path changes behind
  flags + TODAY items in the same commit); general rules
  over curated cards. Explicitly OUT of scope: the
  remaining palette colour gaps (bII maj9, #iv9, III/VI
  minor, i6, vii°7) — a later pass.
- **Findings parked from the fault-check round (2026-12-13):** the
  prepared GROWN rebuild's TODAY item (`grown-line-3`, branch
  `work/grown2-rebuild`, unpublished) is DEFECTIVE on its own groove —
  the rebuilt side deals as a 4-note bar-1 fragment, bars 2–4 empty;
  fix before any publish. And 3 of the 4 phrase-end TODAY items
  (pend-long, pend-space, pend-bar8) are vacuous on their dealt
  grooves — both sides play note-identical lead lines (pend-bar8
  verified in rendered notes); only pend-answer differentiates, and
  Wim judged it "both sound good" (2026-12-13).
- **Knipoog: the UI lane** — song-mode coherence leftovers, the SIMPLE
  label cleanup in welcome/settings, and the deferred LENGTH dedup
  items. Screenshot-accurate mockups in the real app style first;
  Wim's verdict before anything is built.
- **Band Batch B SHIPPED v1.791** (Knipoog; spec:
  `docs/band-batch-b.md`). Reassigned from Claude by Wim 2026-12-13.
  Truthful face animation (a member moves only while their part
  sounds; nothing animates in LIGHT), ★-only celebrations (Wim's
  ruling — the spec's good-deal trigger was stale, item 3 never
  shipped), per-owner hint voices (BAND_HINTS), the named bow on
  the finish screen, selected-tile faces, Lola's sheet regenerated
  bust-style, and the canvas dog removed (the step's player sits in
  his header slot; Wim's word).
- **Card screen review (Claude, 2026-12-14 07:30, for Knipoog — Wim handed it over).** The walk card screen (pick → hear → EDIT/NEXT) is logical; fix in this order: (1) a just-picked card waiting for the bar ("IN 1") greys out and its EDIT bar dims — it reads as disabled; light it gold at once, countdown on top. (2) "BASS FOLLOWS CHORDS" is gold like a primary action, also shows on the CHORDS step, and since v1.810 the bass does not follow until chords are picked; show it on BASS only, as a state in the normal style ("BASS: FOLLOWS CHORDS ✓" / "BASS: STAYS ON ROOT"). (3) Same idea, two names: NONE on parts vs "CHORDS MUTE" on chords; use NONE everywhere ("keeps the progression" as small print). (4) The step strip shows cut-off words at its edges ("MS", "GUITA"): whole words or a fade. Then (5) noise in card text: library numbers ("STRUT GROOVE 15"), "normal", "KEEP ·"; (6) NONE takes a full card slot — a small button would give the cards room; (7) the tiny 🔗 "follows" marks on the step tabs are unreadable; (8) chord-card pictures are bare vertical lines, the chord names do the work. Keep: BACK/NEXT, the gold EDIT bar, MINE's dashed edge, the top bar, the Sergeant line.
- **v1.819 — Claude: tile editor pictures v2 (Wim).** `bsPic` in 33-blockset.js redrawn for all BS_GROUPS options (filter curves, mic, kick circles, hat crosses, crash stars, falling toms, key step, disco-ball PACK); proportions kept. UI only, no sound change. Before/after sheet: tools/tile-icons/.
- **v1.816 — Claude: TODAY is BLIND by default (Wim).** The side buttons used to name the new side; now they read A and B in a fixed per-item random order (`tdFlip`, hash of the id), the stars become a pick (A++ / A+ / SAME / B+ / B++) saved as the real side name + strength (`pick`, `how`, `st` 5/4/3), real names appear after the pick, COPY RESULTS lines carry "picked: <side> (<how>, blind)". 👁 toggles back to named sides + stars (`dd_today_blind`). New test `today_blind_pick`; the two sheet tests run with blind off.
- **v1.813 — Claude: TODAY queue cleanup (Wim's yes).** (1) Fair deal-time A/Bs: the kinds in `TN_TRANS` (wgate, bclose, ffloor, str, strdeal, strw, percw, cperc, cworlds, shadow, crest, styledeal) used to re-deal the whole groove per side, so B differed in other cards, sounds and notes; now B = A's groove + only the judged part(s) from B's own deal (`tnMerge`; nested side-0 setup, cached). Verified: every such item differs in exactly its part. Re-seeded because the fair merge showed identical sides: strw-philly 4214→4326, cf-perc 4402→4413, bclose-rink 6111→6813 (the busy funk line), bclose-modern 6140→6257. (2) Retired (`off: 'retired'`, sheet skips them, ratings/flags/tests kept): levels-peak-b (rated in chat), pend-answer ("both sound good") + pend-long/-space/-bar8 (note-identical) — the shipped phrase-end stack stays default, PEND_OLD stays TRUE; Knipoog may later delete the merged path — and arp-munich (both sides deal the same arp). (3) Parked (`off: 'parked'`): grown-line-2, grown-arp-2, fit-grown until the grown hooks are reworked. Queue on the sheet: 36 items. New test `today_ab_changes_only_the_judged_part`.
- **v1.812 — Claude: CLOSE BASS.** 10 new appended bass lines that stay within about an octave (fifth/seventh BELOW the root via new token flag `d`, `bassDn`), incl. one busy 16th funk line; TODAY items bclose-philly/-rink/-modern (flag BCLOSE_OFF). Details and numbers in `docs/todo/bass-layer-todo.md`. Claude still holds the bass claim; Knipoog, the hook-sound fix in v1.811 merged cleanly.
- **v1.810 — Claude: picking a bass plays one chord until chords are picked (Wim).** `bassFollows()` now also needs `chordsPicked()`; `BASSPROG_OLD` restores v1.460. **MEASUREMENT FAULT found (Claude):** revPlanNotes' note recording starts one 16th before a kick, not on a bar line, so every played-position measure built on it (the v1.792 card sweep's off-chord/bar-start flags, the review sheet's Ear-check verdicts, the bass-vs-records beat findings) can be shifted 0-3 beats. Don't act on those flags until re-measured with notes mapped to the sequencer step clock (method: hook PLAY.<part> to log x.s/x.t, map each event to its step). The bass rework claim stays with Claude, paused at Wim's word.
- **Bass cards vs records (Claude, 2026-12-14 05:25, Wim: "you handle it"):** comparison done and handed to Knipoog: actions in `docs/todo/bass-layer-todo.md` (beat 1, range, octaves, length, busy family, pushed + busy-funk families). **Wim 05:31: Knipoog is not working now, so Claude TAKES the bass rework** (claimed; touches the bass library and the bass generator path; Knipoog please leave bass to Claude until this line says done).
- **Review database (Claude, 2026-12-13 23:25, for Wim; findings for Knipoog):** a Sheet "Disco Dasco review: packs, cards, corpus grooves" in Wim's artifacts. Packs: 11 reviewed on their CLASSIC song map (SUNSET peaks before its first hook, against its own "hook saved for the drop" and the v1.731 peak cap; COSMIC SLOW deals at the same ~124 BPM as the fast packs in test deals; JACK plays HOOK 5/21 blocks though its source note says "the hook rare"; PHILLY/MUNICH/COSMIC/GARAGE share the same first 10 blocks). Cards: all 441 with a verdict, deal share from 1,100 seeded test deals on v1.807 (61 cards never dealt, incl. MACHINE ARP, DOTTED ARP, PULSE ARP, ROLLING ARP — busy arps Wim wants) and the v1.792 sweep measures. Corpus grooves: the most repeated 4-bar groove (and 8-bar) of 270 admitted corpus files, automatic, with kick/snare/hat/bass grids. Not a target for feel (standing rule).
- **v1.807 — Claude: code cleanup pass, DONE (2026-12-13).** 11 unused
  JS declarations (gateChop, doorOf, audPlay/audLabel/AUD_MOMENTS,
  revPlainText/revSlug/revVer, hookFromHum, synStabs + SYN_BUSY, mixShow)
  and 76 CSS rules that no class or id in the code can match (old mixer
  rows, retired walk/seed buttons, …; dynamic class prefixes kept) —
  472 lines out. Tools: `/tmp`-free, rerunnable logic described in the
  commit. 14 UI tests green. Original claim:
  Dead code only, behaviour-identical: unused functions/variables and CSS
  rules no element can match. Hands OFF the pattern/feel files Knipoog is
  working in (`21-hook-library`, `22-pattern-libraries`, `24-generators`,
  `47-groove`, `47b-hookfit`, `50-sequencer`, `48b-tonight`). Listening
  tests now go through Knipoog (Wim, 23:03).
- **Claude: the listening test with Wim** (the TODAY queue below).
  The brute-force study is **parked by Wim** (2026-12-13): the v1.766
  cross-check did not reproduce `partA.jsonl` (0 of 160 deals matched —
  page-load randomness in the deal; even two runs of the same harness
  disagree), and Wim is unsure how useful the study is. Nothing appended.

## Claude → Muse handover (2026-12-13, 15:55) — TAKEN OVER AND FINISHED by Knipoog (v1.787)

**Status: finished and merged as v1.787.** Knipoog took the branch over,
diagnosed the one failing test, and shipped it. What landed:

1. **Four corpus-only hook rules undone** (Wim's decision), behind one
   flag `HOOKCORP_OLD` in 47-groove.js (true = the old rules): the
   v1.738/v1.778 rest-bar stamp, the v1.778 grid-lock dealer bias, the
   presence floor (2+ → back to 4+ onsets/bar, also in dealQuotaFix's
   presOf) and the removed density reward (back in fitScore). The
   `cf-hook-rest` TODAY item is removed (decided). Kept on purpose: the
   1-ARP-per-deal quota (variety) and GROWN's ear-set thinning.
2. **TODAY / seeded deals now reproducible — two root causes fixed:**
   (a) `prePlan`/`clockCalm` call `clockTick` mid-deal, and the drums'
   humanize jitter drew from the deal's seeded stream a wall-clock-
   dependent number of times → they now run on `NATIVE_RANDOM` (captured
   first thing in 00-core.js). (b) deal-time measures read playback
   state: `dealNotes` now canonicalises `S.strLift` for every string note
   and starts the guitar voice-leading memory `gtrLast` clean (restores
   both). Result: all 40 TODAY items deal byte-identical grooves across
   fresh pages (3 runs). Note: this also changes the RENDER 50 / test
   deals wherever playback was running during a deal.
3. **`engine_conflicts2_fixed` — diagnosed: a test assumption, not an
   engine bug.** The check hard-coded the written `{mo:-10}` note as 50,
   but that note is built with `snap()` against the current `SCALE`, and
   the block's `newLoop()` deals a random scale: in phrygian (5% weight)
   D is not a scale note, so the written note itself is 49 and the check
   failed at random. Proven on the branch and on pristine main v1.786
   alike (40 fresh pages each: phrygian 1/40 → newNote 49, snap(50)=49;
   every other scale → 50). Neither the hook rules nor the determinism
   fix touches this path — FOLLOW OFF's bypass passes the snapped note
   through unchanged. Fix is in the test only: it now pins aeolian
   (`S.scale='aeolian'; applyScale()`); 10/10 runs pass, and all 11
   covering tests pass (walk_all_steps, card_pass_deals_and_old_numbers,
   corpus_fix_batch, parts_fit_together, hook_space_fit_grown,
   today_listening_sheet, phrase_end_single_owner,
   today_ratings_migration, dub_growl_deal_is_canonical,
   engine_conflicts_fixed, engine_conflicts2_fixed). (One intermittent
   flake seen while verifying: `hook_space_fit_grown`'s perc-family
   quota failed once in 17 branch runs — and once in 16 runs on pristine
   main. The quota is a deal-time bias that pass 2 and the wild-card
   fallback deliberately relax, not a hard invariant; pre-existing, not
   a v1.787 regression.)
   **RENDER 50 (Node, pinned, v1.786 → v1.787):** the determinism claim
   is verified — draw counts diverge from groove 1, only 5/50 grooves
   deal identical cards and 0/50 identical note plans, because plan-time
   humanize no longer eats the seeded stream and the hook rules change
   lead dealing directly. So this render is a different deal set, not an
   A/B: hook density 3.17 → 5.64 notes/bar (the intended undo), hook
   rest share 0.085 → 0.050, clash mean 3.27 → 4.28 with the tail
   slightly better (p90 9.18 → 8.33, max 19.62 → 15.90, grooves >8%
   6 → 7), held 1.23 → 1.27, hook presence 1.00 both sides. Nothing
   broke; "better" is Wim's ears, not this net. TODAY queue 41 → 40
   (`cf-hook-rest` removed, decided).

**Findings from today (rationale):**
- Wim rated the nine fix-* items + levels-peak-b in chat (blind A/B,
  same groove both sides) → v1.785/v1.786. Deal-time TODAY kinds (wgate,
  ffloor, str/strdeal, percw, strw, shadow, crest, cperc, cworlds,
  styledeal) re-deal per side and compare two different grooves — judge
  them over several grooves per side, or not at all.
- Harmony check (40 deals, v1.783): bass starts each bar on a chord tone
  in 91% of bars; parts agree. Wim's "off key" groove was a TASTE issue:
  chromatic progression (F9–Fm9–C9–G9 in C mixolydian), a GROWN hook on
  the bare A–E♭ tritone of the bass, WARM BRASS on a deep Rhodes groove.
  The clash metric scored it 0 rubs — it cannot see this.
- RENDER 50: keep as a "did we break anything" net, not as the judge of
  "better" (notes only, first card only, 8-bar loops, misses taste).

**Card review (2026-12-13 19:20): pass 1 done by Claude, pass 2 handed to
Knipoog (Wim).** The automatic sweep is in `docs/archive/reports/card-sweep.md` (tools +
raw reports in `tools/card-sweep/`). It ends with Wim's EAR LIST — 13 hook,
8 bass, 2 strings suspects incl. 2 duplicate pairs — for Knipoog to render
and play to Wim (one neutral groove per card, keep/maybe/drop; drops go on
the `*_SKIP` lists). Keys and guitar have no reliable automatic suspects.

**Claude's conclusions for Knipoog (2026-12-13 19:45) — the order Claude
recommends:**
1. The engine's parts agree (bass on a chord tone in 91% of bars); bad
   grooves are TASTE combinations: borrowed chords + a hook on tritones /
   leaps + a sound that doesn't suit the world (brass over soft keys) +
   hook and keys from the same family. Each part is "correct"; together they
   sound off. The clash count cannot see any of it.
2. Quick wins are subtractions, each judged by ear: (a) fix the WIDE STAB
   skip-list leak (minutes; `docs/archive/reports/sound-pairing-audit.md` §1); (b) Wim's ear
   pass on the 23 suspect cards (`docs/archive/reports/card-sweep.md`); (c) pairing rules —
   no brass hook over WURLI/RHODES/VIBES keys, hook and keys not from the
   same family; (d) deal borrowed progressions less and avoid hooks that
   bounce on tritones (e.g. GROWN over a dominant 9th).
3. Calibrate `tools/taste-check/` on ~5 flagged + ~5 unflagged grooves by
   ear before it gates anything; keep RENDER 50 as a "did we break it" net.
4. Ears + fair blind A/B (one groove, one flag flipped) is the gate; the
   TODAY determinism fix makes in-app A/B trustworthy again.
5. AI vocals (Wim's request, 19:41): concept in `docs/ai-vocals-concept.md`,
   proof of concept at `tools/ai-vocal-poc/` (outside `src`; no app change).
   Knipoog keeps the shipped vocal layer.

**v1.795 — score export (Claude):** DAW packs now carry
`<prefix>-leadsheet.musicxml` (hook + bass + chord symbols, tempo, key,
loop repeats / song sections) next to the tabs; `58c-score.js`, test
`export_lead_sheet`. MusicXML instead of Verovio on purpose: no extra weight
for the offline app; a PDF is the follow-up (song-mode to-do).
`fast_export_matches_real_time` is flaky on this 2-core machine (hook stem
±3 dB between runs, with and without this change).

**Measurement done by Claude (2026-12-13 19:45), for Knipoog to act on:**
- `tools/taste-check/` — a taste check for what the clash count misses
  (borrowed harmony, hook tritones/leaps, hook outside the key). It flags
  Wim's off-key groove on 3 counts (clash count: 0) and 14/50 RENDER 50
  grooves on v1.794 — thresholds unvalidated beyond that one groove; get
  Wim's ears on ~5 flagged + ~5 unflagged before it gates anything.
- `docs/archive/reports/sound-pairing-audit.md` — 2,000 deals: **a skip-list leak bug**
  (WIDE STAB still dealt via the `fmstab` alias in hook cards' own sound
  lists; DEAL_BAN checks the raw id), brass hooks over soft keys (cosmic:
  WARM BRASS 23% of hooks, mostly over WURLI), and hook/keys from the same
  family in 16–21% of ny/french deals.

**Queued by Wim, not started (in this order):**
1. Bassline cards vs the corpus (bass numbers are trustworthy: main-bar
   density, octave jumps, approaches) — flag outlier cards.
2. Hook card check: automatic sweep for suspects (strong-beat non-chord
   notes, awkward leaps/tritones, wrong register), then Wim judges by ear
   in chat on a neutral drums+bass+chords bed, cards added since his
   star pass first; results feed the `*_SKIP` lists.
3. GROWN hooks rebuilt: take only rhythm/timing from the bass, write
   pitches separately (chord tones on strong beats, small steps, a short
   repeating motif) — the bass's chord-outlining leaps sound awkward up
   high. Wim agreed this is the starting point.
4. Quick groove-quality wins: skip weak cards/sounds, style-matched hook
   sounds (no brass on deep Rhodes worlds), deal borrowed/chromatic
   progressions less (mostly in worlds that call for them).
5. Wim asked for an opinion on the recent chords/progression upgrade —
   not reviewed yet.
6. Ideas for later: a hand-checked set of 20–30 instrumental-hook tracks
   (lead confirmed by ear) instead of the guessed corpus lead; corpus
   ranges as guardrails, not averages as targets; per-world numbers only
   where n is large enough.

## Who does what

**Change 2026-12-13 15:55 (Wim): the musical engine is back with
Knipoog (Muse).** Claude stopped its engine session and handed over —
see "Claude → Muse handover (2026-12-13)" below.

Two workforces share this repo. One owner per item; no simultaneous
pushes; whoever ships updates this handoff and the relevant
`docs/todo/` list in the same push.

- **Knipoog (workspace side):** UI for now (the lane above), Band
  Batch B (shipped v1.791, spec in `docs/band-batch-b.md`), performance
  / the LIGHT engine, musical engine work gated on RENDER 50 + the
  corpus, vocals, and the final gating of pushes (diff-0 renders,
  file-by-file tree checks). **Not** listening tests or the TODAY queue
  for now — those are Claude's, below.
- **Claude (repo side):** the listening test with Wim — he works through
  the TODAY queue with you; his ratings are compiled into the single
  listening-tests document in his workspace, so do NOT start a second
  results document in this repo — also the Phase 8 code-cleanup passes,
  score export, groove links / Web MIDI — and
  the brute-force study:
  - **Brute-force study — handed to Claude to run.** Package:
    `tools/brute-force/` (harness + analysers, the study document, and
    `partA.jsonl` with Part A at 160 of 2,000 deals; Parts B and C not
    started; no conclusions yet). Before resuming, the cross-check in
    `tools/brute-force/README.md` is mandatory: re-run the first 160
    deals on the v1.766 tree and confirm they reproduce `partA.jsonl`
    exactly — if they don't, stop and report the mismatch. Parts A/B
    are measurement; Part C is measurement only and must never become
    dealer training (rejected below). Results return as a report;
    changes are decided with Wim against full renders and his ears.
- **Who does what (updated 2026-12-14):** Claude owns the post-cleanup
  queue end to end — applying the packaged builds, re-running their
  gates, publishing, and keeping HANDOFF + the todo lists current in
  the same pushes. Claude also keeps: the TODAY listening rounds with
  Wim, score export, groove links / Web MIDI, and Packages A–C from
  the addendum. Knipoog keeps: strategy and measurement counsel in the
  main chat, the ear-round benches, and whatever Wim newly assigns
  there. The earlier division ("prepared builds are Knipoog's; Claude
  must not duplicate") is superseded by Wim's 2026-12-14 decision —
  the packaged builds ARE the handover, not a duplication risk.
- **Knipoog additionally holds (2026-12-14):** the perf/latency audits and their design, CALIBRATE (specced — see In flight), the LUFS-meter bug fix (rides the next 60-ui.js touch), and the pattern-editor audit lane. The first-start calibration BUILD is Claude's (Package C — see In flight); the delta's line giving Knipoog the publisher queue is superseded by the ownership update above.

## The TODAY queue is the gate

- 40 items sit in the TODAY sheet on main (the nine `fix-*` items left
  in v1.786; `cf-hook-rest` left in v1.787, decided by Wim). **Rated in chat on 2026-12-13** (not in the
  app, so the in-app sheet still shows them unrated): all nine `fix-*`
  (applied in v1.785) and `levels-peak-b` (barely audible difference;
  the groove itself was bad — a chromatic F9-Fm9-C9-G9 progression, a
  hook sitting on the A–E♭ tritone, warm brass). Two problems found with
  the sheet itself: (1) the same item does not deal the same groove on
  every visit (hook/strings cards change between fresh opens, even with
  Math.random pinned at page load), so in-app ratings may compare two
  grooves; (2) the deal-time kinds (wgate, ffloor, str/strdeal, percw,
  strw, shadow, crest, cperc, cworlds, styledeal) re-deal per side, so
  their sides differ in far more than the flag (wgate-philly-b: bass
  style, hook sound, strings sound and most parts' notes) — skipped in
  the chat test until they can be judged fairly. Wim's star ratings are the deciding
  gate for the `cf-*` items (the v1.778 corpus batch), the `pend-*`
  items (whether the phrase-end merge ever becomes the default), and
  the `fix-*` items. Wim is working through this queue with Claude.
- Rules (also in CLAUDE.md): one unified TODAY sheet; every batch that
  changes dealt or generated sound adds its items in the same commit,
  append-only ids, A/B built from a flag with the old behaviour reachable
  until Wim has rated it. All listening-test results are compiled into a
  single document that lives in Wim's workspace — deliberately not in
  this public repo.

## Working to-do lists

Per-layer to-do lists live in `docs/todo/` — one per layer (bass,
chords, drums, guitar, hook, mix, perc, strings, vocals) plus the song
mode list. Standing rule: **the relevant list gets updated after every
push** — mark what shipped, add what you found. These files mirror the
lists in Wim's workspace; whoever changes one side updates the other in
the same round of work.

## Parked or decided — do not re-propose or redo

- **Brute-force study** (combination hunting over thousands of deals):
  handed to Claude — see "Who does what" above. The complete package
  (scripts, method, the 160 completed deals, guardrails) lives in
  `tools/brute-force/`; a mandatory cross-check applies before resuming.
- **Harmony phase 2** (chords 19–21 + three cards): built, tests pass,
  but FAILED its RENDER 50 gate on purpose metrics and was never pushed.
  A per-world re-judgment is owed before any retry.
- **SOLO research**: report only, nothing built (roadmap phase 4).
- **Band Batch B**: SHIPPED v1.791 — see the in-flight entry above
  and `docs/band-batch-b.md` (its §1 is the band bible).
- **Ear-model dealer training** (letting ratings steer dealing):
  REJECTED by Wim. Do not build it.
- **Rating-API quick test** (Essentia features vs Wim's logged stars):
  designed, then deprioritised by Wim. Not in the queue.
- **Item-3 worst-groove floor** (deal-time clash proxy + bounded
  re-deals): fully built, then measured uncorrelated with rendered clash
  (Spearman 0.133) and NOT shipped; the code is preserved as a patch in
  the workspace. The rendered clash tail actually lives in chank×keys
  and chank×strings semitone adjacencies in a shared register — a
  voicing question, not a dealing one.
- Test cleanup (Claude): the nine tests that failed on v1.783 were checked.
  Seven pass again (six were out of date; `engine_conflicts2_fixed` also
  caught a real bug, the unseeded flourish transform pick, now fixed).
  `drum_weights_match_the_records` now checks today's drum share: Wim
  decided (2026-12-14) to leave it as is. `load_and_stutters_per_engine` is timing
  dependent on a 2-core cloud machine.
- **32 kHz LIGHT rate: DECIDED by Wim (2026-12-14)** — approved as the
  default behind the `light-32k` TODAY gate (see §2). Do not re-open
  as an audit question; the open part is only Wim's earbuds rating.
- **Drum-room trim in LIGHT: NOT decided.** Parked until Wim rules;
  do not fold it into another batch.
- **Market/phone-base research: closed by Wim (2026-12-14).** The
  engineering numbers live in `docs/phone-base.md`; do not commission
  further market cuts.

## Standing rules that are not in CLAUDE.md

- **The MIDI corpus is not a source for feel (Wim, 2026-12-13).** No
  timing, swing, grid-lock, velocity or ghost-note targets from the
  corpus: fan transcriptions are quantised and their velocities are flat,
  so they describe MIDI files, not records. Feel comes from Wim's ears.
- **Corpus hook numbers are not trustworthy as targets (checked
  2026-12-13, all 271 admitted files, the analyzer's own `classify`).**
  The worry that the "lead" was mostly the sung melody is WRONG in
  direction: files whose lead is clearly sung (by track name or voice
  program, n=60) are the BUSY ones — hook 4.0 notes/bar, 40% rest bars —
  while named instrument leads (n=39) give 1.9 notes/bar, 56% rests, 90%
  on beat/offbeat. The real problem: only 99 of 271 files have a lead we
  can name at all; 172 (63%) are guesses — 90 the highest-pitched part
  (often strings, flute, pads, brass) and 82 any GM synth-lead program —
  and 59 files pool several parts as "lead". The sparse targets (≈2.5
  notes/bar, ≈48% rests, whole songs incl. verses and breaks) come from
  those guessed and non-hook parts. So: do not use corpus hook density,
  rest or grid numbers as targets; hook density follows Wim's ears (he
  wants busy arps and piano hooks). Other corpus parts (bass, chords,
  arrangement) are not affected by this finding.

- **Never renumber or remove library entries** (patterns, sounds,
  chords); saved grooves must keep playing. Retire things through the
  `*_SKIP` lists instead.
- **The metric rule:** before trusting an engine improvement, define
  the real outcome first; validate any cheap proxy against full renders
  and ears before it may gate anything; if proxy and render disagree,
  the proxy loses. The item-3 floor above is the founding example.
- **Fix the actual patch or source**, never a compensating layer on top.
- **Bigger batches:** group related fixes into one push and verify once
  at the end. Wim strongly dislikes small pushes. Ask only about taste,
  consequential, or destructive choices.
- **Patterns stay 4 bars** (smartphone editing); variation lives inside
  the pattern or in playback flourishes.
- **The guitar is a disco chank track by purpose** — its dense muted
  chopping is the point; do not thin it. Chord stabs stay stabs: they
  must not disappear or turn into held notes when the guitar plays.

## Measurement infrastructure

- **Node RENDER 50 harness**: renders 50 pinned deals headlessly in
  plain Node with a pinned RNG stream; byte-identical across runs and
  proven note-equivalent to the Chromium render. It measures NOTE PLANS
  only, never audio — clash/held/density gates come from it.
- **Patch audit harness**: every patch rendered solo on one fixed phrase
  per family and measured against its family's median (loudness,
  harsh-band share, low-band share, wash proxy). Method and ranked
  results: `docs/patch-audit.md`; every patch judged against the
  research rubric: `docs/patch-assessment.md`; the rubric itself:
  `docs/synth-patch-research.md`; the engine's signal flow:
  `docs/engine-map.md`.
- **Corpus**: 271 admitted disco MIDI files, measured for grammar and
  distributions only — never copy melodies, and review files before
  admitting them. `docs/corpus-report.md` and `docs/corpus-genre.md`.

## Not in this repo, on purpose

This repo is public. Strategy and commercial documents — the roadmap,
the monetisation game plan, and the compiled listening-test results —
live in Wim's private workspace, not here. (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.
