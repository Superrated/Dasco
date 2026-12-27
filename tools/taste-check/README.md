# Taste check + sound pairing audit (Claude, 2026-12-13)

## taste.py — what the clash count cannot see
`python3 taste.py <render50.json>` (output of `tools/metrics/render50/render-node.js`).
Per groove: borrowed harmony (bars with 2+ pitch classes outside the scale),
hook tritone jumps, awkward non-octave leaps, hook notes outside the key. See
the docstring for definitions and flag rules.

Validation so far: ONE groove — Wim's "off key" levels-peak-b (v1.785 tree:
DEEP BEAT / LATE HITS / MOOG SEQUENCE 7 / RHODES / OFFBEAT POP / GROWN /
HIGH HELD NOTE). The clash count scored it 0; taste.py flags it on three counts
(borrowed 0.50 under an unsettled hook, 4 tritone jumps per 4 bars, 30% of
hook notes outside the key).

On v1.794 RENDER 50 it flags 14 of 50 grooves (#1 #11 #12 #15 #21 #22 #24 #25
#30 #34 #38 #39 #46 #49). That rate is high: the thresholds are first guesses.
Before this check gates anything, Wim should hear ~5 flagged and ~5 unflagged
grooves blind; tune or drop it by his verdicts (metric rule).

## pairing_deal.py — which sounds get dealt together
2,000 seeded deals (`revDeal(50000+i*37, PACKS[i % n])`, v1.794), sounds
recorded per part. Findings in `docs/archive/reports/sound-pairing-audit.md`.
