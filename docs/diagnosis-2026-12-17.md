# Why grooves sound incoherent, boring or "a little off" — MIDI diagnosis (2026-12-17, v1.894–1.896)


Data: 1,000 grooves dealt like a user (Node lane, 8 bars), Wim's 22 rated grooves, and 223 cleaned records'
**peak sections** measured with the same functions. Scripts: `scripts/coh.py`, `scripts/tritone.py`,
`scripts/midimix.py`. Stars: n=22 — leads, not proof. Caveat: Node planning shares random numbers with the sound
engine, so playback can differ by up to ~2 points on string clashes (v1.896 report); patterns hold.

## The short answer

The layers **don't agree with each other**. Each part is legal against the chord on its own, but together they
spread tension notes over many layers, double the hook less, put the strings above the hook, and let strings and
keys play out-of-key notes and hold notes over chord changes.

## Findings, graded by how many witnesses agree

| # | finding | records' peaks | Dasco (1,000) | 4★ vs ≤ 2★ | grade |
|---|---|---|---|---|---|
| 1 | **Tritones between layers** (% of cross-part note pairs) | 0.7 | 2.1 (3×) | 0.6 vs 2.4 | **strong** |
| 2 | 76% of those tritones are two **chord tones**: dominant-7th chords (under 30% of all steps, in 87% of grooves) with the 3rd and 7th spread over keys, guitar and strings | — | keys+guitar 25%, guitar+strings 19%, strings+keys 15% of tritones | — | mechanism |
| 3 | **Minor 9ths / major 7ths** between layers | 0.9 | 1.4 (1.7×) | 0.7 vs 1.2 | strong |
| 4 | **Doubling**: hook notes doubled by another part within a 16th | 79% | 66% | 74% vs 58% (r +0.30) | **strong** |
| 5 | unisons/octaves among cross-part pairs | 27% | 20% | 23% vs 20% | supports 4 |
| 6 | **Hook is the top voice** | 81% of hook steps | 54% | 41% vs 54% | research + corpus agree; Wim's ratings don't (yet) — **test** |
| 7 | **Strings held over a chord change** on a note the new chord doesn't have | — | 34% of grooves; 3.9% of held string notes | 2.2% vs 9.1% | ear + mechanism (CREEP) |
| 8 | **Out-of-key strings** | — | 18% of grooves | 0% vs 13.6% (medians) | ear |
| 9 | **Out-of-key keys** | — | 42% of grooves | 0% vs 8.6% | ear |
| 10 | close semitone rubs between layers | 1.34 | 1.45 | 1.07 vs 1.67 | **not the main cause** (record level) |
| 11 | register crowding (≥ 3 parts inside one octave) | (52, transcription tracks inflate it) | 11% of steps | 8% vs 21% | weak |
| 12 | dynamics: mean velocity per part | (flat in transcriptions) | all parts 0.8, hook 1.0 | — | possible "boring" factor; audio check |
| 13 | onsets on inner 16ths | 30% | 22% | 25% vs 20% | squarer than records' peaks |
| 14 | rhythmic lock between parts (onset overlap) | 0.2 | 0.2 | 0.2 vs 0.2 | fine |
| 15 | mud (non-bass parts below C3) | 0.6% | 0% | — | fine |

**Not a fault:** the bass's out-of-key notes (6.7% of bass notes, in 80% of grooves) are mostly short off-8th
non-chord notes — chromatic approaches, which records use at 37–55% of root changes. Only ~0.5% of bass notes are
long out-of-key non-chord notes.

## Cards that cause the most

| fault | worst cards (groove-level rate, n ≥ 8 appearances) |
|---|---|
| tritones | keys: M1 ORGAN, DORIAN HOLD, FUNKY KEYS, MAJOR SHUTTLE, BOOGIE THIRTEEN, DREAMER · strings: SWELL + HIT, OCTAVE ANSWER, SOARING OCTAVES · guitar: GALLOP, E-STABS, ROLLING THREES, CHOP & RING · bass: HOUSE BOUNCE 10, MOOG SEQUENCE 1 |
| strings held over a change | GLIDING PAD (27% of its held notes), CREEP (15%), SWELL + REPEATS (13%), COUNTER MELODY (9%), ONE HELD NOTE, TRILL |
| out-of-key strings | ANSWER LINE, FALLS, SWELL + REPEATS, TREMOLO ANSWER, CREEP, CLAVE HITS |
| out-of-key keys | BOOGIE THIRTEEN (12%), FUNKY KEYS, LOFT PEDAL, DORIAN STRUT, SUS FLOAT, SOUL TURN |
| cleanest | keys ONE-CHORD TRANCE, SUS VAMP · strings ONE HELD NOTE (tritones), FALLING LINE |

## What this asks of the engine

1. **One owner for the tension tones** (extends the shared chord spelling): per step, the chord's 3rd and 7th
   (and any colour) sound in one harmony layer; the other layers take root/5th or double that layer's notes.
2. **Agree with the hook**: deal string and guitar figures that double the hook's strong notes (records: 79% of hook
   notes doubled).
3. **Strings migration** (queued job 1) covers findings 7 and 8: judge sounded pitches, re-judge at every change.
4. **Keys colours**: out-of-key keys notes come from specific colour cards — check them against the shared law.
5. **Hook on top**: a test, not a rule yet — the research agent's 2×2 (strings register × strings role).
6. **Dominant-7th frequency**: why 30% of all steps sit on a dominant 7th; compare with each world's grammar.
