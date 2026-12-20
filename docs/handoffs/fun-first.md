# FUN FIRST — lane file

Wim, 2026-12-20: "I want it to be a groovebox first. Fun first. Happy accidents and idea generator."
Chosen from Claude's list: **1** a MUTATE dial per layer, **2** SURPRISE ME, **4** keep an accident as a card,
**5** listening tests also ask "did it spark an idea?". **Not chosen: performance pads** (no mutes/fills/drops pads).

## NEXT CHAT STARTS HERE

Nothing built yet. Design first, then build behind flags with TODAY items, as usual.

## The four pieces (proposal, open to Wim's changes)

1. **MUTATE (per layer).** One dial on each layer, from 0 = as dealt to wild. Turning it lets that layer break its own
   rules on purpose: off-scale passing notes, a jump instead of a step, a moved or extra onset, a dropped beat, an odd
   accent. Guard rail: every accident lands back on a chord tone by the next bar line (or the next chord change), so an
   accident resolves instead of clashing for a whole bar. Non-destructive like the other knobs: the card stays as written;
   KEEP THESE (the existing knob rule) makes mutated notes real. Seeded per groove, so the same dial position plays the
   same accident every loop (repeatable, so you can decide whether you like it).
2. **SURPRISE ME.** One press, one change somewhere in the band: a mutated bar, a swapped card in one layer, an answer
   seat, a new sound for one layer. Undo-able. The point is a stream of small sparks, not a re-deal.
3. **Keep an accident.** One tap turns what a layer is playing now (mutations included) into a MY CARDS card.
4. **Listening tests.** TODAY items for fun-first work ask "did it spark an idea?" (yes / no / maybe) next to the A/B pick.

## Things to settle with Wim before building

- **The one-dice rule.** v1.854 (Wim, 2026-12-15): "only one dice button in total" (🎲 ANOTHER). SURPRISE ME is a second
  dice-like button. Options: SURPRISE ME replaces 🎲 ANOTHER's role band-wide, or lives in one place only (the GROOVE
  screen, not per layer).
- **History.** SURPRISE ME existed before (v0.165) and was replaced by SOLO in v0.235 (46c-walk-screen.js). Ask why it went.
- **Where MUTATE lives.** A knob in the tweak screen (fits the existing knob row, see `46d-tweak.js`), or one big dial per
  layer on the GROOVE screen. No scrolling anywhere (CLAUDE.md).
- **How it meets the correctness passes.** The resolution / lock / record-fit passes remove exactly the accidents MUTATE adds.
  Mutated notes need a mark the passes respect (like `fix`/`anch`: `mayAlter`), or MUTATE runs after them.

## Done when

Wim can deal a groove, turn MUTATE up on one layer, hit SURPRISE ME a few times, hear something unexpected that he likes,
and keep it as a card, all on the A56 without scrolling.
