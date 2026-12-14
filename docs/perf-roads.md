# Perf roads — the remaining roads to LIGHT 380 (audit, 2026-12-14)

Audit only; nothing changed. Question: PERF v1.820 shows LIGHT at
**454 ms/s** (Wim's phone, Galaxy A56); the roadmap target is ~380.
Gap = 74. The v1.748 levers (L1/L2/L3) measure ~0% — exhausted — and
the v1.808 campaign (36 kHz + worklet savings) has landed.

**Headline: the free roads don't close the gap.** The always-on graph
is already well-gated. Everything that provably outputs silence is
worth ~3–12 ms/s together. 454 → ≤380 closes on paper only with two
sound decisions: LIGHT at 32 kHz (≈ −49) and a trimmed drum room
(≈ −10–15). Free roads + both ≈ −62 to −76 → ~378–392, and the last
few ms/s sit inside the PERF sheet's own ±8% wobble.

## The roads

| # | Road | Saving (phone ms/s) | Basis | Sound risk | Status |
|---|------|--------------------|-------|-----------|--------|
| 1 | LIGHT rate 36 → 32 kHz | ≈ −49 | estimate (44.1→36 kHz step tracked samples ~1:1) | High — top end 18→16 kHz | **Wim approved 2026-12-14**, TODAY-gated (`light-32k`), build prepared |
| 2 | Trim/drop drum-room reverb in LIGHT | ≈ −10–15 | estimate (RICH reverb split) | Medium — the kit's space | **Undecided** — needs its own TODAY item + Wim's word |
| 3 | Disconnect the idle convolution reverb in LIGHT | ≈ −3–12 | measured (lump) | None — it outputs silence | free, unbuilt |
| 4 | Unplug muted parts' whole strips | 0 on the 454 | source | None | live/idle only |
| 5 | Gate MIX LAB stages when the lab is off | 0 at defaults | source | None | off-state only |
| 6 | Gate echo loops at zero send | ~0 in this groove | source | None | quiet grooves |
| 7 | LUFS tap unplug when MASTER closes | 0 — not in renders | source | None | live only (see latency doc for the related bug) |

## What the measurements say

App's own `perfRender`, paris groove, interleaved rounds, medians.
Cross-check that ratios travel: RICH reverb leave-out measured 13.9%
of RICH here vs 14.7% on Wim's phone sheet. Phone figures scale VM
deltas by 454/1105.

- **LIGHT's floor is ~52% of its cost.** LIGHT with every part muted
  and reverbs emptied still costs 571 of 1105 (VM) → ≈235 of the
  phone's 454 is the always-on graph, paid before any note. Notes and
  voices are the other ≈219.
- **All three reverb engines idling on silence together cost ≈
  nothing measurable:** +8 VM ms/s for the whole lump (main convolver
  + drum room + plate; phone ≲12). The idle convolver is a small road.
- **The plate already banked its saving.** Forcing LIGHT back to the
  convolution route (`dd_verbab`) cost +123 VM ms/s (≈ +50 phone,
  +11%) — that is what the worklet Dattorro plate already saves. The
  remaining LIGHT reverb cost is the plate itself plus the drum room.
- The direct LIGHT noVerb delta was not resolvable on the shared box
  (median inverted under load); the reverb pricing rests on the base
  variants and the route switch, which were sign-stable.

## The graph, in one paragraph

Master chain, part strips ×7, effects, MIX LAB parallels (NEW YORK /
WARMTH / ROOM — on at shipped defaults; they are the record sound, not
waste; turning the lab off only zeroes wet gains), three reverb
engines of which one plays (in LIGHT the sends route to the worklet
plate via `verbPick`, 40-audio.js:1692, but the mono convolver stays
connected to the master convolving silence — road 3; on RICH the
mirror was fixed in v1.472), the MI worklet (~60 voices with
per-voice early-outs, a whole-engine idle skip, and quiet-output
unplugging after 0.4 s), and lazy analysers. The engine nap
(50-sequencer.js:2867) is live-only and already shipped; it answers
battery, not the target.

## Two instrument warnings

1. The PERF sheet's **"idle synths" (107)** is base minus base-mi, but
   base-mi is the LIGHTEST engine (lighter ecoFx graph, different rate
   convention) — the 107 contains RICH-vs-LIGHTEST graph differences,
   not just the worklet. Treat it as an upper bound.
2. The sheet's **"idle rest" (248)** is base-mi's audio — the
   LIGHTEST graph's floor, not LIGHT's. LIGHT's floor measured
   directly is ~52% of its total.

## Context: the PERF double-check (same morning)

Same box, same protocol, each version's own `perfRender` on the paris
groove: **RICH v1.820 −3.9% vs v1.803 (no regression** — the sheets'
703→822 was run conditions; v1.820's RICH rendered at 48 kHz vs
v1.803's 44.1 kHz and still cost less). **LIGHT −23.1% is real:**
−18.4 points sample rate, ~−6 points per-sample savings.
**Correction:** the 36 kHz rate arrived with **v1.808, not v1.797** —
the v1.803 tree has no `LIGHT_SR` and rendered everything at native
rate; v1.802 only made `perfRender` measure at the real rate.
