# Lane handoff: sound and balance (opened 2026-12-17 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/engine-map.md`, `docs/todo/mix-layer-todo.md`,
`docs/todo/drums-layer-todo.md`, `docs/patch-audit.md` (method: every patch solo on one fixed phrase, loudness
against its family's median). Runs beside the hook rewrite: no note or card changes in this lane.

**Wim's decisions:** the kick's deep sub a bit lower; level-match the strings sounds and the percussion sounds.
Standing: the hook is 3 dB down and on the grid and keeps its echoes; keep the old VOX SYNTH and BREATH LEAD and the
HOUSE PIANO brightness fix; no lower sample rate. His ear reacts to sound and balance more than to note fixes.

First check whether either is already done: neither is in the to-do lists (searched 2026-12-17). Look at the kick
voice (41-drums.js) and the level tables (`STR_LV`, 45-sounds.js; the perc levels) and the git log.

The job:
1. Kick sub: measure the low band of each kit's kick against the bass (render, not guess), lower the sub a little,
   old level behind a flag.
2. Strings and percussion: render every sound on one fixed phrase, measure loudness (LUFS), set each to its
   family's median. Fix the patch or the table, never a compensating layer on top.
3. TODAY items on saved grooves (`grv`) for each change; old path reachable until Wim has judged.
4. Own branch `work/sound-balance`, then beta. Ask before long renders in chat.
