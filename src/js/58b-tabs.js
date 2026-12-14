/* ---------- v1.781 EXPORT TABS: the bass and guitar parts of the pack as tablature ----------
   tabs.pdf (print: portrait A4, one part per page, ink-light, the app's own fonts and colours)
   and tabs.txt (the same tabs as plain text) join the DAW pack in exportPack. The notes are
   the ones MREC recorded while the export rendered — nothing is re-dealt or re-played here.
   Chord names are the sequencer's own per-bar chords (MREC.chords), section names its marks.
   Fingering is worked out for a real bass/guitar in standard tuning: where the synth plays
   a voicing no guitar can reach (three notes where two strings go), the tab revoices the
   note an octave — what a guitarist arranging a synth part does — and every revoice or drop
   is counted in the result, never silent (the prototype's checkup rule). */
const TAB_W = 3 /* chars per 16th column; one bar = 48 chars */,
  TAB_BASS_STR = [
    ['G', 43],
    ['D', 38],
    ['A', 33],
    ['E', 28]
  ],
  TAB_GTR_STR = [
    ['e', 64],
    ['B', 59],
    ['G', 55],
    ['D', 50],
    ['A', 45],
    ['E', 40]
  ];

function tabPickSingle(midi, strings, prevPos, maxFret) {
  maxFret = maxFret || 17;
  let best = null;
  for (let si = 0; si < strings.length; si++) {
    const f = midi - strings[si][1];
    if (f < 0 || f > maxFret) continue;
    const anchor = f > 0 ? f : prevPos,
      cost =
        Math.abs(anchor - prevPos) * 2 +
        f * 1.4; /* height weight raised 2026-12-14 (fret check: 0.35 stranded bass lines high) */
    if (!best || cost < best[0]) best = [cost, si, f];
  }
  return best ? [best[1], best[2]] : null;
}

/* assign a simultaneous group to strings: literal pitches first, then octave-down
   revoicing per note, then (last resort) middle voices dropped, the outer notes kept */
function tabPickChord(midisIn, strings, prevPos, stats) {
  const midis = [...new Set(midisIn)].sort((a, b) => a - b),
    maxFret = 17;
  const solve = (notes, allowShift) => {
    const opts = notes.map(m => {
      const o = [];
      for (let si = 0; si < strings.length; si++) {
        const f = m - strings[si][1];
        if (f >= 0 && f <= maxFret) o.push([m, si, f, 0]);
        if (allowShift && m - 12 >= strings[strings.length - 1][1]) {
          const f2 = m - 12 - strings[si][1];
          if (f2 >= 0 && f2 <= maxFret) o.push([m - 12, si, f2, 1]);
        }
      }
      return o;
    });
    if (opts.some(o => !o.length)) return null;
    let best = null;
    const rec = (i, combo) => {
      if (i === notes.length) {
        const byPitch = [...combo].sort((a, b) => a[0] - b[0]),
          sis = byPitch.map(c => c[1]);
        for (let k = 1; k < sis.length; k++) if (sis[k] >= sis[k - 1]) return;
        const frets = combo.filter(c => c[2] > 0).map(c => c[2]),
          span = frets.length > 1 ? Math.max(...frets) - Math.min(...frets) : 0;
        if (span > 5) return;
        const pos = frets.length ? frets.reduce((a, b) => a + b, 0) / frets.length : prevPos,
          shifts = combo.reduce((a, c) => a + c[3], 0),
          /* the shift pass ranks position first (2026-12-14 fret check), the literal pass keeps continuity */
          mw = allowShift ? 0 : 2,
          pw = allowShift ? 1.0 : 0.3,
          sw = allowShift ? 2 : 10,
          cost = span * 6 + Math.abs(pos - prevPos) * mw + pos * pw + shifts * sw;
        if (!best || cost < best[0]) {
          const assign = {};
          notes.forEach((m, j) => (assign[m] = [combo[j][1], combo[j][2]]));
          best = [cost, assign, pos, shifts];
        }
        return;
      }
      for (const o of opts[i]) {
        if (combo.some(c => c[1] === o[1])) continue;
        combo.push(o);
        rec(i + 1, combo);
        combo.pop();
      }
    };
    rec(0, []);
    return best;
  };
  let got = solve(midis, false);
  if (got) return [got[1], got[2]];
  got = solve(midis, true);
  if (got) {
    stats.revoiced += got[3];
    return [got[1], got[2]];
  }
  const keep = [...midis];
  while (keep.length > 1) {
    keep.splice(Math.floor(keep.length / 2), 1);
    got = solve(keep, true);
    if (got) {
      stats.dropped += midis.length - keep.length;
      stats.revoiced += got[3];
      return [got[1], got[2]];
    }
  }
  stats.dropped += midis.length - 1;
  const p = tabPickSingle(midis[midis.length - 1], strings, prevPos);
  const out = {};
  if (p) out[midis[midis.length - 1]] = p;
  return [out, prevPos];
}

/* notes: [{step, midi, dur (beats), vel}] -> bars of staff rows + strum rows */
function tabLayoutPart(notes, strings, isGtr, nbars, stats) {
  const byStep = new Map();
  for (const n of notes) {
    if (!byStep.has(n.step)) byStep.set(n.step, []);
    byStep.get(n.step).push(n);
  }
  const vels = notes.map(n => n.vel).sort((a, b) => a - b),
    medVel = vels.length ? vels[Math.floor(vels.length / 2)] : 0.8;
  const bars = [];
  let prevPos = 4;
  for (let bar = 0; bar < nbars; bar++) {
    const cells = {},
      strums = {};
    for (let s16 = 0; s16 < 16; s16++) {
      const grp = byStep.get(bar * 16 + s16);
      if (!grp) continue;
      const muted = isGtr && grp[0].dur < 0.3,
        cell = {};
      if (grp.length === 1) {
        const n = grp[0];
        let p = tabPickSingle(n.midi, strings, prevPos);
        if (!p) {
          /* outside the instrument's range: revoice an octave in the tab, counted */
          for (const sh of [n.midi + 12, n.midi - 12]) {
            p = tabPickSingle(sh, strings, prevPos);
            if (p) {
              stats.revoiced++;
              break;
            }
          }
          if (!p) stats.dropped++;
        }
        if (p) {
          const ghost = !isGtr && n.vel < 0.62 * medVel && ('(' + p[1] + ')').length <= TAB_W;
          cell[p[0]] = muted ? 'x' : ghost ? '(' + p[1] + ')' : '' + p[1];
          if (p[1] > 0) prevPos = p[1];
        }
      } else {
        const [assign, np] = tabPickChord(
          grp.map(g => g.midi),
          strings,
          prevPos,
          stats
        );
        prevPos = np;
        for (const m of Object.keys(assign)) cell[assign[m][0]] = muted ? 'x' : '' + assign[m][1];
      }
      if (Object.keys(cell).length) {
        cells[s16] = cell;
        if (isGtr) strums[s16] = s16 % 2 === 0 ? 'v' : '^';
      }
    }
    const staff = strings.map((_, si) => {
      let row = '';
      for (let s16 = 0; s16 < 16; s16++) {
        const lab = cells[s16] && cells[s16][si];
        row += lab ? (lab + '---').slice(0, TAB_W) : '---';
      }
      return row;
    });
    let strumRow = null;
    if (Object.keys(strums).length) {
      const r = new Array(16 * TAB_W).fill(' ');
      for (const s16 of Object.keys(strums)) r[s16 * TAB_W] = strums[s16];
      strumRow = r.join('').replace(/\s+$/, '');
    }
    bars.push({ staff, strum: strumRow });
  }
  return bars;
}

function tabRuler() {
  let s = '';
  for (let beat = 0; beat < 4; beat++)
    for (let p = 0; p < 4; p++) {
      const c = p === 0 ? '' + (beat + 1) : p === 2 ? '+' : '·';
      s += (c + '   ').slice(0, TAB_W);
    }
  return s.replace(/\s+$/, '');
}

/* one system (1-2 bars side by side) as [kind, text] lines, the tab sites' layout.
   The repeat signs live in the barline, never on a note: |: overwrites the first
   cell's leading dash only when that cell is empty — a note on step 0 widens the
   barline to |: and keeps every char (the prototype ate that note whole: its
   checkup compared the layout data, not the composed text, so it never saw it) */
function tabComposeSystem(part, pair, loopOpen, loopClose) {
  const barW = 16 * TAB_W,
    pad = (s, n) => (s.length < n ? s + ' '.repeat(n - s.length) : s);
  const widen = loopOpen && pair[0].staff.some(r => r[0] !== '-'),
    gut = widen ? 3 : 2; /* chars before bar 1's staff: string name + barline */
  let lab = pair[0].label;
  if (pair.length === 2) {
    const at = gut + barW + 1;
    lab = (lab.length < at ? lab + ' '.repeat(at - lab.length) : lab + ' ') + pair[1].label;
  }
  const lines = [['barlabel', lab]],
    pre = ' '.repeat(gut);
  lines.push(['ruler', pre + pad(part.ruler, barW) + (pair.length === 2 ? ' ' + part.ruler : '')]);
  if (pair.some(b => b.strum)) {
    let s = pre + pad(pair[0].strum || '', barW);
    if (pair.length === 2) s += ' ' + (pair[1].strum || '');
    lines.push(['strum', s.replace(/\s+$/, '')]);
  }
  pair[0].strings.forEach((nm, si) => {
    let row = nm + (widen ? '|:' : '|') + pair[0].staff[si];
    if (pair.length === 2) row += '|' + pair[1].staff[si];
    row += '|';
    if (loopOpen && !widen) row = row.slice(0, 2) + ':' + row.slice(3);
    if (loopClose) row = row[row.length - 2] === '-' ? row.slice(0, -2) + ':|' : row.slice(0, -1) + ':|';
    lines.push(['staff', row]);
  });
  lines.push(['blank', '']);
  return lines;
}

function tabSystemsOf(part, per, songMode) {
  const out = [];
  for (let i = 0; i < part.bars.length; i += per) {
    const pair = part.bars.slice(i, i + per),
      sys = tabComposeSystem(part, pair, !songMode && i === 0, !songMode && i + per >= part.bars.length);
    if (songMode) {
      const sec = pair.map(b => b.section).find(Boolean);
      if (sec) sys.unshift(['section', sec]);
    }
    out.push(sys);
  }
  return out;
}

/* ---------- assemble the parts from the recorded export ---------- */
function makeTabParts(ev, chords, marks, t0, nbars, barLen, songMode) {
  const beatLen = barLen / 4,
    stepDur = barLen / 16,
    stats = { revoiced: 0, dropped: 0, notes: 0 };
  const names = new Array(nbars).fill(null);
  for (const [t, , , nm] of chords) {
    const bf = (t - t0) / barLen,
      b = Math.round(bf);
    if (b < 0 || b >= nbars || !nm) continue;
    if (!names[b]) names[b] = nm;
    else if (bf - Math.floor(bf) >= 0.4 && !names[b].includes(nm)) names[b] += ' · ' + nm;
  }
  const secAt = new Array(nbars).fill(null);
  if (songMode)
    for (const [t, n] of marks) {
      const b = Math.round((t - t0) / barLen);
      if (b >= 0 && b < nbars && !secAt[b]) secAt[b] = n;
    }
  const jobs = [
    ['bass', 'Bass Tab', TAB_BASS_STR, '(standard tuning E A D G · 4/4)', false],
    [
      'chank',
      'Guitar Tab',
      TAB_GTR_STR,
      '(standard tuning E A D G B e · 4/4 · x = muted chop · v down-stroke · ^ up-stroke)',
      true
    ]
  ];
  const parts = [];
  for (const [key, title, strings, sub, isGtr] of jobs) {
    const notes = [];
    for (const [part, t, midi, lenSec, vel] of ev) {
      if (part !== key) continue;
      const step = Math.round((t - t0) / stepDur);
      if (step < 0 || step >= nbars * 16) continue;
      notes.push({ step, midi, dur: lenSec / beatLen, vel: vel == null ? 0.8 : vel });
    }
    if (!notes.length) continue;
    stats.notes += notes.length;
    const bars = tabLayoutPart(notes, strings, isGtr, nbars, stats);
    bars.forEach((bar, i) => {
      bar.label = 'Bar ' + (i + 1) + (names[i] ? ' · ' + names[i] : '');
      bar.strings = strings.map(s => s[0]);
      bar.section = secAt[i];
    });
    parts.push({ name: key, title, sub, ruler: tabRuler(), bars });
  }
  return { parts, stats };
}

function tabTxt(parts, songMode) {
  const out = [];
  for (const part of parts) {
    out.push(part.title, part.sub);
    for (const sys of tabSystemsOf(part, 2, songMode)) for (const [, t] of sys) out.push(t);
    out.push('');
  }
  return out.join('\n');
}

/* ---------- the print PDF: hand-rolled, the prototype's verified layout ----------
   Portrait A4, margins 44 pt, one part per page (loops) with the leftover height
   spread between systems (capped — full justification stretched the rows too far),
   songs flow by systems. Fonts: the app's own, embedded as subset TTFs (TABFONTS);
   the tab grid itself is Courier, a PDF core font, so the columns stay true.
   Letterspacing (Tc) is always reset inside the same text block that sets it:
   in a PDF stream Tc persists across blocks and silently widened every tab line
   after the header in the prototype's first landscape build. */
const TABPDF = { W: 595.28, H: 841.89, M: 44 };
const TAB_COL = {
  night: [0.12, 0.08, 0.1],
  ink: [0.14, 0.1, 0.12],
  red: [0.89, 0.34, 0.18],
  gold: [0.79, 0.58, 0.04],
  taupe: [0.54, 0.47, 0.41]
};
const TAB_STRIPE = ['#e4572e', '#f3a712', '#e9b949', '#2fa89a', '#a297e0', '#e889a8'];

function tabFontBytes(key) {
  const bin = atob(TABFONTS[key].b64),
    u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
function tabGlyphs(key, str) {
  const F = TABFONTS[key],
    out = [];
  for (const ch of str) {
    const g = F.glyphs[ch.codePointAt(0)] || F.glyphs[63];
    if (g) out.push(g);
  }
  return out;
}
function tabTextW(key, str, size) {
  const F = TABFONTS[key];
  return (tabGlyphs(key, str).reduce((a, g) => a + g[1], 0) * size) / F.upm;
}
const tabNum = n => Math.round(n * 100) / 100;

function tabPdfBuild(pages, title, meta) {
  const { W, H, M } = TABPDF,
    enc = new TextEncoder();
  const fontKeys = ['shrikhand', 'barlow', 'barlowb'],
    fontRes = { shrikhand: 'F1', barlow: 'F2', barlowb: 'F3' };
  const objs = []; /* body per object: string (latin1) or Uint8Array */
  const addObj = body => (objs.push(body), objs.length);
  const catId = addObj(''),
    pagesId = addObj('');
  const fontIds = {};
  for (const key of fontKeys) {
    const F = TABFONTS[key],
      raw = tabFontBytes(key);
    const tu = [];
    const inv = {};
    for (const cp of Object.keys(F.glyphs)) if (!(F.glyphs[cp][0] in inv)) inv[F.glyphs[cp][0]] = +cp;
    const gids = Object.keys(inv).sort((a, b) => a - b);
    for (let i = 0; i < gids.length; i += 100) {
      tu.push(
        gids
          .slice(i, i + 100)
          .map(g => `<${(+g).toString(16).padStart(4, '0')}> <${inv[g].toString(16).padStart(4, '0')}>`)
          .join('\n')
      );
    }
    const tuStream =
      '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n' +
      tu.map((chunk, i) => `${chunk.split('\n').length} beginbfchar\n${chunk}\nendbfchar`).join('\n') +
      '\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    const tuId = addObj(`<< /Length ${enc.encode(tuStream).length} >>\nstream\n${tuStream}\nendstream`);
    const ffId = addObj({ stream: raw, dict: `<< /Length ${raw.length} /Length1 ${raw.length} >>` });
    const descId = addObj(
      `<< /Type /FontDescriptor /FontName /DDTab-${key} /Flags 4 /FontBBox [${F.bbox.join(' ')}] /ItalicAngle 0 /Ascent ${F.asc} /Descent ${F.desc} /CapHeight ${F.cap} /StemV 80 /FontFile2 ${ffId} 0 R >>`
    );
    const wArr = gids.map(g => `${g} [${Math.round((F.glyphs[inv[g]][1] * 1000) / F.upm)}]`).join(' ');
    const cidId = addObj(
      `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /DDTab-${key} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descId} 0 R /DW 1000 /W [${wArr}] /CIDToGIDMap /Identity >>`
    );
    fontIds[key] = addObj(
      `<< /Type /Font /Subtype /Type0 /BaseFont /DDTab-${key} /Encoding /Identity-H /DescendantFonts [${cidId} 0 R] /ToUnicode ${tuId} 0 R >>`
    );
  }
  const courierId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
  const resFor = `<< /Font << /F1 ${fontIds.shrikhand} 0 R /F2 ${fontIds.barlow} 0 R /F3 ${fontIds.barlowb} 0 R /F4 ${courierId} 0 R >> >>`;
  const kidIds = [];
  const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const col = c => `${TAB_COL[c][0]} ${TAB_COL[c][1]} ${TAB_COL[c][2]} rg`;
  const drawText = (ops, font, size, color, x, yBase, str, charSpace) => {
    if (font === 'courier') {
      ops.push(
        `BT ${charSpace ? tabNum(charSpace) + ' Tc ' : ''}/F4 ${tabNum(size)} Tf 1 0 0 1 ${tabNum(x)} ${tabNum(yBase)} Tm (${esc(str)}) Tj${charSpace ? ' 0 Tc' : ''} ET`
      );
      return;
    }
    const hex = tabGlyphs(font, str)
      .map(g => g[0].toString(16).padStart(4, '0'))
      .join('');
    ops.push(
      `BT ${charSpace ? tabNum(charSpace) + ' Tc ' : ''}/${fontRes[font]} ${tabNum(size)} Tf 1 0 0 1 ${tabNum(x)} ${tabNum(yBase)} Tm <${hex}> Tj${charSpace ? ' 0 Tc' : ''} ET`
    );
  };
  pages.forEach((page, pi) => {
    const ops = [];
    const first = pi === 0;
    let top;
    if (first) {
      ops.push(col('red'));
      drawText(ops, 'shrikhand', 11, 'red', M, H - M - 4, 'Disco Dasco');
      ops.push(col('night'));
      let ts = 25;
      while (ts > 13 && tabTextW('shrikhand', title, ts) > W - 2 * M) ts -= 1;
      drawText(ops, 'shrikhand', ts, 'night', M, H - M - 33, title);
      ops.push(col('taupe'));
      drawText(ops, 'barlow', 12, 'taupe', M, H - M - 50, meta.toUpperCase(), 1.6);
      const y = H - M - 59,
        seg = (W - 2 * M) / 6;
      TAB_STRIPE.forEach((hexC, i) => {
        const r = parseInt(hexC.slice(1, 3), 16) / 255,
          g = parseInt(hexC.slice(3, 5), 16) / 255,
          b = parseInt(hexC.slice(5, 7), 16) / 255;
        ops.push(
          `${tabNum(r)} ${tabNum(g)} ${tabNum(b)} rg ${tabNum(M + i * seg)} ${tabNum(y)} ${tabNum(seg + 0.5)} 3 re f`
        );
      });
      top = H - 108;
    } else {
      ops.push(col('night'));
      drawText(ops, 'shrikhand', 12, 'night', M, H - M - 2, 'Disco Dasco — ' + title);
      const y = H - M - 12,
        seg = (W - 2 * M) / 6;
      TAB_STRIPE.forEach((hexC, i) => {
        const r = parseInt(hexC.slice(1, 3), 16) / 255,
          g = parseInt(hexC.slice(3, 5), 16) / 255,
          b = parseInt(hexC.slice(5, 7), 16) / 255;
        ops.push(
          `${tabNum(r)} ${tabNum(g)} ${tabNum(b)} rg ${tabNum(M + i * seg)} ${tabNum(y)} ${tabNum(seg + 0.5)} 3 re f`
        );
      });
      top = H - 62;
    }
    let y = top;
    const style = page.style;
    for (const [kind, text] of page.lines) {
      if (kind === 'rule') {
        ops.push(
          `${TAB_COL.gold[0]} ${TAB_COL.gold[1]} ${TAB_COL.gold[2]} RG 1.2 w ${M} ${tabNum(y - 2)} m ${W - M} ${tabNum(y - 2)} l S`
        );
        y -= 7;
        continue;
      }
      if (kind === 'gap') {
        y -= text;
        continue;
      }
      const [font, size, color, lf] = style[kind];
      if (kind === 'blank') {
        y -= size;
        continue;
      }
      ops.push(col(color));
      if (kind === 'barlabel') {
        const segs = text.trim().split(/\s{2,}/);
        drawText(ops, font, size, color, M, y - size, segs[0]);
        if (segs.length > 1) {
          /* the second label sits at its char index in the line (51, or 52 when
             the repeat barline widened) so it lands on its barline exactly */
          const at = text.indexOf(segs[1], segs[0].length);
          drawText(ops, font, size, color, M + at * 0.6 * style.staff[1], y - size, segs[1]);
        }
      } else drawText(ops, font, size, color, M, y - size, text);
      y -= size * lf;
    }
    ops.push(col('taupe'));
    drawText(ops, 'barlowb', 8, 'taupe', M, M - 8, 'DISCO DASCO · TABS', 1.8);
    const right = title + ' — page ' + (pi + 1) + ' of ' + pages.length;
    drawText(ops, 'barlow', 9, 'taupe', W - M - tabTextW('barlow', right, 9), M - 8, right);
    const content = ops.join('\n');
    /* latin1, not UTF-8: the Courier lines carry WinAnsi characters (the ruler's ·) */
    const contentBytes = new Uint8Array(content.length);
    for (let i = 0; i < content.length; i++) contentBytes[i] = content.charCodeAt(i) & 0xff;
    const cid = addObj({ stream: contentBytes, dict: `<< /Length ${contentBytes.length} >>` });
    kidIds.push(
      addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${resFor} /Contents ${cid} 0 R >>`
      )
    );
  });
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kidIds.map(i => i + ' 0 R').join(' ')}] /Count ${kidIds.length} >>`;
  const infoId = addObj(
    `<< /Title <FEFF${[...title].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('')}> /Creator (Disco Dasco) >>`
  );
  objs[catId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  /* serialize */
  const chunks = [];
  let len = 0;
  const push = u8 => (chunks.push(u8), (len += u8.length));
  const offsets = [0];
  push(enc.encode('%PDF-1.4\n%âãÏÓ\n'));
  objs.forEach((body, i) => {
    offsets.push(len);
    push(enc.encode(`${i + 1} 0 obj\n`));
    if (typeof body === 'string') push(enc.encode(body));
    else {
      push(enc.encode(body.dict + '\nstream\n'));
      push(body.stream);
      push(enc.encode('\nendstream'));
    }
    push(enc.encode('\nendobj\n'));
  });
  const xrefAt = len;
  let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  push(
    enc.encode(
      xref +
        `trailer\n<< /Size ${objs.length + 1} /Root ${catId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefAt}\n%%EOF`
    )
  );
  const out = new Uint8Array(len);
  let at = 0;
  for (const c of chunks) (out.set(c, at), (at += c.length));
  return out;
}

/* ---------- page planning ---------- */
function tabStyle(grid) {
  return {
    part: ['shrikhand', 17, 'night', 1.34],
    partsub: ['barlow', 10.5, 'taupe', 1.34],
    section: ['barlowb', 12.5, 'red', 1.5],
    barlabel: ['barlowb', 10, 'red', 1.34],
    ruler: ['courier', grid, 'taupe', 1.28],
    strum: ['courier', grid, 'red', 1.15],
    staff: ['courier', grid, 'ink', 1.34],
    blank: [null, 7, null, 1]
  };
}
function tabLinesH(lines, style) {
  let total = 0;
  for (const [kind, text] of lines) {
    if (kind === 'rule') total += 7;
    else if (kind === 'gap') total += text;
    else total += style[kind][1] * style[kind][3];
  }
  return total;
}
function tabPlanPages(parts, songMode) {
  const { H, M } = TABPDF,
    BOT = M + 16;
  const availFor = pageIdx => (pageIdx === 0 ? H - 108 : H - 62) - BOT;
  const pages = [];
  for (const part of parts) {
    const head = [
      ['part', part.title],
      ['partsub', part.sub],
      ['rule', '']
    ];
    const systems = tabSystemsOf(part, 2, songMode);
    /* a system whose repeat barline widened for a step-0 note is 101 chars:
       it only fits the margins on the narrower grids */
    const wide = systems.flat().some(([k, t]) => k === 'staff' && t.length > 100);
    if (!songMode) {
      /* one part per page: the roomiest grid that fits, leftover height
         spread between the systems, capped at 40 pt (Wim: wider read as
         the bars spaced too wide vertically) */
      let placed = null;
      for (const grid of wide ? [8.2, 8.0] : [8.4, 8.2, 8.0]) {
        const style = tabStyle(grid),
          avail = availFor(pages.length);
        let lines = [...head];
        systems.forEach(sys => lines.push(...sys));
        if (tabLinesH(lines, style) <= avail) {
          const gap = systems.length > 1 ? Math.min(40, (avail - tabLinesH(lines, style)) / (systems.length - 1)) : 0;
          if (gap > 2) {
            lines = [...head];
            systems.forEach((sys, i) => {
              lines.push(...sys);
              if (i < systems.length - 1) lines.push(['gap', gap]);
            });
          }
          placed = { lines, style };
          break;
        }
      }
      if (!placed) {
        /* a loop that still does not fit flows at the smallest grid */
        const style = tabStyle(8.0);
        placed = { lines: [...head, ...systems.flat()], style };
      }
      pages.push(placed);
    } else {
      /* songs flow by blocks (part head + one system each) over as many
         pages as they take; every part starts on a fresh page */
      const style = tabStyle(wide ? 8.2 : 8.4);
      let cur = [...head, ...systems[0]],
        room = availFor(pages.length) - tabLinesH(cur, style);
      for (let i = 1; i < systems.length; i++) {
        const h = tabLinesH(systems[i], style);
        if (h > room) {
          pages.push({ lines: cur, style });
          cur = [];
          room = availFor(pages.length);
        }
        cur.push(...systems[i]);
        room -= h;
      }
      pages.push({ lines: cur, style });
    }
  }
  return pages;
}

/* the entry point exportPack calls: {pdf, txt, stats} or null when the
   export holds no bass or guitar notes at all */
function makeTabs(ev, chords, marks, t0, nbars, barLen, kind) {
  const songMode = kind === 'song';
  const { parts, stats } = makeTabParts(ev, chords, marks, t0, nbars, barLen, songMode);
  if (!parts.length) return null;
  const title = S.loopName || 'Disco Dasco',
    meta = S.bpm + ' BPM · ' + (songMode ? nbars + ' bars' : nbars + '-bar loop') + ' · bass & guitar';
  const pages = tabPlanPages(parts, songMode);
  return { pdf: tabPdfBuild(pages, title, meta), txt: tabTxt(parts, songMode), stats };
}
