# Card format v2 (card upgrade stage 2, 2026-12-17, beta v1.911)

Data and tools only. The app does not read v2 yet: nothing sounds different. Notes only, no audio.

## Correction (Wim, 2026-12-17 evening)

**The new note language is NOT needed and is dropped.** The note-system check
(`docs/archive/reports/note-system-check-2026-12-17.md`) already said so: playback keeps hooks in the key today. Hook patterns stay
in today's card format (chord-tone number + scale-step offset, `data/hooks.json`). The scale-step `notes` and `L`
marks in `data/v2/hooks.json` are a reading aid only; nothing will read them. What stays useful from this stage: the
measured `avoid` lists, the roles, and the finding that the patterns themselves are chord-tone shapes.
Wim's order: **drop the hooks that cannot be paired, rewrite all hook patterns**, from the corpus reference and
`docs/music-guide.md`. Wim also keeps the piano under a string pad.

## Verdict

1. **The format is written and every card is in it**: `data/v2/hooks.json` (94 hook cards) and
   `data/v2/strings.json` (62 strings cards), made by `tools/cards/convert.mjs`.
2. **Declared roles do not make hook and strings compatible. A measured avoid list does.** Rules like "no held
   strings under a chord-playing hook" take the pairs in trouble from 21% to 17-19%. A per-hook list of strings
   cards to avoid, taken from the stage 1b matrix, takes it from **22% to 10%** in a Sound World it was not measured
   in, and still allows 78% of the pairs. So v2 carries the avoid list on the hook card.
3. **Three hook cards cannot be paired clean** (fewer than 12 clean strings cards): LONG NOTE 1, FRENCH STAIRS 1,
   SPACE THEME 11. These are cards to rewrite or park (stage 3/4), not to pair.
   **Wim, 2026-12-17: a piano under a string pad is a sound he wants to keep.** So the piano cards are not parked,
   and a piano card never avoids a pad or tremolo strings card: the lab's "crowding" there is the style. (Before
   that decision GOSPEL FILL, GOSPEL PUSH and GOSPEL ROLLS were on this list too.)
4. **The automatic conversion does not make melodies.** Read as steps of the key, today's key cards move by step 7%
   of the time, by a third 41%, by a fourth or more 34%, repeat 18% (records' leads: step 43%, leap 15%). The cards
   are chord-tone shapes. The melody has to be rewritten card by card (stage 3 proof, stage 4 the rest).
5. **What the conversion alone would change:** 69% of notes keep their pitch (120 dealt grooves x 51 key cards).
   The rest changes for two reasons, both intended by the plan: in 17% of grooves the progression starts on another
   chord than the key's own (today the card is then a different melody against the key), and the chord colours
   (six, quartal, triad) give the same chord-tone number another note.

## A hook card

```json
{"n": "VOCAL HOOK", "role": "melody", "follow": "key", "voice": "line", "bars": 4,
 "notes": [[0,9,2,"La"], [3,9,1], [4,11,2], [6,9,2], [8,7,4,"L"]],
 "span": [7,14], "home": 75, "busy": 17, "held": 29.7,
 "avoid": ["bloom", "held", "line", "..."], "snd": ["sublead"], "echo": 0.25}
```

| field | meaning |
|---|---|
| `follow` | **`key`**: every note is a step of the key and keeps its pitch while the chords move. **`chord`**: every note is a chord-tone number and moves with the chord (arps, stabs, chord-playing piano). One field replaces `stay` and `reshape`, and ends the bug where the RIFF `stay` cards follow the chord. |
| `notes` | `[16th step, pitch, length, marks]`. `follow: key`: pitch 0 = the key's root, 7 = the octave above. `follow: chord`: pitch is the chord-tone number as today (0 root, 1 third, 2 fifth, 3 seventh, +4 per octave), with an optional fifth value = scale steps away from it. |
| marks | `L` landing note (the shared landing rule fits it to the chord sounding then; notes without `L` pass as written) · `k` pin, the pedal note that never moves · `a` accent · `h` chord hit · `r` rolled chord · `g` ghost · `s` slide. |
| `role` | melody, line, call, riff, chop, motif, arp, stab, piano. |
| `voice` | `line` (one note at a time) or `chords` (plays chord hits). |
| `span`, `home` | lowest and highest step written (key cards); the card's measured middle pitch (MIDI, `ROOM_HOME`). |
| `busy`, `held` | notes per 4 bars as written; % of the card under notes a quarter or longer. |
| `avoid` | strings cards this hook must not be dealt with (measured, see below). `avoid_t` = the ones avoided for the timing alone. `tight` = how many strings cards are clean with it, when fewer than 12. |
| `from`, `grow` | a hook grown from the bassline (no written notes): `from: bass` and its type. |
| `park` | the card is not dealt, with the reason. |

Landing notes in the automatic conversion: on beat 1 or 3, a quarter note or longer, an accent on a beat, or the
note a phrase ends on. A card written by hand sets its own `L`.

Converted today: 60 cards `key` (9 of them grown from the bass; MOTIF FOUR was already written in the scale and
keeps its own numbering, `lang: scale-index`), 34 `chord` (16 arps, 12 piano, 4 stab, and two cards with chord hits).

## A strings card

```json
{"id": "held", "n": "HELD OCTAVES", "role": "pad", "rel": "bed", "tones": "chord", "held": 1, "home": 82}
```

| field | meaning |
|---|---|
| `role` | pad, tremolo, top (one held high note), stabs, falls, runs, line, counter, answer, ostinato, pizzicato, double. Twelve roles in place of today's five, so the four cards on the strings step can be four different ones. |
| `rel` | what the card does next to the hook: `bed` (holds under it), `above` (one note over it), `punch` (short hits), `ends` (phrase ends only), `gaps` (answers in the hook's rests), `counter` (its own line), `motor` (a repeating figure), `doubles` (plays with the hook). |
| `tones` | `chord` (root / third / top note / pedal of the chord) or `key` (a written line in the scale). Declared from where the pattern lives (figures and code = chord, written lines and ostinati = key). **Not yet checked style by style in the code: do that before code reads it.** |
| `held`, `home` | sustained or short; measured middle pitch. |

The strings patterns themselves stay where they are (`data/strings.json` and the code). Stage 2 only declares them.

## Why an avoid list and not role rules

Pair trouble = held strings a semitone from the hook + strings starting within two semitones of a sounding hook
note (the two measures that follow Wim's stars, `docs/archive/reports/card-upgrade-stage1.md`). 5,192 pairs, three worlds.

Trouble by declared class (mean, and share of pairs above 10):

| hook class | cards | with held strings (pad) | with short strings (stabs) | all strings |
|---|---|---|---|---|
| chord-playing (piano, stabs with hits) | 14 | 19.2 · 60% | 11.1 · 40% | high everywhere |
| long line (a quarter or more held ≥ 25%) | 12 | 12.9 · 59% | 11.6 · 48% | high everywhere |
| short line | 32 | 6.8 · 27% | 2.5 · 5% | low |
| arp / single-note stab | 19 | 10.6 · 39% | 1.5 · 3% | low, except under pads |
| grown from the bass | 9 | 5.7 · 15% | 1.2 · 0% | low |

The two troubled hook classes are in trouble with **every** strings role, so no role rule separates good pairs from
bad ones. Register does not either: a long-line hook is at 76-80% of pairs in trouble unless the strings sit 5 or more
below it (31%), and only 18 such pairs exist (strings live at 74-86).

Rules tried on the matrix (pairs in trouble, all pairs = 21.4%):

| rule | pairs still allowed | in trouble |
|---|---|---|
| chord-playing hooks never with held strings | 93% | 19.6% |
| + long-line hooks never with held strings | 86% | 16.9% |
| no pad under chord-playing, long-line or arp hooks | 93% | 19.1% |
| **measured avoid list** (built on two worlds, tested on the third) | **78%** | **10.1%** (from 22.0%) |
| hook mean + strings mean, no pair term (same test) | 80% | 12.0% |
| park the hooks with the highest mean (same test) | 83% | 13.5% |

The avoid list does about what parking 10 hooks did in stage 1b (19% -> 11%), without parking a card. Pair trouble
agrees between worlds at r = 0.62-0.67, which is why the list carries over.

In the data: a hook avoids every strings card whose trouble, averaged over the three worlds, is above 10; every hook
keeps its 12 cleanest strings cards at least; a piano card never avoids a pad or tremolo card (Wim's decision
above). 1,000 of 5,310 pairs are avoided (19%). The 22% -> 10% test was run before the piano exception.

**Re-measured on the rewritten hooks, with timing (2026-12-17 evening, beta v1.912).** The hook rewrite did not lower
the note trouble (same pairs: 5.7 -> 6.0, pairs above 10: 20% -> 21%; one groove per world, so small moves are noise).
A timing reason joins the list: a hook also avoids a strings card when more than 10% of the strings' starts fall
INSIDE a sounding hook note (`ontop`, `tools/lab/pairtime.py`). On Wim's 23 rated grooves that number is 3.7 / 2.7 /
23.0% at 4 / 3 / 2 stars or fewer (n = 6 / 9 / 8; the card's own notes). The other timing measures (a 16th apart,
both busy in one beat) do not follow his stars and stay out. The hook card explains most of `ontop`: long-note hooks
(VOCAL HOOK, SAMPLED SOUL, ANTICIPATE) keep 3 to 5 clean strings cards of 59. The band's own string hits, which play
with any strings card, are left out of every pair number. Now 1,840 of 5,133 pairs are avoided (36%), 739 for the
timing alone. The app reads the list as `av` on the hook card (`tools/cards/avoid-to-app.py`, `pairAvoid`), off by
default. Not yet checked: whether the timing reason carries over to a world it was not measured in; no ear test.

## Limits

- One dealt groove per world behind every pair number. The list is a first cut; re-measure after cards change.
- The matrix was measured on today's cards. A rewritten hook needs its row measured again
  (`tools/cards/README.md`).
- BOOGIE was not measured (parked). HOLDS THE BASS (strings from the bass) is not a strings card in the matrix.
- Notes only. Wim's ear has not heard any of this; "trouble" is a lab measure that followed his stars on 23 grooves.
- The other-software research is still not done.

## Stage 3, as it now looks

1. The reader: `follow` in `hookPitchOf` (fixes the stay bug), scale-step notes, the landing rule on `legal()`,
   all behind one flag for the A/B.
2. The dealer reads `avoid` when it deals the strings step (and the hook step when strings are already chosen).
3. Rewrite 6-8 hook cards as scale melodies by hand: the three tight cards above, three from the stab family and two of Wim's favourites, then
   measure their rows again.
4. Beta, TODAY items, Wim listens.
