# The records' hooks, unguessed (2026-12-19)

Wim: "The records' hook numbers are partly guesses: unguess these." Until now the corpus "lead" was a track named lead /
melody / vocal or a synth-lead program and, failing that, the highest part that is not strings: 63 % of the files got a
guessed lead, and many named "leads" were the sung melody played on an instrument (fan MIDI files put the vocal line on
a sax, a flute, a synth lead or a voice program). This review labels what each track really is.

## Method

- `tools/lab/corpus_roles.py inventory`: every pitched track of the 227 admitted files measured: name (a name three or
  more tracks share is the song title, ignored), GM program, lyric syllables that land on its notes (39 karaoke files),
  polyphony, register, note length, bars played and where it comes in, exact bar repeats and distinct bars (riffs repeat,
  verse-and-chorus melodies vary), phrase shape, doubling by another track.
- `label`: rules (lyrics, then the track name, then a stand-in by shape for the sung melody; an instrumental hook = named,
  or a single-line riff that also plays where the voice does not: intro, breaks, answers).
- **Reviewed file by file** (Claude, the MIDI evidence plus knowledge of the records): all 227 decided, each with a
  confidence and a one-line reason. high 47, medium 109, low 27, unsure 44. **Only high and medium count** (156 records);
  low and unsure stay out of every number. Labels: the private repo (`Dascopriv/roles/roles.json`, `roles-review.json`).
- `corpus_sections.py --roles`: the 8-bar sections cut again: `lead` = the instrumental hook only, `vox` = the sung
  melody (`Dascopriv/sections/sections8-roles.json`, 207 sections, 143 trusted).
- `tools/lab/hook_truth.py`: the hook measures (detail.py) on the old guessed lead, the real hook, the sung melody and a
  Dasco lab deal. Bands of the real hooks per world: `tools/lab/bands_hook_real.json`.

## What the records actually have

Of the 156 trusted records, **45 have an instrumental hook line** (a single-line riff or melody that is not sung);
**103 have none**: their hook is the sung melody, or a riff on bass, guitar or chords. 11 are instrumentals. Per world
(trusted / with a hook line): LIVE 63 / 14, BOOGIE 29 / 5, ITALO 28 / 14, HOUSE 36 / 12. So the old "lead" was mostly the
vocal. A Dasco hook is an instrumental line in every groove; on the records it is the exception in LIVE and BOOGIE (a
horn riff when there is one), common in ITALO and HOUSE.

## The numbers (medians over the 8-bar sections)

| | old guess (n=200) | real hook (n=36) | sung melody (n=135) | Dasco v1.960 (n=200) |
|---|---|---|---|---|
| notes per bar | 4.1 | 4.8 | 4.5 | 3.0 |
| phrases per 8 bars | 2 | 2 | 3.5 | 6 |
| phrase length, beats | 8.4 | 9.6 | 6.8 | 2.9 |
| call and answer on one rhythm, % | 50 | **74** | 42 | 42 |
| repeats its own figures (motif), % | 63 | **86** | 54 | 77 |
| moves by step, % | 40 | 41 | 42 | **18** |
| leaps (5+ semitones), % | 11 | 11 | 9 | **20** |
| on the off 16ths, % | 20 | **35** | 20 | **10** |
| phrases starting on beat one, % | 16 | 11 | 14 | **50** |
| sounds, % of the loop | 57 | 60 | 63 | **29** |
| the top part while it sounds, % | 71 | **61** | 41 | 81 |

Per world (small n: 12 / 5 / 12 / 7 hooks: directions, not targets):
- **LIVE**: the hook is a short horn riff: phrases of 3.4 beats, 4.5 per 8 bars, 36 % on the off 16ths, steps 44 %,
  sounding 40 %, on top only half the time. The long LIVE phrases of the old numbers (8 beats) were the sung melody.
- **BOOGIE**: a busy riff repeated on one rhythm (7.6 notes per bar, call 97 %), 4-beat phrases.
- **ITALO**: synth riffs of about 7 beats, 3 per 8 bars, fewer steps (22 %), on top 88 %.
- **HOUSE**: one long looping phrase (31 beats: a sample loop), stepwise (61 %), sounding 89 %, call 87 %.

## What changes

- The old guess was not wrong on phrase length or count when pooled (8.4 vs 9.6 beats, 2 vs 2), but it hid the per-world
  shapes and it undersold what a real hook does: **one figure, repeated on one rhythm, syncopated, moving by step, and
  sounding most of the loop under or beside other parts**.
- Dasco's hooks are off on exactly those: 6 fragments of 3 beats, steps 18 % (records 41), leaps 20 % (11), on the off
  16ths 10 % (35), starting on beat one 50 % (11), sounding 29 % (60).
- For THE HOOK GENERATOR: steer by `bands_hook_real.json`, per world; LIVE is a horn riff, not a long melody (the
  generator's LIVE phrase band came from sung lines); the sung-melody numbers are the target for the vocal layer and for
  lines that stand in for a voice.
- The earlier caveat (63 % of the leads guessed) is resolved for the trusted records; 71 records stay unknown.
