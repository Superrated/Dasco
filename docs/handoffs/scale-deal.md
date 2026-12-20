# Lane: SCALE DEAL (2026-12-20, decided by Wim)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/scale-deal-research-2026-12-20.md` (the why, the numbers, the decisions),
this file. Code: `styleDealKeyScale` / `STYLE_SCALES` (46a-cards.js, the STYLE card deals key + scale), `vibePick` and
`VIBES` (46a-cards.js, the progression deal), `applyScale` (00-core.js, the degree -> chord build), `WORLD_SCALES`
(46-cards-data.js, old KEY step) and the flat draw in `newLoop` (46e).

## NEXT CHAT STARTS HERE (next: Wim's ear on stage 2, then stage 3)

**Brief for the next agent (2026-12-20, end of stage 2).** Work on branch `beta` (code, HANDOFF, `docs/todo/`); this lane
file and `docs/handoffs/hook-grammar.md` live on `main` (docs-only commits there, as stages 1 and 2 did). Beta is at
v2.007 + a test fix (3847904); `sh tools/ci.sh`: core gate green, the full-suite reds are the known flakies
(`hunt_fix_editor_copy_identity`, `no_strong_beat_clashes`, also red before stage 2).

1. **Wim's ear first.** TODAY holds the four stage 2 items (`scalew-f145-live`, `scalew-f149-italo`, `scalew-f150-french`,
   `majhome-f142-live`). When he exports ratings: save them in `docs/listening/`, act on them (a clear loss -> set the flag's
   default to old; `SCALEW_OLD` and `MAJHOME_OFF` live in 46a-cards.js, reset in `tnResetAB`), park the items in
   `TODAY_NOW`, update HANDOFF. A `scalew` item plays two whole grooves (one seed, `grvA` = old deal), so a win or loss
   judges the deal, not one part; say so when reporting.
2. **Stage 3 (below).** What it needs to know about the new deal: the table is `SCALE_W` (46a-cards.js); `scaleWeights(w)`
   returns it for a world (`cosmic` -> ITALO, `ny` -> HOUSE, no world = the four pooled). `tools/hookgen/plan.mjs` deals its
   "natural" contexts through the STYLE card, so those already follow the table; only its `--portseeds` loop over all six
   scales equally needs changing. Suggested share for the pills (phrygian, harmonic minor): 5 % each, the table scaled to
   the other 90 % (state it in the commit; Wim did not set a number). Gate in `filter.py` (a): weighted mean of the filled
   notes' trouble across scale contexts instead of the plain mean; the worst context only as an outlier check against the
   library's 90th percentile (today: 75th percentile of worst contexts). 4 grooves per scale. Then re-rank HOOK GRAMMAR and
   batch 3 as `hook-grammar.md` says (its LIVE survivors were few because phrygian / harmonic counted fully).
3. **Rules that bite:** pull + rebase before you start and before you push (other chats push to beta and main); a beta push
   = `python3 build.py --bump`, `sh tools/quickcheck.sh beta`, push, then `sh tools/ci.sh`. Stage 3 is lab-only (no app
   sound change): no TODAY items, no bump unless app code changes. Diagnostics used for stage 2's numbers:
   `tools/lab/deal.mjs --n=200` both flag states + `tools/lab/beforeafter.py`, `tools/lab/tritone.py`.

**Stage 1 — the progression guard: DONE, beta v2.001 (2026-12-20).** `progDim` / `PROGDIM_OLD` (46a-cards.js): vibePick
and the memory chord cards (47-groove.js stepInsert, drawn then filtered) skip a card whose slot chord other than CH[18] is
half-diminished in the dealt scale. 400 harness deals on beta: 81 -> 0 (HOUSE dorian 26/43 with the new house cards, LIVE
ionian 19/66, BOOGIE dorian 21/61, ITALO dorian 13/27); scorecard unchanged; tritones between layers 1.57 -> 1.16 per 100
pairs (main's code, 200 deals). TODAY `progdim-f111-french`, `progdim-f114-french`, `progdim-f112-live` (kind progdim,
fresh f105..f128 dealt with PROGDIM_OLD). Seeded older items deal with PROGDIM_OLD. Not guarded: a scale pill tapped after
the chords were picked (the user's choice). Waits for Wim's ear; the guard stays on.
Follow-up v2.003: a strings note with a negative scale index sounded NaN (`hsPitchRaw` read SCALE[-1]; fixed, scorecard
unchanged); `keys_resolution_pass_verdicts` and `arranger_articulation_marks` deal with PROGDIM_OLD (their seeded pools
held the faults the guard removes). Note for other lanes: fresh f105..f128 were dealt with PROGDIM_OLD (the v2.002 SYNTH ARP
items took f107 and f110 from it; `answer_step_deal_and_items` fails on that commit, not on this lane's).

Wim's ear (beta v2.004): the guard won 3 of 3 (two slight, one strong); it stays on.

**Stage 2 — DONE, beta v2.007 (2026-12-20).** `SCALE_W` / `scaleWeights` / `scaleDraw` (46a-cards.js), flag `SCALEW_OLD`:
the STYLE card (`styleDealKeyScale`), the old KEY step (`dealKeys`: REVIEW, the sheets, TODAY's seeded deals; the STYLE
card's world first, else the pack's, `cosmic` -> ITALO, `ny` -> HOUSE) and `newLoop` (the four worlds pooled) deal from the
one table, one random number per scale as before. Eight major-home cards appended to `VIBES` (`maj: 1`; `w` = the pack
worlds whose `vibes` lists take them), flag `MAJHOME_OFF`: SUNNY SIDE (I-I-IV-IV triads), BACK PORCH (I-bVII-IV, mixolydian
only by the guard), GLIDE HOME (Imaj7-IVmaj7, 2 bars each), RADIO DAYS (I-vi-IV-V), FILTER TURN (I-vi-ii-V, HOUSE), HOME
TWO-FIVE (ii-V-I on the scale's own V), STEP SHUTTLE (I-ii), ROYAL ROAD (IV-V-iii-vi, ionian only by the guard). The plan's
plain I-IV was already dealt in major (MOODY / TRIAD SHUTTLE are [0,2,0,2]) and TWO-FIVE's fixed V7 already reads ii-V7-I
there, so the new cards are shapes no card had. Also: dealNoTwins tries a candidate on a sound already in the deal before
a detected twin stays (a perc twin the new dice exposed in `hunt_fix_dealinsert_fallback`).
Numbers (200 lab deals, same seeds, `SCALEW_OLD;MAJHOME_OFF` vs as shipped): dealt shares match the table; grooves looping
a half-diminished chord 0 -> 0; out-of-key bass 4.53 -> 4.32, keys 1.55 -> 1.01, guitar 1.50 -> 1.11, hook 0.63 -> 0.88,
strings 2.10 -> 1.11; rubs 0.88 -> 0.97 and tritones 0.41 -> 0.49 per 100 pairs. Dorian carries the tritones (its own
b3-6 tritone, now dealt in LIVE too); major grooves are the cleanest (about 0.2). The major-home cards alone: tritones
0.48 -> 0.49, rubs 0.87 -> 0.97, fewer notes held over a change. Scorecard unchanged (saved grooves keep scale and chords).
Major-home cards turn up in about 1 fresh groove in 30 (the keys step often KEEPs the STYLE card's progression).
TODAY: `scalew-f145-live` (mixolydian -> aeolian), `scalew-f149-italo` (dorian -> aeolian), `scalew-f150-french` (aeolian
-> ionian): two whole fresh grooves from one seed, f129..f140 dealt with `SCALEW_OLD;MAJHOME_OFF`, f141..f152 as shipped
(kind `scalew`, side false = `grvA`); `majhome-f142-live` (RADIO DAYS vs the same seed's old pick [0,8,0,10], kind
`majhome`). Seeded older items deal with both flags set. Waits for Wim's ear; both flags stay on.

The stage 2 plan as written:
- One table replaces `STYLE_SCALES` (two scales) and `WORLD_SCALES` and the `newLoop` flat draw:
  LIVE ionian 35 mixolydian 25 dorian 20 aeolian 20; BOOGIE 15 / 25 / 30 / 30; ITALO 10 / 5 / 15 / 70; HOUSE 25 / 5 / 30 / 40.
  Harmonic minor and phrygian never dealt (buttons stay). Keys unchanged (`STYLE_KEYS`). Flag `SCALEW_OLD`.
- 6-8 progression cards written from a major home (I–IV, I–bVII–IV, Imaj7–IVmaj7, I–vi–IV–V, I–vi–ii–V for HOUSE filter,
  ii–V–I), appended to `VIBES` (saved grooves keep their indices), tagged into the worlds' `vibes` lists, dealt only in
  ionian / mixolydian (the guard from stage 1 decides where each lives). Check how degree indices map in a major scale
  (`applyScale`: CH[0..5] = degrees 1, 3, 4, 5, 6, 7) before writing a card.
- TODAY: a scale deal changes the whole groove, so whole-groove items per world (new deal vs today's), said so in the
  commit message; the major-home cards as their own items.

**Stage 3 — the lab's portability test follows the deal: BUILT 2026-12-20** (`plan.mjs --weighted`, `filter.py` weighs the
mean by `w`, worst = library p90; the table in `tools/hookgram/README.md`). Once stage 2 lands, re-run it on that code.
Was: (`tools/hookgen/plan.mjs` / `filter.py`): scales weighted by
the table (a small share for the buttons), gate on the weighted mean of the filled notes, the worst context only as an
outlier check (library p90), 4 grooves per scale. Then re-rank HOOK GRAMMAR and batch 3 (`docs/handoffs/hook-grammar.md`).
