# Lane: the bass card rewrite (2026-12-18, beta v1.935)

**STATUS (beta v1.940): rated (`docs/listening/today-2026-12-18-v1.939-bass-cards-air.txt`): the rewrite stays, the pins are off, ITALO AIR only on moving notes. Open: remove `BASSPAT_OLD` / the pin code in a cleanup; LIVE / HOUSE rest ~40% (ear first).** Before: All four leans and the pin, behind `BASSPAT_OLD` (lines, decks,
world vote, LIVE pedal) and `BASSPIN_OFF` (the pinned pumps). Results: `docs/listening/bass-cards-rewrite-2026-12-18.md`.
TODAY group BASS CARDS: seven line items + two pin items. Tools added: `tools/lab/bass_lean.py` (the leans, deal-weighted),
`tools/lab/bass_port.mjs` (every line x six scales x progressions, legality), deal shares in `bass_cards.mjs`, deal-weighted
pedal bars in `bass_pedal.py`; test suite `tools/harness/tests/bass-cards.test.mjs`. Next after his ear: remove the losing
path; if the pins win, move ITALO OCTAVES 10-11 from the rest pool to the main deck (`BASS_DECK_NEW`).

**v1.939 ITALO AIR** (Wim chose it while the v1.937 items wait): the 8th-pulse lines (OCTAVE DISCO, ONE-NOTE PUMP, most
ITALO OCTAVES, ~60% of ITALO deals) sounded on half the bar; in ITALO a pulse note now holds a dotted 16th (`BASSAIR_OFF`,
`BASS_AIR_LEN`). ITALO bs_rest +0.71 -> +0.15. TODAY `bassair-*` (2). If it wins: consider the same for LIVE / HOUSE, which
rest ~40% too (records 20-30%); the records' corpus durations are transcriptions, so judge by ear, not by the number alone.

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/listening/bass-cards-vs-corpus-2026-12-18.md` (the comparison this rests
on), `docs/music-guide.md`. Tools: `tools/lab/bass_cards.mjs` (every BASS_LIB line in the same 5 dealt grooves per
world, Node) + `tools/lab/bass_cards.py` (against the corpus sections; needs the private repo Superrated/Dascopriv,
`sections/sections8.json`). Re-run both after the rewrite: same contexts, before / after.

## Wim's order (2026-12-18): fix all four leans, and look at pinned notes for pedal bass

1. **Octave moves** ~20% of moves in LIVE and ITALO (LIVE records median 0, p90 23). Not one style: STRUT 20, TIGHT FUNK
   19, OCTAVE 35, ITALO 60. Cut octave leaps in the chic/funk lines toward steps and 5ths; keep the ITALO pump (ITALO
   records p90 78: the octave pump is real there, only not in LIVE).
2. **Beat one**: OFFBEAT HOUSE, AFTER THE KICK, HOUSE BOUNCE (34 of 104 lines) never play beat one; ~20% of LIVE and
   ITALO bass deals. Records: nearly every bar. Choice to make with Wim: rewrite those lines with a beat one, or deal
   those styles mostly in HOUSE (BASS_WORLD weights). Default proposal: both (a beat-one note in some lines, less dealt
   in LIVE / ITALO).
3. **LIVE root-heavy**: roots 70% (records 52), other notes 14% (26), steps 12% (19), chord tones on the beat 95% (81).
   More 3rds, 7ths and passing steps in the chic/funk lines, off the beat mostly.
4. **ITALO sparse and long**: 5.6 starts a bar (records 8), 2.0 16ths long (1.3). Only ITALO + MOOG (10 lines) play
   7.5-9 a bar and they are 31% of ITALO deals. More 8th-pulse lines and a bigger share of them in ITALO.

Rules that hold: never renumber library entries (retire via `BASS_SKIP`; Wim allowed renumbering for the hook rewrite,
ask before doing it here); patterns stay 4 bars; every change behind a flag with TODAY items; scorecard before / after;
lands on beta once, after all lines are done (like the hook rewrite).

## Pinned notes (⚓) in bass cards: what exists

- **The card format already has the pin.** A BASS_LIB token flag `a` (`'step degree len aA'`) sets `e.anch`
  (parseBass, 24-generators.js): the note keeps its home-chord pitch while the chords move (bassNote, 50-sequencer.js
  `cc = e.anch ? wcOf(e) : ...`). **No dealt line uses it today** (0 of 124).
- A fully pinned note is exempt from the bass pass and the slash/strong-beat guards: it plays the home pitch even where
  it rubs (the tonic under a V chord with its leading tone = a half step).
- **AUTO ⚓** (`e.auto`, the editor's soft pin): the line as written over the home chord, only what would sound wrong
  moves (`autoPin`: a note a half step above a chord tone drops on strong beats; out-of-chord, out-of-key notes go to the
  nearest chord / scale tone). parseBass has **no token flag for it yet** — one letter would let cards carry safe pins.
- The **automatic pedal bar** (`bassPedalBar`, 00-core.js, styles in `BASS_PEDAL`: octave, italo, one, offbeat, pulse):
  a whole bar on the home root when that bar's chord is not home, the next bar is, and the home root does not rub.

## Pinned notes: what the records do (lab, 2026-12-18, heuristic: bass's main note held into the next bar while the
upper parts' chord root changes and differs from it)

| | sections with a pedal bar | pedal bars per 8 | whole 8 bars on one bass note under moving chords |
|---|---|---|---|
| records LIVE | 17% | 0.27 | 0% |
| records ITALO | 21% | 0.26 | 2% |
| records BOOGIE | 14% | 0.31 | 6% |
| Dasco lines LIVE | 32% | 0.68 | 4% |
| Dasco lines ITALO | 9% | 0.11 | 0% |

Per style in LIVE grooves (pedal bars per 8): one 1.6, offbeat 1.4, octave 1.4, italo 1.4, chic 0.5, funk 0.5, moog
0.05. The pedal-styles already pedal ~5x the records in LIVE (the automatic bar plus their one-note lines); ITALO pedals
less than its records.

**Proposal for Wim:** pins as single notes inside a moving line, not whole pedal bars: the ITALO / octave pump's
off-beat notes pinned to the home root while the beat notes follow the chords (the drone-under-the-changes sound), as
AUTO pins (a new token flag, so rubs still move), in a few ITALO lines. In LIVE, fewer pedal bars, not more (the
automatic bar on `one` / `offbeat` / `octave` could fire less). Measure with the table above before / after.
