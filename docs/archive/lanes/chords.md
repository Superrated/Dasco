# Lane handoff: chord qualities per Sound World (opened 2026-12-17 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/premise-faults.md` (#2: the 7th + 9th on every chord),
`docs/music-guide.md` (per-world harmony), `docs/todo/chords-layer-todo.md`. Runs beside the hook rewrite
(`work/hook-rewrite`, `docs/archive/handoffs/handoff-next-chat-2026-12-18.md`): do not touch `data/hooks.json` or the hook dealer.

**Wim's decision (2026-12-17):** chord qualities reflect the Sound Worlds, not always a 7th + 9th. Set per world, not
per song pack. Palettes: LIVE jazzy 7ths, ITALO triads with a major V, HOUSE m7/m9 stabs. Each A/B'd against today's
7th + 9th chords. BOOGIE is parked.

What exists: `TRIAD_TEST` (42-voices.js, 52-arranger.js `triadMap`; TODAY kind `triad`) plays keys and guitar chords
as plain triads everywhere. It is a blunt test, not a per-world palette.

The job:
1. Find where a chord's quality and colour are chosen (`chordColour`, `CH[..].t`, `colourIntervals`,
   24-generators.js / 00-core.js) and what each world gets today. Check the code; don't assume.
2. One palette per world behind one flag (old = today's chords). Every part that reads chord tones (keys, guitar,
   hook `chordTone`, strings, bass colour notes, `legal()` on the chord track) must read the same palette.
3. Measure on fresh deals in the lab (`tools/lab/deal.mjs --pre`, `look.py --vs`): tritones and close rubs per world.
   The scorecard on the 20 frozen grooves before/after.
4. TODAY items on SAVED grooves (`grv`), one per world: seeded deals will re-deal when the hook rewrite lands.
5. Own branch `work/chord-palettes`, then beta. Say plainly this one is notes AND sound: Wim can hear chord colour.

## Step 1 and 3 done (2026-12-18, branch `work/chord-palettes`, nothing built yet, no sound change)

What the code does today (checked):
- A band-wide colour already exists (v1.737): the keys card deals `col` (`chordColour()`, 00-core.js), weighted by world
  in 46a-cards.js (`wcol`). Keys voicings, guitar shapes, the strings' chords and the hook's chord-tone index read it.
- `applyScale` still builds every degree as a 7th chord (`t`) plus a 9th (`v`), and the chord track's `spelled` set
  (`chtrackEntry`, 50f-chordtrack.js) is always `t` + `v`, whatever the colour: for `legal()` the 7th and 9th are
  chord notes in a triad groove too.

Lab, 480 fresh deals (`tools/lab/chordlook.py`, seed0 20000, walk step fixed):
- Colour as dealt: the 9th colour leads in every world (live 38%, boogie 46%, italo 34%, house 43%); triads: live 21%,
  italo 15%, boogie 10%, house 2%. Not what the `wcol` weights say for LIVE (triad 0.30, nine 0.18): cause not found.
- In a triad groove keys and guitar follow (7ths 3% and 1% of their notes, against 24-25%); strings (15%), hook (9%)
  and bass (9%) play the 7th as often as in any other groove.
- Cross-layer tritones: 65% sit under dominant-quality chords (29% of pairs, rate 6.6%), 14% under m7b5 (rate 10.8%);
  m7 / maj7 chords run 0.9-1.0%. Triad grooves: 1.9% of pairs against 3.0% in the 7th colours. Per world: boogie 3.8%
  (dominants under 37% of steps), the other three 2.7-2.8%.
- This ruler is this script's own (pairs sounding together across parts): do not compare it with the corpus numbers.

## What actual records use (2026-12-18, Wim: "check up on what actual songs in their genres use")

Six well-known records, from community transcriptions (Hooktheory TheoryTab, guitar chord sheets). A small, mainstream
sample and the sheets sometimes disagree: a direction check, not a statistic. The corpus docs here hold no chord
quality counts per world, only research notes (`corpus-genre.md`, `music-guide.md` 5.1).

| World | Record | Chords as transcribed |
|---|---|---|
| ITALO | Ryan Paris, Dolce Vita (E flat major) | verse: plain triads with sus2 / add colours, no 7ths; chorus: Cm7, Fm7, B flat 7, A flat maj7 |
| ITALO | Raf / Laura Branigan, Self Control (F sharp minor) | mostly plain triads (i, v, VII, VI, III), one iv7, one sus2; the v is MINOR |
| ITALO (Munich) | Donna Summer, I Feel Love (C major) | I - flat III - IV - V, plain major triads |
| LIVE | Chic, Good Times (E dorian) | Em7, E7sus4, A7sus4 / A9sus4, A13: a two-chord shuttle, the dominant softened by sus |
| LIVE | Sister Sledge, Lost in Music | Dm7, C, Gm sliding to G, B flat maj7, C: 7ths and plain triads mixed |
| HOUSE | Stardust, Music Sounds Better With You (A minor) | Em7 - Fmaj7 shuttle, G6, Am; slash-bass triads; one G7/F |
| HOUSE | Modjo, Lady (sample of Chic, Soup for One) | sheets disagree: Am - Am7 - Dm, or Em9/Em7 - Am6/Am7 - D7/D7sus4 |

Reading:
- ITALO is triad-led but not 7th-free (Dolce Vita's chorus), and none of the three shows the major V in minor.
- LIVE mixes m7 / maj7 with plain triads; it is not 7ths on every chord.
- HOUSE: m7 / maj7 shuttles and 6 chords; 9ths barely show in these sheets.
- In all three the plain dominant 7th is rare: it comes with a sus4, as a 13, or over another bass note. In Dasco
  dominant-type chords sit under 22-37% of steps with 3rd and 7th both sounding, and carry 65% of the tritones.

Sources: hooktheory.com/theorytab/view/ryan-paris/dolce-vita, /laura-branigan/self-control,
/donna-summer/i-feel-love, /stardust/music-sounds-better-with-you; ultimate-guitar and sciencebase.com (Good Times);
attackmagazine.com "Lessons from disco chords" (Lost in Music); guitartabs.cc and ultimate-guitar (Lady).

## Built: the dominant chords softened (beta v1.916, 2026-12-18, Wim: "Yes" to doing this first)

- `DOMSOFT` in 00-core.js (0 / 'six' / 'sus'), applied at the end of `applyScale` to every dominant-type chord among
  CH 0-5 (scale-made), 6 (IV9), 8 (IV13), 10 (major V9). 'six': t = 1-3-5-6 where the 6th is in the scale, else
  1-3-5-8 (the major V of a minor key stays a plain major chord with its leading tone). 'sus': t = 1-4-5-flat 7.
  Chords 16 and 17 (the pulls) are left alone. `domSoftSet(mode)` re-applies the scale and drops the plan caches; the
  chord track's fingerprint carries the flag. Off = byte-identical lab deals (100 checked).
- Where the dominant steps come from (480 lab deals, 28% of all steps): major V9 25%, the home chord in mixolydian
  20%, borrowed IV9 16%, flat VII 14%, the dorian IV 13%, IV13 7%, pulls 3%.
- Lab, the SAME dealt cards under each setting (`deal.mjs --post="domSoftSet('six')"`, `chordlook.py`):

  | world | tritones, % of cross-part pairs: as it was / six / sus | grooves above 3%: as it was / six / sus |
  |---|---|---|
  | boogie | 3.8 / 1.6 / 1.3 | 59% / 22% / 20% |
  | house | 2.7 / 0.9 / 0.8 | 38% / 8% / 7% |
  | italo | 2.7 / 1.5 / 1.1 | 40% / 16% / 15% |
  | live | 2.8 / 1.1 / 1.2 | 35% / 9% / 9% |

  Semitone rubs: 2.7-3.4% -> 2.5-3.2% (six), 2.1-3.1% (sus). Notes that change: 2% of bass, 4% of hook, 7-9% of keys,
  guitar and strings (six). Out-of-key notes 3.1% -> 2.9% (six), 1.7% (sus: the major V loses its leading tone).
- Scorecard (Chrome, 20 frozen grooves), against as it was: six: guitar chord tone on beat +2.7, nothing else moves 1
  point; sus: bass out-of-key -1.7, keys clash -1.0, strings rub -1.1, guitar chord tone on beat +1.6.
- TODAY: `dom-six-italo` / `dom-sus-italo` (g1141336: bars 2-3 of every four), `dom-six-house` / `dom-sus-house` (r1:
  first half of bars 2 and 4; its keys colour is already 'sus', so the change is small there), `dom-six-live` /
  `dom-sus-live` (g1077984: first half of bars 2 and 4). Kind `domsoft`, a live flip.
- Not done: a per-world default (his ratings decide six / sus / as it was per world); the world picking the colour;
  strings, hook and bass reading the colour; the ITALO major V as its own A/B.

## The six scales checked (beta v1.917, 2026-12-18, Wim: "assess how this works with the scale selection")

Worlds deal: live ionian / mixolydian, boogie dorian / mixolydian, italo and house aeolian / dorian. Phrygian and
harmonic minor only come from the user's own scale pick. `applyScale` runs on every scale change, so a softened
groove follows the pick.

Found in v1.916 and fixed in v1.917 (`domSoften`): a softened chord could ADD a tone from outside the scale.
- sus on the IV of harmonic minor put a 4th outside the scale; sus on the borrowed IV7 in major / mixolydian kept an
  outside flat 7th and in major added an outside 4th. Now: sus only where the chord's 4th and flat 7th are both in
  the scale, else that chord takes the no-7th form.
- the 9th on top was always a major 9th: outside the scale on the major V of aeolian / phrygian / harmonic. Now a
  major 9th only where the scale has it, else the 5th (or the 4th on a sus chord) again.
- What stays outside the scale is the borrowed chord's own body, as today: the major 3rd of the borrowed IV in a
  minor scale, the leading tone of the major V.
- `dom-sus-live` retired (`off: 'retired'`): on its groove (major, borrowed IV13) the sus side now equals the no-7th
  side. Five dom items remain; the queue is 48.

Lab, the same 48 dealt grooves forced into each scale after the deal (so absolute numbers run high; compare across):

| scale | tritones % of cross-part pairs: as it was / six / sus | out-of-key notes %: as it was / six / sus |
|---|---|---|
| aeolian | 2.0 / 0.7 / 0.5 | 5.1 / 5.2 / 1.7 |
| dorian | 3.6 / 2.0 / 1.7 | 4.0 / 4.1 / 2.8 |
| mixolydian | 5.2 / 0.8 / 0.8 | 5.0 / 3.3 / 2.1 |
| ionian | 2.5 / 1.0 / 1.0 | 4.5 / 2.6 / 2.6 |
| phrygian | 3.0 / 2.4 / 1.8 | 6.6 / 6.9 / 3.1 |
| harmonic | 3.6 / 2.5 / 2.3 | 3.9 / 3.8 / 3.9 |

No plan errors in any scale. The 480-deal table above is unchanged by the fix except sus in live: 1.2 -> 1.1.
Not re-run after the fix: the Chrome scorecard. Open: dorian keeps the most tritones (its flat 3rd and 6th are a
tritone apart inside the scale); in phrygian and harmonic the gain is small.

## Stage E of the align-to-corpus plan finished the lane's next steps (beta v1.930, 2026-12-18)

`00c-harmony.js`, flag `HARM_OLD`. The "cause not found" above (the `wcol` weights not showing in LIVE): `wcol` read
`worldId()`, the PACK's world tag, so only packs tagged exactly 'live' / 'boogie' matched. The Sound World (`S.world`) picks
now (`harmColPick`), `DOMSOFT` gets a per-world default (`harmDom`, `domSoftMode()`; a value set by hand still wins), and
rootless keys voicings get the root (`harmRoot`). HOUSE not steered (its m7/m9 palette is Wim's decision but not built:
its rows are shown, not steered on). Still open from this lane: the hook and bass reading the colour, ITALO's major V as its
own A/B. Results: `docs/listening/scoreboard-2026-12-18-stage-e.md`.
