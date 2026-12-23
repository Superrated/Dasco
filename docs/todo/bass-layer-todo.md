# Bass layer to-do (to 9/10)
- [x] 2026-12-23, KEYS SAY SAME (Wim): in the bass, hook and strings writers a key that plays the same note as another dims and says SAME (a sus chord's second 4 did; now also the 7 of a chord with a 6, and of a plain triad); a chord's own 6 lights gold. Test `keys_say_same` reads all 19 chords.
- [x] 2026-12-23 main v2.102, HUM IT (Wim): one big HUM button, tools after a take; the ear rewritten (`humNotes`: late phone, flat singing, soft hums, vibrato, quick notes, half steps; `tools/hum-bench/`: 69 -> 98 of 100 on generated hums); takes 2 and 3 are recorded whole (the recorder stopped at 12 s); EDIT opens the hum, not the old card
- [x] 2026-12-23 beta v2.072, ROOM FOR THE NOTES (Wim): OVER CHORDS off the tweak page (switch stays on the CHORDS cards), LFO on MIX, FLOURISH in the menu
- [x] 2026-12-23 beta v2.071, REAL DECAY (Wim): DECAY is an envelope (left closes the channel and the sub, right rings on in the engine, `bsDec`); note length is LENGTH, beside it on MAIN

- [x] 2026-12-20 beta v1.998, COPY STAYS A CARD (`ownCopy`, `ownHeld`, `COPYCARD_OLD`): an unedited editor copy keeps the band's play-time passes and pedal bars (copy = card 0/15 -> 13/15 on the test cards); the first edit makes it yours. Left: 1-4 notes at step-14 approaches by pedal bars / phrase ends on a few ONE-NOTE PUMP cards.
- [ ] 2026-12-19 beta v1.958, THE GLUE piece 3, THE BASS HOLDS LONGER (`bassHold`, `BASS_HOLD`, `BASSHOLD_OFF`): a dealt note before a gap of 1 16th (HOUSE 2) holds into the next, never across a bar line or split, never an approach/ghost/dead note, written line or HOUSE BOUNCE; 8th pumps follow ITALO AIR's rule in every world (moving = dotted 16th, repeat clipped). 200 deals: bass silent 39 -> 31 % (records 26). The bass keeps beat one under the shared pushes (piece 2). TODAY `glue-bass-f55-live`, `glue-bass-f38-italo`, `glue-bass-f51-french`. Waits for Wim's ear.

- [x] v1.928 (beta): THE PART SPREAD (align-to-corpus stage D, `00b-spread.js`, `SPREAD_OLD`): the key note sits between F1 and E2 (`SPREAD.bass.low: 29`; it was G1 to F sharp 2), so F and F sharp drop an octave. Middle note 40.2 -> 39.4 (records 37.8); `low: 28` would give 38.8 with the key note on E1. Bass clash on the 20 grooves 7.5 -> 4.7%. Wim's ear 2026-12-18: the lower bass, strong win. Stays on.
- [x] v1.859: editor copy keeps written approaches' own tone/direction and bakes generated step-14 approaches; sub-bass slide glide 0.03 -> 0.008 with closeness-chosen octave.

## Phase 1 inconsistent / weirdly placed
- [x] FOLLOWS / ANSWERS HOOK plain labels (v1.693)
- [x] PUMP meaning clear (DUCK UNDER KICK v1.694)
- [x] Echo default visible (ECHO slider shows sequencer/deep)
- [x] Hum one place (editor + tweak both HUM)
- [x] Style vs sound vs line naming clear (FIX NOTES v1.696)

## Phase 2 quality
- [ ] More funky written lines (paused: no new cards for now, Wim 2026-12-12)
- [x] Ghost/approach visual in editor (→ approach, velocity labels)
- [x] Sound rotation anti-samey (dealer concentration caps)
- [x] Corpus bass batch (v1.754, from BASS-ANALYSIS.md): 11 worst cards rewritten in place (funk 2, italo 0, one 2, dub 4/5, after 3, bounce 1/3, offbeat 11, chic 6, moog 0), italo/bounce density ceiling in parseBass, world-gated dealer (BASS_WORLD + jump-rate line bias), generated bar-end approaches in the sequencer, LOOP 8 bar-8 ending from the card's own approach. RENDER 50: clash 3.21% → ~3.2-3.7%, worst groove 16.6% → ~9-11%, jumps 1.21 → ~1.14/bar overall (italo style on target: 4.65 jumps at 8.9 notes/bar; moog 1.30 → 0.77, bounce 1.25 → 0.50, dub 0.88 → 0.06). NOTE: the first push of this batch (labelled v1.751) silently landed only 2 of 10 files; v1.754 is the verified repair — check the version label in the app reads 1.754 before judging.
- [x] Octave jumps: v1.937 bass card rewrite (below).

## Phase 3 verify
- [x] Browser test editor (v1.695 hint/magic fix)
- [ ] Groove render / rating
- [ ] TONIGHT rating pending (Wim): BASS items wgate-philly (world vote on/off), appr-bass (generated approaches on/off), bar8-ending (LOOP 8 ending) — flags WGATE_OFF/APPR_OFF/BAR8_OLD stay until rated, then the old paths can come out.

## Patch fix lane (built v1.783, 2026-12-13 — push pending approval)
- [x] Rated by Wim in chat 2026-12-13, applied v1.785: fix-bass-plfm KEPT (+2 dB, it was too quiet); fix-bass-vabass REJECTED (old resonant bva values restored). Was: fix-bass-plfm (bfm revoice t 0.34/tE 0.2/m 0.52/cut 2.6/env 1.2; low-band share 0.026 -> 0.096, mid 0.858 -> 0.470), fix-bass-vabass (bva cut 1.0/env 2.6/q 1.0 — env kept for the v1.769 dub-hold growl; low 0.029 -> 0.289, mid 0.837 -> 0.230). LEADP overrides ride cfg leadP; FIXSET.bass restores old.
- [x] Band B (v1.791): the canvas dog is gone — the step owner's drawn face sits in his slot (Sergeant on bass); faces animate only while their part sounds

## v1.810 — bass plays one chord until chords are picked (Claude, 2026-12-14, Wim)
- [x] Picking a bass no longer plays a chord progression: until chords are picked (CHORDS step, a dealt groove, an opened groove with its chords) the bass stays on the first chord; then it follows. `bassFollows()` = BASS FOLLOW on AND chords picked. `BASSPROG_OLD` (reset by tnResetAB) = the v1.460 always-follow. Walk-state behaviour, no dealt-groove sound change, so no TODAY item.

## v1.812 — CLOSE BASS (Claude, 2026-12-14, Wim's yes)
- [x] 10 new bass lines, appended: STRUT GROOVE 13-15, TIGHT FUNK 14-16 (15 = busy 16ths, ~11 notes/bar), AFTER THE KICK 15-16, HOUSE BOUNCE 9-10. Root on beat 1 (after/bounce keep their kick-avoiding grammar), fifth and seventh played BELOW the root via the new flag `d` (an octave down, floor MIDI 24; `bassDn` in 24-generators, read by bassPitchAt, dealNotes and the roll), octaves only as an accent. Main-deck (BASS_N1). Measured in 150 real deals (step-clock aligned): new strut lines span 13.5 semitones vs 20 for the old, octave jumps 0.1 vs 1.1/bar, big leaps 8% vs 11%; new funk 13 vs 20, octaves 0 vs 0.75, leaps 6% vs 19%. After/bounce barely moved (their range is the chord roots moving, not the line).
- [ ] TODAY: rate bclose-philly / bclose-rink (busy funk) / bclose-modern. BCLOSE_OFF keeps the new lines out of the deal; remove it with the old path only after Wim rates.
- [ ] Next if Wim likes them: the remaining leaps come from root placement between chords (bassRoot puts each root in a fixed window, up to 11 semitones apart); the records move to the NEAREST root. A voice-led root choice would close the rest of the range gap for every style.

## Bass cards vs corpus records (Claude, 2026-12-14) — for Knipoog
**CORRECTION (05:40): the card-side numbers below are suspect.** revPlanNotes' recording starts partway into the loop (t0 = one 16th before a kick, not a bar line), so played-note positions in the v1.792 card sweep AND in this comparison are shifted by 0-3 beats. The beat-1 finding is wrong as stated: the dealt patterns DO hit beat 1 (chic 92%, octave/funk/italo/moog/one/dub/evolve 100%; only after/bounce/offbeat 0, by design). Re-measured with notes mapped to the sequencer's own step clock (/tmp data, analysis pending). Re-measured (05:50, 230 real deals on v1.810, notes mapped to the sequencer's step clock), played vs records (p10/median/p90):
  beat 1 0/75/100% vs 50/100/100% (the gap is the by-design kick-avoiding families after/bounce/offbeat; the rest hit beat 1 76-97%), so the beat-1 item is DOWNGRADED to "only if Wim wants fewer kick-avoiding deals";
  range 14/18/22 vs 5/12/20 semitones, big leaps 4/11/24% vs 0/0/19%, octave jumps 0/0.75/2.0 vs 0/0/4.25 per bar — CONFIRMED;
  notes/bar 4/6/8.25 vs 4/6.5/11.5 (busy top end missing) — CONFIRMED; note length 0.86/1.2/3.4 vs 0.68/1.43/2.38 sixteenths (median fine, long tail longer) — the "notes too long" item is DROPPED.
The missing-rhythm-family list (pushed lines, busy funk) was built on the shifted sweep and needs a redo before it is acted on.
Measured: main 4-bar bassline of 269 admitted corpus records vs all 114 bass cards (v1.792 sweep data; re-measure if the feel rules changed the bass cards). Full tables in Wim's sheet "Disco Dasco review: packs, cards, corpus grooves", tab "Bass vs records". Notes and rhythm only — not feel (standing rule).
- [ ] **Beat 1 (biggest gap):** records hit the bar's downbeat in ~85% of bars (median 100%); cards median 25%. OFFBEAT HOUSE and HOUSE BOUNCE never, AFTER THE KICK 29%, TIGHT FUNK 27%. Put the root on beat 1 in most families; keep kick-avoiding for the house families only.
- [ ] **Range:** cards span 19 semitones median (records 12); big non-octave leaps 10% of moves (records 0). Narrow the non-octave families to about an octave.
- [ ] **Octaves:** most records use no octave jumps (median 0; ITALO/PARIS/MUNICH/JACK worlds 2–3.6 per bar). Cards average 1 per bar across every family. Keep wide octaves for ITALO OCTAVES / OCTAVE DISCO / MOOG; take them out of the rest.
- [ ] **Length:** card notes ~30% longer (median 1.8 vs 1.4 sixteenths); records are punchier.
- [ ] **Busy top end missing:** cards top out at ~8 notes/bar (p90), records 11.5. A busy family for jack/paris/munich/italo.
- [ ] **Two missing rhythm families:** pushed lines (notes a 16th before the beat: Philly / roller-disco style) and busy funk 16ths (boogie / jazz-funk style). 20 records with no close card are listed in the tab.
- Never-dealt bass cards: 28 of 114 in 1,100 test deals (review sheet, Cards tab).

- [x] v1.827 (Claude): TODAY A/B items for the v1.825 bass pedal bars (pedal-philly, pedal-munich, PEDAL_OFF) — waiting for Wim's ratings.

- v1.846 AUTO ⚓ done for own bass lines; open: split long held bass notes at a chord change like hook/strings do.

- v1.848 written-over chord on every typed note (⚓/AUTO keep what you heard); chord cards ranked against your own line (progFit).

- v1.851 ● PLAY IN on the keypad (playhead step, held length, keys follow the bar's chord); orange = rub colour; tension strip; long-press drag length. Open: Captain Melody ideas (MORE LIKE THIS, step/leap + density for MAGIC, FIRST NOTE).

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.

## v1.903 BETA — the bass migration (Claude, 2026-12-17, step 5 of the simplification)
- [x] `50j-basspass.js`: bassNote hands the pitch that will SOUND to the bass pass, judged at every step it rings against the chord track. A long note that misses the chord moves to the nearest chord tone proper; a note held over a change is re-voiced at the change (closes the v1.846 open item); pushed notes are anticipations; one-step figure tones, the approach vocabulary, ghosts, pedal bars and the band devices (band hit, turnaround walk, flourish, end hit: `raw`) stay as they were. Replaces chordFix in bassNote. `BASSPASS_OLD` = the v1.901 bass, note for note (200 lab grooves identical).
- [x] What chordFix was doing to the bass: it pulled a scale note onto any out-of-scale chord tone a semitone away, whichever tone the bass was playing — the ROOT onto the major seventh for two bars (frozen groove 7393), the minor third onto an out-of-key ninth (Wim's ITALO #23).
- [x] Lab + scorecard: `docs/listening/bass-migration-lab-2026-12-17.md`. Lab script: `tools/lab/bass_legal.mjs`. Tests: `tools/harness/tests/bass-pass.test.mjs`.
- [ ] TODAY: rate `bass-pass-root` (saved groove s7393) and `bass-pass-italo` (your #23). `BASSPASS_OLD` and chordFix-in-bassNote come out only after Wim rates.
- [x] v1.905: TODAY `bass-pass-moog` — saved groove m238570 frozen from a lab deal (MOOG SEQUENCE over D major 7: eight notes, C -> C sharp, F -> F sharp; bass only). Waits for Wim's ear.
- [ ] Open question for Wim: the one-step figure tones stay FREE (your 2026-12-15 ruling). 32 of 4,570 short notes in the lab miss the chord; they are untouched.
- [ ] Open, for Wim (same seam as hook and strings): a locked bass, and a dealt line copied into the editor, are gated out of the pass and still play through chordFix — so locking the part or copying the card can change the few notes where the two laws differ (22 of 200 lab grooves). The fix is a decision, not a patch: either the pass keeps judging locked dealt lines, or written/locked lines stop going through chordFix and the copy bakes the pass's moves. `hunt_fix_editor_copy_identity` already fails on beta v1.901 for lead/hstr for this class.
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER: unless the bass owns the phrase end it plays bar 2 again in bar 4 (no written turn, no bar-8 approaches, no run). The step-14 approach into a new root stays in every bar. The band hit is out of the groove. `PHRASE_OWN_OLD` = before.
- [x] 2026-12-18 beta v1.925, EIGHT BARS (`50a2-eight-bars.js`, `EIGHT_OLD`, align-to-corpus stage B): the bass changes a start (moved, left out, added; two in a busy bar) in two of bars 2, 3, 6, 7. Accents, approach notes, ghosts and the first beat stay. Loop length 1.5 -> 3.1 bars (records 3.2). Waiting for Wim's ear (TODAY, group EIGHT BARS).
- [ ] 2026-12-18 BASS CARDS vs THE RECORDS (Wim: compare before a rewrite): `docs/listening/bass-cards-vs-corpus-2026-12-18.md`. Leans: octave moves ~20% (LIVE records median 0); 34 of 104 lines never play beat one (offbeat / after / bounce, ~20% of LIVE and ITALO deals); LIVE root-heavy, few walking notes; ITALO sparser and longer than its records (5.6 vs 8 starts a bar). Waits for Wim's read before any rewrite.
- [x] 2026-12-18 beta v1.935, REDEAL ON RETURN: a bass changed on a return visit dots the chords, guitar, hook and strings steps ("worth a redeal"); visiting one redeals it against the whole band.

## v1.937 — the bass card rewrite (Claude, 2026-12-18, Wim: fix all four leans, look at the pin)
- [x] Lean 1 octaves / lean 3 root-heavy: STRUT GROOVE 1-12, TIGHT FUNK 1, 3-10, 12-13 rewritten (cells kept, octaves -> 5ths/7ths below, 3rds, passing notes).
- [x] Lean 2 beat one: 11 kick-avoiding lines get a downbeat root; beat-one weighting outside HOUSE (`BASS_ONE_W`); world vote `BASS_WORLD_NEW`.
- [x] Lean 4 ITALO sparse/long: OCTAVE DISCO 1, 5, 6, 11-14 and ONE-NOTE PUMP 2, 4, 6, 8 as 8th pulses; ITALO deals the 8th-pulse styles more.
- [x] v1.940 ITALO AIR by ear: only a pulse note moving to another note holds a dotted 16th (octave pump fuller, root pump clipped). Pins off. Rewrite kept.
- [ ] Cleanup: remove `BASSPAT_OLD` (BASS_LIB, BASS_DECK_OLD, BASS_WORLD_OLD) and the pin code. LIVE / HOUSE rest ~40%: by ear first.
- [x] Pedal: no automatic pedal bar in LIVE; ITALO OCTAVES 10-11 with pinned offbeats (`k`), rest pool.
- [ ] TODAY: Wim rates the nine `basscards-*` / `basspin-*` items; then delete the losing path (`BASSPAT_OLD` / `BASSPIN_OFF`), and move the pinned pumps to the main deck if they win.
- [ ] Open from the scoreboard: ITALO bass rests more than its records (short 8ths); the records play more notes (16th lines), not longer ones.
- v1.960 THE LOCK PASS (24b-talk.js lockPat): a bass note a 16th next to a keys start moves onto it (never on the beat, on a kick, or in the last half beat); LOCKPASS_OFF, TODAY lock-*.
