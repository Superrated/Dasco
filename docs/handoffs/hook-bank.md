# HOOK BANK — the hook sounds as a 64-slot bank (Juno-106 layout)

Wim, 2026-12-20, after "Why does the name need to be the same?" and "Internal id like this isn't very flexible is it":
**"Make it a 64 index bank."** Decisions (asked, answered):
- **Grooves and cards point to the SLOT** ("A-2-3"), not to a patch. Putting another patch in a slot changes the sound
  everywhere that slot is used. Old grooves are translated once on load.
- **Bank A is laid out by role:** 8 groups x 8 slots; the dealer can pick by group.
- **Every engine works the same way** (Wim 2026-12-20: "make sure other engined voices work the same way"; "are there not
  rhodes special voices and stuff?"): a slot holds one sound from ANY engine, with the same address and entry fields:
  `engine: 'hook'` (HookVoice layers), `'dx'` (DXVoice, the 8 dx* patches), `'inst'` (page-side `HOOK_INST`: RHODES, piano,
  vibes, brass section, guitar), `'syn'` (`HOOK_SYN`, LeadVoice), `'phys'` (PhysBrass). The partner voices stay a property
  of the slot. Stage 1's identical-render gate covers every engine, not only HookVoice (inst/phys render page-side:
  compare their note events and node params where an offline render is not possible).
- **New engines plug in** (Wim 2026-12-20: "make sure the hook bank can accommodate later, newer synth engines easily"):
  `HOOK_ENGINES = { hook: {...}, dx: {...}, ... }` is one registry; each engine is one adapter with the same small
  interface: `play(slot, note, vel, len, t)`, `prep(patch)` (load-time unpack), `render` (offline, for the level trim and
  the gate) and `knobs` (which TWEAK knobs it answers, e.g. FILTER). The bank, the dealer, TWEAK and LOAD BANK only talk
  to that interface, never to an engine by name. Adding an engine = one adapter + its slots; nothing else changes.
  Loaded patch formats register the same way (`.pjunoxl`/`.pref`/`.syx` -> engine `hook`; a DX7 bank -> `dx`).
- **Bank B = 64 slots for Wim's own and loaded patches** (the LOAD BANK target: one Juno-106 bank = 64 patches). B is
  never dealt, only picked in TWEAK and MY CARDS.

Why: today a hook sound's id (`junopoly`) is written by hand in ~10 places per sound across 18 files (patch table,
polish passes, LEAD_TRIM_323, LEAD_PARTNER, PERF_PROF, WARM_SND, world sound lists, deal fallbacks, hook cards in
data/hooks.json, the hook generator, TODAY items, saved grooves). Swapping in a better patch (the TAL upgrades, a loaded
bank) means renaming across all of them. With slots, everything points at the slot and a slot's content is one entry.

## NEXT CHAT STARTS HERE

Build stage 1. Read this file, `docs/handoffs/juno.md` (the TAL upgrades waiting in TODAY), and `src/js/44f-patch-data.js`,
`44g-tal-upgrades.js`, `45-sounds.js` (hkMap, the polish passes, LEAD_TRIM_323), `42-voices.js` (LEAD_PARTNER, PERF_PROF).

## Bank A — the layout (59 sounds, 5 free slots)

| group | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| A-1 PADS + POLYS | junopoly | silkpoly | solinalead | samplerpoly | supersaw | dxstrings | dxfullstr | junopoly2 |
| A-2 PLUCKS | junopluck | nupluck | fmpluck | pluckbell | junopluck2 | moroder | acidline | kalimba |
| A-3 STABS | velvetstab | ridestab | polystab | widestab | lofistab | frenchfilter | — | — |
| A-4 BRASS + REEDS | warmbrass | p5brass | obbrass | hornens | softhorns | dxbrass | dxtrumpet | fmsax |
| A-5 SAW LEADS | fatsoft | minilead | sublead | spacelead | odyssey | voxsynth | junolead | synclead |
| A-6 OTHER LEADS | italosq | lofisq | breathlead | flute | whistle | talkbox | fmgrowl | fmwah |
| A-7 KEYS + BELLS | housepiano | dxepiano | glasskeys | glowkeys | tapekeys | dxbell | steelpan | dxclav |
| A-8 ORGANS + FX | m1organ | garageorgan | dxhammond | dxclav3 | quack | — | — | — |

A draft by role; Wim may move sounds. The five partner voices (pStr, pSub, pWide, pBell, pClick) are not slots: they
become a property of the slot that uses one. The TAL upgrades (`<id>T`) are not slots either: a winner replaces its
slot's patch (JUNO POLY 106 into A-1-1, etc.), a loser is deleted.

## Stages

1. **The bank, same sounds.** `src/js/44h-hook-bank.js`: `HOOK_BANK = { A: [64 entries], B: [64] }`, entry = `{ patch,
   group, partner, trim, prof, warm, worlds }` (everything now looked up by id elsewhere moves onto the entry). The
   polish passes (`hkSet`, the v1.545/v1.546/v1.547 loops, PATCH CUT FIXES, BRASS_FIX, THICK) are BAKED into each
   patch's values once, from `tools/hook-params/dump.mjs` (the post-load table), keeping only passes that are live A/B
   flags. Slot address `A-g-n` <-> index 0..63. `S.hookTone` stores the address; `hookSlot(x)` translates any old id
   (a table built from today's ids + HOOK_DROPPED/HOOK_MAP) so old saved grooves, fresh grooves, packs and TODAY
   items keep working. The worklet still gets a patch table (keyed by address).
   **Gate:** every one of the 59 sounds renders identically before and after (tools/hook-params/render.mjs, all
   measurements equal), scorecard +0.0, a test that every old id and every id in data/hooks.json maps to a slot.
2. **Cards and dealer on slots and groups.** data/hooks.json sound fits, world lists, WARM_SND, deal fallbacks and the
   hook generator name slots or groups ("a pluck from A-2") instead of ids. Lab: the deal's sound spread before/after.
3. **TWEAK shows the bank.** The sound picker shows `A-2-3 JUNO PLUCK`, group by group; no scrolling (8 x 8 grid).
   SGT_HINTS updated.
4. **Bank B + LOAD BANK.** User bank in IndexedDB; LOAD BANK reads .pjunoxl / .pref (port `tools/juno/tal.mjs`) and
   later .syx; level trim per patch on load; never dealt; picked in TWEAK and MY CARDS; a groove using B-x-y keeps
   working while that bank is loaded.
5. **TAL winners into their slots** once Wim has rated the `juno-up-*` items.
