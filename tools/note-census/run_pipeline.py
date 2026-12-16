#!/usr/bin/env python3
"""Run the note-census rig end to end.

Default stages:
  1. validate the MIDI export and the offline FIT port against the app;
  2. harvest fresh deals as MIDI and capture the same dealer as a census;
  3. capture the pin A/B arms from applied snapshots;
  4. analyse A (cross-part agreement), B (hook register), C (strings
     sustain pairings) and D (pin impact).

Build first, from the repository root:

    python3 build.py
    python3 tools/note-census/run_pipeline.py --per-pack 30

A small smoke run (20 harvested + 20 census grooves, 2 pin-arm grooves):

    python3 tools/note-census/run_pipeline.py \
        --packs paris,italo --per-pack 10 --pin-per-pack 1 \
        --out-dir tools/note-census/runs/smoke

Generated files land in the chosen run directory, which is ignored by
git (see .gitignore in this directory).
"""
import argparse, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR, REPO_ROOT


def stage(title):
    print(f'\n===== {title} =====', flush=True)


def main(argv=None):
    ap = argparse.ArgumentParser(description='Run the note-census pipeline.')
    ap.add_argument('--out-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT),
                    help='built app directory to serve (default: <repo>/dist)')
    ap.add_argument('--source-root', default=str(REPO_ROOT),
                    help='repository root containing src/js/00-core.js')
    ap.add_argument('--packs', help='comma-separated pack ids (default: all packs)')
    ap.add_argument('--per-pack', type=int, default=30,
                    help='deals per pack for the MIDI harvest and the census')
    ap.add_argument('--pin-per-pack', type=int, default=4,
                    help='snapshot grooves per pack for the pin A/B arms')
    ap.add_argument('--harvest-seed0', type=int, default=11000)
    ap.add_argument('--census-seed0', type=int, default=7000)
    ap.add_argument('--reference-metrics',
                    help='optional external reference-corpus metrics.json for Check B')
    ap.add_argument('--skip-validation', action='store_true')
    ap.add_argument('--skip-pin-arms', action='store_true')
    ap.add_argument('--analyses', default='a,b,c,d',
                    help='comma-separated analyses to run (default: a,b,c,d)')
    ap.add_argument('--with-hook-displacement', action='store_true',
                    help='also force every hook card in several contexts and '
                         'measure written-vs-played displacement (slow)')
    ap.add_argument('--with-sustain-deals', action='store_true',
                    help='also run the deal-sample sustain classifier (fast-pass C)')
    ap.add_argument('--with-sounded-hooks', action='store_true',
                    help='also capture the sounded hook layer for the named cards')
    a = ap.parse_args(argv)

    out = Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    packs = a.packs.split(',') if a.packs else None
    analyses = {x.strip().lower() for x in a.analyses.split(',') if x.strip()}
    if 'd' in analyses and a.skip_pin_arms and not (out / 'pin_ab.jsonl').exists():
        ap.error('analysis d needs pin_ab.jsonl: do not pass --skip-pin-arms '
                 'unless the run directory already contains one')

    if not a.skip_validation:
        import validate_midi, verify_fit
        stage('VALIDATE — MIDI export vs its source notes')
        validate_midi.main(a.app_root)
        stage('VALIDATE — offline FIT port vs the app fitJointPass')
        verify_fit.main(a.app_root, a.source_root)

    import harvest_midi, capture_census
    stage('HARVEST — seeded deals -> the app MIDI export')
    harvest_midi.main(a.per_pack, a.harvest_seed0, out, a.app_root, packs)
    stage('CAPTURE — seeded deals -> play-plan census')
    capture_census.main(a.per_pack, out / 'census.jsonl', a.census_seed0,
                        a.app_root, packs)

    if not a.skip_pin_arms:
        import capture_pin_arms
        stage('CAPTURE — pin A/B arms from applied snapshots')
        capture_pin_arms.main(a.pin_per_pack, out / 'pin_ab.jsonl', a.app_root, packs)

    if 'a' in analyses:
        import analyze_a
        stage('CHECK A — cross-part agreement')
        analyze_a.main(out, a.source_root)
    if 'b' in analyses:
        import analyze_b
        stage('CHECK B — hook register on dealt grooves')
        analyze_b.main(out, a.reference_metrics)
    if 'c' in analyses:
        import analyze_c
        stage('CHECK C — strings sustain pairings')
        analyze_c.main(out / 'census.jsonl', out / 'c_stats.json')
    if 'd' in analyses:
        import analyze_d
        stage('CHECK D — pin impact')
        analyze_d.main(out, a.source_root)

    if a.with_hook_displacement:
        import hook_displacement
        stage('CHECK B (forced) — written vs played hook displacement')
        hook_displacement.main(4, out, a.app_root)
    if a.with_sustain_deals:
        import sustain_deals
        stage('CHECK C (deal sample) — sustain classifier')
        sustain_deals.main(out / 'sustain_deals.json', a.app_root)
    if a.with_sounded_hooks:
        import sounded_hooks
        stage('CHECK B (sounded) — worklet-post hook pitches')
        sounded_hooks.main(a.app_root)

    stage('DONE')
    print(f'run directory: {out}')
    for name in ('harvest.jsonl', 'census.jsonl', 'pin_ab.jsonl',
                 'a_stats.json', 'a_offenders.json', 'b_stats.json',
                 'c_stats.json', 'd_stats.json'):
        p = out / name
        if p.exists():
            print(f'  {name:18s} {p.stat().st_size:>10d} bytes')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
