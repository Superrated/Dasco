# Disco Dasco: rules for every chat that works on this repo

- Read README.md first: build, tests, publishing and the file map are there.
- Several chats push to main in parallel: always pull and rebase before you start and before you push; a version clash takes the next number.
- Every publish bumps the version by .001 (`python3 build.py --bump`).
- Run only the tests that cover what you changed (`python3 tests/run.py <names>`), never the full suite.
- No scrolling anywhere in the app; every screen fits the phone. No artist or track names in the app.
- **Sgt. Groove's hints:** when you add, rename or remove a button on a layer, update `SGT_HINTS` in `src/js/46i-hints.js` in the same change, and run `python3 tests/run.py sgt_hints`.
- **TODAY is the one listening sheet:** every listening test lives in the single TODAY queue (`src/js/48b-tonight.js`, MENU › DEV › 🌙 TODAY) — there are no separate TONIGHT/TONIGHT TWO/TONIGHT 3 sheets anymore. The bassline items (the v1.754 rewritten BASS_LIB cards as old-line vs new-line items, group `BASSLINES`, kind `lines`) are items in that queue like any other: the pre-batch strings live in `TN3_OLD` in `48b-tonight.js`, behind the `BASS_OLD3` flag, reset by `tnResetAB()`; their drums+bass-only bed and line stepper are properties of those items. Ratings live in localStorage `dd_today`; the old `dd_tonight`/`dd_tonight3` stores are migrated into it on load (`tdLoad`) and left in place as a backup.
- **TODAY stays current:** any batch that changes dealt or generated sound adds its listening items to TODAY (`src/js/48b-tonight.js`) in the same commit — append-only ids, existing ratings untouched. Build the A/B from a flag, or keep the previous behaviour reachable some other way (the pattern: `LVL_OFF`, `WGATE_OFF`, `CF2_OLD`, `DRUMW_OFF`, `CB_BODY_OLD`, `ARP_OLD`, `XFORM_OFF`, `STR_OLD`, `PROG_TASTE`, `VOICE_TASTE`, `BASS_OLD3`, `PERCW_OFF`, `STRW_OFF`, `BRASS_OLD`, `PEND_OLD`, `BASSPROG_OLD`, `BCLOSE_OFF`, all reset by `tnResetAB()`; the flags of items Wim has decided — `DRUM_OLD`, `CURATE_OFF`, `QUOTA_OFF`, `BAR8_OLD`, `FILL_OLD`, `CB_OLD` — were deleted with their old paths in v1.769; `APPR_OFF` survives only as the lines-item guard (approaches off while a written line is judged), its A/B item is gone; `PEND_OLD` (v1.782) is the one inverted flag — it defaults TRUE, so the shipped phrase-end stack stays the product default until Wim rates the `pend-*` items and decides), until Wim has rated it; only then may the old path be removed. If a change honestly cannot be A/B'd in a single groove (e.g. a share across deals), say so in the commit message instead of inventing an item that doesn't test sound.

## Project knowledge

- `docs/HANDOFF.md` — the state of the app: what the last batches shipped, what is in flight, what is parked or decided. Read it before starting work; it exists so parallel chats do not do the same work twice.
- `docs/engine-map.md` — the synth engine's signal flow: worklet voices → page voices → channel strips → buses → FX core → master chain.
- `docs/patch-audit.md` — the 2026-12-13 audit of every sound patch: fixed-phrase renders, ranked defect tables per family.
- `docs/patch-assessment.md` — every patch judged criterion-by-criterion against the patch rubric; where it disagrees with the audit, the assessment wins.
- `docs/synth-patch-research.md` — the rubric behind the audit: what makes a good synth patch, per family, with reference instruments and measurement methods.
- `docs/corpus-report.md` — the reference disco MIDI corpus analysis: clash and density metrics, real records vs Dasco renders.
- `docs/corpus-genre.md` — per-world genre grammar and Dasco targets, from the 271-file corpus plus web research.
- `docs/todo/` — the per-layer working to-do lists (bass, chords, drums, guitar, hook, mix, perc, strings, vocals, song mode). Update the relevant list after every push.
