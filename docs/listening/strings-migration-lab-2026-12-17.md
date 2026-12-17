# Strings migration + the audio's own dice — lab proof (2026-12-17)

Branch `work/strings-migration`. All numbers from tools in this repo; seeds 1000 + 7919·i, i < 1000.

## 1. Node plan = Chrome playback (plan of attack 1.2)

`python3 tools/lab/parity.py`: every frozen groove (20 scorecard grooves + Wim's #22 LIVE, #23 ITALO, #21 HOUSE,
#17 HOUSE backup, `tools/note-faults/fixtures/test-grooves.json`), Chrome's voiced scorecard plan run twice vs the
Node plan, note for note (part, step, pitch, length within 3 ms).

| | before | after |
|---|---|---|
| Node = Chrome | 0/24 | **24/24** |
| Chrome repeatable (two runs equal) | 10/24 | **24/24** |

Leaks closed: hook bookkeeping written only on the audio path (M.lastLead, leadHitT, HOOK_RECENT, HOOK TUNE);
ornaments refused without a ctx; the LIGHT strings-stab fallback ran the keys funnel; the scorecard kept phone
storage between grooves and its plan dice followed the warm-up deal.

## 2. Strings held over a chord change (stage 2 gate: ≤ 1% of held notes)

`node tools/lab/strings_held.mjs --n=1000`, judged on the chord track by `legal()`; ~30,400 held strings notes.

| | STRPASS_OLD | pass on |
|---|---|---|
| illegal, any | 243 (0.80%) | **109 (0.36%)** |
| illegal outside the turn window | 131 (0.43%) | **6 (0.02%)** |
| illegal inside the turn window (strings keep the bar chord by design) | 112 | 103 |
| strict count (pitch class not in chordNotes of the new chord) | 3.66% | 3.18% |

The strict count is not the gate: of the 3.18%, 597 notes are legal colour (kept on purpose) and 259 are spelled
tones that `chordNotes()` leaves out. **Open for Wim:** the 103 in the turn window are wrong against the V the
band turns to and right against the bar's own chord. #21's comment ("wrong notes on the turnover") may be this.

## 3. Before/after, 1,000 seeds (`tools/lab/beforeafter.py`)

Strings pass, paired (same seeds, STRPASS_OLD → on); 745/1000 grooves note-identical; changed: {'bass': 0, 'keys': 57, 'guitar': 53, 'hook': 3, 'strings': 255}.

| part | out-of-key % | held over change % (strict, pooled) |
|---|---|---|
| bass | 7.38 → 7.38 | 0.95 → 1.10 |
| keys | 2.04 → 2.03 | 3.00 → 3.05 |
| guitar | 2.45 → 2.45 | 2.20 → 2.19 |
| hook | 1.70 → 1.70 | 1.46 → 1.51 |
| strings | 1.56 → 1.31 | 3.82 → 3.40 |
| cross-layer close rubs / 100 pairs | 1.29 → 1.22 | |
| cross-layer tritones / 100 pairs | 2.76 → 2.69 | |

Main v1.897 (before ARND) → branch head. The dice re-roll, so these are different grooves: compare distributions only.

| part | out-of-key % | held over change % (strict, pooled) |
|---|---|---|
| bass | 7.38 → 7.38 | 0.93 → 1.10 |
| keys | 2.04 → 2.03 | 2.96 → 3.05 |
| guitar | 2.46 → 2.45 | 2.19 → 2.19 |
| hook | 1.85 → 1.70 | 1.36 → 1.51 |
| strings | 1.56 → 1.31 | 4.30 → 3.40 |
| cross-layer close rubs / 100 pairs | 1.29 → 1.22 | |
| cross-layer tritones / 100 pairs | 2.75 → 2.69 | |

Caveat: the strict held-over column reads the chord from each note's attack, which goes stale for notes logged
ahead of their step. Section 2 reads the chord track itself.

## 4. Frozen-groove scorecard (Chrome, same ruler both sides)

main v1.897 → branch: strings clash 8.9 → 5.7, hook clash 13.6 → 12.0, keys clash 8.6 → 7.8, FIT offenders
13 → 10 (hard 9 → 5); strings out-of-key 1.7 → 1.5. The ruler changed in this batch (fresh browser context per
groove, dice re-seeded after the groove loads), so older baselines are not comparable.

## 5. The turn, third option: STRWIN_BOTH (A/B item `str-turn-both`, on #23)

Wim was unsure whether the strings should follow the turn. The third option: a held strings tone that fits the bar's
chord but not the V moves to a tone that fits both, or ends. Off = TURN SEAM FIX 2 as shipped. Lab, 1,000 seeds:

| | off | on |
|---|---|---|
| illegal held-over, turn window | 103 (0.34%) | **25 (0.08%)** |
| illegal held-over, any | 109 (0.36%) | **31 (0.10%)** |
| grooves whose strings change | | 71/1000 (keys 23, guitar 17 through the shared guards) |
| cross-layer rubs / tritones per 100 pairs | 1.22 / 2.69 | 1.22 / 2.69 |

Frozen scorecard, off vs on (`SC_PRE='STRWIN_BOTH=true'`): every cell within 0.3; of the 24 frozen grooves only #23
(bar 8: held A5 moves to G#5 at the turn) and 8834 change. #21's turnover is not touched by it.
