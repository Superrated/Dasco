#!/usr/bin/env python3
"""Convert render.py / render-node.js output ({grooves:[{i,cards,meta,ev,t0,d}]})
into the bf.py JSONL record format that ~/workspace/bf-data/analyze.py consumes:
{ev:[[partIdx, stepFloat, midi, durSteps]], sc:[pcs], root, d}.

Steps stay fractional (the analyzer's drum_off_ms reads the fractional part);
durations are len/d unclamped, exactly as recorded. The same converter is
applied to the Chromium reference runs and the Node run, so any conversion
choice affects all sides equally.

usage: convert.py <render.json> <out.jsonl>
"""
import json, sys

PARTS = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr']
SCALES = {
    'aeolian': [0, 2, 3, 5, 7, 8, 10],
    'dorian': [0, 2, 3, 5, 7, 9, 10],
    'phrygian': [0, 1, 3, 5, 7, 8, 10],
    'harmonic': [0, 2, 3, 5, 7, 8, 11],
    'mixolydian': [0, 2, 4, 5, 7, 9, 10],
    'ionian': [0, 2, 4, 5, 7, 9, 11],
}

src = json.load(open(sys.argv[1]))
out = open(sys.argv[2], 'w')
for g in src['grooves']:
    t0, d = g['t0'], g['d']
    ev = []
    for part, t, midi, ln, vel in g['ev']:
        ev.append([PARTS.index(part), (t - t0) / d, midi, ln / d])
    meta = g['meta']
    sc = [(pc + meta['key']) % 12 for pc in SCALES[meta['scale']]]
    rec = {'ev': ev, 'sc': sc, 'root': meta['key'], 'd': d, 'cards': g['cards']}
    out.write(json.dumps(rec) + '\n')
out.close()
print(f"{len(src['grooves'])} records -> {sys.argv[2]}")
