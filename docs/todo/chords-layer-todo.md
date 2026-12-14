# Chords layer to-do

## Clash / duplication
- [x] Unify VOICE slider, VOICING chip, TOP line, editor VOICING into one concept/place (v1.689 REGISTER vs VOICING)
- [x] RHYTHM cards vs editor figures: one system (names aligned v1.692)
- [x] Sound family -> comping library link made visible (v1.691)

## Logical placement
- [x] Progression + rhythm + voicing together (editor: figures + VOICING + SOUND; progression cards separate)
- [x] Key features out of MORE (editor footer)

## Missing disco / disco house
- [x] Parallel stab easy access (editor VOICING cycle v1.680)
- [x] Filter house piano (HOUSE PIANO sound + HOUSE figure/progression)
- [x] Long pad (figure v1.683)
- [x] Call-rest comping (figure v1.681)
- [x] Top-note line editor (TOP ARCH/RISE/FALL/WAVE in VOICING cycle)
- [x] Funky progression cards (v1.690 FUNKY KEYS/CLAV STRUT/HOUSE PIANO)
- [x] Band B (v1.791): Professor Rhodes speaks the chords hints and the theory bites, in his own voice
- [x] v1.828 DONE (with the verified per-block targets, see HANDOFF) — Package D Batch 1 (Claude): progression steering — vibePick weights to the per-world corpus cycle mix (pooled: 2-chord 38% / vamp 21% / 3-chord 18% / 4-chord 14% of cycles; garage hardest on oscillation at 62% one-progression) and harmonic-rhythm hold rates per world (spans 78% 1-bar / 16% 2-bar; ~35% of bars hold-continuations). Dealer only, new deals; measured before/after per world in the corpus's terms; TODAY items in the same commit. Spec: docs/packages/package-d-progression-chords.md. Owner: Claude.
- [ ] Package D Batch 1c (Claude): harmony phase 2 re-judged against the corpus distribution — the distinct-progressions count is NOT a gate (pop metric; Nobile/Doll/Richards vs Faraldo/Spicer in the spec). Protocol: per-world renders, >=100 in-world grooves per card, pass = deals >=2/50 in-world; safety gates (clash/rub/worst) unchanged. Change set: chords 19 bVI7 / 20 V7b9 / 21 III9 appended, cards SLIDE HOME / HARMONIC TURN / PULL TO SIX, shuttle x1.25 -> x1.0, V7b9 in house-minor from the start; TODAY items appended fresh. Land it or formally reject it in HANDOFF with the numbers. Owner: Claude.
- [ ] Package D Batch 2 (Claude): keys alignment — STEP 0 first: measure KEYS_LIB as written vs as dealt vs as played and find where hits/step-0 anchors are lost (lead-avoidance is the suspect, not the verdict); the fix follows the finding. Then single-note comping (Dasco 2.8% of keys groups vs corpus 35.9%; arp worlds first, corpus 54-70%), step-0 anchoring (13.9% of bars -> toward 62.2%), keys density median 2 -> toward 4 groups/bar. Playback-path changes behind a flag + TODAY items. Owner: Claude.
- [ ] Package D Batch 3 (Claude) — NOTE v1.826: the chank voicing-size target is disputed (comping guitar plays 3-note chords 34%, see docs/package-d-verification.md); keep register + RING. Chords sound shape — keys gate-length variation (kill the fixed 0.25-beat gate; populate the 0.5-1 beat band, 2.2% -> toward 18.6% of groups); chank voicings smaller + lower (size-3 39.3% -> toward ~21%, register median 68 -> toward 62; DENSITY UNTOUCHED — 6 groups/bar both sides, settled); chank RING sustaining >=1 beat (0.0% -> toward corpus 5.0%). Flags + TODAY items on all three. Interplay: sequence against Package A's register memo (same written-high fact) — flag in HANDOFF, never land both unsequenced. Owner: Claude.
