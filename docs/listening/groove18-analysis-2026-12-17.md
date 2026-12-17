# Groove #18 ("Not coherent", 2 stars) — notes and spectrum, 2026-12-17

Saved groove `w18` (48d-today-grooves.js), beta v1.908. Notes: the app's own silent plan (arrCapture, 8 bars).
Spectrum: Chrome offline renders (exportFast devloop), 48 kHz, one render per part solo and a build-up.

## The groove
C# minor (aeolian), 120 BPM, swing 0.57, world boogie, pack rink. Progression C#m9 | F#m9→C#m9 | C#m9 | F#m9→C#m9 |
… | F#m9→G#9 (bar 8 turns to the V). Even bars are SPLIT: F#m9 for half a bar, back to C#m9 from step 8.
Cards: drums BALEARIC BEAT (NUDISCO kit), perc SON CLAVE, bass STRUT GROOVE 14, guitar LAZY THIRDS (tele), keys
KEEP · CLAVINET (wurli sound), hook OFFBEAT SHOTS (BREATH LEAD), strings HOLDS THE BASS (harp).

## Note faults
1. **The parts disagree about the split bars.** The chord track, guitar, hook and bass go back to C#m halfway through
   the even bars; the keys and strings stay on F#m. End of bar 4: keys F#3 A3 C#4 E4 and strings E5 F#5 A5 over C#m —
   the A is the minor 6th, a semitone above the chord's fifth (G#).
2. **The bass approaches a chord that never comes.** Step 14 of bars 2 and 6: F2 (E#), a leading note into F#m. The next
   bar is C#m, so it sounds as the MAJOR third of C#m against the guitar's E. Cause: after a split, setCi sets
   `x.nci = S.slots[(bar + 2) % 4]` — the chord after next, 1.5 bars away — and bassApproach aims at it.
3. **Turnaround (bar 8):** strings hold A5 over G#9 with the bass on G#2: a minor 9th against the bass root, 4 steps.
4. **The hook hangs on sevenths:** 11 of its 38 notes are the chord's 7th, several held (B5 over C#m, E5 over F#m).
Everything else is a chord tone, a 9th or an 11th. No wrong notes in the guitar.

## Sound and mix (solo renders)
| part | RMS dBFS | centroid | energy above 4 kHz |
|---|---|---|---|
| drums + perc | -15.3 | 448 Hz | yes (hats) |
| hook (BREATH LEAD) | **-16.6** | 538 Hz | -45 dB |
| bass | -22.2 | 257 Hz | -49 dB |
| strings (harp) | -23.3 | 707 Hz | -33 dB |
| keys (wurli) | -24.5 | 395 Hz | -45 dB |
| guitar (tele) | **-32.5** | 1,543 Hz | -19 dB |
- The hook is ~6 dB over the bass and 16 dB over the guitar; adding it raises the low-mid band by 6.7 dB. The guitar
  is barely audible.
- Full-mix centroid 529 Hz: no pitched part brings energy above 4 kHz. Not compared with records (no reference run).
- The strings card holds long notes, but it is voiced on the harp, which decays.
- **Kick:** its sustained boom measures ~36.0 Hz, about 2/3 of a semitone above C#1 (34.6 Hz): neither the key's root
  nor its neighbour. kickRate (41-drums.js) tunes from the first 220 ms of the sample. Caveat: a kick's pitch sweeps;
  this is the long-term spectral peak. A test render with the kick a semitone lower landed at 32 Hz, not C#, so the
  measure needs confirming before any A/B.
- Tuning of the pitched parts (median deviation of spectral peaks from equal temperament): strings 1.5 cents; keys,
  guitar, hook ~13; bass ~17 — inflated by vibrato and inharmonic partials, so not evidence. Wim's blind X/Y on this
  groove preferred the shipped (human) tuning over dead in tune.
