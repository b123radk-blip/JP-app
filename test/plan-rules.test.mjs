import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planRules, ideasOf } from '../scripts/lib/plan-rules.mjs';

const plan = (pick, s1 = 3) => `## Ideas\n1. [no person] A dog waits. Scores: instant 3, story 3, life 3, new 3, sense ${s1} = x\n2. A girl waits. Scores: instant 3, story 3, life 2, new 1, sense 3 = 12\n3. A light. Scores: instant 2, story 2, life 1, new 2, sense 3 = 10\n\n**Pick: idea ${pick}**\n\nPayoff: 4: x\n`;
const probes = [{ probe: 'What is on the stand?', choices: ['a', 'b', 'c', 'd'], answer: 'a', t: 2 }, { probe: 'What arrives?', choices: ['a', 'b', 'c', 'd'], answer: 'a', t: [1, 3, 5] }];
const errs = (r) => r.filter((x) => x.level === 'error').map((x) => `${x.rule}: ${x.msg}`);

test('ideas are read with their five scores and the pick', () => {
  const { pick, ideas } = ideasOf(plan(1));
  assert.equal(pick, 1); assert.equal(ideas.length, 3); assert.equal(ideas[0].total, 15); assert.ok(!/Scores/.test(ideas[0].body));
});
test('the pick must be the best total and make sense', () => {
  assert.deepEqual(errs(planRules(plan(1), probes, [], {})), []);
  assert.ok(errs(planRules(plan(3), probes, [], {})).some((m) => /below the best/.test(m)));
  assert.ok(errs(planRules(plan(1, 1), probes, [], {})).some((m) => /on sense/.test(m)));
});
test('picture questions: two, one a strip, no meaning words; warnings answered', () => {
  assert.ok(errs(planRules(plan(1), probes.slice(0, 1), [], {})).some((m) => /^probe/.test(m)));
  assert.ok(errs(planRules(plan(1), [{ ...probes[0], probe: 'Who waits here?' }, probes[1]], [], { meaning: 'to wait' })).some((m) => /"wait"/.test(m)));
  const warn = [{ level: 'warn', rule: 'looks' }];
  assert.ok(errs(planRules(plan(1), probes, warn, {})).some((m) => /unanswered/.test(m)));
  assert.deepEqual(errs(planRules(`${plan(1)}\n## Lint notes\n- looks: the dog has no eyes to turn\n`, probes, warn, {})), []);
});

test('ideas in a free form (bullets, one "score 9") are an error, not a silent pass', () => {
  const plan = '## Ideas\n- [no person] a cat at a gate — score 9\n- a woman at a bus stop — **13** — picked\n- a red light — 12\n\n## Why\n';
  const r = planRules(plan, [], []).filter((x) => x.rule === 'ideas');
  assert.ok(r.some((x) => /not in the checked form/.test(x.msg)));
});
