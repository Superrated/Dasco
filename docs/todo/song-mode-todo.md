# Song mode UX

- [x] v1.859: mayAlter(note) shared guard wired into sibEvent / articPat / arrPat — song-mode transforms never move fix/anch-marked (user-written) notes.
- [x] B groove LIFT UI cycle (v1.706)
- [x] Part toggles UI B PARTS cycle (v1.708)
- [x] Roll B variations (v1.707 ROLL B)
- [x] EDIT TILE NEXT bug fix v1.705
- [x] Arrange energy label v1.709, VOCALS tab v1.711
- [x] Song batch labels/icons v1.713, bigger batches default
- [x] EDIT TILE hints/icons/preview v1.715, graphics/coherence v1.717 energy bar, no small pushes
- [x] Verify browser edit tile PASS
- [x] Big batch v1.718: B A/B preview, tab icons, editor EDIT NOTE/BAR groups, SIMPLE welcome/settings cleanup
- [x] Verify v1.718 live PASS (version check: 1.717 stale, reload to 1.718)
- [x] Real graphics/coherence batch spec (whole-song energy strip from actual plan, ladder verdict, de-cramp blkPanel B controls) — done in v1.723 below
- [x] Real graphics/coherence batch v1.723: tile skylines (real 8-bar plan), whole-song shape strip + ladder verdict, big pack shapes, length shapes+story, edit-tile skyline/chips/DONE on screen, TO THE SONG plays; coherence measured 11 packs: verse B perc rests 1st half, strings join hook 2nd half (18%->51% bars) + break swell (0%->19%), ladder A63 B66 H67 PEAK93 BREAK22 notes/bar
- [x] Whole-app graphics/UI coherence pass v1.724: one selected state (gold outline), one gold primary per sheet, CLOSE plain, style cards show pack shape+names, vocal wave cards, menu fills phone, big DIG card
- [x] Song mode refinement v1.726 (Wim: more visual coherence, inviting, easy): one visual language pack/length/arrange/edit/mix — selected = gold outline+tint everywhere (edit tabs/options/solo/mix ON no longer gold/red fills), gold fill only one primary per screen (NEXT, TO THE SONG, EDIT TILE, wizard NEXT; DONE quiet), same radius/spacing/type, skyline motif one baseline, bigger targets, tabs never truncate, sparse edit tabs spread (no void), pack sheet fills phone; verified 390x844 + 360x640 screenshots, tap walk, tests 9/9 relevant; live version label unverified
- [x] Menu clean list v1.728 (Wim: one button beneath another, clean; undoes v1.724 fill-the-phone tiles): menu = full-width 54px rows left-aligned, SAVE only gold, CLOSE plain last, dev tools grouped under DEV (opening swaps list); settings/library/marks same sheet family at natural height; sheet classes no longer leak into next sheet (was stretching settings/library rows); verified 390x844 + 360x640 screenshots/tap walk all destinations, tests navigation/phone_layout/sgt_hints/modes_mixer_library ok, review_never pre-existing fail (same on clean main); live label unverified. Note: parallel v1.727 test-triage push interleaved and overwrote style/index/dist, merged both, version clash -> v1.728
- [x] Edit tile pictures v1.730 (Wim: major improvement in visual telling what each feature does): every option card draws its effect on the tile's 8 bars (skyline language, part colours) + plain sentence; PARTS cards show part's bars full/every-other/silent, SOLO own door with band dots (soloist gold-ringed, vamp behind, rest dim), VOCALS/HOOK wave+presence, SOUND filter curves/fx waves/bass+drums shapes, IN/OUT build/ending/transition/key ramps, REPEAT tile blocks + live song strip; pack moves subtab with where-it-happens pictures; THIS TILE NOW live caption under skyline updates per tap; NEXT cycle PARTS→SOLO→VOCALS→SOUND→IN/OUT→REPEAT; verified all 13 tabs 390x844 + main/filt/build/rep/solo/moves 360x640 screenshots, tap walk + selections, neighbours arrange/BUILD/menu, tests navigation/blocks/sgt_hints/phone_layout/pack_cards/modes 6/6; live label unverified
- [x] Song packs improvements 1-4 v1.731 (Wim approved scope, 5-8 not done): lies fixed (philly card, munich hand/filter rides 0->96 hand bars, sunset tomBreak + plateau deepBreak brk, plateau intro perc+keys no kick/no bass, garage card text, duplicate pack keys); PEAK cap share-based 6/21 (paris 8->6, sunset 9->6 first peak later, plateau 7->6, verified other lengths); pack swing wins exact per pack (munich/italo 50, garage 60), manual swingSet never overridden; break identity (bass-break only jack/philly/rink, paris filter loop, modern hook last 2 bars, hook-in-break <50% except italo/cosmic by design); measured 11 packs x 3 seeds CLASSIC, tests 8/8 covering, screenshots pack grid + arrange sunset/plateau/paris 390x844 no scrolling; audio by ear + live label not tested
- [x] Song packs 6-7 v1.744 (Wim: continue work): twin sound pools split per pack (bias only, signature/hook/bass identity pack-aware; twin same-pick over 24 deals/pack munich/italo .162->.100, garage/jack .283->.179, philly/rink .230->.100, cosmic/sunset .217->.072, paris/plateau .227->.151) + Verse B family character (house stripped, live answers, space subtraction, machine sequencer, boogie bass-led; user B PARTS/tile edits win; radio B notes/bar house/machine/space down ~52-56, live/boogie ~71-74, B below PEAK everywhere, classic spot-check same); tests 10/10 + 6/6 post-rebase, browser walk pack->radio length->arrange B controls 390x844 screenshots packs67, B persistence snapshot round-trip; audio by ear + live label not tested
- [x] Song packs from MIDI corpus v1.734 (Wim: extract info from corpus to refine packs): extraction in disco-reference-midi/PACKS.md + analyzer/pack_arrangement.py, dance subset n=47; classic breaks keep rhythm section (modern/philly/munich/italo/rink/sunset, house/cosmic unchanged), cold outros play out with band, live intros enter earlier, fillRate philly/rink 1->.6 italo/cosmic .75->.5; measured 33 songs: intro8 .18->.37 (corpus .39), outro8 .17->.38 (corpus .77), break bass 12->81% (corpus 100), bass presence 85->91% (corpus 96); tests 8/8, screenshots packs1734; audio/live label not tested. Parked: tempo nudge (corpus median 116 vs dealt 120), peak cap 6->5, first peak later, CLASSIC 168 vs corpus 107 bars
- [x] Tempo nudge a tad + radio-edit default v1.735 (Wim approved): user pack pick nudges max 4 BPM toward pack range (paris/garage/jack 122-126, cosmic 108-114, modern/rink 112-118, philly/sunset 114-120, italo 116-122, munich/plateau 118-124), never hand-set tempo (bpmSet in tweak/settings/style/tempo card, saved with groove, old grooves protected), toast shows nudge, A-B-A settles no ratchet; formOf defaults radio, chosen/saved length respected, new groove/START OVER reset; radio measured 11 packs 11 blocks peaks 2-3 break present first peak block 1-4; tests 9/9, screenshots packs1735; live label not tested. SUPERSEDED (2026-12-16, branch work/bpm-by-world, HELD): the tempo nudge is deleted on Wim's word — a pack pick never moves the tempo again; instead a fresh deal (startup / new groove) draws the bpm uniformly from the home range of the pack in force, a hand-set tempo carries over untouched, and loaded grooves are never re-dealt. BPMWORLD_OLD restores the flat-118 deal; the nudge returns under no flag. See the HELD entry in docs/HANDOFF.md
- [x] UI coherence batch v1.787 (Wim, renders approved one by one in the UI lane chat): ARRANGE legend row removed (the letters stay on the tiles — Wim's verdict), letter chips wrap on short phones instead of being cut off; LENGTH dedup — ENDING moved onto the LENGTH tab, formSheet (the second LENGTH picker) deleted, the pack sheet's LENGTH row deleted, the ARRANGE header LENGTH button opens the LENGTH tab, the ⚙ PACK DETAILS row removed from the LENGTH tab; dead first #wedit.big CSS rule removed (WRITE already rendered panel + gold border; the part-colour rule never won); stale SIMPLE tour comment removed (no SIMPLE choice remained in welcome/settings). No TODAY item: nothing dealt or generated changes — the only sound change is user-turned KIT SOUND knobs (drums list), inert at centre. Tests: navigation_fixes updated (legend == 0), kit_sound_screen new, sgt_hints/song_starts/pack_cards/pack_moves/every_setting green; screenshots 390x844 + 360x640 verified. Audio by ear + live label not tested
- [x] TWEAK dial arcs in gold for every part v1.789 (Wim approved the render 2026-12-13: the arc says how much, the part colour stays in the TWEAK THIS title; one CSS change in .dial, KIT SOUND's small dials follow)
- [x] Tweak fine-tunes 2/3/4 (Wim's picks from six suggestions, shipped v1.792): double-tap a dial returns it to its
  AS-MADE value — the knob's own default via knobDefs (the pages rebuilt once with the knob stores cleared), not the old
  blanket 0.5 (LEVEL's home is 0.8, PUSH's is 0) — with a soft detent at home while dragging; stepped knobs snap while
  dragging (OCTAVE 3 positions, perc PITCH + KICK PITCH on their semitone grids); a gold dot marks every knob off its
  default, on the knob and on its page tab; KIT SOUND dials follow (home 0.5). Suggestion 1 (numbers while dragging)
  was an earlier settled decision — words stay; 5 (hold-to-compare) and 6 (fine drag) not taken up.
- [x] Layer sheet v1.795 (Wim, Phase 3 sweep — his pick: layer sheet only): BAND button in the walk steps row + header
  face tap open a LAYERS sheet — 11 tiles in walk order with each layer's picked card title/state, current tile gold,
  one-tap jump to any layer (BASS->STRINGS was 3+ actions through the chip strip). Tile rule (Wim, four corrections):
  one picture per layer — a face appears only on its owner's layer; STYLE disco ball / VOCALS microphone / SAMPLE IT
  vinyl / MIX fader panel are drawn icons (tilesrc-* imgs in shell.html). First mixer icon rejected as garish; the
  shipped one is a calm teal panel with gold faders. Bolder v2 icon art accepted; a bolder chibi band redraw was
  REJECTED (v1.794 members stay). Art packaged for later editing in tools/band-art/ (README id->file map + Wim's
  rules, swap-art.py replaces one data URI and rebuilds, strips/ holds the exact embedded files). New test
  layer_sheet (11 tiles, icon assertions, one-tap BASS->STRINGS jump, DONE closes, no scroll at 360x640);
  band_batch_b/navigation_fixes/walk_all_steps/phone_layout green. Audio n/a; live label not tested
- [x] New ball + heartbeats removed v1.796 (Wim: "the loading screen discoball needs updating; the heartbeats
  bpms dont work — remove them"; then his correction on the render: "Bpm info needs to stay"): the welcome ball and
  the header ball are now the STYLE tile's disco ball artwork (tilesrc-style, set from JS — one master copy);
  drawDiscoBall + BALL_COLS deleted with both canvas callers. The style cards' heart-pulse scope, thump glow and
  the tempo cards' pulsing dot (bpmPulse/.wpulse) are removed with all their CSS/keyframes; the style card KEEPS
  its big BPM number in the world colour as standing information (stylePrev reduced to number + label). Test
  style_card_deals_key_and_scale now asserts number present AND pulse absent; 8/8 covering tests green
  (style/first_start/navigation/walk/phone_layout/band/layer_sheet/sgt_hints). Live label not tested
- [x] Top rows redo v1.797 (Wim, from his phone screenshot — six points, then "redo the whole top 2 rows"):
  GROOVE replaces BUILD; the mode seg is a padded tray whose buttons carry their own gold border, so the
  selected outline follows its corners (same construction for the song-mode seg); ONE geometry for both rows —
  44px, radius var(--r-m), labels var(--t-m) bold — header buttons, step chips (no longer pills), scroll arrows
  and BAND all match; at <=400px the seg/settings step down 1px so GROOVE never truncates. The speech bubble's
  tail is a rotated square carrying the gold border, so the outline follows the triangle. Sergeant's face is
  the v1.793 one again (Wim: "I liked the face better"), rebuilt as a 6-frame strip (A B C A B C) via
  tools/band-art/swap-art.py; the 6-frame face is kept as band-bass-6f-alt.webp in the art archive.
  8/8 covering tests green; screenshots 390x844 + 360x640. Live label not tested
- [x] Coherence six v1.798 (whole-app audit: 24 screens, ~750 buttons measured — no screen scrolls, no label
  truncates): (1) the tweak tabs (.ktabs NOTES/SOUND/MOVE/MIX) get the seg tray construction — their buttons
  were square in a clipped tray; (2) song MIX's ON button wore the part's colour as a fill — now the gold
  selection treatment like everywhere else; (3) mixer rows one size in both views (44px names at 13px, one
  radius, mute labels 10.5 -> 12px); (4) song tabs 12.5px orphan -> 13px (two !important locks released);
  (5) walk/tweak tool rows 11px -> 12px (the 11px !important lock keeps captions only); (6) finish bow names
  one word each (SERGEANT / RHODES, = BAND_NAME). Covering tests green; measurements re-crawled after the fix.
  Left for a later pass: the tile editor's option buttons still sit at 12.5px. Live label not tested
- [x] MASTER is its own page v1.799 (Wim, marking the song MIX screen: "This should be its own page.
  Master."): a fifth song tab, MASTER, carries the whole-track sliders (masterBoard, 7 sliders); MIX keeps
  the board plus its foot row (density guard + reset levels, extracted as mixFoot()). Both pages now fill
  their screen — the master grid and the song mixer rows spread over the full height instead of leaving a
  dead slab. Five tabs fit at 360px (they step down to 12px under 400px wide, no truncation). New test
  master_own_page; covering tests green. Live label not tested
- [x] MASTER grows: LUFS meter + MIX LAB sliders v1.800 (Wim: "Needs a lufs meter. Add some more sliders:
  there was this dev page with parallel compression and 3 other things"): the meter is the export's own
  BS.1770 measurement (loudNew/loudPush/loudDone) fed live from a tap on the final output (M.out) — it
  integrates while the song plays, shows integrated LUFS + true peak, freezes at the final value on stop,
  and a fresh play starts a fresh measurement. The four MIX LAB tricks (NEW YORK parallel compression,
  WARMTH, ROOM, TAPE BUMP) are sliders on the page in the master grid's own style, writing the same
  dd_mixlab storage through mixLabApply — the dev sheet still works, one owner; touching a slider ends the
  sheet's A/B off. 11 sliders + meter fit one screen at 390x844 and 360x640. Meter verified live in the
  harness (reads LUFS/TP while a song plays). Live label not tested
- [x] MASTER grouped + even spacing v1.801 (Wim: "Spacing not consistant. Need helper text. Group sliders
  by what they do"): all 11 sliders now live in ONE grid whose rows share a single height, so the rhythm is
  identical everywhere (the two grids before spread at different pitches). Four groups by function, each a
  full-width header row with a helper line: LEVEL (LOUDNESS / NEW YORK / PUMP — "How loud and dense the
  song feels."), TONE (BASS / AIR / TAPE BUMP), SPACE (WIDTH / ROOM), TEXTURE (WARMTH / GRIT / VINTAGE).
  One cell builder serves both owners (master chain + MIX LAB storage). master_own_page asserts the group
  order; fits without scrolling at 390x844 and 360x640 (3 columns there). Live label not tested
- [x] Twin VU meters v1.802 (Wim: "Lufs meter needs an actual meter with the good kind of peak
  softening / Or vu meters / Maybe twin vu meters fit better"): the LUFS number now sits beside twin
  L/R VU bars fed by the same output tap — VU ballistics (fast rise, slow fall: the needle rides the
  average, transients don't yank it), a thin tick holds the true peak for ~1 s, then lets go. Scale
  -30..+3, gold running into red at the top. The number stays the BS.1770 integral. Verified live:
  bars track the playing song, no page errors. Live label not tested
- [x] MASTER slider explanations + group colours v1.803 (Wim: "Each slider needs a small explanation —
  nobody will know what new york does. Make it less yellow and colour group different sections"): every
  slider now carries a one-line explanation under it (NEW YORK: "Squashed band underneath", PUMP: "Dips
  under every kick", WARMTH: "Warm low-mids, no mud", ...), written from what each stage actually does in
  40-audio.js. Each group wears its own colour from the palette — LEVEL gold, TONE orange, SPACE cyan,
  TEXTURE pink — on its title, the slider names and the slider accents (a --gc variable set per group);
  gold now belongs to LEVEL and the meter only. Fits without scrolling at 390x844 and 360x640, help lines
  unclipped at both. Live label not tested
- [x] MASTER faders v1.804 (Wim: "the spacing and alignment can be better. Bigger faders are needed"):
  the master sliders are now real faders — a 32px cap with a reading line in the group colour, a thick
  track that fills in the group colour up to the cap (a --v variable the cell builder keeps in step with
  the value, drag-verified), the centre notch drawn into the track itself. Alignment: cell content
  centres in its row, group headers carry a hairline in their colour, and a group's lone last fader
  (PUMP / TAPE BUMP / VINTAGE) spans the full row on the tall layout instead of leaving a hole. Fits
  without scrolling at both phone sizes; tests green. Live label not tested
- [x] MASTER full-width faders, style reverted v1.805 (Wim: "all faders need to be full window width.
  Fader style revert back"): the v1.804 fader styling is fully reverted (plain sliders, group colour as
  the accent, centre notch now a tick behind the track) and the page is one column — every fader spans
  the full window width as a strip: name + explanation on the left, the fader filling the middle, the
  value at the right. Group headers size to their line; the eleven faders share the rest. Short phones
  compress the strips (24px inputs, smaller meter, the page say line steps aside) so all eleven still
  fit 360x640 without scrolling. Live label not tested

- [x] Sergeant Groove's look refined (Wim: "his look needs a refine" → approved the regenerated sheet, shipped v1.793):
  same dog, cap and teal/pink glasses, now in a deep-teal sergeant's jacket with gold trim + sleeve chevrons and a gold
  star on the cap — he was the only member with no outfit and went muddy at header size. New strip sliced with the
  Batch A method (28,132 B vs 25,994 B); the generated 4th pose repeats the old defect (flying ears, human ear), so he
  still ships 3 frames. Sheet + slicer at ~/workspace/dasco-sgt-refine/.
- [x] Six frames per character + bubble coherence (Wim, shipped v1.794): every band strip is now 6 frames (768x128;
  Sergeant/Foxy/Lola needed 3x2 grid sheets — single rows kept returning 4 poses; Otto's first sheet revived the
  defective owl hybrid and was rejected). One steps(6) animation for the whole band; BAND_FRAMES/bf3 special cases
  deleted. Strips 238 KB -> 390 KB. Bubble coherence (Wim: "the bubble don't follow"): step greetings + card-pick
  reactions now speak in the step owner's voice (BAND_GREET in 46i-hints.js, mirroring BAND_HINTS; the Sergeant keeps
  his own steps), a ★ celebration's bubble speaks the celebrating member's BAND_YAY line while goStep's greeting waits
  out the celebration, and bandTip's drill variants only sound beside the Sergeant's own face. band_batch_b extended
  (strips6 / greetOtto / greetRhodes / yayBubble); 6/6 covering tests green. Sheets + slicers at ~/workspace/dasco-band-6f/.- [x] Band B (v1.791): the band takes a named bow on the finish screen; the selected tile's players show as faces under its name in the panel
- [x] Tweak-page coherence pass v1.791 (Wim's assessment request; audit first, code second): the audit's own findings were corrected against the source — FILTER+LEVEL on NOTES is Wim's v1.405 design, perc LEVEL-first is his v1.421 call, keys' MIX REGISTER is the voicing knob (not a misnamed octave), bass/hook ECHO is a real delay (not a misnamed reverb), and the BUSY centres differ by measured design (v1.483) — all left as they are. What was actually broken and is fixed: (1) perc had NO SOUND page, so its PITCH and WIDTH knobs (in sndKnobs since v1.136, shaping every perc hit) were unreachable — perc now has a SOUND tab with PITCH + WIDTH (its SPACE trim stays behind the MIX SPACE send, so no page shows two SPACE knobs); (2) the drums MIX page showed ROOM (the kit's own room) and SPACE (the shared plate send) side by side — the send is now called PLATE on the drums page only, SPACE everywhere else. New test tweak_pages_coherence; kit_sound/navigation/sgt_hints green; screenshots verified 390x844
- [x] v1.795 EXPORT LEAD SHEET (Claude): every DAW pack with a hook or bass line carries <prefix>-leadsheet.musicxml — hook + bass staves, the sequencer's chord symbols, tempo, key signature, loop repeats / song section names, 16th grid with beat-aligned ties and rests (58c-score.js, test export_lead_sheet). Next: a printable PDF (engraving library ~7 MB, or render on demand), and optionally the keys/strings staves.
- [x] EDIT TILE fits the phone v1.817 (pushed as v1.816, clashed with TODAY BLIND) (Claude, song-mode review): the editor is one screen tall and every option page
  shares what is left — PARTS, BUILD (14 options), ENDING and PACK MOVES used to run on under the sticky NEXT/DONE row
  and the sheet scrolled (both 390x844 and 360x640). Cards shrink their picture; on short phones a long list drops its
  captions, other captions end in … instead of being cut mid-line. Test song_master_finish fixed (it looked for the
  master sliders on the MIX tab since v1.799, and their data-mst tags were lost in the v1.801 regroup). Proposals for
  the rest of the song review are with Wim (see HANDOFF).
- [x] Song-mode coherence eight v1.818 (Wim: all eight): GROOVE B buttons only under a VERSE B tile; the shape line in plain
  words ("Good shape: the break dips, each hook lifts, the peak is biggest."); EDIT TILE's leave-it-to-the-pack choice is
  PACK on every page (was AUTO / AS PLANNED / FULL / AS THE FORM / NO SOLO); the NEXT page is INTO NEXT (no more
  "NEXT: NEXT"); the pack bar heads all five song tabs once a pack is picked (PACK/LENGTH lose their big title, MASTER
  its THE WHOLE TRACK label, and the bar updates the moment a pack is tapped); EDIT TILE keeps THIS TILE NOW plus one
  short hint (none where the page has its own heading); song tiles say VERSE / VERSE B (the GROOVE tab keeps its name);
  ROOM shows how far up (52%, was 103%). Also: at <=400px a long key name ("118 A dor") no longer cuts GROOVE off.
  Checked 390x844 + 360x640, no screen or inner panel scrolls.
- [x] v1.819 TILE EDITOR PICTURES v2 (Claude, Wim's yes): every option in the tile editor redrawn in one language — the tile's 8 bars as a faint strip, one clear symbol above for what the option does; the lookalikes split (riser/filter opens, strip to hats/beat thins out, timpani/snare); PACK is a small disco ball; no more stretched shapes. Mockup + before/after sheet tooling in tools/tile-icons/. The PARTS / PACK MOVES / SOLO pictures are unchanged.
- [ ] CALIBRATE (song side): in song mode the calibration render is the whole arrangement, not the 8-bar loop (spec: docs/calibrate.md). Same batch as the mix-side build. Owner: Knipoog.
- [x] Package A — CLOSED 2026-12-16: PDF notation DECIDED AGAINST by Wim ("Nah just use the MusicXML, no PDF notation") — the lead sheet stays MusicXML-only (58c-score.js, v1.795), a decision not an omission; the engraving-route question is closed with it. Per-instrument assessment (score / TAB / MIDI / neither per part, with the gaps named) written into docs/packages/package-a-score-tab-export.md; the export already matches it, no code changed. Spec: docs/packages/package-a-score-tab-export.md.
- [x] TAB picker fixes — DONE outside Package A (Wim's decision 2026-12-14; applied in Knipoog's editor lane, in 58b-tabs.js and the Python prototype tabgen.py): (1) tabPickSingle height weight 0.35 -> 1.4 (Philly bass median 16 -> 11); (2) tabPickChord shift pass ranks position first (Philly revoiced groups above 12: 18 -> 0, median 14 -> 9; Modern byte-identical). Not Claude's. Standing guardrail: if the shared fingering rules ever change, the app file and the prototype stay mirrored — flag in HANDOFF.
- [x] Band improvement pass + sprite stage v1.824 (Wim: "All of it, full pass"; stage rebuilt retro-style at his
  word after he rejected the baked MP4s' lockstep): every member regenerated bust-framed at one locked scale
  (band2- strips) with happy/wince/sleepy expression frames (band2x-) wired into the Batch B reactions via
  headFace() in 05-band.js (star celebration, clash shake, 45 s nod-off); faces readable at header size
  everywhere. The welcome + finish animations are a sprite scene, not a video: an empty-stage plate plus
  6-frame full-body strips per member (stage-plate.webp + stage-<part>.webp, separate FILES beside
  index.html, SW-precached), composed by buildStage() — each member on their own tempo-derived frame loop
  (3-12 beats) and bob/sway phase, so lockstep is impossible; welcome walks the band in one by one in Otto's
  count-in order; the finish stage plays at the finished song's own BPM and pauses while closed; LIGHT =
  still.
  New test stage_scene; covering set green. Live label not tested
- [x] Package A: chank register question — SETTLED: measured against the reference corpus (Dasco chank median MIDI 68 vs the records' comping 63), the voicing band moved down 5 semitones in gtrFrag (42-voices.js, Package D batch 4 register half: top-note window 66-75 -> 61-70), ear-kept by Wim, shipped v1.832. Do not re-open.
- [ ] Package B (Claude): social snippet export — research + spec first (9:16 vertical, platform lengths and loudness from dated primary sources, section picker -> stage visual + hook caption -> .mp4 at platform loudness), with one proof render from a real groove and the on-phone video-assembly cost stated honestly. NO BUILD until Wim's go-ahead on the spec. Spec: docs/packages/package-b-social-snippet-export.md. Owner: Claude.
- [x] PDF SHEET MUSIC EXPORT (Wim, 2026-12-14) — DECIDED AGAINST by Wim 2026-12-16 ("Nah just use the MusicXML, no PDF notation"). No PDF notation will be built; the DAW pack's notation document is the MusicXML lead sheet (v1.795: hook + bass staves, chord symbols, tempo, key, section names; 58c-score.js), which opens in MuseScore/Dorico/Sibelius/Logic for reading and printing. The per-instrument question the item raised is answered in the Package A assessment (docs/packages/package-a-score-tab-export.md): its two named gaps — a full parts score, lyrics on the lead sheet — stay listed, unbuilt, and would need a fresh decision from Wim to revive.
- [ ] LAYER BROWSING — revisit jumps (Wim, 2026-12-14; DECISION DEFERRED by Wim the same day — note only, do not build): the first progression (NEXT/BACK through the 11 layers) is fine; coming back to a layer later should be easier. Measured today: LAYERS sheet (v1.795) = 2 taps from walk screens but nothing on the tweak screen points to it; the chip strip is ~785px in a ~300px window and re-centres after every move; writer-to-writer (e.g. bass writer → hook writer) = 6–8 taps, no in-sheet path. Directions + recommendation (A persistent face strip replacing the chip strip + C part-jump face row inside the MINE writer; B swipe, D chip-strip repair also written up) in ~/workspace/dasco-editor-audit/LAYER-BROWSING.md; also on the roadmap, Phase 3.
- [ ] Package D Batch 4 (Claude): section contrast (Phase 4) — design + Wim's verdict BEFORE build: one contrasting section progression in packs/song mode, shaped like the records (median ~28% of the form, one break, the contrasting unit itself usually a 2-chord shuttle). Disco worlds: real harmonic contrast (73% of core-disco corpus songs carry one; home unit still governs, median 56%). House worlds: arrangement contrast first, harmonic break occasional (garage 62% whole-song one-progression). NOT longer cards inside the groove; patterns stay 4 bars. Spec: docs/packages/package-d-progression-chords.md. Owner: Claude.
- [x] Arranger batch v1.839 (Wim, from the JJazzLab/Band-in-a-Box deep dive; named the Arranger batch at his word): sibling phrases on repeated blocks (SIB_OLD, TODAY siblings-philly), band articulation marks HIT PEAK 4/8 / CUT BREAK 1 / HOLD OUTRO 1 on the sequencer path (ARTIC_OLD, TODAY artic-marks; PUSH not built — unsafe in per-bar pattern slices), substitute chord on the final hook only (SUBCH_OLD, TODAY subchord-final). Queue 66->69. Measured: repeat variation median 0.223->0.333, near-identical 42%->28%; HIT fully-short 60%->81%. Covering tests 6/6; full suite 95/108 pre-rebase, all failures accounted. PENDING Wim's ear rating on the three TODAY items — keep the three *_OLD paths until he rates them. Live label + Pages not tested
- [x] Stage frame-splice fix (Wim: "Fix the animation of the band"): the stage members (welcome + finish) slid their 600%-wide strips with steps(6) over background-position 0->100%, which lands on 16.7% increments — for a 6-frame strip whole frames sit at 0/20/40/60/80/100%, so 5 of 6 steps spliced two poses (measured in the live app). stmframes now uses explicit whole-frame stops + step-end; stage_scene asserts every step lands on a whole frame
- [x] Stage composition + Lola strip repair v1.850 (Wim: "still a kind of wrong" on the v1.847 shot): a white separator line from the source sheet sat across rows 3-5 of Lola stage frames 3-5 and floated over the stage (removed); her frames sat in two registration clusters 25px apart at the mic anchor (frames 0/2 shifted +23px, mic base now 159-163 in all frames); STAGE_LAYOUT re-spaced so Rhodes' keyboard and Lola's mic are no longer hidden behind Sergeant/Odette (keys 13.5/66/52 -> 10/63/54, bass 15.5/97/62 -> 23/97/59, perc 27 -> 29, lead 68 -> 64)
- [ ] Instrument row label clipping (spotted live on v1.885, 2026-12-16): on the BAND step the horizontally scrollable instrument row clips GUITAR to "GUITA" at the right edge (a › marks that more items follow). It reads as a scroll hint, but a part name should not be cut mid-word — check the row's spacing and label widths at phone widths so every part name shows whole, or make the cut obviously intentional (fade/arrow). Small UI nit, no urgency. Owner: Knipoog.
- [ ] 2026-12-18: PHRASE ENDS ONE OWNER (beta v1.921) covers the groove only. The song's sections still pile up at the phrase ends (arranger fills + every part's written ending + the band hit). Decide after Wim's ear on the groove whether the song follows.

- [ ] PARKED here by Wim (2026-12-19, chords batch 2, item 6): the chords change per song section like on records: they
  open up in the chorus (wider, higher, more notes) and thin out in verses and breaks. Today song mode changes who plays,
  hardly how the chords are voiced per section. See `docs/handoffs/chords-batch2.md`.

- [x] FIX BATCH v2.061 (2026-12-22, the hands-on test-drive defects, one grouped publish): VERSE B tiles read the vLead/vAns flags the sequencer sounds (they read hook/strings only, so a verse tile never named its hook — the B state itself always survived save/load, the tile was recomputed wrong in every state); the A|B state line was painted in the background colour var(--floor) — now var(--dim); a hook picked while the music plays (queued for the bar line) is landed before DEAL THE VERSE PAIR / the SONG tab / TO SONG, so the deal stops answering "no A hook yet" over a picked hook; in B focus the live layer's card joins the hand so it wears its outline; a focus swap (and B OFF) invalidates the tweak-page cache, so the panel follows the swap instead of showing the other layer's card/sound; the A CHANGED signature is built from saved state only (spec, pattern length, deal seed) — it read S.walk.cur's title, session state that never travels with the groove, so any fresh-session load raised the banner on an untouched A (pre-fix saves can show it once until a re-deal; saved-groove compat is suspended); the ARP TOP no-gaps refusal also lands at the fixed toast spot (the switch's own click handler overwrote the Sergeant line in the same tap); a dig cut's fit word is capped by its weakest aspect (fitCapOf — a key-far cut no longer reads GOOD FIT; ranking unchanged); BACK on the dig pick page returns to the SAMPLE IT home before leaving the step; "Replaced by the sample loop" (step strip + layer tiles) is not claimed while cuts are being chosen (fenced on smpPicking; the claim returns at KEEP). Four CORE tests fixbatch_* (verified failing on the base build, passing here); CORE 43/43, harness 149/149, scorecard +0.0 on every number vs v2.060, seeded UI audit unchanged on the touched screens. NOT reproduced, no fix: the picked bass sound / B hook sound lost on reload (the round trip verified in every variant — dealt and hand-written B, arp on B, same and fresh session; a NEW PAIR re-deal before saving is what changes B's sound, the new card's own sound, as with any fresh card) and the A|B row vanishing after leaving the B writer (the row returns complete on every path tried). Loads landing on A focus while B plays in the verses is Stage 1's design, unchanged. One pre-existing rare throw seen once en route (a card previewPat on a random unseeded hand, A focus, outside this diff) — observation only.

- [x] FIX BATCH 2 v2.062 (2026-12-22, the second hands-on test drive — the song-writing run — one grouped publish, on top of v2.061): (1) a ＋ NEW card no longer vanishes — the chain was ＋ NEW creating the card and auto-starting playback, the keys only sounding (play-along writes nothing, by design), and mineTidy silently deleting the still-empty card when the writer's layer was stepped away from; a card started on purpose (＋ NEW / START EMPTY) is now marked X.made in mineStart and mineTidy keeps it, empty or not, until the user's own DELETE; untouched auto-copies are still tidied (v1.839 behaviour kept). (2) Writing while playing: play-along is the settled Group 5 design and the readout already said "KEYS ONLY SOUND · ● PLAY IN TO RECORD", but the tap itself was silent — the first play-along tap of a playing stretch now says so via the Sergeant ("the keys only sound now, nothing is written…"), re-armed by alongTick when the transport stops; stopped writing unchanged. NOT reproduced, no fix: the bass writer's TOOLS button dead / no ACCENT (audited across all seven writers — JS clicks and real hit-tested clicks, 390×844 and 360×640, programmatic and genuine MINE-row entry, grid view at both sizes: every TOOLS opens its sheet, ACCENT is labelled in the bass/hook/strings TOOLS sheet; keys/guitar/drums/perc open their own MORE sheets — the one suspect left standing is the test device's webview, not testable from the tree) and the kept sample that could not be switched off (the OFF/ON/REPLACES strip verified reachable after keep → leave → return, after digging another record, via TOOLS → OTHER SOURCE, and after save → reload → reopen; found en route, a different finding left for ranking: cutting a new dig silently overwrites the live and persisted loop, so a kept loop never stashed or saved is unrecoverable once a new cut is made). Cursor notes for the record: the keypad cursor is kept per part between visits (it resumes — that is the "starts mid-pattern"), bars are jumped by tapping the picture, and the ‹ › pair are walk-strip controls, not cursor controls. Two CORE tests fixbatch2_* (verified failing on the base build, passing here); quickcheck green on the rebased tree (Node harness 149/149, core guards, changed tests), scorecard +0.0 on every number vs v2.061, seeded UI audit on the writer screens: 0 small-text / 0 overflow / 0 sheet-font violations (the 15 sub-44px targets are the writers' pre-existing compact tool rows; this batch adds no buttons, no layout, no sound change, so no SGT_HINTS edit).
