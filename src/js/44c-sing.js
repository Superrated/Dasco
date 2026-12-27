/* ---------- where a sung take goes: the next free pad, and into the groove. The singing itself is 44h-booth.js ---------- */
/* the next empty pad; all four full: the pad you sang into last (it says so before you sing) */
function singPad() {
  const k = S.vox.findIndex(v => !v.buf);
  return k >= 0 ? k : S.singPad != null ? S.singPad : S.vox.length - 1;
}
/* the take goes on the pad (like a recorded take on the GET tab: auto loudness, the gentle KEY FIX) */
function singPut(i, buf, name, noSave) {
  const v = S.vox[i];
  v.buf = autoLoud(buf);
  v.bufOrig = null;
  v.trim = null;
  v.bufR = null;
  v.bufT = null;
  v.bufF = null;
  v.plan = false;
  v.name = name;
  if (v.tn == null) v.fix = true; /* your own AUTO-TUNE amount stays */
  v.mic = 'big'; /* BIG MIC (2026-12-18): a take from your own mic gets the condenser colour */
  S.voxJust = i;
  if (!noSave)
    try {
      Promise.resolve(voxSave(v.buf, name, null)).catch(quiet);
    } catch (e) {
      quiet(e);
    }
  S.singHear = i;
  /* the engine is rebuilt fresh a moment after the mic closes (it stops the groove): start again after that */
  const go = () => {
    if (!micRec && S.singHear === i && !S.playing) start();
  };
  go();
  setTimeout(go, 700);
  refresh();
}
