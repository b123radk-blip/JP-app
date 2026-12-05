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
  // (smooth, nothing slides by itself, body works with the hands, tools come back, then the plan's three)
  assert.deepEqual(r.goals.map((g) => g[0]), [true, true, true, true, true, true, false]);
  assert.match(r.text, /Motion goals: 6 of 7 PASS/);
});

// review fixes (2026-12-05): 2-frame snaps, pops in size, whole spins, and a loop where nothing it compares moves
test('a jump spread over 2 frames, a pop in size, and a whole spin', () => {
  const samples = [];
  for (let i = 0; i * step <= 7.5 + 1e-9; i++) {
    const dt = Math.round((-0.5 + i * step) * 1000) / 1000, v = dt < 0 ? 0 : dt % 7;
    const x = v >= 3 && v < 3 + step * 0.5 ? 0.15 : v >= 3 + step * 0.5 ? 0.3 : 0;           // 0.15u, then 0.15u again
    const sc = v >= 4 && v < 6 ? 1 : 0.1;                                                     // pops from 0.1 to 1 at t+4
    const a = Math.min(1, Math.max(0, (v - 1) / 2)) * 2 * Math.PI;                           // one whole turn over 1-3 s
    samples.push({ dt, row: [[0, x, 0, 0, 0, 0, 0, 1, 1, 1], [1, 2, 0, 0, 0, 0, 0, 1, sc, 1], [2, 3, 0, 0, 0, Math.sin(a / 2), 0, Math.cos(a / 2), 1, 1]] });
  }
  const r = analyse({ tracks: [{ name: 'cart', kind: 'group' }, { name: 'star', kind: 'mesh' }, { name: 'wheel', kind: 'group' }], samples, loop: 7 },
    { step, goals: [{ goal: 'wheel spins', turns: 'wheel', min: 300, t: [0.9, 3.1] }] });
  assert.ok(r.snaps.some((s) => /cart jumps 0\.15u in one frame \(and again the next/.test(s)), r.text);
  assert.ok(r.snaps.some((s) => /star changes size by 90%/.test(s)), r.text);
  assert.match(r.text, /PASS wheel spins.*wheel turns 360°/);
});
