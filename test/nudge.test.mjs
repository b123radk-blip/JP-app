import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knobs, cost, strategy } from '../scripts/lib/nudge.mjs';
import { shortfall, enough, goalChecker } from '../scripts/lib/goals.mjs';
import { wordsOf, exactHits, momentsOf, verdictOf, pickPrompt } from '../scripts/lib/guess.mjs';

const things = [
  { model: 'gal2', keys: [[0, 0.5, 0, 0.2, 0], [7, 0.5, 0, 0.2, 0]], hands: [{ side: 'L', to: [0.7, 0.55, 0.3], t: [1, 3] }] },
  { name: 'jar', object: 'jar', scale: 5, box: [0.3, 0.1, 0.2], keys: [[0, 0.7, 0.55, 0.3, 0, 25, 0], [2, 0.75, 0.6, 0.3, 0, 25, 0], [7, 0.7, 0.55, 0.3, 0, 25, 0]] },
  { name: 'desk', at: [0.8, 0, 0.5] },
];
const turn = (k, set) => k.list.map((x) => set[x.name] ?? 0);
test('nudge: a whole thing moves with every place it has and the hand point on it; the loop still closes', () => {
  const k = knobs(things, { reach: 0.1, big: ['jar'] }), out = k.build(turn(k, { 'jar x': 1 }));
  assert.deepEqual(out[1].keys.map((x) => x[1]), [0.8, 0.85, 0.8]);
  assert.deepEqual(out[0].hands[0].to, [0.8, 0.55, 0.3]);
  assert.deepEqual(out[0].keys, things[0].keys); assert.deepEqual(things[1].keys[0][1], 0.7, 'the plan itself is untouched');
  assert.deepEqual(k.build(k.list.map(() => 0)), things, 'no move: the same layout');
});
test('nudge: one place, a pitch and a scale; standing things keep their height; kept things stay', () => {
  const k = knobs(things, { reach: 0.1, big: ['jar'] }), out = k.build(turn(k, { 'jar place 1 z': 0.5, 'jar pitch': 0.5, 'jar scale': 1 }));
  assert.deepEqual([out[1].keys[0][3], out[1].keys[1][3], out[1].keys[2][3]], [0.35, 0.3, 0.35]);
  assert.equal(out[1].keys[0][5], 31); assert.equal(out[1].scale, 5.6);
  assert.ok(!k.list.some((x) => x.name === 'desk y' || x.name === 'gal2 y'));
  assert.ok(!knobs(things, { keep: ['Jar'] }).list.some((x) => x.name.startsWith('jar')));
});
test('nudge: the strategy finds a target that needs several knobs at once, the same way every time', () => {
  const goal = [0.5, -0.4, 0, 0.3, 0, 0], f = (x) => Math.hypot(...x.map((v, i) => v - goal[i]));
  const go = () => { const s = strategy(6, { lambda: 12, seed: 3 }); let b = Infinity; for (let g = 0; g < 60; g++) { const batch = Array.from({ length: s.lambda }, () => { const x = s.ask(); return { x, c: f(x) }; }); s.tell(batch); b = Math.min(b, ...batch.map((q) => q.c)); } return b; };
  assert.ok(go() < 0.1, `best ${go()}`); assert.equal(go(), go());
});
test('nudge: a hair short of two goals beats far from one; a new fault costs', () => {
  const row = (ok, short, frac = 1) => ({ ok, short, frac }), none = new Map();
  assert.ok(cost({ rows: [row(false, 0.01), row(false, 0.02)], faults: none }, [0]) < cost({ rows: [row(true, 0), row(false, 0.3)], faults: none }, [0]));
  assert.ok(cost({ rows: [], faults: new Map([['x SUNK INTO y', { n: 2, size: 0.05 }]]) }, [0], none) > 0.5);
});
test('how far a goal is missed is read from the words; near enough passes and says so', () => {
  assert.ok(Math.abs(shortfall('t+1.8: 53% shows in the picture (needs ≥ 60); t+2: 57% shows (needs ≥ 60)') - 7 / 60) < 1e-6);
  assert.ok(Math.abs(shortfall('t+2: 0.02u from skin to surface (0 of 475 skin points within 0.01u); it would move 0.02u right (needs ≤ 0.015)') - 0.1) < 1e-6);
  assert.equal(shortfall('t+1: 90% visible (needs ≥ 85)'), 0);
  assert.ok(enough(83, 85)); assert.ok(!enough(82, 85));
  const see = (pct) => { const g = goalChecker([{ goal: 'seen', visible: 'dog', min: 85 }]); g.note({ items: [{ id: 'T1', kind: 'model', name: 'dog' }], hidden: [{ id: 'T1', pct, frame: 100 }], support: [], bodies: [] }, 1); return g.lines((a) => a.join(), 0.5).join('\n'); };
  assert.match(see(84), /PASS seen.*close enough/); assert.match(see(80), /FAIL seen/); assert.doesNotMatch(see(90), /close enough/);
});
test('guess the meaning: hidden words, moments round the payoff, verdicts', () => {
  assert.deepEqual(wordsOf('cold; chilly'), ['cold', 'chil']); assert.deepEqual(wordsOf('to lend (something)'), ['lend']);
  assert.deepEqual(momentsOf('Payoff: 5.2: he jumps', 8), [0.3, 2.86, 5.3, 6]); assert.equal(momentsOf('', 8).length, 4);
  assert.deepEqual(exactHits('cold; chilly', ['snow', 'Being cold', 'a cold drink', 'chilly']), [2, 4]); assert.deepEqual(exactHits('to lend', ['lend', 'umbrella']), [1]);
  const g = ['snow', 'winter', 'ice', 'coat'];
  assert.equal(verdictOf('cold', g, [3], []).verdict, 'GUESSED'); assert.equal(verdictOf('cold', g, [], ['cold', 'cold']).verdict, 'PICKED');
  const l = verdictOf('cold', g, [], ['cold', 'snow']); assert.equal(l.verdict, 'LOST'); assert.match(l.text, /reads as "snow"/);
  const a = pickPrompt({ text: 'x' }, 'cold', g, 0).order, b = pickPrompt({ text: 'x' }, 'cold', g, 1).order; assert.deepEqual(a, [...b].reverse()); assert.ok(a.includes('cold'));
});
