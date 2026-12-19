# Plaits DX banks — all 96 patches

Decoded 2026-12-19 from `syx_bank_0..2` in Mutable Instruments Plaits (`plaits/resources.cc`, pichenettes/eurorack, MIT).
Each patch is a packed 128-byte DX7 voice — the exact format of `dx64` in `src/js/44f-patch-data.js` (base64 of the
128 bytes in bank order). To use one: take its 128 bytes from `syx_bank_N` at offset `index*128`, base64 them.

Columns: **in Dasco** = already a `HOOK2` patch; **shortlist** = candidate role for the parked DX curated bank
(see `docs/master-plan.md`). Bass/keys roles need the DX voice pool wired to those parts first; every new patch
needs a level trim and a blind TODAY rating.

| Bank | # | Name | Alg | FB | In Dasco | Shortlist |
|---|---|---|---|---|---|---|
| 0 | 0 | SOLID BASS | 14 | 7 |  | bass |
| 0 | 1 | Mooger Low | 26 | 6 |  | bass |
| 0 | 2 | LeaderTape | 6 | 0 |  |  |
| 0 | 3 | MORHOL TB1 | 2 | 5 |  |  |
| 0 | 4 | BASS    3 | 17 | 7 |  |  |
| 0 | 5 | BILL BASS | 16 | 7 |  |  |
| 0 | 6 | BASS    1 | 16 | 7 |  | bass |
| 0 | 7 | ELEC BASS | 17 | 7 |  | bass |
| 0 | 8 | S.BAS 27.7 | 12 | 5 |  |  |
| 0 | 9 | RESONANCES | 16 | 6 |  |  |
| 0 | 10 | SYN-BASS 2 | 9 | 6 |  | bass |
| 0 | 11 | PRC SYNTH1 | 8 | 5 |  |  |
| 0 | 12 | CROMA 2 | 6 | 3 |  |  |
| 0 | 13 | ANALOG  4 | 12 | 5 |  |  |
| 0 | 14 | ANALOG A | 9 | 7 |  | lead |
| 0 | 15 | ANALOG  6 | 8 | 5 |  |  |
| 0 | 16 | CS 80 | 2 | 3 |  | lead |
| 0 | 17 | INSERT 1 | 7 | 7 |  |  |
| 0 | 18 | SPIRAL | 1 | 7 |  |  |
| 0 | 19 | DX-TROTT | 6 | 7 |  |  |
| 0 | 20 | GASHAUS | 28 | 7 |  |  |
| 0 | 21 | RING DING | 11 | 6 |  |  |
| 0 | 22 | PAPAGAYO | 3 | 0 |  |  |
| 0 | 23 | WINEGLASS | 23 | 5 |  |  |
| 0 | 24 | AMYTAL | 1 | 4 |  |  |
| 0 | 25 | FAIRLIGHT | 18 | 7 |  |  |
| 0 | 26 | *PPG*Vol.1 | 4 | 0 |  |  |
| 0 | 27 | *PPG*Vol.2 | 3 | 3 |  |  |
| 0 | 28 | *Fairl. 3 | 16 | 7 |  |  |
| 0 | 29 | *Vocoder 2 | 16 | 7 |  |  |
| 0 | 30 | *Sequence | 3 | 2 |  |  |
| 0 | 31 | Bounce 4 | 8 | 6 |  |  |
| 1 | 0 | E.PIANO 1 | 5 | 6 | yes |  |
| 1 | 1 | FENDER 1 | 5 | 6 |  | keys |
| 1 | 2 | WINTRHODES | 6 | 6 |  | keys |
| 1 | 3 | RS-EP C | 5 | 6 |  | keys |
| 1 | 4 | *Mark III | 10 | 0 |  |  |
| 1 | 5 | CLAV-E.PNO | 9 | 7 |  | keys |
| 1 | 6 | SYN-CLAV | 17 | 4 |  |  |
| 1 | 7 | CLAVINET | 3 | 5 | yes |  |
| 1 | 8 | PIANO   5 | 3 | 6 |  |  |
| 1 | 9 | GRD PIANO1 | 11 | 5 |  |  |
| 1 | 10 | STEINWAY | 3 | 4 |  |  |
| 1 | 11 | GUIT ACOUS | 15 | 5 |  |  |
| 1 | 12 | SITAR | 8 | 0 |  |  |
| 1 | 13 | KOTO | 2 | 7 |  |  |
| 1 | 14 | HARPSICH 1 | 5 | 1 |  |  |
| 1 | 15 | CLAV    3 | 4 | 0 | yes |  |
| 1 | 16 | XYLOPHONE | 7 | 0 |  |  |
| 1 | 17 | MARIMBA | 7 | 7 |  | mallet |
| 1 | 18 | VIBE    1 | 23 | 5 |  | mallet |
| 1 | 19 | GLOKENSPL | 7 | 7 |  |  |
| 1 | 20 | BELL C | 7 | 7 |  | mallet |
| 1 | 21 | BELLS | 27 | 5 |  |  |
| 1 | 22 | TUB BELLS | 5 | 7 |  | mallet |
| 1 | 23 | GONG    2 | 17 | 7 |  |  |
| 1 | 24 | KETTLE 6 | 16 | 7 |  |  |
| 1 | 25 | MID DRM 3 | 6 | 3 |  |  |
| 1 | 26 | ORI DRUM 1 | 4 | 7 |  |  |
| 1 | 27 | WOOD 6 | 6 | 6 |  |  |
| 1 | 28 | LATN DRM 4 | 7 | 7 |  |  |
| 1 | 29 | CIMBAL | 3 | 7 |  |  |
| 1 | 30 | SYNDM 25.8 | 28 | 7 |  |  |
| 1 | 31 | B.DRM-SNAR | 3 | 7 |  |  |
| 2 | 0 | CLICK 124 | 24 | 0 |  |  |
| 2 | 1 | *Hammond 1 | 30 | 0 | yes |  |
| 2 | 2 | E.ORGAN 3 | 29 | 0 |  | organ |
| 2 | 3 | 60-S ORGAN | 29 | 6 |  | organ |
| 2 | 4 | OPTIC 28 | 28 | 6 |  |  |
| 2 | 5 | PIPES   1 | 19 | 7 |  |  |
| 2 | 6 | PIPES   3 | 25 | 3 |  |  |
| 2 | 7 | PIPES   2 | 25 | 3 |  |  |
| 2 | 8 | JX-33-P | 1 | 7 |  |  |
| 2 | 9 | SOUNDTRACK | 2 | 7 |  |  |
| 2 | 10 | ICE PAD  2 | 3 | 6 |  | pad/strings |
| 2 | 11 | M1 PADS | 28 | 2 |  | pad/strings |
| 2 | 12 | CARLOS   2 | 3 | 7 |  |  |
| 2 | 13 | SOFT TOUCH | 31 | 5 |  |  |
| 2 | 14 | *Planets | 5 | 4 |  |  |
| 2 | 15 | CIRRUS | 5 | 0 |  |  |
| 2 | 16 | ENTRIX | 5 | 4 |  |  |
| 2 | 17 | MAL POLY | 5 | 5 |  |  |
| 2 | 18 | Textures 6 | 5 | 3 |  |  |
| 2 | 19 | Etherial5a | 5 | 6 |  |  |
| 2 | 20 | 'Airy' | 16 | 7 |  |  |
| 2 | 21 | BORON A | 21 | 6 |  |  |
| 2 | 22 | VANGELIS 1 | 5 | 7 |  |  |
| 2 | 23 | STRINGS C | 9 | 6 |  |  |
| 2 | 24 | STRINGS 3 | 15 | 7 |  | pad/strings |
| 2 | 25 | STRINGS 2 | 2 | 7 | yes |  |
| 2 | 26 | STRINGS 7 | 2 | 7 |  | pad/strings |
| 2 | 27 | FULL STRIN | 2 | 7 | yes |  |
| 2 | 28 | SYN-ORCH | 2 | 7 |  | pad/strings |
| 2 | 29 | BRASS   1 | 22 | 7 | yes |  |
| 2 | 30 | BRASS 6 BC | 22 | 7 |  | brass |
| 2 | 31 | BR TRUMPET | 18 | 7 | yes |  |
