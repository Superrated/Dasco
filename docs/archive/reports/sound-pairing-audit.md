# Sound pairing audit — 2,000 deals, v1.794 (Claude, 2026-12-13)

Measurement only; nothing changed in the app. Tool: `tools/taste-check/pairing_deal.py`.

## 1. A skip-list leak (bug)
WIDE STAB (`widestab`) is in `LEAD_SKIP` (Wim: never deal it) but is still
dealt as the hook sound — 13 of 182 boogie deals, 3 of 400 in a re-check.
Cause: hook cards list sounds by legacy alias (`21-hook-library.js`: `snd:
['stab','vaobstab','fmstab']` on four cards, lines ~24/88/156/454); `fmstab`
resolves to `widestab` (alias table in 45-sounds.js ~1454) AFTER the
`DEAL_BAN` check, which compares the raw id. The `card_pass_deals_and_old_numbers`
test only tries `card()`/`pickSnd()`, so it misses this path. Fix: resolve
aliases before the ban check (or ban the aliases too), and extend the test to
whole `revDeal`s. The same path can leak any future `*_SKIP` sound that has an
alias. Also check `21-hook-library.js:2638` (STAB role list names `widestab`).

## 2. Brass hooks over soft keys
WARM BRASS is the single most dealt hook sound in the **cosmic** world (85 of
363 deals, 23%), and 55 of those land on WURLI keys (+7 RHODES, +7 PHASER
E.PIANO). That is the pairing in Wim's "off key" groove (WARM BRASS over a
deep Rhodes groove; "hook sound was not fitting"). 221 of 2,000 deals have a
brass hook; the top pairings are cosmic+WURLI 55, ny+SQUELCH STAB 15,
french+SQUELCH STAB 14, live+RHODES 11. Suggest: Wim judges brass-over-soft-
keys by ear before cosmic keeps brass as its first hook sound.

## 3. Hook and keys from the same family (doubling)
Hook and keys from the same family (piano/piano, stab/stab, clav/clav):
ny 78/364 (21%), french 57/363 (16%), live 30/364, cosmic 25/363, boogie
18/182, italo 4/364. Most common: HOUSE PIANO hook over M1 PIANO keys (29),
LO-FI STAB over SQUELCH STAB (28), GLASS KEYS over WURLI (14) or M1 PIANO (13),
CLAV PHASE over CLAVINET (10), HOUSE PIANO over RHODES (10). Two pianos or two
stabs in one register is where mud and "the hook doesn't stand out" come from;
the hook rarely contrasts with the keys in ny/french. Suggest: a deal-time rule
"hook and keys not from the same family" (or the hook an octave up when they
are), judged by Wim on a few examples first.

## 4. Per-world hook and keys sounds (top of each)
- live: hook PLUCK + BELL, STRING MACHINE, KALIMBA, FM STRINGS, GLASS KEYS · keys WURLI, CLAVINET, HOUSE PIANO, RHODES
- italo: hook SPACE LEAD (25%), SYNC LEAD, JUNO POLY, MORODER SEQ · keys POLY SYNTH, 8-BIT STRINGS, JUNO PAD
- ny: hook SAW + SUB, HOUSE PIANO, GARAGE ORGAN, LO-FI STAB · keys SQUELCH STAB (36%), M1 PIANO (32%)
- french: hook HOUSE PIANO, FAT SOFT LEAD, LO-FI STAB, VELVET STAB, WARM BRASS · keys SQUELCH STAB, M1 PIANO
- cosmic: hook WARM BRASS (23%), SPACE LEAD, FLUTE, GLASS KEYS · keys WURLI (41%), VIBES (26%)
- boogie: hook TALK BOX, PLUCK + BELL, KALIMBA, WIDE STAB (leak) · keys CLAVINET (49%)

(The deal runs packs in rotation, so "philly" grooves appear under the world
their pack maps to.)
