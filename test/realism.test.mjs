// scripts/lib/realism.mjs through motion.mjs's analyse() on made-up samples: a broom pushing a piece of dust
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../scripts/lib/motion.mjs';

const step = 1 / 30, W = 0.035, R = 0.03;
// the bristles' x over the loop: `strokes` out (left) and back, or a creep left in three steps
const sweepX = (v) => { const k = Math.floor(v - 1), f = Math.min(1, Math.max(0, (v - 1) % 1)); if (v < 1 || k > 5) return 0.6; return k % 2 === 0 ? 0.6 - 0.3 * f : 0.3 + 0.3 * f; };
// three pushes left, 0.1 each in the first half of a second, never back
const creepX = (v) => { const w = Math.max(0, v - 1), k = Math.floor(w); return 0.6 - 0.1 * (Math.min(3, k) + (k < 3 ? Math.min(1, (w % 1) * 2) : 0)); };
function scene({ px, piece, tilt = 45 }) {
  const samples = [], a = (90 - tilt) * Math.PI / 180;
  for (let i = 0; i * step <= 8.5 + 1e-9; i++) {
    const dt = Math.round((-0.5 + i * step) * 1000) / 1000, v = dt < 0 ? 0 : dt % 8, x = px(v), d = piece(x, v);
    const box = (cx, cy, cz, hx, hy, hz) => [cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz];
    samples.push({ dt, row: [
      [0, x, 0, 0.2, 0, 0, 0, 1, 1, 1, ...box(x, 0.3, 0.2, W, 0.3, 0.11)],
      [1, x, 0, 0.2, 0, 0, 0, 1, 1, 1, ...box(x, 0.035, 0.2, W, 0.035, 0.11)],
      [2, x, 0.07, 0.2, 0, 0, Math.sin(a / 2), Math.cos(a / 2), 1, 1, ...box(x, 0.3, 0.2, 0.01, 0.25, 0.01)],
      [3, 0, 0, 0, 0, 0, 0, 1, 1, 1, ...box(d, R, 0.2, R, R, R)],
      [4, d, R, 0.2, 0, 0, 0, 1, 1, 1, ...box(d, R, 0.2, R, R, R)],
    ] });
  }
  return { tracks: [{ name: 'broom', kind: 'group', held: true, parent: null }, { name: 'bristles', kind: 'mesh', held: true, parent: 0 }, { name: 'handle', kind: 'mesh', held: true, parent: 0 },
    { name: 'dust', kind: 'group', parent: null }, { name: 'dust piece 1', kind: 'bit', parent: 3 }], samples, loop: 8 };
}
const goals = [{ goal: 'slant', tilt: 'handle', min: 35, max: 60, t: [1, 7] }, { goal: 'strokes', strokes: 'bristles', min: 3, len: [0.12, 0.45], t: [1, 7] }];
const line = (r, re) => r.goals.find((g) => re.test(g[1]));

test('dust pushed from in front of the bristles passes; dust dragged behind them fails', () => {
  // (the piece stays where the last push left it)
  let lo = 0.5, last = 0; const ahead = (x, v) => { if (v < last) lo = 0.5; last = v; lo = Math.min(lo, x - W - R); return lo; };
  const pushed = analyse(scene({ px: sweepX, piece: ahead }), { step, goals });
  assert.equal(line(pushed, /nothing slides/)[0], true, line(pushed, /nothing slides/)[2]);
  assert.equal(line(pushed, /tools go and come back/)[0], true);
  assert.equal(line(pushed, /slant/)[0], true, line(pushed, /slant/)[2]);
  assert.equal(line(pushed, /strokes/)[0], true, line(pushed, /strokes/)[2]);
  const dragged = analyse(scene({ px: sweepX, piece: (x) => x + W + R - 0.01 }), { step, goals });
  assert.equal(line(dragged, /nothing slides/)[0], false);
  assert.match(line(dragged, /nothing slides/)[2], /1 touch the (broom|bristles) but sit behind or inside it/);
});

test('a broom that creeps one way at 70° fails the stroke, slant and creep checks', () => {
  const r = analyse(scene({ px: creepX, piece: (x) => Math.min(0.5, x - W - R), tilt: 70 }), { step, goals });
  assert.equal(line(r, /slant/)[0], false);
  assert.match(line(r, /slant/)[2], /70°-70°/);
  assert.equal(line(r, /strokes/)[0], false);
  assert.equal(line(r, /tools go and come back/)[0], false, line(r, /tools go/)[2]);
});
