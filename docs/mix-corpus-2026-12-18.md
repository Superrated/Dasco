# Mix levels re-assessed with the analyzer corpus (2026-12-18)

Wim: "reassess the mix levels by using the analyzer corpus". The Song Analyzer's 28 reference records (statistics in the private
repo, `Dascopriv/audio/`) against Dasco's 20 frozen scorecard grooves, rendered offline in RICH (`exportFast('loop')`, mix + stems)
and measured the analyzer's way: energy per band, width = side / (mid + side), RMS loudness, stem shares.

Tools: `tools/mix-corpus/render.py OUT [N] [JS]` (renders the frozen grooves; the JS runs before each render, e.g. `MIXC_OLD=true;`)
and `tools/mix-corpus/analyze.py OUT` (the table below; the corpus file is read from `../dascopriv` or `$CORPUS`).
Render-to-render noise: up to ~1.4 dB per groove in one band, so read the 20-groove medians only.

## What the mix as it was (v1.941) measured

Band energy as a share of the whole mix, gap to the records' median (dB):

| band | as it was | voiced (MIXC) |
|---|---|---|
| 20-60 Hz | +2.0 | +1.8 |
| 60-120 Hz | -3.6 | -1.3 |
| 120-250 Hz | -4.7 | -2.9 |
| 250-500 Hz | +2.5 | +0.7 |
| 500 Hz-1 kHz | +3.2 | +0.8 |
| 1-2 kHz | -0.5 | -1.5 |
| 2-4 kHz | +0.5 | -0.7 |
| 4-8 kHz | +1.0 | -0.5 |
| 8 kHz+ | +2.9 | +0.9 |

- **Low end upside down.** In Dasco the loudest band is 20-60 Hz (the kick's tuned sub: the drums stem owns it, the bass sits 12 dB under
  there); on the records 60-120 Hz (the bass's own octave) is loudest and the sub sits about 1 dB under it. Dasco's 60-120 was 4.7 dB under
  its sub.
- **Warmth band thin, low mids thick.** 120-250 Hz ~5 dB short; 250 Hz-1 kHz ~3 dB over (the hook is the hottest source at 500 Hz-1 kHz,
  the chords at 250-500, and the master added +1 dB at 500 and +1.5 dB at 900).
- **Top a touch bright**, ~2.5-3 dB over in the top octave. Tilt -8.5 dB vs the records' -10.6.
- **Mids wide:** 0.21 side share at 1-4 kHz vs 0.14-0.15 on the records (the v1.508 side cut had been halved).
- **Stem shares:** drums 0.67, bass 0.15, other 0.18. The records (Demucs, read loosely): drums 0.40, bass 0.46. The bass level was being
  squashed by its own compressor: a +2 dB lift before it came out as +0.3 dB, which is why earlier bass raises barely moved it.
- Loudness matched already (RMS -12.1 vs -12.4).

## The change (beta, `MIXC` in 40-audio.js, A/B flag `MIXC_OLD`, TODAY kind `mixc`)

Offsets on stages that already existed, plus two new filters, steered toward the records, not onto them (Wim: don't steer on the corpus alone):

| stage | as it was | voiced |
|---|---|---|
| kick: new low shelf 55 Hz (`M.kickLo`) | - | -4 dB |
| bass: level after its compressor (`M.bassOut`) | x0.62 | +2.5 dB |
| bass: 250 Hz dip (`M.bassLM`) | -3 dB | -1.5 dB |
| master low shelf 110 Hz (`mBass`, BASS knob centre) | -2 dB | +0.5 dB |
| master sub shelf 55 Hz (`mSub`, plus the pack trims) | -0.5 dB | -3 dB |
| master warmth: new peak 160 Hz (`M.mWarm`) | - | +3 dB |
| master 500 Hz | +1 dB | 0 |
| master 900 Hz | +1.5 dB | +1.5 dB |
| master presence 5 kHz | +2.5 dB | +3 dB |
| top lift 6.5 kHz | +1 (+pack, +2 PEAK) | -1 dB on that |
| side cut 1 kHz | -1.5 dB | -3 dB |
| master gain (loudness match) | - | -1.6 dB |

After: every band within 3 dB of the records' median, most within 1.5; tilt -10.8 (records -10.6); width at 1-4 kHz 0.16-0.18;
bass stem share 0.15 -> 0.25, drums 0.67 -> 0.58; RMS -11.9 (was -12.1, so the A/B is loudness-matched).

Re-measured on the rebased build (v1.946 base: with STRINGS LOWER and DIRT OVERSAMPLED from the other lanes), both sides: as it was /
voiced, gap to the records: 20-60 +2.1 / +1.6, 60-120 -3.8 / -1.6, 120-250 -4.3 / -2.0, 250-500 +2.7 / +2.0 (the lowered strings
sit here now), 500-1k +2.8 / +0.9, 1-2k 0.0 / -1.8, 2-4k +0.4 / -0.7, 4-8k +1.0 / -0.6, 8k+ +2.8 / +0.7; tilt -8.5 / -11.1; bass
share 0.14 / 0.24. The voiced side measured 0.4 dB louder there, so the loudness trim went from -1.2 to -1.6 dB.

Left on purpose: the sub band still ~2 dB over and 60-250 still 1.3-2.9 dB under. Closing it fully means a much quieter kick sub or a
different kick tuning: that is a sound decision for the ear, not the meter. The notes are untouched (no scorecard change: levels only).

## Caveats

28 records, whole songs (breaks and intros included) against 8-bar PEAK grooves, no per-world split, Demucs stem shares are loose.
Exports and LIGHT use the same stages (LIGHT skips the mid/side path as before, so the side cut does nothing there).

## Listening (TODAY, group MIX)

`mixc-live`, `mixc-italo`, `mixc-french` (fresh grooves f1, f11, f21, after SOUND QUALITY): same notes, same loudness, the mix as it was vs voiced to the records, switched live.

## LOW MIDS (2026-12-23, main; Wim picked it blind in the chat)

20 fresh grooves (LIVE 7, ITALO 7, HOUSE 6, 8 bars, RICH, same version both sides), gap to the records' median, dB:

| | 20-60 | 60-120 | 120-250 | 250-500 | 500-1k | 1-2k | 2-4k | 4-8k | 8k+ |
|---|---|---|---|---|---|---|---|---|---|
| before | +1.0 | -1.9 | -1.7 | +4.8 | +2.1 | -0.7 | -0.8 | -1.3 | -0.8 |
| after | +1.3 | -1.3 | -1.6 | +2.8 | +0.6 | -0.7 | -0.5 | -0.5 | -0.3 |

Grooves over the records' 90th percentile at 250-500 Hz: 16 -> 7 (at 20-60 Hz: 3 -> 6, still open).
Owners of 250-500 Hz before: chords 33 %, strings 17, hook 16, bass 12, guitar 12. Constants `LMID` and `KEYS_LEVEL` in 40-audio.js.
Chord sounds on the same notes in three grooves, against the middle (before): JUNO PAD +4.6, PHASER E.PIANO +3.4, STRING MACHINE +2.9, M1 PIANO +2.1,
MEAN ORGAN +1.5 ... VIBES -2.2, CHOIR PAD -3.4, 8-BIT STRINGS -3.7. Loudest chords against the drums: +4.6 -> +0.3 dB.
Side effect to watch: hook and guitar about 1 dB lower against the drums.

## BALANCE, the rest (2026-12-23 late evening, Wim: "Fix all")

Same 20 fresh grooves, layer against the drums (LUFS), before (v2.112) -> after:
- **Strings stabs went to the CHORDS channel** (a bug): `stringStab` and the long synergy answer posted `ev: 'str'` without `bus`, so SOLINA, JUNO, OB-X,
  POLYSIX, PHILLY and VIOLINS stabs skipped the strings' fader, mute and EQ (11-15 dB under their own hits in the strings stem). Now `bus: 1`:
  gap 2-4 dB. ORCH hits +8 dB (`lv.hi`), BRASS STAB +6 dB, PSTR -2.5, FM STRINGS -3.5 (`STR_LEVEL`). Quietest strings -20.5 -> -13.9, spread 4.3 -> 2.3 dB.
- **Hook** +1 dB (`HOOK_UP_DB`), SPACE LEAD, TAPE KEYS, WHISTLE +2, WIDE STAB -1.5 (`HOOK_LEVEL`): median -4.8 -> -3.9, most buried -11.1 -> -7.4.
  All 57 hook and 18 string sounds were played on the same notes first; the rest are within about 2 dB and stay.
- **Deep bass**: SOUND TEN 1 and 2 on (`KSUB_OLD`, `BWGT_OLD` false), bass after its compressor +0.3 instead of +0.8 dB, master sub shelf -1.2 dB.
  Bass against the drums -2.7 -> -1.2 dB. 20-60 Hz: +1.4 -> +0.8 dB over the records' median; 5 grooves still a few tenths over their range (was 6).
- **Loop and song files began 30 ms before beat one** (`t0` 0.05 against start()'s 0.08, 58-backup.js): the kick now lands within 1.5 ms of the grid.
