/* SOUND BANKS stage 1 (2026-12-20; lane docs/handoffs/sound-banks.md): the hook sounds are entries (44f-entries.js), the
   old tables are views of them. Guards: the views are the entries (same objects, nothing else holds a hook patch),
   every engine an entry names exists and can play, and every hook sound key the app names anywhere (the hook cards in
   data/hooks.json, the world lists, the deal lists, HOOK_MAP, the partners, TODAY's tone and hook-sound items, saved
   grooves' hookTone) resolves to an entry. The bit-for-bit gate is tools/sound-bank/state.mjs (before/after). Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('sound_entries_views_are_the_entries', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(evalIn(app, `JSON.stringify((() => {
      const bad = [];
      for (const [k, s] of Object.entries(SND)) {
        const E = SOUND_ENGINES[s.e];
        if (!E) { bad.push(k + ': engine ' + s.e); continue; }
        if (!E.hook) { if (k.indexOf('/') < 0) bad.push(k + ': a layer entry without its part'); continue; }
        if (!(E.worklet || typeof E.play === 'function')) bad.push(k + ': engine ' + s.e + ' cannot play');
        if (HOOK2[k] !== s.v) bad.push(k + ': HOOK2 is not the entry');
        if (LEAD_PARTNER[k] !== s.partner) bad.push(k + ': partner');
        if ((LEAD_TRIM_323[k] || 0) !== (s.trim || 0)) bad.push(k + ': trim');
        if (s.partner && !SND[s.partner[0]]) bad.push(k + ': partner ' + s.partner[0] + ' has no entry');
        if (TRIM.lead[k] != null) bad.push(k + ': a trim left in TRIM.lead');
      }
      for (const k of Object.keys(HOOK2)) if (!SND[k]) bad.push(k + ': in HOOK2 without an entry');
      return { bad, n: Object.keys(SND).length, cand: Object.keys(SND).filter(k => SND[k].cand && SOUNDS.lead.some(x => x[0] === k)) };
    })())`));
    assert.deepEqual(r.bad, []);
    assert.ok(r.n >= 75 + 21 + 13 + 21 + 19, 'all hook, strings, guitar, bass and keys sounds are entries: ' + r.n);
    assert.deepEqual(r.cand, [], 'a TODAY candidate is never offered');
  });

  t.test('sound_entries_every_named_hook_sound_resolves', async () => {
    const app = await loadWholeApp();
    const miss = JSON.parse(evalIn(app, `JSON.stringify((() => {
      const miss = [], ok = (id, where) => { if (id != null && typeof id === 'string' && !SND[hkMap(id)]) miss.push(where + ': ' + id); };
      const raw = (id, where) => { if (!SND[id]) miss.push(where + ' (no hkMap): ' + id); };
      HOOK_LIB.forEach(h => (h.snd || []).forEach(s => ok(s, 'card ' + h.n)));
      Object.entries(WORLDS).forEach(([w, W]) => (W.lead || []).forEach(s => raw(s, 'world ' + w)));
      WARM_SND.forEach(s => raw(s, 'WARM_SND'));
      Object.values(HOOK_MAP).forEach(s => ok(s, 'HOOK_MAP'));
      Object.values(HOOK_DROPPED).forEach(s => raw(s, 'HOOK_DROPPED'));
      SOUNDS.lead.forEach(([s]) => raw(s, 'SOUNDS.lead'));
      const items = [...TODAY, ...(typeof TODAY_LATE !== 'undefined' ? TODAY_LATE : [])];
      items.forEach(it => {
        if (it.tone) raw(it.tone, 'TODAY ' + it.id);
        if (it.kind === 'hooksnd') (it.sides || []).forEach(s => raw(s, 'TODAY ' + it.id));
      });
      Object.entries(TODAY_GROOVES).forEach(([g, G]) => { const s = G && (G.S || G).hookTone; ok(s, 'groove ' + g); });
      return miss;
    })())`));
    assert.deepEqual(miss, []);
  });

  t.test('sound_banks_hook_bank_is_the_offered_list', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(evalIn(app, `JSON.stringify((() => {
      const bad = [], B = BANKS.hook, keys = bankKeys('hook');
      if (B.length > 8) bad.push('more than 8 groups');
      B.forEach(([n, sl]) => { if (sl.length !== 8) bad.push(n + ': not 8 slots'); });
      keys.forEach(k => { if (!SND[k]) bad.push(k + ': no entry'); if (SND[k] && SND[k].cand) bad.push(k + ': a candidate in the bank'); });
      if (new Set(keys).size !== keys.length) bad.push('a key twice');
      const off = SOUNDS.lead.map(x => x[0]);
      if (JSON.stringify([...off].sort()) !== JSON.stringify([...keys].sort())) bad.push('SOUNDS.lead is not the bank');
      Object.entries(WORLDS).forEach(([w, W]) => (W.lead || []).forEach(k => { if (!bankHas('hook', k)) bad.push('world ' + w + ': ' + k + ' not in the bank'); }));
      WARM_SND.forEach(k => { if (!bankHas('hook', k)) bad.push('warm ' + k + ' not in the bank'); });
      return { bad, n: keys.length, slot: bankSlot('hook', 'junopluck'), skip: [...LEAD_SKIP].sort(), warm: [...WARM_SND].sort() };
    })())`));
    assert.deepEqual(r.bad, []);
    assert.ok(r.n <= 64 && r.n >= 57, 'bank size ' + r.n);
    assert.equal(r.slot, 'A-2-1');
    assert.deepEqual(r.skip.filter(k => !/^night/.test(k)) /* DARK HOUSE's own: only its cards bring them */, ['junopluck2', 'minilead', 'synclead', 'widestab'], 'the not-dealt sounds as before (junopluck2: its patch is JUNO PLUCK since 2026-12-20)');
    assert.deepEqual(r.warm, ['fatsoft', 'ridestab', 'samplerpoly', 'velvetstab', 'warmbrass'], 'the warm family as before');
  });

  t.test('sound_banks_every_layer_bank_is_its_offered_list', async () => {
    const app = await loadWholeApp();
    const bad = JSON.parse(evalIn(app, `JSON.stringify((() => {
      const bad = [];
      for (const p of ['hstr', 'chank', 'bass', 'keys']) {
        const keys = bankKeys(p), off = SOUNDS[p].map(x => x[0]);
        if (BANKS[p].length > 8 || BANKS[p].some(g => g[1].length !== 8)) bad.push(p + ': not 8 x 8');
        keys.forEach(k => { if (!SND[k] || !k.startsWith(p + '/')) bad.push(p + ': ' + k); if (SND[k] && !SND[k].n) bad.push(k + ': no name'); });
        if (new Set(keys).size !== keys.length) bad.push(p + ': a key twice');
        if (JSON.stringify(off.map(x => p + '/' + x).sort()) !== JSON.stringify([...keys].sort())) bad.push(p + ': SOUNDS is not the bank');
        Object.entries(WORLDS).forEach(([w, W]) => (W[p] || []).forEach(x => { if (!bankHas(p, p + '/' + x)) bad.push('world ' + w + ' ' + p + ': ' + x); }));
      }
      return bad;
    })())`));
    assert.deepEqual(bad, []);
  });
}
