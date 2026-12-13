# Drums UI + sound editing

## Phase 1 UI
- [x] Editor lanes clear, busy audit browser
- [x] Plain labels, group order (v1.700)

## Phase 2 sound editing (max 2 params per sound)
- [x] Kick: KICK PITCH + PUNCH
- [x] Snare/clap: level + clap tone/length
- [x] Hats: level + open hats
- [ ] Perc: tone + decay

## Phase 3 verify
- [ ] Browser editor

## Open: four-on-the-floor share is far above the corpus target
- [ ] Measured on v1.783 (200 seeded deals per world): share of dealt drum-card bars that are four-on-the-floor: live 68% (target 30%), cosmic 55% (target 22%), italo 86% (target 85%, fine). Single cards: live 56%, cosmic 29%. The kernel pick (v1.778) is too weak and the best-scored pick pushes it back up. Test `drum_weights_match_the_records` fails on this. A taste call for Wim before changing.
