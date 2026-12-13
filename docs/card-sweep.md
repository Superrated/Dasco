# Card sweep — pass 1 (automatic), 2026-12-13, v1.792

Every pattern card the review sheet lists (`libPatterns`) was played in three
dealt grooves (seeds 7101/7202/7303, packs 0/3/6) and its planned notes were
compared with the chord **actually sounding at each 16th** (recorded from
`S.ciNow` during planning — the per-bar chord tables are wrong for split bars,
borrowed chords and the harmonic scale). Tools and raw reports:
`tools/card-sweep/` (`sweep.py <part> <out> [from to]`, `analyze.py <part>`).

Counted: hook 86, bass 114, keys 88, guitar 26, strings 53. Flags are
**suspects for Wim's ears, not verdicts**. Nothing in the app was changed.

## What the measures can and cannot see

- Reliable: duplicates (identical notes in all three grooves), big
  non-octave leaps and tritone jumps in hook lines, bass bar starts and
  strong beats off the chord (the bass library median is 0%, so a high value
  stands out), corpus bass guardrails (notes/bar 3.6–13.8, octave jumps
  ≤ 5.5/bar — the corpus bass numbers are trustworthy).
- **Not reliable for chord instruments** (keys, guitar, strings, piano hooks):
  "off the chord" fires on intended colour tones (9ths, 11ths, 13ths),
  pushes that land before the bar line, and borrowed chords — e.g. every keys
  RHYTHM card scores exactly 39%. Those parts need ears, not this measure.
- Low bass density is NOT a fault here: Wim likes long held bass notes
  (DUB HOLD, EVOLVING, AFTER THE KICK 12 sit below the corpus range on
  purpose).

## Ear list for Wim (pass 2) — handed to Knipoog/Muse

Play each card on one neutral groove (drums + bass + chords, only the card
changes); Wim says keep / maybe / drop; drops go on the `*_SKIP` lists
(never renumber or delete).

**Hook (13)**
- Duplicate: SHADOW GLOW and SHADOW LINE play identical notes — keep one.
- Awkward leaps: TWO-HAND BOUNCE (87% big jumps), VOCAL HOOK 2 (71%),
  CALL LICK SPARSE (50%), ROLLED CHORDS (42%), PEDAL ARP (39%),
  GOSPEL FILL, DOTTED ARP FIT, MACHINE ARP SPARSE, FIFTH BOUNCE SPARSE,
  WHISTLE SOFT, STRING RUN EARLY, CHICAGO STRAIGHT (31–35%).
- Many tritone jumps (the uneasy interval Wim heard today): CASCADE (~5 per
  4 bars), LONG CLIMB (~4).
- Rubs a half step against other parts in 31% of notes: BASS CALL.

**Bass (8)**
- HOUSE BOUNCE 6 — every bar starts off the chord.
- ITALO OCTAVES 5, 6, 7, 8 — 56–67% of strong beats off the chord (check:
  an intended pedal, or a wrong root?); ITALO OCTAVES 3 — 6.1 octave
  jumps/bar, above the records' range.
- ONE-NOTE PUMP 1 — 58% off the chord (probably an intended pedal; confirm).
- DUB HOLD 2, TIGHT FUNK 5 — bar starts off the chord (TIGHT FUNK 5's is a
  chromatic grace into the root, likely fine).

**Strings (2)**
- Duplicate: OSTINATO and PIZZICATO PATTERN play identical notes.
- GLIDING PAD — half-step rubs with other parts in 32% of notes.

**Keys (88) and guitar (26)**: no reliable automatic suspects (see above) —
an ear pass per part if Wim wants one.
