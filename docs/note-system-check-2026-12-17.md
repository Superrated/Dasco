# Do we need the new note system? (side quest, 2026-12-17, beta v1.910)

**Verdict: (c) only part of it.** We don't need a new way to resolve notes. Today's hook path already keeps most hooks
in the key like the records do. Two things are missing:
1. **The card content.** Cards are written as chord tones, so they jump instead of stepping. Converting or writing
   cards as scale steps is the part of the plan that changes the music.
2. **One clear per-card setting**, either `chord` (follows the chord: arps and stabs) or `key` (stays in the key),
   plus a fix for a bug where the RIFF "stay" cards actually follow the chord.

The pin (⚓) and AUTO ⚓ already do the pedal and landing jobs. They only need to use the shared `legal()` rule
instead of their own table.

## How hook notes work today (checked in the code)
- **Storage:** 94 cards in `data/hooks.json`. 93 have `mode:'chord'`, so each note is a chord-tone number. Only 22
  of 1,483 notes use a scale-step offset (`sd`). Flags: 18 RIFF cards `stay`, 23 MELODY/LINE cards `reshape`, 0
  cards with `auto`, 0 notes pinned (`k`).
- **Resolving** (`hookPitchOf`, 50-sequencer.js:3719):
  - Since v1.862/v1.893, the default path works out each note over the **home chord** (`S.slots[0]`). The note then
    keeps that pitch while the chords change (it stays in the key).
  - The hook pass (`50h-hookpass.js`) re-judges each note against `legal()` when it starts. It moves only illegal
    notes. Short notes that move by step are counted as passing notes and left alone.
  - This already *is* the proposed "scale melody plus landing rule" at playback.
  - Arp and stab hooks keep following the chord, as planned.
- **Bug:** `stay` cards skip the key-fixed branch. They are worked out over the *current* chord and then snapped
  into the key (`followPitch` 'home'). On diatonic chords that snap does nothing, so "stay" cards follow the chord.
- **Pin:** ⚓ (`anch`) holds its exact pitch. AUTO ⚓ (`autoPin`) keeps the note's key pitch and changes only these:
  - a chord tone stays;
  - a note a semitone above a chord tone stays between beats and resolves down on the beat;
  - other key notes stay;
  - notes outside the key move to the nearest key or chord note.

  That is the proposed landing rule, but it uses its own table (`CH.t`) and only the editor and own hooks use it.

## Evidence
Dasco: 300 dealt grooves (seeds from 1000), 8 bars each, Node lab.
Corpus: 227 cleaned files (271 minus the 44 excluded). Leads are picked by track name or voice program:
- **instrument leads, strict:** brass, sax, flute, synth lead and so on, but not "melody": n=41 files;
- **sung leads:** n=65 files.

The stay/follow test is the corpus tool's own (`tools/stay-follow`): at a chord change (the bass's beat-1 note
changes), the note at the same spot in the next bar does one of three things:
- **stays:** same pitch class;
- **follows:** moves by the same interval as the root;
- **other:** anything else.

| measure | instrument leads | sung leads | Dasco today | all follow the chord (sim) | all key-fixed (sim) |
|---|---|---|---|---|---|
| stay / follow / other at chord changes, notes | **60 / 8 / 32** (n=2,099) | 39 / 10 / 52 (n=2,988) | 38 / 16 / 45 (n=1,826) | 11 / 33 / 57 (n=1,796) | 41 / 17 / 42 (n=1,831) |
| step / leap ≥5 / repeat, % of intervals | **43 / 15 / 19** (n=8,653) | 40 / 13 / 26 | 15 / 43 / 16 (n=8,847) | 14 / 46 / 15 | 14 / 45 / 16 |
| weak-beat non-chord tones that pass or neighbour by step | 31% (n=2,983) | 29% | 10% (n=1,177) | 12% | 11% |
| distinct pitches per active bar, median | 3 | 3 | 3 | 3 | 3 |
| chord tone, strong / weak beats | 60 / 56% (triad) | 56 / 55% | 82 / 82% (4-note chord) | 90 / 86% | 83 / 82% |
| semitone or m9 / tritone vs other parts | 3.1 / **1.2%** | 4.6 / 1.4% | strings 3.3 / 2.3%, keys 3.0 / 2.8% | 3.2 / 2.3%, 3.0 / 3.5% | 3.5 / 2.3%, 3.3 / 2.7% |

Results by card type (Dasco today):

| card type | stay / follow, % | n |
|---|---|---|
| MELODY | 44 / 8 | 622 |
| PIANO | 40 / 19 | 210 |
| CHOP | 79 / 4 | 149 |
| GROWN (grown from the bass) | 38 / 11 | 168 |
| arp kind (follows by design) | 10 / 28 | 185 |
| RIFF `stay` cards | **10 / 53** | 115 |

With the stay bug fixed (simulation), RIFF goes to 43 / 41 (n=198). The 41% still following is mostly stab-style
RIFF cards (for example ONE NOTE STAB plays triads), and stabs should follow.

## What this means
- **Q1, the key test.** The records' leads stay in the key: instrument leads follow the chord only 8% of the time,
  below the ~14% you'd expect by chance from scale notes. Dasco already plays key-fixed outside the RIFF bug and the
  arps. Making every hook follow the chord would be clearly wrong (follow 33%).
- **Q3 and Q4, the real gap: melody.** Records step 43% and leap 15%. Dasco steps 15% and leaps 43%. Records step
  through 31% of their non-chord tones, Dasco 10%. Switching between chord-relative and key-fixed does **not**
  change these (14–15% steps in every variant). The fix has to be in the card data: notes written as scale steps.
- **Q5, clashes, which Wim's stars follow.** The note system barely moves these. Semitone rubs are already at record
  level. Tritones are about 2× the records' rate (2.3–2.8% vs 1.2%), and the cause is the 7th/9th dominant chords
  (premise-faults #2), not the hook. Don't expect better stars from the note system alone.

## Smallest change that gets the benefit
1. One per-card field `follow: chord | key`, replacing the separate `stay`/`reshape` flags. Fix the `stay` branch in
   `hookPitchOf`.
2. Convert or write cards as scale steps with passing tones. This is plan step 4.3/4.4, and it is the part that
   matters.
3. Point `autoPin` at `legal()` (plan 3.4). Keep ⚓ for pedals.

The new editor keypad (4.6) is optional for the sound.

## How confident, and caveats
- **Medium-high** that resolution is not the bottleneck: four variants, same seeds, and the measures that track the
  records move only with the card content.
- **Medium** on the exact corpus numbers:
  - Leads are classified by name. My strict instrument set is n=41 against the HANDOFF's 39, so not exactly the same
    files. Including "melody" tracks gives n=56 and stay 52 / follow 9.
  - Corpus chords are estimated per bar from triads. Dasco's "chord tone" counts the spelled 4-note chord, so that
    row is **not comparable** across the two sides.
  - Corpus numbers cover whole songs, verses included. No density, rest, grid or feel numbers are used.
  - Corpus clash is lead against all other parts. Dasco's is hook against strings, and hook against keys.
- The simulations swap only `hookPitchOf`. A real conversion would also change the cards' notes, which these
  simulations don't test.
- I couldn't do the "how other software does it" research within the timebox. Treat it as unchecked.

Files (in /home/claude/sidequest):
- `deal2.mjs`: lab deal that also records card, flags and hook kind;
- `hookstay.py`: Dasco measures;
- `corpus_leads.py` and `corpus_leads_strict.py`: corpus measures;
- `base.json`, `follow.json`, `stayfix.json`, `allscale.json`: the four dealt variants.
