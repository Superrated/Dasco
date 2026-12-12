/* ---------- v1.751 BAND A: the animal musicians' faces ----------
   Drawn pixel-art strips (one animal per sheet, generated individually in the
   approved band's style) live as data URIs in shell.html (#bandsrc). A face is
   a square window over its strip; the strip slides in steps, so the animal
   plays. BAND_FACE maps a part (or walk step) to its player's strip. */
const BAND_FACE = {
  drums: 'drums',
  bass: 'bass',
  keys: 'keys',
  chank: 'chank',
  perc: 'perc',
  lead: 'lead',
  hstr: 'hstr',
  vox: 'lead',
  sample: 'perc',
  smp: 'perc'
};
const BAND_NAME = {
  drums: 'OTTO',
  bass: 'SERGEANT',
  keys: 'RHODES',
  chank: 'FOXY',
  perc: 'MAMBO',
  lead: 'LOLA',
  hstr: 'ODETTE'
};
/* frames per strip (Sergeant's 4th frame was defective and was cut) */
const BAND_FRAMES = { bass: 3 };
function bandSrc(part) {
  const f = BAND_FACE[part] || part,
    s = document.getElementById('bandsrc-' + f);
  return s ? s.src : '';
}
function bandFaceEl(part, cls) {
  const f = BAND_FACE[part] || part,
    w = el('span', 'bandface ' + (cls || '') + ((BAND_FRAMES[f] || 4) === 3 ? ' bf3' : '')),
    im = el('img');
  im.src = bandSrc(part);
  im.alt = '';
  w.append(im);
  return w;
}
/* the walk header: the current step's player beside Sgt. Groove's bubble */
function bandHead() {
  const box = $('#wface');
  if (!box || typeof WALK === 'undefined') return;
  const p = WALK[S.walk.step],
    f = BAND_FACE[p];
  if (!f) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  $('#wfaceimg').src = bandSrc(p);
  $('#wfacebox').classList.toggle('bf3', (BAND_FRAMES[f] || 4) === 3);
  $('#wfacename').textContent = BAND_NAME[f];
}
