// scripts/lib/motion.mjs on made-up samples: snaps, the loop's seam, the timeline and motion goals
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../scripts/lib/motion.mjs';

const step = 1 / 30;
// a door that turns 90° about y over 2-3 s; `back` closes it again over 5-6 s (else it snaps shut at the wrap)
function scene(back) {
  const samples = [];
  for (let i = 0; i * step <= 8.5 + 1e-9; i++) {
    const dt = Math.round((-0.5 + i * step) * 1000) / 1000, v = dt < 0 ? 0 : dt % 7;
    const open = Math.min(1, Math.max(0, v - 2)) * (back ? 1 - Math.min(1, Math.max(0, v - 5)) : 1), a = open * Math.PI / 4;
    samples.push({ dt, row: [[0, 1, 0, 0, 0, Math.sin(a), 0, Math.cos(a), 1, 1], [1, 0.5 + 0.1 * Math.sin(dt), 0, 0, 0, 0, 0, 1, 1, 1]] });
  }
  return { tracks: [{ name: 'door', kind: 'group' }, { name: 'ball', kind: 'mesh', flies: false }], samples, loop: 7 };
}

test('a door that shuts in one frame at the wrap is a snap; easing it shut is not', () => {
  const bad = analyse(scene(false), { step });
  assert.equal(bad.snaps.length, 1);
  assert.match(bad.snaps[0], /door turns 90° in one frame.*loop's wrap/);
  const good = analyse(scene(true), { step });
  assert.equal(good.snaps.length, 0);
  assert.match(good.text, /door: t\+2-3: turns \(about the up axis\) 90° \| t\+5-6: turns \(about the up axis\) 90°/);
});

test('moves / turns / still goals', () => {
  const goals = [
    { goal: 'door opens', turns: 'door', min: 80, t: [2, 3] },
    { goal: 'door stays open', still: 'door', t: [3.1, 4.9] },
    { goal: 'ball moves', moves: 'ball', min: 0.5, t: [0, 1] },
  ];
  const r = analyse(scene(true), { step, goals });
  assert.deepEqual(r.goals.map((g) => g[0]), [true, true, true, false]);
  assert.match(r.text, /Motion goals: 3 of 4 PASS/);
});
