/* SOUND ENTRIES (SOUND BANKS stage 1, 2026-12-20; plan docs/handoffs/sound-banks.md). One entry per sound, and
   everything about that sound lives in its entry; nothing else holds per-sound data. Keys never move: grooves,
   cards, worlds, TODAY items and tests use the key. Upgrading a sound = changing its entry.

   Entry fields:
     e        the engine that plays it (SOUND_ENGINES below): 'hook' HookVoice, 'dx' DX7 voice (both in the worklet),
              'clav' the page-side clavinet, 'hpiano' the page-side M1 house piano
     v        the patch values (format at the top of 44f-patch-data.js; n = the shown name)
     trim     level trim in dB (was TRIM.lead + LEAD_TRIM_323)
     partner  [partner patch key, semitones, level]: the contrast layer it brings (was LEAD_PARTNER)
     lay      [semitones, level]: its double when it has no partner (was LEAD_LAYER)
     oct      plays this many semitones off the written line (was LEAD_OCT)
     prof     the performance layer's profile, full / brass / line / organ (was PERF_PROF)
     cand     a candidate judged in TODAY against the sound it would replace: never offered or dealt (the TAL upgrades)

   Stage 1 holds the hook sounds (the 64 slots of the old HOOK BANK plan, the partner layers p*, the JUNO patches and
   the TAL upgrades <id>T). The v1.323-v1.763 load-time polish passes are BAKED into v (tools/sound-bank/bake.mjs, from
   the app as it loaded on beta v1.992); only the passes tied to live A/B flags stay in 45-sounds.js (the patch-cut
   fixes, the hook rule's x0.7, THICK), and they still change these same objects at load. The old tables (HOOK2,
   LEAD_PARTNER, LEAD_LAYER, LEAD_OCT, PERF_PROF, LEAD_TRIM_323) are views built from the entries at the bottom, so
   every reader keeps working. Edit the entries, never the views. Generated once; from now on edit by hand. */
