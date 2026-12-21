# RESUME — UI audit fix programme, Group 10: Phase 8 (small new features)

Lane started 2026-12-22 ~00:15 CET. Branch work/phase8-features in this worktree.
Base: fetched beta head d62fb80 = beta v2.050. Source doc: ~/workspace/dascopriv-ui-audit/ui-audit-2026-12-21.md, Phase 8 section.
Tracker: ~/workspace/dascopriv-ui-audit/FIX-PROGRAMME.md (Group 10).

## Scope
1. SAVE MY SOUND: button on the tweak page; MINE section in each layer's SOUND ▾; in saved grooves + BACKUP. Done-when: a saved sound survives backup + restore (automated round-trip proof, plans/renders compared).
2. SHARE A CLIP: 20 s clip (MAKE A CLIP exists) + song strip animating + share sheet (Web Share API w/ files, download fallback). "Plays in WhatsApp" = Wim's phone test — prepare, don't claim.
3. STEM SPLIT on dug records: INVESTIGATE ONLY. Yes/no + measured time on phone-class constraints. Do NOT build the KEEP switch even if yes.

## Findings so far
- MAKE A CLIP already exists (46j-hook.js clipSheet/clipMake): renders 20 s WAV offline (exportFast 'clip'), has ⬇ SAVE (saveFile) and 📤 SHARE (navigator.share files + canShare, fallback text). Missing vs the audit: the song strip animating. NOTE: v1.482 comment records Wim's call "the video goes, a 20 s WAV" — so the shared artifact stays the WAV; the strip animates in the sheet during playback. Do not resurrect a video exporter.
- A part's sound state = patch field (drums S.kit, perc S.percSnd, bass S.bassTone, chank S.gtrSnd + S.gtrAmp, keys S.keysSound, lead S.hookTone, hstr S.strSnd) + S.kn[p] + S.lpf[p] + S.pspace[p] + S.pgrit[p]. All in SONG_KEYS (groove snapshot carries them).
- Sound capture design: patch id + sound-page knob values via knobsFor label/get/set (the knobDefs pattern, keyed by label per page) + FILTER via raw S.lpf[p] + drums kit dials (S.kn.drums keys tone_/snap_/dec_) + chank S.gtrAmp. Pattern knobs (MAIN page) and mix knobs (LEVEL/ECHO/SPACE/PUMP) NOT captured — a sound is patch + tone; pattern/mix stay with the groove. State this in the doc.
- Storage: localStorage 'dd_mysnd' (pattern of dd_mine/dd_mine2): {part: [{name, snd, vals:{LABEL:v}, lpf, kit:{...}, amp}]}.
- Groove inclusion: snapshot() (46f-grooves.js) embeds o.mysnd = defs currently in use (exact match of capture vs stored def); grooveApply (57-library.js) merges x.s.mysnd into the local store. BACKUP: meta.sounds = whole store (58-backup.js backupAll); restoreFrom merges by part+name, existing kept (the cards pattern).
- sndSheet (46c-walk-screen.js) gets a MINE section; SAVE MY SOUND button goes in drawKnobs' .khead next to SOUND ▾ (46d-tweak.js ~line 1834).
- SGT_HINTS: add ['SAVE MY SOUND', ...] for all 7 parts, both voices (46i-hints.js).
- Name flow: reuse nameCheck(n, names, box, save) from 46f-grooves.js.

## Progress
- [x] Worktree + base confirmed (d62fb80, v2.050); audit Phase 8 + code mapped
- [x] SAVE MY SOUND implemented: src/js/46k-mysound.js (dd_mysnd store; capture = patch + PATTERN-page knob values by label via knobsFor get/set + raw S.lpf + drums kit dials + chank amp; canonical sig; apply via setSnd + the same stores; mysndInUse/mysndMerge). Hooks: button in drawKnobs .khead (46d — plain text, an emoji prefix breaks the hint startsWith match), MINE section in sndSheet (46c), snapshot() embeds in-use defs (46f), grooveApply merges (57), BACKUP meta.sounds + restore merge (58), CSS, SGT_HINTS + BAND_HINTS for all 7 parts.
- [x] Clip: clipWindow returns st/dropBar; clipStrip in clipSheet (songRuns tiles, gold window frame, drop tick, playhead + current-tile light while the in-sheet audio plays). The WAV + 📤 SHARE (canShare/files, SAVE fallback) already existed (v1.482: Wim dropped the video — the strip animates in the sheet, the shared file stays the WAV). Verified live: render → SAVE/SHARE buttons, playhead moves, a tile lights.
- [x] Stem-split investigation DONE — VERDICT YES. Real models: UMXHQ ONNX (MixDirective exports, 35.6 MB fp32 each) drums/bass/other on a representative 2-bar cut (4.07 s, 44.1k stereo, ~177 frames). Native ORT on this VM: ~50 ms/stem, whole split ~0.24 s. Browser leg (the phone's real path — ONNX Runtime Web WASM, 1 thread, since GitHub Pages has no cross-origin isolation; headless Chromium on this CPU-throttled VM): models 0.20-0.24 s each, 0.66 s total; first load 1.17 s (WASM compile), then ~0.2 s; hand-rolled JS STFT 0.80 s + mask/ISTFT 2.15 s (naive FFT — a production FFT cuts transforms to a few hundred ms; native FFTs do the same work in ~0.06 s). End-to-end as measured 3.6 s; realistically ~1.5-2 s built properly. Separation is real (band shares: pad energy lands in OTHER; 8-bar scaling ~linear in frames). Costs: 107 MB fp32 models (int8 ≈ 27 MB), resample cut to 44.1k first. KEEP switch NOT built — Wim's word first. Bench files: /tmp/stems (bench_native.py, bench.html, run_bench.py, sanity.py).
- [x] Tests: save_my_sound_roundtrip (new, in CORE) PASS; sgt_hints PASS.
- [x] Screenshots ~/workspace/dascopriv-ui-audit/shots-phase10/ (390×844 + 360×640), eyeballed.
- [x] audit.py full: 0 small-text, 0 sheet-font, 292 small-target (baseline 306, no new), 68 overflow (= baseline); touched states clean at 390×844; 360×640 tweak-notes overflows are the pre-existing clipped-knob-row class (Group 4 flag).
- [ ] Gates: Node harness + scorecard vs exact base d62fb80; run.py --core
- [ ] Publish beta (merge + build.py --bump + push), verify remote
- [ ] Doc update in LOCAL copy (Phase 8 Done block + Changes rows + checklist tick); Dascopriv push ONCE at the end — if it times out, local copy is the record; tracker DONE
