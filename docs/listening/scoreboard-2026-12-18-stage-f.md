# Scoreboard after stage F (the hook moves by step), 2026-12-18

Align-to-corpus plan, stage F. Built on branch `work/align-stage-f` off beta v1.930, landed on beta as v1.931.
Code: `HOOKSTEP_OLD` and the `HOOKSTEP` weights in `src/js/00-core.js` (true = as before), `grownArpEv` / `grownEv` in
`47b-hookfit.js`, one term in `fitScoreIn` (47-groove.js). No card's notes change; saved grooves play as before
(the 20-groove scorecard is identical with the flag on and off).

## Where the leaps were (200 dealt grooves, seeds from 50000, top line of the hook)

| | share of deals | leaps of a 4th+ | span |
|---|---|---|---|
| records (187 sections) | | 16.7% (inside a phrase 14.8, across a silence 30.2) | 11.6 |
| all dealt, before | 100% | 34.1% (inside 27.5, across 47.9) | 13.0 |
| arp grown from the bassline | 6% | 77.9% | 23.8 |
| line grown from the bassline | 14% | 34.1% | 8.4 |
| written cards | 74% | 30.3% (inside 24.2, across 44.0) | 13.0 |

Checked and ruled out: the phrase-end runs (off: leaps 34.5, span 12.3) and the chord follow (one held chord: leaps
33.3). The leaps are in the notes the cards and the generators ask for.

## What changed (one switch)

- **Grown arp:** its shape skipped every other chord note over a ladder of two octaves and more, and one low note at a
  time folded up an octave. It now walks neighbouring chord notes around the same middle note, never below the lowest
  ladder note at 65 or above. Same rhythm, same dice.
- **Grown line:** outside its leap dice (15% of moves) a move of a fourth or more now pays; it used to win on the jitter.
- **Dealer:** a hook card pays for its own leaps past one move in five (`leapW` 1.1) and for a span past an octave
  (`rngW` 0.5), read from its dealt notes (`hookContour`). At `leapW` 2 the leaps fall to 22.7% but ONE NOTE STAB is dealt
  twice as often (8 -> 17 of 200): flat, not better. 1.1 is the setting.

## The numbers (before -> **stage F** · records)

- Leaps of a fourth or more: 34.1% -> **25.4%** · 16.7% (target about 20). Inside a phrase 27.5 -> **19.2** · 14.8;
  across a silence 47.9 -> 45.7 · 30.2.
- Span: 13.0 -> **11.7** · 11.6 (target about 12: reached).
- Generators alone (dealer term off): leaps 31.7, span 12.4. Grown arp 77.9 -> 25.5, span 23.8 -> 15.0; grown line
  34.1 -> 27.1.
- Board, `hk_leap` in spreads from the records: pooled +0.96 -> +0.48, LIVE +1.37 -> +0.78, BOOGIE +0.70 -> +0.42,
  ITALO +0.94 -> +0.52, HOUSE +0.76 -> +0.17. `hk_range` pooled +0.19 -> 0.00, ITALO +0.60 -> +0.25. Mean distance
  pooled 0.34 -> 0.33.
- Variety: 55 -> 51 different hook cards in 200 deals; 87 of 200 grooves keep their hook card. The dealer term changes
  the hook card, so the strings dealt after it change too: other measures move by re-deal noise (up to 0.6 spreads).

## Not reached, and why

The target of 20% is not reached. What is left sits in the jumps ACROSS a silence (45.7% against 30.2%): a phrase
that starts a fourth or more from where the last one ended. That is in the written cards (their second phrase starts
back at the top) and in CALL AND ANSWER (the answer starts where the call started, by design). Closing it means either
editing card patterns again or a playback rule that moves a whole phrase: both are note changes on saved grooves and
need their own stage and Wim's ear.

## TODAY

`hookstep-arp-italo` (g1141336), `hookstep-arp-live` (m238570), `hookstep-arp-cosmic` (w10): an arp grown for a saved
groove from the same dice, old against new. The grown line moves one to three notes on the saved grooves (no item worth
an ear) and the dealer term is a share across deals: neither has a single-groove item. The five `harm-*` items are parked.
