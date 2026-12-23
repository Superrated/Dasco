#!/usr/bin/env python3
"""Refreshes tests/times.json from the last finished GitHub run on this branch, so the parts stay equally long.
Run it when a part takes clearly longer than the others:  python3 tools/ci-times.py [run id]"""
import json, os, re, subprocess, sys
R = 'repos/Superrated/Dasco/actions'
gh = lambda *a: subprocess.run(['gh', 'api', *a], capture_output=True, text=True, check=True).stdout
F = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'times.json')
br = subprocess.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], capture_output=True, text=True).stdout.strip()
run = sys.argv[1] if len(sys.argv) > 1 else gh(f'{R}/workflows/tests.yml/runs?branch={br}&status=success&per_page=1', '-q', '.workflow_runs[0].id').strip()
T, new = json.load(open(F)), {}
for j in gh(f'{R}/runs/{run}/jobs?per_page=50', '-q', '.jobs[]|select(.conclusion!="skipped")|.id').split():
    for n, s in re.findall(r'  (?:ok|FAIL) +(\w+).*?\(([\d.]+)s\)$', gh(f'{R}/jobs/{j}/logs').replace('\r', ''), re.M):
        new[n] = max(new.get(n, 0), float(s))
T.update(new)
json.dump(dict(sorted(T.items())), open(F, 'w'), indent=0)
print(f'run {run}: {len(new)} times, {len(T)} known')
