import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lint } from '../scripts/lib/plan-lint.mjs';

const layout = { loop: 8, things: [
  { name: 'cup', box: [0.1, 0.12, 0.1], keys: [[0, 0.5, 0.3, 0.1, 0], [2, 0.5, 0.3, 0.1, 0], [3, 0.5, 0.5, 0.1, 0], [8, 0.5, 0.3, 0.1, 0]] },
  { model: 'gal', keys: [[0, 0.4, 0, 0, 0], [8, 0.4, 0, 0, 0]], hands: [{ side: 'R', to: 'cup', t: [2, 3] }] },
] };
const rules = (plan, goals, lay = layout, o = {}) => lint(plan, goals, lay, o).map((r) => `${r.level} ${r.rule}`);

test('plan-lint: a held thing that moves before the grip has eased in', () => {
  const r = lint("the cup `cup.name = 'cup'`", [{ big: 'cup', min: 8 }, { visible: 'gal' }], layout);
  assert.ok(r.some((x) => x.rule === 'unheld' && /2-2\.4/.test(x.msg)), JSON.stringify(r));
});
test('plan-lint: goal names the plan never gives, near instead of touches, kit traps', () => {
  const r = rules('`a.nod(1, v)`, `burst(0.04 * u)`, `a.hold(cup, \'R\', group, r)`, `a.hold(cup, \'L\', group, r)`',
    [{ goal: 'g', point: 'gal right hand', near: 'cup', within: 0.1, t: [2.5, 3] }, { big: 'cup', min: 3 }]);
  for (const want of ['error names', 'error grip', 'warn kit', 'error kit', 'warn big', 'warn visible']) assert.ok(r.includes(want), `${want} in ${r}`);
});
test('plan-lint: a loop that does not close, a verb left out, a flat container', () => {
  const lay = { loop: 6, things: [{ name: 'dustpan', box: [0.3, 0.01, 0.2], at: [1, 0, 0] }, { model: 'guy', keys: [[0, 0.2, 0, 0, 0], [6, 0.5, 0, 0, 0]] }] };
  const r = rules("Verb: sweep\n'dustpan'", [{ big: 'dustpan', min: 8 }, { visible: 'guy' }], lay, { meaning: 'cleaning; sweeping', verbs: { sweep: { words: ['sweep'] } }, verbGoals: { sweep: [{ goal: 'dust in', in: 'dust', of: 'dustpan' }] } });
  for (const want of ['error loop', 'error verb', 'error container']) assert.ok(r.includes(want), `${want} in ${r}`);
});

test('plan-lint: a key as a plain box, a leaping fish that never tilts', () => {
  const lay = { loop: 6, things: [{ name: 'key', box: [0.1, 0.4, 0.05], keys: [[0, 0.8, 0.4, 0.3], [6, 0.8, 0.4, 0.3]] }, { model: 'fishOrange', keys: [[0, 0.9, 0.25, 0, 0], [1, 0.7, 0.6, 0, -90], [6, 0.9, 0.25, 0, 0]] }] };
  const r = lint("'key'", [{ big: 'key', min: 8 }, { visible: 'fishOrange' }], lay).filter((x) => x.rule === 'shape');
  assert.equal(r.length, 2, JSON.stringify(r));
});

test('plan-lint: Ideas at the end, a [no person] idea, "Payoff: 3.2 s:" and a payoff past the loop', () => {
  const lay = { loop: 6, things: [] }, has = (plan, rule) => lint(plan, [], lay).filter((x) => x.rule === rule).map((x) => x.msg);
  const ideas = '## Ideas\n- a girl waits\n- a boy waits\n- [no person] a cat waits by its bowl\n';
  assert.deepEqual(has(`Payoff: 3.2 s: the bus comes\n${ideas}`, 'ideas'), []);
  assert.deepEqual(has(`Payoff: 3.2 s: the bus comes\n${ideas}`, 'payoff'), []);
  assert.ok(has(`Payoff: 3 s: x\n## Ideas\n- a\n- b\n- c\n`, 'ideas').some((m) => /no person/.test(m)));
  assert.ok(has(`Payoff: 7: too late\n${ideas}`, 'payoff').some((m) => /past/.test(m)));
});
