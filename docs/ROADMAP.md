# Roadmap: two agents side by side (Wim, 2026-12-24)

From the full assessment. Four phases; in each, agent SOUND and agent SONG work at the same time, each in its own files. The readable version is Wim's doc
"Disco Dasco: the full assessment", tab Roadmap. This file is what the agents work from: tick your own lines, never the other lane's.

**Start a chat with:** `You are agent SOUND. Read docs/ROADMAP.md and do your next phase.` or `You are agent SONG. Read docs/ROADMAP.md and do your next phase.`

## Lanes

| | SOUND | SONG |
|---|---|---|
| Owns | how it sounds: instruments, levels, effects, playing | what gets picked and what you see: dealing, songs, export, screens |
| Files | `src/js/40`-`45` (not `44f-entries.js` deal weights), `src/js/50*`, `mi-worklet.js`, `data/kits.json` | `src/js/24*`, `30`-`33`, `46*`-`48*`, `58*`, `70*`, `src/style.css` |

Shared, so small edits and pull first: `00-core.js`, `44f-entries.js`, `tests/run.py` (add your tests next to the ones of your lane), `docs/HANDOFF.md` (own paragraph only).

1. Change only your own files. Need something in the other lane? Add a line under Requests below; the other agent takes it first.
2. `git pull --rebase` before you start and before you push. A version clash takes the next number.
3. Named tests plus `sh tools/quickcheck.sh push` green before the push, then `sh tools/ci.sh wait`.
4. Sound changes: blind pairs in your own chat, one at a time, results in `docs/listening/`.
   **Every listening test has vocals in it** (Wim, 2026-12-24: "rule from now on"): the same take on both sides, in the groove's key and tempo, so he judges the change under a singer. The singer to use is in the PRIVATE repo: `Dascopriv/vocals/time-pills/` (read its README: private tests only, never in this repo or the app). `vox.py` is the spare.
5. A phase closes when both lanes are done. Finished early? Start your own next phase.

## Phase 1: balance and contrast

SOUND
- [x] Automatic balance per groove: NOT BUILT. With a singer (2026-12-24, `docs/listening/chat-2026-12-24-boring.txt`) it lost two blind pairs of three, but in the last one Wim did not notice the strings on EITHER side: level is not what is wrong.
- [x] Strings that can be heard: COUNTERS THE HOOK (the string card in 5 of 23 dealt grooves) was always pulled an octave down, into the guitar and chords, because its home could not be measured (`homeDefault`, 00b-spread.js). Fixed; Wim heard it blind with a singer.
- [x] Runs (`50r-showtime.js`, `SHOW_OUT`): all four judged blind with a singer. In: relay, harm (three voices), hookrun (half as often). Out: fall, small. Wild piano and wild organ are chosen.
- [x] ONE-CHORD TRANCE on a bright piano rings one chord for 8 bars: LEFT AS IT IS. Held against a stabbed rhythm on M1 PIANO, blind with a singer (2026-12-24): "both are good". (Keeping held rhythms off one-chord cards also broke `dealer_remembers`.)
- [x] WRITES ITS OWN ANSWER (`strGram`, `GRAMANS_THIN`): every real gap, an octave up, ringing notes, a phrase that moves, level with a hook (`GRAM_UP`). Wim, blind: "I like A better but both good" (A = this).
- [x] LFO (`46j-lfo.js`, 2026-12-24): ten ready-made moves (`LFO_MOVES`), volume / decay / echo / space next to the filter, 1/16 to 4 bars with triplets, one AMOUNT slider, a tremolo that comes in late on held notes, grows from verse to PEAK (`LFO_GROW`). Wim's ear is welcome on each move.

SONG
- [x] Pattern B by itself in the verses: decided against (Wim, blind, with a singer: the verse as it was). While a vocal sings in the verse the hook rests and arrives with the hook block. Found on the way: the hook now stops where the voice comes in (`voxFloorRest`).
- [x] A smaller verse (`30c-contrast.js`): on, at half strength (Wim, blind: "In between a and b would be best").
- [x] A bigger last peak (`30c-contrast.js`): second clap, tambourine and wider hook, high strings that swell in over two bars; earlier peaks a touch lower. Wim: "B new yes".
- [x] Phrase ends in songs: one owner, as in the groove (`PSONG_OFF`); the band hit once per block at bar 4, the relay at most once in 16 bars and before a PEAK.

Side chat (Wim, 2026-12-24)
- [x] The band moves over 8 bars in a finished groove (`50s-band-moves.js`), and FRESH / GROWN hooks play all four bars (`hook4`).

## Phase 2: character and sharing

SOUND
- [x] Bass character 250-1,000 Hz (`BCHAR_OFF`, `BASS_CHAR`): lost its blind test with a vocal (FRENCH, ROUND bass, 2026-12-24). Stays off.
- [ ] A bass with more edge under a piano or pad (the pick itself is dealing: request to SONG).
- [x] Less 250-400 Hz in HOUSE PIANO and the pads when the bass is busy: NOT BUILT. Up to 6 dB less there under a busy bass, blind with a singer (2026-12-24): slight preference for the piano as it is.
- [x] Twin kits apart (2026-12-24, blind with a singer): DMX shorter kick, brighter snare, tighter hats ("I like b better" = new), SP12 untouched (DARK HOUSE plays on it); LINN a tight kick of its own, it was the 707's (the new one, "both ok though").

SONG
- [x] Loudness at export: CLUB -9, STREAMING -14, SOFT -16 LUFS, peaks under -1 dBTP (`58e-loud.js`); for the WAV and the MP3.
- [x] Soft packs louder: measured on two grooves, the 11 packs peak within 1 dB of each other (-8.6 to -9.5); the difference was in whole songs, and the export level takes it away. No pack changed.
- [x] One extra stem with only the effects (`fxStem`).
- [x] Plain words on the export sheet.

## Phase 3: variety and detail

SOUND
- [x] 3-4 variations per percussion hit: NOT BUILT. Four takes per hit (struck elsewhere, brighter, duller, other beads), CONGAS, blind with a singer (2026-12-24): slight preference for the one recording as it is.
- [ ] A bright tap on harp, marimba, bells, glass.
- [ ] A different bow noise per violin sound.
- [x] Twin sounds apart (2026-12-24, blind with a singer; every new one was preferred or "both good"): HORN ENSEMBLE (was SOFT HORNS), SAMPLER POLY (was VELVET STAB), SOLINA and OB-X (were POLYSIX), ENV PHASE (was TELE PHASE). JUNO PLUCK stays: chosen by ear on 2026-12-20.

SONG
- [x] Lower odds for a card or sound that was just dealt (`46n-dealmem.js`, on this phone, twelve deals back). Twelve grooves in a row (`tools/lab/session.mjs`): the same card as in the last four grooves, hook 34 -> 9 %, strings 21 -> 7, percussion 15 -> 6, chords 10 -> 1, bass 5 -> 0; the fit of the offered cards the same.
- [x] Spread the favourites: GROWN in about every other deal (was nearly all; FRESH stays in every deal, Wim 2026-12-21), the three holding strings ways take turns with library cards.
- [x] A small chance for sounds no world listed: WOBBLE, FLATWOUND, FM BRASS, FM E.PIANO, BIG SUPERSAW, JUNO WARM LEAD (`SND_GUEST`). The rest had been kept out by Wim's ear and stays out; a leak in GROWN that let them in is closed.
- [x] No two percussion cards with nearly the same rhythm in one deal (four hits in five the same = a twin).

## Phase 4: comfort and speed

SOUND
- [x] Faster first PLAY (0.5 -> 0.1 s, slow phone 1.4 -> 0.45 s) and NEW CARDS on chords, bass, guitar, hook (0.15-0.3 -> 0.01-0.09 s, slow phone 0.5-1.0 -> 0.05-0.3 s): dealt beforehand while nobody taps, `47j-ready.js` (done by SONG).
- [x] Measure again: 20 new grooves of v2.133 (last night) next to v2.180, rendered and measured (Wim: 20, automatic). Loudness against the drums, old -> new: hook -3.8 -> -4.7 and steadier (spread 2.0 -> 1.6 dB), chords -6.8 -> -8.2, guitar -8.9 -> -12.4 (15 grooves; watch it), strings -10.6 -> -10.6, 250-400 Hz -10.6 -> -13.4 dB of the mix. Found and fixed: runs on HARP and GLASS 2-5 dB over the drums (`runStruck`).

SONG
- [x] Tap a pack = hear its first drop.
- [x] ARRANGE: drag a tile to move, hold to copy or remove.
- [x] MASTER presets WARM, LOUD, OPEN.
- [x] Switch-knobs that look like switches (11 of 104).
- [x] Clear names for the two mixers; PHONE AUDIO opened up in SETTINGS.
- [x] Cut-off line in My grooves; the message over the writers' top bar.

## Requests

(done, SOUND 2026-12-24: PIZZICATO, HARP, GLASS, CELESTA, MARIMBA stood 5 dB lower whenever the engine's stereo output was not in their channel; always stereo now, 3 dB up on what you mostly heard)
For SOUND: `record_fit_redeal_today_items` fails 1-2 times in 10 (also on v2.160): in TODAY item rfredeal-bass side A and B sometimes get another hook card (GOSPEL ROLLS / CHICAGO NUDGE); not the judge's clock (seeded deals ignore it), so something of the app's random opening groove leaks into tnSetup
(done, SOUND 2026-12-24: WORN SAMPLER is a hook sound, dealt in LIVE and FRENCH, not ITALO; blind with a singer: "both sound good, slight preference for b" = the worn one)
(done, SONG 2026-12-24: hooks dealt an octave lower in LIVE / FRENCH and a calmer ITALO were both built, heard blind with a vocal and turned down; nothing shipped, see `docs/listening/chat-2026-12-24-low-italo.txt`)
