/* ---------- RATE GROOVES (dev): a random groove, your verdict, NEXT ----------
   Re-added 2026-12-16 on Wim's word (the REVIEW sheet was deleted in the 2026-12-15 dev cleanup;
   its preview machinery — revDeal / revTake / revStart / revFadeStop / the rev* store — survived
   in 48-review.js and is what this sheet stands on). Not a listening test like TODAY: this one
   deals a FRESH random groove every time, through the real dealer in the real session state
   (the dealer has a memory, so a seed alone does not re-deal identically — the record's full
   snapshot is what replays a rated groove exactly; seed + pack are kept as provenance),
   the pack rotates round-robin through all 11 packs so every world gets covered evenly, and
   every verdict is stored WITH the full groove snapshot and the dealt card on every part —
   so the log can be mined later: one card flagged again and again (an individual fault) or a
   part x world / card pair / progression that keeps drawing flags (a larger pattern).
   Ratings live in this browser only (localStorage 'dd_grate'); 📋 COPY LOG hands the whole
   log over as JSON, 📋 COPY SMALL the same log without snapshots or card specs (kilobytes,
   for reading and mining — it cannot replay a groove). Wim's groove is put back when the
   sheet closes (revTake/revClosed). */
const GRATE_KEY = 'dd_grate',
  /* the small fault vocabulary, in the app's own words (the connection principle's terms) */
  GRATE_REASONS = ['WRONG NOTES', 'RUBS', 'NO CONNECTION', 'TOO BUSY', 'BORING'];
let GR = null;
const grateLoad = () => {
  const o = revStore(GRATE_KEY);
  return o && Array.isArray(o.list) ? o : { list: [] };
};
const grateSaveAll = o => revPut(GRATE_KEY, o);

/* the dealt groove, captured for the record the moment it is dealt: facts + the card on
   every part (title for the eye, spec = the dealer's own encoding of the card, sound) +
   the full snapshot, so the exact groove can be replayed from the log alone */
function grateInfo(seed, packId) {
  const cards = {};
  REV_PARTS.forEach(p => {
    const c = (S.walk && S.walk.cur && S.walk.cur[p]) || {},
      snd = (SOUNDS[p] || []).find(q => q[0] === sndId(p));
    cards[p] = {
      title: c.title || null,
      spec: JSON.parse(JSON.stringify(S.players[p].spec || {})),
      snd: sndId(p),
      sndName: snd ? snd[1] : null
    };
  });
  let snap = null;
  try {
    snap = snapshot();
  } catch (e) {
    quiet(e);
  }
  return {
    t: new Date().toISOString(),
    ts: Date.now(),
    v: VERSION,
    seed,
    pack: packId,
    packName: curPack() ? curPack().n : packId,
    world: worldId(),
    bpm: S.bpm,
    key: keyLabel(),
    keyIx: S.key,
    scale: S.scale,
    slots: (S.slots || []).slice(),
    chordRate: S.chordRate || 1,
    swing: Math.round(swing() * 100),
    cards,
    snap
  };
}

/* one fresh deal: the next seed, the next pack in the rotation. The seed is provenance,
   not a replay key (the dealer's anti-repeat memory makes identical seeds deal differently
   back to back) — grateInfo's snapshot is the replay key. */
function grateDeal() {
  const seed = GR.base + GR.n,
    pack = PACKS[(GR.p0 + GR.n) % PACKS.length];
  /* the band's tips stay quiet while a test groove is dealt (the TODAY rule) */
  const _tips = [bandTip, sgtHint, theoryBite];
  bandTip = sgtHint = theoryBite = () => '';
  try {
    revDeal(seed, pack);
  } finally {
    [bandTip, sgtHint, theoryBite] = _tips;
  }
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  S.revOrder = null;
  PL.forEach(q => (S.players[q].mute = false));
  GR.cur = { info: grateInfo(seed, pack.id), draft: { st: 0, flags: {}, reasons: [], c: '' } };
  GR.n++;
}

/* NEXT was tapped: the verdict on the groove just heard becomes a record */
function grateCommit() {
  const o = grateLoad(),
    d = GR.cur.draft,
    flags = {};
  Object.keys(d.flags).forEach(p => {
    if (d.flags[p]) flags[p] = d.reasons.slice();
  });
  o.list.push({ ...GR.cur.info, stars: d.st, flags, comment: (d.c || '').trim() });
  grateSaveAll(o);
}

/* the whole log as JSON — the hand-over format for pattern mining */
function grateLogText() {
  return JSON.stringify({ app: 'Disco Dasco', v: VERSION, exported: new Date().toISOString(), ratings: grateLoad().list }, null, 1);
}

/* the small log: the same envelope, each rating cut down to the facts a reader
   needs — verdict, provenance, the card and sound names per part — with NO
   snapshot and no card specs, so a sitting's ratings ride in kilobytes where
   COPY LOG (whose snapshots replay the grooves) runs to a megabyte. */
function grateSmallText() {
  const ratings = grateLoad().list.map(r => {
    const cards = {};
    Object.keys(r.cards || {}).forEach(p => {
      const c = r.cards[p] || {};
      cards[p] = { title: c.title || null, sndName: c.sndName || null };
    });
    return {
      t: r.t,
      v: r.v,
      seed: r.seed,
      pack: r.pack,
      packName: r.packName,
      world: r.world,
      bpm: r.bpm,
      key: r.key,
      scale: r.scale,
      stars: r.stars,
      comment: r.comment,
      flags: r.flags,
      cards
    };
  });
  return JSON.stringify({ app: 'Disco Dasco', v: VERSION, exported: new Date().toISOString(), ratings }, null, 1);
}

function grateSheet() {
  ensureAudio();
  GR = {
    base: 100000 + Math.floor(Math.random() * 800000),
    p0: Math.floor(Math.random() * PACKS.length),
    n: 0,
    cur: null,
    clearArm: false
  };
  REV = { open: true, take: revTake(), item: null, ab: null, grate: true };
  revFadeStop(() => {
    grateDeal();
    REV.playing = 'grate';
    revStart();
    grateDraw();
  });
}

function grateDraw() {
  sheet(b => {
    b.classList.add('revbox');
    const say = el('p', 'revsay', 'Star it, flag what is not good, NEXT deals another. Nothing flagged and no stars is a verdict too: heard, nothing to say.'),
      total = grateLoad().list.length,
      info = GR.cur.info,
      d = GR.cur.draft,
      on = (e, yes) => (yes && e.classList.add('on'), e);
    b.append(
      el('h2', '', '🎲 RATE GROOVES'),
      el('p', 'revcov', total + ' RATED SO FAR · groove ' + GR.n + ' this sitting'),
      el('p', 'revname', info.packName + ' · ' + (info.world || '-').toUpperCase() + ' · ' + info.bpm + ' BPM · ' + info.key)
    );
    /* stars: the rating (tap the same star again to clear) */
    const starRow = el('div', 'frow revstars');
    [1, 2, 3, 4, 5].forEach(n =>
      starRow.append(
        on(
          btn(n + '★', () => {
            d.st = d.st === n ? 0 : n;
            grateDraw();
          }),
          d.st >= n
        )
      )
    );
    b.append(starRow);
    /* flag what's not good: any of the seven parts, as many as fit */
    b.append(el('p', 'revsay', 'NOT GOOD? TAP THE PARTS:'));
    const parts = el('div', 'grateparts');
    REV_PARTS.forEach(p => {
      parts.append(
        on(
          btn(LABEL[p], () => {
            d.flags[p] = !d.flags[p];
            grateDraw();
          }),
          !!d.flags[p]
        )
      );
    });
    b.append(parts);
    /* why: one small set, pinned on every flagged part (the comment carries the nuances) */
    const reasons = el('div', 'revchips');
    GRATE_REASONS.forEach(r =>
      reasons.append(
        on(
          btn(r, () => {
            const i = d.reasons.indexOf(r);
            if (i >= 0) d.reasons.splice(i, 1);
            else d.reasons.push(r);
            grateDraw();
          }),
          d.reasons.includes(r)
        )
      )
    );
    b.append(reasons);
    const cm = el('textarea', 'revcm');
    cm.rows = 2;
    cm.maxLength = 300;
    cm.placeholder = 'Anything else? (optional)';
    cm.value = d.c || '';
    cm.addEventListener('input', () => (d.c = cm.value));
    b.append(cm);
    const nav = row(
      btn(S.playing ? '■ STOP' : '▶ PLAY', () => {
        if (S.playing) return revFadeStop(grateDraw);
        REV.playing = 'grate';
        revStart();
        grateDraw();
      }),
      btn('NEXT ▸', () => {
        grateCommit();
        revFadeStop(() => {
          grateDeal();
          REV.playing = 'grate';
          revStart();
          grateDraw();
        });
      }, 'gold'),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(nav);
    b.append(
      row(
        btn('📋 COPY LOG (' + total + ')', () => revCopy(grateLogText(), m => (say.textContent = m))),
        btn('📋 COPY SMALL (' + total + ')', () => revCopy(grateSmallText(), m => (say.textContent = m))),
        btn(GR.clearArm ? '⚠ TAP AGAIN TO CLEAR THE LOG' : 'CLEAR LOG', () => {
          if (!GR.clearArm) {
            GR.clearArm = true;
            return grateDraw();
          }
          GR.clearArm = false;
          grateSaveAll({ list: [] });
          say.textContent = 'Log cleared.';
          grateDraw();
        })
      ),
      say
    );
  });
}
