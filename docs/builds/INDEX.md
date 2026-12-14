# Prepared builds — index

The post-cleanup queue, converted into appliable form on 2026-12-14 after
Wim reassigned it: **"Everything after hand off to Claude."** All five
builds below are **Claude's to apply and publish**. Knipoog's remaining
role on these items: none. (See `OWNERSHIP-UPDATE.md` for the HANDOFF
replacement lines.)

## Status (2026-12-14): builds 2, 3, 5 SHIPPED in v1.822 by Claude. Open: 1 (art verdict), 4 (earbuds rating).

## Publish order

| # | Build | Patch | Base | Gate before publishing |
|---|---|---|---|---|
| 0 | Cleanup batch (data split + sweep) | — Knipoog's lane, in flight | v1.820 | Must land and verify first; everything below rebases onto its head |
| 1 | Band batch | `band-batch.patch` (1,648,304 B) + `band-assets/` (8 .webp) | a213c24 (rebased from the v1.805 worktree) | **Wim's art verdict on the sprite scene — not yet given. Do not publish before it.** Plus the file-route step for the .webp files |
| 2 | Editor lane builds | `editor-builds.patch` (13,870 B) | a213c24 | — |
| 3 | iPhone session fix | `ios-session-fix.patch` (6,319 B) | a213c24 | — |
| 4 | LIGHT 32 kHz + recent-phone note | `light32-note.patch` (12,545 B) | a213c24 | Wim's earbuds check on the rate pair still owed; the `light-32k` TODAY item is the in-app gate |
| 5 | Storage persist one-liner | `persist-one-liner.patch` (689 B) | a213c24 | Rides with any batch above; no dedicated version |

Full per-build detail — files, rebase anchors, verification evidence,
gates to re-run, publisher steps not in the patches: **`MANIFEST.md`**.

## How to apply

1. Wait for the cleanup batch to land; take the then-current remote head
   as the base. Version numbers are allocated at publish time from that
   head, never in advance.
2. These patches are against `a213c24`. On the post-cleanup head the
   cleanup's data split will have moved code into new files, so rebase
   **by anchor** (each manifest entry lists symbol/text anchors), not by
   blind apply. Where a file did not move, a direct apply may still work —
   verify, don't assume.
3. Re-run each build's gates (listed in its manifest entry) after
   applying. A gate that fails on the post-cleanup head is new
   information: stop and report, don't work around it.
4. Regenerate built files with `build.py` (the patches carry `src/` +
   `tests/` only), bump once per publish, and verify the published tree
   file-by-file afterwards.
5. Band batch only: the 8 stage `.webp` files in `band-assets/` go beside
   `index.html` in the repo root and in `dist/` via the **GitHub file
   route** (text snapshot pushes cannot carry binaries), plus the SW
   precache and `tools/band-art/README.md` updates listed in the
   manifest.
