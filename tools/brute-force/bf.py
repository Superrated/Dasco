#!/usr/bin/env python3
"""Brute-force study harness for Disco Dasco. Renders deals through the app's own
REVIEW planner (revSetup/revPlanNotes) in a scratch tree; never touches shipped code.
Modes: deals | sweep | items. Output: JSONL, one line per deal/item-side, appended
chunk by chunk so an interruption loses at most one chunk."""
import json, sys, time
from playwright.sync_api import sync_playwright

PARTS = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr']
PIDX = {p: i for i, p in enumerate(PARTS)}

DEALS_JS = """async ([n0, n1]) => {
  ensureAudio(); if (!REV) REV = {open: false};
  const out = [];
  for (let j = n0; j < n1; j++) {
    const i = (j % 50) + 1;
    const x = {id: 'groove:test-' + String(i).padStart(2, '0'), kind: 'groove', part: 'groove', name: 'TEST ' + i, test: i};
    let cards = {}, wid = '';
    try {
      const N = await revPlanNotes(() => { revSetup(x, 'ctx'); REV_PARTS.forEach(p => cards[p] = (S.walk.cur[p] || {}).title || '-'); try { wid = worldId(); } catch (e) {} });
      out.push({j, i, cards, wid, ev: N.ev, t0: N.t0, d: N.d, root: N.root, sc: N.sc});
    } catch (e) { out.push({j, i, err: String(e && e.message || e)}); }
  }
  return out;
}"""

GATE_JS = """(k) => {
  if (!window.__BW0) window.__BW0 = JSON.parse(JSON.stringify(BASS_WORLD));
  for (const w in __BW0) for (const s in __BW0[w]) BASS_WORLD[w][s] = 1 + k * (__BW0[w][s] - 1);
  return k;
}"""

ITEM_JS = """async ([id, side]) => {
  ensureAudio(); if (!REV) REV = {open: false};
  const x = TODAY.find(t => t.id === id);
  if (!x) return {id, side, err: 'no item'};
  const DEALT = ['curate', 'quota', 'wgate', 'ffloor', 'arp', 'str', 'strdeal'];
  TN = {side: side, lineIx: 0, cur: null, i: 0};
  let cards = {};
  try {
    tnSetup(x);
    TN.cur = {id: x.id, pos: 0, fromBar: 0};
    if (!DEALT.includes(x.kind) && x.kind !== 'levels') tnApply(x, side);
    REV_PARTS.forEach(p => cards[p] = (S.walk.cur[p] || {}).title || '-');
    const bars = x.kind === 'levels' ? 48 : 8;
    const N = await revPlanNotes(() => {}, bars);
    return {id, side, kind: x.kind, cards, ev: N.ev, t0: N.t0, d: N.d, root: N.root, sc: N.sc};
  } catch (e) { return {id, side, err: String(e && e.message || e)}; }
}"""


def compact(rec):
    """Raw planner output -> compact JSONL record (steps as floats)."""
    if 'err' in rec or not rec.get('ev'):
        return {k: rec.get(k) for k in ('j', 'i', 'id', 'side', 'kind', 'err') if k in rec}
    t0, d = rec['t0'], rec['d']
    ev = []
    for part, t, midi, ln, vel in rec['ev']:
        ev.append([PIDX.get(part, -1), round((t - t0) / d, 3), midi, round(ln / d, 2)])
    return {'j': rec.get('j'), 'i': rec.get('i'), 'id': rec.get('id'), 'side': rec.get('side'),
            'kind': rec.get('kind'), 'cards': rec.get('cards', {}), 'wid': rec.get('wid', ''),
            'root': rec['root'], 'sc': rec['sc'], 'd': rec['d'], 'ev': ev}


def open_page(pw, tree):
    b = pw.chromium.launch(args=['--disable-dev-shm-usage', '--mute-audio'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.set_default_timeout(600000)
    pg.goto('file://' + tree + '/index.html')
    pg.wait_for_timeout(1500)
    return b, pg


def run_deals(pw, tree, n, out_path, gate_k=None, tag=''):
    done = 0
    if gate_k is None and out_path:
        try:
            done = sum(1 for _ in open(out_path))
        except FileNotFoundError:
            done = 0
    f = open(out_path, 'a') if out_path else None
    t_start = time.time()
    CH = 20
    j = done
    while j < n:
        # fresh browser per chunk: the planner leaks memory across deals
        # (a page died at ~75 deals), so no page ever plans more than CH deals
        b, pg = open_page(pw, tree)
        if gate_k is not None:
            pg.evaluate(GATE_JS, gate_k)
        t0 = time.time()
        try:
            recs = pg.evaluate(DEALS_JS, [j, min(j + CH, n)])
        finally:
            b.close()
        for r in recs:
            c = compact(r)
            if tag:
                c['tag'] = tag
            if f:
                f.write(json.dumps(c) + '\n')
        if f:
            f.flush()
        j += len(recs)
        print(f'{tag} {j}/{n} deals, last chunk {time.time()-t0:.1f}s, total {time.time()-t_start:.0f}s', flush=True)
    if f:
        f.close()
    return time.time() - t_start


def run_items(pw, tree, ids, out_path):
    f = open(out_path, 'a')
    b, pg = open_page(pw, tree)
    n = 0
    for id_ in ids:
        for side in (0, 1):
            if n and n % 10 == 0:
                b.close(); b, pg = open_page(pw, tree)  # TN_CACHE loss is safe: deals are seeded
            t0 = time.time()
            r = pg.evaluate(ITEM_JS, [id_, side])
            c = compact(r)
            f.write(json.dumps(c) + '\n'); f.flush()
            n += 1
            print(f'item {id_} side {side}: {"ERR " + c.get("err", "") if "err" in c else str(len(c.get("ev", []))) + " ev"} in {time.time()-t0:.1f}s', flush=True)
    b.close(); f.close()


if __name__ == '__main__':
    mode = sys.argv[1]
    with sync_playwright() as pw:
        if mode == 'deals':  # bf.py deals <tree> <n> <out>
            el = run_deals(pw, sys.argv[2], int(sys.argv[3]), sys.argv[4])
            print(f'DONE deals in {el:.0f}s')
        elif mode == 'sweep':  # bf.py sweep <tree> <k> <n> <out>
            el = run_deals(pw, sys.argv[2], int(sys.argv[4]), sys.argv[5], gate_k=float(sys.argv[3]), tag=f'k={sys.argv[3]}')
            print(f'DONE sweep k={sys.argv[3]} in {el:.0f}s')
        elif mode == 'items':  # bf.py items <tree> <out> <id,id,...>
            run_items(pw, sys.argv[2], sys.argv[4].split(','), sys.argv[3])
            print('DONE items')
