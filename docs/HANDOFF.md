# Disco Dasco — handoff: state of the app (2026-12-13)

Read this before starting work. `CLAUDE.md` carries the rules; this file
carries the state. Several assistants (Claude included) work this repo in
parallel lanes — this brief exists so nobody does the same work twice or
re-proposes something already decided.

## Where the app is

- **Version 1.820 on main** (2026-12-14). Parallel lanes have repeatedly
  taken the same version number, so cite content, not just numbers — and
  verify a pushed tree file-by-file afterwards: a confirmed push SHA does
  not guarantee every file arrived.
- The last batch run (v1.771–v1.782) shipped: the whole VOCALS world
  (vocal timing nudge, WORDS lyric-inspiration cards, the VOCAL WIZARD's
  LEAD/ANSWER/CHANT/SPOKEN takes, written call-and-response pairs, GUIDE
  IN EAR + HUM IT / 1 NOTE singing modes, and the 📦 VOCAL PACKAGE export
  zip); nine corpus-measured generation gaps closed behind TODAY flags
  (v1.778 — the hook register lift was cut at its render gate and that gap
  stays open); the STYLE screen (v1.779); `LEAD_SKIP`, which stops the
  dealer dealing widestab/minilead without touching the library
  (v1.780); export tabs (v1.781); and the phrase-ending merge — five
  stacked writers replaced by one `phraseEnd` owner, shipped as an
  audition behind `PEND_OLD`, which defaults TRUE, so the old stack is
  still the product default (v1.782).
- **v1.783 — the patch fix batch** (the fix phase of the patch audit in
  `docs/patch-audit.md` / `docs/patch-assessment.md`): six measured
  defects fixed at the patch/voice, each behind a TODAY `fix-*` A/B item
  (queue 41 → 50). Strings register tracking cleared the audit's only
  absolute FAIL (pfmstr harsh share 0.918 → 0.058); FM register discipline
  improved dxclav/dxclav3 but is PARTIAL (the remainder is the DX7 voice
  data's own carrier structure — revoicing it is Wim's taste call, made
  via `fix-fm`); synclead harsh 0.147 → 0.073; keys pad +4.9 dB / strings
  +7.7 dB in-mix (deliberately moderated from the audit's full raise);
  plfm/vabass low end restored; wash trio tails trimmed; triangle
  −5.5 dB. fmclav/fmep untouched (their harsh flags were false
  positives). RENDER 50 diff-0: sound only, zero note plans changed.
- **v1.785 — Wim's verdicts on the nine `fix-*` items applied** (blind
  A/B rendered in chat from v1.783: one dealt groove per item, only the
  fix flag flipped, cards/key/tempo/chords verified identical per side).
  Kept: fix-fm, fix-sync, fix-keys-pad, fix-wash. Kept with a level
  change: keys string machine +9 → +5 dB ("too loud now"), triangle
  −6 → −4 dB ("a tad too silent"), FM bass (plfm) +2 dB ("much better
  but too quiet"). Rejected: fix-bass-vabass — the old resonant sweep is
  the VA bass's character, so `LEADP_FIX_NEW.bva` carries the old values
  again (the in-app fix-bass-vabass item now plays identical sides).
  Beyond repair: pfmstr (GLASSY STRINGS) on the high line was unusable on
  both sides → new `HSTR_SKIP` (22-pattern-libraries.js) folded into
  `DEAL_BAN`: never dealt, still in the library, saved grooves keep it.
  Wim said he won't re-check these small level changes, so no new TODAY
  items.
- **v1.786 — cleanup, sound-identical:** the decided fix values are baked
  into the patches themselves (HOOK2 incl. the later `hkSet` rows for
  silkpoly/steelpan, TRIM, and the worklet's LEADP bfm/pfmstr + the
  strings register slope `hsReg` 0.55 as its default); FIXSET, fixApply,
  leadFixCfg and the cfg leadP/hsReg sends are deleted, and the nine
  `fix-*` items left the TODAY queue (50 → 41; their dd_today ratings
  stay). Checked identical at load: all 61 HOOK2 patches, TRIM, worklet
  LEADP, hsReg, DEAL_BAN.
- **v1.787 — hook rules undone + seeded-deal determinism** (Claude's
  branch, finished by Knipoog — see the handover section below): the
  four corpus-only hook rules are undone behind `HOOKCORP_OLD`
  (rest-bar stamp, grid-lock bias, presence floor back to 4+/bar,
  density reward back), `cf-hook-rest` left the TODAY queue (41 → 40),
  and TODAY/seeded deals are reproducible (playback humanize runs on
  `NATIVE_RANDOM`; `dealNotes` canonicalises `S.strLift`/`gtrLast`).
  No single-groove TODAY item: the undo is a deal-time change across
  deals, and the old rules stay reachable via `HOOKCORP_OLD`.
- **v1.806 — the fault-check follow-up: two general rules, no card
  edited** (Knipoog; Wim's ruling "general rules over curated cards").
  The ear-round fault check (2026-12-13) proved two defects: (F1) the
  duplicate hook names — `hookOf` resolved a dealt card by name first,
  so a dealt ECHO CALL always played the first card of that name and
  ECHO CALL #31 (and the second IN THE GAPS) was unreachable; now a spec
  whose number and name agree plays that exact card, name search stays
  as the fallback for mismatched specs, the no-name remap is untouched.
  (F2) Held lead notes were never re-voiced — keys/strings had the
  `ciSegs` rescue, the lead did not (GOSPEL PUSH's bar-1 hold ringing
  into bar 2's chord was the exhibit); `PLAY.lead` now segments a hold
  at chord boundaries and re-voices only the segments whose pitch rubs
  the new chord, shadow notes exempt, behind `HOLD_OLD` (shipped
  default = the rescue). TODAY gains `hold-gospel` (queue 40 → 41).
  Wim's ear on the rendered A/B (2026-12-13): hears the difference,
  no preference — the rescue is ear-neutral on the exhibit bed.
  Covering tests: new `followup_rules` + `today_listening_sheet`
  updated (queue 41). Known flake, pre-existing on v1.805:
  `hook_space_fit_grown`'s unseeded perc-quota sample fails ~2 of 3
  runs on the clean base too.

## Performance batch (v1.808, a Claude chat at Wim's request — Knipoog's lane, read before touching)

- LIGHT runs the engine at 36 kHz (`LIGHT_SR`); drum/perc kits are built at 48 kHz and converted down. TODAY item `light-36k` A/Bs it (`LIGHT_AB`).
- Kits build in slices (PLAY answers at once); percussion too. Engine sleeps after 30 s stopped and silent.
- One stall on FAST turns SAFE; repeated stalls on SAFE step down to LIGHT, then reverbs off (`SHED`, session only). Slow phones start on SAFE (`dd_latslow`).
- `song_master_finish` fails: stale test, not an app bug. v1.801 dropped `data-mst` and moved the sliders to the MASTER tab; select by `aria-label` instead.

## In flight / next up — do not duplicate

- **Song-mode coherence (Claude, v1.816–v1.818, Wim's yes):** EDIT TILE fits the phone; song tiles are VERSE / VERSE B; one PACK label for the pack default in EDIT TILE; pack bar on every song tab; B controls only on VERSE B. Details in docs/todo/song-mode-todo.md.
- **UI consistency fixes (Claude, v1.815, Wim's yes):** 🎤 HUM IT only in the bass and hook writers (drums/perc/guitar/chords/strings opened "hum your hook"); HOW IT WORKS rewritten for GROOVE / SING / DIG and the 11 walk steps (the PICK A PACK page is gone, its line folded into THE SONG); GLIDING PAD / COUNTER MELODY / FALLS cards draw a picture again; the picked card's ✎ EDIT bar no longer covers the pattern; CHORDS MUTE sits left and MINE right like every other step; MINE's write tab closes with a gold DONE bottom right; the groove mixer says ON/OFF (was M); pop-up rows put the gold button on the right (save, share, open, vocal PLAN, hum). Dev sheets (review, TODAY) untouched. `song_master_finish` was already failing before this batch (`[data-mst]` sliders not found) — song-mode lane.
- **Crash hunt (Claude, 2026-12-14):** `tools/crash-hunt/hunt.py` taps the built app at random and records errors, swallowed errors and scrolling screens. 25,650 taps found two: MINE > WRITE > MAGIC threw `commit is not defined` (every tap), and a humanised drum hit on the first step could start before time 0. Both fixed; a second round was clean. Worth a run after UI batches.
- **PERFORMANCE LAYER SHIPPED v1.820 (Knipoog, 2026-12-14)** — the bench
  port is live: `perfNote` (42-voices.js) reads melody-placed accents
  (B5-M rule) + phrase-shaped human timing (B4) off the played line per
  patch profile (`PERF_PROF`: full ×12, brass ×5 incl. dxtrumpet's
  sibling dxbrass, line ×10, organ ×2, unlisted off); the voices add
  velocity/brightness/vibrato from the accent (never below the shipped
  note), full/brass get the growing vibrato + scoop + detuned twin,
  brass adds both switches (accented notes on the grid; front-loaded
  accent — DX nv/bright surge, layer-engine cutoff surge), full/brass
  widen the hook chorus (0.3 Hz ×1.6), dxtrumpet's plate is 0.40 under
  the layer. The clavs (off-worklet path) get timing + a velocity tilt
  instead. `PERF_OLD` (default off) restores the shipped behaviour.
  Riding in the same batch as its own flag + item: the TURN SEAM FIX
  (`TURN_OLD`, default = fixed) — PLAY.lead keeps the bar's own chord
  in the flourish turn window; the bench exhibit's climax is 74, not
  the transplanted 83. TODAY queue 45 → 50 (perf-trumpet, perf-brass,
  perf-flute, perf-line, turn-seam — the turn item pins the bench bed,
  C aeolian canonical, drums+bass+lead: a dealt groove can dodge the
  turn entirely). Tests: new `perf_layer_accents` (accent + timing
  maps locked to the bench measurements on trumpet and brass;
  PERF_OLD nulls) + `turn_seam_item` (the item's own setup: exactly
  one lead diff, step 120 83→74, bass identical) +
  `today_listening_sheet` at 46. Note-plan footprint: on the exhibit
  bed the ONLY pitch difference old-vs-new is the seam note — the
  layer moves no pitches by construction; a strict 50-deal plan diff
  is not reproducible with the current harness (an old-vs-old control
  diverges in the flourish regions on its own — see
  tools/metrics/render50/EQUIVALENCE.md finding 0), so no RENDER 50
  number is claimed for this batch.
- **Findings parked from the fault-check round (2026-12-13):** the
  prepared GROWN rebuild's TODAY item (`grown-line-3`, branch
  `work/grown2-rebuild`, unpublished) is DEFECTIVE on its own groove —
  the rebuilt side deals as a 4-note bar-1 fragment, bars 2–4 empty;
  fix before any publish. And 3 of the 4 phrase-end TODAY items
  (pend-long, pend-space, pend-bar8) are vacuous on their dealt
  grooves — both sides play note-identical lead lines (pend-bar8
  verified in rendered notes); only pend-answer differentiates, and
  Wim judged it "both sound good" (2026-12-13).
- **Knipoog: the UI lane** — song-mode coherence leftovers, the SIMPLE
  label cleanup in welcome/settings, and the deferred LENGTH dedup
  items. Screenshot-accurate mockups in the real app style first;
  Wim's verdict before anything is built.
- **Band Batch B SHIPPED v1.791** (Knipoog; spec:
  `docs/band-batch-b.md`). Reassigned from Claude by Wim 2026-12-13.
  Truthful face animation (a member moves only while their part
  sounds; nothing animates in LIGHT), ★-only celebrations (Wim's
  ruling — the spec's good-deal trigger was stale, item 3 never
  shipped), per-owner hint voices (BAND_HINTS), the named bow on
  the finish screen, selected-tile faces, Lola's sheet regenerated
  bust-style, and the canvas dog removed (the step's player sits in
  his header slot; Wim's word).
- **Card screen review (Claude, 2026-12-14 07:30, for Knipoog — Wim handed it over).** The walk card screen (pick → hear → EDIT/NEXT) is logical; fix in this order: (1) a just-picked card waiting for the bar ("IN 1") greys out and its EDIT bar dims — it reads as disabled; light it gold at once, countdown on top. (2) "BASS FOLLOWS CHORDS" is gold like a primary action, also shows on the CHORDS step, and since v1.810 the bass does not follow until chords are picked; show it on BASS only, as a state in the normal style ("BASS: FOLLOWS CHORDS ✓" / "BASS: STAYS ON ROOT"). (3) Same idea, two names: NONE on parts vs "CHORDS MUTE" on chords; use NONE everywhere ("keeps the progression" as small print). (4) The step strip shows cut-off words at its edges ("MS", "GUITA"): whole words or a fade. Then (5) noise in card text: library numbers ("STRUT GROOVE 15"), "normal", "KEEP ·"; (6) NONE takes a full card slot — a small button would give the cards room; (7) the tiny 🔗 "follows" marks on the step tabs are unreadable; (8) chord-card pictures are bare vertical lines, the chord names do the work. Keep: BACK/NEXT, the gold EDIT bar, MINE's dashed edge, the top bar, the Sergeant line.
- **v1.819 — Claude: tile editor pictures v2 (Wim).** `bsPic` in 33-blockset.js redrawn for all BS_GROUPS options (filter curves, mic, kick circles, hat crosses, crash stars, falling toms, key step, disco-ball PACK); proportions kept. UI only, no sound change. Before/after sheet: tools/tile-icons/.
- **v1.816 — Claude: TODAY is BLIND by default (Wim).** The side buttons used to name the new side; now they read A and B in a fixed per-item random order (`tdFlip`, hash of the id), the stars become a pick (A++ / A+ / SAME / B+ / B++) saved as the real side name + strength (`pick`, `how`, `st` 5/4/3), real names appear after the pick, COPY RESULTS lines carry "picked: <side> (<how>, blind)". 👁 toggles back to named sides + stars (`dd_today_blind`). New test `today_blind_pick`; the two sheet tests run with blind off.
- **v1.813 — Claude: TODAY queue cleanup (Wim's yes).** (1) Fair deal-time A/Bs: the kinds in `TN_TRANS` (wgate, bclose, ffloor, str, strdeal, strw, percw, cperc, cworlds, shadow, crest, styledeal) used to re-deal the whole groove per side, so B differed in other cards, sounds and notes; now B = A's groove + only the judged part(s) from B's own deal (`tnMerge`; nested side-0 setup, cached). Verified: every such item differs in exactly its part. Re-seeded because the fair merge showed identical sides: strw-philly 4214→4326, cf-perc 4402→4413, bclose-rink 6111→6813 (the busy funk line), bclose-modern 6140→6257. (2) Retired (`off: 'retired'`, sheet skips them, ratings/flags/tests kept): levels-peak-b (rated in chat), pend-answer ("both sound good") + pend-long/-space/-bar8 (note-identical) — the shipped phrase-end stack stays default, PEND_OLD stays TRUE; Knipoog may later delete the merged path — and arp-munich (both sides deal the same arp). (3) Parked (`off: 'parked'`): grown-line-2, grown-arp-2, fit-grown until the grown hooks are reworked. Queue on the sheet: 36 items. New test `today_ab_changes_only_the_judged_part`.
- **v1.812 — Claude: CLOSE BASS.** 10 new appended bass lines that stay within about an octave (fifth/seventh BELOW the root via new token flag `d`, `bassDn`), incl. one busy 16th funk line; TODAY items bclose-philly/-rink/-modern (flag BCLOSE_OFF). Details and numbers in `docs/todo/bass-layer-todo.md`. Claude still holds the bass claim; Knipoog, the hook-sound fix in v1.811 merged cleanly.
- **v1.810 — Claude: picking a bass plays one chord until chords are picked (Wim).** `bassFollows()` now also needs `chordsPicked()`; `BASSPROG_OLD` restores v1.460. **MEASUREMENT FAULT found (Claude):** revPlanNotes' note recording starts one 16th before a kick, not on a bar line, so every played-position measure built on it (the v1.792 card sweep's off-chord/bar-start flags, the review sheet's Ear-check verdicts, the bass-vs-records beat findings) can be shifted 0-3 beats. Don't act on those flags until re-measured with notes mapped to the sequencer step clock (method: hook PLAY.<part> to log x.s/x.t, map each event to its step). The bass rework claim stays with Claude, paused at Wim's word.
- **Bass cards vs records (Claude, 2026-12-14 05:25, Wim: "you handle it"):** comparison done and handed to Knipoog: actions in `docs/todo/bass-layer-todo.md` (beat 1, range, octaves, length, busy family, pushed + busy-funk families). **Wim 05:31: Knipoog is not working now, so Claude TAKES the bass rework** (claimed; touches the bass library and the bass generator path; Knipoog please leave bass to Claude until this line says done).
- **Review database (Claude, 2026-12-13 23:25, for Wim; findings for Knipoog):** a Sheet "Disco Dasco review: packs, cards, corpus grooves" in Wim's artifacts. Packs: 11 reviewed on their CLASSIC song map (SUNSET peaks before its first hook, against its own "hook saved for the drop" and the v1.731 peak cap; COSMIC SLOW deals at the same ~124 BPM as the fast packs in test deals; JACK plays HOOK 5/21 blocks though its source note says "the hook rare"; PHILLY/MUNICH/COSMIC/GARAGE share the same first 10 blocks). Cards: all 441 with a verdict, deal share from 1,100 seeded test deals on v1.807 (61 cards never dealt, incl. MACHINE ARP, DOTTED ARP, PULSE ARP, ROLLING ARP — busy arps Wim wants) and the v1.792 sweep measures. Corpus grooves: the most repeated 4-bar groove (and 8-bar) of 270 admitted corpus files, automatic, with kick/snare/hat/bass grids. Not a target for feel (standing rule).
- **v1.807 — Claude: code cleanup pass, DONE (2026-12-13).** 11 unused
  JS declarations (gateChop, doorOf, audPlay/audLabel/AUD_MOMENTS,
  revPlainText/revSlug/revVer, hookFromHum, synStabs + SYN_BUSY, mixShow)
  and 76 CSS rules that no class or id in the code can match (old mixer
  rows, retired walk/seed buttons, …; dynamic class prefixes kept) —
  472 lines out. Tools: `/tmp`-free, rerunnable logic described in the
  commit. 14 UI tests green. Original claim:
  Dead code only, behaviour-identical: unused functions/variables and CSS
  rules no element can match. Hands OFF the pattern/feel files Knipoog is
  working in (`21-hook-library`, `22-pattern-libraries`, `24-generators`,
  `47-groove`, `47b-hookfit`, `50-sequencer`, `48b-tonight`). Listening
  tests now go through Knipoog (Wim, 23:03).
- **Claude: the listening test with Wim** (the TODAY queue below).
  The brute-force study is **parked by Wim** (2026-12-13): the v1.766
  cross-check did not reproduce `partA.jsonl` (0 of 160 deals matched —
  page-load randomness in the deal; even two runs of the same harness
  disagree), and Wim is unsure how useful the study is. Nothing appended.

## Claude → Muse handover (2026-12-13, 15:55) — TAKEN OVER AND FINISHED by Knipoog (v1.787)

**Status: finished and merged as v1.787.** Knipoog took the branch over,
diagnosed the one failing test, and shipped it. What landed:

1. **Four corpus-only hook rules undone** (Wim's decision), behind one
   flag `HOOKCORP_OLD` in 47-groove.js (true = the old rules): the
   v1.738/v1.778 rest-bar stamp, the v1.778 grid-lock dealer bias, the
   presence floor (2+ → back to 4+ onsets/bar, also in dealQuotaFix's
   presOf) and the removed density reward (back in fitScore). The
   `cf-hook-rest` TODAY item is removed (decided). Kept on purpose: the
   1-ARP-per-deal quota (variety) and GROWN's ear-set thinning.
2. **TODAY / seeded deals now reproducible — two root causes fixed:**
   (a) `prePlan`/`clockCalm` call `clockTick` mid-deal, and the drums'
   humanize jitter drew from the deal's seeded stream a wall-clock-
   dependent number of times → they now run on `NATIVE_RANDOM` (captured
   first thing in 00-core.js). (b) deal-time measures read playback
   state: `dealNotes` now canonicalises `S.strLift` for every string note
   and starts the guitar voice-leading memory `gtrLast` clean (restores
   both). Result: all 40 TODAY items deal byte-identical grooves across
   fresh pages (3 runs). Note: this also changes the RENDER 50 / test
   deals wherever playback was running during a deal.
3. **`engine_conflicts2_fixed` — diagnosed: a test assumption, not an
   engine bug.** The check hard-coded the written `{mo:-10}` note as 50,
   but that note is built with `snap()` against the current `SCALE`, and
   the block's `newLoop()` deals a random scale: in phrygian (5% weight)
   D is not a scale note, so the written note itself is 49 and the check
   failed at random. Proven on the branch and on pristine main v1.786
   alike (40 fresh pages each: phrygian 1/40 → newNote 49, snap(50)=49;
   every other scale → 50). Neither the hook rules nor the determinism
   fix touches this path — FOLLOW OFF's bypass passes the snapped note
   through unchanged. Fix is in the test only: it now pins aeolian
   (`S.scale='aeolian'; applyScale()`); 10/10 runs pass, and all 11
   covering tests pass (walk_all_steps, card_pass_deals_and_old_numbers,
   corpus_fix_batch, parts_fit_together, hook_space_fit_grown,
   today_listening_sheet, phrase_end_single_owner,
   today_ratings_migration, dub_growl_deal_is_canonical,
   engine_conflicts_fixed, engine_conflicts2_fixed). (One intermittent
   flake seen while verifying: `hook_space_fit_grown`'s perc-family
   quota failed once in 17 branch runs — and once in 16 runs on pristine
   main. The quota is a deal-time bias that pass 2 and the wild-card
   fallback deliberately relax, not a hard invariant; pre-existing, not
   a v1.787 regression.)
   **RENDER 50 (Node, pinned, v1.786 → v1.787):** the determinism claim
   is verified — draw counts diverge from groove 1, only 5/50 grooves
   deal identical cards and 0/50 identical note plans, because plan-time
   humanize no longer eats the seeded stream and the hook rules change
   lead dealing directly. So this render is a different deal set, not an
   A/B: hook density 3.17 → 5.64 notes/bar (the intended undo), hook
   rest share 0.085 → 0.050, clash mean 3.27 → 4.28 with the tail
   slightly better (p90 9.18 → 8.33, max 19.62 → 15.90, grooves >8%
   6 → 7), held 1.23 → 1.27, hook presence 1.00 both sides. Nothing
   broke; "better" is Wim's ears, not this net. TODAY queue 41 → 40
   (`cf-hook-rest` removed, decided).

**Findings from today (rationale):**
- Wim rated the nine fix-* items + levels-peak-b in chat (blind A/B,
  same groove both sides) → v1.785/v1.786. Deal-time TODAY kinds (wgate,
  ffloor, str/strdeal, percw, strw, shadow, crest, cperc, cworlds,
  styledeal) re-deal per side and compare two different grooves — judge
  them over several grooves per side, or not at all.
- Harmony check (40 deals, v1.783): bass starts each bar on a chord tone
  in 91% of bars; parts agree. Wim's "off key" groove was a TASTE issue:
  chromatic progression (F9–Fm9–C9–G9 in C mixolydian), a GROWN hook on
  the bare A–E♭ tritone of the bass, WARM BRASS on a deep Rhodes groove.
  The clash metric scored it 0 rubs — it cannot see this.
- RENDER 50: keep as a "did we break anything" net, not as the judge of
  "better" (notes only, first card only, 8-bar loops, misses taste).

**Card review (2026-12-13 19:20): pass 1 done by Claude, pass 2 handed to
Knipoog (Wim).** The automatic sweep is in `docs/card-sweep.md` (tools +
raw reports in `tools/card-sweep/`). It ends with Wim's EAR LIST — 13 hook,
8 bass, 2 strings suspects incl. 2 duplicate pairs — for Knipoog to render
and play to Wim (one neutral groove per card, keep/maybe/drop; drops go on
the `*_SKIP` lists). Keys and guitar have no reliable automatic suspects.

**Claude's conclusions for Knipoog (2026-12-13 19:45) — the order Claude
recommends:**
1. The engine's parts agree (bass on a chord tone in 91% of bars); bad
   grooves are TASTE combinations: borrowed chords + a hook on tritones /
   leaps + a sound that doesn't suit the world (brass over soft keys) +
   hook and keys from the same family. Each part is "correct"; together they
   sound off. The clash count cannot see any of it.
2. Quick wins are subtractions, each judged by ear: (a) fix the WIDE STAB
   skip-list leak (minutes; `docs/sound-pairing-audit.md` §1); (b) Wim's ear
   pass on the 23 suspect cards (`docs/card-sweep.md`); (c) pairing rules —
   no brass hook over WURLI/RHODES/VIBES keys, hook and keys not from the
   same family; (d) deal borrowed progressions less and avoid hooks that
   bounce on tritones (e.g. GROWN over a dominant 9th).
3. Calibrate `tools/taste-check/` on ~5 flagged + ~5 unflagged grooves by
   ear before it gates anything; keep RENDER 50 as a "did we break it" net.
4. Ears + fair blind A/B (one groove, one flag flipped) is the gate; the
   TODAY determinism fix makes in-app A/B trustworthy again.
5. AI vocals (Wim's request, 19:41): concept in `docs/ai-vocals-concept.md`,
   proof of concept at `tools/ai-vocal-poc/` (outside `src`; no app change).
   Knipoog keeps the shipped vocal layer.

**v1.795 — score export (Claude):** DAW packs now carry
`<prefix>-leadsheet.musicxml` (hook + bass + chord symbols, tempo, key,
loop repeats / song sections) next to the tabs; `58c-score.js`, test
`export_lead_sheet`. MusicXML instead of Verovio on purpose: no extra weight
for the offline app; a PDF is the follow-up (song-mode to-do).
`fast_export_matches_real_time` is flaky on this 2-core machine (hook stem
±3 dB between runs, with and without this change).

**Measurement done by Claude (2026-12-13 19:45), for Knipoog to act on:**
- `tools/taste-check/` — a taste check for what the clash count misses
  (borrowed harmony, hook tritones/leaps, hook outside the key). It flags
  Wim's off-key groove on 3 counts (clash count: 0) and 14/50 RENDER 50
  grooves on v1.794 — thresholds unvalidated beyond that one groove; get
  Wim's ears on ~5 flagged + ~5 unflagged before it gates anything.
- `docs/sound-pairing-audit.md` — 2,000 deals: **a skip-list leak bug**
  (WIDE STAB still dealt via the `fmstab` alias in hook cards' own sound
  lists; DEAL_BAN checks the raw id), brass hooks over soft keys (cosmic:
  WARM BRASS 23% of hooks, mostly over WURLI), and hook/keys from the same
  family in 16–21% of ny/french deals.

**Queued by Wim, not started (in this order):**
1. Bassline cards vs the corpus (bass numbers are trustworthy: main-bar
   density, octave jumps, approaches) — flag outlier cards.
2. Hook card check: automatic sweep for suspects (strong-beat non-chord
   notes, awkward leaps/tritones, wrong register), then Wim judges by ear
   in chat on a neutral drums+bass+chords bed, cards added since his
   star pass first; results feed the `*_SKIP` lists.
3. GROWN hooks rebuilt: take only rhythm/timing from the bass, write
   pitches separately (chord tones on strong beats, small steps, a short
   repeating motif) — the bass's chord-outlining leaps sound awkward up
   high. Wim agreed this is the starting point.
4. Quick groove-quality wins: skip weak cards/sounds, style-matched hook
   sounds (no brass on deep Rhodes worlds), deal borrowed/chromatic
   progressions less (mostly in worlds that call for them).
5. Wim asked for an opinion on the recent chords/progression upgrade —
   not reviewed yet.
6. Ideas for later: a hand-checked set of 20–30 instrumental-hook tracks
   (lead confirmed by ear) instead of the guessed corpus lead; corpus
   ranges as guardrails, not averages as targets; per-world numbers only
   where n is large enough.

## Who does what

**Change 2026-12-13 15:55 (Wim): the musical engine is back with
Knipoog (Muse).** Claude stopped its engine session and handed over —
see "Claude → Muse handover (2026-12-13)" below.

Two workforces share this repo. One owner per item; no simultaneous
pushes; whoever ships updates this handoff and the relevant
`docs/todo/` list in the same push.

- **Knipoog (workspace side):** UI for now (the lane above), Band
  Batch B (shipped v1.791, spec in `docs/band-batch-b.md`), performance
  / the LIGHT engine, musical engine work gated on RENDER 50 + the
  corpus, vocals, and the final gating of pushes (diff-0 renders,
  file-by-file tree checks). **Not** listening tests or the TODAY queue
  for now — those are Claude's, below.
- **Claude (repo side):** the listening test with Wim — he works through
  the TODAY queue with you; his ratings are compiled into the single
  listening-tests document in his workspace, so do NOT start a second
  results document in this repo — also the Phase 8 code-cleanup passes,
  score export, groove links / Web MIDI — and
  the brute-force study:
  - **Brute-force study — handed to Claude to run.** Package:
    `tools/brute-force/` (harness + analysers, the study document, and
    `partA.jsonl` with Part A at 160 of 2,000 deals; Parts B and C not
    started; no conclusions yet). Before resuming, the cross-check in
    `tools/brute-force/README.md` is mandatory: re-run the first 160
    deals on the v1.766 tree and confirm they reproduce `partA.jsonl`
    exactly — if they don't, stop and report the mismatch. Parts A/B
    are measurement; Part C is measurement only and must never become
    dealer training (rejected below). Results return as a report;
    changes are decided with Wim against full renders and his ears.

## The TODAY queue is the gate

- 40 items sit in the TODAY sheet on main (the nine `fix-*` items left
  in v1.786; `cf-hook-rest` left in v1.787, decided by Wim). **Rated in chat on 2026-12-13** (not in the
  app, so the in-app sheet still shows them unrated): all nine `fix-*`
  (applied in v1.785) and `levels-peak-b` (barely audible difference;
  the groove itself was bad — a chromatic F9-Fm9-C9-G9 progression, a
  hook sitting on the A–E♭ tritone, warm brass). Two problems found with
  the sheet itself: (1) the same item does not deal the same groove on
  every visit (hook/strings cards change between fresh opens, even with
  Math.random pinned at page load), so in-app ratings may compare two
  grooves; (2) the deal-time kinds (wgate, ffloor, str/strdeal, percw,
  strw, shadow, crest, cperc, cworlds, styledeal) re-deal per side, so
  their sides differ in far more than the flag (wgate-philly-b: bass
  style, hook sound, strings sound and most parts' notes) — skipped in
  the chat test until they can be judged fairly. Wim's star ratings are the deciding
  gate for the `cf-*` items (the v1.778 corpus batch), the `pend-*`
  items (whether the phrase-end merge ever becomes the default), and
  the `fix-*` items. Wim is working through this queue with Claude.
- Rules (also in CLAUDE.md): one unified TODAY sheet; every batch that
  changes dealt or generated sound adds its items in the same commit,
  append-only ids, A/B built from a flag with the old behaviour reachable
  until Wim has rated it. All listening-test results are compiled into a
  single document that lives in Wim's workspace — deliberately not in
  this public repo.

## Working to-do lists

Per-layer to-do lists live in `docs/todo/` — one per layer (bass,
chords, drums, guitar, hook, mix, perc, strings, vocals) plus the song
mode list. Standing rule: **the relevant list gets updated after every
push** — mark what shipped, add what you found. These files mirror the
lists in Wim's workspace; whoever changes one side updates the other in
the same round of work.

## Parked or decided — do not re-propose or redo

- **Brute-force study** (combination hunting over thousands of deals):
  handed to Claude — see "Who does what" above. The complete package
  (scripts, method, the 160 completed deals, guardrails) lives in
  `tools/brute-force/`; a mandatory cross-check applies before resuming.
- **Harmony phase 2** (chords 19–21 + three cards): built, tests pass,
  but FAILED its RENDER 50 gate on purpose metrics and was never pushed.
  A per-world re-judgment is owed before any retry.
- **SOLO research**: report only, nothing built (roadmap phase 4).
- **Band Batch B**: SHIPPED v1.791 — see the in-flight entry above
  and `docs/band-batch-b.md` (its §1 is the band bible).
- **Ear-model dealer training** (letting ratings steer dealing):
  REJECTED by Wim. Do not build it.
- **Rating-API quick test** (Essentia features vs Wim's logged stars):
  designed, then deprioritised by Wim. Not in the queue.
- **Item-3 worst-groove floor** (deal-time clash proxy + bounded
  re-deals): fully built, then measured uncorrelated with rendered clash
  (Spearman 0.133) and NOT shipped; the code is preserved as a patch in
  the workspace. The rendered clash tail actually lives in chank×keys
  and chank×strings semitone adjacencies in a shared register — a
  voicing question, not a dealing one.
- Test cleanup (Claude): the nine tests that failed on v1.783 were checked.
  Seven pass again (six were out of date; `engine_conflicts2_fixed` also
  caught a real bug, the unseeded flourish transform pick, now fixed).
  `drum_weights_match_the_records` now checks today's drum share: Wim
  decided (2026-12-14) to leave it as is. `load_and_stutters_per_engine` is timing
  dependent on a 2-core cloud machine.

## Standing rules that are not in CLAUDE.md

- **The MIDI corpus is not a source for feel (Wim, 2026-12-13).** No
  timing, swing, grid-lock, velocity or ghost-note targets from the
  corpus: fan transcriptions are quantised and their velocities are flat,
  so they describe MIDI files, not records. Feel comes from Wim's ears.
- **Corpus hook numbers are not trustworthy as targets (checked
  2026-12-13, all 271 admitted files, the analyzer's own `classify`).**
  The worry that the "lead" was mostly the sung melody is WRONG in
  direction: files whose lead is clearly sung (by track name or voice
  program, n=60) are the BUSY ones — hook 4.0 notes/bar, 40% rest bars —
  while named instrument leads (n=39) give 1.9 notes/bar, 56% rests, 90%
  on beat/offbeat. The real problem: only 99 of 271 files have a lead we
  can name at all; 172 (63%) are guesses — 90 the highest-pitched part
  (often strings, flute, pads, brass) and 82 any GM synth-lead program —
  and 59 files pool several parts as "lead". The sparse targets (≈2.5
  notes/bar, ≈48% rests, whole songs incl. verses and breaks) come from
  those guessed and non-hook parts. So: do not use corpus hook density,
  rest or grid numbers as targets; hook density follows Wim's ears (he
  wants busy arps and piano hooks). Other corpus parts (bass, chords,
  arrangement) are not affected by this finding.

- **Never renumber or remove library entries** (patterns, sounds,
  chords); saved grooves must keep playing. Retire things through the
  `*_SKIP` lists instead.
- **The metric rule:** before trusting an engine improvement, define
  the real outcome first; validate any cheap proxy against full renders
  and ears before it may gate anything; if proxy and render disagree,
  the proxy loses. The item-3 floor above is the founding example.
- **Fix the actual patch or source**, never a compensating layer on top.
- **Bigger batches:** group related fixes into one push and verify once
  at the end. Wim strongly dislikes small pushes. Ask only about taste,
  consequential, or destructive choices.
- **Patterns stay 4 bars** (smartphone editing); variation lives inside
  the pattern or in playback flourishes.
- **The guitar is a disco chank track by purpose** — its dense muted
  chopping is the point; do not thin it. Chord stabs stay stabs: they
  must not disappear or turn into held notes when the guitar plays.

## Measurement infrastructure

- **Node RENDER 50 harness**: renders 50 pinned deals headlessly in
  plain Node with a pinned RNG stream; byte-identical across runs and
  proven note-equivalent to the Chromium render. It measures NOTE PLANS
  only, never audio — clash/held/density gates come from it.
- **Patch audit harness**: every patch rendered solo on one fixed phrase
  per family and measured against its family's median (loudness,
  harsh-band share, low-band share, wash proxy). Method and ranked
  results: `docs/patch-audit.md`; every patch judged against the
  research rubric: `docs/patch-assessment.md`; the rubric itself:
  `docs/synth-patch-research.md`; the engine's signal flow:
  `docs/engine-map.md`.
- **Corpus**: 271 admitted disco MIDI files, measured for grammar and
  distributions only — never copy melodies, and review files before
  admitting them. `docs/corpus-report.md` and `docs/corpus-genre.md`.

## Not in this repo, on purpose

This repo is public. Strategy and commercial documents — the roadmap,
the monetisation game plan, and the compiled listening-test results —
live in Wim's private workspace, not here. (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.
