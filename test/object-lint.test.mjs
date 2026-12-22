import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lintObjects } from '../scripts/lib/object-lint.mjs';

const library = { shoe3: { what: 'a shoe', size: [0.34, 0.14, 0.13] }, shoe: { what: 'old shoe', replacedBy: 'shoe3' } };
const broom = { name: 'broom', library: false, what: 'a straw broom seen from the side, handle up', size: [0.12, 0.62, 0.05], real: [0.23, 1.17, 0.09], budget: 3,
  tell: 'the fan of bristles', mustHave: ['a handle', 'bristles', 'a band'],
  probes: [{ goal: 'reads as a broom', probe: 'What is this object?', choices: ['a broom', 'a mop', 'a rake', 'a brush'], answer: 'a broom' },
    { goal: 'bristles', probe: 'Can you see bristles?', choices: ['yes', 'no'], answer: 'yes', kind: 'tell' }] };
const layout = { things: [{ name: 'broom', object: 'broom', box: [0.12, 0.62, 0.05] }, { name: 'shoe', object: 'shoe3' }] };
const errs = (r) => r.filter((x) => x.level === 'error').map((x) => x.msg);

test('a good objects list passes', () => {
  assert.deepEqual(errs(lintObjects([broom, { name: 'shoe3', library: true }], layout, { library, meaning: 'to sweep; to clean' })), []);
});
test('missing brief parts, unknown library names, the meaning in a question, layout box mismatch', () => {
  const bad = { ...broom, mustHave: ['x'], probes: [{ ...broom.probes[0], probe: 'What does she sweep with?' }] };
  const r = errs(lintObjects([bad, { name: 'mop9', library: true }], { things: [{ name: 'broom', object: 'broom', box: [0.5, 0.62, 0.05] }] }, { library, meaning: 'to sweep' }));
  assert.ok(r.some((m) => /mustHave/.test(m)));
  assert.ok(r.some((m) => /library has no mop9/.test(m)));
  assert.ok(r.some((m) => /"sweep"/.test(m)));
  assert.ok(r.some((m) => /not its planned size/.test(m)));
});
test('a new object may not take a library name; the layout must list what it places', () => {
  const r = errs(lintObjects([{ ...broom, name: 'shoe' }], { things: [{ name: 'x', object: 'bus2' }] }, { library }));
  assert.ok(r.some((m) => /already in the library/.test(m)));
  assert.ok(r.some((m) => /does not list it/.test(m)));
});

test('real size: a library object placed far off its k, or a new one built off its real size, is an error unless scaleWhy says why', () => {
  const lib = { bus2: { what: 'a bus', size: [0.77, 0.34, 0.27], real: [11, 3, 2.5], k: 7.57 } };
  const lay = { things: [{ object: 'bus2', name: 'bus', scale: 0.72 }] };
  const errs = (objs) => lintObjects(objs, lay, { library: lib }).filter((x) => x.rule === 'scale');
  assert.equal(errs([{ name: 'bus2', library: true }]).length, 1);
  assert.equal(errs([{ name: 'bus2', library: true, scaleWhy: 'a toy bus on a table, the card is about toys' }]).length, 0);
  const small = { ...broom, size: [0.05, 0.2, 0.02] };
  assert.ok(lintObjects([small], { things: [] }, { library: {} }).some((x) => x.rule === 'scale'));
});
test('a new object may not take the name of a file another card uses', () => {
  const o = { name: 'crate', library: false };
  assert.ok(lintObjects([o], { things: [] }, { taken: ['crate'] }).some((x) => /is taken/.test(x.msg)));
  assert.ok(!lintObjects([o], { things: [] }, { taken: ['crates'] }).some((x) => /is taken/.test(x.msg)));
});
