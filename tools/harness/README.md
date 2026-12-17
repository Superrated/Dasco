# The targeted-test harness (structural programme, Track B step 0)

`tests/run.py` boots the whole 2.97 MB page in Chromium for every test —
the cheapest check of one pure function cost 13.9 s end-to-end on a quiet
machine (22.3 s measured on this VM under load, 2026-12-16). This harness
is the second instrument: it loads a **declared set of the app's own
`src/js` files** — the real files, in build order, never copies — into a
Node `vm` context and lets a test call the app's own pure functions
directly. A ported test runs in **~0.7 s end-to-end**.

It exists because of the census rig's FIT port: a hand-maintained *copy*
of app logic that already drifted once (its spelled set is narrower than
the app's `colourIntervals`). The harness has no ports. If the app changes,
the harness test changes with it, because it runs the app.

`tests/run.py` stays the UI/integration gate, unchanged. The harness is
for pure logic only.

## Write a test

Create `tools/harness/tests/<area>.test.mjs`:

```js
import assert from 'node:assert/strict';

export const files = ['00-core.js', '10-state.js', '50e-fit-report.js'];
export const expose = ['fitJointPass'];

export function register(t) {
  t.test('my_check_name', () => {
    assert.equal(t.app.fitJointPass([], [], []).contacts, 0);
  });
}
```

- `files` — the `src/js` files to load. Build (filename) order is applied
  for you; declare what the code under test needs, no more. Start from
  `['00-core.js', '10-state.js']` and add the file under test; when a call
  fails with `<name> is not defined`, the name is a real dependency — find
  its file (`grep -rn "function <name>" src/js/`) and declare it, as
  `booth-verdicts.test.mjs` declares `44-vocals.js` for `hzMidi`.
- `expose` — the top-level names the test needs back. `const`/`let`/`class`
  bindings live in the context's lexical scope, so the loader reads them
  out with an in-context probe; a missing name fails loudly at load.
  Function declarations would be reachable anyway; declaring them in
  `expose` keeps the suite's surface explicit. `t.app` is that object —
  mutate state through it (`t.app.S.key = 7`) exactly as a page test would.
- Assertions are `node:assert/strict`. **Realm note:** arrays/objects born
  inside the vm carry its prototypes, so `assert.deepEqual` rejects them
  against host literals — spread them first (`[...arr]`), as the booth
  suites do. Numbers, strings and booleans cross realms cleanly.

Run it:

```
node tools/harness/run.mjs            # every suite
node tools/harness/run.mjs fit booth  # name substrings, like tests/run.py
```

## The stub surface

`stubs.mjs` is the whole of it, and it is deliberately small: an in-memory
`localStorage`, an empty `Element` class (00-core patches its prototype at
load), a `document` whose queries find nothing and whose `createElement`
**throws**, `navigator`, `location`, timers, `performance`, `console`.
Every entry exists because a harness-ready file touches it at *load* time.

A file that needs more at load fails loudly — that failure is the
eligibility test, not a bug to mock away. Growing `stubs.mjs` is a
deliberate, reviewed act: one entry, one reason, in the commit that needs
it. Never add a stub that returns plausible values for a real API (audio,
fetch, canvas): tests would pass against behaviour the app does not have.

## What is harness-ready today (measured 2026-12-16, v1.888)

`node tools/harness/sweep.mjs` re-measures this: load every file on top of
the base prefix (`00-core.js` + `10-state.js`) and report.

- **64 of 77 files load on the base prefix alone**, including
  `42-voices.js` (the note guards), `47-groove.js` (the dealer),
  `50d-str-follow.js`, `50e-fit-report.js` and `44h-booth.js`.
- **The contiguous chain 00 → 44h loads end-to-end** (31 files in build
  order) — the whole core/data/library/voicing/vocal span through the
  booth. The pack chain (`30b-pack-data` → `31-packs` → `32-shape`) loads
  once composed: most base-prefix failures are just a missing earlier
  file's global (`HOOK_LIB`, `PACKS`, `packTab`, `HOOK2`, `WORLDS`,
  `STR_CONV`) — prefix composition, not a stub gap.
- **Proven by suites** (in `tests/`): the FIT prefix
  (`00-core`, `10-state`, `50e-fit-report`) and the booth helpers
  (`+ 44-vocals`, `44h-booth`) — three tests ported from `tests/run.py`
  (`fit_report_only_never_moves_a_note`, `booth_verdicts_pitch_and_marks`,
  `booth_comp_units`), same inputs and assertions; only the browser-only
  tails (fitTap over a live plan, tune render + IndexedDB) stayed behind.

Not ready, and why:

- `45-sounds.js` — reaches `atob` at load (the DX7 base64 payload decode).
  `atob` is a pure codec, so adding it to `stubs.mjs` is the one named,
  honest extension when a lane needs the sounds layer; it is not added
  speculatively.
- `48-review.js`, `70-sheets.js` — register DOM listeners at load
  (`window.addEventListener`, a queried element's `addEventListener`).
  UI-at-load files; not pure-logic territory.
- `80-main.js` — the boot itself. Never harness material.
- Anything whose *functions* (not load) need the audio engine, the data
  barrier's `fetch`, IndexedDB or a live DOM: loadable in some cases, but
  its tests belong in `tests/run.py`. Load success is not call readiness —
  a suite proves only what it calls.

## The whole app (v1.896 fast lane)

`loadWholeApp()` loads every `src/js` file except `70-sheets.js` (UI at
load) and `80-main.js` (the boot), awaits the data barrier from disk
(`data/*.json` only — the `fetch` stub refuses anything else), runs
`initState()`, and replaces the few screen-repaint entry points and boot
chores with no-ops (`UI_NOOPS`, `BOOT_NOOPS`, `ensureAudio`). There is no
audio: notes are planned with `NOTE_ONLY` and no context, which the app
reads as `PLAN_ONLY()` (00-core.js) and steps around audio-only work.

- `tests/whole-app.test.mjs` — every world deals and plans 8 bars with no
  error; the strings `'line'` branch plans (regression for v1.896's fix).
- `tools/fastlane/plan.mjs` — plans the frozen scorecard grooves (the Node
  twin of `scorecard.py`'s RUN_JS); `scorecard.py run-node` scores them.
  It is the NOTES-ONLY planner: equal to Chrome's NOTE_ONLY capture within
  page noise, not to the voiced capture (the voices share `Math.random`
  with the note decisions) — a diagnostic, not the ruler. See HANDOFF.

## The fidelity proof

`fidelity.py` holds the harness to its promise. It runs the shared
verdict set (`cases/fit-verdicts.json`: 228 spell + 228 colour + 13 joint
cases over `fitSpellPcs` / `colourIntervals` / `fitJointPass`) through
both the harness (`fidelity.mjs` → `verdicts.mjs`) and the booted page,
and diffs every verdict by path:

```
~/workspace/.venv-playwright/bin/python tools/harness/fidelity.py
# FIDELITY OK: harness and booted page agree on all 469 verdicts
```

Run it whenever `harness.mjs`, `stubs.mjs` or a covered app file changes
shape. Regenerate the case set with `node tools/harness/cases/build-cases.mjs`.
