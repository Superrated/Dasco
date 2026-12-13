# Brute-force study — Disco Dasco, 2026-12-13

Wim's instruction: "Let's look into the brute force methods." Measurement research
only — no app code changed, nothing pushed. All renders run on scratch copies:
`~/workspace/dasco-bruteforce` (v1.766 tree, Parts A+B) and `~/workspace/dasco-earmodel`
(v1.763 tree, Part C — the tree whose TODAY queue Wim actually rated).

Method shared by all parts: deals are planned note-for-note through the app's own
REVIEW planner (`revSetup`/`revPlanNotes`, 8-bar plans), the same code path as
`~/workspace/render50.py`. The clash analyser is a rebuild of the lost
`/tmp/analyze50.py`, implementing exactly the definitions published in
`render50-comparison-2026-12-13.md`: a **sounding semitone clash** is a pitched
note (bass/keys/chank/lead/hstr) that overlaps in time with a note from a
*different* part a semitone away; **held** = the overlap lasts at least one 16th
step; **scale rub** = a pitched note outside the groove's scale, a semitone from
a scale note. Percentages are % of pitched notes. Absolute values are this
instrument's own, comparable across this study and the earlier comparison, not
to older published RENDER 50 numbers.

## Throughput (measured first, everything else is sized by this)

Measured on this VM while other lanes were running (load average ~20 on 4 cores
at the worst point): **100 deals in 158 s ≈ 0.63 deals/s ≈ 1.6 s/deal**,
including a fresh browser per 20 deals (the planner leaks memory across deals —
a single page died at ~75 deals, so no page ever plans more than 20). One deal =
one 8-bar groove planned note-for-note. Extrapolated: **10,000 deals ≈ 4.4 hours**
at this load; on an idle box the same run would likely be 2–3× faster. Sizing
chosen under load discipline: Part A 2,000 deals (~55 min), Part B 6 × 200 deals
(~32 min), Part C 46 item-side renders (~5 min). The clash analyser was verified
against an independent brute-force check on sampled deals (identical numbers).

## Part A — Combination hunting

- ⏳ pending

## Part B — Parameter sweep: bass world-gate strength

- ⏳ pending

## Part C — Ear-model feasibility

- ⏳ pending

## Recommendation

- ⏳ pending
