# Brute-force study — handover package

Measurement research on Disco Dasco's dealer, run at a scale hand-testing
can't reach: thousands of grooves planned note-for-note through the app's
own REVIEW planner (`revSetup`/`revPlanNotes`), then measured with the
clash analyser whose definitions are written down in `STUDY.md`
(sounding semitone clash / held / scale rub, % of pitched notes).

This package is the complete study as it exists — scripts, method, data
and guardrails — handed over so it can be resumed without being
reinvented. **Read `STUDY.md` first** (method, metric definitions,
throughput measurements), then the cross-check protocol below before
running anything.

## The three parts

- **Part A — combination hunting.** Deal thousands of grooves and name
  the worst cards and card pairs: per-card and per-pair clash statistics
  (mean clash, worst-decile share) across the seven parts.
  Analysis: `analyzeA.py`.
- **Part B — parameter sweep.** The bass world-gate strength: every
  `BASS_WORLD` weight is pulled toward 1 by a factor k
  (`weight' = 1 + k·(weight − 1)`, so k=0 is no world gating, k=1 is the
  shipped gating, k>1 exaggerates it), and bass octave jumps, clash and
  dealt bass-style shares are compared per k and per world.
  Analysis: `analyzeB.py`.
- **Part C — ear-model feasibility (measurement only).** Can measured
  features of a groove predict Wim's listening-test verdicts at all?
  TODAY items from the rated v1.763 queue are rendered on both sides and
  a logistic regression (leave-one-out cross-validation) is tested on
  two tasks: picking the side Wim preferred, and predicting ≥4 stars
  vs ≤3. Labels: `labels.py`; analysis: `analyzeC.py`.

## Current state (2026-12-13) — no conclusions exist yet

- **Part A: 160 of 2,000 deals done.** The 160 completed records are in
  `partA.jsonl` (all 160 carry full note events; none errored). They are
  both the head start *and* the cross-check reference (below).
- **Parts B and C: not started.** No `partB-*.jsonl` or `partC.jsonl`
  data exists yet.
- Throughput on the origin machine (a small shared VM, under load):
  **~0.63 deals/s ≈ 1.6 s/deal**, including a fresh browser per 20
  deals. 2,000 deals ≈ 55 min at that load; 10,000 ≈ 4.4 h. An idle,
  faster machine will do considerably better.
- The clash analyser (`analyze.py`) was verified against an independent
  brute-force check on sampled deals — identical numbers.

## Files

| File | What it is |
|---|---|
| `bf.py` | The harness. Drives headless Chromium (Playwright) against a scratch tree of the built app and calls the app's own planner. Modes: `deals`, `sweep`, `items`. Appends JSONL chunk by chunk, so an interruption loses at most one chunk of 20 deals. |
| `analyze.py` | Feature extraction shared by all parts (clash/held/rub, densities, bass jumps, hook rest share, drum timing). Definitions per `STUDY.md`. |
| `analyzeA.py` | Part A statistics: clash distribution, per-card and per-pair tables, worst-10 deals. Writes `partA-features.json`. |
| `analyzeB.py` | Part B statistics over `partB-k*.jsonl`: pooled and per-world jumps/clash/densities per k. |
| `analyzeC.py` | Part C feasibility: pairwise side-preference and stars tasks, logistic regression with LOO-CV. Needs `numpy` + `scipy`. |
| `labels.py` | Part C ground truth: Wim's TODAY v1.763 ratings (stars, preferred side, known confounds) for the 23 rated items. |
| `driver.sh` | Sequential driver for the whole study (A → B → C). Written for the origin VM — **paths must be adapted** (see below). |
| `partA.jsonl` | The 160 completed Part A deals. One JSON record per deal: cards dealt per part, world id, root, scale, and every planned note as `[part, step, midi, length-steps]`. |
| `STUDY.md` | The study document: method, exact metric definitions, throughput, per-part status. |

## How to run it

Requirements: Python 3 with Playwright + a Chromium it can launch
(`analyzeC.py` additionally needs `numpy` and `scipy`), and a **scratch
tree of the built app** — a directory whose root is the app's built
`index.html`. The harness opens it over `file://` and calls the
planner in-page; it never touches shipped code. Do not point it at a
checkout you are editing.

```bash
# Part A — plan n deals, appending to <out> (resumes by counting lines
# already in <out>, so re-running the same command continues the run):
python3 bf.py deals <tree> 2000 partA.jsonl

# Part B — one k per run (does NOT resume; start from an empty file):
python3 bf.py sweep <tree> 0.5 200 partB-k0.5.jsonl

# Part C — render TODAY items, both sides, comma-separated ids:
python3 bf.py items <tree> partC.jsonl drums-disco,drums-boogie,...

# Analysis (run from this directory):
python3 analyzeA.py partA.jsonl
python3 analyzeB.py            # globs partB-k*.jsonl
python3 analyzeC.py            # reads partC.jsonl + labels.py
```

Practical notes, learned the hard way on the origin run:

- **Fresh browser per 20 deals is deliberate** — the planner leaks
  memory across deals and a single page died at ~75 deals. `bf.py`
  already chunks this way; don't "optimise" it into one long page.
- **Which tree matters.** Deals are a product of the app code that
  plans them. The 160 deals in `partA.jsonl` were planned on the
  **v1.766** tree; Part C's items must be rendered on the **v1.763**
  tree (the TODAY queue Wim actually rated — side semantics come from
  that version). Later versions deal differently and will not
  reproduce these numbers.
- `driver.sh` runs the full sequence (Part A top-up, Part B for
  k ∈ {0, 0.5, 1, 2, 3}, Part C over the rated item ids) but hardcodes
  the origin VM's paths (`~/workspace/.venv-playwright/bin/python`,
  `~/workspace/dasco-bruteforce` for the A/B tree,
  `~/workspace/dasco-earmodel` for the C tree, `~/workspace/bf-data`
  for output). Adapt them first. As written it tops Part A up to 500
  deals; raise that to the study's 2,000 target when resuming for real.

## Cross-check protocol — mandatory before resuming

Whoever picks this study up must first prove their setup measures the
same thing the origin setup measured:

1. Build or check out the **v1.766** app tree (that version's commit is
   in this repo's history).
2. Run the first 160 deals into a **fresh** output file:
   `python3 bf.py deals <v1.766-tree> 160 crosscheck.jsonl`
3. Compare `crosscheck.jsonl` against the `partA.jsonl` in this folder,
   record for record: same cards, same world, same note events.
4. **If they match exactly, resume.** If they do not match, **STOP** —
   the instruments disagree and nothing downstream is trustworthy.
   Report the mismatch (first differing record, what differs) instead
   of continuing, and do not append anything to `partA.jsonl`.

## Guardrails — these travel with the study

- **Parts A and B are measurement.** They produce numbers and named
  suspects, nothing else.
- **Part C is measurement only.** It tests whether an ear-model is
  *feasible*; it must never become training the dealer from ratings.
  Wim has explicitly **rejected** ear-model dealer training. Do not
  build it, do not wire any of this into dealing.
- **Results return as a report** (update `STUDY.md`'s per-part sections
  with findings). What gets *changed* in the app because of them is
  decided with Wim, against full renders and his ears — the metric
  rule: a cheap proxy never gates anything alone, and if a proxy and a
  full render disagree, the proxy loses.
- **Ownership:** this study is handed to Claude to run. Knipoog's lanes
  keep the measurement/render infrastructure and the app fix work.
  One owner per item; no simultaneous pushes. Whoever ships updates
  `docs/HANDOFF.md` and the relevant `docs/todo/` list in the same push.
