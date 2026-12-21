# Disco Dasco — plan of attack: from "sometimes cool" to "consistently awesome"

2026-12-17 · builds on `master-plan.md`,
`midi-diagnosis.md`, `premise-faults.md` and `music-guide.md`

## The diagnosis in four lines

1. **Hooks are written as chord tones**, so they fit every chord but never step: they jump (48% leaps vs records'
   25%) and sound mechanical. This is the main cause of "boring / cheesy".
2. **Every chord is a 7th + 9th chord** and every harmony layer may play its 3rd or 7th: the dominant chords
   (22% of steps) produce 60% of the tritones between layers. On plain chords Dasco already sounds like records.
3. **Borrowed chords keep their own notes while the other layers stay in the scale**: 96% of out-of-key notes sit on
   those 10% of steps.
4. **Strings hold notes over chord changes** (34% of grooves) because their checks judge what the code thinks it
   played, not what sounds.

## The goal

A card sounds good **in every scale and every progression**, the layers **agree** with each other, and the hook is
a **melody** people can hum. Measured in a blind RATE GROOVES session of 20–25 fresh grooves:

| | today | milestone 1 | target |
|---|---|---|---|
| 4★ or more | 27% | 45% | ≥ 65% |
| 5★ | 0 | ≥ 1 | ≥ 15% |
| 2★ or less | 36% | ≤ 20% | ≤ 10% |
| "not coherent" / "wrong note" comments | 8 / 4 | ≤ 3 / ≤ 1 | 0 / 0 |

## The design decisions this plan rests on (agreed 2026-12-17)

- **The groove is the song's max moment.** Every layer plays; song mode makes the other sections by subtraction.
- **Hooks become scale melodies:** written in steps of the key, with **landing notes** (strong beats, long notes)
  that must fit the chord sounding then; passing notes stay as written. Shape stays the same in every
  progression; only a landing note moves a little.
- **The pin stays** for pedal notes that hold while the chords move.
- **All of it lives in the card data**, not in code. Code holds one shared landing rule on top of `legal()`.
- **Hooks from the bassline expand**, taking the bass's **rhythm and space**, never its pitches, in four types
  (answer, shared cell, counter-line, unison stab).
- Every settled rule stays open to evidence; Wim's ear is the final gate.

---

## Stage 1 — Instruments (no sound change) · ~1 batch

| step | what | done when |
|---|---|---|
| 1.1 | **Groove lab** in the repo (`tools/lab/`): deal N grooves like a user, plan the notes in Node, measure. Deterministic per seed (proven today: 20 grooves dealt twice, byte-identical). | 1,000 grooves dealt, planned and measured in ≤ 5 min |
| 1.2 | **Sound engine gets its own random numbers**, so Node planning equals playback (today up to ~2 points apart on string clashes). Re-rolls every groove once: its own scorecard before/after and a new baseline. | Node plan = Chrome playback on the 20 frozen grooves |
| 1.3 | **Card portability test**: every hook (and later strings, keys, guitar) card played in every scale × a set of progressions (the dealer's real progressions per world, plus the borrowed-chord ones). Scores: landing notes fit, clashes with the other layers, steps/leaps, motif repetition. | a ranked report of the current hook library: which cards hold up everywhere |
| 1.4 | **The coherence checks** from the MIDI diagnosis as one lab report: tritones and minor 9ths between layers, hook doubling, hook on top, strings held over changes, out-of-key notes, hook steps/leaps/breathing. | one command, one table, per world |
| 1.5 | **Ratings carry the card types automatically**: the RATE GROOVES export already lists cards; add the hook's type (written / from the bassline, and which of the four) and the chord qualities, so no extra tapping is needed. | export shows them |

## Stage 2 — Nothing sounds wrong · 1–2 batches

| step | what | ear gate |
|---|---|---|
| 2.1 | **Strings migration** (handover job 1, branch `work/strings-migration` started): judge the pitches that sound, at every chord change; keep legal colour; strings × hook seam. Behind `STRPASS_OLD`. | a held-tone pair; the **CREEP lift is Wim's decision** (prepared A/B) |
| 2.2 | **Guitar migration** (handover job 2): shared chord track + `legal()`, the guitar's judgement as written in `JUDGEMENT.md`. | one pair |

Done when: strings held over a change ≤ 1% of held notes in the lab; no "wrong note" comment in a session.

## Stage 3 — The layers agree (harmony model) · 1–2 batches

| step | what | ear gate |
|---|---|---|
| 3.1 | **Chord quality per degree**: the scale's chords may be a triad, sus or add9, not always a 7th + 9th. A dominant 7th only where it really pulls (V → i, a turnaround). Lives in the chord data (handover step A6, chords as data). | A/B: same groove, extended vs fitting qualities |
| 3.2 | **One owner for the tension notes**: per step, the chord's 3rd, 7th and colour sound in one harmony layer; the other harmony layers take root/5th or double it. One rule in the shared chord spelling. | A/B |
| 3.3 | **Borrowed chords bring their scale**: while a borrowed chord sounds, the scale-thinking layers read that chord's scale (`chordScale`), so they don't play the key's natural note against the chord's altered note. | A/B on grooves with a major V / IV9 |
| 3.4 | **The pin reads `legal()`**: one legality law; pedal pins keep their purpose. | covered by tests |

Done when (lab): cross-layer tritones ≤ 1% (records 0.7%), out-of-key notes on borrowed chords ≤ 5%, no new
clashes elsewhere.

## Stage 4 — The hook engine · 2–3 batches (the biggest lever)

| step | what | ear gate |
|---|---|---|
| 4.1 | **Hooks to data** (`data/hooks.json`, handover step A4) with the new note meaning: pitch = scale step; marks `L` (landing, optional up/down) and the pedal pin; old cards readable behind `HOOKSCALE_OLD`. | — |
| 4.2 | **The landing rule** (shared code): a landing note that doesn't fit the chord sounding then moves to the nearest note that does; passing notes stay; pinned notes never move. | covered by the portability test |
| 4.3 | **Convert the library**: an automatic first conversion of every card (its notes over the home chord become scale steps; strong-beat and long notes become landing notes), then the portability test ranks them. The bottom group is parked (data, reversible) after Wim sees the list. | old vs new A/B on a few cards per role |
| 4.4 | **Write new hooks as scale melodies**, to the research rules: 1-bar call + answer, mostly steps (≈ 25% steps, ≤ 25% leaps in a peak), an arch, the motif repeating (≈ 65% of 3-note patterns), 1–2 of 8 bars breathing, one distinctive twist, room for a vocal. | session ratings |
| 4.5 | **Hooks from the bassline, four types**, generated in the same data format: **answer** (in the bass's gaps), **shared cell** (the bass's rhythm cell, stepwise and higher), **counter-line** (against the bass's direction), **unison stab** (doubles a few strong bass notes an octave or more up, sparingly). | one A/B per type |
| 4.6 | **Hook editor**: the hook keypad counts from the key (1 = the key's root), the landing rule fits strong notes automatically, ⚓ stays for pedals; opening a card shows exactly what it plays. The bass keypad keeps counting from the chord. Update `SGT_HINTS`. | Wim tries it |

**Stays or rides, per note — one editor for hook and bass (Wim, 2026-12-21; replaces the "two kinds of card" note
of the same day and retires the pin).** "Nearest note that fits" squashes an arp's shape (A C E G over Am becomes
about A C E F over F, where a real arp plays F A C E), so not every note can follow the landing rule. The difference
lives on the NOTE, not on the card:
- **STAYS:** the note keeps its pitch in the key while the chords move; on a strong beat or held long and clashing,
  the landing rule nudges it to the nearest note that fits (colour notes count as fitting). For tunes.
- **⇅ RIDES:** the note keeps its place in the chord and moves whole onto every new chord (stored relative to the
  chord it was written over). For arps, stabs, chops and the bassline.
- **The pin is retired.** A pedal on the key's root or 5th fits almost every chord as 3rd / 5th / 9th / 11th, so a
  STAYS note is hardly ever nudged; a deliberately clashing pedal is rare in the genre. Saved pinned notes load as
  STAYS. Add an escape later only if the ear finds a real case.
- **Starting points from the role, so the player rarely taps:** bass, ARP, STAB, CHOP start all RIDES; RIFF, MELODY,
  LINE, PIANO, MOTIF start all STAYS; a CALL by what it does. One chip flips the whole pattern: ALL STAYS / ALL RIDE.
- **One editor (4.6), hook and bass the same:** one keypad of 7 keys, the key's notes by name; the keys of the chord
  under the step being edited light up with a small R / 3 / 5 / 7 tag. Each note carries a tiny corner badge; one tap
  switches STAYS ↔ RIDES. A note the landing rule moved shows a small mark. No hold gestures.
- The six OVER CHORDS modes and the pin retire once STAYS / RIDES sound right (behind a flag until Wim has rated).
  Update `SGT_HINTS`.
- **Riding passing notes move by scale step** (the old EACH SCALE way): a chord note rides to the same chord note of the
  new chord, a note between chord notes keeps its scale-step distance from it — so a riding melody stays smooth.
- **Conversion of what exists (nothing deleted; old reading behind the flag until rated):**
  ARP / STAB / CHOP cards and basslines → RIDES, note for note the same. RIFF (stay cards) → STAYS, the same except
  a rare clashing strong note. MELODY / LINE (reshape cards) → STAYS, slightly more bite (only strong notes fit now).
  CALL / PIANO / MOTIF → STAYS on purpose (they followed the chord): their own TODAY items; a card that sounds better
  riding flips. MINE hooks typed on the R 2 3 4 5 6 7 keys → RIDES (as made); pinned notes → STAYS. Saved OVER CHORDS
  settings: KEY ONLY, ONE CHORD, LANDS ON CHORD, FIXES CLASHES → STAYS; CHORD TONES, EACH SCALE → RIDES.

Done when (lab): ≥ 90% of dealt hooks inside the peak band for steps, leaps, motif repetition and breathing, in every
scale; in a session no more than 2 hook complaints.

## Stage 5 — Strings and guitar support the star · 1 batch

- Each string card a clearly different role (long pad, one high held note, offbeat stabs, pizzicato, runs at phrase
  ends), measured.
- Strings and guitar may **double the hook's strong notes** (records: 79% of hook notes doubled; Dasco 66%) or answer
  in its gaps; the role decides.
- **Hook on top** test: the 2×2 A/B (string register × string role), since records put the hook on top 81% of the
  time and Dasco 54%. Strings stay high unless this A/B says otherwise.

## Stage 6 — The ruler and selection · after milestone 1

- **Coherence judge** from the Stage 1 checks, thresholds from the corpus + research, weights fitted on Wim's ratings
  only once they rank his grooves correctly.
- **Card pairings learned offline** in the lab (which hook × bass × chords × strings work per world), shipped as data;
  the phone only does cheap scoring. Diversity guard so grooves don't converge.

## Stage 7 — Audio (later, as agreed)

Stems per layer: loudness, brightness, masking (kick × bass, hook × strings × keys), hook prominence, dynamics, warm
hook sounds per world.

---

## How it runs

- **Order:** Stage 1 → Stage 2 → Stage 3 and Stage 4 in parallel lanes (both change notes; separate flags, separate
  A/Bs) → Stage 5 → milestone session → Stage 6.
- **Proof per sound change:** lab before/after on 1,000 identical seeds, frozen-groove scorecard, `--core`, a diff
  catalogue (every changed note explained), ear material prepared during the build.
- **Publishing:** build in parallel, publish serially, batched; a sound change lands only after Wim's A/B; the
  handover's held-branch rule applies (no publish without Wim's word).
- **Listening loop:** one RATE GROOVES session (≈ 15 min) after each published batch plus the batch's A/Bs; the lab
  report after each session.
- **Status:** a short update about every minute while a lane runs; a batch report at the end (what changed, version,
  measured, not tested).

## Decisions for Wim

1. **CREEP lift** (Stage 2): keep, land, or judge after the A/B.
2. **Chord qualities** (3.1): may non-dominant chords become triads/sus/add9 by default?
3. **Hook keypad counts from the key** (4.6) while the bass keypad counts from the chord.
4. **Parking the weakest hook cards** after the portability report (4.3).
5. **Beta channel** for fast listening without publishing to the main app.
6. **Private ratings store** that every lane can read.

## First moves (this week)

1. Finish the strings migration on its branch with the CREEP A/B (Stage 2.1), and the sound engine's own random
   numbers (1.2).
2. Productise the groove lab and run the **portability test on today's hook library** (1.3): Wim sees which cards
   already hold up in every scale and progression.
3. Write the hook data format and the landing rule on paper with three converted example cards and two cards of each
   bassline type, measured in the lab, before building.
