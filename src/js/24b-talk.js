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
/* CALL, AIR, RESPONSE (Wim, 2026-12-18, after rating the answer phrase: "the timing of call and response should be
   wider: the call, a bar nothing, then the response in bar 3 for example. But do add a few options depending").
   An answer card may carry a SPACING (spec.space): the hook plays only its call bars, the answer part only its answer
   bars, and the bars between are air (the band plays on). Most written hooks play in every bar, so the hook gives up
   the other bars: the answer has the floor there (talkHookBar, read by the hook's player, the pocket map and the
   yield in 50-sequencer.js / 50c-synergy.js). src = the call bar the response echoes, bar for bar.
     bar   call in bar 1, air in bar 2, the response in bar 3, air in bar 4   (his example)
     two   call in bars 1-2, the response in bars 3-4
     last  the hook plays bars 1-3, the response takes bar 4
   No spacing = the answer in the gap right after the call, as v1.935. WIDE_OLD = no spacing is dealt.
   Two more from the timing research (Wim, 2026-12-18 evening: "add it to the handover"), TODAY only until his ear
   (deal: false keeps them out of talkSpacePick):
     one   ONE AND ONE: the hook calls in bar 1 and rests in bar 2; the answer starts a beat after the call's last note
           ends (gap: 4 16ths, on the 8th grid; in bar 1's own tail when the call ends early) and ends with bar 2; bars
           3-4 the same. The research's groove lock: a gap of about one beat.
     eight FOUR AND FOUR: the hook plays bars 1-4, the answer bars 5-8 (per: 8), the classic 8-bar period. The answer
           is written into the four written bars like the others (bar for bar from the hook's) and played in bars 5-8;
           the strings are silent in bars 1-4 (talkAnsBar, read by shapePatPass). The sequencer counts bars on past
           the 4-bar loop (x.bar), so this needs neither the 8-BARS toggle nor patB. */
let WIDE_OLD = false;
const TALK_SPACE = {
  bar: { call: [0], src: [0], ans: [2], n: 'A BAR APART', d: 'the hook calls in bar 1, a bar of air, the answer in bar 3' },
  two: { call: [0, 1], src: [0, 1], ans: [2, 3], n: 'TWO AND TWO', d: 'two bars of hook, then two bars of answer' },
  last: { call: [0, 1, 2], src: [2], ans: [3], n: 'THE LAST BAR', d: 'three bars of hook, the answer takes bar 4' },
  one: { call: [0, 2], src: [0, 2], ans: [1, 3], gap: 4, deal: false, n: 'ONE AND ONE', d: 'the hook calls, a beat of air, the answer, twice in four bars' },
  eight: { call: [0, 1, 2, 3], src: [0, 1, 2, 3], ans: [0, 1, 2, 3], per: 8, deal: false, n: 'FOUR AND FOUR', d: 'four bars of hook, then four bars of answer' }
};
function talkSpace() {
  const sp = S.players && S.players[TALK_ANS] && S.players[TALK_ANS].spec;
  return (sp && sp.fromHook === 'answer' && TALK_SPACE[sp.space]) || null;
}
/* the hook plays in this bar (true when no spacing is chosen). bar = the running bar count (x.bar): the four-bar
   spacings read it % 4, FOUR AND FOUR % 8 (the hook's half is bars 1-4) */
function talkHookBar(bar) {
  const T = talkSpace();
  if (!T) return true;
  if (T.per === 8) return ((bar % 8) + 8) % 8 < 4;
  return T.call.includes(((bar % 4) + 4) % 4);
}
/* the answer part plays its written notes in this bar: always, except in the hook's half of FOUR AND FOUR */
function talkAnsBar(bar) {
  const T = talkSpace();
  return !T || T.per !== 8 || ((bar % 8) + 8) % 8 >= 4;
}
/* which spacing suits this hook: by where its first phrase ends (a beat of silence). A one-bar phrase is answered a
   bar apart, a two-bar phrase two and two, a longer one in the last bar; the other spacings stay possible (the first
   6 deals in 10, the second 2.5, the third 1.5). */
function talkSpacePick(r) {
  if (WIDE_OLD) return null;
  const o = talkOcc('lead'),
    first = o.findIndex(x => x === 1);
  if (first < 0) return null;
  let end = 64,
    run = 0;
  for (let s = first; s < 64; s++) {
    run = o[s] ? 0 : run + 1;
    if (run >= 4) {
      end = s - 3;
      break;
    }
  }
  /* only the spacings without deal: false are dealt (ONE AND ONE and FOUR AND FOUR wait for Wim's ear) */
  const L = end <= 16 ? ['bar', 'two', 'last'] : end <= 32 ? ['two', 'last', 'bar'] : ['last', 'two', 'bar'],
    x = (r || Math.random)();
  return x < 0.6 ? L[0] : x < 0.85 ? L[1] : L[2];
}
function talkMap() {
  /* FOUR AND FOUR: the hook's four bars and the answer's four never sound together, so nothing starts inside */
  const T = talkSpace(),
    hook = talkOcc('lead').map((h, s) => (T && !T.call.includes(Math.floor(s / 16)) ? 0 : h)),
    ans = talkOcc(TALK_ANS),
    inside = [];
  if (!(T && T.per === 8)) for (let s = 0; s < 64; s++) if (ans[s] === 1 && hook[s] === 2) inside.push(s);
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
