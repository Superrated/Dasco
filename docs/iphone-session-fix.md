# iPhone audio-session fix — built, awaiting the publisher slot

**Status: BUILT and verified on the v1.820 base (a213c24), stopped
before pushing.** Publisher queue position 3 (after cleanup, after
the band batch). Do not rebuild from this summary — the build exists
on Knipoog's side and rebases onto the then-current head at publish.

## The problem

On iOS, Safari puts Web Audio on the *ambient* session, which the
Ring/Silent switch mutes — a user on silent hears nothing from Dasco,
while an `<audio>` element would play. This affects every iPhone
above the CPU line (see phone-base.md). The fix is
`navigator.audioSession.type = 'playback'` (Safari 16.4+). The trap:
holding `'playback'` makes WebKit **reject getUserMedia**, so the
session must be handed back before any mic capture.

## The change (2 src files, +29/−3)

**`src/js/40-audio.js`** — new helper + engine-start call:
- `iosSession(type)`, immediately before `ensureAudio()`:
  feature-detects `navigator.audioSession`, assigns `.type` inside
  try/catch with `quiet(e)`. Where the API doesn't exist (Android,
  desktop, older iOS) it is a silent no-op — non-iOS behaviour is
  unchanged.
- `ensureAudio()` calls `iosSession('playback')` right after the
  live context is created and resumed. Because `resetAudio()` funnels
  back into `ensureAudio()`, every engine rebuild re-takes the
  playback session — including the rebuild `micRec.stop()` schedules
  after a take.

**`src/js/70-sheets.js`** — the mic hand-back, in `micStart`
(verified by grep as the app's *only* `getUserMedia` caller; SING
via `voxGuided`, HUM and the rolledit paths all funnel through it):
- `iosSession('auto')` immediately before the mic ask.
- `iosSession('playback')` restored in the getUserMedia catch,
  before the rethrow (permission-refused / session-refusal path).
- The post-stream `createMediaStreamSource`/`createScriptProcessor`
  pair is guarded: on a throw it stops the tracks, restores gain +
  session, and rethrows (previously that throw propagated with the
  stream left open).
- `micRec.stop()` restores `iosSession('playback')` right after the
  tracks stop — this single exit covers user stop, the guided-flow
  cancel path (`fin()` → `stop()`), and the 12-second `autoStop`.

Version not bumped in the build tree (comments written as v1.821;
the publisher renumbers if the slot moved). `index.html`/`dist`
rebuilt locally without `--bump` so the tree is consistent with src.

## Tests

New covering test **`ios_audio_session_hands_back_for_the_mic`**:
a fake `navigator.audioSession` stands in for the iPhone and asserts
dynamically — engine start → `'playback'`; during a refused mic ask
the session reads `'auto'` and is `'playback'` again after the
throw; during a good take it reads `'auto'` and is `'playback'`
after `stop()`; with `audioSession` deleted the helper no-ops
without throwing. **PASS.**

Neighbour run (9 tests: the new one + hum ×2, vocal ×3, first_start,
song_starts, groove_keeps): **8/9 pass.** `dig_a_vocal` passed here
(it is on the known flaky list). The one failure,
`hum_cleanup_repairs_tracker_mistakes`, was verified by stashing the
changes to fail *identically on the pristine v1.820 base* — it is
pre-existing and unrelated (the hum tracker path is untouched by
this change), and it was **not** on the known-failures list before;
it is now on the test-hygiene list (see the todo deltas).

No RENDER 50 — no musical/dealt/generated-sound change (session
routing only). No TODAY item, no `SGT_HINTS` update, for the same
reason.

## Rebase anchors for publish time

The cleanup lane will have moved 40-audio.js (data split). Re-find
by anchor, not line number:
- 40-audio.js: helper goes directly above `function ensureAudio()`,
  after the `const offFull = …` line; the call goes inside
  ensureAudio's live-context branch, immediately after the
  `ctx.resume().catch(() => {});` that follows the `new AC(…)` try/catch.
- 70-sheets.js `micStart`: hand-back after the
  `await new Promise(r => setTimeout(r, 350));` line; restores in the
  getUserMedia catch, the guarded source-creation block, and
  `micRec.stop()` after `stream.getTracks().forEach(t => t.stop());`.
- Re-run after rebase: `python3 tests/run.py ios_audio_session hum vocal first_start`
  (on the VM the suite needs the `/tmp/pwenv` Python for Playwright).
