# Code map

Written by `python3 tools/codemap.py` from the comment at the top of each file; do not edit by hand.
Files in `src/js/` are joined in name order, so the number is the load order.


## Core: state, theory, tables

| File | KB | What it holds |
| --- | --- | --- |
| `00-core.js` | 51 | THE CORE: helpers, the version number, music theory (scales, chords, chordNotes, bassNote), the part list PL and colours COL, and the guards that keep parts out of each other's way (rubGuard, underHook, seamRub). |
| `00b-spread.js` | 9 | THE PART SPREAD (align-to-corpus stage D, 2026-12-18): Measured on 200 dealt grooves against 217 record sections: the keys covered 10 semitones (records 18) around D4, the guitar's own centre, and their top note moved 1.1 semitones at a chord change (3.4); … |
| `00c-harmony.js` | 7 | THE LAYERS AGREE ON THE CHORD (align-to-corpus stage E, harmony, 2026-12-18): Measured on 200 dealt grooves against 217 record sections (tools/lab/harmlook.py, the board's chord reader on both sides): keys and guitar sat on the chord's root 16-21% of their … |
| `05-band.js` | 11 | BAND A: the animal musicians' faces: Drawn pixel-art strips (one animal per sheet, generated individually in the approved band's style) live as data URIs in shell.html (#bandsrc). |
| `05-data.js` | 4 | DATA LOADER (cards-out-of-code, phase 1: kits + lyrics; phase 2: patterns + the derivations; phase 3: strings; phase 4: hooks): Wim's direction (2026-12-15): cards live outside the code. |
| `10-state.js` | 2 | THE STATE: the one object S with everything the user picked, and its first-run values. |

## Cards and pattern libraries

| File | KB | What it holds |
| --- | --- | --- |
| `20-part-basics.js` | 20 | part writing: Each part plays from a small library of real patterns (written as text, one character per 16th), then the seed adds accents on top. |
| `21-hook-library.js` | 4 | HOOK LIBRARY (cards-out-of-code, phase 4: the hooks are data): Every written hook card (HOOK_LIB), the sounds per role (HOOK_SND), the dealer tags per card name (HOOK_TAGS) and the two numbering anchors (HOOK_OLD, HOOK_NEW) live in data/hooks.json and land … |
| `21b-hook-gen.js` | 8 | THE HOOK GENERATOR (2026-12-19, docs/handoffs/hook-generator.md): candidate hook cards written by the lab (tools/hookgen: gen.mjs -> plan.mjs -> filter.py -> pick.py), in today's card format. |
| `21c-hook-gram.js` | 3 | HOOK GRAMMAR (2026-12-20, docs/handoffs/hook-grammar.md on main): grammar-written hook cards (tools/hookgram/gen.mjs, learned from the records' hooks and sung melodies), the best of each family per world in the weighted re-rank … |
| `21d-hook-gram-live.js` | 22 | GRAMMAR HOOKS IN THE APP (2026-12-21, Wim: "Do both. |
| `22-pattern-libraries.js` | 32 | PATTERN LIBRARIES (cards-out-of-code, phase 2: the patterns are data): The pattern tables of this file — PERC_T / PERC_VAR / PERC_MAIN / PERC_G / PERC_FIT, BASS_LIB, GTR_LIB / GTR_LINES, KEYS_LIB / KEYS_HELD / KEYS_NEW — live in data/patterns.json now and … |
| `23-string-moves.js` | 4 | STRING MOVES (cards-out-of-code, phase 3: the strings are data): The strings tables of this file — STR_CONV, STR_WRITTEN, STR_OST and the baked bars 3-4 (STR_TAIL) — live in data/strings.json now and land here through loadStrings(), which 05-data.js calls … |
| `24-generators.js` | 115 | THE GENERATORS: GEN.<part>(seed, density, rng) writes a part's pattern from its card; also parseBass, the arp, pitch helpers and shaping. |
| `24a-drum-ways.js` | 6 | DRUM WAYS: the same beat, played the ways the records play it: Counted 2026-12-23 on 223 disco records (Dascopriv, channel 10; a pattern counts for a record when at least 15 % of its bars play it): hats closed on the 8ths 78 records, all 16ths 29, the … |
| `24b-talk.js` | 38 | THE TALK MAP (2026-12-18, the ANSWER step, stage 1; lane file docs/handoffs/answer-step.md): One rule for the hook and whoever responds to it: THE NEWEST LEAD HAS THE FLOOR, everyone before it moves into its gaps or holds. |

## Songs: blocks, packs, the SONG screen

| File | KB | What it holds |
| --- | --- | --- |
| `30-blocks.js` | 36 | Track step: blocks: Eight 8-bar blocks built from your hook. Tap a block and it takes over at the next 4-bar line. |
| `30b-pack-data.js` | 20 | PACK DATA (split from 31-packs.js in the v1.821 data split): the song packs. Pure data — the pack logic (forms, moves, builders) stays in 31-packs.js. |
| `30c-contrast.js` | 4 | CONTRAST IN A SONG (roadmap phase 1, 2026-12-24): Measured on six exported songs: verse and hook sat about 1 dB apart, and the last PEAK was exactly as loud and as full as the first. |
| `31-packs.js` | 89 | SONG PACKS (v1.0 rework): The last card pick of the walk. |
| `32-shape.js` | 23 | SOUND KNOBS (v0.166): ATTACK, LENGTH, TONE and EVOLVE for bass, chords, guitar, hook and strings: ATTACK: from a hard hit to a slow swell. |
| `33-blockset.js` | 64 | BLOCK SETTINGS: shape each block of the song. |
| `34-songstrip.js` | 34 | THE SONG SCREEN (v1.0): the tiles ARE the song: One picture instead of two: the tiles are laid out in playing order, one tile per stretch of the song (a run of the same block). |
| `34b-song-start.js` | 9 | THE WAY INTO A SONG (Wim): SONG starts on two full-screen tabs before ARRANGE and MIX. PACK: one of 4 song packs that fit your groove (with the song's shape on each card). |
| `34c-tile-hands.js` | 9 | THE TILES IN YOUR HANDS (roadmap phase 4, 2026-12-24, Wim: "Yes on all 4"): ARRANGE: drag a tile to move it, hold it to copy or remove it. |

## Sound: the desk, instruments, sounds, vocals

| File | KB | What it holds |
| --- | --- | --- |
| `40-audio.js` | 96 | THE DESK: every bus, channel strip, effect and the master chain (ensureAudio), the mix table MIXC, and the light and rich engines. |
| `40b-kit-data.js` | 4 | KIT DATA (split from 41-drums.js in the v1.821 data split): the drum synth parameters (DSP) — code (filter primitives), despite the file's name. |
| `41-drums.js` | 54 | drum machines: TR-808, TR-909, TR-707/727: Each kit is rendered once into one-shot buffers (tuned parts follow the key). |
| `41-plaits.js` | 14 | PLAITS DRUM MODELS (v0.178): JavaScript ports of the analog bass drum, analog snare drum and hi-hat models from Mutable Instruments Plaits (plaits/dsp/drums/*.h), Copyright 2016 Emilie Gillet, MIT licence (the full notice is in mi-worklet.js and LICENSE.md). |
| `42-voices.js` | 80 | THE VOICES the page plays itself: bass, guitar, chords, hook and string lines (the rest is in mi-worklet.js). |
| `43-mi.js` | 10 | Mutable Instruments engine (audio thread) |
| `43b-touch.js` | 5 | TOUCH (2026-12-21, Wim: "starting to sound good but a little too clean, a bit like a bad GM MIDI player"): Two things a played instrument does that the band did not: 1. |
| `44-vocals.js` | 39 | VOCAL PLAYBACK: when each vocal pad plays (playVox), its pitch, tuning and effects, and the trim sheet. |
| `44b-studio.js` | 9 | STUDIO: every microphone take is cleaned up like a studio vocal, automatically, no buttons: 1 NOISE: the hiss and hum are learned from the quiet moments between words and taken out (spectral gate, gentle, never below -18 dB) 2 ROOM: the room's echo between … |
| `44c-sing.js` | 1 | where a sung take goes: the next free pad, and into the groove. The singing itself is 44h-booth.js |
| `44d-lyrics.js` | 11 | WORDS: lyric inspiration from the disco lyrics database (150 original hook phrases, ~/workspace/disco-lyrics-db): One tap on the VOCALS step deals a line that fits this groove: syllable count matched to how many notes your hook sings in its first two bars … |
| `44f-entries.js` | 60 | SOUND ENTRIES (SOUND BANKS stage 1, 2026-12-20; plan docs/handoffs/sound-banks.md). One entry per sound, and everything about that sound lives in its entry; nothing else holds per-sound data. |
| `44f-patch-data.js` | 19 | PATCH DATA (split from 45-sounds.js in the v1.821 data split): the hook patch table (HOOK2), the old-sound map (HOOK_MAP, HOOK_DROPPED), the preset lists (SOUNDS), the guitar and string rigs (GTRP, STRP), the level trims (TRIM) and the hook synth voices … |
| `44g-choir.js` | 5 | CHOIR: one take becomes a small group (Wim: "Choir. |
| `44h-booth.js` | 123 | THE BOOTH (slices 1–3): a hip-hop takes session for the vocal layer: Design: ~/workspace/dasco-booth-design/SPEC.md. |
| `45-sounds.js` | 67 | SOUNDS: which sound a part uses (sndId, setSnd), how its settings reach the desk (applySounds, knobComp, partGain), and the amps, wah and echo that go with them. |

## The BUILD screens

| File | KB | What it holds |
| --- | --- | --- |
| `46-cards-data.js` | 25 | CARD TABLES (split from 46a-cards.js in the v1.821 data split): the dealer's tag and world tables. Pure data — the dealing logic stays in 46a-cards.js. |
| `46a-cards.js` | 82 | Groove Walk: Sgt. Groove guides you through the hook, one part at a time: Steps in WALK order. Each step deals 4 cards (a pattern + a sound preset); a tapped card swaps in on the next bar. |
| `46b-sgt-groove.js` | 11 | SGT. GROOVE: his lines (SGT), his bubble (sgtSay) and his tips. |
| `46c-walk-screen.js` | 69 | THE BUILD SCREEN: draws each step with its cards (buildWalk, goStep, refreshWalk), the KEY step, and the sheets for sounds, strums and rhythms. |
| `46d-tweak.js` | 105 | TWEAK THIS: 8 knobs per part, 4 for the pattern and 4 for the sound |
| `46e-editors-finish.js` | 7 | THE FINISH: what happens when the last step is done, and NEW GROOVE (newLoop). |
| `46f-grooves.js` | 14 | the crate: saved loops in this browser |
| `46g-roll-feel.js` | 21 | piano roll on the tweak page: the 2 bars as they will play, with the playhead |
| `46h-sample-screen.js` | 21 | SAMPLE IT, tidied: two views (GET A SAMPLE / PLAY WITH IT), options only for the chosen source, tabs for SOUND / GROOVE / TOOLS |
| `46i-hints.js` | 22 | SGT. GROOVE'S HINTS: Now and then Sgt. |
| `46j-hook.js` | 14 | THE HUMAN HOOK: 1 THE BAND WALKS IN: the first PLAY after opening the app brings the band in one part at a time, 2 bars each: drums and perc, bass, chords and guitar, hook and strings. |
| `46j-lfo.js` | 23 | FILTER LFO (Wim, 2026-12-19: "add 1 automation lfo like lane with a visualisation on top of the midi roll. |
| `46k-style-step.js` | 9 | THE STYLE STEP'S CONTROLS (Wim, 2026-12-23: "rate this layer" -> hear it, keep it, one block, faster tempo): - GUIDE CHORDS: the step used to play drums only, so MINOR and MAJOR sounded the same. |
| `46l-night.js` | 29 | DARK HOUSE (Wim, 2026-12-23, chat listening tests 1-15, docs/listening/chat-2026-12-23-space.txt): the HOUSE world has a second, late and hypnotic character next to the filtered loops. |
| `46m-night-sounds.js` | 15 | MORE DARK HOUSE SOUNDS (Wim, 2026-12-23: "I like the dark side. Make some more sounds and packs for it"). |
| `46n-dealmem.js` | 4 | THE DEALER REMEMBERS (roadmap phase 3, 2026-12-24): Played like a user (tools/lab/session.mjs: twelve grooves in a row, a random card each time) the dealer came back to itself: one bass sound in three had been played in the last four grooves, nearly half … |

## Dealing, fit, listening tests, the sampler

| File | KB | What it holds |
| --- | --- | --- |
| `47-groove.js` | 147 | groove tools: 4-bar phrases, cards that fit, improvise, undo and A/B, morph, recorded knob moves, feel: Patterns are written as 2 bars (32 steps). patFor() turns them into a 4-bar phrase (64 steps) for playback: bar 3 repeats bar 1, bar 4 is bar 2 with an … |
| `47b-hookfit.js` | 44 | HOOK SPACE: FIT TO BASS + GROWN (corpus-informed, 67 disco MIDIs): Records: lead 2.26 notes/bar, rest bars 54%, 84% onsets on beat/offbeat, register just above strings. |
| `47c-room.js` | 5 | CARD ROOM (card upgrade, stage 1; Wim 2026-12-17: "the card should be compatible"): Measured on 1,000 dealt grooves (docs/archive/reports/card-upgrade-stage1.md): hook and strings collide as often as two parts dealt blind to each other would (a strings … |
| `47d-redeal.js` | 4 | REDEAL ON RETURN (Wim, 2026-12-18, master plan "after the phases" idea 1). |
| `47e-record-fit.js` | 8 | RECORD FIT IN THE APP (record-fit lane, stage 4 step 1, 2026-12-19; Wim: "Lets start with the record fit then"). |
| `47f-rfit-model.js` | 3 | RECORD FIT model (generated by tools/lab/recordfit_js.py from tools/lab/recordfit.json: do not edit by hand). |
| `47g-rfit-hook.js` | 13 | RECORD FIT ON THE HOOK DEAL (record-fit lane, stage 4 step 2, 2026-12-19; Wim: the hook first, it is the ceiling). |
| `47h-shapefill.js` | 13 | PHASE 4b: SHAPE CARDS, STEP 1 — THE SHAPE FILLER (2026-12-19, Wim: "the middling way"): Master plan Phase 4b: a hook card's identity is its rhythm, its contour and where its landing notes fall; the pitches are written for each groove's own scale and chords. |
| `47i-rfit-parts.js` | 7 | RECORD FIT ON THE OTHER PARTS' REDEAL (record-fit lane, stage 4 step 3, 2026-12-20; the hook was step 2, 47g). |
| `47j-ready.js` | 9 | CARDS READY BEFORE YOU ASK (roadmap phase 4, 2026-12-24): NEW CARDS on the chords, bass, guitar and hook took 0.1-0.3 s here and 0.5-1.2 s on a slow phone, the first PLAY 0.6 and 1.7 s: nearly all of it is the judge (47g / 47i), which plays 8 to 12 … |
| `48-review.js` | 19 | Shared preview infrastructure, kept after the 2026-12-15 dev cleanup removed the REVIEW sheet (Wim: TODAY is the one listening review now). |
| `48-rolledit.js` | 48 | RE-ROLL, CHORD SLOTS AND HOOKS OF YOUR OWN: The piano roll does not edit notes itself (that never worked reliably on a phone): since v1.303 a tap on it opens MINE › WRITE on that bar; ANOTHER and HUM IT also change notes. |
| `48a-today-items.js` | 188 | TODAY ITEMS (split from 48b-tonight.js in the v1.821 data split): the listening-test queue, pure config. The sheet and the A/B machinery stay in 48b-tonight.js. |
| `48b-tonight.js` | 75 | TODAY (dev): every listening test in one sheet: Wim, 2026-12-13: "tonight 2 was already tonight 3. |
| `48c-groove-rating.js` | 9 | RATE GROOVES (dev): a random groove, your verdict, NEXT: Re-added 2026-12-16 on Wim's word (the REVIEW sheet was deleted in the 2026-12-15 dev cleanup; its preview machinery — revDeal / revTake / revStart / revFadeStop / the rev* store — survived in … |
| `48d-today-grooves.js` | 295 | TODAY GROOVES (2026-12-17): saved grooves an item can replay instead of dealing (x.grv). |
| `48e-fresh-grooves*.js` | 436 | FRESH GROOVES (Wim, 2026-12-18: "I do want new grooves for the tests. I really cant hear them anymore"). |
| `49a-sampler.js` | 42 | SAMPLE IT: the band resampled, disco house style: SAMPLE 2 BARS records the whole band (before the master bus) on the beat. |
| `49b-crate-dig.js` | 45 | CRATE DIG: pull 2 bars from a free (Creative Commons / public domain) recording on the Internet Archive: Pick a genre, DIG a record, then DICE for another 2 bars of the same record. |
| `49c-tempo-key.js` | 17 | TEMPO FIT + KEY MATCH: Each 16th slice plays at (slice length / your 16th): the loop always locks to your BPM, like a turntable pitch fader. |
| `49d-loop-tools.js` | 6 | TO VOX: 2 beats from the playhead (or beat 1) into a vocal slot |
| `49e-adjust-vocal-cut.js` | 19 | ADJUST: fix the cut by hand when beat detection gets it wrong |
| `49f-find-loops-screen.js` | 9 | FIND LOOPS: scan the whole dug record for the 3 steadiest 2-bar stretches: A good loop has its strongest hits on the beat grid and no gaps or breakdowns inside. |
| `49g-stretch.js` | 16 | STRETCH: clean pitch and tempo changes with Signalsmith Stretch (src/vendor, MIT): The loop and the vocals used to change pitch by playing faster or slower (a chipmunk voice, smeared hits). |
| `49h-align-cues.js` | 16 | SAMPLER: ALIGN + CUES (Wim 2026-12-21: "samples not lining up right", "multiple cue points like DJ software"): ALIGN: the loop's hits are measured against the beat grid (the same onset envelope the cut fit uses), drawn on the main wave and put in words … |
| `49i-basics-flips.js` | 37 | SAMPLE IT: the basics and the flip cards (Wim, 2026-12-23: "Start with basics first … Flip cards great idea"): LOOP page: pitch, the loop's own BPM, timestretch, how much of the loop plays, and three EQ cuts. |
| `49j-radio.js` | 12 | RADIO: sample a live station (Wim: "what about internet radio sampling?"): Pick a style, TUNE IN, listen, GRAB: the last half minute you heard goes through the same machine as a dug record (three loops, flip cards). |
| `49k-move-loop.js` | 9 | MOVE: scroll through the recording and put the ONE on the one: Wim: "I do miss the nudge and beat nudge feature. |
| `49l-loop-b.js` | 4 | PATTERN B HAS A LOOP OF ITS OWN (2026-12-25, Wim: "make pattern b a full pattern like pattern a"): Until you pick another recording in B, A and B share the loop (B only its card, 49i-basics-flips.js). |
| `49m-vocal-b.js` | 5 | PATTERN B HAS VOCALS OF ITS OWN (2026-12-25, Wim: "make pattern b a full pattern like pattern a", "Yed"): Opening B gives its pages a copy of A's vocals (like every other layer). |
| `49n-chords-b.js` | 3 | PATTERN B HAS CHORDS OF ITS OWN (2026-12-25, Wim: "Make the b chords exactly like a"): The CHORDS page in B is the page of A: a card there brings its own progression, and every part of B follows it by the same rules as in A (RIDES, STAYS). |

## Playing: the sequencer and everything that moves notes

| File | KB | What it holds |
| --- | --- | --- |
| `50-sequencer.js` | 185 | transport and sequencer: Every 16th note schedStep() builds a small context (x) and asks each part in PLAY to play its step. |
| `50a-phrase-own.js` | 7 | PHRASE ENDS: ONE OWNER (align-to-corpus stage A, 2026-12-18): At the end of bars 4 and 8 the engine had many mechanisms firing together: the drummer's fill, the snare pickups, the bass's written ending and approaches, the keys' push and lift, the guitar's … |
| `50a2-eight-bars.js` | 8 | EIGHT BARS, NOT FOUR PLUS FOUR (align-to-corpus stage B, 2026-12-18): Stage A gave each phrase end one owner, and every other part its usual bar. |
| `50b-flourish.js` | 29 | RUNS & EMBELLISHMENTS: At the end of a phrase (bar 4 or 8) one or two parts play a little flourish instead of their own last beat(s): HOOK a pickup run of 3-4 notes up (or down) into the next phrase, plus grace notes and turns on its long notes STRINGS a … |
| `50c-synergy.js` | 21 | SYNERGY: one band, not seven parts: The drummer leads: the bass locks to the kick and leaves the snare free, the guitar's strokes follow the hi-hat's timing and accents. |
| `50d-str-follow.js` | 15 | STRINGS WITH THE CHORDS (Wim: the strings arrived a beat late or an 8th early, or held over the chord change before resolving). |
| `50e-fit-report.js` | 10 | Tier 3 stage 5: FIT, REPORT-ONLY (Wim 2026-12-16: "Fit report only"): The joint pass the pipeline never had. |
| `50f-chordtrack.js` | 8 | THE SIMPLIFICATION, STEP 1: THE SHARED CORE (2026-12-16): Spec: ~/workspace/dasco-simplification/SPEC.md. |
| `50g-keypass.js` | 15 | THE SIMPLIFICATION, STEP 2: THE KEYS MIGRATE — THE RESOLUTION PASS (2026-12-16): Spec: ~/workspace/dasco-simplification/SPEC.md (moves 3-4 + the migration rule). |
| `50h-hookpass.js` | 16 | THE HOOK'S PASS: the one place where a hook card's notes are fitted to the chords and the scale before they play. |
| `50i-strpass.js` | 22 | THE SIMPLIFICATION, STEP 4: THE STRINGS MIGRATE — THE HIGH LINE (2026-12-17): Spec: the simplification spec (moves 3-4) + the handover brief "STRINGS MIGRATION" (the CREEP specimen: strFollow judged MODEL pitches — its own strLeadTo outputs — while … |
| `50i2-strvox.js` | 4 | STRING VOICINGS (RECORD FIT stage 2, 2026-12-18; lane docs/handoffs/record-fit.md): RECORD FIT: where the records voice a string line in two or three parts (a third or a sixth under the tune, a chord tone under that), Dasco's line cards play one note. |
| `50j-basspass.js` | 8 | THE SIMPLIFICATION, STEP 5: THE BASS MIGRATES (2026-12-17): Spec: the simplification spec (moves 3-4) + docs/archive/handoffs/handoff-next-chat-2026-12-18.md. |
| `50k-gtrpass.js` | 6 | THE SIMPLIFICATION, STEP 6: THE GUITAR MIGRATES (2026-12-17): Spec: the simplification spec (moves 3-4) + docs/archive/handoffs/handoff-next-chat-2026-12-18.md. |
| `50l-keys-bed.js` | 7 | CHORDS BATCH 2 stage C: THE BED SOUND (2026-12-19, docs/handoffs/chords-batch2.md): Records often put a second, quieter chords instrument under the stabs: piano or Rhodes stabs over a string or organ pad. |
| `50m-keys-fx.js` | 19 | CHORDS BATCH 2 stage D (Wim 2026-12-20, docs/handoffs/chords-batch2.md): THE KEYS' PLAYING FEEL AND EFFECTS. |
| `50n-mutate.js` | 15 | FUN FIRST, BATCH ONE: MUTATE (2026-12-20): Wim (2026-12-20): "I want it to be a groovebox first. Fun first. |
| `50o-keys-rock.js` | 5 | ROCKS OVER THE BASS (2026-12-21, Wim: a piano house clip, "I mean this" + "It should also be user tunable, not only a card"): The piano-house / gospel-house move: the bass stays on the chord's root, the hand above it rocks through three shapes and comes … |
| `50p-vlayer.js` | 64 | A/B PATTERNS (2026-12-22, replacing the Stage 1 B-layer model): Design: ~/workspace/dasco-b-pattern/DESIGN.md — Wim's decisions of 2026-12-22 evening. |
| `50q-arptop.js` | 22 | STAGE 3: ARP ON TOP (2026-12-22, design ~/workspace/dasco-b-hook-arp/DESIGN.md, Feature 2; Stages 3a+3b combined at Wim's word — the switch ships on BOTH hook layers in one publish): A melodic hook with a second, generated voice on top of it. |
| `50r-showtime.js` | 20 | SHOWTIME (Wim, 2026-12-24: "lets make flourish and runs more awesome. |
| `50s-band-moves.js` | 3 | THE BAND MOVES (Wim, 2026-12-24, blind on a FRENCH groove he had called "still a bit boring": "a spot on"): A finished groove used to play every part, at the same level, from the first bar to the last. |
| `52-arranger.js` | 17 | THE SCORE ENGINE, PIECE 1: THE ARRANGER (prototype, 2026-12-17): Design: docs/score-engine.md. NOT WIRED INTO PLAYBACK: nothing in the app calls this file yet. |

## MINE, library, export

| File | KB | What it holds |
| --- | --- | --- |
| `55-strip.js` | 7 | PADS: play your own bass and hook (v0.164, replaces the scale strip): BASS: six pads by role, ROOT, OCTAVE, 5TH, 3RD, 7TH and LEAD-IN (a semitone under the next chord's root). |
| `56-mine.js` | 124 | MINE: the 6th card on every layer. PICK any pattern from the library (best rated first), or WRITE your own hook: Own hooks are HOOK_LIB entries with own:1. |
| `56b-keypad.js` | 140 | THE WRITERS: the note keypad for bass, chords, guitar, hook and strings, and the tap grid for drums and percussion. |
| `56c-load-bank.js` | 10 | LOAD BANK (SOUND BANKS stage 5, 2026-12-20; lane docs/handoffs/sound-banks.md). |
| `57-library.js` | 44 | MY GROOVES: the library, made simple: One list: your grooves. A groove is the whole thing now: every setting AND its sample loop and vocals (they used to be left out). |
| `58-backup.js` | 75 | BACKUP ALL / RESTORE: one zip with every groove, card, rating, loop and vocal you saved: The zip holds backup.json (grooves, cards, ratings, the info of each loop and vocal), loops/*.wav, vocals/*.wav and CREDITS.txt. |
| `58b-tabs.js` | 24 | EXPORT TABS: the bass and guitar parts of the pack as tablature: tabs.pdf (print: portrait A4, one part per page, ink-light, the app's own fonts and colours) and tabs.txt (the same tabs as plain text) join the DAW pack in exportPack. |
| `58c-score.js` | 11 | EXPORT LEAD SHEET: the hook + the chords as a score: leadsheet.musicxml joins the DAW pack next to the tabs (exportPack). |
| `58c-tabfonts.js` | 141 | tab fonts for the export tabs.pdf: subset TTFs of the app's own bundled fonts (Shrikhand, Barlow Condensed 500/700, SIL OFL 1.1), converted from src/fonts/*.woff2 — PDF cannot embed woff2. |
| `58d-mp3.js` | 5 | MP3 (2026-12-24, Wim: "Ok, 320kbps"): A small file of the finished mix next to the WAV, to send a song by phone. |
| `58e-loud.js` | 6 | HOW LOUD THE EXPORT IS (roadmap phase 2, 2026-12-24; targets from docs/calibrate.md): The mix WAV (and the MP3 made from it) is set to one of three levels, chosen on the EXPORT sheet and kept per phone: CLUB -9 LUFS as loud as a finished club track; the … |
| `59-marks.js` | 6 | MARKS (dev mode only): one tap on the flag while it plays, pick the part and what is wrong with it. |

## Drawing, mixer, sheets, start-up

| File | KB | What it holds |
| --- | --- | --- |
| `60-ui.js` | 42 | DRAWING: tiles, blocks, the mirror ball, the master board, and refresh(). |
| `60b-mixer.js` | 9 | PHASE 5: ONE MIXER (Wim: the mixer as the last BUILD step in FULL): The same board on the MIX step (FULL only, after SAMPLE IT), in the MIXER sheet and in SONG › MIX: one row per part with its name, the LEVEL slider and its value in dB, S (solo) and M (mute). |
| `70-sheets.js` | 108 | SHEETS: sheet() and closeSheet(), the one way a pop-up opens and closes; MENU, SETTINGS, KEY and FLOURISHES, the microphone, the vocal sheet, the PERF TEST, and the WAV and MIDI writers. |
| `70d-perf-groove.js` | 33 | Wim: the PERF TEST always plays the same two grooves (paris 116 BPM, and cosmic for the second), saved here as data. |
| `70e-phone-test.js` | 7 | THE PHONE TEST (2026-12-23, Wim: "short silent test … let the test inform you of the phone's performance"): The silent half of docs/archive/packages/package-c-first-start-calibration.md. |
| `80-main.js` | 19 | START-UP: wires the buttons and boots the app; also the address used for sharing (APP_URL). |
| `81-welcome.js` | 8 | PHASE 3: the first start, saving, the mode always in sight: WELCOME (first start only): the band on stage, one line, the silent phone test (70e-phone-test.js), START. |

## Outside `src/js`

| File | What it holds |
| --- | --- |
| `src/shell.html` | The page; the build fills in the styles and the code |
| `src/style.css` | All styles; one `:root` block holds the colours, corners and text sizes |
| `mi-worklet.js` | The synth voices on the audio thread (Plaits and Rings ports, the DX engine, the hook voice) |
| `data/*.json` | Hook, string, drum kit, pattern and lyric libraries, checked by the build |
| `src/vendor/`, `vendor/` | Other people's libraries, with their licences |
| `art/`, `icons/`, `stage-*.webp` | Pictures |
| `build.py` | Joins everything into `index.html`, `lazy.js`, `dev.js` (the test tools, 48a to 48e), `sw.js` |
| `tests/run.py` | The Chrome tests; `tools/harness/` holds the fast Node ones |
