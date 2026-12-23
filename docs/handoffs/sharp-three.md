# SHARP THREE — the three sharpest sounds that are not FM (lane file, 2026-12-23)

Wim said yes to PIZZICATO, FUNK CLAV and CLAV PHASE after picking the softer FM strings blind.

**His ear** (`docs/listening/chat-2026-12-23-sharp-three.txt`): PIZZICATO won 2026-12-23 (the flag `PIZZ_OLD` and the old path can go, together with the clavs' outcome);
FUNK CLAV sent, not answered yet; CLAV PHASE after that.

**State:** built, on main, new side on. Waits for his ear, blind MP3 pairs in the chat, one at a time, in this order:
`sharp-pizz-f160`, `sharp-funkclav-f175`, `sharp-clavphase-f135`. Flags `PIZZ_OLD` (45-sounds.js), `CLAVHK_OLD` (42-voices.js), reset by
`tnResetAB()`. A win: the flag and the old path go. A loss: the old path becomes the only one.

**Measured** solo on three fresh grooves (f166 f173 f159), share of the sound at 2-5 kHz, was -> now (level within 0.6 dB):

| sound | was | now | what changed |
|---|---|---|---|
| PIZZICATO | 40 % | 11 % | the filter follows the note (3.5x) and opens on the pluck; a short triangle body sounds the pitch |
| FUNK CLAV | 24 % | 14 % | drive 3.2 -> 1.4, wah peak 2.6 -> 1.9 kHz, the dry path without its fizz, wah after the amp |
| CLAV PHASE | 19 % | 10 % | drive 3.2 -> 1.4, a resonant low-pass that opens on every note (it had no filter) |

For scale: harp, spiccato and marimba sit at 0-4 %, NU PLUCK at 6 %.

**Trap:** these shares depend on the notes. The first ruler (one dealt groove, `tools/metrics/patch-audit`) gave CLAV PHASE 30 % in one run and 5 % in
the next, because the dealt line differed. Compare on the same saved grooves, and never a render without checking its level (a groove that did
not load measures as a perfectly steady nothing).
