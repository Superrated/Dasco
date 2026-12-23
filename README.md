# Groove

> **Code style (from v1.002):** the code is formatted with Prettier (`.prettierrc` in the repo root): one statement per line, lines up to 120 characters. After editing, run `npx prettier@3 --write src/js src/style.css`. Short lines keep two chats from clashing on the same line. The three largest files were split by topic; the load order is the file-name order.
>
> **Publishing rule (from v1.001):** the version goes up by .001 with every publish. Run `python3 build.py --bump` once, right before you commit the build you publish (it edits `VERSION` in `src/js/00-core.js`). Pull first, so two chats do not hand out the same number.


A disco, space disco and house groovebox, by Superrated.

Play it: https://superrated.github.io/Dasco/

`index.html` in the repo root is the built app (same as `dist/index.html`).

A groovebox for disco, space disco, French and disco house, made for the phone.

- **BUILD:** pick a tempo and a key, then one card per layer (drums, bass, chords, guitar, perc, hook, strings). Every layer also has NONE and MINE: pick any pattern from the library or write your own on big tiles. Add vocals (record, load a file, AUTO-TUNE, VOCODER, TALKBOX), sample a loop (from your song, a free record with credits, or a WAV file), set the feel, pick a pack.
- **SONG:** your groove as a song. The tiles are the song in playing order; the line above them picks the pack and the length (8 lengths, 3 to 12 minutes). Tap a tile, then ✎ EDIT TILE (its own screen): the parts it plays, WHAT THE PACK DOES HERE (each move can be switched off, builds, landings and fills swapped), 1ST/2ND for a tile ×2, ▶ WAY IN, and the other settings (vocals, filter, bass, drums, hook, build-up, ending, into next, repeat). Edits belong to that one tile (`S.tileSet['peak#2']`, `33-blockset.js`); SAME FOR ALL copies them to the tiles of its kind. PLAY plays from the selected tile, LOOP TILE keeps one block going. MIX sets the levels and the sound of the whole track.
- **MENU:** new groove, export the whole song (WAV + MIDI), the library (grooves, loops, cards, vocals), backup to a zip.

Sound engines include ports of Mutable Instruments Plaits (MIT licence, Emilie Gillet): drums, VA, FM, modal and particle percussion. The guitar is a Plaits/Rings string model plucked by a pick built from the Rings plucker and the Elements plectrum.

## Rules for the code (v1.030)

- **Errors:** never write an empty `catch (e) {}`. Write `catch (e) { quiet(e); }`: silent for players, logged once in the console in dev mode (tap the about line in MENU seven times).
- **Saving:** every key of the state `S` is either saved with a groove (`SONG_KEYS` in `46f-grooves.js`) or listed as session-only (`SESSION_KEYS`, same file). The test `every_setting_is_saved_or_session` fails when a new key is in neither.
- **The piano roll is view-only.** Notes are changed in MINE › WRITE, with 🎲 ANOTHER or with HUM IT.

## Groove score (dev tool)

`tools/groove_score/` renders 33 BUILD grooves and scores them 0 to 1 (see its README). Re-run it after changing cards, sounds or the sequencer.

## Tests

`python3 tests/run.py` (see tests/README.md).

## Install on your phone

Phone app: https://superrated.github.io/Dasco/ (GitHub Pages, from `main`, root folder). From 2026-12-15 a GitHub Action (`.github/workflows/pages.yml`) also builds and publishes it on every push; once Pages' source is set to "GitHub Actions" the built files no longer need committing (see HANDOFF).

- **iPhone (Safari):** open the link, tap Share, then *Add to Home Screen*.
- **Android (Chrome):** open the link, tap the menu (three dots), then *Install app*.

It works offline after the first visit. Updates arrive the next time you open it with internet.
Files for this: `manifest.webmanifest`, `sw.js` (offline cache, written by the build), `icons/`, `.nojekyll`.

## Build

```
python3 build.py        # writes index.html, sw.js, dist/index.html, dist/sw.js (and dist/mi-worklet.js)
```

`dist/index.html` is the whole app in one file. Publish that (plus `mi-worklet.js` as a fallback). The build strips comments, blank lines and indentation from the output only (app JS, CSS, worklet; vendor code untouched for its licence headers) — source keeps its history comments, so debug in `src/`, not in the built file.

## Where things live

| File | What it holds |
| --- | --- |
| `src/shell.html` | Page markup. `/*@CSS*/` and `/*@JS*/` are filled in by the build |
| `src/style.css` | All styles. One `:root` block holds the 70s palette tokens (`--gold` is the real on-screen gold), radius (`--r-s/m/l`) and type (`--t-xs`…`--t-xl`) scales; gold fill is the one primary per screen, gold outline + tint is selected, red is danger/record |
| `src/js/00-core.js` | Helpers, music theory (scale, chords, `chordNotes`; generated approach lists `chordApproaches`/`chordStepOff` per chord type), part list `PL`, colours `COL`, era defaults `ERA` |
| `src/js/10-state.js` | The single state object `S` and first-run defaults |
| `src/js/20-part-basics.js` | Style lists, the drum templates (`DRUM_T`, `DRUM_X`), motifs, the string style list |
| `src/js/21-hook-library.js` | `hookOf`, `loadHooks`, `attachHookTags`. The cards themselves (`HOOK_LIB`, `HOOK_SND`, `HOOK_TAGS`) are data in `data/hooks.json` (phase 4, `tools/extract-phase4.mjs`) |
| `src/js/22-pattern-libraries.js` | The pattern libraries as text: `PERC_T`, `BASS_LIB`, `GTR_LIB`, `GTR_LINES`, `KEYS_LIB`, plus the card pass (new patterns, the `*_SKIP` lists, `bassDealLine`, `keysDealL`) |
| `src/js/23-string-moves.js` | String styles as written phrases (`str4`, `STR_WRITTEN`, `STR_OST`) |
| `src/js/24-generators.js` | Part writing: `GEN.<part>(seed, density, rng)` returns the pattern. `parseBass`, pitch helpers, the arp (v1.760 `ARP_WORLD`: per-world corpus recipes as the knob-free defaults — italo falls at 8ths, munich pulses, paris down-up, cosmic dotted/triplet rates, modern walks; `ARP_OLD` keeps the pre-rebuild defaults for TONIGHT TWO), `balance`, `regen`, groove B (`makeB`), shaping |
| `src/js/45-sounds.js` | **Sound presets:** `SOUNDS` (10 per part), guitar rigs `GTRP`, string presets `STRP`, percussion sets, keyboard voices, level `TRIM` |
| `src/js/46a-cards.js` | **Groove Walk:** the steps (`WALK`: v1.460 STYLE first, the Sound World with tempo, key and scale: `STYLES`, `pickStyle`, `styleKeyRow`; no TEMPO, KEY or PACK step), labels and names, chord vibes (`VIBES`), cards (`deal`/`card`/`applyCard`/`pickCard`) |
| `src/js/46b-sgt-groove.js` | Sgt. Groove: his lines (`SGT`), `sgtSay`, tips |
| `src/js/46c-walk-screen.js` | The BUILD screen (`buildWalk`, `goStep`, `refreshWalk`), the KEY step, the sound, strum and chord-rhythm sheets |
| `src/js/46d-tweak.js` | TWEAK THIS: `kn`/`setKn`, `knobsFor(part)`, `drawKnobs`, card pictures (`preview`) |
| `src/js/46e-editors-finish.js` | The older step editors, the tap pad, `finish`, `newLoop` |
| `src/js/46f-grooves.js` | Saved grooves: `snapshot`, `crateSave`, `crateLoad` |
| `src/js/46g-roll-feel.js` | The piano roll on the tweak page and the FEEL picture (`drawPocket`, `feelDrag`) |
| `src/js/46h-sample-screen.js` | The SAMPLE IT screen, the TEMPO step, NEW GROOVE, `walkSolo` |
| `src/js/46i-hints.js` | Sgt. Groove's hints: now and then he names a button you have not used yet and it glows (`SGT_HINTS`) |
| `src/js/46j-hook.js` | THE HUMAN HOOK: the band walks in on the first PLAY (`bandWalkIn`), NEXT ▸ glows after a pick, record sleeves (`sleeveSvg`), v1.482 🎧 CLIP (`clipSheet`, `clipWindow`: a 20 s WAV of the build into the drop, rendered offline by `exportFast('clip')`); v1.454 the START SCREEN (`startScreen`, `startPick`: 🎤 HUM IT, the band walks in around your hum via `humBand`, or 🃏 CLASSIC from DRUMS) |
| `src/js/49a-sampler.js` | **SAMPLE IT:** chops, the loop player (`smpStep`), `sampleIt`, storage |
| `src/js/49b-crate-dig.js` | Crate digging: the three cuts, `digFetch` finds and judges one record without touching the groove, `digShow` puts it in (best cut with the band, part chosen by `digRole`), `digAhead` fetches the next record in the background (`DIG_Q`) so ANOTHER is instant. Served records (`discodasco_dug`), record tempos (`discodasco_dugbpm`) and the stash (`discodasco_stash`, `stashToggle`/`stashSheet`) live in localStorage. |
| `src/js/49c-tempo-key.js` | Tempo and key detection (`detectBpm`, `chromaOf`, `detectKey`, `downbeatShift`) |
| `src/js/49d-loop-tools.js` | Saved loops, WAV export of a loop |
| `src/js/49e-adjust-vocal-cut.js` | ADJUST THE CUT, import, credits, the vocal cut sheet, pads; v1.489 `voxToPad` (a piece of a recording onto the next free vocal pad) and 💿 DIG A VOCAL (`voxDig`: the A CAPPELLAS crate, the most voice-like 2 bars, credit kept); v1.492 a whole song from the phone is cut like a dug record (`smpSongFile`: tempo, 3 cuts, ✂ ADJUST) |
| `src/js/49f-find-loops-screen.js` | FIND LOOPS, keep-pitch stretch (`wsola`), the crate sheet, the chop picker |
| `mi-worklet.js` (DX section) | six-operator FM engine ported from Plaits 1.2 (`DXVoice`, `dxUnpack`); hook sounds with `dx` patches in `HOOK2` use it |
| `src/js/44g-choir.js` | **CHOIR** vocal card: three voices that follow each bar's chord (a crowd for shouts), played under the lead |
| `src/js/49g-stretch.js` | Signalsmith Stretch: clean keep-pitch loops (`smpSSGet`) and vocal KEY FIX / TUNE (`voxSSGet`) |
| `src/vendor/*.js` | MIT/Apache libraries, prepended before `src/js` by `build.py` (Signalsmith Stretch 1.3.2) |
| `src/js/56-mine.js` | **MINE**, the same on every layer: tabs LIBRARY (tap = it plays and it is yours, ↩ UNDO restores the snapshot `MINE_BACK`), MY OWN (play, EDIT, RENAME, DELETE, ＋ NEW) and WRITE (`mineWrite`: tap selects, tap again deletes; note bar; one LOUD button; figures for an empty bar in `MFIG`; bar tools work on all drum lanes). The writer can put down what the cards play: SLIDE and POP (bass), SLIDE (hook), a RIM lane, string moves and guitar notes in the row `W.how`, hooks in scale notes (`MINE_WS`, with ✨ PASSING NOTES and ✨ ANSWER), and the ARP DESIGNER (`mineArp`, step mask in `spec.mask`). `mineClosed` (called by `closeSheet`) keeps your work and drops a pattern without notes (`mineTidy`). |
| `src/js/57-library.js` | MY GROOVES: the list of saved grooves (open, rename, delete, bring back) |
| `src/js/58b-tabs.js` | v1.781 EXPORT TABS: the pack's bass + guitar parts as tablature (`tabs.pdf` print + `tabs.txt`), built in `exportPack` from the recorded notes (`MREC`), the sequencer's own chord names and section marks; fingering for a real bass/guitar, unplayable synth voicings revoiced an octave and counted, never silently dropped (covering test `export_tabs`) |
| `src/js/58c-tabfonts.js` | v1.781 the tabs' fonts: subset TTFs of the app's own bundled fonts (PDF cannot embed woff2), generated — regenerate with `gen_tabfonts.py` in the tabs prototype workspace, do not edit by hand |
| `src/js/59-marks.js` | Dev mode MARKS: flag what sounds wrong while it plays, copy the list |
| `src/js/47-groove.js` | **Groove tools:** 4-bar phrases (`patFor`, `PHRASE`), cards that fit (`dealFit`; scoring reads explicit card tags via `cardTags`/`hasTag` — `HOOK_TAGS` in 21-hook-library.js, `BASS/GTR/STR/VIBE/MEM_TAGS` in 46a-cards.js; `TAG_RULES` is only the fallback for untagged cards, never score on card titles), picks/taste (`pickCommit` counts the card kept when leaving a layer, storage `dd_picks2`, `pickPersonal` capped +0.2/-0.25 within 0.3 of best fit; ★ = kept at least twice), `improvise`, undo and A/B (`pushHist`), MORPH, recorded knob moves (`S.lanes`, `playLanes`), DRUMMERS (`DRUMMERS`, `drummerOf`: the band's timing, swing, ghosts and fills; the FEEL step is gone since v1.438) |
| `src/js/47b-hookfit.js` | HOOK SPACE (batch 2): deal quotas (`dealQuotaOk`: a hook deal always offers a MELODY/LINE, at most one ARP; perc deals spread families), FIT TO BASS (`fitToBassPat`/`fitCycle`: tailors the picked hook around this bassline, explicit amount, undoable), GROWN (`grownCard`: one card grown from the bassline; its scoring constants named in one place as `GROWN_G`), LOOP 8 (`phrase8Pat`: patterns stay 4 bars, bars 5-8 play them differently), arp flavours + MAGNET + ladder SPREAD; v1.758 the FIT/GROWN arp shapes wear their world (italo falls, munich pulses, paris down-up). Corpus-informed target ranges (lead density, rest bars), never copied melodies |
| `src/js/48-review.js` | v1.480 Dev mode **REVIEW** (replaces RATE ALL): a queue derived from SOUNDS, the pattern libraries, every pack section and your saved grooves; every item plays in a seeded test groove (sounds blind A/B, patterns in the groove or soloed); KEEP / MAYBE / DROP, stars, comment and note, stamped with the version (stale after 3); an auto score from the groove scorer's note checks (offline planner); COPY FOR PROMPT and COPY TEXT. One owner of the sound (start() is blocked while it is open), everything put back on leaving. Also `libPatterns(p)`, the pattern library MINE lists, and `PERC_NAMES`. v1.481 focus tabs HOOK SOUNDS, GROOVES, SONG MOVES, REPORTS (ALL keeps everything), staleness by fingerprint (`revFp`); 🐞 REPORT A PROBLEM (`reportSheet`, `dbgReport`, errors in `DBG_ERR`) saves into REVIEW |
| `src/js/48b-tonight.js` | 🌙 **TODAY** (dev, MENU › DEV): every listening test in one queue — 36 items: 27 after the v1.769 verdicts batch, plus the v1.778 corpus-fix five (hook rest bars per world behind `REST_OFF`, perc density thinning behind `PTHIN_OFF`, per-world chank/bass shapes behind `GTRW_OFF` with the `WGATE_OFF` pick, strings register + pad lengths behind `STR_PAD_OFF`, the raised bass-approach rate behind `APPR_RATE_OLD` — the render-vs-corpus gaps closed at their levers, judged parts isolated on minimal beds), plus the v1.770 FIT/GROWN second takes (the v1.751/v1.752 FIT GENTLE and GROWN fixes re-heard: written vs FIT GENTLE, written vs grown line, grown line vs grown arp in italo, grown raw vs grown+FIT — the fit/grown hook pats built per setup in `TN_HF` from `fitToBassPat`/`grownEv` with a seeded r, on a drums+bass+hook bed, cleared by `tnResetAB`) (Wim's v1.763 session closed the decided items — calibrated drummers, curation, melody guarantee, bass approaches, LOOP 8 double approach, four-floor LIVE, tom fills, arp italo, chic+funk lines — and their A/B scaffolding was deleted from the engine; the winners are simply how the app plays). What is left: the still-unrated items (arp paris, the Impro-Visor flourish vocabulary, the strings batch's written conversational lines + world-weighted dealing, the chords-taste items: stay vs oscillate, plain vs rich voicings, sus2, the italo rotation, Impro-Visor part 2's corpus-weighted perc/strings dealing behind `PERCW_OFF`/`STRW_OFF`, the brass fix vs the pre-fix patch values behind `BRASS_OLD`, the moog+house bassline group), the inconclusive ones rewritten so they can be judged (levels peak and the bass world vote re-asked now the brass is fixed, the engine-conflicts fixes on isolated beds, four-floor cosmic in plain words, the cabasa re-ask: the shaker voice got midrange body in v1.769, old bands behind `CB_BODY_OLD`), the v1.766 held-items additions (shadow-hook materialisation behind `SHADOW_OLD`, fill accounting behind `FILLACC_OLD`), and the v1.769 fix items (the italo line's bite vs the polite line in `TN3_POLITE`, the dub hold's growl: same line on the sub-only tone vs the growl tone) — plus the bassline groups (rewritten BASS_LIB cards as old-line vs new-line items on a drums+bass-only bed, pre-batch strings in `TN3_OLD`, behind the `BASS_OLD3` flag in `GEN.bass`) — each A/B behind a flag that keeps the previous behaviour reachable until rated, see the TODAY rule in CLAUDE.md; append-only ids so saved ratings survive (ratings for removed ids stay in `dd_today`, never shown); same seeded groove per item (canonicalised deal + session snapshot, so an item is identical every open), sides switch live, one plain question, stars advance + auto-play, results in `dd_today` (the old `dd_tonight`/`dd_tonight3` stores migrate into it on load) with COPY RESULTS plain text; reuses REVIEW's groove restore |
| `src/js/48d-tonight3.js` | 🌙 **TONIGHT 3** (dev, MENU › DEV): the bassline suite — the 11 BASS_LIB cards the v1.754 bass batch rewrote in place, heard old line vs new line in 4 style-group items (chic+funk, italo, bounce+dub, moog+house) on a drums+bass-only bed, with a line stepper for multi-card groups; the pre-batch strings live in `TN3_OLD` in this file (from git 21d4973^) behind the `BASS_OLD3` flag in `GEN.bass`, reset on leaving; results in `dd_tonight3` with COPY RESULTS plain text; reuses REVIEW's groove restore. Separate from TONIGHT TWO, which it does not touch |
| `src/js/48-rolledit.js` | RE-ROLL, the hook's new melody inside 🎲 ANOTHER (`hookNewNotes`), FIT to the chords (`fitK`), HUM IT for hook and bass (`humNotes`, `humApply`, `humSheet`: 4 bars, best of 3 takes, ◂ ▸ ▲ ▼; v1.446 MIX with the bass cards `humCards`, `humBlend`; v1.453 the bass hum sets the key and scale `humKey`, ↶ OLD KEY), chord slots; a tap on the roll opens the writer |
| `src/js/30-blocks.js` | **The Track step.** `BLOCKS` (8-bar blocks as data), `SONG` (AUTO order), `MOVES`, `LIVE` (live move buttons) |
| `src/js/31-packs.js` | **Song packs:** `PACKS` (one song recipe per style), each pack's song map (`map`, fitted to the chosen length by `packOrder`), build-ups, landings, fills, the pack card preview |
| `src/js/32-shape.js` | Sound knobs ATTACK, LENGTH, TONE and EVOLVE for bass, chords, guitar, hook and strings |
| `src/js/33-blockset.js` | Block settings: shape each block of the song (`S.blkSet`, applied in `blkApply`) |
| `src/js/34-songstrip.js` | **The song screen:** the tiles are the song in playing order (`songTilesBuild`, names from `runNames`), PLAY from the selected tile or LOOP TILE (`songPlaySel`), jump (`songJump`), the pack sheet (`packSheet`: all 11 packs with shape + plain sentence) and HEAR THE MOVES (`hearMovesToggle`: the selected pack's major moves on your groove, 4 bars each, named while they play) |
| `src/js/34b-song-start.js` | v1.485 THE WAY INTO A SONG: SONG's first two full-screen tabs (before ARRANGE and MIX). PACK (`songStartDraw`): one of 4 fitting packs (`songPackChoices`) with the song's shape (`packPrev`) and HEAR THE MOVES; then LENGTH (8 lengths with shape strips), TO THE SONG starts the song. No moments preview or pack tuning (removed v1.629-v1.631) |
| `src/js/40-audio.js` | Audio graph: buses, per-part low-pass, music sweep filter, effects, tape grit |
| `src/js/41-drums.js` | TR-808 / 909 / 707 drum machines rendered to one-shots; `hit()` and drum wrappers |
| `src/js/41-plaits.js` | Drum models ported from Mutable Instruments Plaits (analog kick, snare, hi-hat), rendered into the kits |
| `src/js/42-voices.js` | Bass, guitar, chords (Rhodes, piano, pad, strings), hook, string line voices |
| `src/js/43-mi.js` | Bridge to the Mutable Instruments audio thread (`miPost`), per-part LPF defaults |
| `src/js/44-vocals.js` | Vocal hook playback, worn textures, loaded or recorded clips only |
| `src/js/44b-studio.js` | STUDIO: every microphone take is cleaned up automatically (noise, room, EQ, rebuilt top end) |
| `src/js/44c-sing.js` | SING: the one-button vocal take (count-in, 4 bars, cut to 1/2/4 bars, KEEP/AGAIN, KEEP SINGING takes) |
| `src/js/50-sequencer.js` | Transport and `schedStep()`. `PLAY.<part>(x)` plays one 16th for one part |
| `src/js/50a-phrase-own.js` | **Phrase ends: one owner** (align-to-corpus stage A). At the end of bars 4 and 8 of the groove one part owns the phrase end (`pownOwner`: the drummer by default, else the part whose card asks for runs, a phrase-end card always); every other part plays its usual bar (`pownUsual`: bar 4 = bar 2 again) and its play-time phrase-end figures stand down (`pownMay`). Flags `PHRASE_OWN_OLD`, `PICKUP_OLD` (the soft snare pickup ghost, kept) |
| `src/js/50a2-eight-bars.js` | **Eight bars, not four plus four** (align-to-corpus stage B). In the groove, bass, keys and guitar change one start (moved, left out, added) in two of bars 2, 3, 6, 7 (`ebBars`, three in LIVE; `ebChange`), the hook one note in bar 6 or 7; called from `shapePatPass` through `ebPat` (cached per pattern, seeded per groove). Flags `EIGHT_OLD`, `EB_HOOK` |
| `src/js/22-pattern-libraries.js` (stage C) | **On the beat** (align-to-corpus stage C): `KEYS_BEAT` (keys rhythms that state the beat, indexes 4000 + i, so `keysAll` and every saved 3000 index stay as they were), four `KEYS_HELD` and seven `GTR_LIB` entries appended, and a per-world lean on the whole deck (`cardcLean`, `CARDC_TILT`; `keysDealL`, `keysHeldPick`, `gtrDealG`). HOUSE not leaned. Flag `CARDC_OLD` |
| `src/js/00b-spread.js` | **The part spread** (align-to-corpus stage D): the `SPREAD` table (keys top line / open voicing / floor / ceiling / how far over the hook, strings octave gate per world / lane lifts / chord width, the bass's lowest key note; `worlds` = where it applies, HOUSE not steered), `spreadCfg(part)`, `spreadTopLine`, `spreadOpen`, `spreadHookCap`, `spreadStrOct`, `spreadStrLanes`. `SPREAD_OLD` = the registers as before; `SPREAD_ONLY` = one part only (TODAY). Read by `bassTonic`/`underHook` (00-core), `voiceOct`/`voiceStrLineLane`/`keysNote` (42-voices), `keysFloor`/`strNotes`/`strLane`/`PLAY.keys` (50-sequencer) |
| `src/js/00c-harmony.js` | **The layers agree on the chord** (align-to-corpus stage E): the `HARM` table (`col` = the Sound World's chord-colour palette, `dom` = the softened dominants per world, `root` = rootless keys voicings state the root; `worlds` = where it applies, HOUSE not steered), `harmCfg(switch)`, `harmColPick` (the keys card, 46a-cards `applyCard`), `harmDom`/`domSoftMode` (00-core `domSoften`, the chord track's fingerprint), `harmRoot` (`PLAY.keys`), `harmStrTriad` (`strNotes`), `harmSide` (TODAY). `HARM_OLD` = the chords as before; `HARM_ONLY` = one switch; `HARM_COLFORCE` = a TODAY side's colour; `HARM_ANYWORLD` = lab only. A groove without a Sound World is not steered |
| `src/js/50b-flourish.js` | Runs and fills at the end of a phrase (hook, strings, bass, guitar): `flBar` picks a named transform from the `XFORM` table (classics + enclosure/passing/triplet/split, each weighted and guarded; `XFORM_OFF` keeps the classics-only A/B), `flPlay` plays it, `flOrnament` draws from the `ORN` table (grace/turn + mordent/double grace/enclosure); ✨ FLOURISH sets `spec.runs` |
| `src/js/50c-synergy.js` | SYNERGY: bass locks to the kick, guitar to the hats, chords out of the drums' way, room under the hook/vocals, `BAND_DYN` per section, variation levels (`LVL`/`lvlOf`: A–D by block role, repeat visits escalate, velocity factor + fill/density policy applied in `lvlPlan` in `30-blocks.js`), `busyClash` keeps clashing cards out of a deal; v1.452 the pocket map (`pocketBar`), band hits on the and-of-4 (`bandHit`), call and response (`synAnswer`), the energy curve (`synBar`, `SEC_E`, `SYN_ARC`), section voicing (`secVoice`); v1.455 `fitPass` fits chord and bass patterns to the drums when they are made (cards show it, MINE untouched), band hits and answers vary per groove (`HIT_SHAPES`), `S.synOff` turns all of it off for the A/B; v1.444 the band leaves room for drum fills, and the last bar before a step up builds together (`b._bld`: band swell, 8th bass, chords on every beat) |
| `src/js/50d-str-follow.js` | v1.475 **Strings with the chords**: held string notes glide onto the new chord on the change (passing chords skipped), pushes land on the new chord, swells on a change start an 8th early, string chords voice-led (`strVoiceLead`); A/B in the dev MENU (`S.strFollowOff`). The new cards GLIDING PAD (`strGlidePad`, one voice moves at a time) and COUNTER MELODY (`strCounter`); string deals hold four different roles (`STR_ROLE`, `strRole`) |
| `src/js/55-strip.js` | The always-listening note strip and KEEP |
| `src/js/60-ui.js` | Drawing (tiles, blocks, mirror ball), `refresh()` |
| `src/js/60b-mixer.js` | v1.490 THE ONE MIXER (`mixBoard`): a row per part (level in dB, S, M; tap the name for FILTER, GRIT, SPACE/ECHO with values), RESET LEVELS (whole-track presets removed v1.703; master is six sliders + VINTAGE under THE WHOLE TRACK in SONG › MIX, `masterBoard` in 60-ui.js). Used by the MIX step (the walk's 11th step), the MIXER sheet and SONG › MIX (ON/OFF names its tile; ON is a filled part-colour chip) |
| `src/js/70-sheets.js` | Settings, vocal hook sheet, recording |
| `src/js/70b-listen.js` | 🛋 LISTEN TEST (dev, MENU): a blind A/B of synergy on and off, 8 bars each, vote A / B / SAME, next groove by itself, COPY the tally |
| `src/js/80-main.js` | Button wiring and boot |
| `src/js/81-welcome.js` | v1.487 the first start (`welcomeShow`: HEAR IT, one FULL interface (SIMPLE removed v1.720; last SIMPLE commit 9b9fff7 v1.718)), AUTOSAVE into MY GROOVES from the first pick (`autoArm`, `autoSaveNow`, 💾 `saveBtnDraw`), the mode under tempo and key (`modeChip`), the install offer after a first finished groove (`installOffer`, `firstGrooveDone`) |
| `mi-worklet.js` | Audio-thread voices ported from Mutable Instruments Plaits and Rings (MIT, Emilie Gillet) |

Files in `src/js/` are joined in name order, so the number prefix is the load order.

## Read this first: how a note gets played

1. **State.** Everything the user picked lives in one object `S` (`10-state.js`): tempo, key, pack, and `S.players[part]` with each part's pattern (`pat`), card settings (`spec`) and sound.
2. **Cards.** Picking a card (`applyCard`, `46a-cards.js`) writes `spec` and asks the generator for a pattern (`GEN.<part>`, `24-generators.js`), using the text libraries in `22-pattern-libraries.js`.
3. **Song plan.** In song mode the pack (`31-packs.js`) turns blocks (`30-blocks.js`) into a plan of bars: which parts play, fills, drops, filter moves.
4. **Clock.** `clockTick` (`50-sequencer.js`) runs ahead of the audio clock and calls `schedStep` for every 16th; `PLAY.<part>(x)` turns that step's note into sound.
5. **Sound.** Voices (`42-voices.js`, `45-sounds.js`, the worklet `mi-worklet.js`) and drums (`41-drums.js`) play into the mixer and effects built in `40-audio.js`.
6. **Screens.** The BUILD screen is `46c-walk-screen.js` + `46d-tweak.js`; the SONG screen is `34-songstrip.js`; pop-up sheets are drawn with `sheet()` in `70-sheets.js`.

Comments start with the version that added the code (`v1.194 ...`), so `git log -S` finds the reason quickly.

## Common changes

**Add a sound preset:** add `[id, name]` to `SOUNDS[part]` in `45-sounds.js` and its recipe (drum kits: `KITX` in `41-drums.js`; bass and hook tones: `BENV`/`LEADP` in `mi-worklet.js`). Add a level trim to `TRIM` if it is louder or quieter than the rest.

**Add a scale:** add it to `SCALES` in `00-core.js`; chords are built from it by `applyScale()`.

**Add a knob:** add it in `knobsFor(part)` in `46d-tweak.js` (label, get, set, show) and read it with `kn(part, name, default)` where the sound or pattern is made.

**Change Sgt. Groove:** his lines are in `SGT` and `DICE`, chord vibes in `VIBES`, in `46a-cards.js` and `46b-sgt-groove.js`.

**Add, rename or remove a button on a layer (ALWAYS do this):** update Sgt. Groove's hints in `SGT_HINTS` (`46i-hints.js`). A new feature gets a one-line hint that names its button; a renamed button gets its new name; a removed one loses its hint. The test `sgt_hints_point_at_real_buttons` fails when a hint names a button that is gone.

**Add a block:** add an entry to `BLOCKS` in `30-blocks.js` (blocks are 8 bars):

```js
{id:'stretch', name:'STRETCH', parts:['drums','bass','chank'], groove:'B', sweep:[.6,1],
 moves:[[0,'crash'], [4,'kickDrop',2], [7,'dub']]}
```

**Add a beat or a bass line:** add a string to `DRUM_T[era]` or `BASS_LIB[style]` in `20-part-basics.js` or `22-pattern-libraries.js`. Digits are velocities; bass letters are chord tones (`0` root, `o` octave, `3` third, `5` fifth, `b` seventh, `L` leading note, `-` hold).

**Add or change a pack:** `PACKS` in `31-packs.js`. A pack is one song recipe for one style: tempo, pump and swing, one fill, one build-up and one landing (plus the big versions for the way into the PEAK), one way down, what the BREAK is made of, and what INTRO, RIDE and OUTRO play (`blk`). The numbers come from the reference songs in the Song Analyzer corpus; the comment at the top of the file lists them.

**Add a move:** add a function to `MOVES` that marks the bars it touches, read the mark in `50-sequencer.js` (`barStart` or a `PLAY` function). For a live button, add it to `LIVE` and handle it in `applyLive()`.

**Add a part:** add its name to `PL` and `COL` (`00-core.js`), a generator to `GEN` (`24-generators.js`), a player to `PLAY` (`50-sequencer.js`), a voice (`42-voices.js`).

**Change a sound's default brightness:** `LPF_DEF` in `43-mi.js`.

**Change era defaults** (tempo, kit, bass style, tones): `ERA` in `00-core.js`.

## Versioning

Every update bumps `VERSION` in `00-core.js` by 0.001.

## License

Copyright © 2026 Superrated. Groove is licensed under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0): free to use, change and share for noncommercial purposes. See [LICENSE.md](LICENSE.md). The Mutable Instruments voice ports stay under their MIT licence.


## Fast export, fonts (v1.001)
- **EXPORT renders faster than real time.** `exportFast` (in `src/js/58-backup.js`) swaps the live engine for an `OfflineAudioContext` (`OFFCTX`, see `ensureAudio`), lets the normal sequencer plan the notes at pause points every 0.12 s of song time, records the same stem taps and then rebuilds the live engine. If it fails, `exportSlow` records in real time. The test `fast_export_matches_real_time` compares both and doubles as a sound check (levels, clipping, silent parts).
- **Fonts are bundled.** `src/fonts/*.woff2` (Barlow Condensed and Shrikhand, SIL Open Font License 1.1) are inlined by `build.py`, so the page needs no font server.

## Parts that fit together (v1.003, measured on 200 simulated grooves)
In `src/js/00-core.js`: every pitched note any part starts is kept for a moment in `SOUNDING` (filled by `MT`). `rubGuard(part, t, notes, ci)` lets a chord part (chords, guitar, string stabs) leave out a colour note (7th, 9th, 6th) that would sit a half step, a 9th or two octaves and a half step under another part's note or its own; root, 3rd and 5th always stay. `underHook` folds the chords' top notes down (an inversion) until they sit at or under the hook's middle note (`hookMid`), never under D3. The sequencer plans the parts in `PLAY_ORDER` (hook and strings before guitar and chords) so the guard sees what starts on the same 16th. `bassNote` never goes under E1, `chankHit` never over C6, and string hits through the special voices (pizzicato, orchestra hit, harp…) are logged for the MIDI export.

## Parts in different places (v1.004, checked against disco and disco house records)
Song mode already decides who plays in each section (density guard, hook rests, strip-downs, strings doubling the hook in the last PEAK). The groove only adds what happens inside a bar: `leadAt(t)` (in `00-core.js`) finds the hook note that starts now; a ringing guitar chord becomes a chop where the chords stab, and plays softer on a hook note in its register (`PLAY.chank`); string hits wait for the hook's gaps and string chords move above the guitar when it plays (`strLane`, `playStr`); a bass 2nd or 6th written on the beat lands on the nearest chord note. The chord knobs (BUSY, PUSH, CHOP, VOICE) now reach all 4 bars of a 4-bar rhythm, and PUSH moves the hit on the one to the last 16th before the bar; about a third of the stab chord cards are dealt pushed.
