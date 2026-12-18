# Interplay between parts: 23 new measures in the note-roll viewer (2026-12-18)

Wim: "Can we get other metrics going in the midi note roll tool? Like the interplay between parts. Go wild."
`tools/lab/interplay.py`, shown by `look.py --set=interplay`, `--grid`, and under the notes table of a single groove.
Notes only, on the 16th grid. Measured on Wim's 23 rated grooves (`notes.mjs rated`: 6 at 4 stars, 9 at 3, 8 at 2 or
fewer) and 200 dealt grooves (v1.917, seed0 50000).

**How to read the star column.** 23 grooves and 23 measures: one or two strong-looking links are expected by chance, and
a rank correlation under about 0.4 is noise at this size. These are leads to test by ear, not rules.

| measure | 4 stars | 3 stars | 2 or fewer | 200 dealt | link to stars |
|---|---|---|---|---|---|
| strings starts while the hook is silent, % | 78 | 64 | 40 | 66 | +0.58 |
| bass starts that fall on a kick, % | 23 | 37 | 44 | 39 | -0.55 |
| strings starts inside a sounding hook note, % | 1.6 | 2.7 | 24 | 2.2 | -0.53 |
| hand-overs hook alone / strings alone, per 8 bars | 2 | 7 | 11 | 4.2 | -0.44 |
| 16ths on which every pitched part sounds, % | 3.0 | 6.0 | 6.6 | 4.5 | -0.35 |
| pitched notes per bar | 33 | 40 | 41 | 36 | -0.35 |
| keys + guitar starts that fall on a kick, % | 35 | 36 | 26 | 34 | +0.33 |

The other 16 (guitar on the bass, keys on the guitar, hook on the bass, one part alone, three at once, how full the
combined rhythm is, shared pushes, parts sounding, thin steps, the hook's gaps filled, thirds between hook and strings,
hook against bass motion, landing on the chord change, bars 5-8 against 1-4, fills at phrase ends, bar-to-bar spread)
sit between -0.25 and +0.25: no link in this sample.

What the leads say:
- **Strings and hook.** In every 4-star groove at least 62% of the strings' starts fall while the hook is silent; in
  six of the eight grooves at 2 stars or fewer it is under 50%. With it: in four of the six 4-star grooves the hook
  and the strings never trade places at all (0 hand-overs): the strings come in under a gap and hold, they do not
  chatter back and forth. Two of the three hook x strings measures here were known (`ontop`, pairtime.py); the
  answer share separates the stars a little better.
- **Bass and kick.** Known from the diagnosis (22% against 41%) and it holds on this count: 23 / 37 / 44.
- **Fullness.** The 4-star grooves are the sparser ones (33 notes a bar against 40-41; fewer steps where everybody
  sounds). This cuts against the master plan's "the peak may get fuller" (records' peaks 42-55): Wim's ear so far
  prefers room. Six grooves; worth one ear test before anyone acts on it.

Where the dealer stands on the leads (200 dealt grooves): strings answer share under 50% in 26%; bass on the kick 40%
of the time or more in 56% (25% or less in 24%); 8 hand-overs or more in 26%; 40 notes a bar or more in 30%. Per
world the bass sits on the kick least in LIVE (34%) and most in ITALO (42%), where the octave bass does it by design.

The softened dominant chords do not move these: they are rhythm measures (checked with `--vs`).
Not done: a records band (needs the corpus), any limit or flag, any change to the dealer.
