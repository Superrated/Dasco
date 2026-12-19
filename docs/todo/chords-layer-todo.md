# Chords layer to-do

- [ ] 2026-12-19 CHORDS BATCH 2 (Wim: go ahead on 1-5, mind the processing power; 6 parked in song mode): single-note comping, anchor the bar, density, a bed sound under the stabs, Rhodes bark + piano pedal. Plan and stages: `docs/handoffs/chords-batch2.md`. Stage A done (2026-12-19): the anchor is lost in the deal (keys fit score's bass-overlap term) and to the glue pushes, density to `balance()` thinning and the 2-in-4 beds; lead avoidance is only 7-10 % of stab hits; single notes are never written. Stage B on beta v1.975: beds per world, the bar anchor, keys density, single notes, each behind its flag (`KBED_OLD`, `KANCHOR_OFF`, `KDENS_OFF`, `KONE_OFF`), 4 TODAY items; numbers in the lane file. Next: Wim's ear, then stage C (the bed sound).
- [x] v1.974 (beta): the chord names on the roll are the chord buttons (CHORDS row gone, `CHORD_ROW`); FILTER LFO per part (v1.972-v1.974, PER CHORD speed).

- [x] main v1.964: KEYS ABOVE THE GUITAR shipped (`KEYSUP_OFF` deleted; Wim LIVE strong, ITALO slight for as before).

- [ ] 2026-12-19 beta v1.958, THE GLUE (`docs/handoffs/glue.md`): every keys deal holds two cards that hold a chord (`bedStep`, `BED_OFF`); the keys land the lines into bars 2 and 3 with the guitar as a shared push (`PUSH_OFF`, the talk map's push track); a keys card no longer deals its own PUSH. 200 deals: keys sounding 31 -> 55 % (records 59). TODAY `glue-push-*`. Waits for Wim's ear. FOUND: one seeded deal (7000, LIVE) applied a keys card whose pattern was empty; not chased.

- [x] v1.930 (beta, Wim's ear 2026-12-18: won 5 of 5, 1 strong, all switches stay on): THE LAYERS AGREE (align-to-corpus stage E, `00c-harmony.js`, `HARM_OLD`, `HARM_ONLY`): the Sound World picks the band's chord colour (the keys card asked the pack's world tag: the per-world weights never ran, 40% of grooves got the rootless 9th), dominants soften per world (`HARM.dom`: LIVE sus, ITALO / BOOGIE six), a rootless keys voicing plays the root in place of its 5th, strings hold the triad in a triad groove. HOUSE not steered. Same 200 cards: 7th in 56% -> 46% of half bars (records 45%), tritones 2.8 -> 1.6% (1.3%), keys root 19-21% -> 25-29%. TODAY `harm-*` (5). Open: LIVE / BOOGIE now under the records' 7ths, ITALO keys root 29% (39%), strings / hook / bass still read the full chord. `docs/listening/scoreboard-2026-12-18-stage-e.md`.
- [x] v1.928 (beta): THE PART SPREAD (align-to-corpus stage D, `00b-spread.js`, `SPREAD_OLD`): the keys' top note walks a line over the four bars (`SPREAD.keys.line`; a card's own TOP LINE or written inversion wins), the voicing opens (drop 2), floor E3, ceiling G5 with the guitar on, up to 7 semitones over the hook's middle note. Range 10 -> 17 semitones (records 18). Open: keys and guitar centres are not further apart (2.8, records 6.5). Wim's ear 2026-12-18: the same on `spread-keys-r23`, the spread slightly on `spread-band-r21`: stays on. Same day: ON THE BEAT (stage C) switched off, `CARDC_OLD` true by default (own rhythm 4 of 5).
- [ ] v1.917 (beta; v1.916 first; v1.930: the world's default under stage E, `HARM.dom`): DOMINANT CHORDS SOFTENED, in-scale in all six scales, (`DOMSOFT`, off by default): 'six' = no 7th, 'sus' = 9sus4, on the scale-made dominants and the borrowed IV9 / IV13 / major V9. Lab: cross-part tritones 2.7-3.8% -> 0.9-1.6% / 0.8-1.3%. TODAY `dom-six-*`, `dom-sus-*` (italo, house, live). Waits for Wim's ear; then a default per world. Next in the lane (`docs/handoffs/chords.md`): the world picks the colour, every part reads it, ITALO's major V.

- [x] v1.865: Wim rated both items (colours IN KEY slight, passing NO PASSING strong, 2026-12-15) — the COLOUR_OLD and KPASS_OLD old paths are deleted; the shipped behaviour is the only path. Both TODAY items stay on the sheet.
- [x] v1.859: chord colours rebuilt from the chord's own 3rd/7th, snapped into scale (COLOUR_OLD, TODAY chord-colours-inkey); keys-only passing chord retired by default (KPASS_OLD, TODAY keys-passing-chord — Wim's ear rules).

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
- [x] v1.832 DONE — Package D Batch 3 (= chords run Batch 4): chords sound shape, built by Knipoog from Claude's spec + the 2026-12-14 register measurement. Keys gate-length variation (KEYS_GATE_OLD; fixed 0.25-beat gate gains a 0.5-1 beat band, 3.9% -> 18.4% of groups, corpus 18.6%); chank register lower only (GTR_REG_OLD; gtrFrag band -5, median 67 -> 63 = corpus comping median) — the voicing-SIZE half is VOID per the register measurement (comping size-3 is 33.3% on the records vs Dasco 39.3%; Claude's dispute was right, no size change built); chank RING sustaining (GTR_RING_OLD; >=1-beat groups 0.0% -> 1.9% pooled, 21-24% on RING-card deals, toward corpus ~5%; DENSITY UNTOUCHED). TODAY items kgate-band (paris 5011) / greg-lower (rink 5010) / gring-ring (paris 5009); queue 63->66 items, rated 52->55. Old paths kept behind the flags until Wim rates the three items. See HANDOFF v1.832.

## Editor (v1.840, Wim 2026-12-14: "chords editor, do your thing")
- [x] Chords type on a keypad like the bass: ACCENT · MID · GHOST keys, ⌫ BACK · — REST · ▸ HOLD · NEXT ⏭ (HOLD makes a stab longer). Picture: each stab as one block from its lowest to highest voiced note, as long as it rings, as bright as it is loud, under the bar's chord name. Bar jobs SAME · PUSH (a 16th early, bar-1 stab onto the bar before) · FILL, DICE (8-rhythm book) · MIRROR · VOICING in place. Full grid + LIVE pads behind ⋯.
- [x] A copied 2-bar chord card repeats over 4 bars (bars 3-4 came out silent); the keypad opens it written out.
- [ ] Wim to assess on the phone.

- [x] v1.844 short stabs draw at least 7px wide; voicing says plain words (SMOOTH, SLIDING, TOP ARCHES/RISES/FALLS/WAVES) and each tap explains itself.

- v1.848 chord cards scored under their own chords + progFit against the bass/hook/strings on the groove (PROGFIT_OFF A/B, TODAY progfit-*). The two-KEEP-cards point is CLOSED in v1.856: the dealFit v1.460 rule is capped at one keeper (KEEP2_OLD restores two); seeded 300/300 deals now carry exactly 1.

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER: the keys' push and LIFT play only when the keys own the phrase end (a keys card with a LIFT is a candidate owner); otherwise bar 4 is bar 2 again. The band hit is out of the groove. `PHRASE_OWN_OLD` = before. Lab: the keys loop over 1.9 bars now (was 4.3, records 4.8): stage B.
- [x] 2026-12-18 beta v1.925, EIGHT BARS (`50a2-eight-bars.js`, `EIGHT_OLD`, align-to-corpus stage B): the keys' stabs change one start in two of bars 2, 3, 6, 7 (a moved or added stab prefers the beat, never a 16th beside another stab). Pads are not touched. Loop length 1.9 -> 4.4 bars (records 4.8). Waiting for Wim's ear (TODAY, group EIGHT BARS).
- [x] 2026-12-18 beta v1.926, ON THE BEAT (`22-pattern-libraries.js`, `CARDC_OLD`, align-to-corpus stage C): new keys rhythms that state the beat in `KEYS_BEAT` (EP 10, piano 9, clav 6, brass 5; indexes 4000 + i), four held chords that hold on the one, a per-world lean in the deal (HOUSE not leaned), and v1.477's forced off-beat cards down to one in four. Keys on the beat / "and" 37 / 45 -> 50 / 34 (records 51 / 30). Open: the CHORD RHYTHM sheet does not list the new rhythms yet (no-scroll check first). Waiting for Wim's ear (TODAY, group ON THE BEAT).
- [x] 2026-12-18 beta v1.951, RECORD FIT KEYS UP (`KEYSUP_OFF`, `KEYSUP.floor` 00b-spread.js): no keys chord note under C4, the keys sit above the guitar (middle D4 -> F#4); not HOUSE. TODAY keysup-f10-live, keysup-f17-italo. Longer stabs tried and dropped (rang over chord changes).
- v1.960 THE LOCK PASS (24b-talk.js lockPat): keys notes move a 16th onto guitar / hook starts and hold up to the next part's entry; a moved chord may voice one chord tone more or less. LOCKPASS_OFF, TODAY lock-*.
