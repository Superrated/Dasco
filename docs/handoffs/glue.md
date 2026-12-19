# Lane: THE GLUE (2026-12-19, planned; after the hook generator)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/listening/records-through-dasco-2026-12-19.md`, `docs/handoffs/record-fit.md`
(stage 3's interlock rule), `src/js/24b-talk.js` (the talk map). Wim (2026-12-19): the parts "not locking together" give Dasco
away; order: the hook generator (`docs/handoffs/hook-generator.md`) first, then this.

## What is missing (200 deals vs 217 records' 8-bar sections, 2026-12-19)

- The band almost never sounds as one block: all pitched parts sounding together on 2.5 % of the 16ths (records 29 %); two
  parts or fewer on 56 % (38 %); 2.3 parts sounding at once (2.8). Dasco always plays 5 pitched parts (the BUILD groove is the
  peak: every layer plays), records average 4: the parts must overlap more, not add notes.
- How much of the loop each part sounds: keys 32 % (records 76 %), strings 49 (80), hook 31 (57), bass 61 (74), guitar 61
  (63). Keys median note 2.5 16ths (4.1); hook 1.4 (2.7). Caveat: transcriptions hold notes to the next chord (inflates the
  records); the gap is still far beyond it.
- Shared pushes (a 16th before a beat hit by two or more parts): 22 % (39 %). Three or more starting together 21 % (27 %).
- Stage 3's interlock rule counts who STARTS together; the bigger gap is who keeps SOUNDING together.

## The plan (four pieces, each behind its own flag, TODAY items on fresh grooves)

1. **A bed in every groove (decided by Claude at Wim's word, 2026-12-19: "you decide").** The dealer makes sure one part
   sustains under the band: a held keys card (`KEYS_HELD`) or the answer part holding (HOLDS, THEN ANSWERS / a pad). Picked
   stab keys favour a strings bed, picked held keys favour an answering strings card. **Stabs stay stabs** (standing rule:
   chord stabs must not turn into held notes; longer stabs failed in RECORD FIT stage 2, ringing over chord changes): the bed
   comes from choosing a sustaining card, never from stretching one. A dealer term on keys / strings: the groove's sustained
   coverage (some part sounding a held note) toward the records.
2. **Shared pushes, owned by the talk map** (Wim: one owner for who plays when). `24b-talk.js` gets a push track: about one
   band push per two bars on the 16th before a bar line (where the drummer's feel and the hook allow). Bass, keys and guitar
   read it and land that push together, held into the downbeat (an anticipation, not an extra note). No pass decides pushes
   on its own. Target: shared pushes from 22 % toward 39 %.
3. **The bass holds longer.** Dasco's bass rests ~40 % of the time in every world against the records' 20-30 % (only ITALO
   AIR touched it, v1.939-940): a bass note with a short gap after it holds into it, per world, never across a chord change;
   the pump cards keep their air where Wim chose it (ITALO AIR's decisions stand).
4. **The hook's share** comes from the hook generator (longer phrases), not from stretching hook notes.

Measures: `tools/lab/scoreboard.py` (wall, thin, sounding, push_shared, pile3, lone), per-part coverage (the snippet in the
2026-12-19 chat: sounding 16ths per part / 128), `tools/lab/recordfit.py`, scorecard clash (held notes can add rubs: no clash
number worse by 1 point), `tools/lab/rfit3.py`. Fresh grooves: append a batch before the TODAY items.
