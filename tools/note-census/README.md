# Note census — the standing note-correctness rig

A measurement rig for **freshly dealt grooves**, built for the
2026-12-16 basics audit and kept as a standing test setup.

## What it measures, and why there are two rulers

`tools/note-faults/scorecard.py` is the ruler for **sound**: it scores
20 frozen, saved grooves, identically replayed on both sides of a
change. It cannot see what the *dealer* does on a fresh deal, because
its grooves are already saved.

This rig is the note-level companion. It deals new grooves with the
app's own test dealer, captures the notes the sequencer actually
plans, and asks whether the parts agree with each other:

- **Check A — cross-part agreement.** Do the parts' lines and notes
  fit the sounding chord and each other? Headline metrics: line-level
  disagreement per groove; doctrine offenders by part pair (the app's
  own FIT rules, ported offline); the FIT-blind contact classes
  reported separately.
- **Check B — hook register.** Where do dealt hook lines land —
  per-card played medians, lane distances to strings/keys/bass, and
  (in the forced pass) written-vs-played displacement per card.
- **Check C — strings sustain pairings.** When a strings card is
  written in long holds, does the deal give it a patch that can hold?
- **Check D — pin impact.** The same snapshot grooves captured three
  ways — pinning live, pre-v1.862 hook behaviour, pinning off — and
  scored with the same doctrine.

Use it before/after a card, dealer or note-machinery change and diff
the numbers against the baseline below. It is a measurement setup,
not a listening test: anything it flags as a *taste* surface still
needs an ear.

## Run it

Prerequisites: the app built, and a Python 3 with Playwright
installed (plus the Chromium/Chrome binary Playwright drives).

```sh
# from the repository root
python3 build.py

# full audit shape: 30 deals per pack (330 grooves), all validations
python3 tools/note-census/run_pipeline.py --per-pack 30 \
    --out-dir tools/note-census/runs/v1.886-check

# small smoke run: 20 harvested + 20 census grooves, 2 pin-arm grooves
python3 tools/note-census/run_pipeline.py \
    --packs paris,italo --per-pack 10 --pin-per-pack 1 \
    --out-dir tools/note-census/runs/smoke
```

`runs/` is git-ignored: a run directory is evidence for the change
being measured, not source. Keep the printed summaries (or the small
`*_stats.json` files) with the change's report; the bulk JSONL/MIDI
does not need to be committed.

### Stages (each is also runnable on its own)

| stage | entry point | produces |
|---|---|---|
| validate MIDI | `validate_midi.py` | printed diff: `makeMidi` output vs its source notes, on 3 snapshot grooves |
| validate snapshots | `validate_snapshots.py` | printed diff: plan capture vs export vs live path, same snapshots |
| verify FIT port | `verify_fit.py` | printed app-vs-port counts on 6 grooves |
| harvest | `harvest_midi.py --per-pack N` | `harvest.jsonl` + `midi/*.mid` |
| census capture | `capture_census.py --per-pack N` | `census.jsonl` (plan notes + per-step sounding chord) |
| pin arms | `capture_pin_arms.py` | `pin_ab.jsonl` (live / old / off from applied snapshots) |
| Check A | `analyze_a.py` | `a_stats.json`, `a_offenders.json` (every located offender) |
| Check B | `analyze_b.py` | `b_stats.json` (per-card played medians, lanes, collision bars) |
| Check B forced | `hook_displacement.py` | `hook_displacement_rows.json` (written vs played, every hook card × contexts) |
| Check B sounded | `sounded_hooks.py` | printed plan-vs-sounded medians for the named high cards |
| Check C | `analyze_c.py` | `c_stats.json` (pairings, per-world rates, worst pairings) |
| Check C sample | `sustain_deals.py` | `sustain_deals.json` (the fast deal-sample classifier) |
| Check D | `analyze_d.py` | `d_stats.json` (arm totals; per-card helps/hurts on stdout) |

Every stage takes `--app-root` (default: the repository's `dist/`)
and, where it writes, an output path or `--run-dir`. Analysis stages
take `--source-root` (the repository root) because the FIT port reads
the chord table from `src/js/00-core.js` — the audit version of the
port hard-coded a bench worktree; that is the one structural change
made in consolidation, together with parameterising the audit's
absolute output paths. The measurement logic is otherwise the
audit's, file for file.

## The instrument

Per groove, the app's own test dealer (`revDeal`, seeded, top card
per part — the experience people actually get) runs inside
`revPlanNotes`, the app's offline note capture: the real `schedStep`
runs, every posted note is recorded with the sounding chord
(`S.ciNow`) at each step. Two artefacts are derived:

- the **census** (`census.jsonl`): the captured plan notes directly;
- the **MIDI harvest** (`midi/*.mid`): the same captured notes
  serialised by the app's own `makeMidi` export.

Written pitches, where a check needs them, are resolved with the
app's own functions (`hookPitchRaw` / `hookPitchOf`) in the same
state — never re-derived offline.

## Validation status (read before trusting a run)

Validated on v1.885, three snapshot grooves (paris/101, italo/202,
philly/303), before the audit measured anything:

- **MIDI = source.** The MIDI file reproduces the notes it was
  serialised from **exactly** — pitch and step, 0 diffs; lengths
  within 0.01 steps — except two named edges:
  1. up to **3 chank notes per groove lost at flourish steps** in
     serialisation;
  2. **one cross-window held strings note** whose exported length
     inflates (analyses cap lengths at the window end).
- **Census vs live path / export.** On the same applied snapshot,
  pitched notes agree within the app's own run-to-run variance. The
  known variance classes: the flourish/turn window (steps ~56–63 and
  ~120–127) plans differently between any two runs, chank strum
  ornamentation shifts by a step, and the export has a warm-up class
  (extra strings notes at steps 1–3 in one groove). Treat anything
  inside the flourish window as suspect.
- **FIT port.** `fitport.py` was verified against the app's own
  `fitJointPass` on identical runs (6 grooves): offender counts
  match (0/0, 0/0, 3/2, 0/0, 0/0, 7/7 — app/port). The port is a
  faithful, **mildly conservative** mirror: it can under-count the
  "hard" sub-count, so a port number is a floor, not an exaggeration.

Re-run `validate_midi.py` and `verify_fit.py` after any change to
the capture path, the MIDI export, or the FIT rules themselves. A
rig whose checker is stale measures the checker, not the app.

## The seed caveat (the one trap that matters)

`revDeal(seed)` is deterministic on a virgin page, but **a seed
names a groove only inside one method, in one session**: the dealer
reads session state beyond its seeded RNG, and persisted deal
history shifts what a seed lands on. Every harvested groove is
genuine dealer output — the seed is a sampling device, not an
invariant.

Consequence: **never compare two methods (or two builds) by
re-dealing the same seed.** Cross-method and before/after work runs
from an **applied snapshot** (`grooveApply`, the app's save/load
path) — that is what the validation stages and the pin arms do.

## What the census cannot hear (blind classes)

These are not census facts. Do not let a clean census overrule an
ear on any of them, and do not report them as measured:

- **patch ring tails** beyond a note's written length;
- the **sounded ±12 partners** (the quiet octave layers a voice adds
  at the worklet) — the sounded-layer capture (`sounded_hooks.py`,
  validation stage C) covers the hook's principal voice only;
- **FEEL timing** (micro-timing is not in the note list);
- **voicing spacing** and register *as heard* through a patch's own
  octave behaviour, beyond the named sounded checks.

## Baseline — v1.885 (the audit's numbers; diff future runs against these)

330 grooves (30 per pack × 11), except Check D (44 snapshot grooves
× 3 arms). Full narrative: the audit's STEP0 / CHECK-A…D reports.

### Check A — cross-part agreement

- Line level: **238/330 grooves (72%)** carry ≥1 line disagreeing
  with the band under the widest flag set. Per part, the largest
  single flags: chank stays-while-band-moves 78/330, keys 52/330;
  foreign pitch-class world ≤4.5% of lines for every part (no part
  lives in a foreign mode).
- Event level (app doctrine): **532 offenders** in 330 grooves;
  **125/330 grooves (37.9%)** carry ≥1; median groove 0, mean 1.6;
  hard offenders 208. ~80% of grooves carry ≥1 non-legal contact
  (passing or offender), median 3 per groove.
- Offenders by pair (all 532; the audit narrative excludes the 43
  flourish-window offenders → 489, shown in brackets):

  | pair | all | outside flourish window |
  |---|---|---|
  | chank × keys | 160 | 153 |
  | strings × lead | 143 | 130 |
  | chank × strings | 79 | 67 |
  | strings × keys | 65 | 59 |
  | keys × lead | 60 | 55 |
  | chank × lead | 20 | 20 |
  | bass × keys | 4 | 4 |
  | bass × lead | 1 | 1 |

- FIT-blind classes (reported, not counted as faults): cross-octave
  pitch-class offenders 3,426 over 268 grooves; same-part offenders
  383 over 127 grooves.
- Bass: 961/3,984 strong-step attacks unspelled (24%), 89% of them
  short walking/approach grammar; the held hard core is 76 notes
  (≥4 steps) in 51 grooves (15%).
- Offenders cluster in bars 5–8 (68%); only 4.7% cross a chord
  change.

### Check B — hook register

- **Global median displacement 0.** Written median-of-medians 71 →
  played 69. No systematic lift.
- Dealt lane medians: hook − strings **−7**, hook − keys **+12**,
  hook − bass **+34**. Collision bars (whole lead bar inside the
  combined keys+strings band): 908/1,945 = 46.7%.
- Written-high melody cards (played median): **SPACE THEME 83**,
  **FUNKY MELODY 80**; borderline TWO NOTE / SAMPLED SOUL /
  FRENCH STAIRS at 77. OCTAVE SHADOW (87 plan) and HIGH WHISTLE (84)
  are colour cards, high by design.
- Lifted by mechanism: +3…+6 on five cards (OCTAVE POP +6, MOVE STAB
  WARM +6, FUNKY MELODY +4, WAH RIFF / GOSPEL ROLLS / LONG CLIMB /
  QUIET FLOOR +3) via follow/reshape octave choice. (The fast pass's
  ARCH SPARSE +14 was a checker baseline error on a pre-scored card;
  its dealt plan median is 73–74. Cleared.)
- **Ceiling folding:** nothing sounds above MIDI 84 (C6). When a
  plan crosses the ceiling, only the top notes fold −12 — FUNKY
  MELODY in one dealt context: 16 of 38 notes folded, plan max 91 →
  sounded max 81. Per-sound octaves instead move whole lines
  (dxstrings hook sound: every note −12).

### Check C — strings sustain pairings

Patch classes (from source data): SUSTAINING — solina, philly, obx,
juno, polysix, violins, orch, and the Plaits strings (pstr, pstrhi,
pbrsec, pfmstr). DECAYING (fixed ring) — pizz ≈0.45 s, spicc
≤0.37 s, marimba ≈1.1 s, celesta ≈1.4 s, harp 2.2 s, glass 2.5 s.

- **Sustained card × decaying patch: 50 of 152 sustained-card deals
  (32.9%); 15.2% of all deals.** Sustained × sustaining: 102.
- By world (mismatched / sustained): cosmic 8/8 (100%), rink 11/13
  (85%), munich 8/12 (67%), italo 6/10 (60%), sunset 3/6 (50%),
  modern 5/17 (29%), philly 3/16 (19%), garage 2/16 (12%), plateau
  2/18 (11%), jack 1/17 (6%), paris 1/19 (5%).
- Worst pairings: ONE HELD NOTE × harp (8), OCTAVE LIFT × harp (5),
  TRILL × harp (5), ONE HELD NOTE × spicc (4), TRILL × celesta (3),
  ANSWER FALL × harp (3).

### Check D — pin impact (44 grooves × 3 arms, same snapshots)

| arm | contacts | offenders | hard | change-crossing offenders |
|---|---|---|---|---|
| LIVE (pinning as shipped) | 176 | **54** | 44 | 3 |
| OLD (pre-v1.862) | 180 | 50 | 39 | 3 |
| OFF (no pinning) | 201 | **77** | 56 | 3 |

- Pinning off = **+43% offenders** (54 → 77). Held-rub creation by
  pinning: **not found** (3 in every arm). 94.2% of hook notes are
  identical with pinning off — the ~6% it moves carry the benefit.
- By pair, LIVE vs OFF: strings × lead 6 vs 17; chank × strings
  3 vs 14; chank × keys 26 vs 25 (untouched — neither part is
  pinned); keys × lead 8 vs 9.
- Helps: HOUSE PIANO STABS, VOCAL HOOK. One hurt: **STRING RUN**
  (3 offenders live, 0 in both other arms, n=3 grooves) — reshape
  moves some of its pre-scored (tp) pitches into rubs.

## What was not consolidated (and where it lives instead)

- **The audit's raw artefacts** — the 330 `.mid` files, `census.jsonl`,
  `harvest.jsonl`, `pin_ab.jsonl`, the offender table and the audio
  exhibits — are generated evidence, not rig code; they were not
  copied into the repository. The baseline above is the durable
  record; the full narrative and exhibits stay with the audit's
  STEP0 / CHECK-A…D reports.
- **The reference-corpus yardstick** for Check B (per-song hook
  medians from the external reference MIDI corpus) is not part of
  this repository. `analyze_b.py` takes it as
  `--reference-metrics <metrics.json>`; without it, the Dasco-side
  lanes and per-card medians are still reported and the yardstick
  paragraph is skipped, not faked.
- **Superseded scratch iterations** were not copied: the first
  snapshot-validation draft (superseded by `validate_snapshots.py`),
  the first FIT checker (superseded by `verify_fit.py`), the
  exhibit-hunting/render scripts (ear-exhibit production, not part
  of the census pipeline), and the fix lane's one-off probes. The
  fix lane's snapshot-pool helpers are likewise lane tooling; the
  standing equivalent is `capture_pin_arms.py`, which captures the
  arms from snapshots directly.
