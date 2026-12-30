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
   Two more from the timing research (Wim, 2026-12-18 evening: "add it to the handover"). He judged both blind that evening, 4 stars each, and they are
   dealt since 2026-12-30 ("Hook and answer timing go ahead"); SPACE3_OLD = the three above only:
     one   ONE AND ONE: the hook calls in bar 1 and rests in bar 2; the answer starts a beat after the call's last note
           ends (gap: 4 16ths, on the 8th grid; in bar 1's own tail when the call ends early) and ends with bar 2; bars
           3-4 the same. The research's groove lock: a gap of about one beat.
     eight FOUR AND FOUR: the hook plays bars 1-4, the answer bars 5-8 (per: 8), the classic 8-bar period. The answer
           is written into the four written bars like the others (bar for bar from the hook's) and played in bars 5-8;
           the strings are silent in bars 1-4 (talkAnsBar, read by shapePatPass). The sequencer counts bars on past
           the 4-bar loop (x.bar), so this needs neither the 8-BARS toggle nor patB. */
let WIDE_OLD = false,
  SPACE3_OLD = false;
const TALK_SPACE = {
  bar: { call: [0], src: [0], ans: [2], n: 'A BAR APART', d: 'the hook calls in bar 1, a bar of air, the answer in bar 3' },
  two: { call: [0, 1], src: [0, 1], ans: [2, 3], n: 'TWO AND TWO', d: 'two bars of hook, then two bars of answer' },
  last: { call: [0, 1, 2], src: [2], ans: [3], n: 'THE LAST BAR', d: 'three bars of hook, the answer takes bar 4' },
  one: { call: [0, 2], src: [0, 2], ans: [1, 3], gap: 4, n: 'ONE AND ONE', d: 'the hook calls, a beat of air, the answer, twice in four bars' },
  eight: { call: [0, 1, 2, 3], src: [0, 1, 2, 3], ans: [0, 1, 2, 3], per: 8, n: 'FOUR AND FOUR', d: 'four bars of hook, then four bars of answer' }
};
function talkSpace() {
  const sp = S.players && S.players[TALK_ANS] && S.players[TALK_ANS].spec;
  return (sp && ANS_SPACED.includes(sp.fromHook) && TALK_SPACE[sp.space]) || null;
}
/* the answer cards a spacing goes with (Wim, 2026-12-30: "Answer timing for the other relevant answer cards as well"): the phrase and stab cards. The held,
   shadowing and joining ways play with the hook, so they have none. */
const ANS_SPACED = ['answer', 'brass', 'keys', 'lick', 'arp', 'gram'];
/* the room a spacing leaves the seats and the grammar answer: per answer bar [a, b], a = the 16th before the answer may start, b = where it ends (as a
   hook gap in strSeat / strGram: a is the last step that is not theirs). A call bar without a hook note leaves none; ONE AND ONE starts T.gap 16ths after the
   call's last note. */
function talkSpaceGaps(T, o) {
  const G = [];
  T.src.forEach((sb, k) => {
    const B = sb * 16;
    let e = -1;
    for (let s = B; s < B + 16; s++) if (o[s]) e = s;
    if (e < 0) return;
    const b = (T.ans[k] + 1) * 16;
    let a = T.ans[k] * 16 - 1;
    if (T.gap) {
      while (e + 1 < 64 && o[e + 1] === 2) e++;
      a = e + T.gap;
    }
    if (b - a >= 6) G.push([a, b]);
  });
  return G;
}
/* the hook as those cards see it: silent outside its call bars (FOUR AND FOUR: silent altogether, the halves never meet) */
const talkSpaceOcc = (T, o) => o.map((x, s) => (T.per === 8 || !T.call.includes(Math.floor(s / 16)) ? 0 : x));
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
   bar apart or one and one, a two-bar phrase two and two, a longer one in the last bar or four and four; the other
   spacings stay possible. The shares: SPACE_W, in hundredths (over all hooks ONE AND ONE is about one in four, FOUR AND
   FOUR one in twenty; measured with tools/lab/spacecensus.mjs). */
const SPACE_W = {
  short: { bar: 42, one: 32, two: 15, last: 8, eight: 3 },
  two: { two: 45, one: 15, last: 20, bar: 12, eight: 8 },
  long: { last: 45, two: 20, one: 12, bar: 11, eight: 12 }
};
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
  let x = (r || Math.random)();
  if (SPACE3_OLD) {
    const L = end <= 16 ? ['bar', 'two', 'last'] : end <= 32 ? ['two', 'last', 'bar'] : ['last', 'two', 'bar'];
    return x < 0.6 ? L[0] : x < 0.85 ? L[1] : L[2];
  }
  x *= 100;
  const W = Object.entries(SPACE_W[end <= 16 ? 'short' : end <= 32 ? 'two' : 'long']);
  for (const [k, w] of W) if ((x -= w) < 0) return k;
  return W[0][0];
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
/* ---------- THE FITTER (2026-12-18, the ANSWER step, stage 2; lane file docs/handoffs/answer-step.md) ----------
   Every card on the answer step passes one fitter, so any card (a library strings card, a card made from the hook,
   later brass or piano stabs) plays around the hook the same way. Part 1, TIMING, here: an answer note never starts
   INSIDE a sounding hook note (talkMap().inside, the timing number that follows Wim's stars). An entry (ansFitEntry)
   that does is moved to the nearest free step within an 8th (an 8th-grid note stays on the 8th grid), as COUNTERS THE HOOK moves its own starts: onto a hook start (the
   two play together) or into the hook's silence, but not onto a silent step right before a hook start (a flam);
   later before earlier at the same distance; a held note keeps where it ends. With no free step it is left out.
   Part 2, NOTES, is the strings pass's seam (50i-strpass.js, ansFitClash): it reads the hook's planned notes below.
   Runs in patFor (47-groove.js) for the answer part, on both pattern versions, against the hook version that plays
   with it; a locked or MINE answer part plays as written. ANSFIT_OFF = as before. */
let ANSFIT_OFF = false;
/* the hook's occupancy for one pattern version (1 start, 2 sounding, 0 silence), with a spacing's rest bars silent */
/* v1.969 speed: memo per pattern array (patFor hands out the same cached array until its sources change; the
   readers only read). Keyed by the array and the spacing; the step planner asks this hundreds of times per bar. */
const TALK_OCC_MEMO = new WeakMap();
function talkOccOf(P) {
  if (P && typeof P === 'object') {
    const T = talkSpace(),
      m = TALK_OCC_MEMO.get(P);
    if (m && m.T === T && m.n === P.length) return m.o;
    const o = talkOccCalc(P, T);
    TALK_OCC_MEMO.set(P, { T, n: P.length, o });
    return o;
  }
  return talkOccCalc(P, talkSpace());
}
function talkOccCalc(P, T) {
  const o = Array(64).fill(0);
  if (!P || !P.length) return o;
  for (let s = 0; s < 64; s++) {
    const e = P[s % P.length];
    if (!e || e.ghost || !Object.keys(e).length) continue;
    const l = Math.max(1, Math.round(e.len || 1));
    o[s] = 1;
    for (let k = 1; k < l && s + k < 64; k++) if (!o[s + k]) o[s + k] = 2;
  }
  if (T && T.per !== 8) for (let s = 0; s < 64; s++) if (!T.call.includes(Math.floor(s / 16))) o[s] = 0;
  if (T && T.per === 8) o.fill(0); /* FOUR AND FOUR: the two halves never sound together */
  return o;
}
function ansFitOn(p) {
  if (ANSFIT_OFF || p !== TALK_ANS) return false;
  const A = S.players[p],
    L = S.players.lead;
  if (!A || !L || !L.pat || !mayAlterPat(p)) return false;
  return !ownHeld(A.spec);
}
/* which notes the timing part fits: the ENTRIES that sound like a second melody or a new held voice (a line note,
   the counter melody, a swell, a held chord note of an 8th or more). The short accompaniment figures keep their
   rhythm, as the guitar's chank does: hits and stabs, pizzicato ostinatos, the 16ths of a run (one gesture that
   lands where the hook comes back). First version (every start fitted) on the 20 frozen grooves: a pizzicato
   ostinato lost its beat notes and a run lost its first half (strings chord tone on the beat -3.1 points). Their
   pitches are still judged by the note part. */
function ansFitEntry(e) {
  if (e.t === 'run' || e.t === 'hit' || e.t === 'stab' || e.t === 'trem' || e.t === 'fall') return false;
  if (e.t === 'cm' || e.t === 'swell' || e.t === 'line') return true;
  return (e.len || 0) >= 2;
}
/* pat: the answer part's 64-step pattern; which: 'A' or 'B' (the hook version that plays with it) */
function ansFit(p, pat, which) {
  if (!ansFitOn(p) || !pat || pat.length < 64) return pat;
  const L = S.players.lead,
    o = talkOccOf(patFor('lead', which === 'B' && L.patB && L.patB.length ? 'B' : 'A')); /* as the hook plays it (its bar-4 phrase included) */
  if (!o.some(x => x === 2)) return pat;
  const q = pat.slice(),
    live = e => e && !e.ghost && Object.keys(e).length,
    free = x => x >= 0 && x < 64 && !live(q[x]) && (o[x] === 1 || (o[x] === 0 && o[(x + 1) % 64] !== 1));
  let moved = 0,
    dropped = 0;
  for (let s = 0; s < 64; s++) {
    const e = q[s];
    if (!live(e) || o[s] !== 2 || e.fix || e.anch || e.lock || !ansFitEntry(e)) continue;
    /* a note on the 8th grid stays on it (an 8th later or earlier), a 16th note may move a 16th */
    const to = (s % 2 ? [1, -1, 2, -2] : [2, -2]).map(k => s + k).find(free);
    q[s] = null;
    if (to == null) {
      dropped++;
      continue;
    }
    const n = { ...e, fitFrom: s };
    if (n.len) n.len = Math.max(1, n.len - (to - s));
    q[to] = n;
    moved++;
    if (to > s) s = to; /* a moved note is not judged twice */
  }
  q.fit = { moved, dropped };
  return q;
}
/* PART 2's reading: the hook's planned pitches per step of the four bars ([] where silent), for the version 'A'
   or 'B', with a spacing's rest bars silent. One dealNotes call per hook pattern (cached by the pattern itself);
   what the hook really sounds can differ by a flourish or a knob, so the seam only acts on a clash it can see in
   both the plan and the sounding hook (50i-strpass.js). */
let ANSFIT_HC = { src: null, srcB: null, sp: null, A: null, B: null };
function talkHookNotes(which) {
  const L = S.players.lead;
  if (!L || !L.pat) return null;
  const sp = talkSpace(),
    useB = which === 'B' && L.patB && L.patB.length;
  if (ANSFIT_HC.src !== L.pat || ANSFIT_HC.srcB !== L.patB || ANSFIT_HC.sp !== sp) ANSFIT_HC = { src: L.pat, srcB: L.patB, sp, A: null, B: null };
  const k = useB ? 'B' : 'A';
  if (ANSFIT_HC[k]) return ANSFIT_HC[k];
  const P = patFor('lead', useB ? 'B' : 'A'),
    o = talkOccOf(P),
    out = Array(64).fill(null).map(() => []);
  let DN = null;
  try {
    DN = dealNotes('lead', P, null);
  } catch (e) {
    quiet(e);
  }
  if (DN && DN.length) {
    let cur = [];
    for (let s = 0; s < 64; s++) {
      if (o[s] === 1) cur = (DN[s % DN.length] || []).filter(isFinite).map(Math.round);
      out[s] = o[s] ? cur : [];
    }
  }
  return (ANSFIT_HC[k] = out);
}
/* the steps of the four bars where the hook plays (either version, as played): the moving figures of the answer
   part (the TRILL's shake) hold there and move in the hook's gaps (music guide 6.3) */
function talkHookBusy() {
  const L = S.players.lead;
  if (!L || !L.pat) return null;
  const a = talkOccOf(patFor('lead', 'A')),
    b = L.patB && L.patB.length ? talkOccOf(patFor('lead', 'B')) : a;
  return a.map((x, s) => !!(x || b[s]));
}
/* PART 2, NOTES: at absolute step A an answer tone m would sound a semitone, a tone or a minor 9th from a hook note
   the hook holds there for an 8th or more (its plan, talkHookNotes). The strings pass (50i-strpass.js) treats such a
   held tone like one the chord made wrong: it moves to the nearest tone the chord allows that rubs no hook note, or
   ends there. The hook has the floor: it is never the one that moves. */
const ANSFIT_RUB = [1, 2, 13];
function ansFitClash(A, m) {
  if (!isFinite(m) || !isFinite(A) || !ansFitOn(TALK_ANS)) return false;
  const v = Math.floor(Math.round(A) / 64) % 2 ? 'B' : 'A',
    s = ((Math.round(A) % 64) + 64) % 64,
    H = talkHookNotes(v);
  if (!H || !H[s] || !H[s].length) return false;
  const q = Math.round(m) - ansFitOct(v, H);
  return H[s].some(h => ANSFIT_RUB.includes(Math.abs(h - q)) && (H[(s + 1) % 64].includes(h) || H[(s + 63) % 64].includes(h)));
}
/* the plan's pitches are the card's own; the hook plays them in its lane (octave knob, register), so the plan is
   moved by whole octaves to where the hook really sounds: learned once per hook plan from a hook note sounding at
   the step being scheduled (the hook is planned before the strings on every 16th) */
function ansFitOct(v, H) {
  const k = 'oct' + v;
  if (ANSFIT_HC[k] != null) return ANSFIT_HC[k];
  if (typeof KPASSCTX === 'undefined' || !KPASSCTX || typeof SOUNDING === 'undefined') return 0;
  const P = H[((Math.round(KPASSCTX.v) % 64) + 64) % 64];
  if (!P || !P.length) return 0;
  for (const o of SOUNDING) {
    if (o[0] !== 'lead' || !(o[1] <= KPASSCTX.t + 0.03 && o[2] > KPASSCTX.t + 0.005)) continue;
    const same = P.filter(b => (((Math.round(o[3]) - b) % 12) + 12) % 12 === 0); /* only a note the plan agrees on */
    if (!same.length) continue;
    const near = same.reduce((a, b) => (Math.abs(b - o[3]) < Math.abs(a - o[3]) ? b : a));
    return (ANSFIT_HC[k] = Math.round(o[3]) - near);
  }
  return 0;
}
/* ---------- THE ANSWER STEP (2026-12-18, stage 3; lane file docs/handoffs/answer-step.md) ----------
   The strings step is the ANSWER step: its cards are an instrument plus a WAY OF RESPONDING to the hook, all made
   from the hook that plays and all through the fitter above. The ways (strFromHook, 24-generators.js):
     answer  ANSWERS THE HOOK    a phrase back (the call's notes echoed, with or without a spacing)
     hold    HOLDS, THEN ANSWERS one held note under each hook phrase, a short answer in some of its gaps
     shadow  SHADOWS THE HOOK    the hook's long notes doubled a third or a sixth below, nothing else
     trade   TRADES, THEN JOINS  answers in the gaps, then plays with the hook in the last bar(s)
     run     RUNS BACK TO THE HOOK, stabs STABS IN THE GAPS, with, counter: as before
   Three rules from the evidence (handoff, "What the evidence says"):
   - NOT EVERY GAP IS ANSWERED: per world a share of the hook's gaps, at most one answer per two bars (records 2.9
     hand-overs per 8 bars, Wim's 4-star grooves 2, his low ones 11); the last gap of the four bars is always among
     them (the phrase seam, music guide 6.3).
   - THE LAST ANSWER OF THE EIGHT BARS DIFFERS FROM BAR 4's: bars 1-4 end open (on the fifth, the question), bars 5-8
     (patB, makeB) come home on the root with the contour turned the other way (the classic 4 + 4 period).
   - ANS_WORLD: which ways a world deals first, the share of gaps answered, notes per answer phrase (the hook phrase
     lengths of music guide 2: rink 2.75 beats / 4 notes .. cosmic 6.7 / 8; an answer is shorter than its call),
     the shadow's interval. FRENCH (= HOUSE): the hook sits inside the filtered loop, so stabs and held notes lead.
   Shipped (Wim, blind, strong for OPEN, THEN HOME, 2026-12-19): the strings step as before (ANSWER_OLD) is gone. */
/* THE SEATS (stage 4, 2026-12-18): who takes the answer. A seat is an instrument with its own way of answering;
   the first one is BRASS STABS (Wim: "stabby brass responses"): BRASS STAB (pbrstab, mi-worklet.js), a horn-stab
   patch on the strings' own voices: the strings are silent while the brass card answers, so it swaps, it does not
   add a voice (Wim: "if they don't play at the same time they don't need a new voice"). It plays short, close,
   harmonised chord stabs in some of the hook's gaps, pushed a
   16th ahead of the beat (arranging practice: horn stabs are close voicings, often pushed), one or two a gap, the
   last stab of the eight bars with a brass fall. A seat's card always plays its own sound (STR_HOOK[k].snd).
   Not dealt in COSMIC (sparse pads) or FRENCH (= HOUSE: piano / organ stabs are its seat, later).
   BRASS_SEAT_OFF = no seat is dealt (the step as v1.950); the brass card stays buildable for its TODAY items. */
let BRASS_SEAT_OFF = false;
/* SEATS_OFF (2026-12-19) = ORGAN STABS, GUITAR LICK and SYNTH ARP are not dealt (the step as v1.952). Wim: every seat
   can appear in all four styles; each style deals its home seat first (FRENCH organ, LIVE and BOOGIE guitar and brass,
   ITALO arp), the others lower. Their sounds (mi-worklet.js) are on the strings' voices too: ORGAN STAB (porgstab),
   GUITAR LICK (pgtrlick), SYNTH ARP (parpsyn). */
let SEATS_OFF = false;
/* ARPSEAT_OFF (main publish 2026-12-19) = the SYNTH ARP seat is not dealt outside ITALO: Wim, blind, seat-arp-f31-live
   (LIVE), AS DEALT strong. ITALO deals it again (Wim, 2026-12-20, after the ITALO blind pairs, a split: "Leave the arp
   its good"; docs/listening/chat-2026-12-20-italo-synth-arp-blind.txt). Its card stays buildable everywhere. */
let ARPSEAT_OFF = true;
const ANS_SEATS = ['brass', 'keys', 'lick', 'arp'];
const STR_HOOK_SEAT = ANS_SEATS;
const ANS_WORLD = {
  live: { ways: ['answer', 'gram', 'brass', 'lick', 'hold', 'trade', 'keys', 'run', 'shadow', 'arp', 'counter'], rate: 0.5, notes: 4, third: 1 },
  boogie: { ways: ['brass', 'gram', 'lick', 'trade', 'answer', 'hold', 'keys', 'run', 'arp', 'stabs', 'shadow'], rate: 0.6, notes: 4, third: 1 },
  italo: { ways: ['arp', 'gram', 'shadow', 'answer', 'brass', 'run', 'hold', 'keys', 'trade', 'lick', 'counter'], rate: 0.5, notes: 3, third: 1 },
  cosmic: { ways: ['shadow', 'arp', 'gram', 'hold', 'with', 'answer', 'keys', 'brass', 'lick', 'counter'], rate: 0.35, notes: 5, third: 0 },
  french: { ways: ['keys', 'gram', 'hold', 'stabs', 'with', 'arp', 'brass', 'shadow', 'lick'], rate: 0.4, notes: 2, third: 0 },
  alias: { ny: 'live' },
  def: 'live'
};
function ansWorld() {
  const w = (S && S.world) || ANS_WORLD.def;
  return ANS_WORLD[ANS_WORLD.alias[w] || w] || ANS_WORLD[ANS_WORLD.def];
}
/* which of the hook's gaps G ([a, b] pairs, in order) get an answer: the last one always, then the longest ones,
   each kept with the world's share, never two answers within two bars (32 16ths) of each other */
function ansGapsPick(G, rr) {
  if (G.length < 2) return G;
  const W = ansWorld(),
    last = G[G.length - 1],
    keep = [last],
    rest = G.slice(0, -1).sort((x, y) => y[1] - y[0] - (x[1] - x[0]) || x[0] - y[0]);
  for (const g of rest) {
    if (rr() >= W.rate) continue;
    if (keep.some(k => Math.abs(k[0] - g[0]) < 32)) continue;
    keep.push(g);
  }
  return G.filter(g => keep.includes(g));
}
/* the ways the answer step deals, the world's first ways most often: n distinct kinds among those `has` allows */
function ansWaysPick(n, has, r) {
  const L = ansWorld().ways.filter(k => has(k) && !(GRAMANS_OFF && k === 'gram') && !(BRASS_SEAT_OFF && k === 'brass') && !(SEATS_OFF && k !== 'brass' && ANS_SEATS.includes(k)) && !(ARPSEAT_OFF && k === 'arp' && S.world !== 'italo')),
    out = [];
  while (out.length < n && L.length) {
    const w = L.map((k, i) => 1 / (i + 1) / (1 + 2 * memT('hstr', (STR_HOOK[k] || {}).n))),
      t = w.reduce((a, b) => a + b, 0);
    let x = (r || Math.random)() * t,
      i = 0;
    while (i < L.length - 1 && (x -= w[i]) > 0) i++;
    out.push(L.splice(i, 1)[0]);
  }
  return out;
}
/* bars 5-8 of the groove (no song track): an answer card made from the hook plays its second version there, so
   its last answer differs from bar 4's (makeB writes it). Song mode keeps its own A / B per block. */
const ANS_HALF = ['answer', 'hold', 'shadow', 'trade', 'brass', 'keys', 'lick', 'arp', 'gram'];
/* a seat card plays the strings part now (its own sound, its own idiom: no string flourishes, no lane moves) */
function ansSeatNow() {
  const P = S.players && S.players[TALK_ANS];
  return !!(P && P.spec && (ANS_SEATS.includes(P.spec.fromHook) || P.spec.fromHook === 'gram')); /* the grammar answer plays on a seat's voice */
}
function ansHalfB(bar) {
  if (!isFinite(bar) || ((bar % 8) + 8) % 8 < 4) return false;
  const P = S.players && S.players[TALK_ANS];
  return !!(
    P &&
    P.spec &&
    ANS_HALF.includes(P.spec.fromHook) &&
    P.patB &&
    P.patB.length &&
    P.patB !== P.pat &&
    !P.kept
  );
}
/* ---------- THE VOCAL HAS THE FLOOR (2026-12-19, ANSWER lane stage 5; docs/handoffs/answer-step.md) ----------
   A vocal is audio placed while playing (voxSinging reads its activity, 50c-synergy.js). Before, the hook rested note by
   note wherever the vocal sang (leadNote), which chopped its phrases into fragments; and the answer card kept answering
   over the vocal. Now the vocal joins the floor rule, the newest lead has the floor:
   - THE HOOK PHRASE BY PHRASE (voxFloorRest): at the first note of a hook phrase (a note more than three 16ths after the
     last one ended, or two bars into a phrase that never pauses) the hook decides once: the vocal sings now or within
     two 16ths -> the whole phrase rests; else the phrase plays, so the hook answers in the vocal's gaps, until the voice comes in.
   - THE ANSWER PART HOLDS (playStr, 50-sequencer.js): an answer card's answer notes (resp / seat) rest while the vocal
     sings; a strings answer card holds one chord tone under the vocal instead, to the end of the bar (a seat card just
     rests: an organ or a guitar lick has no hold). Where the vocal leaves a gap, the answer card answers it: the vocal's
     own answer take and the instrumental answer take turns.
   VOXFLOOR_OFF = as before (the hook muted note by note, the answer card over the vocal). */
let VOXFLOOR_OFF = false;
const VOXF = { start: -9, lastEnd: -9, rest: false, holdEnd: -9 };
function voxFloorRest(t, len) {
  const d = sd(),
    F = VOXF;
  if (t < F.start - 0.05) {
    F.start = -9; /* a new pass (stop, seek, a TODAY side): the floor starts over */
    F.lastEnd = -9;
    F.holdEnd = -9;
  }
  if (t > F.lastEnd + 3 * d || t - F.start > 32 * d) {
    F.start = t;
    F.rest = voxSinging(t) || voxSinging(t + 2 * d);
  } else if (!F.rest && voxSinging(t)) F.rest = true; /* 2026-12-24: a phrase that began just before the voice ran on under her whole line; now it stops where she comes in */
  F.lastEnd = Math.max(F.lastEnd, t + (len || d));
  return F.rest;
}
/* ---------- THE GLUE, piece 2: SHARED PUSHES, OWNED BY THE TALK MAP (2026-12-19, docs/archive/lanes/glue.md) ----------
   A push = the 16th before a bar line, where the band lands the next bar's downbeat early and holds it into the bar
   (an anticipation: the same note, earlier and one 16th longer, already on the next chord; never an extra note). On
   records two or more parts share 39 % of the pushed 16ths, on 200 lab grooves 22 %, and every part pushed on its own
   dice (the keys card's PUSH knob, the bass's, the B LIFT). Now this track says where the band pushes and bass, keys
   and guitar read it; no part decides a bar-line push by itself (the keys card's own PUSH is no longer dealt).

   talkPushes(x)  the pushed 16ths of the four bars, about one push per two bars: the lines into bar 2 (15) and bar 3
                  (31). A line is pushed only where two or more of bass / keys / guitar land it together: keys and guitar
                  join with their downbeat note; the bass keeps beat one and joins only when it already plays that 16th.
                  Not into bar 4 (the bars before the phrase end keep their own weight: the lab's turn density fell with
                  it) and never the phrase end (into bar 1): one part owns it (50a-phrase-own.js), as the band hit stands
                  down there. The hook and the strings are free: they may land with the push or
                  let it pass. Read from the parts' own patterns (patFor 'A'); the pushes stay inside the four bars,
                  so every pass of the loop plays them the same.
   pushPat(p, L, x) the bar's view of a part's pattern with the track applied: the downbeat note moved onto the push
                  16th (gpush: the player takes the next chord; nx for the bass), the note before it trimmed so it
                  ends there; in the next bar's view the downbeat left empty (read from that bar's view, so the two
                  always agree). A locked part and a part the user wrote play as written. Groove only (song mode
                  keeps its arranger).
   PUSH_OFF = as before (no track; new keys cards deal their own PUSH again). Read per step: the side switches live. */
let PUSH_OFF = false;
const PUSH_PARTS = ['bass', 'keys', 'chank'];
const pushOnset = e => !!(e && typeof e === 'object' && Object.keys(e).length && !e.ghost);
/* may this downbeat note move a 16th earlier (a plain chord stroke or bass note, not an approach or a single line note) */
function pushMovable(p, e) {
  if (!pushOnset(e)) return false;
  if (p === 'bass') return false; /* the bass keeps beat one (records: a bass start on the one in nearly every bar; the first lab run of
     the track moved it and bs_on_one fell from +0.18 to -0.97 sd): it joins a push only when it already plays that 16th */
  if (p === 'chank') return e.ln == null && e.k !== 'd' && e.k !== 'g';
  /* CHORDS BATCH 2 stage B, THE BAR ANCHOR (KANCHOR_OFF): a held keys card or a pad is the part that anchors the bar, so
     it keeps its one like the bass and joins a push only where it already plays that 16th (the pushes had taken step 0
     from held cards 63 -> 43 % and pads 100 -> 75 % in LIVE). Stab keys still push; the bass anchors under them. */
  if (p === 'keys' && keysAnchors()) return false;
  return true;
}
const keysAnchors = () => !KANCHOR_OFF && typeof bedCov === 'function' && bedCov(patFor('keys', 'A')) >= BED.T;
const pushHere = p => {
  const P = S.players && S.players[p];
  if (!P || !P.pat || !P.pat.some(Boolean) || P.lock || !mayAlterPat(p)) return false;
  if (S.mode === 'walk') {
    const i = WALK.indexOf(p);
    return i >= 0 && (i <= S.walk.step || !!S.walk.cur[p]);
  }
  return true;
};
const PUSH_MEMO = { src: null, out: [] };
function talkPushes(x) {
  if (PUSH_OFF || !x || x.track) return [];
  const A = PUSH_PARTS.map(p => (pushHere(p) ? patFor(p, 'A') : null));
  if (PUSH_MEMO.src && PUSH_MEMO.ka === KANCHOR_OFF && A.every((L, i) => PUSH_MEMO.src[i] === L)) return PUSH_MEMO.out;
  /* how many parts land the line at s (0 when none of them would move: nothing to push) */
  const lands = s => {
    const n = s + 1;
    let land = 0,
      move = 0;
    PUSH_PARTS.forEach((p, i) => {
      const L = A[i];
      if (!L || L.length < 64) return;
      if (pushOnset(L[s])) land++;
      else if (pushMovable(p, L[n])) {
        land++;
        move++;
      }
    });
    return land >= 2 && move >= 1 ? land : 0;
  };
  const out = [];
  if (lands(15)) out.push(15);
  if (lands(31)) out.push(31);
  PUSH_MEMO.src = A;
  PUSH_MEMO.ka = KANCHOR_OFF;
  PUSH_MEMO.out = out;
  return out;
}
const PUSH_VIEW = new WeakMap();
function pushPat(p, L, x) {
  if (PUSH_OFF || x.track || !L || L.length < 64 || !PUSH_PARTS.includes(p) || !pushHere(p)) return L;
  const lb = ((x.bar % 4) + 4) % 4,
    P = talkPushes(x),
    sAdd = lb * 16 + 15,
    sDrop = lb * 16 - 1,
    add = lb < 3 && P.includes(sAdd),
    drop = lb > 0 && P.includes(sDrop);
  if (!add && !drop) return L;
  const k = (add ? 'a' + sAdd : '') + (drop ? 'd' + sDrop : '') + (KANCHOR_OFF ? '' : 'k');
  let V = PUSH_VIEW.get(L);
  if (V && V[k]) return V[k];
  let out = L;
  const cp = () => (out === L ? (out = L.slice()) : out);
  if (drop) {
    /* the downbeat this part moved into the bar before: read from that bar's own view, so the two always agree */
    const pv = shapePatPass(p, { ...x, bar: x.bar - 1 });
    if (pv && pv[sDrop] && pv[sDrop].gpush && pushOnset(L[sDrop + 1])) cp()[sDrop + 1] = null;
  }
  if (add) {
    const raw = patFor(p, 'A'),
      s = sAdd,
      e = raw[s + 1];
    if (!pushOnset(out[s]) && pushMovable(p, e)) {
      cp()[s] = { ...e, len: (e.len || 1) + 1, gpush: 1, ...(p === 'bass' ? { nx: 1 } : {}), ...(e.ring ? { ring: e.ring + 1 } : {}) };
      /* the note before ends where the push begins */
      for (let q = s - 1; q >= Math.max(0, s - 16); q--) {
        const f = out[q];
        if (!pushOnset(f)) continue;
        if (q + (f.len || 1) > s) out[q] = { ...f, len: Math.max(0.5, s - q), ...(f.ring ? { ring: Math.min(f.ring, s - q) } : {}) };
        break;
      }
    }
  }
  if (!V) PUSH_VIEW.set(L, (V = {}));
  V[k] = out;
  return out;
}
/* ---------- THE LOCK PASS (2026-12-19, docs/archive/lanes/glue.md; Wim: "not changing cards but adapting cards") ----------
   Each new layer adapts the layers dealt before it: timing and lengths only, never a pitch, never which card. Audible
   as each layer lands (in the walk, a layer pulls only once it is on). Lab prototype first (tools/lab/lock.py, the
   same 200 seeds vs the records' 8-bar sections): the interlock distance 0.140 -> 0.075.
   - SHARED STARTS: a note of an earlier part that starts one 16th next to a later part's start (where the later part
     does not start on the earlier note's own 16th) moves onto it. A note on the beat stays, a bass note on a kick
     stays, nothing crosses a bar line or a half bar (a split chord), nothing moves into or out of the last half beat
     of a bar (it leans into the next chord: the bass's approaches, the keys' step-14 push, the push track) and nothing
     in the last half of bar 4 (the phrase end has one owner, 50a-phrase-own.js), one move per note; a held note keeps its end, a
     short one keeps its length; when it moves earlier, the note before ends where it now begins.
     Who pulls whom (LOCK_PULL): the keys pull the bass; the guitar and the hook pull the keys; the hook pulls the
     guitar. The hook never moves (it has the floor); the strings pull nobody (the answer fitter already fits them to
     the hook). In the lab, letting the hook or the guitar pull the bass overshot the records (hook on bass 74 % vs 67).
   - ENDS LOCK: a keys or guitar note that stops one 16th before a later part's start, with nothing of its own there,
     holds to it (the band cuts off and comes in together). Not the bass (its holds are bassHold's).
   - (tried and dropped: OUT OF THE WAY, a held note ending where a later part starts within a fifth: it halved the
     keys bed, 55 -> 25 % sounding vs the records' 59.)
   Read from the pullers' own patterns (patFor 'A', the hook as it plays with a spacing), so every pass of the loop
   adapts the same; runs in shapePatPass before the push track. Groove only (song mode keeps its arranger); a locked
   part and a part the user wrote play as written. LOCKPASS_OFF = as before. */
let LOCKPASS_OFF = false;
const LOCK_PULL = { bass: ['keys'], keys: ['chank', 'lead'], chank: ['lead'] };
const LOCK_HOLD = { keys: 1, chank: 1 };
function lockStarts(q) {
  if (!pushHere(q)) return null;
  const P = patFor(q, 'A');
  if (!P || P.length < 64) return null;
  /* v1.969 speed: one reading per pattern array (and, for the hook, per occupancy reading); same arrays back */
  const o = q === 'lead' ? talkOccOf(P) : null,
    m = LOCK_STARTS_MEMO.get(P);
  if (m && m.o === o) return m.st;
  const st = o ? o.map(x => x === 1) : Array.from({ length: 64 }, (_, s) => pushOnset(P[s]));
  LOCK_STARTS_MEMO.set(P, { o, st });
  return st;
}
const LOCK_STARTS_MEMO = new WeakMap();
function lockMovable(p, e) {
  if (!pushOnset(e) || e.fix || e.anch || e.lock || e.gpush) return false;
  if (p === 'bass') return e.tone !== 'x' && e.ap == null && !e.ln && e.lnTo == null;
  if (p === 'chank') return e.ln == null && e.k !== 'g';
  return true;
}
const LOCK_VIEW = new WeakMap();
function lockPat(p, L, x) {
  if (LOCKPASS_OFF || x.track || !L || L.length < 64 || !LOCK_PULL[p] || !pushHere(p)) return L;
  const S0 = LOCK_PULL[p].map(lockStarts);
  if (!S0.some(Boolean)) return L;
  let V = LOCK_VIEW.get(L);
  if (V && V.src.length === S0.length && V.src.every((a, i) => a === S0[i] || (a && S0[i] && a.join() === S0[i].join()))) return V.out;
  const D = S.players.drums && S.players.drums.pat,
    kick = s => !!(D && D.length && D[s % D.length] && D[s % D.length].k),
    q = L.slice(),
    moved = new Set();
  let n = 0;
  for (const st of S0) {
    if (!st) continue;
    for (let s = 0; s < 64; s++) {
      const e = q[s];
      if (st[s] || s % 4 === 0 || moved.has(s) || !lockMovable(p, e)) continue;
      /* the last half beat of a bar leans into the next chord (the bass's approaches, the keys' step-14 push): it stays */
      if (s % 16 >= 14 || s >= 56 || (p === 'bass' && kick(s))) continue; /* ... and the phrase end has one owner (50a-phrase-own.js) */
      const t = [s - 1, s + 1].find(
        t => t >= 0 && t < 56 && t % 16 < 14 && st[t] && !pushOnset(q[t]) && Math.floor(t / 16) === Math.floor(s / 16) && !(t > s && t % 8 === 0)
      );
      if (t == null) continue;
      const len = e.len || 1;
      q[s] = null;
      q[t] = { ...e, len: len <= 1 ? len : Math.max(1, len - (t - s)), lockFrom: s };
      if (t < s)
        for (let u = t - 1; u >= Math.max(0, t - 16); u--) {
          const f = q[u];
          if (!pushOnset(f)) continue;
          if (u + (f.len || 1) > t) q[u] = { ...f, len: Math.max(0.5, t - u) };
          break;
        }
      moved.add(t);
      n++;
    }
  }
  if (LOCK_HOLD[p])
    for (let s = 0; s < 64; s++) {
      const e = q[s];
      if (!pushOnset(e) || e.gpush) continue;
      const end = s + (e.len || 1),
        t = end + 1;
      if (end !== Math.round(end) || t >= 56 || Math.floor(t / 16) !== Math.floor(s / 16) || pushOnset(q[end])) continue;
      if (!S0.some(st => st && st[t])) continue;
      q[s] = { ...e, len: (e.len || 1) + 1, lockHold: 1 };
      n++;
    }
  const out = n ? q : L;
  LOCK_VIEW.set(L, { src: S0, out });
  return out;
}
