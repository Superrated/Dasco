#!/usr/bin/env python3
"""Shared paths for the note-census rig.

The rig lives in <repo>/tools/note-census and, by default, drives the
repository's own built app in <repo>/dist.  Every stage accepts an
explicit app root / output directory; the defaults below are the only
place that knows the repository layout.
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parents[1]
DEFAULT_APP_ROOT = REPO_ROOT / 'dist'
DEFAULT_RUN_DIR = HERE / 'runs' / 'latest'


def as_path(value, default):
    return Path(value).expanduser().resolve() if value else Path(default)
