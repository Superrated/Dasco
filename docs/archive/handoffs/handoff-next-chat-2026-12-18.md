# Handoff for the next chat (2026-12-18 05:45, beta v1.917)

Read first: CLAUDE.md, this file, `docs/music-guide.md` (the musical design document: hook rules, per-world peak
targets in 6.6), `docs/archive/reports/note-system-check-2026-12-17.md`, `docs/archive/reports/card-upgrade-stage1b.md`.

## Newest (2026-12-18 05:00): Wim chose master plan Phase 1b. Lane file: `docs/archive/lanes/chords.md` (read it).

- Beta v1.917: dominant chords softened behind `DOMSOFT` (off by default), five TODAY items `dom-six-*` / `dom-sus-*`
  on three saved grooves (italo, house, live; `dom-sus-live` retired). All six scales checked: a softened chord
  never adds a tone from outside the scale. They sit right after `hook-grown-call` in the queue.
- Wim's order of work: (1) the dominant chords, now waiting for his ear; (2) ITALO: triads as the base, 7ths allowed
  as colour, the major V as its own A/B; (3) LIVE and HOUSE keep their 7ths, plain triads mixed in for LIVE. BOOGIE parked.
- Still to build for (2) and (3): the world picks the chord colour (`wcol`, 46a-cards.js: today the 9th colour leads in
  every world, cause not found), and strings / hook / bass read the colour (today `chtrackEntry` spells 7th and 9th
  whatever the colour is).
- Flaky on unchanged beta v1.915 (unseeded deals / timing, not from this work): `hunt_fix_editor_copy_identity`
  (1 fail in 4 runs) and `today_listening_sheet` "groove restored" (2 fails in 4).
- ANOTHER on the hook-made strings cards: Wim said leave for now.
- Note-roll viewer: 23 interplay measures (`tools/lab/interplay.py`, `look.py --set=interplay`, `--grid`). Leads on
  Wim's 23 rated grooves: strings starting while the hook is silent (+0.58), bass on the kick (-0.55), fewer notes a
  bar (-0.35). Report `docs/listening/interplay-2026-12-18.md`. Leads, not rules: nothing in the dealer reads them.
- **The plan Wim asked for (2026-12-18): `docs/archive/reports/align-to-corpus-plan.md`** - stages 0, A-G to bring the dealt grooves in line
  with the corpus, with the scoreboard (mean distance 0.42 spreads, 7 measures beyond one) and four decisions that are
  his. Nothing built; wait for his go and his answers.
- Detailed measures and the viewer app (2026-12-18): `tools/lab/detail.py` (77 measures in six sets), `tools/lab/viewer/`
  (piano roll, flags, trends, heat maps; Wim has it as a private artifact "Groove lab viewer"). Report
  `docs/listening/detail-2026-12-18.md`. Clearest gap to records: at the end of bars 4 and 8 nearly every Dasco part
  changes its rhythm (records: about half), drums fill 1.8x (records 1.1x); records carry about twice the rhythmic variety.
- The corpus has a permanent home: private repo `Superrated/Dascopriv` (add it to the chat). Wim: "we will reference 8 bar
  full action sections from the corpus": `tools/lab/corpus_sections.py`, 217 sections in `sections/sections8.json` there;
  records column for the interplay measures in `refs.json`. Only numbers come back into this public repo.
- 200 dealt grooves under today's chords / NO 7TH / SUS: `docs/listening/dominants-lab-200-2026-12-18.md`.

## Wim's order (2026-12-17 evening, his words)

- "Drop the hooks then. Rewrite all patterns. Use corpus reference and our musical design document."
- **No new note language.** "We did a check using corpus reference and music theory and deemed it not necessary."
  Do not build a scale-step reader, landing marks or a v2 hook reader. Do not re-propose it.
- A piano under a string pad is a sound he wants to keep: the piano family is not parked for crowding.
- Standing from earlier today: hook 3 dB down and on the grid, the hook keeps its echoes, no blanket "strings under
  the hook", compatibility by the card, old saved grooves need not keep playing (cards may be renumbered or
  removed), no more ear pairs on #18.

## State (2026-12-18 03:40): beta v1.915. Wim rated 42 of 43 TODAY items; the v1.913 flags are ON.

Export: `docs/listening/today-2026-12-18-v1.914.txt` (blind picks; most are "slight"). What it decided:
- `str-pair-avoid` 5★ strong: the avoid list is on. Hook-made strings: WITH, COUNTERS, RUNS BACK won; ANSWERS and
  STABS lost: only the three winners are dealt (third place WITH/COUNTERS, fourth RUNS BACK or the other sustained).
- `hook-grown-call` won, `hook-grown-motif` lost to the line: GROWN deals CALL (dice > 0.78 of the non-arp deals);
  the tap-again cycle is line, arp, answer arp, call. MOTIF stays buildable for its item only.
- `hook-grown-line` (walks through the key) won: already the default (`GROWN_OLD` false). `hook-pat-vocal`: same,
  "don't like either, probably a synth sound thing".
- Hook 3 dB down and on the grid won both hook-room items; the side picked blind was the DRY one both times (Wim
  earlier rejected a dry hook: noted, not re-opened). `str-room-under`: as it was, "the lead sound is just horrible".
- Migration / note-fix items: mostly "same", "too much going on, can't hear". Strings checks won slightly 4 times;
  old won slightly for the guitar knock, chord colours in key, the keys passing chord and the looser feel. Patch
  items: VOX SYNTH open and BREATH LEAD peak kept (strong), HOUSE PIANO decay kept (strong). `tune-notcoherent-1`:
  "lead too silent, strings too loud, something in between".
- Every TODAY item deals with the three flags as it was (`tnSetup`); test `hunt_fix_editor_copy_identity` pinned
  to its old deal. Lab after the flip (200 grooves x 4 cards): starts inside a hook note >10% 25% -> 13%, note
  trouble >10 20% -> 11%; 377 of 800 dealt cards are hook-made.

**Next (the ratings' message):** the ear hears sound and balance, not note fixes. Candidates: the lead/hook sounds
Wim calls horrible, the hook vs strings level ("something in between"), then the decided-old A/B paths can be cut
(each rated item lets a flag and its old path go). Pre-existing test failures on beta, not from v1.915:
`magic_button_varies_written_notes`, `patch_cutoff_flags_flip_the_four_fixes`.

## v1.913 (for reference)

v1.913 adds three things, each OFF by default behind a flag (the default deal is unchanged, 400 lab deals
byte-identical), each with TODAY items that play old against new on one saved groove:

| Flag (true = as it was) | What | TODAY |
|---|---|---|
| `PAIRAVOID_OLD` | the dealer keeps a hook's measured avoid list (`av`) out of the strings deal | `str-pair-avoid` |
| `HOOKSTR_OLD` | five strings cards made from the hook (`strFromHook`): ANSWERS, WITH, COUNTERS THE HOOK, STABS IN THE GAPS, RUNS BACK TO THE HOOK; two per deal, last two places | `str-from-hook-with / -answer / -counter / -stabs / -run` |
| `GROWNVAR_OLD` | two more grown hook kinds (`grownFormEv`): MOTIF (flav 3), CALL (flav 4) | `hook-grown-motif`, `hook-grown-call` |

Lab, 400 grooves x the 4 dealt strings cards (`tools/lab/strdeal.mjs`, notes only, the card's own notes): cards
with more than 10% of their starts inside hook notes 25% -> 14% (avoid list + generated cards), note trouble above
10: 21% -> 12%. Each generated kind scores under the library on both. The new hook kinds, 120 of each: steps 34-37%,
leaps 18%, 2-4% of notes a semitone from another part (the line: 3%).

Not done: the band's own string hits (below). Tweak page / MINE and the lab's walk step: see below.

## Before that (2026-12-17 20:45): the hook rewrite, on beta since v1.912.

- **Cards:** 31 rewritten by hand in `tools/cards/rewrite.py` (29 melodic, the single notes of HOUSE PIANO and
  GOSPEL PUSH): same rhythm, lengths, accents and sounds, new pitches. As written: step 8% -> 53%, fourth or more
  24% -> 8% (records' instrument leads 43 / 15). The file lists the cards left as written and why.
- **The rule that the first draft broke:** a note on a quarter beat is a chord note (root, third, fifth, seventh);
  the notes between the beats do the walking. `rewrite.py` refuses a card that breaks it; test
  `no_strong_beat_clashes` is the guard.
- **Grown hooks** (code, 47b-hookfit.js): `GROWN_G2` favours steps, `GROWN_OLD` = as before. The generator's own
  lines: step 12% -> 40%, leap 28% -> 17%, repeat 47% -> 32%. Arp flavours untouched. How often they are dealt is
  unchanged: ask Wim after he has heard them (he said "a bit less often" earlier).
- **Dropped from the deal:** LONG NOTE, FRENCH STAIRS, SPACE THEME (`HOOK_DROP3`).
- **A/B:** `HOOKPAT_OLD` / `hookPatSet(old, force)` swaps every card to `ev0` and brings the three dropped hooks
  back; TODAY `hook-pat-vocal` (s7393) and `hook-grown-line` (m238570, `grownSide`: one seed, same rhythm both sides).
- **The dealer scores hooks by their notes**, so new patterns re-deal most seeded grooves (202 of 300 with 8 cards).
  Wim wanted none of the open items kept, but the items would no longer show what they were built to show, so
  `tnSetup` deals every older TODAY item from the library as it was. Seeded tests pinned to an old deal do the same
  (`hookPatSet(true);GROWN_OLD=true`).
- **Measuring a card rewrite:** the scorecard cannot see it (saved grooves carry their own hook pattern). Use fresh
  deals with and without `--pre='hookPatSet(true);GROWN_OLD=true'` and compare only grooves that play the same card
  on both sides. Clash measures so far: no clear change (9 and 18 comparable grooves).
- **Do not re-pitch cards by rule** (tried, thrown away: flattened peaks, wiggling chops). Do not chase "piano /
  stab leap 60%": one chord's notes were counted as moves.

## Next

1. Wim listens to `hook-pat-vocal` and `hook-grown-line` on beta. His ear decides; this was notes-only work.
2. DONE on branch `work/pair-timing` (NOT on beta; lands when Wim says so, with a version bump):
   - The matrix re-measured on the new cards, with timing (`tools/lab/pairtime.py`, `tools/cards/build-matrix.py`).
     The rewrite did not lower hook x strings note trouble (5.7 -> 6.0). The timing number that follows Wim's stars:
     strings starting inside a sounding hook note (`ontop`: 3.7 / 2.7 / 23.0% at 4 / 3 / 2 stars or fewer).
   - The band plays string hits of its own whatever the strings card is; the lab now leaves them out (`band`).
   - The dealer reads the avoid list (`av` on the hook card, `pairAvoid`, `PAIRAVOID_OLD`), and two strings cards
     are generated from the hook (`strFromHook`, `HOOKSTR_OLD`). Both default to "as it was". TODAY
     `str-pair-avoid`, `str-from-hook-with`, `str-from-hook-answer` on Wim's grooves #7, #5, #1.
   - Numbers and open points: `docs/todo/strings-layer-todo.md`, `docs/card-format-v2.md`.
   - FIXED on branch `work/lab-walk-step` (2026-12-18, not on beta): `tools/lab/deal.mjs`, `matrix.mjs` and
     `strdeal.mjs` now move the walk step before each deal (as 48-review.js does), so the dealer's `reached()`
     terms count. Every lab groove deals differently (40 of 40, mostly from the chords step). strdeal, 200 x 4,
     `ontop` >10%: 25% -> 13% before the fix, 20% -> 6% after. Older lab numbers about the dealer's choices (the
     matrix, the migration lab reports) were not re-run. `deal.mjs --oldwalk` = the deals as they were.
   - Tweak page / MINE on the hook-made strings cards, tried 2026-12-18: the page opens and fits 360x640, no
     errors. ANOTHER never re-takes a hook-made card (not in `STR_TAKES`): every tap swaps in a library card.
     MINE copies without errors but not note for note (COUNTERS like the library COUNTER MELODY: `cm` events).
     The STYLE / FLOURISH / LENGTH / DOUBLES HOOK / OVER CHORDS chips were not tried. Wim has not decided anything here.
3. If he likes it: arps (untouched so far), and how often grown hooks are dealt.
Parallel lanes: `docs/archive/lanes/chords.md`, `sound.md`, `docs/archive/lanes/checks.md`.

## From stage 2 (still useful)

- `data/v2/strings.json`: 12 roles and the relation to the hook per strings card (`tones` is declared, not verified).
- `data/v2/hooks.json`: `follow`, role, voice, busy, held and the measured `avoid` list per hook. Its scale-step
  `notes` are a reading aid only.
- Role and register rules barely help pairing (21% -> 17-19%); the measured avoid list halves it (22% -> 10%).

## Working rules

- Wim's ear reacts to sound, balance and timing more than to note fixes. Say so when a step is notes-only.
- Don't call an observation a mechanism. Check the code first. Don't present the plan's wording as Wim's decision.
- Ask before long test runs in chat; keep messages short, he reads on his phone.
