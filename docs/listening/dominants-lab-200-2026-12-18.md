# 200 dealt grooves in the note-roll viewer: today's chords, NO 7TH, SUS (2026-12-18, v1.917)

Notes only, no audio. `node tools/lab/deal.mjs --n=200 --seed0=50000` (as it is), the same with
`--post="domSoftSet('six')"` and `--post="domSoftSet('sus')"` (the same dealt cards, only the chords differ), read with
`tools/lab/look.py` (bands from `refs.json`). No plan errors. A flag is "past the limit", not "Wim hears it".

| measure (look.py) | records | 4 stars | 2 stars or fewer | mean: now / six / sus | grooves past the limit: now / six / sus |
|---|---|---|---|---|---|
| tritones between layers, % of pairs | 0.7 | 0.6 | 2.4 | 2.7 / 1.2 / 1.1 | 60% / 24% / 18% |
| minor 9ths / major 7ths | 0.9 | 0.7 | 1.2 | 1.9 / 1.8 / 1.4 | 49% / 46% / 32% |
| close semitone rubs | 1.34 | 1.07 | 1.67 | 1.4 / 1.2 / 1.0 | 24% / 20% / 15% |
| hook notes doubled by another part | 79 | 74 | 58 | 59 / 60 / 59 | 43% / 41% / 42% |
| hook is the top voice | 81 | 41 | 54 | 54 / 53 / 54 | 34% / 36% / 34% |
| 3+ parts inside one octave | 52 | 8 | 21 | 14.5 (all three) | 28% (all three) |
| strings repeat a hook note 1-6 16ths apart | - | - | - | 6.4 / 6.5 / 6.8 | 24% / 26% / 24% |

Flags per groove: 3.0 / 2.6 / 2.3. Grooves with at most one flag: 32 / 49 / 66 of 200. Four flags or more: 68 / 48 / 39.
Tritones per world (mean, now / six / sus): live 2.9 / 0.9 / 1.0, boogie 3.0 / 1.5 / 1.2, italo 3.2 / 1.7 / 1.5,
house 1.8 / 0.8 / 0.6.

What the note rows say (own count on the same files, pairs of different parts sounding together):
- Today 61% of the tritones sit on dominant chords (the 3rd against the flat 7th: 58% of all tritones).
- Left after NO 7TH (1.3% of pairs): the half-diminished chord, root against flat 5th: 34% of what is left, on 5% of
  the pairs (rate 10%); the flat 3rd against the 6th on a minor chord: 16% (seed1150741, italo: the keys' 6/9 colour
  on the home minor chord, G sharp m6, 32 tritone contacts); a flat 7th still played over a softened chord: 14%
  (keys 65, hook 54, strings 53, bass 21, guitar 10 notes in 200 grooves; before: 738 / 224 / 216 / 220 / 1,152).
- Semitone-class pairs barely move with NO 7TH (3.2% -> 3.0%). Major 7th chords hold 20% of the pairs and a third of
  these contacts (rate 5.1% against 2.2% on minor 7th chords); the root against the chord's own major 7th is a
  quarter of all of them, mostly the bass under guitar, strings or keys. A major 7th above the bass is how the chord
  is voiced on records too, so read this one with care: records 0.9, here 1.9.
- Untouched by the chord change, as expected: hook doubling, hook on top, crowding, strings shadowing the hook.

Also: `notes.mjs` now moves the walk step when it deals a seed (as deal.mjs does since the walk-step fix).
