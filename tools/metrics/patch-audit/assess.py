#!/usr/bin/env python3
"""Assessment pass: every patch vs the RESEARCH DOC (not vs family median).

Reads analysis/metrics.json, analysis/flags.json, analysis/tables.json.
Writes analysis/assessment_rows.json (machine-readable verdicts) and
analysis/assessment_tables.md (per-family tables + flag details).
Doc references are to good-synth-patch-research.md sections.
Verdicts: PASS / FLAG / FAIL per criterion, evidence typed M/P/E.
"""
import json, statistics, pathlib

A = pathlib.Path(__file__).parent / "analysis"
metrics = json.load(open(A / "metrics.json"))
tables = json.load(open(A / "tables.json"))
HOOK2 = tables["HOOK2"]; GTRP = tables["GTRP"]; STRP = tables["STRP"]

rows = {}          # (part,id) -> metrics row (hstr: suffix '' and '__B')
for r in metrics:
    rows.setdefault((r["part"], r["id"]), {})[r.get("suffix", "")] = r

def med(part, field, suffix=""):
    vals = [r[field] for (p, _), d in rows.items() if p == part
            for s, r in d.items() if s == suffix]
    if not vals:  # keys renders live under '__B' only
        vals = [r[field] for (p, _), d in rows.items() if p == part
                for r in d.values()]
    return statistics.median(vals)

FAMMED = {}
for p in ["bass", "lead", "keys", "drums", "perc", "chank"]:
    for f in ["rms_db", "floor_ratio", "sh_harsh"]:
        FAMMED[(p, f)] = med(p, f)
for suf in ["", "__B"]:
    for f in ["rms_db", "floor_ratio", "sh_harsh"]:
        FAMMED[("hstr", f, suf)] = med("hstr", f, suf)

# census detune outliers (cents) as printed in census.md
DETUNE = {"widestab": 23.4, "supersaw": 18, "lofistab": 16,
          "velvetstab": 14, "frenchfilter": 14, "polystab": 13}
DRIFT_HI = {"lofisq": 1.0, "lofistab": 1.0, "tapekeys": 1.0,
            "warmbrass": 0.9, "velvetstab": 0.8, "ridestab": 0.8,
            "fatsoft": 0.7}
DX = {"dxclav", "dxclav3", "dxbrass", "dxtrumpet", "dxstrings",
      "dxfullstr", "dxhammond", "dxepiano"}
STABROLE = lambda i: "stab" in i
BRASSROLE = {"warmbrass", "softhorns", "hornens", "dxtrumpet",
             "dxbrass", "p5brass", "obbrass"}

V = {}   # (part,id) -> {criterion: (verdict, evidence, etype, mode)}

def put(part, pid, crit, *args):
    cell = args[0] if len(args) == 1 else args
    V.setdefault((part, pid), {})[crit] = (
        cell[0], cell[1], cell[2], cell[3] if len(cell) > 3 else None)

def loud(part, pid, r, famkey, iqr=None):
    dev = r["rms_db"] - famkey
    outl = iqr is not None and abs(dev) > 1.5 * iqr
    if dev <= -5 or (dev <= -2 and outl):
        mode = "buried" if dev <= -5 else None
        return ("FLAG", f"rms {r['rms_db']:.1f} dB, {dev:+.1f} vs family median (§5: outlier + ≥2 dB materiality)", "M", mode)
    if dev >= 5 or (dev >= 2 and outl):
        mode = "presence bought with level" if dev >= 5 else None
        return ("FLAG", f"rms {r['rms_db']:.1f} dB, {dev:+.1f} vs family median (§5: outlier + ≥2 dB materiality)", "M", mode)
    return ("PASS", f"rms {r['rms_db']:.1f} dB ({dev:+.1f})", "M", None)

def fam_iqr(part, suffix=None):
    vals = [r["rms_db"] for (p, _), d in rows.items() if p == part
            for s, r in d.items() if suffix is None or s == suffix]
    if not vals: vals = [r["rms_db"] for (p, _), d in rows.items() if p == part for r in d.values()]
    q = statistics.quantiles(vals, n=4)
    return q[2] - q[0]

def hyg(r):
    if r["clip_frac"] > 0: return ("FAIL", f"clip_frac {r['clip_frac']}", "M", "clipping")
    if abs(r["dc"]) > 0.005: return ("FLAG", f"dc {r['dc']:.4f}", "M", None)
    return ("PASS", f"clip 0, |dc| {abs(r['dc']):.4f}", "M", None)

def stereo(r):
    low_e = r["sh_low"] + r["sh_sub"]
    if r["mono_loss_db"] > 3.0:
        return ("FLAG", f"mono loss {r['mono_loss_db']:.1f} dB (§1.8/§3A: body disappears in the sum)", "M", "mono loss")
    if r["corr_low"] < 0.25 and r["mono_loss_db"] > 0.3 and low_e > 0.02:
        return ("FLAG", f"corr<150Hz {r['corr_low']:.2f} with mono loss {r['mono_loss_db']:.2f} dB (§1.8: low-end decorrelation with real mono consequence)", "M", "low-end decorrelation")
    return ("PASS", f"corr_low {r['corr_low']:.2f}, mono loss {r['mono_loss_db']:.2f} dB (§3A: broadband mono loss of 1–3 dB is stereo-width physics, not lost body)", "M", None)

SUSTAIN_BY_DESIGN = {"choir", "vibes", "rhodes"}
def wash(part, pid, r, famfloor):
    fr = r["floor_ratio"]
    if pid in SUSTAIN_BY_DESIGN and fr >= max(3 * famfloor, 0.08):
        return ("PASS", f"floor ratio {fr:.3f} — high, but sustained sound IS this instrument's §2 job (audit: character); not a smear verdict", "P", None)
    if pid == "vibra" and fr >= max(3 * famfloor, 0.08):
        return ("PASS", f"floor ratio {fr:.3f} — a vibraslap's decaying rattle is the whole instrument; one-shot accent, not a chord voice, so §1.9 chord-smear does not apply", "P", None)
    if fr >= max(3 * famfloor, 0.08):
        return ("FLAG", f"floor ratio {fr:.3f} vs family {famfloor:.3f} (§1.9 chord-change smear; in-phrase PROXY per §3A)", "P", "chord-change smear")
    return ("PASS", f"floor ratio {fr:.3f}", "P", None)

# ---------- metric-driven families ----------
for (part, pid), d in sorted(rows.items()):
    r = d.get("", d.get("__B"))
    if part == "hstr":
        ra, rb = d[""], d["__B"]
        put(part, pid, "LOUD", *loud(part, pid, rb, FAMMED[("hstr", "rms_db", "__B")], fam_iqr("hstr", "__B")) if abs(rb["rms_db"] - FAMMED[("hstr", "rms_db", "__B")]) >= abs(ra["rms_db"] - FAMMED[("hstr", "rms_db", "")]) else loud(part, pid, ra, FAMMED[("hstr", "rms_db", "")], fam_iqr("hstr", "")))
        # F0
        put(part, pid, "F0", ("PASS", f"f0prom {ra['f0prom_db']:.0f}/{rb['f0prom_db']:.0f} dB (A/B)", "M", None))
        # HARS per phrase + register consistency
        ha, hb = ra["sh_harsh"], rb["sh_harsh"]
        if hb >= 0.5:
            note = " (§1.2: body effectively gone at register)" if pid == "pfmstr" else " — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary"
            put(part, pid, "HARS", ("FAIL" if pid == "pfmstr" else "FLAG",
                f"harsh share A {ha:.3f} → B {hb:.3f}{note}", "M", "register glass"))
        elif ha >= 0.15:
            put(part, pid, "HARS", ("FLAG", f"harsh share A {ha:.3f} (§1.2)", "M", None))
        else:
            put(part, pid, "HARS", ("PASS", f"harsh share A {ha:.3f} / B {hb:.3f}", "M", None))
        ratio = hb / ha if ha > 0 else 0
        swing = rb["rms_db"] - ra["rms_db"]
        if ratio >= 10:
            put(part, pid, "CONS", ("FLAG", f"harsh share ×{ratio:.1f} low→high phrase — beyond even the family's own ×5 register pattern (§1.10)", "M", "register glass"))
        elif abs(swing) >= 6:
            put(part, pid, "CONS", ("FLAG", f"level swing {swing:+.1f} dB between stab and line phrases (§1.10 phrase-role mismatch)", "M", "phrase-role mismatch"))
        else:
            put(part, pid, "CONS", ("PASS", f"harsh ×{ratio:.1f}, level swing {swing:+.1f} dB across phrases", "M", None))
        put(part, pid, "STER", *stereo(rb))
        put(part, pid, "WASH", *wash(part, pid, ra, FAMMED[("hstr", "floor_ratio", "")]))
        put(part, pid, "HYG", *hyg(ra))
        continue
    # single-phrase families
    put(part, pid, "LOUD", *loud(part, pid, r, FAMMED[(part, "rms_db")], fam_iqr(part)))
    put(part, pid, "HYG", *hyg(r))
    put(part, pid, "STER", *stereo(r))
    put(part, pid, "WASH", *wash(part, pid, r, FAMMED[(part, "floor_ratio")]))
    if part == "bass":
        f0 = []
        if r["f0prom_db"] < 12: f0.append(f"f0 prominence {r['f0prom_db']:.1f} dB (family min zone)")
        if r["sh_low"] < 0.05: f0.append(f"60–120 Hz share {r['sh_low']:.3f} vs §2 'strong f0' (family median 0.29)")
        if f0:
            note = " — f0 present but weak (§1.1; §6 'thin / no weight')"
            if pid == "slap": note = " — slap character is bright by §2 choice; f0 prominence is the family minimum, watch only"
            put(part, pid, "F0", ("FLAG", "; ".join(f0) + note, "M", "thin / no weight"))
        else: put(part, pid, "F0", ("PASS", f"f0prom {r['f0prom_db']:.1f} dB, low share {r['sh_low']:.2f}", "M", None))
        if r["sh_sub"] >= 0.10:
            put(part, pid, "SUB", ("FLAG", f"sub (20–60 Hz) share {r['sh_sub']:.3f} vs family median 0.002 (§2 flag: sub energy below the musical note — sub-osc design, watch)", "M", "sub rumble risk"))
    if part == "lead":
        if r["sh_lomid"] < 0.02:
            put(part, pid, "F0", ("FLAG", f"low-mid share {r['sh_lomid']:.4f} — no body under the f0 (§1.1/§2 lead job)", "M", "no body"))
        else:
            put(part, pid, "F0", ("PASS", f"f0prom {r['f0prom_db']:.0f} dB, low-mid {r['sh_lomid']:.2f}", "M", None))
    if part == "perc" and pid in {"snaps", "gclaps", "claves", "vibra", "whistle", "cabasa", "tamb"}:
        put(part, pid, "HARS", ("PASS", f"harsh share {r['sh_harsh']:.3f} — noise/pitched-click instrument: the 2–5 kHz band is its body (§2); the raw-hiss criterion needs per-voice band data (see gaps)", "M", None))
    elif part in ("lead", "keys", "perc"):
        h = r["sh_harsh"]
        if h >= 0.30: put(part, pid, "HARS", ("FLAG", f"harsh share {h:.3f} — 2–5 kHz dominates (§1.2; §6 'tiring over a loop')", "M", "tiring / harsh"))
        elif h >= 0.15: put(part, pid, "HARS", ("FLAG", f"harsh share {h:.3f} (§1.2; §6 'tiring over a loop')", "M", "tiring / harsh"))
        elif h >= 0.10: put(part, pid, "HARS", ("PASS", f"harsh share {h:.3f} — elevated but under the §1.2 dominance line; audit's family-relative flag is a median artefact for this patch's documented band (see family summary)", "M", None))
        else: put(part, pid, "HARS", ("PASS", f"harsh share {h:.3f}", "M", None))

# ---------- HOOK2 census (lead family + 6 unrendered) ----------
for pid, P in sorted(HOOK2.items()):
    part = "lead"
    a, rr = P.get("a"), P.get("r")
    if a is not None:
        if STABROLE(pid):
            v = ("FAIL", f"attack {a*1000:.0f} ms on a stab patch (§2A: stab = 0–10 ms kind; 50–200 ms = swell)", "P", "swell on a stab") if a >= 0.05 else ("PASS", f"attack {a*1000:.0f} ms (stab zone §3B)", "P", None)
        elif pid in BRASSROLE:
            zone = "swell zone (§2A/§3B: 50–200 ms)" if a >= 0.05 else "between the §3B zones (stab ≤10 ms; swell 50–200 ms)"
            v = ("FLAG", f"attack {a*1000:.0f} ms — {zone}; legitimate for a swell, fails if dealt as a stab", "P", "swell attack (role-dependent)") if a >= 0.025 else ("PASS", f"attack {a*1000:.0f} ms", "P", None)
        elif a >= 0.20:
            v = ("FLAG", f"attack {a*1000:.0f} ms on a hook patch (§1.3: cannot phrase at tempo)", "P", "slow attack")
        else:
            v = ("PASS", f"attack {a*1000:.0f} ms", "P", None)
        put(part, pid, "ATK", v)
    if rr is not None and rr >= 0.5:
        put(part, pid, "REL", ("FLAG", f"release {rr:.1f} s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo)", "P", "chord-change smear"))
    if "vel" in P:
        put(part, pid, "DYN", ("PASS", f"vel {P['vel']} present (parameter only — behaviour unmeasured, §1.5)", "P", None))
    elif pid in DX:
        put(part, pid, "DYN", ("PASS", "no HOOK2 vel field — DX-voice path handles velocity outside this table; not judgeable from census", "P", None))
    else:
        put(part, pid, "DYN", ("FLAG", "no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)", "P", None))
    dt = DETUNE.get(pid)
    if dt is not None:
        if dt > 20: put(part, pid, "TUNE", ("FLAG", f"layer detune {dt:.0f}¢ exceeds §3B's >20¢ 'washes chords' line (orientation)", "P", "detune wash"))
        elif dt >= 15: put(part, pid, "TUNE", ("FLAG", f"layer detune {dt:.0f}¢ — above §3B's 5–15¢ warmth band", "P", None))
        else: put(part, pid, "TUNE", ("PASS", f"layer detune {dt:.0f}¢ (inside §3B warmth band)", "P", None))
    if pid in DRIFT_HI:
        put(part, pid, "DRIFT", ("FLAG", f"drift {DRIFT_HI[pid]} = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)", "P", None))
    cho = P.get("cho")
    if cho is not None and cho >= 0.8:
        put(part, pid, "CHOR", ("FLAG", f"chorus {cho} (census max zone, median 0.3) (§1.8/§2: depth that can beat chords out of tune)", "P", None))

# ---------- STRP census (hstr attack) ----------
for pid, P in sorted(STRP.items()):
    a = P.get("a")
    if a is not None:
        if a >= 0.40: put("hstr", pid, "ATK", ("FLAG", f"STRP attack {a:.2f} s (§2 strings flag: attack so slow stabs can't stab)", "P", "slow stab attack"))
        else: put("hstr", pid, "ATK", ("PASS", f"STRP attack {a:.2f} s", "P", None))

# ---------- GTRP census (chank ring) ----------
for pid, P in sorted(GTRP.items()):
    g = P.get("g", {}) if isinstance(P, dict) else {}
    ring = g.get("ring"); mute = g.get("mute")
    if mute is not None:
        if mute >= 0.10: put("chank", pid, "MUTE", ("FLAG", f"muted-stroke time {mute*1000:.0f} ms (§6: mute release in the hundreds of ms blurs the grid)", "P", "blurs the grid"))
        else: put("chank", pid, "MUTE", ("PASS", f"muted-stroke time {mute*1000:.0f} ms (§2A: tens of ms)", "P", None))
    if ring is not None:
        if pid == "muted": put("chank", pid, "RING", ("PASS", f"muted ring {ring*1000:.0f} ms (§2A: muted stroke is tens of ms)", "P", None))
        elif ring >= 0.24: put("chank", pid, "RING", ("PASS", f"ring {ring*1000:.0f} ms (census outlier) — latent only: renders show no wash consequence (floor ≤0.029); per the yardstick the render wins, noted as a watch", "P", None))
        else: put("chank", pid, "RING", ("PASS", f"ring {ring*1000:.0f} ms", "P", None))

json.dump({f"{k[0]}/{k[1]}": v for k, v in V.items()},
          open(A / "assessment_rows.json", "w"), indent=1)

# ---------- markdown ----------
ORDER = ["LOUD", "F0", "HARS", "STER", "WASH", "CONS", "SUB",
         "ATK", "REL", "DYN", "TUNE", "DRIFT", "CHOR", "RING", "MUTE", "HYG"]
SYM = {"PASS": "✓", "FLAG": "⚑", "FAIL": "✗"}
out = []
allids = {}
for (p, pid) in rows: allids.setdefault(p, set()).add(pid)
allids["lead"] |= set(HOOK2)          # census-only lead patches too
allids["chank"] |= set(GTRP)
for part in ["bass", "keys", "lead", "hstr", "chank", "drums", "perc"]:
    ids = sorted(allids.get(part, set()))
    crits = [c for c in ORDER if any(c in V.get((part, i), {}) for i in ids)]
    out.append(f"### {part} — assessment table ({len(ids)} patches)\n")
    out.append("| patch | " + " | ".join(crits) + " |")
    out.append("|" + "---|" * (len(crits) + 1))
    for pid in ids:
        cells = []
        for c in crits:
            cell = V.get((part, pid), {}).get(c)
            cells.append(SYM[cell[0]] if cell else "–")
        out.append(f"| {pid} | " + " | ".join(cells) + " |")
    out.append("\nFlag details (every ⚑/✗ cell, with evidence):\n")
    for pid in ids:
        for c in crits:
            cell = V.get((part, pid), {}).get(c)
            if cell and cell[0] in ("FLAG", "FAIL"):
                mode = f" — §6 mode: *{cell[3]}*" if cell[3] else ""
                out.append(f"- **{pid}** {c} {SYM[cell[0]]} [{cell[2]}] {cell[1]}{mode}")
    out.append("")
open(A / "assessment_tables.md", "w").write("\n".join(out))

nflag = sum(1 for v in V.values() for c in v.values() if c[0] == "FLAG")
nfail = sum(1 for v in V.values() for c in v.values() if c[0] == "FAIL")
print(f"patches assessed: {len(V)}  FLAG cells: {nflag}  FAIL cells: {nfail}")
for k, v in V.items():
    for c, cell in v.items():
        if cell[0] == "FAIL": print("FAIL", k, c, cell[1][:110])
