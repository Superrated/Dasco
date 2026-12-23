# How well does HUM IT read a hum?

    python3 build.py
    pip install soundfile librosa
    python3 tools/hum-bench/gen.py /tmp/hums                      # 39 generated hums with known notes
    python3 tools/hum-bench/bench.py /tmp/hums [folder of wavs]   # HB=-v prints the notes

Generated: 13 kinds (flat, late phone, soft and noisy, wide vibrato, quick, low, high) x 3 takes. Score = found and extra notes
against the known ones (0 to 100). Real hums: every 16th against librosa's pyin (a slower, better pitch tracker).
The real hums used on 2026-12-23 are 24 people from MLEndDatasets/HumsAndWhistles (GitHub; no licence file, so no audio here).

| | old ear | v2.102 |
|---|---|---|
| generated, right on the 16th | 69 | 98 |
| late phone (130 ms) | 11 | 100 |
| 24 real people, 16ths read right / wrong note | 83 % / 5 % | 87 % / 2 % |
