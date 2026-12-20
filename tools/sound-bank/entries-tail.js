/* ENGINES: one small adapter per engine. A new engine = one adapter + its entries; nothing else changes.
     worklet  the sound plays in the audio worklet from its patch (leadNote posts 'hook2'; miCfg sends HOOK2)
     page     play(key, t, m, len, op, x) plays it with page-side nodes; x = {perf, dbl, lay, live} from leadNote
     prep(v)  load-time unpack of the stored values (the DX7 base64 payload -> bytes: a worklet has no atob) */
const dxPrep = v => {
  if (v.dx64) v.dx = Array.from(atob(v.dx64), c => c.charCodeAt(0));
};
const SOUND_ENGINES = {
  hook: { worklet: true, prep: dxPrep },
  dx: { worklet: true, prep: dxPrep },
  /* v1.173 the two FM clavs (Wim: cheesy, abrasive, boring) are a real clavinet: FUNK CLAV (auto-wah) and CLAV PHASE.
     v1.807 they play off the worklet path, so the performance layer reaches them here: the same timing offset, the
     accent as a velocity tilt (accents only add: the tilt never goes below the shipped level) */
  clav: {
    prep: dxPrep,
    play(k, t, m, len, op, { perf, dbl, lay, live }) {
      const ct = perf ? t + perf.off / 1000 : t,
        cv = perf ? 1 + 0.1 * Math.max(0, perf.a) : 1;
      clavHookNote(ct, m, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live * cv), k === 'dxclav3');
      if (dbl) clavHookNote(ct, m + dbl, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live) * (lay ? lay[1] : 0.55), k === 'dxclav3');
      return { stop() {} };
    }
  },
  /* v1.170 HOUSE PIANO (Wim: not a good house piano): the real M1-style house piano, in octaves like on the records,
     through the hook's channel. Lighter than the chord piano: 7 partials, one voice per note */
  hpiano: {
    prep: dxPrep,
    play(k, t, m, len, op, { live }) {
      housePianoNote(t, m, Math.max(0.25, len || 0.3), Math.min(1, (op.vel || 0.9) * live));
      return { stop() {} };
    }
  }
};
/* the views the rest of the app reads (built once, here; HOOK2's key order = SND's order, SOUNDS.lead follows it) */
const HOOK2 = {},
  LEAD_PARTNER = {},
  LEAD_LAYER = {},
  LEAD_OCT = {},
  PERF_PROF = {},
  LEAD_TRIM_323 = {};
for (const [k, s] of Object.entries(SND)) {
  const eng = SOUND_ENGINES[s.e];
  if (!eng) throw new Error('sound ' + k + ': no engine ' + s.e);
  if (eng.prep) eng.prep(s.v);
  HOOK2[k] = s.v;
  if (s.trim) LEAD_TRIM_323[k] = s.trim;
  if (s.partner) LEAD_PARTNER[k] = s.partner;
  if (s.lay) LEAD_LAYER[k] = s.lay;
  if (s.oct) LEAD_OCT[k] = s.oct;
  if (s.prof) PERF_PROF[k] = s.prof;
}
/* the entry of a sound key (old ids go through hkMap first) */
const sndEntry = k => SND[k] || null;
