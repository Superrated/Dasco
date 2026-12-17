# Groove lab

Deal and measure grooves in Node, no browser: about 0.25 s per groove, deterministic per seed (a groove depends only
on its seed; dealing twice gives byte-identical notes).

    node tools/lab/deal.mjs --n=1000 [--seed0=1000] [--pre='FLAG_OLD=true'] > /tmp/deal.json

`deal.mjs` deals like a user (random Sound World and pack, a random card of the dealt four per layer), plans 8 bars
note-for-note with `PLAN_ONLY` and writes one row per note: `[part, step, len (16ths), midi, vel, chord index,
chord pitch classes]`, plus kick/snare/hat hits. `--pre` runs JS before dealing (set a flag for an A/B; use the same
seeds on both sides).

Caveat until the sound engine has its own random numbers: Node planning skips the audio engine's dice, so playback can
differ from the plan by up to ~2 points on string clashes (v1.896 report). Compare Node with Node.

Measurements (Python, standard library only):

| script | measures |
|---|---|
| `coh.py dasco|corpus in.json out.json` | vertical intervals between layers: semitone rubs, minor 9ths, tritones, doubling |
| `tritone.py deal.json` | where the tritones come from: layer pairs, chord-tone status, worst cards |
| `midimix.py dasco|corpus ...` | register lanes, octave crowding, hook on top, hook doubling, out-of-key notes, notes held over chord changes |
| `peak.py MIDI_DIR` | the reference corpus measured on its **peak sections** only (needs the corpus, not in this repo) |
| `dasco_same_ruler.py` | Dasco grooves measured with the corpus analyser's own `metrics()` (`corpus_analyze.py`) |

The reference MIDI corpus is not in the repo (Wim's `Corpus_and_metrics` zip). Results of the 2026-12-17 runs:
`docs/diagnosis-2026-12-17.md`, `docs/premise-faults.md`, `docs/music-guide.md` Part 7.
