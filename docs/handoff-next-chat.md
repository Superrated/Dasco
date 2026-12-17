# Handoff for the next chat (2026-12-17, beta v1.905)

Read first: CLAUDE.md, docs/HANDOFF.md (lines 26-44), docs/plan-of-attack.md (stage 4).

## State
- `beta` v1.905 holds everything below; main is untouched at 4bfac16. All unheard.
- All five parts are on a resolution pass: keys `50g`, hook `50h`, strings `50i`, bass `50j` (`BASSPASS_OLD`),
  guitar `50k` (`GTRPASS_OLD`). Reports: `docs/listening/{strings,bass,guitar}-migration-lab-2026-12-17.md`.
- TODAY on beta: 24 items, four batches of six. Wim listens to `bass-pass-root`, `bass-pass-italo`, `bass-pass-moog`,
  `gtr-pass-ring`, `gtr-pass-knock` first (all replay saved grooves in `48d-today-grooves.js`, sides verified in Node).
- v1.905 also: the guitar writer fits a 390x844 phone again (keys 88 -> 66 px), `editor_rerate_fixes` re-pinned for the
  v1.880 CREEP / RUN-UP keys, `arranger_substitute_chord` waits for the kit gate (was a race, not a fault).
- Still failing: `hunt_fix_editor_copy_identity` flakes with every pass switched OFF too (fresh deals in a test, the
  unrepeatable-deal disease) — move it to saved-groove fixtures. `today_listening_sheet` flakes on "groove restored":
  check whether the kit gate starts the band after the sheet closes (kitGateKick with the gate still armed).
- Another chat works on `work/strings-migration` in parallel (`STRWIN_BOTH`, TODAY `str-turn-both`).

## Wim's decision (2026-12-17): two stages, in this order, one fresh chat each

### Stage A — one note mover (the unified note-modifier system)
Today: one law (`legal()` on the chord track), five movers. Each pass file re-implements the same walk (attack
verdict, anticipation, passing/free, landing search, held-over-a-change, turn window, gates, log).
1. Write `resolveNote(part, step, pitch, lenSteps, o)` -> segments, in one file, with a per-part POLICY table:
   landing order (bass: chord tones proper first; strings: down on a tie; hook: contour side first; guitar: a
   semitone onto a spelled tone), what is free (bass one-step tones, hook/strings passing rule), what a held tone
   does at a change (slide / re-voice / mute / end), the neighbour test, the chord reference (strings skip passing
   chords), the turn-window rule.
2. The five pass files become adapters: read the funnel's arguments, call `resolveNote`, emit.
3. Gate: a pure refactor. Note-for-note identity on 1,000 lab seeds per part (`tools/lab/deal.mjs` before/after)
   and the 24 frozen grooves + the five TODAY specimens; every `*_OLD` flag arm still identical. No TODAY item.
4. Then close the lock/copy seam with it: the editor copy and a locked part ask the same function what sounds
   (Wim's call on locked parts first — `docs/todo/bass-layer-todo.md`).
5. Then plan 3.4: the pin reads `legal()`.

### Stage B — the new note system (plan stage 4.1-4.3: hooks as scale melodies)
1. On paper first (plan "first moves" 3): the hook data format (pitch = scale step, `L` landing marks, the pedal
   pin) and the landing rule, with three converted cards measured in the lab. The landing rule is Stage A's
   `resolveNote` with a hook-landing policy, not new code beside it.
2. 4.1 hooks.json gains the new note meaning behind `HOOKSCALE_OLD`; 4.2 the landing rule; 4.3 automatic
   conversion of the library + the portability test ranking; park the bottom group only after Wim sees the list.
3. Lab gate: plan stage 4's bands (steps, leaps, motif repetition, breathing) in every scale; TODAY old-vs-new
   on a few cards per role, on saved grooves.

## Rules that bit this time
- Measure before designing; the scorecard's 20 grooves can miss a change entirely — freeze a lab specimen.
- A lab wrapper around a funnel must pass every argument through. A Node script must end with `process.exit(0)`.
- A test that hand-steps the sequencer must wait for `kitGateReady()` before `start()`.
- Pull and rebase before pushing; a version clash takes the next number. Re-pin the TODAY counts in tests/run.py
  (six places: grep `== 24` and `/24 rated`).
- No publish to main without Wim's word.
