/* SOUNDS: which sound a part uses (sndId, setSnd), how its settings reach the desk (applySounds, knobComp,
   partGain), and the amps, wah and echo that go with them. */
/* The v1.323-v1.763 hook polish passes (chorus/drift/vibrato for every synth hook, the v1.325 filter opening, Wim's
   1-5 runs v1.327-v1.330, the v1.545-v1.547 drive/envelope/reimagined patches, the v1.763 BRASS FIX) and the DX7
   base64 decode used to run here at load. SOUND BANKS stage 1 (2026-12-20) baked their result into the sound entries
   (44f-entries.js; tools/sound-bank/bake.mjs is the record, the code is in git before beta v1.993). Only the passes
   tied to live A/B flags stay below: the patch-cut fixes, the hook rule's x0.7 and THICK. */
const hkMap = id => HOOK_DROPPED[id] || (HOOK2[id] ? id : HOOK_DROPPED[HOOK_MAP[id]] || HOOK_MAP[id] || 'minilead');
Object.keys(HOOK2).forEach(k => {
  LPMUL.lead[k] = Math.min(5.5, HOOK2[k].lp * 1.4);
});
/* ---------- PATCH CUTOFF FIXES (2026-12-16) ----------
   Wim's feeling ("the synths have a too high filter cutoff preset") was checked three ways —
   THEORY / COMPARE / PEAKS (workspace dasco-cutoff-check): the system is honest, five patches
   deviate from the real devices they imitate, and one mechanism (the v1.325 opening, left
   unclosed on two held-note patches) holds attack peaks open far too long. Wim approved the
   four fixes below ("Ok do the proposed patch fixes", 2026-12-16). Each fix sat behind its
   own *_OLD flag so TODAY could A/B it by ear; a flag flip lands through patchCutSync(), which
   rewrites the values below, re-posts the patch table to the worklet (miCfg) and re-sets the
   lead bus. Nothing else moves: the v1.325 pass and its other 22 carriers keep their values,
   and the brass/stab attack peaks — the era's own signature, to the hardware's own ceiling —
   are untouched. CLEANUP STAGE 2 (2026-12-20): Wim rated all four items on 2026-12-17, so three
   flags are folded — VOXCUT_OLD and DWELL_OLD deleted with the OLD (as-shipped) values kept,
   HPIANO_OLD deleted with the fix kept; only DXSTR_OLD remains, its item still open. The tables
   below now hold only the values that can still change. */
const PATCHCUT_NEW = {
    /* 1) VOX + TALKBOX INTO THE FAMILY — REJECTED by Wim's ear (2026-12-17, blind, STRONG: the old
       open filters stay). The fix's values (voxsynth 2970, talkbox 3392) are deleted with VOXCUT_OLD
       in CLEANUP STAGE 2; the shipped values live in PATCHCUT_OLD below, now the only values. */
    /* 2) FM STRINGS AT THE STRINGS' OWN CEILING (DXSTR_OLD): no voice filter by design (the DX7
       has none either), so the bus is the patch's only filter. v1.328 raised lp to 5.5 — a bus of
       11 kHz, 2.3x the strings part's own twice-lowered 4.8 kHz cap, where the real string
       machines live under ~4-6 kHz. lp 1.7 -> LPMUL 2.38 -> bus 4760 Hz, these two patches only. */
    dxstrings: { lp: 1.7 },
    dxfullstr: { lp: 1.7 },
    /* 3) THE DWELLERS SETTLE — REJECTED by Wim's ear (2026-12-17, blind, STRONG: BREATH LEAD keeps
       its held peak). The fix's values (breathlead 3525 / fe 0.8, glowkeys 4700 / fe 0.7 — the halved
       v1.325 opening) are deleted with DWELL_OLD in CLEANUP STAGE 2; the shipped values live in
       PATCHCUT_OLD below, now the only values. */
    /* 4) HOUSE PIANO GETS ITS ENVELOPE (the fix HPIANO_OLD A/B'd; CLEANUP STAGE 2 folded the flag, the fix is the only path): the M1's Piano 16' acquits the brightness
       (VDF ~60/99, genuinely bright when hit) and convicts the fixity — the real cutoff is driven
       by a filter envelope and velocity, and this was the only hook patch whose filter never
       moved at all (fe 0). Now cut 2250 with fe 2 / fs 0.5: the attack peak lands exactly where
       the fixed filter sat (2250 x 2^2 = 9000 at C4, 11876 at C6) and settles to half of it in Hz
       (4500 at C4), with fd 0.5 so the brightness decays with the note, a little ahead of the
       patch's own 1 s amp decay — a piano's brightness leaves first. Nothing else about the
       patch changes: level, layers and the hollow notch stay as they were. */
    housepiano: { cut: 2250, fe: 2, fs: 0.5, fd: 0.5 }
  },
  PATCHCUT_OLD = {
    /* the values the load-time passes produce on v1.879. After CLEANUP STAGE 2 this table is the
       ONLY source for voxsynth / talkbox / breathlead / glowkeys (Wim kept the old sounds), and
       DXSTR_OLD's B side for the two FM strings patches. housepiano's old values are deleted with
       HPIANO_OLD: the fix in PATCHCUT_NEW is the only house piano. */
    voxsynth: { cut: 12150 },
    talkbox: { cut: 10125 },
    dxstrings: { lp: 5.5 },
    dxfullstr: { lp: 5.5 },
    breathlead: { cut: 4050, fe: 1 },
    glowkeys: { cut: 5400, fe: 0.9 }
  };
function patchCutApply(dxOld) {
  /* CLEANUP STAGE 2: vox/talkbox and breathlead/glowkeys always take the OLD table (Wim kept the
     old sounds), housepiano always takes the NEW table (the fix is kept); only the FM strings
     still switch, on DXSTR_OLD. */
  const T = [
    [true, ['voxsynth', 'talkbox']],
    [dxOld, ['dxstrings', 'dxfullstr']],
    [true, ['breathlead', 'glowkeys']],
    [false, ['housepiano']]
  ];
  for (const [old, ids] of T)
    for (const id of ids) {
      const P = HOOK2[id];
      if (!P) continue;
      Object.assign(P, (old ? PATCHCUT_OLD : PATCHCUT_NEW)[id]);
      LPMUL.lead[id] = Math.min(5.5, P.lp * 1.4);
    }
}
/* TODAY flips a flag, then calls this: the worklet gets the patch table again (miCfg posts hkP)
   and the lead bus is re-set for the sound playing now (fix 2 IS the bus) */
function patchCutSync() {
  patchCutApply(DXSTR_OLD);
  /* v1.918: the flip used to leave these patches' cuts without the hook rule's tad (HOOKCUT_MUL) until the
     next hookCutSync. The fresh values are the new base and the tad is put back at once, so a patch plays
     the same after a TODAY visit as after a reload. */
  if (typeof HOOKCUT_BASE !== 'undefined') {
    for (const id of Object.keys(PATCHCUT_NEW)) if (HOOK2[id] && isFinite(HOOK2[id].cut)) HOOKCUT_BASE[id] = HOOK2[id].cut;
    hookCutApply(typeof HOOKDOWN_OLD !== 'undefined' && HOOKDOWN_OLD);
  }
  /* the FM strings' bus (lp) is also an upgrade key: the upgrades Wim kept (THICK_WON), and all of them with
     THICK_ON, are laid back on top */
  if (typeof thickApply === 'function') thickApply(typeof THICK_ON !== 'undefined' && THICK_ON);
  try {
    miCfg();
  } catch (e) {
    quiet(e);
  }
  try {
    if (ctx) setLPF('lead');
  } catch (e) {
    quiet(e);
  }
}
/* v1.918 + CLEANUP STAGE 2: the load-time call applies Wim's 2026-12-17 picks, which are now the only
   values (see the tables above): the old open VOX SYNTH / TALK BOX and the old BREATH LEAD / GLOW KEYS,
   the FM strings ceiling and the house piano envelope on. The literal is DXSTR_OLD's shipped default
   (false — 47-groove.js, which declares it, loads after this file). */
patchCutApply(false);
/* WIM'S HOOK RULE, the filter half (2026-12-16; the register half is in
   42-voices.js, the design in 50h-hookpass.js): the hook patch's cutoff a
   tad lower, at the same time as the register rule (re-cut 2026-12-17:
   lines whose sounded peak crosses the gate deal an octave down). The tad is
   ×0.7 of each HOOK2 patch's post-polish cut — set against the ear test's
   judged steps (×0.5 on the warm frenchfilter, ×0.35 on glasskeys, whose
   darkness was that pair's pick; 0.7 is the modest accompaniment to the
   register move, and the ear pair judges it). The base is captured here,
   after the polish pass and the patch-cut fixes above, so a flag flip
   restores exactly. HOOKDOWN_OLD is declared in 50h-hookpass.js, which
   loads after this file — the load-time call passes the literal shipped
   default, exactly as patchCutApply does above. Known interaction: a
   mid-session patchCutSync() flip rewrites the eight PATCHCUT patches'
   cuts untadded; the next hookCutSync() (or a reload) re-applies the tad
   — the two levers own different facts and the last sync wins. */
const HOOKCUT_MUL = 0.7;
const HOOKCUT_BASE = {};
for (const id of Object.keys(HOOK2)) if (isFinite(HOOK2[id].cut)) HOOKCUT_BASE[id] = HOOK2[id].cut;
function hookCutApply(old) {
  for (const id of Object.keys(HOOKCUT_BASE)) HOOK2[id].cut = old ? HOOKCUT_BASE[id] : HOOKCUT_BASE[id] * HOOKCUT_MUL;
}
hookCutApply(false); /* the shipped default: the rule on (HOOKDOWN_OLD starts false) */
/* HOOK SOUNDS UPGRADED (behind THICK_ON, off by default; TODAY kind 'thick', one item per sound).
   tools/hook-params renders every hook patch from its parameters with the worklet in Node and measures it;
   docs/hook-patch-reference.md holds a real factory bank on the same ruler. The fifteen sounds that came out
   weakest each get new values here, checked on the same render before and after (cmp.py). Uncalibrated
   measurements: Wim's ear decides each one.
   v1.918 THIN (one undetuned voice, next to nothing above the 5th harmonic on a held note):
     fatsoft  one saw -> three saws 9 cents apart, filter base 702 -> 1429 Hz
     fmgrowl  FM index 0.9 -> 2.0, two carriers 7 cents apart
     fmwah    FM index 0.3 -> 1.2, two carriers 6 cents apart, a sine an octave under, filter sustain .25 -> .4
     fmsax    FM index 1.1 -> 1.7, two carriers 5 cents apart
   v1.919 THIN: lofisq  two squares 6 cents apart
   HARSH (2-5 kHz share of a held note; the research doc calls 15% dominance):
     steelpan   14.7% -> 6.1% (attack 29% -> 12%): FM index 0.9 -> 0.6, its envelope 1.8 -> 1.2, bus lp 4 -> 3
     dxstrings  18.5% -> 14.1%, dxfullstr 16.8% -> 12.2%: bus 4.8 -> 2.8 kHz, the bell partner an octave up
                becomes soft strings in unison (the DX voice has no filter of its own; the bus is the only lever)
     silkpoly   9.9% -> 6.4%: filter base 3400 -> 2429 Hz, bus lp 4.5 -> 3
     odyssey    9.3% -> 4.4%: resonance 0.34 -> 0.2 (the resonant peak sat at ~2.3 kHz on every held note)
   BRASS THAT SNAPS (widest in the first 30 ms at 13-19 harmonics, closed within ~0.3 s; the factory-bank
   median brass rises for ~100 ms, peaks near 6 and closes over seconds):
     obbrass, hornens, softhorns: a slower filter attack (.09/.07/.09), a peak near 10 harmonics instead of
     17-24, a slow close (fd 1.2/1.0/1.0), held at ~4-4.7 harmonics instead of 6.6-7.1
   LEVEL (voice level against the median of the dealt sounds): ridestab -6.3 dB -> -1.8, velvetstab -3.8 -> -1.2
     (velvetstab also tracks the keyboard more, kt .4 -> .55: its top octave lost its harmonics)
   Every other change is level-matched to the old patch within 0.4 dB at the start of the note on the render.
   cut is the base BEFORE the hook rule's x0.7 (HOOKCUT_BASE); partner is the LEAD_PARTNER entry. */
const THICK_NEW = {
    fatsoft: { L: [{ w: 'saw', u: 3, det: 9, g: 0.7 }, { w: 'sin', o: -12, g: 0.4 }], cut: 1000 / HOOKCUT_MUL, out: 0.64 },
    fmgrowl: { L: [{ w: 'fm', fr: 1, fi: 2.0, fie: 0.6, u: 2, det: 7, g: 0.8 }, { w: 'sin', o: -12, g: 0.3 }], out: 0.56 },
    fmwah: { L: [{ w: 'fm', fr: 1, fi: 1.2, fie: 2.4, u: 2, det: 6, g: 0.8 }, { w: 'sin', o: -12, g: 0.22 }], fs: 0.4, out: 0.42 },
    fmsax: { L: [{ w: 'fm', fr: 1, fi: 1.7, fie: 0.8, u: 2, det: 5, g: 0.85 }, { w: 'noise', g: 0.05 }], out: 0.56 },
    lofisq: { L: [{ w: 'sq', pw: 0.35, u: 2, det: 6, g: 0.6 }, { w: 'tri', o: -12, g: 0.4 }], out: 0.373 * 1.05 },
    steelpan: { L: [{ w: 'fm', fr: 3.03, fi: 0.6, fie: 1.2, g: 0.7 }, { w: 'sin', o: 12, g: 0.22 }], lp: 3, out: 0.82 * 0.94 },
    dxstrings: { lp: 1.0, partner: ['pStr', 0, 0.15], out: 0.75 * 1.03 },
    dxfullstr: { lp: 1.0, partner: ['pStr', 0, 0.15], out: 0.291 * 1.04 },
    silkpoly: { cut: 1700 / HOOKCUT_MUL, lp: 3 },
    odyssey: { res: 0.2, out: 0.581 * 0.91 },
    obbrass: { cut: 900 / HOOKCUT_MUL, fe: 2.0, fa: 0.09, fd: 1.2 },
    softhorns: { cut: 950 / HOOKCUT_MUL, fe: 1.8, fa: 0.09, fd: 1.0 },
    ridestab: { out: 1.1 },
    velvetstab: { kt: 0.55, out: 0.8 }
  },
  THICK_OLD = {};
/* WIM'S PICKS (blind, TODAY 2026-12-18, docs/listening/today-2026-12-18-v1.922-sounds.txt): these upgrades won
   and are the shipped patch now, with the flag off too. Kept as shipped: lofisq, odyssey and obbrass (the old
   sound won), fatsoft and silkpoly (heard the same). Rated 2026-12-18 on v1.928
   (docs/listening/today-2026-12-18-v1.928-part-spread.txt): softhorns (swells) and velvetstab (louder, open on top)
   won and ship; ridestab stays as shipped. */
const THICK_WON = new Set(['fmgrowl', 'fmwah', 'fmsax', 'steelpan', 'dxstrings', 'dxfullstr', 'softhorns', 'velvetstab']);
const thickCopy = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
for (const id of Object.keys(THICK_NEW)) {
  /* the shipped patch as the load-time passes left it, for exactly the keys the upgrade touches */
  const P = HOOK2[id],
    O = (THICK_OLD[id] = {});
  for (const k of Object.keys(THICK_NEW[id]))
    O[k] = k === 'cut' ? HOOKCUT_BASE[id] : k === 'partner' ? thickCopy(LEAD_PARTNER[id]) : thickCopy(P[k]);
}
function thickApply(on, boot) {
  for (const id of Object.keys(THICK_NEW)) {
    /* DXSTR_OLD (the FM strings' old 11 kHz bus, a parked TODAY item) still reaches the old FM strings: with the
       upgrades off, the FM strings are left as patchCutApply set them */
    if (!on && !boot && DXSTR_OLD && (id === 'dxstrings' || id === 'dxfullstr')) continue;
    const v = (on || THICK_WON.has(id) ? THICK_NEW : THICK_OLD)[id],
      P = HOOK2[id];
    for (const k of Object.keys(v)) {
      if (k === 'cut') HOOKCUT_BASE[id] = v.cut;
      else if (k === 'partner') {
        /* the entry holds what plays (SOUND BANKS): its partner and the view change together */
        if (v.partner) LEAD_PARTNER[id] = SND[id].partner = thickCopy(v.partner);
        else delete LEAD_PARTNER[id], delete SND[id].partner;
      } else if (v[k] === undefined) delete P[k];
      else P[k] = thickCopy(v[k]);
    }
    if ('lp' in v) LPMUL.lead[id] = Math.min(5.5, P.lp * 1.4);
  }
  /* at boot HOOKDOWN_OLD (a later file) is not declared yet: typeof would throw on it; the rule starts on */
  hookCutApply(boot ? false : typeof HOOKDOWN_OLD !== 'undefined' && HOOKDOWN_OLD);
}
/* at load: the upgrades Wim kept are the shipped patches (THICK_OLD above still holds the values before) */
thickApply(false, true);
/* a flag flip lands through here, like patchCutSync: the worklet gets the patch table again and the lead bus
   is re-set for the sound playing now (three upgrades move the bus) */
function thickSync() {
  thickApply(typeof THICK_ON !== 'undefined' && THICK_ON);
  try {
    miCfg();
  } catch (e) {
    quiet(e);
  }
  try {
    if (ctx) setLPF('lead');
  } catch (e) {
    quiet(e);
  }
}
/* HOOK MOVE (Wim, 2026-12-30: "1", then "I dont want to use more phone resources"): gentle movement on eight held hook sounds that stood still while a
   note held. Only numbers the voice already works out: f / r = the filter breathes f octaves up and down at r Hz (P.jl, worked out once per 16
   samples; on the clock, so short notes each catch another point of it), pwm = a square that stood still changes its width (the width was already
   worked out every sample, with an amount of 0). No extra layer, voice or effect: tools/hook-params/perf-move.mjs measures it.
   HKMOVE_OFF = the sounds as they were (TODAY kind 'hkmove', live). */
let HKMOVE_OFF = false;
const HKMOVE = {
  silkpoly: { f: 0.4, r: 0.31 },
  solinalead: { f: 0.4, r: 0.24 },
  samplerpoly: { f: 0.4, r: 0.22, pwm: { 2: 0.14 } },
  supersaw: { f: 0.45, r: 0.27 },
  fatsoft: { f: 0.45, r: 0.33 },
  softhorns: { f: 0.3, r: 0.4 },
  odyssey: { f: 0.4, r: 0.36, pwm: { 1: 0.12 } },
  hornens: { f: 0.25, r: 0.3, pwm: { 0: 0.07, 2: 0.1 } }
};
function hkMoveApply() {
  for (const [k, m] of Object.entries(HKMOVE)) {
    const P = HOOK2[k];
    if (!P) continue;
    if (HKMOVE_OFF) delete P.jl;
    else P.jl = { r: m.r, f: m.f, w: 'tri' };
    for (const i in m.pwm || {}) if (HKMOVE_OFF) delete P.L[i].pwm; else P.L[i].pwm = m.pwm[i];
  }
}
hkMoveApply();
function hkMoveSync() {
  hkMoveApply();
  try {
    miCfg();
  } catch (e) {
    quiet(e);
  }
}
/* chorus, plate and LAYER for the hook sound playing now */
const JUNO_CHO = { 1: [0.4, 1], 2: [0.6, 1.45], 3: [8, 0.2] };
function hookFx() {
  const P = HOOK2[hookTone()];
  if (!P || !ctx) return;
  const t = ctx.currentTime;
  if (M.hkCho) {
    const v = kn('lead', 'chorus', P.cho) * 0.55;
    fxGateSet('hkCho', v, t, 0.05);
    M.hkCho.gain.setTargetAtTime(v, t, 0.05);
  }
  /* v1.807 PERFORMANCE LAYER (bench B3, Wim-approved): on full/brass profiles
     the hook chorus runs slower (0.3 Hz) and wider (x1.6 sweep), and the FM
     TRUMPET's plate send is 0.40 instead of its written 0.25. A line/organ/off
     sound keeps the written values exactly. */
  if (M.hkChoLfo) {
    const prof = PERF_PROF[hookTone()];
    const wide = prof === 'full' || prof === 'brass';
    /* JUNO LANE (2026-12-20): a sound with chm picks the Juno's chorus button: 1 = I (0.4 Hz), 2 = II (0.6 Hz, deeper),
       3 = I+II (a fast shallow shimmer). Rates of I and II as published for the Juno-60; the depths are by ear. */
    const JC = P.chm ? JUNO_CHO[P.chm] : null;
    M.hkChoLfo.frequency.setTargetAtTime(JC ? JC[0] : wide ? 0.3 : 0.5, t, 0.05);
    (M.hkChoSw || []).forEach(([g, sg]) => g.gain.setTargetAtTime(0.0017 * sg * (JC ? JC[1] : wide ? 1.6 : 1), t, 0.05));
  }
  if (M.hkPl) M.hkPl.gain.setTargetAtTime((hookTone() === 'dxtrumpet' ? 0.4 : P.pl) * 0.5, t, 0.05);
  miPost({
    ev: 'cfg',
    hkLayer: kn('lead', 'layer', 1),
    hkMod: { cut: (S.hkOpen || 1) * fladMul() /* FILTER MOVES THE LADDER */, fe: kn('lead', 'wow', 0.5) * 2, drv: 0, gl: Math.pow(kn('lead', 'glide', HOOK_GLIDE[hookRole()] || 0), 1.5) * 0.3, att: kn('lead', 'att', 0), dec: decAmt('lead'), rz: kn('lead', 'reso', 0) }
  });
  setLPF('lead');
  if (M.lpf && M.lpf.lead) M.lpf.lead.Q.setTargetAtTime(lpfQ('lead'), t, 0.03);
}
/* the strings' ATTACK (its left half), DECAY and CHORUS, in the voice engine (mi-worklet.js EMOD, ens2) */
function strFx() {
  if (!ctx) return;
  const c = kn('hstr', 'ens', 0.5);
  miPost({ ev: 'cfg', stMod: { att: Math.min(0, kn('hstr', 'att', 0)), dec: decAmt('hstr') }, ens2: [1.2 * c, 0.3 + 0.6 * c] });
}

/* v1.157 the GUIRO is gone (Wim): a saved groove that had it gets the cabasa */
const percKind = () => (S.percSnd === 'guiro' ? 'cabasa' : S.percSnd) || { disco: 'congas', space: '808', house: '727' }[S.era];
const gtrKind = () => S.gtrSnd || 'strat';
const strKind = () => S.strSnd || { disco: 'philly', space: 'juno', house: 'solina' }[S.era];
function sndId(p) {
  return p === 'drums'
    ? kitName()
    : p === 'perc'
      ? percKind()
      : p === 'bass'
        ? bassTone()
        : p === 'chank'
          ? gtrKind()
          : p === 'keys'
            ? keysKind()
            : p === 'lead'
              ? hookTone()
              : strKind();
}
const sndName = p => {
  const e = SOUNDS[p].find(x => x[0] === sndId(p));
  if (!e && p === 'hstr' && typeof STR_HOOK !== 'undefined') {
    const h = Object.values(STR_HOOK).find(x => x.snd === sndId(p)); /* a seat's sound, not in the list */
    if (h) return h.sndN;
  }
  if (!e && p === 'lead' && HOOK2[sndId(p)]) return HOOK2[sndId(p)].n; /* a BANK B sound (LOAD BANK) is not in the list */
  return e ? e[1] : sndId(p);
};
function setSnd(p, id) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  if (typeof vlTouch === 'function') vlTouch(p); /* STAGE 1: a sound picked on a focused B layer makes B MINE */
  if (p === 'drums') {
    S.kit = id;
    if (ctx) OFFCTX ? kit() : kitSoon();
  } else if (p === 'perc') S.percSnd = id;
  else if (p === 'bass') S.bassTone = id;
  else if (p === 'chank') S.gtrSnd = id;
  else if (p === 'keys') {
    const was = keysKind();
    S.keysSound = id;
    if (SUSTAIN.has(was) !== SUSTAIN.has(id) && !S.players.keys.kept) regen('keys');
  } else if (p === 'lead') S.hookTone = id;
  else S.strSnd = id;
  applySounds();
}
const SUSTAIN = new Set(sndList('keys', 'sus'));

/* ---------- guitar rigs: string brightness and damping, ring and mute lengths, pickup EQ, effects ---------- */
const gtrP = () => GTRP[gtrKind()] || GTRP.strat;
/* v1.0 WARMTH after the spectrogram check against a real guitar: hp = low-cut factor, pk = presence peak (dB), b = string brightness, pick = click, pu = pickup comb, sus = string sustain */
/* PICK MODEL (Rings plucker + Elements plectrum, in mi-worklet.js): pos = where the pick lands (0 = at the bridge, thin and twangy; .5 = warm and round;
   0 switches back to the old noise-burst pluck), pnz = how much pick scrape sits next to the pluck, pgain = pluck level (matched to the old pluck). A rig can set its own g.pos */
const GW = {
  hp: 0.55,
  pk: -2.5,
  b: 0.4,
  mb: 0.75,
  damp: 0.77,
  st: 0.55,
  pick: 0.6,
  pu: 0.65,
  sus: 0.9,
  pos: 0.2,
  pnz: 0.25,
  pgain: 0.42,
  /* funk pass: ghost = how often the hand brushes the strings between strokes (0 = never), body = full chords catch a 4th lower string (0 = off), bend = hard-picked strings start a touch sharp, tune = strings a few cents out with each other */ ghost: 0.3,
  body: 1,
  bend: 1,
  tune: 1
};
/* dirt pass: measured, the amp stage was running so quietly that it never bent the sound at all (peaks at a third of full level, the body ten times lower).
   pre is now about 3x higher: loud strokes and full chords break up a little, quiet scratches stay clean. out re-matched by measurement. Scooped less = more body */
/* v1.0 AMP: CLEAN DESK (the sound so far), JAZZ CHORUS (glassy, chorus built in), TWEED (warm and a little dirty). out = level trim so all three sit the same */
const GTR_AMPS = {
  desk: { n: 'AMP: CLEAN DESK', pre: 6.5, scoop: -1.5, pres: 3, lp: 5200, out: 0.23 },
  jc: { n: 'AMP: JAZZ CHORUS', pre: 4, scoop: -3, pres: 4.5, lp: 6800, out: 0.38 },
  tweed: { n: 'AMP: TWEED', pre: 34, scoop: 2.5, pres: 2, lp: 4200, out: 0.101, curve: 'tube' },
  /* v1.121 TUBE CRUNCH (Wim: the guitar sounded too clean): a valve stage pushed into a lopsided curve (more even harmonics,
     the loud strokes crunch, soft scratches stay clean) into a 12-inch cabinet: a steep roll-off above ~4.5 kHz takes the fizz away */
  tube: { n: 'AMP: TUBE CRUNCH', pre: 28, scoop: 0.5, pres: 3.5, lp: 4600, lp2: 5200, out: 0.14, curve: 'tube' }
};
/* the amp: the one you picked, else the card's own (clean jazz and chorus cards a JAZZ CHORUS, the rest TUBE CRUNCH) */
/* v1.161 Wim: "all guitar sounds too much alike, too clean". Each guitar sound now has its own amp: crunchy valve for the strat sounds,
   a breaking-up tweed for the tele and envelope sounds, the jazz chorus only for the clean jazz/chorus/12-string ones, and the amps hit harder */
const GTR_AMP_RIG = sndView('chank', 'amp');
const gtrAmp = () => GTR_AMPS[S.gtrAmp] || GTR_AMPS[GTR_AMP_RIG[S.gtrSnd || ''] || 'tube'];
let gtrTubeCurve = null;
function gtrCurve(kind) {
  if (kind !== 'tube') return M.gCurveSoft;
  if (!gtrTubeCurve) {
    const c = new Float32Array(2048),
      b = 0.18,
      f = x => (x >= 0 ? Math.tanh(2.6 * x) : Math.tanh(1.6 * x) * 0.92);
    let mx = 0;
    for (let i = 0; i < 2048; i++) {
      const x = i / 1023.5 - 1;
      c[i] = f(x + b) - f(b);
      mx = Math.max(mx, Math.abs(c[i]));
    }
    for (let i = 0; i < 2048; i++) c[i] /= mx;
    gtrTubeCurve = c;
  }
  return gtrTubeCurve;
}
/* v1.0 WAH knob: off, SWEEP (slow wah, more as you turn), SYNC (opens and closes with every stroke: wakka-wakka) */
/* UI audit Phase 3 (2026-12-21): the one knob is two controls now — the sweep amount (store
   'wah', 0..1) and a SYNC switch (store 'wahsync'). Old grooves are mapped on load (knobV2 in
   46f-grooves.js); these readers also read an un-mapped store exactly as the old knob played
   it (past 55% of the old turn = sync at full sweep, below it the sweep was value / 0.55) */
const wahSync = () => {
  const s = kn('chank', 'wahsync', null);
  return s != null ? !!s : kn('chank', 'wah', 0) > 0.55;
};
const wahSweep = () => {
  const s = kn('chank', 'wahsync', null),
    w = kn('chank', 'wah', 0);
  return s != null ? w : w > 0.55 ? 1 : Math.min(1, w / 0.55);
};
const wahMode = () => {
  if (S.wah) return 'step';
  if (gtrP().wah) return gtrP().wah;
  if (wahSync()) return 'sync';
  /* the off gate: on a mapped store the sweep itself (the knob's own 'off' band), on an
     un-mapped one the raw value, exactly where the old knob switched off (0.04) */
  const gate = kn('chank', 'wahsync', null) != null ? wahSweep() : kn('chank', 'wah', 0);
  return gate > 0.04 ? 'step' : null;
};
const wahAmt = () => (S.wah || gtrP().wah ? 1 : wahSync() ? 1 : Math.min(1, wahSweep()));
const gPickV = () => kn('chank', 'pick', kn('chank', 'bright', 0.5));

/* v1.0 LEVELS: every strings sound is matched per kind of move (dB, measured in the browser on the strings channel): sw = swells, li = lines, hi = hits and stabs */
/* v1.479 re-matched per path (each sound alone on the same line / offbeat-hit / swell pattern, set toward the middle of
   that path; at most 4 dB a step). ORCH HIT's hits stay low on purpose; CELESTA and MARIMBA swells measured silent, left */
const STR_LV = sndView('hstr', 'lv');
const strLv = k => Math.pow(10, ((STR_LV[strKind()] || {})[k] || 0) / 20);
/* swell chords sit a little higher than before (less low-mid mud) */
const strSwellNotes = ci => strSpread(strSwellRaw(ci), ci); /* v1.721 no half steps inside the swell */
const strSwellRaw = ci => {
  const n = chordNotes(ci, 64).map(m => m + voiceOctChord()); /* STRINGS LOWER: chords keep their octave */
  const rootPc = (S.key + CH[ci].off) % 12;
  const g = chordNotes(ci, 64),
    tri = new Set(CH[ci].t.slice(0, 3).map(x => (S.key + CH[ci].off + x) % 12)),
    ok = n.filter(m => tri.has(((m % 12) + 12) % 12) || (!g.some(q => Math.abs(m - q) === 1) && [1, 11].includes((((m % 12) + 12) % 12 - rootPc + 12) % 12) === false));
  return ok.length >= 2 ? ok : n;
}; /* v1.483 OCTAVE moves the swells too */
/* v1.758 the zero-overhead quality pass is IN: Wim's PATCH PREVIEW stars (v1.756, 11/11 for the B side)
   promoted the v1.751 B registrations into the STRP table above, and PATCH_B / STRP_B are gone.
   One step in this batch was never A/B'd: the solina ensemble depth. At ens [0.85, 0.85] the deep
   chorus modulation decorrelates the top octave into pitch-less wash — measured on a held swell,
   the 200-800 Hz fundamental band held only 41.7% of the energy (philly: 86.9%) while 2-6 kHz wash
   took 52.8%. The repair (ens [0.55, 0.45], hsP g 1.35 -> 1.1, TRIM solina up to philly's 3.2) is
   measured. */
const strP = () => STRP[strKind()] || STRP.solina;
/* the hook half of the same pass, promoted in v1.758: every HOOK2 patch was rendered on the same hook
   line and ranked by its 5-10 kHz share; the six harshest non-DX patches (synclead, widestab,
   frenchfilter, minilead, odyssey, nupluck) got one shared softening recipe on their own runtime
   values (cut x0.78, res x0.75, drv x0.8, filter env -0.3). In the preview ppHookB applied the
   factors live; now the results are baked into the patches' own last-writer lines (the v1.547 hkSet
   definitions, minilead's definition + v1.330 hkSet), so the runtime values are exactly what Wim
   rated. The two measured DX candidates (dxclav3, dxclav) stay out: their only values-only lever is
   the part filter multiplier, and it measured worse (5-10 kHz share flat or up, centroid up at x0.8
   and x0.65) — FM brightness lives in the harmonics, not behind that filter. Dropped at the gate. */

/* v1.129 LEVEL-MATCHED KNOBS: turning a sound knob changes the character, not the loudness (louder always sounds better and fools the ear).
   Measured: guitar DOUBLE +3.7 dB and PICK +4.7 dB over their travel, chords ATTACK up to -16 dB at a big swell, hook WOW -7.5 dB */
function knobComp(p) {
  if (p === 'chank') {
    const db = kn('chank', 'dbl', gtrP().dbl ?? 0.35),
      pk = kn('chank', 'pick', kn('chank', 'bright', 0.5));
    return -10 * Math.log10((1 + 1.4 * db) / (1 + 1.4 * 0.35)) - (pk - 0.5) * 4.7;
  }
  if (p === 'keys' || p === 'hstr') {
    const a = kn(p, 'att', 0);
    return a < 0.04 ? 0 : (p === 'keys' ? 9 : 4) * a * a;
  }
  if (p === 'lead') return (kn('lead', 'wow', 0.5) - 0.5) * 3.5;
  return 0;
}
/* v1.323 the contrast partners changed how loud some hook sounds came out (measured on the same riff, before vs after): put back
   to where Wim set them. Each hook sound's trim (with its old TRIM.lead share and the TAL upgrades' copy of their old sound's
   trim) is on its entry now (44f-entries.js trim); LEAD_TRIM_323 is the view. */
/* WRITES ITS OWN ANSWER (21d-hook-gram-live.js) takes the hook's place in its gaps, so its voices stand level with a hook: measured while they
   play, 2026-12-24, they sat 13 to 17 dB under the drums (a hook 4). Only for this card: the same voices on other cards stay */
const GRAM_UP = { pgtrlick: 6, parpsyn: 9, porgstab: 13 };
const gramUp = () => (!GRAMANS_THIN && S.players.hstr && (S.players.hstr.spec || {}).fromHook === 'gram' ? GRAM_UP[sndId('hstr')] || 0 : 0);
const partGain = p =>
  M.BG[p] *
  Math.pow(10, (((TRIM[p] || {})[sndId(p)] || 0) + (p === 'lead' ? LEAD_TRIM_323[sndId(p)] || 0 : 0) + kn(p, 'db', 0) + knobComp(p) + (p === 'lead' ? -3 : 0) + (p === 'keys' && !KEYSDB_OLD ? KEYS_UP_DB : 0) + ((LAYER_LEVEL[p] || {})[p === 'perc' ? percKind() : sndId(p)] || 0) + (p === 'lead' ? HOOK_UP_DB : 0) + (p === 'hstr' ? gramUp() : 0)) / 20);
/* v1.783 PATCH FIX LANE (the 2026-12-13 patch audit, docs/patch-assessment.md): the fixes were judged by Wim
   in blind A/B (2026-12-13) and v1.786 baked the decided values into the patches themselves — HOOK2
   (dxclav/dxclav3 rg+rc, synclead sy/sye, the wash trio r/cho/pl), TRIM (keys pad/strings, perc triangle)
   and the worklet (LEADP bfm/pfmstr, the strings register slope hsReg). The FIXSET A/B scaffolding is gone. */
/* push the current presets into the audio graph and the engine */
/* v1.1 by ear: the guitar sat too far back (+2.5 dB on every guitar sound), some strings were in your face (all -1.5 dB, the brightest another -1 dB, the harp -5 dB, a softer body EQ) */
/* the strings' wooden body: on for the orchestral strings, flat for the string machines and synths */
const STR_BODY = sndList('hstr', 'body');
function strBody() {
  if (!M.hsBody) return;
  const on = STR_BODY.includes(sndId('hstr')),
    t = ctx.currentTime;
  [2, -1.5, 1, -3].forEach((g, i) => M.hsBody[i].gain.setTargetAtTime(on ? g : 0, t, 0.05));
  /* v1.426 the body EQ is only in the path when it is used */
  if (M.hsBodyOn !== on) {
    M.hsBodyOn = on;
    try {
      if (on) {
        M.miHs.disconnect(M.hstr);
        M.hsBody[3].connect(M.hstr);
      } else {
        M.hsBody[3].disconnect();
        M.miHs.connect(M.hstr);
      }
    } catch (e) {
      quiet(e);
    }
  }
}
/* v1.115 HOOK ECHO BY ROLE: the hook's ping-pong echo follows what the hook does. Call-and-answer and long lines get a big dotted echo
   (the French-house trick that makes a short hook sound huge), stabs throw quarter notes, busy arps and riffs get less so they don't smear.
   [level x, left delay in beats, right delay in beats] */
const HOOK_ECHO = {
  CALL: [1.9, 0.75, 0.75],
  LINE: [1.5, 0.5, 0.75],
  MELODY: [1.25, 0.5, 0.75],
  STAB: [1.3, 1, 0.75],
  CHOP: [1.2, 0.5, 0.75],
  PIANO: [0.8, 0.5, 0.75],
  RIFF: [0.6, 0.5, 0.75],
  ARP: [0.45, 0.5, 0.75]
};
function hookEcho() {
  let h = null;
  try {
    h = hookOf(S.players && S.players.lead && S.players.lead.spec);
  } catch (e) {
    quiet(e);
  }
  const e = HOOK_ECHO[h && h.r] || [1, 0.5, 0.75];
  return e;
}
/* VA POLY IN TUNE (Wim 2026-12-19 on fresh f71, ITALO, keys VA POLY: "Keys sound wrong notes", on both sides of the item).
   Every keys note on f71 is a chord tone, but the VA POLY patch (mi-worklet.js LEADP.kvapoly) sets the Plaits VA's
   HARMONICS to .53, which is the second oscillator's detune: plDetune(.53) = +43.5 cents, close to a quarter tone, so every
   note sounds with a sour twin (the curve is steep there: .52 = 10 cents, .55 = 213). Now .521 = +12 cents, a normal analog
   detune. VAPOLY_OLD = as before; TODAY kind 'vapoly', live (a cfg override of the patch). */
let VAPOLY_OLD = false;
const vapolyP = () => ({ kvapoly: { h: VAPOLY_OLD ? 0.53 : 0.521 } });
function vapolySet(v) {
  VAPOLY_OLD = !v;
  if (MI) MI.port.postMessage({ ev: 'cfg', leadP: vapolyP() });
}
/* KEYS LOUDER (Wim 2026-12-19 21:56, after the chords batch 2 items: "keys too silent in the mix. Cant really judge
   anything"): the chords +4 dB on their channel (M.BG.keys 0.69 had come down 2.5 dB in v1.333/401, before KEYS UP moved
   them above the guitar and the glue added the band around them). KEYSDB_OLD = as before; TODAY kind 'keyslv', live. */
let KEYSDB_OLD = false;
const KEYS_UP_DB = 2; /* v1.979: Wim rated +4 vs before "in between the two" (keyslv-f57-french) */
function keysLvSet(v) {
  KEYSDB_OLD = !v;
  if (ctx && M.keys) M.keys.gain.setTargetAtTime(partGain('keys'), ctx.currentTime, 0.05);
}
/* the hook's echo sends now (a flag switch lands without a full applySounds) */
function hookEchoSet(t) {
  if (!ctx) return;
  t = t ?? ctx.currentTime;
  if (M.lPP) M.lPP.gain.setTargetAtTime(kn('lead', 'echo', 0.2) * 0.42 * hookEcho()[0], t, 0.05);
  if (M.leadEcho) M.leadEcho.gain.setTargetAtTime(ERA[S.era].le * 0.5, t, 0.05);
}
function lppTimes(t) {
  if (!M.lppL || !ctx) return;
  const e = hookEcho(),
    b = 60 / S.bpm;
  M.lppL.delayTime.setTargetAtTime(b * e[1], t || ctx.currentTime, 0.05);
  M.lppR.delayTime.setTargetAtTime(b * e[2], t || ctx.currentTime, 0.05);
}
function applySounds() {
  nightSync();
  prePlan(); /* v1.205 heavy: plan ahead first */
  try {
    applyTone('hstr');
  } catch (e) {
    quiet(e);
  }
  if (!ctx || !M.gHP) return;
  const t = ctx.currentTime,
    P = gtrP();
  if (M.lpf) PL.forEach(p => M.lpf[p] && M.lpf[p].Q.setTargetAtTime(lpfQ(p), t, 0.03)); /* v1.979 PEAK, per groove */
  hookFx();
  strBody();
  try {
    keysBodySet();
    setDrive('lead');
  } catch (e) {
    quiet(e);
  }
  /* v1.132 the drum SOUND knobs, after a groove loads or the audio restarts */
  if (M.drumPar) M.drumPar.gain.setTargetAtTime(kn('drums', 'punch', 0.42 / 0.9) * 0.9, t, 0.05);
  if (M.roomSend && kn('drums', 'room', null) != null) {
    M.roomBase0 = roomGain(kn('drums', 'room', 0.32));
    M.roomSend.gain.setTargetAtTime(M.roomBase0, t, 0.05);
  }
  if (M.lPP) M.lPP.gain.setTargetAtTime(kn('lead', 'echo', 0.2) * 0.42 * hookEcho()[0], t, 0.05);
  lppTimes(t);
  if (M.keysPh) {
    const v = { strings: 0.75, pad: 0.4, rhodes: 0.3, wurli: 0.25, fmep: 1, fmclav: 0.2 }[keysKind()] || 0;
    fxGateSet('keysPh', v, t, 0.05);
    M.keysPh.gain.setTargetAtTime(v, t, 0.05);
  }
  try {
    kfxApply(t); /* CHORDS stage D: AMP, echo, house piano compression, the phaser in tempo (50m-keys-fx.js) */
  } catch (e) {
    quiet(e);
  }
  PL.forEach(p => {
    M[p].gain.setTargetAtTime(partGain(p), t, 0.05);
    setLPF(p);
  });
  /* v1.0 WARMER: keep the strings' fundamental (low cut lower), a softer presence peak */ M.gHP.frequency.setTargetAtTime(
    P.hp * GW.hp,
    t,
    0.03
  );
  M.gPk.frequency.setTargetAtTime(P.pk[0], t, 0.03);
  M.gPk.gain.setTargetAtTime(P.pk[1] + GW.pk + (gPickV() - 0.5) * 14, t, 0.03);
  M.gLP.frequency.setTargetAtTime(P.lp, t, 0.03);
  {
    const pu0 = P.pu || [0.2, -0.35],
      pu = [pu0[0], pu0[1] * GW.pu],
      db = kn('chank', 'dbl', P.dbl ?? 0.22);
    if (M.gPuD) {
      M.gPuD.delayTime.setTargetAtTime(pu[0] / 1000, t, 0.02);
      M.gPuG.gain.setTargetAtTime(pu[1], t, 0.02);
    }
    if (M.gDblG) {
      M.gDblG.gain.setTargetAtTime(db, t, 0.05);
      fxGateSet('gDbl', db, t, 0.05);
      if (M.gPanL.pan) {
        M.gPanL.pan.setTargetAtTime(-0.32 * Math.min(1, db * 1.8), t, 0.05);
        M.gPanR.pan.setTargetAtTime(0.5, t, 0.05);
      }
    }
  }
  {
    const AM = gtrAmp();
    if (M.gPre) {
      const dr = Math.pow(2, (kn('chank', 'drive', 0.5) - 0.5) * 3.4);
      M.gPre.gain.setTargetAtTime(AM.pre * dr, t, 0.03);
      M.gScoop.gain.setTargetAtTime(AM.scoop, t, 0.03);
      M.gPres.gain.setTargetAtTime(AM.pres, t, 0.03);
      const cab = P.cab || 1;
      M.gLP1.frequency.setTargetAtTime(Math.min(16000, AM.lp * cab), t, 0.03);
      if (M.gLP2) M.gLP2.frequency.setTargetAtTime(Math.min(18000, (AM.lp2 || 6800) * cab), t, 0.03);
      const cv = gtrCurve(AM.curve);
      if (cv && M.gAmp.curve !== cv) M.gAmp.curve = cv;
      if (M.gPost) M.gPost.gain.setTargetAtTime((0.6 * AM.out) / Math.pow(dr, dr < 1 ? 0.45 : 0.13) /* measured: level within 1 dB across DRIVE */, t, 0.03);
    }
  }
  {
    const ph = kn('chank', 'phaser', P.ph || 0),
      ch = kn('chank', 'chorus', Math.max(P.ch ? P.ch[1] : 0.12, gtrAmp().ch || 0));
    fxGateSet('gPh', ph, t, 0.03);
    M.gPhW.gain.setTargetAtTime(ph, t, 0.03);
    M.gChD.gain.setTargetAtTime(P.ch && kn('chank', 'chorus', null) == null ? P.ch[0] : 0.001 + 0.004 * ch, t, 0.03);
    M.gChW.gain.setTargetAtTime(ch, t, 0.03);
  }
  setWah();
  strFx();
  lowDecFx();
  const SP = strP();
  miPost({
    ev: 'cfg',
    gtr: {
      ...P.g,
      ring: P.g.ring * kn('chank', 'ring', 1),
      b: clamp(P.g.b * GW.b + (gPickV() - 0.5) * 0.2, 0.15, 0.99),
      mb: P.g.mb * GW.mb,
      damp: P.g.damp * GW.damp,
      st: P.g.st * GW.st,
      pos: P.g.pos ?? GW.pos,
      pnz: GW.pnz,
      pgain: GW.pgain,
      bend: GW.bend,
      tune: GW.tune,
      pick: (0.25 + 1.5 * gPickV()) * GW.pick,
      sus: GW.sus
    },
    hsP: SP.hsP || { a: 0.07, reg: 0.55, vib: 0.14, g: 1.4 },
    ens: SP.ens || MICFG[S.era].ens
  });
}

/* ---------- percussion sets (rendered once per key, like the drum kits) ---------- */
const PERC_V = new Set(['congaH', 'congaL', 'cb', 'sh', 'tb']);
const PKITS = {};
function percKit() {
  return percKitBy(percKind());
}
function percKitBy(n) {
  return PKITS[n + '|' + S.key] || kitNow(n, 'p');
}
/* v1.806 a percussion set in steps, like the drum kits (renderKitSteps) */
function* percSteps(name) {
  const K = yield* renderPerc(name),
    B = {};
  for (const k in K) {
    yield;
    B[k] = kitBuffer(K[k]);
  }
  return B;
}
function* renderPerc(name) {
  const sr = kitSr(),
    N = s => Math.floor(sr * s),
    f = m => 440 * Math.pow(2, (pcNear(S.key, m) - 69) / 12),
    K = {};
  const drum = (m, dec, sweep, nz, tau) => {
    const fr = f(m);
    return DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(dec * 4), fr * sweep, fr, tau || 0.012), t => Math.exp(-t / dec)), 1],
        [DSP.env(DSP.bp(DSP.noise(N(0.03)), 2500, 1.2), t => Math.exp(-t / 0.004)), nz]
      ),
      0.9
    );
  };
  const bell = (fr, dec, parts) => {
    const n = N(dec * 5),
      a = new Float32Array(n);
    parts.forEach(([r, g, d]) => {
      for (let i = 0; i < n; i++) a[i] += Math.sin((2 * Math.PI * fr * r * i) / sr) * g * Math.exp(-i / sr / (dec * d));
    });
    return DSP.norm(a, 0.8);
  };
  const sh = (hp, a, d, len) =>
    DSP.norm(
      DSP.env(DSP.hp(DSP.noise(N(len)), hp), t => Math.min(1, t / a) * Math.exp(-t / d)),
      0.7
    );
  /* v0.225: the hand and wood sounds are struck resonators (Plaits' modal engine), shakers and jingles are particles */
  const MD = (m, o) => DSP.norm(PLAITS.modal(sr, { f: f(m), ...o }), 0.9),
    PT = o => DSP.norm(PLAITS.particles(sr, o), 0.8);
  const conga = (m, o) =>
    MD(m, {
      stiff: -0.035,
      decay: 0.16,
      qloss: 0.72,
      bright: 0.55,
      pos: 0.18,
      bend: 0.06,
      bendT: 0.012,
      click: 0.6,
      clickHz: 2500,
      mallet: 0.005,
      len: 0.6,
      ...o
    });
  if (name === 'congas') {
    yield;
    K.congaH = conga(64, { decay: 0.13 });
    yield;
    K.congaL = conga(57, { decay: 0.2 });
    yield;
    K.sh = PT({
      len: 0.12,
      decay: 0.035,
      att: 0.004,
      density: 9,
      bands: [
        [7200, 3],
        [9800, 4, 0.6]
      ],
      hiss: 0.04
    });
  } else if (name === 'bongos') {
    yield;
    K.congaH = conga(74, { decay: 0.06, bright: 0.65, click: 0.8, bend: 0.09, len: 0.35 });
    yield;
    K.congaL = conga(69, { decay: 0.08, bright: 0.6, click: 0.7, bend: 0.08, len: 0.4 });
  } else if (name === '808') {
    yield;
    K.congaH = drum(62, 0.17, 1.02, 0);
    yield;
    K.congaL = drum(55, 0.22, 1.02, 0);
    yield;
    K.sh = sh(7000, 0.001, 0.012, 0.08);
  } else if (name === 'timbales') {
    /* metal shells: a stiffer, ringing head with a bright stick, and a modal cowbell */
    const tb = m =>
      MD(m, {
        stiff: 0.012,
        decay: 0.22,
        qloss: 0.8,
        bright: 0.75,
        pos: 0.31,
        bend: 0.03,
        click: 0.7,
        clickHz: 6000,
        mallet: 0.003,
        len: 0.9
      });
    yield;
    K.congaH = tb(72);
    yield;
    K.congaL = tb(65);
    yield;
    K.cb = MD(81, {
      stiff: 0.18,
      decay: 0.09,
      qloss: 0.9,
      bright: 0.8,
      pos: 0.4,
      modes: 8,
      click: 0.35,
      clickHz: 5000,
      mallet: 0.002,
      len: 0.45
    });
  } else if (name === 'agogo') {
    const ag = (m, d) =>
      MD(m, {
        stiff: 0.35,
        decay: d,
        qloss: 0.75,
        bright: 0.7,
        pos: 0.13,
        modes: 6,
        click: 0.25,
        clickHz: 7000,
        mallet: 0.0015,
        len: 0.8
      });
    yield;
    K.congaH = ag(81, 0.16);
    yield;
    K.congaL = ag(76, 0.18);
    yield;
    K.cb = ag(84, 0.12);
  } else if (name === 'claves') {
    /* hard wood: few partials far apart, very short */
    yield;
    K.congaH = MD(91, {
      stiff: 0.6,
      decay: 0.03,
      qloss: 0.6,
      bright: 0.5,
      pos: 0.22,
      modes: 4,
      click: 0.4,
      clickHz: 8000,
      mallet: 0.001,
      len: 0.15
    });
    yield;
    K.congaL = MD(79, {
      stiff: 0.45,
      decay: 0.045,
      qloss: 0.55,
      bright: 0.45,
      pos: 0.3,
      modes: 5,
      click: 0.5,
      clickHz: 4000,
      mallet: 0.0015,
      len: 0.2
    });
    yield;
    K.cb = MD(86, {
      stiff: 0.5,
      decay: 0.035,
      qloss: 0.6,
      bright: 0.55,
      pos: 0.27,
      modes: 4,
      click: 0.45,
      clickHz: 6000,
      mallet: 0.001,
      len: 0.18
    });
  } else if (name === 'cabasa') {
    /* beads on metal: dense dust through high bands. v1.769: three lower bands with
       real weight (1.5 / 2.4 / 3.4 kHz) and a slightly longer body — measured, the old
       voice had ~0.3% of its energy at 500-2000 Hz and nothing under 5 kHz but hiss,
       so against the cowbell it read as the same faint tick in a groove (Wim's 1-star
       cabasa TODAY item). The shaker now has a midrange scrape under the dust
       (500-2000 Hz share ~7x the old voice). */
    yield;
    K.sh = PT({
      len: 0.22,
      decay: 0.065,
      att: 0.012,
      density: 24,
      densEnv: 1,
      bands: [
        [1500, 1.2, 2.6],
        [2400, 2, 0.85],
        [3400, 2.5, 0.9],
        [5200, 2.5, 0.7],
        [7600, 3, 0.55],
        [10400, 4, 0.35]
      ],
      hiss: 0.08
    });
    yield;
    K.tb = PT({
      len: 0.35,
      decay: 0.12,
      att: 0.02,
      density: 18,
      densEnv: 1,
      bands: [
        [4800, 2],
        [7000, 3, 0.7]
      ],
      hiss: 0.06
    });
  } else if (name === 'tamb') {
    /* jingles: sparse metal dust through ringing bands, plus the slap of the frame */
    yield;
    K.sh = DSP.norm(
      DSP.mix(
        [
          PT({
            len: 0.3,
            decay: 0.07,
            att: 0.002,
            density: 6,
            bands: [
              [3900, 22],
              [5650, 25, 0.8],
              [7400, 28, 0.6],
              [9200, 30, 0.4]
            ]
          }),
          1
        ],
        [MD(62, { stiff: -0.02, decay: 0.02, qloss: 0.6, bright: 0.4, modes: 6, click: 0.3, len: 0.08 }), 0.25]
      ),
      0.75
    );
    yield;
    K.tb = PT({
      len: 0.45,
      decay: 0.16,
      att: 0.004,
      density: 5,
      bands: [
        [3900, 26],
        [5650, 28, 0.8],
        [7400, 30, 0.6]
      ]
    });
  } else if (name === 'syndrum') {
    yield;
    K.congaH = drum(69, 0.3, 2, 0, 0.12);
    yield;
    K.congaL = drum(62, 0.35, 2, 0, 0.12);
    yield;
    K.cb = drum(81, 0.15, 1.5, 0, 0.05);
  } else if (name === 'triangle') {
  /* v1.1 A7 new sets, all synthesized */
    const tri = dec =>
      bell(2650, dec, [
        [1, 1, 1],
        [2.76, 0.5, 0.7],
        [5.4, 0.3, 0.5],
        [8.93, 0.16, 0.35]
      ]);
    yield;
    K.cb = tri(0.7);
    yield;
    K.congaH = tri(0.06);
    yield;
    K.congaL = tri(0.18);
    yield;
    K.sh = tri(0.04);
  } else if (name === 'guiro') {
    const tk = DSP.env(DSP.bp(DSP.noise(N(0.012)), 3300, 3), t => Math.exp(-t / 0.0016)),
      scr = (len, rate) => {
        const a = new Float32Array(N(len + 0.02));
        for (let s = 0; s < len; s += 1 / rate) {
          const o = Math.floor(s * sr),
            g = 0.2 + 0.8 * Math.sin((Math.PI * s) / len);
          for (let i = 0; i < tk.length && o + i < a.length; i++) a[o + i] += tk[i] * g;
        }
        return DSP.norm(a, 0.7);
      };
    yield;
    K.sh = scr(0.09, 95);
    yield;
    K.tb = scr(0.22, 70);
    yield;
    K.congaH = scr(0.06, 110);
    yield;
    K.congaL = scr(0.16, 60);
  } else if (name === 'snaps') {
    const snap = (fc, dec) =>
      DSP.norm(
        DSP.mix(
          [DSP.env(DSP.bp(DSP.noise(N(0.05)), fc, 2.2), t => Math.exp(-t / dec)), 1],
          [DSP.env(DSP.tone(N(0.03), 1150, 1100, 0.002), t => Math.exp(-t / 0.006)), 0.25]
        ),
        0.85
      );
    yield;
    K.congaH = snap(2600, 0.009);
    yield;
    K.congaL = snap(2000, 0.012);
    yield;
    K.sh = snap(3200, 0.006);
  } else if (name === 'vibra') {
    const rat = (len, g0) => {
      const a = new Float32Array(N(len + 0.05));
      let s = 0,
        iv = 0.018;
      const ck = DSP.env(DSP.bp(DSP.noise(N(0.008)), 2600, 4), t => Math.exp(-t / 0.0018));
      while (s < len) {
        const o = Math.floor(s * sr),
          g = g0 * Math.exp(-s / (len * 0.45));
        for (let i = 0; i < ck.length && o + i < a.length; i++) a[o + i] += ck[i] * g;
        s += iv;
        iv *= 1.035;
      }
      return DSP.norm(a, 0.75);
    };
    yield;
    K.cb = rat(0.9, 1);
    yield;
    K.congaH = rat(0.35, 1);
    yield;
    K.congaL = rat(0.55, 1);
  } else if (name === 'gclaps') {
    const crowd = (n, spread, warm) => {
      const a = new Float32Array(N(spread + 0.09));
      for (let k = 0; k < n; k++) {
        const o = Math.floor(Math.random() * spread * sr),
          g = 0.45 + 0.55 * Math.random(),
          fc = warm + Math.random() * 1500,
          c = DSP.env(DSP.bp(DSP.noise(N(0.05)), fc, 1.3), t => Math.exp(-t / (0.008 + 0.006 * Math.random())));
        for (let i = 0; i < c.length && o + i < a.length; i++) a[o + i] += c[i] * g;
      }
      return DSP.norm(a, 0.85);
    };
    yield;
    K.congaH = crowd(14, 0.028, 900);
    yield;
    K.congaL = crowd(9, 0.022, 700);
    yield;
    K.cb = crowd(20, 0.035, 1000);
  } else if (name === 'whistle') {
    const wh = (fr, len) => {
      const n = N(len),
        a = new Float32Array(n);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          fl = Math.sin(2 * Math.PI * 31 * t);
        ph += (2 * Math.PI * fr * (1 + 0.01 * fl)) / sr;
        const env = Math.min(1, t / 0.012) * Math.min(1, Math.max(0, len - t) / 0.03);
        a[i] = (Math.sin(ph) * 0.9 + (Math.random() * 2 - 1) * 0.05) * env * (0.72 + 0.28 * fl);
      }
      return DSP.norm(a, 0.55);
    };
    yield;
    K.congaH = wh(3050, 0.16);
    yield;
    K.congaL = wh(2560, 0.2);
    yield;
    K.cb = wh(2800, 0.38);
  }
  return K;
}
/* v1.1 one hit from any percussion set, on the percussion bus (the party moves use it) */
function partyHit(set, v, t, vel, pan) {
  if (!ctx || !M.perc) return;
  /* PERF STAGE 2 (S4): a party move whose set is still rendering in slices skips the hit and warms
     the set, rather than finishing the render synchronously inside the step (percKitBy's fallback) */
  if (S.playing && !OFFCTX && !PKITS[set + '|' + S.key]) {
    kitWarm('p', set);
    return;
  }
  try {
    const K = percKitBy(set),
      b = K[v];
    if (!b) return;
    const s = ctx.createBufferSource(),
      g = G(0.55 * (vel || 1));
    s.buffer = b;
    let out = g;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      out = p;
    }
    s.connect(g);
    out.connect(M.perc);
    s.start(t);
  } catch (e) {
    quiet(e);
  }
}

/* ---------- keyboard voices (Rhodes and piano are in 42-voices.js) ---------- */
function bus(name, make) {
  if (!M[name]) M[name] = make();
  return M[name];
}
const tremBus = (name, rate, depth, pan) =>
  bus(name + (M._dest ? 'L' : ''), () => {
    const dest = M._dest || M.keys;
    const g = G(1),
      l = osc('sine', rate, 0),
      lg = G(depth);
    l.connect(lg).connect(g.gain);
    l.start();
    let out = g;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(),
        pl = G(pan);
      l.connect(pl).connect(p.pan);
      g.connect(p);
      out = p;
    }
    out.connect(dest);
    return g;
  });
function wurliChord(t, notes, len, vel) {
  const pk = vel * 0.75,
    dest = tremBus('wurli', 5.5, 0.25);
  notes.forEach(m => {
    const fr = mtof(m),
      c = osc('sine', fr, t),
      mo = osc('sine', fr, t),
      mg = G(0),
      end = t + len + 0.4;
    mg.gain.setValueAtTime(fr * 2.2, t);
    mg.gain.setTargetAtTime(fr * 0.4, t + 0.002, 0.12);
    mo.connect(mg).connect(c.frequency);
    const sh = ctx.createWaveShaper();
    sh.curve = M.bassSh.curve;
    const g = G(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.003);
    g.gain.setTargetAtTime(pk * 0.4, t + 0.01, 0.4);
    g.gain.setTargetAtTime(0, t + len, 0.06);
    c.connect(sh).connect(g).connect(dest);
    c.start(t);
    mo.start(t);
    c.stop(end);
    mo.stop(end);
  });
}
function dxChord(t, notes, len, vel) {
  const pk = vel * 0.7;
  notes.forEach(m => {
    const fr = mtof(m),
      c = osc('sine', fr, t),
      mo = osc('sine', fr, t),
      mg = G(0),
      ti = osc('sine', fr * 14, t),
      tg = G(0),
      end = t + len + 0.6;
    mg.gain.setValueAtTime(fr * 0.9, t);
    mg.gain.setTargetAtTime(fr * 0.15, t + 0.002, 0.5);
    tg.gain.setValueAtTime(fr * 3, t);
    tg.gain.setTargetAtTime(0, t + 0.001, 0.02);
    mo.connect(mg).connect(c.frequency);
    ti.connect(tg).connect(c.frequency);
    const g = G(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.001);
    g.gain.setTargetAtTime(pk * 0.4, t + 0.005, 0.8);
    g.gain.setTargetAtTime(0, t + len, 0.15);
    c.connect(g).connect(M.ensIn);
    [c, mo, ti].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  });
}
function clavChord(t, notes, len, vel) {
  const pk = vel * 1.3;
  notes.forEach((m, i) => {
    const s = ctx.createBufferSource();
    s.buffer = ks(m, 0.95, 0.997, 0.8);
    const hp = BQ('highpass', 250, 0.7),
      pkq = BQ('peaking', 1800, 1.4),
      g = G(0);
    pkq.gain.value = 8;
    g.gain.setValueAtTime(pk, t);
    g.gain.setTargetAtTime(0, t + len, 0.03);
    s.connect(hp).connect(pkq).connect(g).connect(M.keys);
    s.start(t + i * 0.003);
    s.stop(t + len + 0.3);
  });
}
function organChord(t, notes, len, vel) {
  const pk = vel * 0.5,
    dest = tremBus('leslie', 5.8, 0.12, 0.45);
  notes.forEach(m => {
    const fr = mtof(m),
      g = G(0),
      end = t + len + 0.1;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.005);
    g.gain.setTargetAtTime(0, t + len, 0.03);
    g.connect(dest);
    [
      [1, 0.5],
      [2, 0.35],
      [3, 0.2],
      [4, 0.15]
    ].forEach(([h, a]) => {
      const o = osc('sine', fr * h, t),
        og = G(a);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(end);
    });
    const p = osc('sine', fr * 3, t),
      pg = G(0);
    pg.gain.setValueAtTime(0.25, t);
    pg.gain.setTargetAtTime(0, t + 0.002, 0.15);
    p.connect(pg).connect(g);
    p.start(t);
    p.stop(end);
  });
  const n = noiseSrc(t, 0.006),
    ng = G(0.04);
  n.connect(ng).connect(dest);
}
function vibesChord(t, notes, len, vel) {
  const pk = vel * 0.6,
    dest = tremBus('vtrem', 4.6, 0.32);
  notes.forEach(m => {
    const fr = mtof(m),
      end = t + len + 1.6;
    [
      [1, 1, 1.2],
      [4, 0.3, 0.35],
      [10, 0.06, 0.05]
    ].forEach(([h, a, d]) => {
      if (fr * h > 14000) return;
      const o = osc('sine', fr * h, t),
        g = G(0);
      g.gain.setValueAtTime(pk * a, t);
      g.gain.setTargetAtTime(0, t + 0.001, d);
      g.gain.setTargetAtTime(0, t + len + 0.3, 0.3);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(end);
    });
  });
}
function brassChord(t, notes, len, vel) {
  const pk = vel * 0.3;
  notes.forEach(m => {
    const fr = mtof(m),
      f = BQ('lowpass', fr * 1.5, 0.8),
      g = G(0),
      end = t + len + 0.4;
    f.frequency.setValueAtTime(fr * 1.5, t);
    f.frequency.linearRampToValueAtTime(fr * 7, t + 0.05);
    f.frequency.setTargetAtTime(fr * 3.5, t + 0.05, 0.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.015);
    g.gain.setTargetAtTime(pk * 0.7, t + 0.02, 0.2);
    g.gain.setTargetAtTime(0, t + len, 0.08);
    [-7, 7].forEach(dt => {
      const o = osc('sawtooth', fr, t);
      o.detune.value = dt;
      o.frequency.setValueAtTime(fr * 0.95, t);
      o.frequency.exponentialRampToValueAtTime(fr, t + 0.05);
      o.connect(f);
      o.start(t);
      o.stop(end);
    });
    f.connect(g).connect(M._dest || M.keys);
  });
  breath(t, M._dest || M.keys, vel);
}
/* v1.170 CHOIR PAD: a soft "aah" choir. Per note two detuned saws with a slow vibrato; the chord sings through one set of vowel formants
   (800, 1150 and 2900 Hz: an open "aah") with a slow swell and release. 4 oscillators per note, one filter bank per chord */
function choirChord(t, notes, len, vel) {
  const out = M._dest || M.keys,
    sum = G(1),
    bank = G(0),
    end = t + len + 1.4;
  [
    [800, 6, 1],
    [1150, 7, 0.6],
    [2900, 10, 0.28]
  ].forEach(([f, q, a]) => {
    const b = BQ('bandpass', f, q),
      g = G(a);
    sum.connect(b).connect(g).connect(bank);
  });
  const lp = BQ('lowpass', 4200, 0.6);
  bank.connect(lp).connect(out);
  const pk = vel * 2.2;
  bank.gain.setValueAtTime(0, t);
  bank.gain.linearRampToValueAtTime(pk, t + 0.35);
  bank.gain.setTargetAtTime(0, t + len, 0.35);
  const vib = osc('sine', 4.8, t),
    vg = G(9);
  vib.connect(vg);
  vib.start(t);
  vib.stop(end);
  notes.forEach(m => {
    [-7, 6].forEach(dc => {
      const o = osc('sawtooth', mtof(m), t);
      o.detune.value = dc;
      vg.connect(o.detune);
      o.connect(sum);
      o.start(t);
      o.stop(end);
    });
  });
}
/* v1.468 MEAN ORGAN (Wim: a mean, aggressive organ chord): every drawbar out (16' to 1', one wave per note, so it stays light on the
   phone), a hard key click and the percussion on the third harmonic, driven through a tube-style overdrive into a fast-spinning speaker.
   Short chords are biting stabs; a held chord GROWLS: it starts darker and quieter and opens up over the first beats.
   2026-12-23: driven a good deal less everywhere but HOUSE, at the same loudness */
let MORG_WAVE = null;
function meanOrganChord(t, notes, len, vel) {
  if (!MORG_WAVE || MORG_WAVE.ctx !== ctx) {
    /* drawbars 16' 8' 5 1/3' 4' 2 2/3' 2' 1 3/5' 1 1/3' 1' as harmonics 0.5 (made by a sub note below) 1 1.5 2 3 4 5 6 8: on a wave of
       the note itself the integer ones; the 16' and 5 1/3' come from a second wave an octave down */
    const H = [0, 1, 0.8, 0, 0.7, 0, 0.55, 0, 0.5, 0, 0, 0, 0.35, 0, 0, 0, 0.3],
      re = new Float32Array(H.length),
      im = Float32Array.from(H);
    MORG_WAVE = {
      w: ctx.createPeriodicWave(re, im),
      sub: ctx.createPeriodicWave(new Float32Array(4), Float32Array.from([0, 0.7, 0, 0.5])),
      ctx
    };
  }
  const hard = !['french', 'ny'].includes(S.world),
    drive = bus('morgDrive', () => {
      const pre = G(1),
        sh = ctx.createWaveShaper(),
        c = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) {
        const x = (i / 511.5 - 1) * 3.2;
        c[i] = Math.tanh(x) * 0.9 + 0.1 * Math.tanh(x * 3);
      }
      sh.curve = c;
      sh.oversample = '2x';
      const body = BQ('peaking', 700, 0.8, 4),
        top = BQ('lowpass', 7000, 0.6),
        post = G(0.15); /* level-matched: about 2 dB over M1 ORGAN, it is meant to bite */
      pre
        .connect(sh)
        .connect(body)
        .connect(top)
        .connect(post)
        .connect(tremBus('morgLeslie', 6.7, 0.22, 0.6));
      pre._post = post;
      return pre;
    });
  /* 2026-12-23 Wim, blind in the chat: "a bit too much distortion". A chord through the full drive (1.6) buzzed between its notes;
     0.42 with the output lifted plays as loud with 8 dB less of that buzz. HOUSE was already driven less: as it was */
  drive.gain.setValueAtTime(hard ? 0.42 : 0.75, t);
  if (drive._post) drive._post.gain.setValueAtTime(0.15 * (hard ? 2.1 : 1), t);
  const growl = len > 0.6,
    lp = BQ('lowpass', growl ? 900 : 5200, 0.9),
    g = G(0),
    pk = vel * (hard ? 3.2 : 4.2),
    end = t + len + 0.12;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk * (growl ? 0.55 : 1), t + 0.004);
  if (growl) {
    g.gain.linearRampToValueAtTime(pk, t + Math.min(len * 0.6, 1.4));
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(5200, t + Math.min(len * 0.6, 1.4));
  }
  g.gain.setTargetAtTime(0, t + len, 0.04);
  g.connect(lp).connect(drive);
  notes.forEach(m => {
    const f = mtof(m),
      o = ctx.createOscillator(),
      s = ctx.createOscillator(),
      sg = G(0.45);
    o.setPeriodicWave(MORG_WAVE.w);
    s.setPeriodicWave(MORG_WAVE.sub);
    o.frequency.value = f;
    s.frequency.value = f / 2;
    o.connect(g);
    s.connect(sg).connect(g);
    o.start(t);
    s.start(t);
    o.stop(end);
    s.stop(end);
    /* percussion: the third harmonic, a fast decay */
    const p = osc('sine', f * 3, t),
      pg = G(0);
    pg.gain.setValueAtTime(0.35, t);
    pg.gain.setTargetAtTime(0, t + 0.002, 0.09);
    p.connect(pg).connect(g);
    p.start(t);
    p.stop(t + 0.5);
  });
  /* key click */
  const n = noiseSrc(t, 0.008),
    ng = G(hard ? 0.16 : 0.08);
  n.connect(ng).connect(drive);
}
const KEYFN = {
  meanorgan: meanOrganChord,
  choir: choirChord,
  wurli: wurliChord,
  dxep: dxChord,
  clav: clavChord,
  organ: organChord,
  vibes: vibesChord,
  brass: brassChord,
  nightpad: (t, n, len, vel) => nightPadVoice(t, n, len, vel, false),
  nightchoir: (t, n, len, vel) => nightPadVoice(t, n, len, vel, true),
  nightstr: (t, n, len, vel) => nightStringsVoice(t, n, len, vel),
  nightglow: (t, n, len, vel) => nightGlowVoice(t, n, len, vel),
  nightslow: (t, n, len, vel) => nightSlowVoice(t, n, len, vel),
  nightbreath: (t, n, len, vel) => nightBreathVoice(t, n, len, vel),
  nighthollow: (t, n, len, vel) => nightHollowVoice(t, n, len, vel)
};

/* ---------- one-shot voices for the string presets ---------- */
/* harp string: triangle body + a quiet octave, a fast pluck and a ring that darkens as it fades, exactly in tune */
function harpNote(t, m, vel, secs) {
  if (PLAN_ONLY()) return;
  const f = mtof(m),
    o1 = osc('triangle', f, t),
    o2 = osc('sine', f * 2, t),
    g2 = G(0.22),
    lp = BQ('lowpass', Math.min(11000, f * 9), 0.5),
    g = G(0);
  lp.frequency.setValueAtTime(Math.min(11000, f * 9), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.2), t + secs * 0.5);
  o1.connect(lp);
  o2.connect(g2).connect(lp);
  lp.connect(g).connect(M.hstr);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.003);
  g.gain.setTargetAtTime(0, t + 0.003, secs * 0.28);
  o1.start(t);
  o2.start(t);
  o1.stop(t + secs);
  o2.stop(t + secs);
}
/* PIZZICATO. SHARP THREE (2026-12-23, Wim: yes to PIZZ, FUNK CLAV and CLAV PHASE; docs/archive/lanes/sharp-three.md): 40 % of it sat at
   2-5 kHz (harp, spiccato, marimba: 0-4 %), because the pluck was a noise burst through one fixed 3.5 kHz filter whatever the note. Now the
   filter belongs to the string: it opens on the pluck and falls to 3.5x the note, and a short wooden body sounds the pitch: 11 %. Wim picked it blind */
function pluckNote(t, m, loss, secs, vel) {
  if (PLAN_ONLY()) return;
  const s = ctx.createBufferSource();
  const fr = mtof(m),
    top = Math.max(900, Math.min(2800, fr * 3.5)),
    lp = BQ('lowpass', top, 0.6),
    o = osc('triangle', fr, t),
    e = G(0);
  vel *= 0.92; /* as loud as it was (LUFS, four grooves) */
  s.buffer = ks(m, 0.4, loss, secs);
  lp.frequency.setValueAtTime(Math.min(4500, top * 1.8), t);
  lp.frequency.setTargetAtTime(top, t + 0.004, 0.018);
  s.connect(lp).connect(G(vel * 0.9)).connect(M.hstr);
  s.start(t);
  s.stop(t + secs);
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(vel * 0.5, t + 0.003);
  e.gain.setTargetAtTime(0, t + 0.006, 0.055);
  o.connect(e).connect(M.hstr);
  o.start(t);
  o.stop(t + 0.4);
}
/* v1.169 three new played strings-layer sounds, like PIZZICATO and HARP. Light: a few oscillators per note, no samples */
/* SPICCATO: a short, bouncing bow stroke: two slightly detuned saws through a wooden body band, a fast scrape at the start */
/* v1.182 VOICE GUARD (Wim's grooves 12, 20, 21 overloaded): the played strings sounds count their sounding notes and skip a note
   when more than 18 already ring, and every voice is lighter than before */
let strVoices = 0;
const strVoiceOk = () => strVoices < 18;
function strVoiceTrack(o, end) {
  strVoices++;
  o.onended = () => (strVoices = Math.max(0, strVoices - 1));
  o.stop(end);
}
function spiccNote(t, m, vel, len) {
  if (PLAN_ONLY()) return;
  if (!strVoiceOk()) return;
  const fr = mtof(m),
    L = Math.min(0.22, len || 0.14),
    a = osc('sawtooth', fr, t),
    lp = BQ('lowpass', Math.min(4200, fr * 4), 0.9),
    g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 1.3, t + 0.012);
  g.gain.setTargetAtTime(vel * 0.45, t + 0.02, 0.04);
  g.gain.setTargetAtTime(0, t + L, 0.03);
  a.connect(lp).connect(g).connect(M.hstr);
  a.start(t);
  strVoiceTrack(a, t + L + 0.15);
}
/* MARIMBA: a wooden bar, the fundamental and its tuned 4th partial, which dies fast; low bars ring longer */
function marimbaNote(t, m, vel) {
  if (PLAN_ONLY()) return;
  if (!strVoiceOk()) return;
  const fr = mtof(m),
    dec = clamp(0.55 - (m - 60) * 0.012, 0.18, 0.7),
    a = osc('sine', fr, t),
    b = osc('sine', fr * 3.99, t),
    ga = G(0),
    gb = G(0);
  ga.gain.setValueAtTime(vel, t);
  ga.gain.setTargetAtTime(0, t + 0.004, dec * 0.4);
  gb.gain.setValueAtTime(vel * 0.35, t);
  gb.gain.setTargetAtTime(0, t + 0.002, 0.025);
  a.connect(ga).connect(M.hstr);
  b.connect(gb).connect(M.hstr);
  a.start(t);
  b.start(t);
  b.stop(t + 0.15);
  strVoiceTrack(a, t + dec * 1.6);
}
/* CELESTA: a soft little bell an octave up, clean, the music-box sparkle on top of a disco break */
function celestaNote(t, m, vel) {
  if (PLAN_ONLY()) return;
  if (!strVoiceOk()) return;
  const fr = mtof(m + 12),
    a = osc('sine', fr, t),
    b = osc('sine', fr * 2, t),
    g = G(0),
    g2 = G(0.3);
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.003, 0.45);
  a.connect(g);
  b.connect(g2).connect(g);
  g.connect(M.hstr);
  a.start(t);
  b.start(t);
  b.stop(t + 1.4);
  strVoiceTrack(a, t + 1.4);
}
function bellNote(t, m, vel) {
  if (PLAN_ONLY()) return;
  const fr = mtof(m),
    c = osc('sine', fr, t),
    mo = osc('sine', fr * 3.5, t),
    mg = G(0),
    g = G(0);
  mg.gain.setValueAtTime(fr * 2.5, t);
  mg.gain.setTargetAtTime(fr * 0.2, t, 0.3);
  mo.connect(mg).connect(c.frequency);
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t, 0.6);
  c.connect(g).connect(M.hstr);
  [c, mo].forEach(o => {
    o.start(t);
    o.stop(t + 2.5);
  });
}
/* orchestra hit: brass and strings on the chord, a noise burst and a timpani, all at once */
function orchHit(t, ci, lv) {
  if (PLAN_ONLY()) return;
  lv = lv ?? 1;
  const notes = chordNotes(ci, 55, true),
    f = BQ('lowpass', 6000, 0.7),
    g = G(0);
  f.frequency.setValueAtTime(6000, t);
  f.frequency.setTargetAtTime(1500, t + 0.02, 0.12);
  const out = G(lv);
  out.connect(M.hstr);
  g.gain.setValueAtTime(0.09, t);
  g.gain.setTargetAtTime(0, t + 0.04, 0.14);
  f.connect(g).connect(out);
  [...notes, notes[0] + 12, notes[0] - 12].forEach(m =>
    [-9, 9].forEach(dt => {
      const o = osc('sawtooth', mtof(m), t);
      o.detune.value = dt;
      o.connect(f);
      o.start(t);
      o.stop(t + 0.8);
    })
  );
  const n = noiseSrc(t, 0.06),
    nb = BQ('bandpass', 1000, 0.8),
    ng = G(0.15);
  ng.gain.setTargetAtTime(0, t, 0.02);
  n.connect(nb).connect(ng).connect(out);
  const ti = osc('sine', mtof(notes[0] - 24), t),
    tg = G(0.3);
  tg.gain.setTargetAtTime(0, t, 0.25);
  ti.connect(tg).connect(out);
  ti.start(t);
  ti.stop(t + 1.2);
}

/* ---------- contemporary hook synths (nu-disco, French house, indie dance), played on the hook channel ---------- */
function hookAmp(t, len, a, peak, sus, rel) {
  const g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * sus, t + a, 0.12);
  g.gain.setTargetAtTime(0, t + Math.max(len, a + 0.02), rel);
  g.connect(M.lead);
  return g;
}

/* ---------- powerful hook synths: wide, layered, with weight underneath ---------- */
function driveCurve(k) {
  const key = 'dc' + k;
  if (!M[key]) {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    M[key] = c;
  }
  return M[key];
}
const panTo = (v, dest) => {
  if (!ctx.createStereoPanner) return dest;
  const p = ctx.createStereoPanner();
  p.pan.value = v;
  p.connect(dest);
  return p;
};

/* ---------- VINTAGE: the imperfections that make synths sound like a record ----------
   VOICE sounding pitch: drift() is the single vintage-drift entry, applied in the
   posting funnels (bassNote x0.5, keysNote x0.8, leadNote/hsNote x1).
   drift(): every note slightly off, slowly wandering like old oscillators (bass drifts less than the rest).
   vinyl(): crackle, surface noise and rumble under everything. Amount: S.vint (settings, 0..1). */
const vint = () => S.vint ?? 0.35;
/* TUNING TEST (Wim 2026-12-17, "almost there but not quite, note wise" / "out of tune"): TUNE_TIGHT switches the
   deliberate pitch imprecision off — this drift (each part wanders up to ~5 cents on its own at the default VINTAGE,
   so two parts on one note can sit ~10 cents apart) and, through miCfg, the strings players' intonation and section
   detune and the guitar's pick bend in the worklet. Default false = the shipped tuning. TODAY kind 'tune'. */
let TUNE_TIGHT = false;
function drift(m, t, k) {
  if (TUNE_TIGHT) return m;
  const v = vint() * (k ?? 1);
  if (!v || m == null) return m;
  const tt = t || 0;
  return m + v * (0.07 * Math.sin(tt * 0.57) + 0.04 * Math.sin(tt * 1.46 + 1) + (ARND() - 0.5) * 0.06);
}
function vinylOn() {
  if (!ctx || M.vinyl) return;
  const sr = ctx.sampleRate,
    n = sr * 6,
    b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let rb = 0,
      hs = 0;
    for (let i = 0; i < n; i++) {
      rb += 0.002 * (ARND() * 2 - 1 - rb);
      const w = ARND() * 2 - 1;
      hs = w - hs * 0.6;
      d[i] = rb * 2.5 + hs * 0.025;
    }
    for (let k = 0; k < 70; k++) {
      const at = Math.floor(ARND() * n),
        amp = (0.2 + ARND() * 0.8) * (ARND() < 0.15 ? 1 : 0.35);
      for (let j = 0; j < 40 && at + j < n; j++) d[at + j] += amp * (ARND() * 2 - 1) * Math.exp(-j / 6);
    }
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.loop = true;
  const hp = BQ('highpass', 25, 0.7);
  M.vinyl = G(0);
  s.connect(hp).connect(M.vinyl).connect(M.tapeLP);
  s.start();
  vinylLevel();
}
/* how loud the crackle is at this VINTAGE. 2026-12-30, Wim: "Softer vinyl: -5db standard": at the standard 35% it is 5 dB softer than it was, at 100% as
   loud as ever, and in between it runs smoothly. The slider and the pitch drift it also sets (drift) stay as they were */
const vinylAmt = v => 0.09 * Math.pow(v, 1 + 5 / 20 / -Math.log10(0.35));
function vinylLevel() {
  if (M.vinyl) M.vinyl.gain.setTargetAtTime(vinylAmt(vint()), ctx.currentTime, 0.1);
}
/* a bow scraping the string at the start of a string note */
function bowNoise(t, len, vel) {
  if (PLAN_ONLY()) return; /* noiseSrc draws from ARND (00-core.js), so skipping it shifts no note decision */
  const n = noiseSrc(t, Math.min(len + 0.1, 3)),
    bp = BQ('bandpass', 2800, 0.7),
    g = G(0),
    v = (vel ?? 1) * 0.035;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.05);
  g.gain.setTargetAtTime(v * 0.22, t + 0.06, 0.12);
  g.gain.setTargetAtTime(0, t + len, 0.08);
  n.connect(bp).connect(g).connect(M.hstr);
}

/* breath at the start of a horn note */
function breath(t, dest, vel) {
  const n = noiseSrc(t, 0.12),
    bp = BQ('bandpass', 1500, 1),
    g = G(0);
  g.gain.setValueAtTime((vel || 0.08) * 0.5, t);
  g.gain.setTargetAtTime(0, t + 0.005, 0.035);
  n.connect(bp).connect(g).connect(dest);
}
