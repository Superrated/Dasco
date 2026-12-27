# Lane: RECORD FIT (2026-12-18)

Wim's idea: take the MIDI corpus, pull the layers out of the 8-bar sections, train a small model. Decided: build it as a
**judge of fit** (not a note writer: the corpus is far too small to write parts), then act on what it found.
Wim chose all four stages: 1 lab tool, 2 three A/B items, 3 dealer rules, 4 the judge inside REDEAL ON RETURN.
Not the ANSWER step's fitter (`ansFit`, 24b-talk.js): this lane is RECORD FIT.

## What we know (corpus = Dascopriv `sections/sections8.json`, 217 records, 855 layers)

- **The judge works on records it never saw:** picks the real layer out of four key-matched candidates 69% (chance 25%;
  best hand rule "chord tones minus semitone clashes" 61%). Harmony carries it (harmony measures alone 66%, rhythm alone
  46%). More records barely help (half the corpus ≈ all of it): the limit is the measures, not the data.
- **It does not follow Wim's taste yet:** the 23 rated grooves (Dec 17) show no link with his stars (rho +0.14, n.s.);
  only his 0★ groove came out lowest. His comments are often about sound / cheese, which notes cannot see.
- **Hiding a part and predicting its style from the rest mostly fails** (density, length, line vs chords, repetition:
  no better than "the average part of that kind"). Predictable: chord-tone share (+13..21% guitar/strings/keys, only +8%
  hook), shared 16th-offbeat level (+11..15%), bass register (+17%). → cards may be free in style; the band rules that
  show in records are *agree on harmony* and *share the syncopation*.
- **Literature agrees** (Moore's functional layers: a layer has a job, not a style; funk's interlocking "jigsaw" parts;
  Witek 2014: medium syncopation → most wanting to move, inverted U; Temperley's melodic-harmonic divorce: a pentatonic
  melody may float free of the chords, de Clercq's harmonic-bass divorce = pedals). Mostly rock/funk sources, not disco.
- **Where 200 dealt grooves sit (beta v1.949):** groove median 0.46 vs records 0.61; 16% above the median record.
  Keys 0.37 and guitar 0.40 furthest off (54-56% below the records' bottom quarter); weakest layer: keys 63, guitar 56,
  strings 37, hook 24, bass 20. Lowest cards: UPSTROKES, PUSHED MEMORY, KEEP · DIRTY CLAV, BACKBEAT CHUCK, ON THE AND,
  ITALO TRIPLETS, DOUBLE STABS, LOFT STAB, RUNS BACK TO THE HOOK. Highest: OCTAVE DISCO 13, TRIAD SHUTTLE, OCTAVE LIFT,
  OCTAVE PLUCK, SPACE ARP.
- **Property gaps vs what records predict for the same band** (v1.897 deals, bigger than the records' own miss):
  keys ~8 semitones lower, shorter notes, fewer on the beat, far fewer tones shared with the band (-30 points);
  guitar fewer tones shared (-26), fewer on the beat; strings single notes where records voice 2-3; hook single notes
  where records double. Caveats: records' parts double each other (inflates "shared"); MIDI transcriptions merge octave
  doubles into one track (inflates "notes per hit"); Dasco's 7th/9th colours read as "not shared" even when right.

## Stage 1 — DONE (d26a48b; v2 the same evening)

**v2 (Wim: "can we improve the model?"):** +64 measures (intervals against bass and band, where in the bar, where it
starts with the bass / band) and swaps from the same world where possible: pick-of-4 69% -> 74% (keys 85%, strings 77%,
bass 75%, guitar 73%, hook 62%), still a logistic model (stdlib scoring, easy JS port). Same-world swaps turned out no
harder than any-world ones: it judges fit, not genre. A tree model scores ~1 point more; not worth losing the plain weights.
200 deals on v2: groove median 0.46 vs records 0.69 (10% above the median record); weakest layer keys 59, strings 44,
guitar 42; lowest cards PUSHED MEMORY, STRING RUN EARLY, UPSTROKES, ON THE AND, RUNS BACK TO THE HOOK, ANSWER LINE.
Stage 4's JS port carries all 81 measures.

`tools/lab/recordfit.py` (stdlib) + `recordfit.json` (weights, numbers only). `score deal.json [--vs b.json] [--json]`,
`train SECTIONS8.json` (needs Dascopriv in the chat). Diagnostic beside the scorecard, never a gate.

## Stage 2 — BUILT (beta v1.951), waits for Wim's ear: three A/B items

All three on by default on beta, each behind its own flag (reset by `tnResetAB()`), read per note so the TODAY side
switches live. TODAY group RECORD FIT (end of the queue): `keysup-f10-live`, `keysup-f17-italo`, `strvox-f28-live`,
`strvox-f26-italo`, `hookoct-f14-italo`, `hookoct-f24-french`. Guard: `tools/harness/tests/record-fit.test.mjs`.

1. **KEYS UP** (`KEYSUP_OFF`, `KEYSUP.floor` in 00b-spread.js, applied in `keysFloor` and the bar-4 push stab): no keys
   chord note under C4, a lower one goes up an octave (closes the stage-D open voicing up again). Only where the spread
   steers (not HOUSE). Keys middle D4 -> F#4. Floor 62 scored the same on RECORD FIT but hook clash +0.8 (60: +0.2).
   **Dropped:** longer stabs (a 16th ringing an 8th): RECORD FIT keys 0.36 -> 0.34, they rang over the chord changes.
   Not done: "more on the beat" (stage C ON THE BEAT was switched off by Wim's ear).
2. **STRING VOICINGS** (`STRVOX_OFF`, `STRVOX`, 50i2-strvox.js, called from the default line path of PLAY.hstr): a line
   note of an 8th+ gets one chord tone under it (3rd/6th, else 4th), a quarter+ a second; only when spelled at every
   step it rings, no semitone from another chord tone (`strVoxRubs`: first try without it raised the strings clash +3
   points), no `ansFitClash`, no other part a semitone away, at or above A3. Not pedals, AUTO notes, trills, runs, MOTION,
   CREEP. Each under tone rides `hsNote` (the pass and the note log see it), `SPASSLINE` kept as the line left it.
   Line-heavy cards are rare under the ANSWER step's deal: notes per hit 1.34 -> 1.63 over 50 deals, few per groove.
3. **HOOK OCTAVES** (`HOOKOCT_OFF`, `hookOctAuto` in 42-voices.js, read in `leadNote`): a hook with no double (S.leadDbl
   0) plays itself +12 (-12 when `hookMid` >= C5), the contrast partner steps aside, vel x0.9 (level-matched). Not arps,
   acid, chord hooks, house piano. **Audio only** (note log unchanged, so neither ruler sees it). While on, TWEAK
   DOUBLED "NO" falls back to the octave; if Wim keeps it, move it to the deal (applyCard sets S.leadDbl).

Numbers (v1 judge, 200 deals, all three on vs off, same seeds): groove +0.010 (median 0.46 -> 0.48), keys +0.035
(0.37 -> 0.42), guitar +0.016, bass +0.011, hook +0.006, strings -0.019 (v1 counts every added note against the band;
the v2 judge after the rebase: strings 0.460 -> 0.473 on 50 deals). Scorecard vs v1.950: keys clash -0.8, guitar -0.3,
bass -0.3, strings -0.3, hook +0.2; keys/guitar chord tone on beat -1.0/-1.1.
Fresh grooves: f25..f32 appended (`48e-fresh-grooves-25.js`; `fresh_grooves.mjs --from` no longer redeclares
`TODAY_FRESH_USED`). Free now: f4, f13, f19, f25, f27, f29..f32.

**2026-12-19, records through Dasco** (`docs/listening/records-through-dasco-2026-12-19.md`): records' notes on Dasco's own
sounds and mix sound good, Dasco's own notes recognisably weaker, three of three blind; Wim: what gives Dasco away is **the hook
and the parts not locking together**. The ceiling is the notes, not the sound: stage 4 (hook first) and the interlock work
stand, measured against these sets.

**Stage 4 waits** (Wim, 2026-12-19: the hook generator, `docs/handoffs/hook-generator.md`, then the glue, `docs/archive/lanes/glue.md`, come first; the judge's hook score feeds the generator's filters). Was: stage 4, hook first (port the judge to JS, use it on the hook deal before REDEAL ON RETURN; see
Wim's note in stage 3. Stages 2 and 3 have items on the sheet; act on the ratings when they come).

## Stage 3 — BUILT (beta v1.955), waits for Wim's ear: dealer rules

`RFIT3` + `rfit3Terms` in 47-groove.js (read by `fitScoreIn` for keys, guitar, strings; not HOUSE: `S.world` 'french', as
stages D/E; only with two or more other pitched parts chosen, so the keys (dealt after the bass alone) are never steered:
the keys-with-guitar move comes from the guitar). Numbers: `python3 tools/lab/rfit3.py deal.json [...]` (records from Dascopriv).
What the 200 deals vs 217 records said first (v1.953): whole-groove 16th offbeats already medium (24 vs 26 %); the gap is
elsewhere: parts sit off the beat more (65 vs 59 % of starts; the 8th "and" 41 vs 33), take turns more (lone 48 vs 41 %),
land together less (3+ parts 19 vs 27 %, keys with guitar 43 vs 65, guitar with bass 51 vs 62, shared pushes 22 vs 39).
Records interlock by landing TOGETHER, not by filling gaps.

1. **Strict harmony** (`RFIT_HARM_OFF`, **off**): counted against the chord the app plays (its colour included), keys /
   guitar / strings already sit on chord tones 86-92 % of their beat notes; the judge's keys gap was its triad estimate
   (the caveat above). The rule only moved deal noise, so it ships off and stays reachable.
1b. **The hook's looser rule** (`RFIT_PENTA_OFF`, **on**, Wim's note of 2026-12-19 below: the hook's clash scored with the
   looser rule, not ignored): a hook whose notes all sit in the key's pentatonic pays half for its chord rubs. 18 of 200
   hooks change; RECORD FIT hook +-0.000, groove +-0.000 on those deals. No TODAY item: swapping only the hook carries the
   strings made from the other hook, so one groove cannot judge it alone (every item deals its hook with the rule off).
2. **Whole-groove syncopation** (`RFIT_SYNC_OFF`, on): off-beat share of the band's starts more than 6 points from 60 loses
   0.35 per 10. Alone: off 64.5 -> 63.7.
3. **Interlock** (`RFIT_LOCK_OFF`, on): lone / 3+ together more than 6 points from 41 / 27 lose 0.3 per 10; the guitar's old
   penalty for starting with the bass waits while this rules (strings keep theirs: they answer).

Shipped (sync + lock + the hook's rule) vs all off, 200 deals, LIVE/BOOGIE/ITALO (FRENCH unchanged): off 64.5 -> 63.7 %
(records 59), lone 48.0 -> 45.7 (41), 3+ together 19.2 -> 21.3 (27), keys with guitar 43 -> 56 (65); guitar beat chord tones
87.5 -> 89.5, hook 82.0 -> 84.0. RECORD FIT (v2 judge) groove +0.014, guitar +0.040, keys +0.028, hook 0.000. Board pooled
0.35 -> 0.35 (keys_gtr_same, gtr_bass_same, lone, beat_chank closer; and_chank, str_b4/b8, inb_chank, acc_beat further). Scorecard unchanged (deal-time: frozen grooves keep their cards).
TODAY group RECORD FIT: `rfdeal-gtr-live` (philly 11), `rfdeal-gtr-boogie` (rink 24), `rfdeal-gtr-italo` (munich 31), kind
`rfdeal` (TN_TRANS: side B = side A's groove with B's guitar). Guard: `record_fit_stage3_dealer_rules` (record-fit.test.mjs).
**Wim's note of 2026-12-19 (pushed by the groove-rating chat while this stage was built), what it means for the next
stage:** the hook first (the ceiling): RECORD FIT's hook features should steer which hook cards the dealer shows; built
here only as the looser pentatonic rule. The rest needs the judge in JS (stage 4's port): do the port, use it for the hook
deal first, then for REDEAL ON RETURN. One owner for who plays when: the stage 3 terms choose cards and decide no timing;
the seats stage added `ansSeatNow` (no strings flourish on a seat) for the bar-8 collision he lists. Flag clean-up for
rated items: not done here.
Open: rhythm by gaps / answers (the lane's third bullet) is not built: the records point the other way (shared landings);
`and_chank` drifted further (the guitar's own "and" share): a per-part "and" term is stage C ground Wim switched off.
Fixed on the way: `pickKey` read the audio clock before its silent check (a seeded deal crashed in Node).

Added 2026-12-19 (Wim, from the groove engine rating: "add 2 and 3 to the record fit phase 3 handoff"):

- **The hook first: it is the ceiling.** Of Wim's 23 rated grooves none got 5 stars (6 at 4, 9 at 3, 8 at 2 or fewer;
  `docs/listening/interplay-2026-12-18.md`), and he called the hook "meh"; the hook's scorecard clash is 10.2 % against
  the records' ~1-5 %. Accompaniment that fits better cannot lift a groove past its hook. So in stage 3 the hook gets its
  own rules before the others: RECORD FIT's hook features (contour, step share, register, phrase length, rests, its
  pentatonic leniency above) steer which hook cards the dealer shows, and its clash against the chords is scored with the
  looser rule, not ignored. Not a new hook note language (Wim, 2026-12-17: not needed, don't re-propose it): the dealer
  picks and fits the hooks that exist.
- **One owner for "who plays when".** The engine is a stack of passes that each decide timing on their own (the fitter
  `ansFit*`, the strings pass, the phrase-end stack `PEND`, hook flourishes, LOOP 8's `str8Answer` / `phrase8Pat`, the
  pad stretch `strPadMul`, the band's own string hits), and they collide. Found on 2026-12-18 alone: answer notes
  stretched x2-3 ringing into the hook's next call; bars 5-8 varied twice (the ANSWER step's patB and `str8Answer`); the
  hook's bar-8 flourish filling the gap the strings / brass answer (most of the fitter's and BRASS STABS' leftover
  "inside" faults). Rule for stage 3: every new dealer rule reads the talk map (`talkOcc` / `talkHookBar`, 24b-talk.js)
  as the one record of who has the floor, and decides nothing about timing on its own. When a rule needs timing the map
  does not hold (flourishes are played, not written), add it to the map, don't guess it in the pass. Alongside: delete
  the flags (and their old paths) of every item Wim has rated (the CLAUDE.md rule), so the number of paths through
  the code stops doubling.

## Stage 4 — the judge in the app (step 1 DONE, beta v1.959; Wim 2026-12-19: "Lets start with the record fit then")

**Step 1, done:** `src/js/47e-record-fit.js` is `recordfit.py` line for line (the 81 measures, Python's half-to-even
rounding and never-negative float modulo; a `((a % n) + n) % n` modulo moved one bass note to the next 16th and a score by
0.015); `src/js/47f-rfit-model.js` is generated from `recordfit.json` by `python3 tools/lab/recordfit_js.py model` (rerun it
after every `train`). `rfitScore(notes, part?)` -> `{part: 0..1}` from deal.mjs-style rows. Guard
`record_fit_js_equals_python` (record-fit-js.test.mjs): JS = Python on all 99 layer scores of the 20 frozen grooves
(largest difference < 1e-9; fixture `tools/harness/cases/rfit-parity.json`, `recordfit_js.py fixture`). About 2 ms a layer
in Node. Nothing calls it yet: no deal or sound changed.

**Step 2, DONE (beta v1.961, `src/js/47g-rfit-hook.js`, `RFIT_HOOK_OFF`):** the hook deal is judged. In `dealPass`'s
candidate step (47-groove.js, after the clash / avoid filters) `rfitHookRank(C)` takes the top `RFIT_HOOK.top` = 8 cards by
`c._score`, plans each for 8 bars with the band chosen so far and scores the hook with the judge; `c._score += w x (score -
mean of the judged)`, w = 6. Quotas, insertions (bass-made, GROWN) and the guarantees run as before (those cards are not
judged). Only in walk mode with drums and bass picked.
- **The capture** (`rfitCapture`, option (a)): never stops the band. One synchronous call: a shallow copy of S two levels
  deep (players, kn, walk; a player's arrays get their contents back, so an in-place edit by the balance does not stay),
  SOUNDING, hsRing, uiQ, the pass contexts, CH, PUSH_MEMO, `_spreadHome` and the memory outside S (`rfitMemSave`: gtrLast,
  keysStabT, leadHitT, STRPLAN_LAST, HARM_NOW, CALL_Q, BASS_NOW, BPASS_MV, ORN_KIND, the sub-chord memo, HPASSLINE,
  SPASSLINE, CREEPLIFT_LAND, STRWIN_BOTH, RUBK, ANSFIT_HC, CHTRACK, `_feelSeed`, VOXF, POWN, STRF, HOOKMID, M.lastLead,
  HOOK_HITS, BASS_HIST), all put back after. Inside: `ctx` and `MI` null and **M emptied** (in Chrome M holds the graph:
  without emptying it `topLiftRoute` rewired M.air and two paths threw on a null ctx), `ensureAudio` a no-op, a seeded local
  `Math.random` (the deal's stream does not move), and the memory starts COLD (`rfitMemCold`), the lead player clean (no
  base / baseB / pend), so a score depends on the card and the band, not on what played before. `prePlan()` first. The
  walk: everything reached plays, the hook every HOOK EVERY bars as after its step; strings count only past their step or
  on a REDEAL (REACH_ALL), else silent (PLAY.hstr a no-op, spec empty). The time budget (400 ms) only for live deals
  (`Math.random === NATIVE_RANDOM`): seeded deals plan all eight. A new module-level memory on the planning path must go in
  `rfitMemSave` / `rfitMemCold`, or the guard fails. Found in Chrome only (not Node): the TODAY sheet deals an item after
  other items, and a leftover busy hook in S.players made the balance thin the new groove's keys to nothing while the
  earlier parts were dealt: the rfhook items deal from a neutral desk (tnSetup: no loop 8, follow, knobs, cards, patterns).
- **Guard** `tools/harness/tests/record-fit-hook.test.mjs`: the capture leaves S, the deal's stream and the band's next 8
  bars note for note as without it; the judged deal shows higher-scoring cards; the four TODAY items (another hook, only the
  hook differs, every part sounding). Chrome: `today_listening_sheet` (items identical on a second setup).
- **Numbers** (on v1.960's LOCK PASS): `tools/lab/rfhook.mjs` (what the user is SHOWN), 100 deals: the four shown cards'
  mean judge score 0.569 -> 0.668, the best 0.799 -> 0.851, the worst 0.304 -> 0.452; w = 3 / 6 / 10 on 40 deals (before
  the rebase): 0.635 / 0.650 / 0.664, variety of hook titles kept at 6 (46 -> 43 distinct over 40 deals). deal.mjs 200
  deals (random card of four): RECORD FIT hook median 0.64 -> 0.73 (records 0.70), groove 0.56 -> 0.59, hook +0.078,
  guitar +0.018, strings +0.009, bass +0.005, keys -0.003; hook clash against the band (lab, onsets) median 9.3 -> 5.1 %,
  mean 11.3 -> 9.8 %. Scorecard unchanged (deal-time).
  Inserted cards (GROWN, made from the bass) clear `dealInsert`'s floor against the replaced card's score WITHOUT the
  judge's move (`c._rfitAdd`): with it GROWN fell from ~60 % of deals to 52 % (`honesty2_deals`). Time: ~25 ms a candidate
  in Node (180-360 ms a deal); budget 400 ms on live deals, then it stops planning more (at least two judged). **Not
  measured on the A56**: if the hook step stutters while the band plays, lower `RFIT_HOOK.top` or plan 4 bars.
- **TODAY** group RECORD FIT, kind `rfhook` (TN_TRANS: side B = side A's groove with B's hook; dealt on the band as it
  ships: the stage 3 rules, the glue): `rfhook-live` (philly 11), `rfhook-boogie` (philly 32), `rfhook-italo` (philly 13),
  `rfhook-french` (paris 23). A strings card made from the hook follows whichever hook plays (said in the question).

**Step 3, DONE on beta (2026-12-21): REDEAL ON RETURN, judged for the other parts** (`47i-rfit-parts.js`,
`RFIT_REDEAL_OFF`): on a NEW CARDS redeal of the keys, guitar, strings or bass, the top 12 candidates are put on the part
inside `rfitCapture` with the whole band standing (`rfitPutPart`: applyCard's state per part, tone vars included),
scored by `rfitScore`, and their rank moves by 6 x (score - the judged mean) — the hook's shape, the redeal's own
budget (12 / 1500 ms, live deals only; seeded deals plan all). First deals are NOT judged for these parts (stage 3
steers those). A kept, pinned, locked or written part is never redealt, and no note is rewritten.
- **Numbers** (`tools/lab/rfredeal.mjs`, 40 grooves, a fresh app per arm — see the method note below): keys judge
  score 0.597 -> 0.778, semitone-clash share 0.096 -> 0.081, top card changed 29/40; guitar 0.562 -> 0.680, clash
  0.116 -> 0.111, 20/39; strings 0.503 -> 0.552, clash 0.071 -> 0.084, 13/39. Rank time ~460 ms a part on the bench
  (hook judge ~400 ms), the whole redeal ~500-580 ms. Scorecard vs v2.019: +0.0 everywhere (redeals are not dealt
  grooves). Guard `tools/harness/tests/record-fit-redeal.test.mjs`: captures leave no trace (all four parts), judged
  tops outscore blind tops, the TODAY items single-change.
- **Method note (verify the checker)**: the first census restored a snapshot between arms in one app; a blind-vs-blind
  control still changed the top card 8/8 per part with score deltas up to +0.21 — a redeal mutates deal memory a
  snapshot does not put back. The census and the guard's ranking test now run one fresh app per arm, and the TODAY
  guard compares both sides restored from their caches (a restored-vs-live diff re-plans parts the deal never
  touched). The followers a single change may carry are named in the guard: a keys card brings the progression (the
  hook and strings play their cards over it), and the keys are planned answering the guitar.
- **THE BASS JOINS, REDEAL ONLY (2026-12-21, Wim: "add the bass to judged redeal only — leave first deals as
  they are").** Its deal score is NaN: `fitScoreIn`'s register-lane table (`47-groove.js`) has no bass entry, so
  a judge boost added to NaN moved nothing (judged bass redeal before: top changed 0/40). The wider repair (a
  working bass score on first deals too) was measured in the bass-lane prep — it changes nearly every first
  deal (35/36 tops) — and Wim declined it. So the lane exists only inside a judged bass redeal: `RFIT_BASS_LANE`
  in `47-groove.js`, lent by `stepCandidates` for the mint and by `stepRank` for the final re-score (38, the
  dealt and candidate median), restored after each; `bass` joins `RFIT_REDEAL_PARTS`. Proof: first deals
  byte-identical to v2.028 (60 seeded deals, offers + picks for every part, diffed against a base tree);
  census bass judge score 0.564 -> 0.673, clash 0.103 -> 0.090, top changed 36/40, rank ~484 ms (keys / guitar /
  strings re-measured unchanged). The guard pins the scope (first-deal bass scores stay NaN, the lane is null
  after any deal). Honesty note: the bass's judged side is a bundle — the whole `fitScoreIn` stack ranks the
  redeal pool for the first time AND the judge scores the best few; the other parts isolate the judge alone.
- **TODAY** group RECORD FIT, kind `rfredeal` (side A judged, side B blind; both sides mint the same candidates,
  only the ranking differs): `rfredeal-keys` (munich 4, FRENCH: TENSION -> MOODY), `rfredeal-chank` (philly 5,
  COSMIC: ON THE AND -> STAB & SPACE), `rfredeal-hstr` (philly 2, ITALO: BORROWED -> COUNTERS THE HOOK),
  `rfredeal-bass` (munich 5, COSMIC: TIGHT FUNK 8 -> STRUT GROOVE 13; its question names the bundle above).
  Seeds by `tools/lab/rfredeal-find.mjs` through the real tnSetup. Next: Wim's ear.

## Later

A taste model needs Wim's TODAY A/B picks (paired, one change each) exported with their notes; the corpus judge measures
record-likeness only.
