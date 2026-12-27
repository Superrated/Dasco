# Groove

A groovebox for disco, space disco, French and disco house, made for the phone, by Superrated.

**Play it: https://superrated.github.io/Dasco/**

- **BUILD:** pick a style, then one card per layer (drums, chords, bass, guitar, percussion, hook, strings). On every layer you can also write your own (MINE). Add vocals (THE BOOTH, a
  file, or a free recording), sample a loop (your song, a free record with credits, live radio, a file), and mix.
- **PATTERN A, B:** a second pattern with its own notes, loop, vocals and chords.
- **SONG:** pick a song pack and a length; the tiles are the song in playing order. Tap a tile and edit it.
- **MENU:** new groove, export (WAV, MP3, MIDI, stems, tabs, lead sheet), your grooves, backup to a zip.

## Install on your phone


- **iPhone (Safari):** open the link, tap Share, then *Add to Home Screen*.
- **Android (Chrome):** open the link, tap the menu (three dots), then *Install app*.

It works offline after the first visit. Updates arrive the next time you open it with internet.
Files for this: `manifest.webmanifest`, `sw.js` (offline cache, written by the build), `icons/`, `.nojekyll`.

## Working on it

| | |
| --- | --- |
| Rules for every chat | `CLAUDE.md` |
| Where the app is now | `docs/HANDOFF.md` |
| What each source file holds | `docs/code-map.md` (from the comment at the top of each file: `python3 tools/codemap.py`) |
| All other documents | `docs/README.md` |
| Tests | `tests/README.md` |

```
python3 build.py          # writes index.html, lazy.js, dev.js (test tools), sw.js and dist/ (none of them in git)
python3 build.py --bump   # the same, version +.001: once, right before you commit what you publish
```

A push to `main` is live: `.github/workflows/pages.yml` builds it and publishes only what the app needs. The build strips comments, so debug in `src/`.
Files in `src/js/` are joined in name order; the number in front is the load order. New code follows `.prettierrc`; do not reformat whole existing files.

- **Errors:** never an empty `catch (e) {}`. `catch (e) { quiet(e); }` is silent for players and logged once in dev mode (tap the about line in MENU seven times).
- **Saving:** every key of the state `S` is saved with a groove (`SONG_KEYS`, `46f-grooves.js`) or listed as session-only (`SESSION_KEYS`). A test guards it.

## How a note gets played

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

**Change Sgt. Groove:** his lines are in `SGT` (`46b-sgt-groove.js`) and `DICE` (`46a-cards.js`), chord vibes in `VIBES` (`46a-cards.js`).

**Add, rename or remove a button on a layer:** update Sgt. Groove's hints in `SGT_HINTS` (`46i-hints.js`). A new feature gets a one-line hint that names its button; a renamed button gets its new name; a removed one loses its hint. The test `sgt_hints_point_at_real_buttons` fails when a hint names a button that is gone.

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

## Parts that fit together (v1.003, measured on 200 simulated grooves)
In `src/js/00-core.js`: every pitched note any part starts is kept for a moment in `SOUNDING` (filled by `MT`). `rubGuard(part, t, notes, ci)` lets a chord part (chords, guitar, string stabs) leave out a colour note (7th, 9th, 6th) that would sit a half step, a 9th or two octaves and a half step under another part's note or its own; root, 3rd and 5th always stay. `underHook` folds the chords' top notes down (an inversion) until they sit at or under the hook's middle note (`hookMid`), never under D3. The sequencer plans the parts in `PLAY_ORDER` (hook and strings before guitar and chords) so the guard sees what starts on the same 16th. `bassNote` never goes under E1, `chankHit` never over C6, and string hits through the special voices (pizzicato, orchestra hit, harp…) are logged for the MIDI export.

## Parts in different places (v1.004, checked against disco and disco house records)
Song mode already decides who plays in each section (density guard, hook rests, strip-downs, strings doubling the hook in the last PEAK). The groove only adds what happens inside a bar: `leadAt(t)` (in `00-core.js`) finds the hook note that starts now; a ringing guitar chord becomes a chop where the chords stab, and plays softer on a hook note in its register (`PLAY.chank`); string hits wait for the hook's gaps and string chords move above the guitar when it plays (`strLane`, `playStr`); a bass 2nd or 6th written on the beat lands on the nearest chord note. The chord knobs (BUSY, PUSH, CHOP, VOICE) now reach all 4 bars of a 4-bar rhythm, and PUSH moves the hit on the one to the last 16th before the bar; about a third of the stab chord cards are dealt pushed.

## Fast export, fonts (v1.001)
- **EXPORT renders faster than real time.** `exportFast` (in `src/js/58-backup.js`) swaps the live engine for an `OfflineAudioContext` (`OFFCTX`, see `ensureAudio`), lets the normal sequencer plan the notes at pause points every 0.12 s of song time, records the same stem taps and then rebuilds the live engine. If it fails, `exportSlow` records in real time. The test `fast_export_matches_real_time` compares both and doubles as a sound check (levels, clipping, silent parts).
- **Fonts are bundled.** `src/fonts/*.woff2` (Barlow Condensed and Shrikhand, SIL Open Font License 1.1) are inlined by `build.py`, so the page needs no font server.

## License

Copyright © 2026 Superrated. Groove is licensed under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0): free to use, change and share for noncommercial purposes. See [LICENSE.md](LICENSE.md). The Mutable Instruments voice ports stay under their MIT licence.
