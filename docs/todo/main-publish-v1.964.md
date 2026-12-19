# Main publish v1.964 (2026-12-19): beta's decided wins become main

Main went from v1.897 to v1.964 in one batch: beta v1.963 (157 commits) plus main's three docs commits (DX bank and Juno
mapper parked), plus this cleanup. Ratings: `docs/listening/today-2026-12-19-v1.962-shape-cards.txt`.

## Strong blind wins: shipped, old path deleted (items retired, ids and ratings kept)

| Piece | Items | Deleted |
|---|---|---|
| MIX VOICED TO THE RECORDS | `mixc-live/italo/french`, strong x3 | `MIXC_OLD`, `mixcSet` (40-audio.js); `MIXC_TRY` dev hook kept |
| KEYS ABOVE THE GUITAR | `keysup-f10-live` strong ("Awesome. Trumpet a bit too forward"), `keysup-f17-italo` slight for as before | `KEYSUP_OFF` (00b-spread.js) |
| THE HOOK WANDERS | `snd-hkwalk` strong | `HKWALK_OLD` (47-groove.js), `HK_WALK` and the cfg switch (mi-worklet.js) |
| FILTER ON THE LADDER | `snd-flad-open` strong; `snd-flad-dark` strong for the tone filter, overridden by Wim (12:08: "no just the synth voice filter") | `FLAD_OLD`; on a ladder hook the channel low-pass no longer follows the knob (was ratio^0.35), it stays at the sound's home cutoff |
| THE ANSWER STEP (open, then home) | `ansstep-f15-french` strong | `ANSWER_OLD` (24b-talk, 24-generators, 47-groove, 50-sequencer) |

`ANSWERS_OLD` (call and response, undecided) now also keeps the answer phrase out of the ANSWER step's ways, so the flag
still does what it says without the old step.

## Losses: switched to the winning side

- `seat-arp-f31-live`: AS DEALT strong. The SYNTH ARP seat is no longer dealt (`ARPSEAT_OFF = true`, 24b-talk.js
  `ansWaysPick`); the card stays buildable for its item and MY CARDS.

## Left at the beta default (open for Wim)

- `rfdeal-gtr-boogie`: AS DEALT BEFORE strong, but LIVE and ITALO the same. Tried switching the guitar interlock and
  syncopation rules off (everywhere, then BOOGIE only): both broke the hook judge's gain (shown cards 0.620 -> 0.593,
  the judge was rated on a band dealt with these rules) and the BOOGIE-only skip broke the glue's bed guarantee (with stab
  keys, every strings card holds). So `RFIT_SYNC_OFF` / `RFIT_LOCK_OFF` stay off (rules on). Wim's call.
- Slight wins and draws, code and flag kept at the beta default: HOOK FILTER 2 (`HKZDF_OLD`, slight x2), DIRT OVERSAMPLED
  (`OVS_OLD`, same), THE GLUE (`BED_OFF`, `PUSH_OFF`, `BASSHOLD_OFF`) and THE LOCK PASS (`LOCKPASS_OFF`): draws; RECORD FIT
  hook judge (`RFIT_HOOK_OFF`, 3 of 4 slight); the fitter (`ANSFIT_OFF`, mixed); string voicings (`STRVOX_OFF`, slight x2);
  hook octaves (`HOOKOCT_OFF`, slight/same); the other seats (brass same x2, organ slight for as dealt, lick unrated);
  call and response (`ANSWERS_OLD`, same x3); spacings (`WIDE_OLD`, slight x3 / same x2); THE VOCAL HAS THE FLOOR
  (`VOXFLOOR_OFF`, slight). **The shape filler stays off** (`SHAPEFILL_ON = false`, undecided).
- Level note for later: the hook's trumpet a bit too forward (Wim on `keysup-f10-live`).

## Gates

- Node harness 128/128 (tests of the deleted flags rewritten: answer-step, call-response and the spacing test now deal
  the ANSWER step on LIVE f22; record-fit and part-spread read KEYS UP as shipped; rfhook items allow the hook-made
  strings to follow the hook).
- `quickcheck.sh`: core 22/22; changed 54/59, the five failures all fail on beta v1.963 too (`today_listening_sheet`,
  `magic_button_varies_written_notes`, `written_over_and_progfit` flaky, `hunt_fix_editor_copy_identity`,
  `chank_chord_guard_moves_only_unspelled_neighbours`).
- Note scorecard, Node and Chrome: identical to beta v1.963 on the 20 frozen grooves.
- `tools/lab/parity.py`: 23/24 on both beta and this tree (the same groove).
