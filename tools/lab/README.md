# Groove lab

Deal and measure grooves in Node, no browser: about 0.25 s per groove, deterministic per seed (a groove depends only
on its seed; dealing twice gives byte-identical notes).

    node tools/lab/deal.mjs --n=1000 [--seed0=1000] [--pre='FLAG_OLD=true'] > /tmp/deal.json

`deal.mjs` deals like a user (random Sound World and pack, a random card of the dealt four per layer), plans 8 bars
note-for-note with `PLAN_ONLY` and writes one row per note: `[part, step, len (16ths), midi, vel, chord index,
chord pitch classes]`, plus kick/snare/hat hits. `--pre` runs JS before dealing (set a flag for an A/B; use the same
seeds on both sides).

Node = playback (2026-12-17, ARND finished): `python3 tools/lab/parity.py` plans every frozen groove in Chrome (the
scorecard's voiced plan, twice) and in Node, note for note. 24/24 equal, Chrome repeatable 24/24. Run it after any
change to the voices or the note path: a note decision that reads audio state, or runs only with a ctx / MI, shows
up here first.

Measurements (Python, standard library only):

| script | measures |
|---|---|
| `coh.py dasco|corpus in.json out.json` | vertical intervals between layers: semitone rubs, minor 9ths, tritones, doubling |
| `tritone.py deal.json` | where the tritones come from: layer pairs, chord-tone status, worst cards |
| `midimix.py dasco|corpus ...` | register lanes, octave crowding, hook on top, hook doubling, out-of-key notes, notes held over chord changes |
| `peak.py MIDI_DIR` | the reference corpus measured on its **peak sections** only (needs the corpus, not in this repo) |
| `beforeafter.py before.json after.json` | one table for two deals on the same seeds: per part out-of-key, held over a change (pooled), cross-layer rubs and tritones, grooves changed |
| `strings_held.mjs` (Node) | strings held over a chord change, judged on the chord track by `legal()` (spelled / colour / illegal, turn window apart); deals itself |
| `bass_legal.mjs` (Node) | every bass note judged on the chord track by `legal()`, per class (long / short figure tone / approach / band device / pedal / ghost — the bass pass's gates); deals itself |
| `gtr_legal.mjs` (Node) | every guitar tone judged on the chord track by `legal()`, per class (chop / ring / pop / line note / band devices), attack and ring; deals itself |
| `parity.py` | Node plan vs Chrome playback on the frozen grooves (needs `python3 build.py` and Chrome) |
| `dasco_same_ruler.py` | Dasco grooves measured with the corpus analyser's own `metrics()` (`corpus_analyze.py`) |

The reference MIDI corpus is not in the repo (Wim's `Corpus_and_metrics` zip). Results of the 2026-12-17 runs:
`docs/diagnosis-2026-12-17.md`, `docs/premise-faults.md`, `docs/music-guide.md` Part 7.
