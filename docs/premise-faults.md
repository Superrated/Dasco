# Faults in the main premise — key + scale → progression → layers as intervals → pin (2026-12-17)

code (v1.896). Records = 223 cleaned records' peak sections.

## The premise as built

1. The user picks a key and scale; `applyScale` turns scale degrees into the chord table `CH`.
2. The progression picks chords from `CH` (4 slots).
3. Every layer is written as **intervals**, not notes: bass in degrees from the chord root; hooks as **chord-tone
   indices**; strings as scale degrees landed onto chord tones; keys and guitar as chord shapes with colours.
4. Each layer turns its intervals into notes against **its own** chord reference, then guards fix what rubs.
5. The pin (⚓ / AUTO ⚓) came later: a pinned note keeps its pitch in the key while the chords move.

## The faults, ranked by effect

### 1. Hooks are written as arpeggios, so they cannot step — the main cause of "boring / cheesy"

- **93 of 94 hook cards are written in chord tones** (`mode: 'chord'`); only **22 of 1,483 hook notes (1.5%)** use
  the scale-step offset that allows a step. Consecutive notes: same tone 234, next chord tone 564 (a 3rd, 3–4
  semitones), skipping a chord tone 600 (a 4th or more).
- So a second (1–2 semitones) almost never happens by design. Measured: hook steps **8%** vs records' peaks
  **24%**; leaps ≥ 5 **48%** vs **25%**. The card header says why it was done: "written in CHORD TONES so it always
  fits the chords" — fit was bought with melody.
- Records' melodies are scale-based: stepwise lines with chord tones on the strong beats, passing tones between.
- Changing chords adds leaps on top: across a chord change 48% of hook intervals are leaps, within one chord 34% —
  still far above records, so the card writing is the main source, the transposition the second.

### 2. Every chord is a 7th + 9th chord — the diatonic dominants carry 60% of the tritones

- `applyScale` builds **every** degree as a four-note 7th chord with a 9th (`t` = 1-3-5-7, `v` adds the 9th). There
  is no triad, sus or add9 option per degree. In aeolian the ♭VII becomes a dominant 9th, in dorian the IV, in
  mixolydian the I.
- Those diatonic dominant chords sit under **22% of steps** and produce **60% of all cross-layer tritones**
  (7.0% of note pairs there). On the other diatonic chords Dasco runs **0.8%** — record level (0.7%).
- Because the 3rd and the 7th are both "spelled" tones, every harmony layer may play either, and keys, guitar and
  strings each pick their own: the tritone is exposed between layers.

### 3. Borrowed chords keep a fixed quality while the other layers think in the scale

- The colour chords (`CH` 6–18: IV9, IV13, V9, I9, II9, the ♭VI 6/9, the fixed-root m11 at 9) keep their written
  quality in every scale; only their root moves. Most add a tone outside the scale (a major V in minor, a major IV in
  aeolian, a major I in minor).
- They sit under **9.6% of steps** but carry **96% of all out-of-key notes** in keys, guitar, hook and strings (21%
  of the notes played over them), and the semitone rubs between layers there run **3.0%** vs 1.8% elsewhere.
- The layers that think in the scale (string lines, hook scale steps, `snap`, `scStep`, passing notes, the home
  frame) keep playing the scale's natural tone against the chord's altered tone.

### 4. Every layer reads the chord its own way, and legality is judged one layer at a time

- Hook: written over the home chord (`S.slots[0]`), then judged at emission. Strings: scale degree, landed if it
  rubs, held through passing chords (`strCi`). Keys: the passing chord (`CH[14]`) and anticipations. Bass:
  anticipates the next chord (`nci`). Guitar: the chord the figure is heading to (the follow chord).
  At chord changes the layers are, by design, on different chords for a moment.
- `legal()` accepts every colour **any** branch of the grammar can add, per layer. Two layers can each play a
  different legal colour at the same moment; nothing judges the sum.

### 5. The pin is a second model of harmony, and the cards were not written for it

- Cards were designed as **chord-relative** ("always fits the chords"); the pin is **key-fixed** (holds its pitch
  while chords move). The app now runs both models side by side.
- `autoPin` has its own legality table (`CH.t` only — no 9ths, no colour grammar): a fourth private law next to
  `legal()`, `chordFix` and `strLeadTo`.
- Pinned, AUTO and written notes skip every resolution pass (`mayAlter`), so they are never judged against later
  chords (note-faults #5, still unmeasured).
- Copying a card into the editor converts it to written / pinned notes and changes what it plays (note-faults #3:
  hook 44% of notes changed, keys 45%); since v1.833 a scale-note hook opened in the editor becomes all-pinned and
  stops following the chords it was designed to follow.

### 6. The home frame is the first slot, not the key

- Hooks and stay-cards read their intervals over `S.slots[0]`. In **24.5%** of deals the loop starts on a chord
  other than the tonic, so a hook written for the tonic plays in another chord's frame (a different mode feel).
  Measured effect on leaps is small (33% vs 32%); it shifts the melody's tonal centre rather than its shape.

## What this means

The engine buys "every note fits the chord" by writing parts as chord tones, and pays for it with melody (fault 1),
then lets every layer use the full extended chord independently (faults 2 and 4), and mixes in chords and a pin
that follow a different model (faults 3 and 5). The strongest evidence that the premise, not single cards, is at
fault: on plain diatonic non-dominant chords Dasco is already at record level.

## Directions (for Wim's decision — each is a sound change with a TODAY A/B)

1. **Hooks as scale melodies**: scale-step writing with chord tones on strong beats and stepwise passing tones
   between (the corpus's own split: stay in key 41%, reshape 39%, follow 20%), judged by the shared law. This is
   card data work — natural with the hooks-as-data extraction (structural A4).
2. **Chord quality per degree**: allow triad / sus / add9 for the non-functional degrees (♭VII, the dorian IV), keep
   the dominant 7th for real dominant function (V → i).
3. **One owner for the tension tones** (already queued, Phase 1b).
4. **Borrowed chords bring their scale**: while a borrowed chord sounds, the scale-thinking layers read that chord's
   scale (`chordScale`), not the groove's.
5. **One harmony model**: decide chord-relative vs key-fixed per layer, and make the pin read `legal()`.
