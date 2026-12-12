import test from 'node:test';
import assert from 'node:assert/strict';
import { goalShapes, layoutShapes } from '../scripts/lib/plan-shapes.mjs';

test('goal shapes: a single second where a window belongs is one clear line, not a crash later', () => {
  const r = goalShapes([{ goal: 'a', t: 2 }, { goal: 'p', probe: 'q?', choices: ['x', 'y'], answer: 'x', t: 2 }, { goal: 's', probe: 'q?', choices: ['x', 'y'], answer: 'x', t: [1, 2, 3] }], 8);
  assert.equal(r.length, 2); assert.ok(r.some((x) => /window/.test(x.msg)) && r.some((x) => /one measured goal type/.test(x.msg)));   // 'a' has no goal type either
  assert.equal(goalShapes([{ goal: 'b', t: [3, 1] }, { goal: 'c', min: 'big' }, { goal: 'd', probe: 'q', choices: ['x', 'y'], answer: 'z' }], 8).length, 5);   // b and c also name no goal type
  assert.equal(goalShapes([{ goal: 'ok', apart: ['lensL', 'lensR'], min: 2, t: [1, 2] }, { goal: 'n', point: 'cup', near: [0.1, 0.2, 0.3], within: 0.05 }], 8).length, 0);
});
test('layout shapes: short keys, bad hands and backwards times are named', () => {
  const r = layoutShapes({ type: 'blockout', loop: 8, things: [{ name: 'cup', keys: [[0, 1, 2], [2, 0, 0, 0], [1, 0, 0, 0]] }, { model: 'gal2', hands: [{ side: 'right', to: 'cup', t: 2 }] }] });
  assert.equal(r.length, 4);
  assert.equal(layoutShapes({ type: 'blockout', loop: 8, things: [{ name: 'a', keys: [[0, 0, 0, 0], [8, 0, 0, 0]] }, { model: 'gal2', clips: [[0, 'Idle']], hands: [{ side: 'R', to: 'a', t: [1, 2] }], looks: [{ at: 'a', t: [0, 1] }] }] }).length, 0);
});
