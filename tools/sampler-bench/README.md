# Sampler bench (2026-12-23)
Puts records through SAMPLE IT and measures what comes out. Works in `/tmp/rec` (make it first; `out/` and `set/` appear there).
Real free records: https://github.com/librosa/data (`audio/*.hq.ogg`), converted to `/tmp/rec/<name>.wav`; `gen.py` makes a disco record with known tempo, tuning and bar lines.

- `tempo_set.py` then `node cuts.mjs`: 85 records with a known tempo; is the tempo right, does a cut start on beat 1 (old: 55 cuts, 48 records refused; v2.095: about 128 of 149, 8 refused).
- `fit.mjs`: how well each key shift fits (needs `<name>_m.wav`, mono 32 kHz).
- `python3 bench.py disco,indie basic|cards [card numbers] [bars]`: records the loop in real time; `lev.py` = loudness of every flip card against the clean loop;
  `notes_and_timing.py` = notes in key, cents off, where the kick lands.
- `node cards.mjs`: how well every flip card sits on the chords, old chops against new.
- `mkdir -p /tmp/rec/real; python3 dig.py 0,1,2 5`: real digs with the app itself, 5 per crate (needs archive.org and *.archive.org open). 2026-12-23: 117 digs, none failed; tempo as the referee on every loop with a clear pulse.
