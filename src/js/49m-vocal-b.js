/* ---------- PATTERN B HAS VOCALS OF ITS OWN (2026-12-25, Wim: "make pattern b a full pattern like pattern a", "Yed") ----------
   Opening B gives its pages a copy of A's vocals (like every other layer). Change anything there and they are B's own; leave them as they were and there is one set again
   (voxHome), so a groove with one singer stays a groove with one singer. The set that is not on the screen waits in VOX_O. In the song a bar of pattern B sings from B's
   set (voxWith, vlStepBegin), and B's HOOK vocal sings on every tile that plays B, the verses first of all: A's sings on the hook and the peak as before. */
let VOX_O = null /* {vox, plan, man, comp} */,
  VOX_SLOT = 'A' /* whose vocals S.vox holds now */,
  VOX_SW = false;
const voxOwn = () => !!VOX_O,
  /* every vocal of the groove, whichever pattern: is somebody still singing, stop them all, render them all */
  voxAll = () => (VOX_O ? S.vox.concat(VOX_O.vox) : S.vox),
  voxCopy = q => ({ ...q, live: [], liveEnd: 0, liveG: null }),
  voxGrab = () => ({ vox: S.vox, plan: S.voxPlan, man: S.voxManual, comp: S.boothComp });
function voxSetIn(o) {
  S.vox = o.vox;
  S.voxPlan = o.plan || null;
  S.voxManual = o.man || null;
  if (o.comp) S.boothComp = o.comp;
  else delete S.boothComp;
}
function voxX() {
  const now = voxGrab();
  voxSetIn(VOX_O);
  VOX_O = now;
  VOX_SLOT = VOX_SLOT === 'B' ? 'A' : 'B';
}
/* run fn with this pattern's vocals in place */
function voxWith(pat, fn) {
  if (!VOX_O || pat === VOX_SLOT) return fn();
  voxX();
  try {
    return fn();
  } finally {
    voxX();
  }
}
/* the loop's and the vocals' pattern at once: planning a tile, what a tile says */
const patWith = (pat, fn) => chWith(pat, () => voxWith(pat, () => loopWith(pat, fn)));
const barPat = b => (b && b.vPat ? 'B' : 'A');
/* are B's vocals different from A's? the same recording with the same settings and places is the same */
function voxDiffer() {
  if (!VOX_O) return false;
  const s = o =>
    o.vox.map(q => {
      const k = VOX_PAD_KEYS(q);
      Object.keys(k).forEach(x => (/^(live|_)/.test(x) || !k[x]) && delete k[x]);
      return q.buf ? k : 0;
    });
  const a = voxGrab(),
    man = o => o.vox.map((q, i) => (q.buf && o.man && o.man[i] ? (o.plan || [])[i] : 0));
  return (
    a.vox.some((q, i) => (q.buf || null) !== (VOX_O.vox[i].buf || null)) || JSON.stringify([s(a), man(a)]) !== JSON.stringify([s(VOX_O), man(VOX_O)])
  );
}
/* the pages go to this pattern (pbEnter) */
function voxTo(to) {
  if (VOX_SLOT === to) return;
  if (to === 'B' && !VOX_O) {
    const a = voxGrab();
    VOX_O = { ...a, vox: S.vox.map(voxCopy), plan: a.plan && a.plan.slice(), man: a.man && a.man.slice(), comp: a.comp && JSON.parse(JSON.stringify(a.comp)) };
  }
  if (to === 'A' && !voxDiffer()) return voxHome();
  voxX();
}
/* one set of vocals: A's */
function voxHome() {
  if (VOX_SLOT === 'B') voxX();
  VOX_O = null;
}
/* with pattern B open: A's vocals again */
function voxSame() {
  const a = VOX_O;
  if (VOX_SLOT !== 'B' || !a) return;
  const keep = voxGrab();
  voxAll().forEach(voxStop1);
  voxSetIn({ ...a, vox: a.vox.map(voxCopy), plan: a.plan && a.plan.slice(), man: a.man && a.man.slice() });
  refreshWalk();
  saveSoon();
  toastAct('VOCALS: the same as in pattern A.', 'UNDO', () => {
    if (VOX_SLOT !== 'B') return;
    voxSetIn(keep);
    refreshWalk();
    saveSoon();
  });
}
function voxStop1(q) {
  (q.live || []).forEach(s => {
    try {
      s.stop();
    } catch (e) {
      quiet(e);
    }
  });
  q.live = [];
  q.liveEnd = 0;
}
/* somebody still sings at time t (test: only count these) */
const voxRing = (t, test) => voxAll().some(q => q.liveEnd > t && (!test || test(q)));
/* one vocal as a record in the store, and back */
async function voxRecPut(q) {
  if (!q || !q.buf) return null;
  const rec = auCompact({ L: q.buf.getChannelData(0), sr: q.buf.sampleRate, name: q.name || '', credit: q.credit || null });
  rec.pad = VOX_PAD_KEYS(q);
  return { id: await auPut(rec), pad: rec.pad, name: rec.name, credit: rec.credit };
}
async function voxRecGet(r) {
  const rec = r && auExpand(await auGet(r.id));
  if (!rec) return null;
  const b = ctx.createBuffer(1, rec.L.length, rec.sr);
  b.getChannelData(0).set(rec.L);
  return { ...r.pad, buf: b, name: r.name || '', credit: r.credit || null, live: [], liveEnd: 0, liveT: 0 };
}
/* B's set for a save: the same recording can be in A too, so the settings travel here, not on the shared record */
async function voxSetPut() {
  if (!voxDiffer()) return null;
  const o = VOX_SLOT === 'B' ? voxGrab() : VOX_O,
    r = { v: [], plan: o.plan, man: o.man, comp: o.comp };
  for (const q of o.vox) r.v.push(await voxRecPut(q));
  return JSON.parse(JSON.stringify(r));
}
async function voxSetGet(r) {
  voxHome();
  if (!r) return;
  const vox = [];
  for (let i = 0; i < S.vox.length; i++) vox.push((await voxRecGet(r.v[i])) || { buf: null, tune: 0, stut: false, echo: false, loop: 0, worn: 0, nudge: 0 });
  VOX_O = { vox, plan: r.plan, man: r.man, comp: r.comp };
}
