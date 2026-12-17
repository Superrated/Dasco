# Handoff for the next chat (2026-12-17 evening, beta v1.909)

Read first: CLAUDE.md, this file, `docs/listening/today-2026-12-17-v1.907-digest.md` (Wim's ratings + the blind WAV
tests), `docs/listening/groove18-analysis-2026-12-17.md`. Skim `docs/score-engine.md` for context only: it is PARKED.

## What today taught (the one thing to keep)
Wim's ear responds to SOUND and BALANCE, not to note fixes. Every note-level change today (bass / guitar / strings
passes, the arranger, triads, tuning, the split fix, roles-by-deletion) landed as "same" or "slight" — and a control
item with one note of difference got a "slight" too, so slight = noise. The only clear blind results:
- hook ~3 dB quieter: BEST of four; hook with its scoop/vibrato/twin switched off: WORST;
- strong picks in the TODAY sheet: all three were sound changes (2 old sounds kept, 1 fix kept).
Test by rendering blind WAV pairs into the chat (`tools/lab/ears/README.md`), not by TODAY items.

## State
- `beta` v1.909. Main untouched at 4bfac16 (no publish without Wim's word).
- Kept from today: bass pass (50j) and guitar pass (50k) on, inaudible but correct; arranger prototype (52) only
  inside TODAY `arr-*` items; flags TUNE_TIGHT, TRIAD_TEST (off), SPLITNCI_OLD (true = old behaviour) for tests.
- Wim's decisions applied in v1.909: VOX SYNTH and BREATH LEAD keep their OLD sounds (VOXCUT_OLD / DWELL_OLD default
  true); the HOUSE PIANO brightness fix stays.
- Known bug left alone on purpose: after a split half bar the "next chord" points one chord too far (setCi), so
  keys / bass lead into a chord that does not come; fix exists behind SPLITNCI_OLD=false; inaudible to Wim.

## Next: the mix, starting with the hook level (one stage per chat)
1. **Hook level.** Remove the x1.5 boost on BREATH LEAD and FLUTE (45-sounds.js line ~72). Measure every hook sound's
   loudness over a few saved grooves (`tools/lab/ears/hooklevel.py`) and set a per-sound trim so every hook sits ~6-7
   dB under the band (where Wim's 4-star grooves sit). Blind pair on #18 and two others, then push to beta with a
   TODAY item (and say in the commit it was ear-tested in chat).
2. **The rest of the mix.** Same measurement per part (in #18: hook -16.6, drums -15.3, strings -23.3, bass -22.2,
   keys -24.5, guitar -32.5 dBFS solo). Nothing pitched sounds above 4 kHz; the mix centroid is ~530 Hz. Blind pairs.
3. **Hook sounds.** "cheesy", "hook sound bad", "boring" recur in the ratings; the sound is where his ear is strong.
4. Later, only if an ear test asks for it: roles chosen at deal time (one comping part, one filler per beat), and the
   score engine.

## Rules that bit
- Measure Wim's complaint, not my mechanism; check what the fixtures contain (none had split bars; all of Wim's do).
- Background commands get moved to the background and can be lost after a reply: run renders in foreground batches.
- Re-pin TODAY counts in tests/run.py after adding items (grep `== 30` and `/30 rated`).
