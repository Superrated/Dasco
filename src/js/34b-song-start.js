/* ---------- v1.485 THE WAY INTO A SONG (Wim): first pick one of 4 song packs that fit your groove, then choose the big moments with a
   sound preview each (the BUILD-UP into the hook, the LANDING on it, the BREAK), then the song screen with its blocks.
   A tap on a pack or a moment picks it and plays it in your song, so you choose by ear. The moments are the song's own (S.songMv):
   every block uses them unless a block tile says otherwise, and changing the pack starts them afresh. ⚙ PACK DETAILS keeps the full
   pack sheet (its dials, PACK MOVES); LENGTH sets the song's length. ---------- */

/* the 4 packs: your STYLE's own first, then the packs of the same era, then any */
function songPackChoices() {
  const st = typeof styleNow === 'function' ? styleNow() : null,
    L = ((st && st.packs) || []).filter(id => PACK_BY[id]);
  const era = L.length ? PACK_ERA[L[0]] : S.era || 'disco';
  PACKS.forEach(p => L.length < 4 && p.era === era && !L.includes(p.id) && L.push(p.id));
  PACKS.forEach(p => L.length < 4 && !L.includes(p.id) && L.push(p.id));
  return L.slice(0, 4);
}
/* the song's own pick for a moment, over the pack's */
const SONG_MV = [
  ['build', 'BUILD-UP', 'into the hook and the peak'],
  ['drop', 'LANDING', 'on the hook and the peak'],
  ['brk', 'BREAK', 'the middle of the song']
];
let _smvKey = '',
  _smvPk = null;
function songMvPack(pk) {
  const M = S.songMv;
  if (!pk || !M || !Object.keys(M).length) return pk;
  const key = pk.id + JSON.stringify(M);
  if (_smvKey === key && _smvPk) return _smvPk;
  const o = { ...pk };
  if (M.build) o.build = [M.build, M.build];
  if (M.drop) o.drop = [M.drop, M.drop];
  if (M.brk) o.brk = M.brk;
  _smvKey = key;
  _smvPk = o;
  return o;
}
/* three options for a moment: the pack's own (★), then two from the packs of its era, then from any pack */
function songMvOptions(f) {
  const pk = PACK_BY[S.pack];
  if (!pk) return [];
  const own = f === 'brk' ? pk.brk : pk[f][0],
    pool = [];
  const take = list =>
    list.forEach(p => {
      const v = f === 'brk' ? p.brk : p[f] && p[f][0];
      if (v && v !== own && !pool.includes(v) && (f !== 'brk' || BRK_PARTS[v])) pool.push(v);
    });
  take(PACKS.filter(p => p.era === pk.era && p.id !== pk.id));
  take(PACKS);
  return [own, ...pool.slice(0, 2)];
}
const BRK_NAME = {
  discoBreak: 'drums, congas + bass',
  sequencer: 'the sequencer alone',
  beatless: 'no beat, chords + strings',
  chordsOnly: 'chords alone',
  percBass: 'congas + bass',
  congaBreak: 'congas alone',
  drumBreak: 'the drummer alone',
  bassAlone: 'the bass alone',
  filterLoop: 'the loop behind a filter',
  hookBreak: 'congas, chords + hook',
  melody: 'chords + hook',
  topsOnly: 'hats + congas'
};
const songMvName = (f, v) => (f === 'brk' ? BRK_NAME[v] || mvName(v) : mvName(v));
function songMvNow(f) {
  const pk = curPack();
  return !pk ? null : f === 'brk' ? pk.brk : pk[f][0];
}
/* hear a moment where it happens in your song: the build and the landing from 4 bars before the hook; the break from its start */
function songMvHear(f) {
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  if (f === 'brk') {
    const i = songOrder().indexOf(5);
    if (i >= 0) songJump(i, { fromBar: 1, bars: 8 });
    return;
  }
  audPlay('hook');
}
function songSet(f, v) {
  S.songMv = { ...(S.songMv || {}) };
  if (v == null || v === (f === 'brk' ? PACK_BY[S.pack].brk : PACK_BY[S.pack][f][0])) delete S.songMv[f];
  else S.songMv[f] = v;
  S.plan = null;
  saveSoon();
}
function songStartSheet(step) {
  ensureAudio();
  if (step === 2 && !S.pack) step = 1;
  sheet(b => {
    b.classList.add('ssbox');
    if (step !== 2) {
      b.append(
        el('h2', '', 'PICK A SONG PACK'),
        el('p', 'sssay', 'How your groove becomes a song. Tap one to hear it.')
      );
      const g = el('div', 'ssgrid');
      songPackChoices().forEach(id => {
        const p = PACK_BY[id],
          x = el('button', 'sscard' + (S.pack === id ? ' on' : ''));
        x.append(el('b', '', p.n), el('small', '', p.d.split(':')[0]));
        x.addEventListener('click', () => {
          if (S.pack !== id) {
            if (S.playing) stop();
            setPack(id);
            S.songMv = null;
            S.selAt = null;
          }
          saveSoon();
          songMvHear('drop');
          songStartSheet(1);
        });
        g.append(x);
      });
      const nx = btn('NEXT: THE BIG MOMENTS ▸', () => songStartSheet(2), 'gold');
      nx.disabled = !S.pack;
      b.append(
        g,
        row(
          btn('ALL PACKS', () => packSheet()),
          nx
        )
      );
      return;
    }
    const pk = PACK_BY[S.pack];
    b.append(
      el('h2', '', pk.n),
      el('p', 'sssay', 'Choose the big moments. Each tap plays it in your song. ★ is the pack’s own.')
    );
    SONG_MV.forEach(([f, lab, where]) => {
      const now = songMvNow(f),
        r = el('div', 'ssrow');
      songMvOptions(f).forEach((v, i) => {
        const x = btn((i ? '' : '★ ') + songMvName(f, v).toUpperCase(), () => {
          songSet(f, v);
          songMvHear(f);
          songStartSheet(2);
        });
        if (v === now) x.classList.add('on');
        r.append(x);
      });
      b.append(el('p', 'sslab', lab + ' · ' + where), r);
    });
    const fn = (FORMS.find(x => x[0] === formOf()) || FORMS[0])[1];
    b.append(
      row(
        btn('LENGTH: ' + fn + ' · ' + formMins(formOf()), () => formSheet(() => songStartSheet(2))),
        btn('⚙ PACK DETAILS', () => packSheet())
      ),
      row(
        btn('◂ PACKS', () => songStartSheet(1)),
        btn(
          'TO THE SONG ▸',
          () => {
            closeSheet();
            try {
              buildBlocks();
              refresh();
            } catch (e) {
              quiet(e);
            }
          },
          'gold'
        )
      )
    );
  });
}
