# SHARP THREE — the three sharpest sounds that are not FM (lane file, 2026-12-23)

Wim said yes to PIZZICATO, FUNK CLAV and CLAV PHASE after picking the softer FM strings blind.

**DONE, 2026-12-23.** Wim judged all three blind in the chat (`docs/listening/chat-2026-12-23-sharp-three.txt`): PIZZICATO the new one, FUNK CLAV and
CLAV PHASE in between the old and the first new one. Permanent; the flags, the old paths and the TODAY items are gone.

**Measured** solo on fresh grooves (f166 f173 f159, the clavs also f175 / f135), share of the sound at 2-5 kHz, was -> now (level within 0.6 dB):

| sound | was | now | what changed |
|---|---|---|---|
| PIZZICATO | 40 % | 11 % | the filter follows the note (3.5x) and opens on the pluck; a short triangle body sounds the pitch |
| FUNK CLAV | 28 % | 19 % | drive 3.2 -> 1.7, wah peak 2.6 -> 2.05 kHz, the dry path without its fizz, wah after the amp |
| CLAV PHASE | 29 % | 23 % | drive 3.2 -> 1.9, a resonant low-pass that opens on every note (it had no filter); the first try was 16 % |

For scale: harp, spiccato and marimba sit at 0-4 %, NU PLUCK at 6 %.

**Trap:** these shares depend on the notes. The first ruler (one dealt groove, `tools/metrics/patch-audit`) gave CLAV PHASE 30 % in one run and 5 % in
the next, because the dealt line differed. Compare on the same saved grooves, and never a render without checking its level (a groove that did
not load measures as a perfectly steady nothing).
