# Where each layer sits in the mix today (2026-12-20, beta v2.018)

Wim: "what are the mix targets for the different layers?" There were none per layer (the layer levels were set by ear,
`M.BG` in 40-audio.js plus the per-sound TRIM); the whole mix has targets from the analyzer corpus
(`docs/mix-corpus-2026-12-18.md`). He picked option 1: measure Dasco's own layers first, so his by-ear mix becomes the
baseline every later level change is compared against.

Method: `tools/mix-corpus/render.py /tmp/lv 20` (the 20 frozen scorecard grooves, 8-bar loop, offline, RICH), then
`tools/mix-corpus/layers.py /tmp/lv`: integrated loudness per stem (BS.1770 K-weighted, gated), relative to the drums
stem. The kick is read as the drums stem below 150 Hz.

| layer | vs drums (median) | middle half of the grooves | vs the mix |
|---|---|---|---|
| drums | 0 | — | -11.4 |
| kick (drums < 150 Hz) | -1.3 | -2.0 .. -1.0 | -13.1 |
| bass | -3.5 | -4.3 .. -1.0 | -14.8 |
| hook | -3.7 | -5.5 .. -1.7 | -15.2 |
| chords | -6.2 | -7.7 .. -3.7 | -18.2 |
| strings | -7.0 | -9.5 .. -4.7 | -18.2 |
| perc | -7.7 | -10.3 .. -6.0 | -19.7 |
| guitar | -12.0 | -13.0 .. -10.0 | -22.6 |
| vocals | not dealt in these grooves | | |

Mix loudness median -10.4 LUFS. Inside the drums the rule stays: snare ~9.5 dB, clap ~9 dB under the kick (41-drums.js).

Read it as: drums and kick on top, bass and hook about 3.5 dB under, chords and strings about 6-7 dB under, perc about
8 dB under, guitar about 12 dB under. The spread per layer is 3-5 dB between grooves (different sounds, densities and
deals); the bass's spread (-4.3 .. -1.0) is the widest.

Caveats: stems are dry (no shared reverb, echo or pump), so pads (chords, strings) read slightly louder here than they
feel in the mix, and the bass/kick a touch steadier. The frozen fixtures carry no world, so there is no LIVE / ITALO /
FRENCH split yet (a fresh-groove render can add it). One 8-bar PEAK-ish loop per groove, not whole songs.

Use: a level change to a layer is re-measured with these two tools; a layer leaving its middle-half band is flagged in
the commit. These are the baseline, not targets from records; turning any row into a target is Wim's ear.

## Reference levels from outside (2026-12-23, Wim: "find reference volumes for mixing per layer online")

**Re-measured first** (v2.104, same tools, same 20 grooves), because the table above is from v2.018:

| layer | vs drums | was (v2.018) | vs kick |
|---|---|---|---|
| kick (drums < 150 Hz) | -1.3 | -1.3 | 0 |
| bass | -3.4 | -3.5 | -2.1 |
| hook | -3.9 | -3.7 | -2.6 |
| chords | -6.1 | -6.2 | -4.8 |
| strings | -7.1 | -7.0 | -5.8 |
| perc | -7.8 | -7.7 | -6.5 |
| guitar | -10.2 | -12.0 | -8.9 |

"vs kick" = the difference of the two medians, because the guides count from the kick.

**What the guides say, dB relative to the kick**

| layer | [A] | [B] | [C] peaks | [D] | reference band (our summary) | Groove now | reads as |
|---|---|---|---|---|---|---|---|
| bass | -3 to -6 | -3 | -2 to -4 | -1 to -3 | -1 to -6 | -2.1 | inside; see the records below |
| hook / lead | - | -6 | -1 to -3 | about level | 0 to -6 | -2.6 | inside |
| chords / keys | -6 to -10 | -7 | - | - | -6 to -10 | -4.8 | about 1 dB over |
| guitar | -6 to -10 | -8 | - | - | -6 to -10 | -8.9 | inside, low half |
| strings | -6 to -10 | -11 (pads -14) | pads -10 to -14 | - | -6 to -14 | -5.8 | at the loud edge |
| perc | - | - | - | about -6 | about -6, one source | -6.5 | fits, weak evidence |
| lead vocal | near the top | 0 | -1 to -3 | - | 0 to -3 | not dealt | target for a take |
| snare / clap | -2 to -4 | -4 | -1 to -2 | - | -1 to -4 | ~-9 by our rule | different yardstick, do not act on it |
| hi-hats | -8 to -12 | -7 | -8 to -10 | - | -7 to -12 | not measured apart | to measure |

**What is really measured (stronger evidence than the guides)**

- [E] 64 mixes (8 songs x 8 engineers), loudness against the whole mix: lead vocal -2.7 +/- 1.6 LU, the steadiest of all. Bass -9.5, other
  drums -12.7, kick -13.2, snare -16.8, with spreads of 3-6 LU; the paper finds no significant difference between those four. No genre named.
  The bass figure is inferred: the extracted table has the bass and vocal columns swapped against the paper's own text.
- [F] Our 28 reference records: bass 0.46 of the stem energy against drums 0.40, so the bass is about 0.6 dB OVER the drums. Groove (voiced
  mix, v1.946): 0.25 against 0.58, about 3.7 dB under. Loose (separated stems, energy instead of loudness), but the only source here in our genre.

**What to take from it**

1. No layer is far off. The order (kick, bass, hook, chords, strings, perc, guitar) agrees with the guides, apart from guitar under strings.
2. Bass is the first thing to try: the guides call it fine, our own records say more. SOUND TEN 2 stands.
3. Chords and strings sit at the loud edge. Try chords -1 to -2 dB by ear before raising anything else in the middle.
4. SOUND TEN 4 (guitar +3 dB) was written at -12.0. The guitar has come up 1.8 dB since, so +1 to +2 dB is a fairer test.
5. A sung lead vocal: aim for about 3 LU under the whole mix.

**How far to trust it.** [A]-[D] are rules of thumb: none shows how it got its numbers, and none is about disco. Only [C] says it means peaks;
Groove's figures are loudness (LUFS), so differences under ~3 dB mean little. No published per-layer levels for disco or house turned up; a
disco mixing walkthrough that was checked gives EQ and panning only. These are references, not targets: Wim's ear decides, one A/B at a time.

Sources (read 2026-12-23):
- [A] https://blog.aubiomix.com/blog/how-to-balance-levels-in-a-mix-like-a-pro
- [B] https://thesonicsecrets.com/mixing/mix-levels/ (a pop starting balance)
- [C] https://pointprimerecordings.com/blog/volume-balancing-cheat-sheet/ (peaks, kick at -10 dB)
- [D] https://stealifysounds.com/blogs/news/in-depth-mixdown-levels-for-edm (search excerpt only; absolute ranges turned into offsets by us)
- [E] De Man et al., ISMIR 2014, https://archives.ismir.net/ismir2014/paper/000293.pdf
- [F] `docs/mix-corpus-2026-12-18.md`

**Trap (2026-12-23):** `render.py` is not repeatable for the bass: the worklet starts each note's phase with its own `Math.random`, so one groove's bass
stem moves up to 2.5 LU between two renders of the SAME build (sd up to 1.0 over five). Compare medians of 20 grooves, or put a seeded `Math.random` in front of
`class BassStrings` in both builds' dist (then two builds agree within 0.1-0.3).
