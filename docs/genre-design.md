# Genre design — where things actually sit in the mix

A durable design reference for Disco Dasco: per genre family and per
layer, the register band, the brightness (LPF) band, and the lane
relationships, measured from the 271-file reference corpus
(`disco-reference-midi`) and from sourced production practice, with
Disco Dasco's current dealt placement beside each row so a gap is
visible at a glance.

**How to read this doc**

- Registers are MIDI note numbers. Bands are *median [IQR]* across
  songs (duration-weighted per song), unless marked as a range from a
  production source.
- Brightness bands are *sounding cutoff* in Hz: for genre rows, the
  sustained/groove-state cutoff a producer would set (attack peaks
  noted separately); for Dasco rows, the effective ceiling and voice
  centroid range from the cutoff audit.
- Confidence: **corpus n=…** (measured), or **web** (production
  guides/tutorials — the taught practice, not a measurement of the
  records), or **OPEN** (evidence does not support a number; do not
  design against an invented one).
- "Dasco" rows are the app as dealt (330-groove MIDI harvest, default
  filter-knob positions) and as architected (part-bus defaults,
  per-sound multipliers, pack air).

---

## Family 1 — DISCO (classic, Philly, rink, Euro/italo/Munich, cosmic)

Corpus n=222 songs (chords layer classifiable in 175).

| layer | register band | brightness / LPF band | source |
|---|---|---|---|
| bass | **36** [34–40] | OPEN (no LPF practice; octave-bass instrument) | corpus n=222 |
| chords (piano/Rhodes/clav/organ) | **63** [60–67]; voicings inside C3–C5 | no genre LPF — unfiltered instruments; brightness is the instrument itself | corpus n=175; web (arranging refs) |
| strings | **67** [63–72] | OPEN | corpus n=161 |
| guitar (chank) | **62** [58–64]; 3–4-note voicings on the high strings | OPEN | corpus n=156; web (Rodgers voicing descriptions) |
| lead / hook | **72** [66–79]; peaks (p90) **79** [72–85] | no LPF practice — vocal/instrument brightness | corpus n=222; web (vocal register descriptions) |

**Lane relationships (disco)**

- lead − chords = **+9** [2–17] semitones (corpus n=175)
- lead − strings = **+5** [0–12] — strings at or just above the lead,
  trading phrases (Chic practice), *not* a fixed high shelf; high
  string pads (violins C5–C7) exist but answer the lead rather than
  sit under it (web, arranging reference)
- lead − bass = **+36** (corpus classic subset)
- low end belongs to bass + kick alone; nothing else below ~C3 (48)

**Dasco beside it (disco packs, as dealt)**

| layer | Dasco register | Δ vs genre | Dasco brightness | Δ |
|---|---|---|---|---|
| bass | 40 | **+4** | bus 1200 Hz | — |
| keys | 63 | **0** | voices dark (centroids 286–1566 Hz), fixed bus ceiling 2400 Hz (1440–5760 by sound) | era-plausible; cleared by cutoff audit |
| strings | 81 | **+14** | pad bus 5600, line bus 6800 (negative tracking), part bus ~4800 — brightest sustained layer | register is the gap |
| chank | 62 | **0** | part bus 2240–3360 Hz — most capped part in the app | at/below genre |
| lead | 74 | **+2** (inside IQR) | sustain cutoff ~2.6 kHz mid-pack, 4.5–5 kHz re-voiced patches; attack peaks ~10.7 kHz; bus ceilings to ~11 kHz | no genre number to Δ against (OPEN) |

Dasco lane check (disco): lead − keys **+12** (genre +9); lead −
strings **−7** (genre +5) — the strings/lead lane is inverted vs the
records, driven by the strings register, not the lead's.

---

## Family 2 — HOUSE (garage, jack, filter/plateau, nu-disco/modern)

Corpus n=49 songs (chords classifiable in 35 — thin shelf; treat
house corpus numbers as ±2 semitones). Production practice is the
stronger evidence in this family.

| layer | register band | brightness / LPF band | source |
|---|---|---|---|
| bass | **37** [33–42] | deep-house bass filter ~350–450 Hz, envelope opens per note (web recipe) | corpus n=49; web |
| chords (stabs, Rhodes, piano) | **62** [59–69]; voicings centred ~C4, span ≈ 52–74, inside C3–C5, nothing below C3 | **sustained/groove state ≈ 800–1200 Hz**; filter *moves*: opens over 8–16 bars for builds; stab attack snap peak ≈ 3.6 kHz for ~65 ms, then closed | corpus n=35; web (deep-house deconstruction with settings; stab tutorial; genre guides) |
| strings / pads | **65** [61–68] | filtered with the chord world (filter house runs the whole loop through one LPF: ~400 Hz → open across 16 bars) | corpus n=33; web (filter-house guides) |
| guitar | **62** [60–68] | usually a sampled loop element — inherits the loop's filter state | corpus n=26 |
| lead / hook | **67** [62–75]; peaks (p90) **74** [68–79] | usually a vocal chop/sample inside the filtered mix; no separate bright lead layer in classic practice | corpus n=49; web |

**Lane relationships (house)**

- lead − chords = **+7** [0–14] semitones (corpus n=35)
- lead − strings = **+5** [1–15]
- chords own the mid zone (energy 150–800 Hz); the chord layer *is*
  the hook in deep/filter house — its filter position is the
  arrangement's energy curve
- low end: sub/kick only below ~100 Hz; bass stops ~500 Hz so chord
  voicings have room (web, deconstruction)

**Dasco beside it (house packs: garage, jack, plateau, modern)**

| layer | Dasco register | Δ vs genre | Dasco brightness | Δ |
|---|---|---|---|---|
| bass | 40 | +3 | bus 1200 Hz | brighter than the deep-house recipe, same architecture as disco packs |
| keys | 62 | **0** | fixed bus 2400 Hz nominal (1440–5760 by sound); **pack air ×1.4 garage / ×1.55 modern → ceilings to ~8.1 / 8.9 kHz**; no dark state, no movement | **sustained cutoff ≈ 1–1.5 octaves above genre practice (2.4 kHz fixed vs ~0.8–1.2 kHz), and the genre's defining filter movement is absent** |
| strings | 79 | **+14** | part bus ~4800 × pack air (to ~7.4 kHz in modern) | register + brightness both high |
| chank | 62 | 0 | bus 2240–3360 Hz | at genre |
| lead | 73.5 (peaks 79) | **+6.5** (peaks +5) | as disco packs, × pack air on the bus | register is the gap; the app does not lower house toplines |

Dasco lane check (house): lead − keys **+12** (genre +7); lead −
strings **−7** (genre +5).

### Sub-row — deep house (within Family 2)

- chords: Rhodes/pad 7th–9th voicings, mid register C3–C5; stab
  filter ~800 Hz in groove sections, opening only for builds; chord
  zone 150–800 Hz is where the genre "lives" (web, deconstruction +
  genre atlas). Dasco has no per-pack equivalent state — OPEN as a
  Dasco row until a pack-level filter state exists.

### Sub-row — filter / French house (within Family 2)

- the whole loop (chords + strings + guitar together) rides one
  resonant LPF, ~400 Hz → fully open over 8–16 bars; long muffled
  stretches are the default texture, openness is the event (web,
  multiple guides). Dasco equivalent: none — no loop-level filter
  automation exists in the app. OPEN as a Dasco row.

---

## Families the evidence does not separate

- **Italo / Munich / cosmic (Euro-disco):** corpus rows exist
  (lead 70–72, chords 63–64.5, strings 62.5–68.5) but sit inside the
  disco family's bands; no sourced production practice separates
  their *placement* from disco's. Design against Family 1. (Their
  differences are tempo, bass grammar and texture, not lanes.)
- **Nu-disco (modern):** corpus n=21 — lead 67 [63–74], chords 61.5
  [60–66]: reads as the house family's placement with disco's
  brightness intent. Dasco's modern pack air (×1.55) encodes the
  brightness half of that; its register (lead 72 in modern deals)
  sits between the two families. Confidence: low-medium.
- **Jack/Chicago:** the corpus's jack files are the wrong genre
  (UK acid/synth-pop, n=6) and no measured replacement exists.
  Placement rows for jack are **OPEN** — do not design against the
  corpus's jack numbers.

## Open rows (no evidence — do not invent)

- Disco lead LPF/brightness band (leads are voices; no practice
  number exists).
- Disco strings and guitar LPF bands (acoustic layers; no filter
  practice to measure).
- Any genre's *measured* (as opposed to taught) chord-layer cutoff —
  nobody publishes spectral audits of the records; the 0.8–1.2 kHz
  house figure is production-tutorial practice.
- Per-song peak register for chords (corpus measured medians and
  lead peaks only).

## Design rules this doc supports (for dealer/patch work)

1. Keys/chords register needs no change anywhere: Dasco 62–63 =
   genre 62–63 in both families.
2. If house packs are to sit like house: leads −6 semitones in
   house packs (or a house topline card band at 62–75), and a
   chords dark state — sustained keys cutoff ~0.8–1.2 kHz in house
   packs with the bus opening as an arrangement event, not a fixed
   2.4 kHz (× pack-air) ceiling.
3. Pack air currently opens modern/garage filters ×1.4–1.55 — the
   opposite direction from house practice for the chord layer. Any
   future air design should be per-layer, not per-pack-global.
4. Strings placement (+13–14 over genre in both families, brightest
   layer, lane inverted vs the lead) is the largest single placement
   gap in the app, in both families, in register and brightness
   together.
5. Bass sits +3–4 over genre in both families — small, uniform, and
   inside the corpus spread's top edge; lowest priority of the gaps
   named here.
