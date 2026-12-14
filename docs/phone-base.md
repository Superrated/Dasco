# Phone base — how many phones can run Dasco (modelled, 2026-12-14)

**Modelled estimates, not measurements.** Method: Dasco's binding
constraint is single-core speed (audio worklet + main thread); cost
scales as 1/speed. Anchor: Galaxy A56 / Exynos 1580, Geekbench 6
single-core ≈ 1,355. Lines: **comfortable** = LIGHT at the load the
A56 demonstrably runs well (454 ms/s, min margin 64 ms, 0 stalls);
**usable** = marginal, the step-down ladder working (~540 ms/s
equivalent). The "at 380" columns are the 32 kHz + drum-room-trim
build (see perf-roads.md). Percentages are centres of ranges.

## Android — global

Share of active Android phones running the full LIGHT groove:

| | Today (454) | At ~380 | Delta |
|---|---|---|---|
| Comfortable | ~10% (8–13) | ~15% (12–20) | +5 pts |
| Usable at all | ~15% (12–19) | ~26% (20–33) | +11 pts |

On ~3.6B active Android phones: ≈ +180M comfortable, +400M usable.
Today's marginal line ≈ the 380 build's comfortable line — the trade
converts marginal phones into comfortable ones.

**Crossing at 380, marginal → comfortable:** Galaxy A55 (Exynos
1480), Pixel 6 family (Tensor G1), Snapdragon 7 Gen 3 phones (Honor
200/400, Nord 4), Nothing Phone (3a), Dimensity 7200/8200 phones,
SD 865+/870-era flagships. **Out → usable:** Galaxy A35/A54 (Exynos
1380), A36/A26, A34, Redmi Note 13 Pro / Poco X6 (7s Gen 2), Redmi
Note 14 Pro / Poco X7 (Dimensity 7300), the Snapdragon 778G cohort.
**Still out either way:** the world's best-sellers (A15, A05, A16,
Redmi 13C, Transsion volume) sit far below the line. The prize is
the upper-midrange, not the bottom.

## Android — West (Western Europe + North America)

The global sample is dragged down by regions outside Dasco's market
(Transsion/itel and UNISOC budget volume are effectively zero in
Western retail). Western levels roughly double; the 380 delta barely
changes, because the crossing chips are big Western sellers too.

| West combined | Today | At ~380 |
|---|---|---|
| Comfortable | ~23% (18–29) | ~29% (23–36) |
| Usable | ~29% (23–36) | ~41% (34–49) |

Western Europe: ~21% → ~27% comfortable, ~27% → ~39% usable. North
America: ~25% → ~32% comfortable, ~32% → ~43% usable (Pixel is ~9%
of the US Android base and every Pixel 6+ scores ≥1,317 — Pixel
alone contributes ~7 points of NA's comfortable-at-380 share). On
~480M Western Android phones: ≈ +30M comfortable / +55M usable.
Counterweight: even in the West ~6 in 10 Android phones stay below
the usable line (EU sub-€200 was 30% of 2024 shipments). In North
America Android is only ~41% of all phones.

## iPhone

Same thresholds (comfortable today ≥1,355; comfortable at 380
≥1,135; usable at 380 ≥~960):

| Line | First iPhone over it | Share of active iPhones |
|---|---|---|
| Comfortable today | iPhone 11 (A13, 2019) | ~89% (85–92) |
| Comfortable at 380 | iPhone XR/XS (A12, 2018) | ~94% (91–96) |
| Usable at 380 | iPhone 8/X (A11, 2017) | ~97% (95–98) |
| Out | iPhone 7 and older (A10, 882) | ~3% |

The Android "comfortable today" line lands in Apple history between
the A12 and A13 (2018–19); the "usable at 380" line between the A10
and A11 (2016–17). On iPhone the blockers below the line are, in
order: CPU first, the WebAudio silent-switch behaviour second (fixed
by the prepared audio-session build — see iphone-session-fix.md),
the iOS version floor a distant third (AudioWorklet shipped in
iOS 14.5; it binds almost nobody). Open question flagged, not
answered: whether Safari honours a 36 kHz context with real CPU
savings or resamples internally to 48 kHz is publicly undocumented —
the iPhone "at 380" columns are conditional on the saving
transferring. Also: `outputLatency` is readable only from
iOS 18.4+; below that, heard-time compensation works from
`baseLatency` alone.

## Dasco vs the field's stated requirements

| App | Min Android | Size | Stated/practical CPU floor |
|---|---|---|---|
| **Dasco (PWA)** | none — modern Chrome | ~4 MB | none stated; measured comfortable ≥ GB6 SC 1,355, usable ≥ ~960–1,150 |
| Koala Sampler | 8.1 + device must declare low-latency audio | ~69 MB | capability-flag gate; "Safe audio mode" fallback |
| FL Studio Mobile | 8.0+ | ~407 MB | nothing published |
| Cubasis 3 | 9 + 64-bit arm64 | ~1.07 GB | architecture gate only; free trial as the compatibility check |
| BandLab | 8.2+ | ~57–94 MB | none — Latency Fix test, Audio Safe Mode, published incompatible-devices list |
| G-Stomper Studio | 8.0+ | ~72 MB | the field's only stated CPU spec: min 1.5 GHz octa-core, recommended 2.4 GHz octa-core (its recommendation ≈ GB6 SC ~1,000 ≈ Dasco's usable-at-380 line) |
| n-Track Studio | 10+ | ~140–210 MB | none — the app itself reports device capability in Settings; calibration on first record |
| Audio Evolution | 7.0 | ~77 MB | none — ≥1024-frame buffers + own USB driver bypassing Android audio |
| Zenbeats | 6.0+ (Roland specs 8.0+) | ~48 MB | 2 GB RAM (the field's only RAM spec) |

**Verdict — split answer.** On *entry* floor Dasco's is the lowest
in the field and not close: no install, no store/architecture/
account gate, ~4 MB against 48 MB–1.07 GB. On *full-experience*
floor Dasco's is higher than the field's practical floor — the whole
field cheats the floor by scaling the workload down (fewer tracks,
bigger buffers, track freezing, switchable audio systems, safe
modes, USB drivers), so their minimum specs describe an app that
*opens*, not the full experience. Against the field's *recommended*
specs Dasco lands mid-pack.

**The field's real compatibility strategy is measurement and retreat
inside the product** (n-Track's in-Settings capability report,
BandLab's Latency Fix + incompatible list, Koala's capability gate +
labelled safe mode, Steinberg's trial-as-test). Dasco's auto-quality
self-test + step-down ladder is exactly this pattern.

**The one gap found:** Dasco is the only entry whose requirements
are stated nowhere public. Agreed line (Wim, 2026-12-14), shipping
in SETTINGS with the light32 batch: **"Runs best on a recent phone.
On older phones Dasco switches to its lighter sound by itself."**

## Caveats

Benchmark ≠ sustained audio throughput (boost clocks flatter
scores; the model is slightly optimistic for long sessions);
same-chip scores spread ±5% across sources; no tracker publishes an
installed base by performance tier, so the bases are built in score
bands from device-share and shipment data. The *deltas* are more
robust than either endpoint, because the crossing bands sit on
named high-volume chips. Market research closed by Wim 2026-12-14 —
engineering facts only here; no further cuts.
