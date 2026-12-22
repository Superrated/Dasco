# CLEANUP lane (Wim, 2026-12-20: "Lets go on the cleanup run")

Goal: fast testing and iterating. Every stage is note-identical on the shipped side (no sound change) unless it says
otherwise. The assessment behind it: the Claude doc "Disco Dasco code cleanup assessment" (2026-12-20).

## NEXT CHAT STARTS HERE

Stage 1 is on beta v1.999, stage 1b (the part spread and bass rewrite switches) on v2.000, stage 2 on v2.019.
Start stage 3. One stage per chat; read this file, `CLAUDE.md` and `docs/HANDOFF.md` first.

Local tools of this lane live in the private repo `Superrated/Dascopriv`, folder `cleanup/`: `prove_identical.sh`
(the proof below in one command), `edit_lib.py` (the edit helpers used for the flag deletions) and `handoff.md` (CI
state at v2.000: which shard reds are older or flaky, and the lessons).

**Proof for every stage** (run before the push, list the numbers in the commit message):
1. `python3 build.py --beta`, then plan the 20 frozen grooves on this tree and on origin/beta and compare note for note:
   `node tools/fastlane/plan.mjs tools/note-faults/fixtures/grooves.json > new.json` (and the same in a
   `git worktree add --detach /tmp/base origin/beta` built with `--beta`): every groove's `notes` must be identical.
   (`scorecard.py vs origin/beta` only compares the summary numbers.)
2. `node tools/harness/run.mjs` all green; `python3 tests/run.py --core` 22/22; the Chrome tests you edited, by name.

## Stage 1: decided flags + dead functions (beta v1.999, done)

Deleted with their old (or losing) paths, their TODAY items (29, ratings stay in dd_today and docs/listening) and
their tnResetAB / tnSetup / side-switch lines: HOOKFIX_OLD, FEEL_OLD, STRTURN_OLD, HKZDF_OLD, OVS_OLD, VIBTAP_OLD,
HOOKDB_OLD, HOOKGRID_OLD (+ hookRoomSet), GROWN_OLD, HOOKSTEP_OLD, GTRVAR_OLD, CHANK_OLD, GTRNEW_ON, STAY_OLD,
PAIRAVOID_OLD, HOOKSTR_OLD, GROWNVAR_OLD, STRLOW_OFF, BASSAIR_OFF, BASSAIR_ALL (shipped side kept); BASSPIN_OFF and
CARDC_OLD (the losing new path removed: the bass pin in cards, stage C's deal, lean and rhySwapSide). Dead functions:
boothDefaultMic, hookCutSync, bassChkTone, bassDerived, crateSheet, SPLITS. Proof: 20/20 grooves note-identical (6,191
notes), harness 134/134, core 22/22.

Side effect to know: TODAY items that are rated and parked used to force those old paths so they replayed "as built";
they now play and deal with the shipped behaviour. The live items (kfx, juno, progh, ...) used to play the strings an
octave higher and the stay riffs following the chord (STRLOW_OFF / STAY_OLD forced on them); they now play as the app
ships. `hunt_fix_editor_copy_identity` was already red on origin/beta v1.998 (not this stage).

## Stage 1b: SPREAD_OLD and BASSPAT_OLD (beta v2.000, done; Wim 2026-12-20: "do away")

SPREAD_OLD / SPREAD_ONLY: the SPREAD table in 00b-spread.js stays the one place to adjust or switch a part off
(`SPREAD.keys.on = false` ...; every part off = the registers from before stage D). BASSPAT_OLD / bassPatSet: the
library as it was is gone from data/patterns.json (BASS_LIB is the rewrite, BASS_LIB2 is gone), one BASS_DECK and one
BASS_WORLD; tnBassRebuild (48b) rebuilds the bass for the TODAY sides that need it. 12 rated items (spread-*,
basscards-*) deleted. Proof: 20/20 grooves note-identical, 60 seeded user deals (tools/lab/deal.mjs) byte-identical,
harness 133/133, core + the edited Chrome tests green. Re-scored: bass_deck_one_definition (deal goldens on the
rewrite), wrongness_basschk_substitutions (its vehicle plays the rewritten line). tools/lab/bass_port.mjs is a finished
study now (needs a checkout from before v2.000).

## Stage 2: finish the simplification migration (beta v2.019, done)

Deleted with the old paths they restored, their TODAY items (12: strpass x4, basspass x3, gtrpass x2, voxcut,
dwell, hpiano) and their tnResetAB / tnSetup / side-switch lines: KEYPASS_OLD, HOOKPASS_OLD, STRPASS_OLD,
BASSPASS_OLD, GTRPASS_OLD (hookReshape + hookFitSet deleted whole; gtrGuard deleted at the dealt call sites and
the gtrPassOn switch with it — gtrGuard itself stays for the band devices; the strFollow high-line re-posts on
STRPASS_OLD deleted; chordFix kept as the funnel fallback where a pass returns null). Same treatment:
VOXCUT_OLD and DWELL_OLD (the new paths deleted: the old open VOX SYNTH / TALK BOX and the held BREATH LEAD /
GLOW KEYS values in PATCHCUT_OLD are now the only values), HPIANO_OLD (the fix kept: PATCHCUT_NEW's house piano
is the only one); patchCutApply takes DXSTR_OLD alone now. `docs/mechanism-registry.md` refreshed for the fold
and the pass order is one table at the top of 50-sequencer.js. Proof: 20/20 grooves note-identical (6,420 notes,
plan files byte-identical), scorecard vs origin/beta +0.0 on every row, harness 140/140, core 22/22, the edited
Chrome tests green by name (patch_cutoff_decided_values_hold replacing patch_cutoff_flags_flip_the_four_fixes,
chank_chord_guard, keys/hook_resolution_pass_verdicts, hook_rule_register_and_cut, today_listening_sheet,
today_batches_of_six, hunt_fix_kpass_passing). Rewritten, not vanished: the keys/hook verdict pools are
single-arm now (the unit constructions are the before/after proof), the harness bass/gtr saved-groove tests pin
the pass's verdicts directly, the strings flag-off tests are gate tests.

ONE CORRECTION to the stage text below: the kind `kpass` is NOT the keys resolution pass and its item did NOT
go. `keys-passing-chord` is the v1.182 keys passing-chord slide-in (its own flag was deleted in v1.865; both
sides play the shipped path; it never read KEYPASS_OLD — the keys pass never had a TODAY item, Wim judged it in
chat). Two guard tests pin the item as parked, not deleted (hunt_fix_kpass_passing: Wim rated it NO PASSING
strong, 2026-12-15; the KPASS block in tools/harness/tests/note-faults.test.mjs). The item, its kind and the
TN_SIDE `kpass` label stay. Left standing, as specced: SCALEW_OLD, MAJHOME_OFF, PROGDIM_OLD, HOOKDOWN_OLD,
DXSTR_OLD, BPMWORLD_OLD and the other feature flags. tools/lab A/B scripts (deal.mjs, bass_legal.mjs,
gtr_legal.mjs, strings_held.mjs, sidequest/deal2.mjs), tools/records-test/render.py and tools/sound-bank/state.mjs
still name folded flags — diagnostics, not gates (stage 1 precedent); their old-side arms are inert.

## Stage 2 as specced (kept for the record)

The resolution passes (50g keys, 50h hook, 50i strings, 50j bass, 50k guitar) are the shipped default. Remove
KEYPASS_OLD, HOOKPASS_OLD, STRPASS_OLD, BASSPASS_OLD, GTRPASS_OLD with the old paths they restore: hookReshape (+
hookFitSet), gtrGuard at the pass call sites, the strFollow re-posts on STRPASS_OLD. Keep chordFix where a pass still
calls it as the fallback for the notes it leaves alone. Their TODAY items (kinds strpass, basspass, gtrpass, kpass) go
too. Then refresh `docs/mechanism-registry.md` (it describes v1.863) and put the pass order in one place (a table at the
top of 50-sequencer.js, or one pipeline list the call sites read).

Also decided, same treatment: VOXCUT_OLD and DWELL_OLD (old sound kept, Wim 2026-12-17: delete the new path),
HPIANO_OLD (the HOUSE PIANO fix kept). ARPSEAT_OFF: Wim chose an ITALO test (2026-12-20): TODAY items
seat-arp-f107-italo and seat-arp-f110-italo (v2.002), and blind WAV pairs sent in the chat (the key is in Dascopriv
cleanup/arp-blind-key.txt). Result (docs/listening/chat-2026-12-20-italo-synth-arp-blind.txt): a split,
the arp won in f107 (MUNICH), the strings in f110; Wim (2026-12-20): "Leave the arp its good": ITALO deals it again (v2.005), ARPSEAT_OFF keeps it out of the other
styles. Done. The options were: a win: the arp goes back in the ITALO deal only (ARPSEAT_OFF true elsewhere). A loss:
delete the seat (the `arp` STR_HOOK entry, ANS_SEATS, the ANS_WORLD ways, the parpsyn entry if nothing else uses it).

## Stage 3: faster, steadier Chrome tests

- 580 fixed waits (`await w(ms)`, 107 s in total) in tests/run.py: poll for the state instead (CLAUDE.md speed rule).
- Split tests/run.py (7,900 lines) by area with a shared helpers module; keep `--changed`, `--core`, `--shard`.
- Move Chrome tests that only check notes or data (no tapping) to the Node harness.
- When the shards are stable, promote them to a hard gate (delete `continue-on-error` in tests.yml).

## Stage 4: ship less to the phone

- DEV-only code in the start-up bundle: 48a / 48b / 48c / 48-review (TODAY, ~300 KB source), 70d-perf-groove,
  50e-fit-report, 52-arranger: move to lazy.js (build.py LAZY) or a dev.js loaded when MENU > DEV opens.
- Archive rated TODAY items out of 48a-today-items.js (ids stay reserved).

## Stage 5: repo and doc tidy

- 25 unused root images (ov_*.png, kp2.png, vx1-3.png, 1.7 MB): nothing in src, build.py or the workflows uses them.
- pages.yml rsyncs the whole repo (docs/, tools/ 7.2 MB) into the public site: copy only what the app needs.
- tools/: move finished studies (not referenced by README, CLAUDE.md, HANDOFF, tests or the lab) to tools/archive/.
- docs/: finished plans to docs/archive/; HANDOFF under its 15 KB rule; 15 pointers to `~/workspace/...` specs that
  are not in the repo.
