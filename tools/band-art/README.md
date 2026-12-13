# Band + icon artwork — how to edit it later

Every picture lives in the app as a data URI on a hidden `<img>` in
`src/shell.html`. To change one: slice the new art to the size below, then run

    python3 tools/band-art/swap-art.py <img-id> <file.webp>

It replaces the data URI and rebuilds. Then run
`python tests/run.py layer_sheet band_batch_b` and eyeball the LAYERS sheet.

## In the app now

The exact embedded files also live in the assistant's workspace archive,
`~/workspace/dasco-band-6f/strips/` (git cannot take the .webp binaries
through the push tool, so they are not duplicated here).

| img id | shows as | file | size |
|---|---|---|---|
| bandsrc-bass | Sergeant Groove (BASS) | band-bass-6f.webp | 768x128, 6 frames |
| bandsrc-drums | Otto (DRUMS) | band-drums-6f.webp | 768x128, 6 frames |
| bandsrc-keys | Professor Rhodes (CHORDS) | band-keys-6f.webp | 768x128, 6 frames |
| bandsrc-chank | Foxy (GUITAR) | band-chank-6f.webp | 768x128, 6 frames |
| bandsrc-perc | Mambo (PERC) | band-perc-6f.webp | 768x128, 6 frames |
| bandsrc-lead | Lola (HOOK) | band-lead-6f.webp | 768x128, 6 frames |
| bandsrc-hstr | Odette (STRINGS) | band-hstr-6f.webp | 768x128, 6 frames |
| tilesrc-style | disco ball (STYLE tile) | tile-style.webp | 128x128 |
| tilesrc-vox | microphone (VOCALS tile) | tile-vox.webp | 128x128 |
| tilesrc-sample | vinyl (SAMPLE IT tile) | tile-sample.webp | 128x128 |
| tilesrc-mix | mixer panel (MIX tile) | tile-mix.webp | 128x128 |

Rules Wim set (2026-12-13): one picture per layer — a face appears only on
its owner's layer; STYLE/MIX/VOCALS/SAMPLE IT carry icons, not faces.
The walk header on STYLE/MIX steps still shows the Sergeant because he is
the one speaking there.

## Making new art

Source sheets, slicers and spares live in the assistant's workspace:
`~/workspace/dasco-band-6f/` — `slice-grid.py` (grid + gap-aware row slicer,
Batch A alpha-key method), `strips/` (every sliced version), and the raw
generated sheets. A bolder/chibier full-band redraw (band-*-v2) was made on
2026-12-13 and REJECTED by Wim ("band members are worse") — it stays in
`strips/` as spares; do not re-embed it without his word. The icons' bolder
v2 art (ball, mic, vinyl) WAS accepted and is what ships.
