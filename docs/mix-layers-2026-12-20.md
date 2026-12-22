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
