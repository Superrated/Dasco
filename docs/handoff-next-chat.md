# Handoff for the next chat (2026-12-17 19:30, beta v1.911, no app change since)

Read first: CLAUDE.md, this file, `docs/card-format-v2.md` (the verdict + "Stage 3, as it now looks"),
`docs/card-upgrade-stage1b.md`. Wim's decisions of 2026-12-17 evening are in `docs/HANDOFF.md` ("Now" and
"Standing rules") and stand: hook 3 dB down and on the grid, the hook keeps its echoes (no dry hook), no blanket
"strings under the hook", compatibility by the card, old saved grooves need not keep playing, no more #18.

## Done: stage 2, the card format v2 (data and tools only)

- `data/v2/hooks.json` (94 cards) and `data/v2/strings.json` (62), from `tools/cards/convert.mjs`
  (`tools/cards/README.md`). The app does not read them.
- Hook cards: `follow: key | chord`, notes as steps of the key with `L` landing marks, role, voice, span, home,
  busy, held, and a measured `avoid` list of strings cards. Strings cards: 12 roles, `rel` to the hook, `tones`.
- Finding: role and register declarations barely help (21% -> 17-19% of pairs in trouble); the measured avoid list
  halves it in a world it was not measured in (22% -> 10%, 78% of pairs still allowed).
- **Wim (2026-12-17): a piano under a string pad is a sound he wants to keep.** The piano family is NOT parked and
  never avoids pad or tremolo strings cards (in `convert.mjs`). Do not re-propose parking it for crowding.
- Three hooks cannot be paired clean: LONG NOTE, FRENCH STAIRS, SPACE THEME.
- The converted cards are still chord-tone shapes (step 7%, third 41%, leap 34%): the melody must be rewritten.

## Next: stage 3, prove it on 6-8 hook cards (one chat, ends with a beta push)

1. **Reader** behind one flag (old path reachable for the A/B): `follow` in `hookPitchOf` (50-sequencer.js; this
   fixes the RIFF `stay` bug), key cards read as steps of the key, landing notes fitted by one rule on `legal()`
   (50f-chordtrack.js), pin unchanged. `tools/cards/roundtrip.mjs` says what changes by conversion alone (69% of
   notes keep their pitch; the rest is the home chord not being the key's chord, and the chord colours).
2. **Dealer** reads `avoid` on the strings step (and on the hook step when the strings are already chosen).
   Check the strings `tones` declaration in the code before anything reads it (it is declared, not verified).
3. **Rewrite 6-8 hook cards by hand as scale melodies**: the three tight cards, three from the stab family
   (STRUT STAB, LATE CHOP SPARSE, TWO NOTE rub most for their size) and two of Wim's favourites.
   Targets from the records' instrument leads: step ~43%, leap ~15%, landing notes on chord tones. NOT density,
   rests or grid from the corpus. Re-measure their matrix rows; update `tools/cards/pair-matrix.json`.
4. Scorecard before/after, TODAY items, bump, push to beta, short note to Wim. Say plainly that it is notes-only.

Then stage 4 (convert and rewrite the rest, park the weakest), stage 5 (keypad from the key, hooks from the bass).

## Working rules

- Wim's ear reacts to sound, balance and timing more than to note fixes. Say so when a step is notes-only.
- Don't call an observation a mechanism. Check the code first.
- Ask before long test runs in chat; keep messages short, he reads on his phone.
