# STRINGS LOWER (beta v1.942, 2026-12-18)

Wim, on the v1.939 STRING SOUND sheet: "in a lower register would be good" (HIGH VIOLINS), "Lower register needed" (CELESTA);
then in chat: "I would suggest to lower the string register". Stage D's strings lowering (v1.928) was rejected ("just noise")
and switched off in v1.929. Why it failed, found now:

- CARD ROOM (-1) plus the spread (-1) made two octaves (no cap);
- the spread also turned off the lane lifts, which used to push the section up an octave: another octave down in effect
  (groove #5: 85-90 -> 61-66);
- the section's chords (pads, swells, stabs) are voiced around C4 by strNotes, so any octave down put them at C3: mud;
- the opened voicing (width 0.34) put chord notes under C4.

v1.942 (`00b-spread.js` SPREAD.hstr, `STRLOW_OFF`; `strLift` / `voiceOctChord` in 42-voices.js): a strings card whose middle
note in its groove is at or above the world's gate plays its LINES and HELD NOTES one octave lower; never more than one octave
down in total; only if the card's lowest note stays at or above C4 (`floor: 60`); the lane lifts stay; the voicing and the
chords keep their octave.

Played notes, saved grooves (low / middle / high): w10 61/83/88 -> 61/71/76; g1141336 62/82/96 -> 62/74/84; r5 85/90/90 ->
73/78/78; s7393 79/81/83 -> 67/69/71; r20 59/71/88 -> 59/64/79. Unchanged: the celesta groove g1077984 (68/78/90: its lowest
note would go under C4), r7 (one low note at 59 holds it), r21, r23, every HOUSE groove (not steered).

Scoreboard (200 seeds), strings middle note vs records: LIVE +1.12 -> +0.53, ITALO +1.34 -> +0.48, BOOGIE +0.24 -> +0.08; the
range inside a groove narrower (LIVE -0.63 -> -0.77). Note scorecard (20 frozen grooves): strings clash +0.3, keys clash +0.4
(both under the 1-point noise line), everything else within 0.1.

TODAY (group STRINGS LOWER): `strlow-highhold-w10` (the violins groove), `strlow-runs-italo`, `strlow-r5`.

**Decision (Wim, 2026-12-18): "I won't rate the 3, I know it will be good."** STRINGS LOWER ships on; the items are parked. `STRLOW_OFF` stays as the way back.
