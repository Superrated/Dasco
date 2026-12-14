# Band + icon artwork — how to edit it later

Every picture lives in the app as a data URI on a hidden `<img>` in
`src/shell.html`. To change one: slice the new art to the size below, then run

    python3 tools/band-art/swap-art.py <img-id> <file.webp>

It replaces the data URI and rebuilds. Then run
`python tests/run.py layer_sheet band_batch_b` and eyeball the LAYERS sheet.

## In the app now

The exact embedded files also live in the assistant's workspace archive,
`~/workspace/dasco-band-c/strips/` (git cannot take the .webp binaries
through the push tool, so they are not duplicated here).

| img id | shows as | file | size |
|---|---|---|---|
| bandsrc-bass | Sergeant Groove (BASS) | band2-bass.webp | 768x128, 6 frames |
| bandsrc-drums | Otto (DRUMS) | band2-drums.webp | 768x128, 6 frames |
| bandsrc-keys | Professor Rhodes (CHORDS) | band2-keys.webp | 768x128, 6 frames |
| bandsrc-chank | Foxy (GUITAR) | band2-chank.webp | 768x128, 6 frames |
| bandsrc-perc | Mambo (PERC) | band2-perc.webp | 768x128, 6 frames |
| bandsrc-lead | Lola (HOOK) | band2-lead.webp | 768x128, 6 frames |
| bandsrc-hstr | Odette (STRINGS) | band2-hstr.webp | 768x128, 6 frames |
| bandx-bass | Sergeant expressions | band2x-bass.webp | 384x128, 3 frames |
| bandx-drums | Otto expressions | band2x-drums.webp | 384x128, 3 frames |
| bandx-keys | Rhodes expressions | band2x-keys.webp | 384x128, 3 frames |
| bandx-chank | Foxy expressions | band2x-chank.webp | 384x128, 3 frames |
| bandx-perc | Mambo expressions | band2x-perc.webp | 384x128, 3 frames |
| bandx-lead | Lola expressions | band2x-lead.webp | 384x128, 3 frames |
| bandx-hstr | Odette expressions | band2x-hstr.webp | 384x128, 3 frames |

Expression frames are happy / wince / sleepy, swapped in by headFace() in
05-band.js at the Batch B reaction moments (a card earning a star, a clash
shake, the 45 s nod-off).

## The stage (welcome + finish screens)

The stage scene is NOT embedded: `stage-plate.webp` (896x504, the empty
stage) and `stage-<part>.webp` (1152x192, 6 full-body frames each) are
separate files beside index.html, precached by the service worker.
buildStage() in 05-band.js composes them; each member animates on their
own tempo-derived numbers. Sources and slicers: `~/workspace/dasco-band-c/`
(full-body sheets + slice-fullbody.py, stage-strips/).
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
