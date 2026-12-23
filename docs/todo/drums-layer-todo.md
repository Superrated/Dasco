# Drums UI + sound editing
- [ ] v2.128 PUNCH shapes the hits (`drPunch`, knob store `pun`; `PUNCH_OLD`) and GHOSTS up to 0.6 of a snare (`ghostVel`; `GHOST_OLD`): built, the OLD knobs are still on until Wim has judged punch-* and ghosts-* in the chat.
- [x] v2.128 drums review (8.5): no two cards of a hand draw the same picture (was 56 % of the hands, `drumPicTwins`), claps yellow and open hats green on the cards; CLAP is a volume (store `cp`, unset it follows the snare as every groove did); the writer's messages sit over the top bar, not on LOAD CARD or the faces.
- [x] 2026-12-23 v2.106 WRITER (Wim): a tap is on or off, hold = softer, the cursor stays on its step; zoomed in the blocks in the picture are tapped themselves; arrows 76 px; pads show what stands on the step; CLEAR STEP is DELETE. v2.108: EVERY and CLEAR LANE are gone; a tap on a name in front of the grid opens that drum (`laneSheet`): six ready rhythms, SHIFT, MUTE, SOLO, EMPTY.
- [x] v2.110: beats played like the records (hats, pickups, claps), 13 new beats, BUSY in five steps, ROOM fully open 7 dB under the snare (was 23), PATTERN tab and both grids gone, KICK PITCH in KIT SOUND. PLATE was fine: +7 dB between the hits, the first measurement looked at the wrong thing.
- [x] v2.121 KIT SOUND's 18 dials measured on TR-909 and LIVE KIT, each drum alone, dial fully left / right. DECAY was fine on all six. Dead: kick TONE (its filter sat above the kick), clap SNAP; nearly dead to the right: snare, hat, open hat SNAP. Hats' TONE left was a volume knob (-13 dB), hat and rim SNAP left silenced them (-15 / -36 dB). Now TONE is a tilt around each drum's own middle (`KS_MID`, `KS_TILT`, loudness evened by `KS_TLEV`) and SNAP is the drum's own attack fading in or jumping out over a time that fits it (`KS_SOFT`, `KS_JUMP`, `KS_HOLD`: the clap's flurry of hands). Middle = as made. Test `kit_dials_all_do_something`. No TODAY item: nothing dealt turns these dials.
- [x] 2026-12-23 beta v2.076, WRITER (Wim): ends at bigger pads; EVERY, CLEAR STEP, CLEAR LANE, MIRROR in TOOLS, DELETE above the pads; 1 / 2 / 4 BARS button

- [x] 2026-12-20 KEYPAD FIRST again (beta): Wim worried the grid is too narrow on a phone (16 cells in ~290 px, ~18 px a step) — "this is why we went with the calculator style editor". The writer opens on the keypad every time; ▦ GRID is the whole-bar view (mute / solo, loop, where the hits are) and a tap on a cell jumps the keypad to that bar, step and lane, writing nothing.

- [x] 2026-12-20 TAP GRID second pass (beta): a lane name mutes / unmutes its lane, a hold solos it (a listening aid: LANE_MUTE, gated at the drum voices so fills and knob hits go quiet too, cleared when the writer closes; test `lane_mute_silences_the_lane`); a one-time hint replaces help text, ? shows it again; the grid follows the playhead, 🔁 loops the bar, picking a bar while playing loops it; one height per row.

- [x] 2026-12-20 THE TAP GRID (beta, Wim: "make the pattern editor visually more pleasing and easier to use", picked 1-3): the drum / perc writer opens on one bar large, a row of 16 cells per lane tapped straight on (the press cycle accent -> mid -> soft -> off), the 4-bar picture a slim strip that picks the bar, ‹ BAR n · chord ›; IDEAS ▾ holds SAME / VARY ALL / FILL / MIRROR, EVERY, CLEAR LANE / BAR and STEP MODE (the keypad, remembered in dd_kpstep; ▦ GRID goes back); compact top (smaller title, faces and tabs; the tab you are on outlined, DONE the one gold fill). Test `drum_tap_grid`; the keypad tests run in STEP MODE. Next (Wim's list 4-7): lane names mute / solo / sound, a first-time hint instead of help text, follow the playhead + loop the bar, one visual language pass; and the same grid for the guitar strokes.

- [x] 2026-12-20 EDITOR LOOK (beta, Wim: "the editor does not use the whole screen; the tweak screen and the pattern editor are not aligned"): every keypad writer fills the space under the top bar (it sat at the bottom with the app dimmed above it) and its picture takes the free height (`kpGrowPic`, at most +160 px); lane pictures show full lane names (KICK, SNARE, CLAP, HAT, OPEN, RIM; gutter 38 px); the drum writer shows the GHOSTS / OPEN HATS / FILLS hits dimmed and dashed like the roll; the tweak roll takes the editor's lane colours and, for perc, its names and order (HIGH LOW SHAKER BELL TAMB). Next (Wim's list): tap the roll to open the editor at that step.

- [x] 2026-12-20 RIDE OUT (beta, Wim: the ride is not really a disco or house sound): RIDE DISCO is no longer dealt (600 test deals: 10 -> 0; it stays for saved grooves), no ride on the song-mode peak (song packs, EPIC landings, disco packs), flag `RIDE_OLD`; the roll row and the KIT SOUND row are RIM now (the old roll row showed rim shots labelled RIDE; an old saved ride is labelled RIDE / RIM/RD there). No TODAY item: a deal share and song-mode peaks, Wim decided by ear.

- [x] 2026-12-20 (beta v2.012, Wim): KIT SOUND gets SNAP on clap, hat, open hat and ride (every drum TONE / SNAP / DECAY, 18 dials; the click pitched per drum, `KS_CLICK`); the tweak roll shows what GHOSTS, OPEN HATS and FILLS add at play time, dimmed (`drumKnobHits`, test `drum_roll_shows_knob_hits`).

## Phase 1 UI
- [x] Editor lanes clear, busy audit browser
- [x] Plain labels, group order (v1.700)

## Phase 2 sound editing (max 2 params per sound) — superseded by KIT SOUND v1.787 below
- [x] Kick: KICK PITCH + PUNCH
- [x] Snare/clap: level + clap tone/length
- [x] Hats: level + open hats
- [ ] Perc: tone + decay

## Phase 3 verify
- [ ] Browser editor

## Open: four-on-the-floor share is far above the corpus target
- [x] Measured on v1.783 (200 seeded deals per world): share of dealt drum-card bars that are four-on-the-floor: live 68% (target 30%), cosmic 55% (target 22%), italo 86% (target 85%, fine). Single cards: live 56%, cosmic 29%. The kernel pick (v1.778) is too weak and the best-scored pick pushes it back up. Test `drum_weights_match_the_records` fails on this. DECIDED (Wim, 2026-12-14): leave as is.

## KIT SOUND (v1.787, Wim's design 2026-12-13)
- [x] Dedicated KIT SOUND screen (chip on the drums tweak page): one row per drum — TONE + DECAY for every drum, SNAP for kick and snare; the kick has NO tune knob (kickRate() tunes it to the key; DECAY past centre only rings it a touch longer, capped so the pitch barely moves)
- [x] Wiring in 41-drums.js: ksToneNode / ksSnap / ksDecay read the tone_/snap_/dec_ drums knobs at hit time (hats included via ksChain); centre 0.5 = the kit as made, every path a no-op, so untouched grooves sound identical; snare/clap DECAY folds into their existing tail cuts (factor exactly 1 at centre)
- [x] PUNCH + ROOM (kit-wide, existed in sndKnobs but were unreachable) now on the drums MIX page: FILTER, PUNCH, ROOM, GRIT, SPACE, LEVEL
- [x] Rule from Wim: at most 8 knobs per page (drums NOTES is the fullest at 8)
- [x] Test kit_sound_screen (chip, 6 rows, 14 dials, no TUNE, drag writes the knob, playback with knobs at extremes throws nothing)
- [x] Band B (v1.791): Otto speaks the drums hints in his own voice; his face animates only while the drums sound
- [ ] Drum-room trim in LIGHT: UNDECIDED (Wim). The perf-roads audit prices trimming/dropping the drum-room reverb in LIGHT at ~-10..15 ms/s of the 454 -> 380 gap (docs/perf-roads.md, road 2). If approved it ships as its own TODAY item, separate from light-32k. Owner: decision Wim; build Knipoog if approved. Do not fold into another batch.

## Editor (v1.837, Wim 2026-12-14: pattern editor graphics)
- [x] Picture pass on every keypad: counted grid (16ths/beats/bars), the typed step lit as a gold column; drum, perc and guitar pictures are coloured lanes with names (colour swatches on short phones), hits as cells (accent full, plain smaller, ghost outline); the sound keys wear their lane colour.
- [x] Two sounds at once: a different sound tapped within 0.4 s lands on the same step (kick + hat); the same sound again types the next step.
- [x] v1.845 a copied 2-bar beat repeats over four bars (bars 3-4 were silent); every keypad opens short patterns written out.

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.

- v1.860 (Claude): looser band feel behind FEEL_OLD, TODAY `band-feel-looser` waiting for Wim's ear. Open: disco hats sit ~10 ms late after the ×3 pocket (push them ahead?), hook velocity floor 0.74.
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER (`50a-phrase-own.js`, `PHRASE_OWN_OLD`): in the groove the drummer fills (written bar-4 figure, tom fill, crash) only at a phrase end the drums own, the default. Open for Wim's ear: the soft ghost snare on the last 16th of every second bar (`PICKUP_OLD`, kept; TODAY `drum-pickup-ghost`). Lab: drum fill 1.8x -> 1.55x (1.3x without the ghost; records 1.1x).
