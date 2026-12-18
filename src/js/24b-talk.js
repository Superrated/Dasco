/* ---------- THE TALK MAP (2026-12-18, the ANSWER step, stage 1; lane file docs/handoffs/answer-step.md) ----------
   One rule for the hook and whoever responds to it: THE NEWEST LEAD HAS THE FLOOR, everyone before it moves into
   its gaps or holds. Until now that rule lived in five places, each with its own idea of a gap: the written answer
   card (strFromHook), the live echo (synAnswer), the hook resting under a vocal (leadNote), the string hits that
   wait (stringsEv) and the grown hook that answers itself. This file is the one place that says who speaks on each
   16th of the four written bars, so every one of them can ask the same question.

   talkOcc(p)   per step of the 4 bars for one part: 1 = a note starts, 2 = one is sounding, 0 = silence. Bars 5-8
                play the part's second version (patB): a step is a start only when both versions start there, and
                silence only when both are silent. (hookOcc() is talkOcc('lead'), note for note as it was.)
   talkMap()    { hook, ans, floor, inside }: the hook's and the answer part's occupancy, who has the floor on each
                step ('hook', 'ans' or null) and the steps where an answer note STARTS INSIDE a sounding hook note:
                the one timing number that follows Wim's stars (tools/lab/pairtime.py), so the gate of this lane.
   talkWritten(x, gap) while playing: the answer part has a written note starting in the next `gap` 16ths.

   The answer part is the strings player ('hstr') today; a vocal joins the map in a later stage (it is audio placed
   while playing, see voxSinging in 50c-synergy.js). Pure reading: nothing here changes a note. */
const TALK_ANS = 'hstr';
/* THE LIVE ECHO DOES NOT TALK OVER A WRITTEN ANSWER (stage 1). synAnswer answered every hook gap of a dotted quarter
   with the hook's last notes on the strings, whatever the strings card had written there: under ANSWERS THE HOOK
   (v1.935) that put two answers in the same gap (measured on the saved grooves r1, g1141336, r20: every echo of the
   eight bars landed on a written answer phrase). Now the written answer has the floor and the echo stays out of a
   gap the card already answers. true = as before. TODAY: echo-stack-r1, echo-stack-italo. */
let ECHO_STACK_OLD = false;
function talkOcc(p) {
  const L = (S.players && S.players[p]) || {},
    one = P => {
      const o = Array(64).fill(0);
      if (!P || !P.length) return o;
      for (let s = 0; s < 64; s++) {
        const e = P[s % P.length];
        if (!e || e.ghost) continue;
        const l = Math.max(1, Math.round(e.len || 1));
        o[s] = 1;
        for (let k = 1; k < l && s + k < 64; k++) if (!o[s + k]) o[s + k] = 2;
      }
      return o;
    },
    a = one(L.pat),
    b = L.patB && L.patB.length ? one(L.patB) : a;
  return a.map((x, s) => (x === 1 && b[s] === 1 ? 1 : x || b[s] ? 2 : 0));
}
function talkMap() {
  const hook = talkOcc('lead'),
    ans = talkOcc(TALK_ANS),
    inside = [];
  for (let s = 0; s < 64; s++) if (ans[s] === 1 && hook[s] === 2) inside.push(s);
  return { hook, ans, floor: hook.map((h, s) => (h ? 'hook' : ans[s] ? 'ans' : null)), inside };
}
function talkWritten(x, gap) {
  const A = x && x.pat ? x.pat(TALK_ANS) : null;
  if (!A || !A.length) return false;
  for (let k = 0; k < gap; k++) {
    const e = A[(x.s + k) % A.length];
    if (e && Object.keys(e).length && !e.ghost) return true;
  }
  return false;
}
