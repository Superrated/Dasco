# SOUND TEN — ten ways to improve the sound (lane file, queued 2026-12-20, not started)

Wim 2026-12-20 23:42: "wrap this up in an item for the roadmap to build". Ten sound improvements, each grounded in a
measurement or a note of Wim's. Nothing is built yet. Every stage: a flag for the old side, `tnResetAB()` resets it, a
blind TODAY A/B on fresh grooves (one per world: LIVE / ITALO / FRENCH, `pick_fresh.py`, `TODAY_FRESH_USED`), the mix
measured before/after with `tools/mix-corpus/render.py` + `analyze.py` (bands, width, stem shares) and `layers.py`
(layer levels vs the baseline `docs/mix-layers-2026-12-20.md`), loudness-matched sides. Level-only stages move no notes:
the scorecard must stay identical (`scorecard.py vs origin/beta`); stages 3 and 9 are the exceptions noted below.

## NEXT CHAT STARTS HERE

**PARKED by Wim, 2026-12-23: "drop the level adjustments for now".** Stages 1, 2 and 4 (kick sub, bass weight, guitar level) and any other layer level wait
until he brings them up. The reference levels stay in `docs/mix-layers-2026-12-20.md`.

Build in this order (the biggest measured gaps first): 1, 2, 5, then ask Wim. Read `docs/mix-corpus-2026-12-18.md`
(the whole-mix targets), `docs/mix-layers-2026-12-20.md` (where each layer sits), `docs/patch-audit.md` +
`docs/patch-assessment.md` (the sound defects), `docs/engine-map.md` (where each stage lives).

## The ten

| # | what | why (measured / noted) | lever | check |
|---|---|---|---|---|
| 1 | KICK SUB RETUNE | 20-60 Hz still ~+2 dB vs the records, 60-250 Hz 1.3-2.9 dB short (mix-corpus, left for the ear) | kick tuning / `M.kickLo` shelf, per kit | bands within 1.5 dB; kick stays ~1.3 dB under drums |
| 2 | MORE BASS WEIGHT | bass stem share 0.25 vs ~0.46 on the records; its compressor eats boosts (+2 dB in -> +0.3 out) | bass compressor threshold / ratio before `M.bassOut`, not the fader | bass share up, bass vs drums inside its band or moved on purpose |
| 3 | PUNCHIER BASS NOTES | card notes ~30 % longer than the records (median 1.8 vs 1.4 16ths) | note length in the bass play path (gate) | **notes change**: scorecard + lab length median |
| 4 | GUITAR LEVEL | guitar -12 dB vs drums, ~4 dB under the next layer (v2.104: -10.2, so test +1 to +2, see the reference levels in mix-layers) | `M.BG.chank` +3 dB A/B (the stopped 2026-12-20 item) | layers.py |
| 5 | FM 2-5 kHz | every FM family runs hot in 2-5 kHz (patch audit, engine suspect #1) | FM voice tone (modulator level / ratio tilt) or a 3.5 kHz dip on FM sounds | 2-5 kHz share per FM patch, audit renders |
| 6 | STRINGS UP HIGH | strings' harsh-band share 11 % low -> 57 % high (audit suspect #2); hsReg slope v1.786 fixed part | stronger register slope / low-pass that follows pitch | harsh share low vs high phrase |
| 7 | HOOK TRUMPET BACK | Wim, keysup-f10-live 2026-12-19: "a bit too forward" | that entry's trim | by ear (one sound) |
| 8 | NARROWER MIDS | side share 1-4 kHz 0.16-0.18 vs records 0.14-0.15 | the 1 kHz side cut (now -3 dB) | width 1-4 kHz |
| 9 | DEPTH | everything at one distance; pads could sit further back, kick and bass dry | per-part reverb sends (chords, strings up; kick, bass down) | stems are dry: measure on the mix, by ear first |
| 10 | LOUDNESS CALIBRATION | the planned CALIBRATE build (`docs/calibrate.md`): STREAMING / CLUB / SOFT, -1 dBTP | MASTER page, export BS.1770 | export loudness on target ±0.5 LU |

Notes: 7 and 10 are not A/B stages (one trim; a feature with its own spec). 9 is the most taste-driven: build it last.
2 and 3 both touch the bass: never in the same TODAY item.

## Done
(nothing yet)
