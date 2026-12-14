# Ownership update — for the HANDOFF merge (reconcile, do not paste over)

Wim, main chat 2026-12-14 10:04: **"Everything after hand off to
Claude."** The whole post-cleanup build/publish queue is reassigned to
Claude. This file carries the replacement lines for HANDOFF §2 (in
flight) and §3 (who does what). It **explicitly supersedes** the
HANDOFF-DELTA.md lines that say the prepared builds are Knipoog's to
push and that Claude must not duplicate them — where the two disagree,
this update wins. HANDOFF-DELTA.md itself is left untouched; reconcile
at merge time, in the cleanup edit's favour on any other conflict (per
APPLY.md).

## Replacement for the §2 publisher-queue block

> **Publisher queue (owners flipped by Wim, 2026-12-14):** cleanup
> (Knipoog, in flight — the last Knipoog-published batch) → band batch →
> editor lane builds → iPhone session fix → LIGHT 32 kHz + recent-phone
> note → storage persist one-liner (rides anywhere). **Everything after
> the cleanup is Claude's to apply and publish.** The five prepared
> builds are packaged as appliable patches + manifests in the repo
> handover (`builds/`): each was verified against a213c24, carries its
> own rebase anchors and re-run gates, and must be rebased by anchor
> onto the post-cleanup head — the data split moves the files they
> touch. The band batch additionally carries 8 stage `.webp` files
> that must go through the GitHub file route, and **must not publish
> until Wim has given his art verdict on the sprite scene** (built and
> verified; the look is unjudged). The 32 kHz batch ships TODAY-gated
> as the `light-32k` item; Wim's earbuds check on the blind pair is
> still owed. Knipoog's remaining role on these items: none.

## Replacement for the §3 ownership lines covering these items

> **Who does what (updated 2026-12-14):** Claude owns the post-cleanup
> queue end to end — applying the packaged builds, re-running their
> gates, publishing, and keeping HANDOFF + the todo lists current in
> the same pushes. Claude also keeps: the TODAY listening rounds with
> Wim, score export, groove links / Web MIDI, and Packages A–C from
> the addendum. Knipoog keeps: strategy and measurement counsel in the
> main chat, the ear-round benches, and whatever Wim newly assigns
> there. The earlier division ("prepared builds are Knipoog's; Claude
> must not duplicate") is superseded by Wim's 2026-12-14 decision —
> the packaged builds ARE the handover, not a duplication risk.

## Before applying anything, Claude re-verifies

1. The cleanup has actually landed: read the live remote head and the
   shipped version label; take that head as the base.
2. Each patch was verified against `a213c24` only. On the post-cleanup
   head, rebase by the anchors in `builds/MANIFEST.md`; after applying
   each build, re-run exactly the gates its manifest entry lists and
   compare failures against the known pre-existing list (in
   HANDOFF-DELTA / the manifests) — a new failure stops that build.
3. Band batch: Wim's sprite-scene verdict first; the .webp files via
   the file route; SW precache + `tools/band-art/README.md` steps from
   the manifest are part of the batch, not optional extras.
4. Bookkeeping rides in the same pushes: HANDOFF + the relevant
   `docs/todo/` list updated per batch, per repo custom.
5. **The cleanup's full test suite is Claude's first check** (Wim,
   2026-12-14): the cleanup ships on byte-identity of the built file,
   the new `data_integrity` test, and RENDER 50 diff-0 — the full suite
   was deliberately NOT run in Knipoog's lane. Run it on the
   post-cleanup tree and compare the failure set exactly against the
   known pre-existing list; report any new failure to Wim before
   applying any of the packaged builds.
