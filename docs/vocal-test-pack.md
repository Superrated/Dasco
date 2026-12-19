# Vocal test pack (2026-12-19)

AI-generated vocals for testing the vocal features (THE VOCAL HAS THE FLOOR, the vocal roles HOOK / ANSWER, BIG MIC,
the choir pad). Wim generates them; they load through SAMPLE IT → CUT A VOCAL (file import: tempo and key are found,
KEY MATCH tunes them to the groove) and are then kept in the vocal library for every pad.

## One rule set for every file

- **Key: A minor** (A C D E G = the pentatonic; every note below is from it, so KEY MATCH can move it to any key and it
  still sits on most chords of that key). Sustained notes are only A (root) or E (fifth): they fit nearly every chord.
- **Tempo: 120 BPM**, 4/4. One bar = 2.0 s. The grooves run 116-124, close enough for the stretch.
- **Start exactly on beat 1** (no count-in, no breath before it), **end on a bar line** (pad the tail with silence to
  the exact length below). Exact lengths let the app read the bars.
- **Dry and solo:** a cappella, no music, no reverb, no delay, no click, no doubling or harmonies unless the line says
  so. Mono, 44.1 or 48 kHz WAV.
- **Female voice by default** (range A3-E5); the male versions sing an octave lower. Words: generic party words only.
- **Name the files** as in the table (letters, digits and dashes only), so test notes can point at them.

## The pack (20 files)

### A. Pads: sustained vowels (the choir pad, the strings holding under a vocal)

| file | what | notes | length |
|---|---|---|---|
| `pad-ooh-a3` | soft "ooh", steady, no vibrato swell | A3 held | 4 bars (8 s) |
| `pad-ooh-e4` | soft "ooh" | E4 held | 4 bars |
| `pad-aah-a3` | open "aah", warm | A3 held | 4 bars |
| `pad-aah-e4` | open "aah" | E4 held | 4 bars |
| `pad-mmm-a3` | closed-mouth hum | A3 held | 4 bars |
| `pad-ooh-a2-male` | male "ooh" | A2 held | 4 bars |
| `choir-aah-swell` | small choir (4-6 voices) "aah", swelling from quiet to full over 2 bars | A3 + E4 together | 2 bars (4 s) |

### B. Calls with gaps (the main test for the floor: the hook should answer in the gaps)

| file | what | notes (rhythm) | length |
|---|---|---|---|
| `call-ooh-1bar` | "ooh ooh ooh", then a bar of silence | E4 (q) D4 (8th) C4 (8th) A3 (half) · rest | 2 bars |
| `call-ooh-2bar` | a 2-bar "ooh" melody, then 2 bars of silence | bar 1: A3 C4 D4 E4 (quarters); bar 2: D4 (half) C4 (half) · 2 bars rest | 4 bars |
| `call-comeon` | "come on, come on, yeah" sung, then a bar of silence | E4 E4 (8ths, on 1 and the and) D4 E4 (8ths) G4 (half, "yeah") · rest | 2 bars |
| `call-allnight` | "all night long" sung, then a bar of silence | C4 (q) D4 (q) E4 (half, slight fall at the end) · rest | 2 bars |
| `verse-hum-8bar` | an 8-bar hummed/"ooh" line in phrases: sings bars 1-2, rest bar 3, sings bar 4, rests 5, sings 6-7, rest 8 | pentatonic, stepwise, A3-E4, ends on A3 in bar 7 | 8 bars (16 s) |

### C. Answers (the vocal's ANSWER role and turn-taking with the instruments)

| file | what | notes (rhythm) | length |
|---|---|---|---|
| `answer-oohyeah` | a bar of silence, then "ooh yeah" | rest · G4 (q) E4 (q) D4 (8th) C4 (8th) A3 (q) | 2 bars |
| `answer-aah-fall` | a bar of silence, then "aah" falling | rest · E4 (half) sliding down to C4 (half) | 2 bars |

### D. Short ad-libs and stabs (the seats and the hook under short vocals)

| file | what | notes | length |
|---|---|---|---|
| `adlib-hey` | one shouted "hey!" on beat 4 of bar 2 | E4, short | 2 bars |
| `adlib-yeah` | "yeah" on beat 1, falling | A3 falling to G3 | 1 bar (2 s) |
| `adlib-woo` | high "woo!" on beat 1 | rising to A4 | 1 bar |
| `stab-ha-8ths` | breathy "ha" on every offbeat 8th | E4 each, short | 1 bar |
| `stab-ooh-pushed` | two short "ooh" stabs, the and-of-2 and the and-of-4 | C4, then E4 | 1 bar |
| `spoken-getdown` | spoken (not sung) "get down", on beat 1 | no pitch | 1 bar |

## What each group tests

- **A** while a pad sings: does the strings answer card hold one note under it, and does the hook stay out of a long
  vowel (VOXFLOOR_OFF A/B: `vox-floor-f29-italo`)?
- **B** the floor rule itself: the hook should rest whole phrases while the call sings and come in after it, answering
  in its gap, not chopped into fragments. `verse-hum-8bar` gives gaps of a bar in different places.
- **C** with the vocal's ANSWER role: the vocal answer and the instrumental answer should take turns.
- **D** short vocals: a one-word ad-lib should not silence a whole hook phrase for long; the seats (brass, organ, lick,
  arp) should step around the stabs.
- Any file: BIG MIC (`vox-big-mic`) on a take that was not recorded on the phone.

## As MIDI (Synthesizer V)

`python3 tools/vocal-pack/make_midi.py OUTDIR` writes all 20 files as MIDI (120 BPM, A minor, one lyric per note, each
file exactly its length; the choir as 4 tracks). Import into Synthesizer V Studio 2 Pro, pick the voice, render, export WAV
with the same name.

## Prompting tips for the generator

Ask for: "a cappella, solo [female/male] vocal, dry studio recording, no reverb, no instruments, no click, 120 BPM,
A minor, starts on the downbeat", then the line from the table (words, notes, rhythm). Generators drift in pitch and
tempo: check the first note against a tuner, trim the start to the first sound (or to beat 1 for files that start with
a rest), and cut the end to the exact length.
