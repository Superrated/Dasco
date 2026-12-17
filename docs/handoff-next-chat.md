# Handoff for the next chat (2026-12-17 19:00, beta v1.911, no app change since)

Read first: CLAUDE.md, this file, `docs/music-guide.md` (the musical design document: hook rules, per-world peak
targets in 6.6), `docs/note-system-check-2026-12-17.md`, `docs/card-upgrade-stage1b.md`.

## Wim's order (2026-12-17 evening, his words)

- "Drop the hooks then. Rewrite all patterns. Use corpus reference and our musical design document."
- **No new note language.** "We did a check using corpus reference and music theory and deemed it not necessary."
  Do not build a scale-step reader, landing marks or a v2 hook reader. Do not re-propose it.
- A piano under a string pad is a sound he wants to keep: the piano family is not parked for crowding.
- Standing from earlier today: hook 3 dB down and on the grid, the hook keeps its echoes, no blanket "strings under
  the hook", compatibility by the card, old saved grooves need not keep playing (cards may be renumbered or
  removed), no more ear pairs on #18.

## State (2026-12-17 20:45): the hook rewrite is ON BETA, v1.912. It waits for Wim's ear.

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
   - Found on the way, not fixed: `tools/lab/deal.mjs` and `matrix.mjs` never move the walk step, so the dealer's
     `reached()` terms (fit against the parts already chosen) are off in lab deals. Check before trusting a lab
     number about the dealer's choices.
3. If he likes it: arps (untouched so far), and how often grown hooks are dealt.
Parallel lanes: `docs/handoffs/chords.md`, `sound.md`, `checks.md`.

## From stage 2 (still useful)

- `data/v2/strings.json`: 12 roles and the relation to the hook per strings card (`tones` is declared, not verified).
- `data/v2/hooks.json`: `follow`, role, voice, busy, held and the measured `avoid` list per hook. Its scale-step
  `notes` are a reading aid only.
- Role and register rules barely help pairing (21% -> 17-19%); the measured avoid list halves it (22% -> 10%).

## Working rules

- Wim's ear reacts to sound, balance and timing more than to note fixes. Say so when a step is notes-only.
- Don't call an observation a mechanism. Check the code first. Don't present the plan's wording as Wim's decision.
- Ask before long test runs in chat; keep messages short, he reads on his phone.
