# Hook patch reference — what a real patch sheet says (2026-12-18)

Wim asked for reference settings from patch sheets for the warm hook sounds. This is the first pass:
the Juno-106 factory bank, read as numbers and put on the same ruler as `tools/hook-params`.
Nothing in the app changed.

## Sources

- **Juno-106 factory bank (128 patches).** Read from the open-source KR-106 emulator
  (github.com/kayrockscreenprinting/ultramaster_kr106, GPL-3): its preset table is decoded from the
  factory SysEx, and it carries a measured slider-to-Hz table of the filter and the firmware's envelope
  tables. `tools/hook-params/ref/juno.py` reads those files as data and re-computes filter opening and
  envelope times; `cmp_juno.py` sets them against our patches. The patch values are Roland's: the bank is
  not copied into this repo, only medians and the comparison below.
- **Prophet-5 factory sheets** (midi.org "Original Prophet-5 Factory Program Patch Sheets") and the
  **Minimoog sound charts** are scanned images: not read as numbers yet. They need a by-eye transcription.
- One synth is one school. The Prophet brass school (filter snaps open, clamps fast) is what our brass
  patches follow today; the Juno school is slower and darker.

## The ruler

Filter opening in harmonics of the sounding note at C5 (cutoff Hz / note Hz), by time into a held note.
Both engines are 4-pole low-pass. Ours includes the hook rule (x0.7).

| time into the note | 30 ms | 120 ms | 250 ms | 500 ms | 1 s |
|---|---|---|---|---|---|
| JUNO brass, median of 11 | 3.8 | 6.1 | 5.5 | 4.4 | 3.4 |
| JUNO pads/strings, median of 16 | 6.0 | 6.0 | 8.7 | 8.1 | 6.4 |
| warmbrass | 6.2 | 11.3 | 7.3 | 5.5 | 5.1 |
| obbrass | 19.4 | 13.2 | 8.5 | 6.9 | 6.6 |
| p5brass | 18.1 | 14.0 | 8.4 | 6.6 | 6.3 |
| hornens | 19.0 | 10.7 | 7.7 | 6.7 | 6.6 |
| softhorns | 13.0 | 11.3 | 8.2 | 7.2 | 7.1 |
| frenchfilter | 11.8 | 7.2 | 5.1 | 4.2 | 4.0 |
| spacelead | 10.3 | 8.3 | 6.8 | 5.9 | 5.7 |
| junopoly | 7.7 | 7.2 | 6.8 | 6.5 | 6.4 |
| odyssey | 6.9 | 5.5 | 4.8 | 4.5 | 4.5 |
| fatsoft | 4.5 | 3.4 | 2.8 | 2.5 | 2.4 |

Juno factory brass, medians (range): sustain 2.1 harmonics (0.4-6.4), envelope peak 6.6 (3-30),
resonance 0.13, key tracking 0.51, attack 52 ms (22-660), decay to -20 dB 2.6 s (0.4-17), sustain level
0.3-0.86, release 380 ms, chorus on in 9 of 11, saw in 10 of 11, sub oscillator on in 6 of 11. One
envelope drives filter and level together.

## What it says

1. **Our brass family is 1.5-2x more open than Juno brass through the whole note** (250 ms: 7.3-8.5
   against 5.5; held: 5-7 against 3.4).
2. **The shape differs more than the level.** The median Juno brass RISES for ~100 ms and then closes
   over seconds. Ours are widest in the first 30 ms (13-19 harmonics on four of five) and have closed
   within ~0.3 s (the engine's decay reaches 10% of its way after ~0.77 x fd). Two Juno brass patches
   do snap (14-28 at 30 ms), so the snap is a real style, but it is the minority there.
3. **frenchfilter and odyssey already sit inside the Juno brass range.** warmbrass is the nearest of
   the brass family.
4. **fatsoft is darker than every Juno brass after 100 ms** and has one voice: the same patch
   hook-params calls thin. Its thick version (THICK_ON) lands at ~3.4 held, the Juno brass median.
5. Juno pads/strings: no resonance, 240 ms attack, 770 ms release, 6-9 harmonics, chorus on 3 of 4.

## Not a verdict

- Wim picked the OPEN old VOX SYNTH over the closed one (2026-12-17), so "closer to the sheet" is not
  "better". This is a reference to build A/B candidates from, nothing more.
- A hook note is short: an 8th note at 120 bpm ends at 250 ms, so the columns that matter most are the
  first three.
- Chorus, drive and the bus are not in these numbers.

## Candidates for the next A/B (not built)

- A brass that rises: filter attack ~50-100 ms, peak ~7-9 harmonics, slow close (fd 1.5-2.5), held at
  ~3.5 — on warmbrass and obbrass, level-matched, old against new on a saved groove.
- Transcribe the Prophet-5 Brass and the Minimoog lead sheets by eye and add them to this table.
