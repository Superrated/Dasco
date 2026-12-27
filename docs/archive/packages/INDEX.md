# Claude work packages — index (added 2026-12-14, Wim: "Hand Claude all three"; Package D added later the same day, Wim: "Make it a handoff to Claude. He'll do this work.")

Self-contained work packages, all **owner: Claude**. A–C ride
with the morning handover package (see `../ADDENDUM.md` for the
HANDOFF / TODO / APPLY text that carries them); D rides with
`../ADDENDUM-2.md`. Each package states
its outcome, the evidence it starts from (condensed into the file —
no outside references needed), the method, the guardrails, and its
acceptance criteria.

| # | Package | Type | State at handover |
|---|---------|------|-------------------|
| A | `docs/archive/packages/package-a-score-tab-export.md` — Score + TAB export | **CLOSED 2026-12-16** | Tabs (v1.781) + MusicXML lead sheet (v1.795) ship. PDF notation **decided against by Wim** (2026-12-16) — MusicXML-only, by decision not omission. Per-instrument assessment written into the package doc; chank register settled (measured, down 5 semitones, ear-kept, v1.832). Named gaps, not built: a full parts score; lyrics on the lead sheet. The two measured TAB picker fixes were pulled out by Wim and applied in Knipoog's editor lane — done, not Claude's |
| B | `docs/archive/packages/package-b-social-snippet-export.md` — Social snippet export | Research + spec | No build until Wim's go-ahead on the spec; one proof render is part of the deliverable |
| C | `docs/archive/packages/package-c-first-start-calibration.md` — First-start calibration (auto-quality + latency self-test) | Build | Design adopted 2026-12-14; thresholds formally ON HOLD in the source spec and re-derived inside the package from the corrected v1.820 numbers |
| D | `docs/archive/packages/package-d-progression-chords.md` — Progression steering + chords-layer alignment | Build (4 batches) | Evidence complete and condensed in the package (271-song corpus: progression periods, the two wings, stabs/comping comparison; published literature). Work: dealer steering to the corpus cycle mix + hold rates, harmony phase 2 re-judged against the distribution (not distinct-count), keys alignment (thinning verified first), gate/voicing/ring shape, section contrast in packs last. No 8-slot cards; palette colour gaps explicitly out of scope |

## Publisher discipline (all three packages)

- **Work stops before pushing.** Claude builds in his own tree and
  reports ready; Knipoog's main chat is the publisher — it allocates
  the version number from the then-current remote head and the slot
  in the queue. Nothing here jumps the queue in `../HANDOFF-DELTA.md`
  §2 (cleanup → band → iPhone fix → light32 + note → persist line).
- **One owner per item.** These three are Claude's. Knipoog keeps:
  the publisher queue and its prepared builds, the LUFS-meter bug
  fix, the CALIBRATE build, the pattern-editor lane, and the
  drum-room trim decision (Wim's, unbuilt). If a package's work
  touches a file another item owns, flag the collision in HANDOFF
  instead of merging silently.
- **Rebase at build time.** Each package names its base as v1.820
  (a213c24) evidence; by the time a build starts, the cleanup batch
  will have moved files (data split). Re-find code by anchor, not
  line number, and re-check the remote head before starting.
- **Tests and gates** follow the repo customs in CLAUDE.md: covering
  tests before reporting ready, update tests in the same tree when
  behaviour changes on purpose, musical changes carry RENDER 50
  before/after numbers.
