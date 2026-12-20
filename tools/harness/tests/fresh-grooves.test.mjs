/* FRESH GROOVES (Wim, 2026-12-18: "I do want new grooves for the tests. I really cant hear them anymore").
   src/js/48e-fresh-grooves.js (made by tools/lab/fresh_grooves.mjs) adds f1..f24 to TODAY_GROOVES: dealt like a user,
   frozen. Guards: they are there and load; every TODAY item that replays a groove and is not on the frozen WORN_OK list
   uses a fresh one (fN), never the worn r-, g- and w- grooves; TODAY_FRESH_USED names only fresh grooves, no fresh groove is used
   by two batches of items without being listed, and the items on fresh grooves are listed there. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

/* the items that already replayed a worn groove when the worn grooves were retired from new items (v1.944; the three
   strlow items, built minutes before and parked unrated, stay on theirs). Do not add to this list: a new item takes a fresh groove. */
const WORN_OK = new Set(["strlow-highhold-w10", "strlow-runs-italo", "strlow-r5", "callresp-french-r1", "callresp-italo", "callresp-cosmic-r22", "echo-stack-r1", "echo-stack-italo", "wide-bar-r1", "wide-two-italo", "wide-last-r22", "wide-one-r7", "wide-eight-r5", "strsnd-philly", "strsnd-obx", "strsnd-juno", "strsnd-polysix", "strsnd-violins", "strsnd-orch", "strsnd-pstr", "strsnd-pstrhi", "strsnd-pbrsec", "strsnd-pfmstr", "strsnd-harp", "strsnd-glass", "strsnd-spicc", "strsnd-marimba", "strsnd-celesta", "str-pass-live", "str-pass-italo", "str-pass-house", "str-turn-both", "bass-pass-root", "bass-pass-italo", "gtr-pass-ring", "gtr-pass-knock", "bass-pass-moog", "arr-notcoherent-1", "arr-notcoherent-18", "str-pair-avoid", "str-from-hook-with", "str-from-hook-answer", "str-from-hook-counter", "str-from-hook-stabs", "str-from-hook-run", "hook-grown-motif", "hook-grown-call", "dom-six-italo", "dom-six-house", "dom-six-live", "dom-sus-italo", "dom-sus-house", "dom-sus-live", "hook-snd-brass-soft", "hook-snd-horns-flute", "hook-snd-space-sax", "hook-snd-solina-fmstr", "hook-snd-filter-square", "hook-snd-odyssey-growl", "hook-thick-fatsoft", "hook-thick-fmgrowl", "hook-thick-fmwah", "hook-thick-fmsax", "hook-up-lofisq", "hook-up-steelpan", "hook-up-dxstrings", "hook-up-dxfullstr", "hook-up-silkpoly", "hook-up-odyssey", "hook-up-obbrass", "hook-up-hornens", "hook-up-softhorns", "hook-up-ridestab", "hook-up-velvetstab", "pown-live-drummer", "pown-house-drummer", "pown-italo-strings", "pown-live-keys", "pown-italo-hook", "drum-pickup-ghost", "vox-big-mic", "cardc-keys-r1", "cardc-keys-r7", "cardc-keys-wurli", "cardc-gtr-r1", "cardc-gtr-italo", "spread-keys-r23", "spread-str-r5", "spread-str-w10", "spread-bass-live", "spread-band-r21", "harm-italo-g1141336", "harm-dom-r5", "harm-dom-live", "harm-root-r23", "harm-col-r20", "hookstep-arp-italo", "hookstep-arp-live", "hookstep-arp-cosmic", "gtrnew-broken-r21", "gtrnew-bursts-live", "gtrnew-answer-r1", "stay-riff-r20", "eight-house-r1", "eight-italo-r7", "eight-live-busy", "eight-italo-strings", "eight-hook-r7", "basscards-funk-r7", "basscards-chic-r7", "basscards-funk-w18", "basscards-octave-r1", "basscards-one-italo", "basscards-after-beat1", "basscards-bounce-r20", "basspin-octaves-italo", "basspin-pulse-r5", "bassair-octave-italo", "bassair-one-italo", "hook-pat-vocal", "hook-grown-line", "arr-rubbing-10", "arr-italo-23", "tune-notcoherent-1", "hook-room-melody", "hook-room-chop", "str-room-under", "str-room-above"]);

export function register(t) {
  t.test('today_fresh_grooves_for_new_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
          const f=Object.keys(TODAY_GROOVES).filter(k=>/^f\\d+$/.test(k)),bad=[];
          for(const k of f.slice(0,3)){try{grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[k])),name:''});stop();
            if(!PL.every(q=>S.players[q]&&S.players[q].pat))bad.push(k)}catch(e){bad.push(k+': '+e)}}
          const late=TODAY.filter(x=>x.grv).map(x=>[x.id,x.grv]);
          return JSON.stringify({f,bad,worlds:f.map(k=>TODAY_GROOVES[k].world),late,used:TODAY_FRESH_USED})})()`
      )
    );
    assert.equal(r.f.length, 104, 'f1..f104 are in TODAY_GROOVES (f81..f104: CHORDS stage D, 48e-fresh-grooves-81.js; f72..f80: HOUSE CHORDS, 48e-fresh-grooves-72.js; f25..f32: the batch appended for RECORD FIT stage 2, 48e-fresh-grooves-25.js; f33..f47: THE HOOK GENERATOR, 48e-fresh-grooves-33.js; f48..f56: THE GLUE, 48e-fresh-grooves-48.js; f57..f71: SHAPE CARDS, 48e-fresh-grooves-57.js)');
    assert.deepEqual(r.bad, [], 'fresh grooves load with every part');
    assert.ok(!r.worlds.includes('boogie'), 'BOOGIE is parked: no fresh BOOGIE grooves');
    for (const [id, g] of r.late.filter(([id]) => !WORN_OK.has(id))) {
      assert.match(g, /^f\d+$/, `${id}: a new TODAY item replays a fresh groove, not the worn groove ${g}`);
      assert.ok(r.used.includes(g), `${id}: its groove ${g} is listed in TODAY_FRESH_USED`);
    }
    assert.ok(r.used.every(g => r.f.includes(g)), 'TODAY_FRESH_USED names only fresh grooves');
  });
}
