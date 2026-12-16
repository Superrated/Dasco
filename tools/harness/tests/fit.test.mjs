/* Port of tests/run.py::fit_report_only_never_moves_a_note — its first,
   pure block: fitJointPass over plain data (the browser test's own docstring
   calls it "a pure function of plain data"). Same inputs, same assertions.
   The browser test's second block (fitTap wrapped around a live plan) is
   integration — it stays in tests/run.py and is NOT ported. */
import assert from 'node:assert/strict';

export const files = ['00-core.js', '10-state.js', '50e-fit-report.js'];
export const expose = ['fitJointPass', 'fitSpellPcs', 'colourIntervals'];

export function register(t) {
  t.test('fit_report_only_never_moves_a_note', () => {
    const { fitJointPass } = t.app;
    const spell = [];
    for (let k = 0; k < 32; k++) spell.push([0, 4, 7, 11]); /* C E G B */
    const mk = (p, m, s, e, u) => ({ p, m, s, e, u: !!u });
    const legal = fitJointPass([mk('bass', 47, 0, 8), mk('lead', 48, 2, 10)], spell, []);
    const off = fitJointPass([mk('hstr', 66, 0, 16), mk('keys', 65, 4, 12)], spell, []);
    const pas = fitJointPass([mk('lead', 66, 5, 6.5), mk('keys', 65, 4, 5.5)], spell, []);
    const frozen = Object.freeze([Object.freeze(mk('bass', 47, 0, 8, true)), Object.freeze(mk('lead', 48, 2, 10))]);
    const before = JSON.stringify(frozen),
      rf = fitJointPass(frozen, spell, []),
      after = JSON.stringify(frozen);
    assert.deepEqual([legal.contacts, legal.legal, legal.offender], [1, 1, 0], 'both-spelled semitone pair is legal');
    assert.deepEqual([off.contacts, off.offender, off.offenderHard], [1, 1, 1], 'held unspelled pair is a hard offender');
    assert.deepEqual([pas.contacts, pas.passing], [1, 1], 'short unspelled touch is passing');
    assert.ok(
      before === after && rf.userNotes === 1 &&
        off.offenders.length === 1 &&
        off.offenders[0].pair === 'hstr×keys' &&
        off.offenders[0].bar === 1 &&
        'user' in off.offenders[0] &&
        'dur' in off.offenders[0],
      'pure over frozen input, user flag kept'
    );
  });
}
