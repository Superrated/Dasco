# SOUND TEN — ten ways to improve the sound (lane file, queued 2026-12-20; 5 on main, 1 and 2 built but off, 2026-12-23)

Wim 2026-12-20 23:42: "wrap this up in an item for the roadmap to build". Ten sound improvements, each grounded in a
measurement or a note of Wim's. Nothing is built yet. Every stage: a flag for the old side, `tnResetAB()` resets it, a
blind TODAY A/B on fresh grooves (one per world: LIVE / ITALO / FRENCH, `pick_fresh.py`, `TODAY_FRESH_USED`), the mix
measured before/after with `tools/mix-corpus/render.py` + `analyze.py` (bands, width, stem shares) and `layers.py`
(layer levels vs the baseline `docs/mix-layers-2026-12-20.md`), loudness-matched sides. Level-only stages move no notes:
the scorecard must stay identical (`scorecard.py vs origin/beta`); stages 3 and 9 are the exceptions noted below.

## NEXT CHAT STARTS HERE

**Update 2026-12-23 late evening: Wim asked for the balance ("Fix all"): 1 and 2 are ON (bass +0.3 instead of +0.8 dB). The lines below are from before.**

**1, 2 and 4 are PARKED by Wim, 2026-12-23 19:59: "drop the level adjustments for now".** They wait until he brings them up.
1 and 2 were being built in another chat at that moment: they are in the code, measured, and OFF (`KSUB_OLD = BWGT_OLD = true`, 40-audio.js), so
nothing sounds different. Items `ksub-f172-live`, `bwgt-f173-italo`, `bwgt-f159-french` are defined and parked. If he asks: render those three.
5 (FM edge): Wim picked it blind on 2026-12-23 (`docs/listening/chat-2026-12-23-fm-edge.txt`); its flag and old values are gone.
The reference levels are in `docs/mix-layers-2026-12-20.md`.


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

## Done (2026-12-23, by meter; the ear decides). 1 and 2 are OFF

Measured on the 20 frozen grooves, before -> after (records in brackets), loudness the same on both sides (-10.3 LUFS):

- **1 KICK SUB** (`KSUB_OLD`, 40-audio.js): `kickLo` -4 -> -7 dB under 55 Hz. Per layer all the extra sub was the kick's (bass 10 dB under it there).
- **2 BASS WEIGHT** (`BWGT_OLD`): bass compressor -20 dB 4:1 -> -17 dB 3:1, level after it +0.8 dB, master -0.4 dB. Together with 1: bass share
  0.24 -> 0.31 (0.46), drums 0.56 -> 0.49 (0.40), 60-120 Hz -2.7 -> -2.2, 120-250 Hz -3.4 -> -2.9, bass vs drums -3.0 -> -1.2 dB (leaves its
  baseline band on purpose). +1.5 dB gave share 0.41 but put the bass over the drums (+0.5): too far.
  20-60 Hz stays at +1.0: the bass's own low notes (F1-E2 = 44-82 Hz) fill what the kick gave up.
- **5 FM EDGE** (`rg` in 44f-entries.js, `kfmep` in mi-worklet.js): all 114 sounds re-measured solo. The audit's "every FM family" is out of date: bass and strings FM
  are clean. 2-5 kHz share, was -> now: FM STRINGS 0.14 -> 0.09, FM FULL STRINGS 0.08 -> 0.05, FM E.PIANO 0.11 -> 0.10, PHASER E.PIANO 0.14 -> 0.08.
  `rg` (less modulation per octave) works; `rc` (a ceiling) made FM STRINGS worse (0.19 -> 0.38): it eats the body. DIRTY CLAV left alone: its
  edge is its drive. FUNK CLAV / CLAV PHASE (0.24 / 0.30) are no FM any more but a string model with a wah: their bite is the wah. Hot and not
  FM: PIZZ strings 0.42.
