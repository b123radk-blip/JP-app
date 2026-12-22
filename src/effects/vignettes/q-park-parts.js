// Props of 公園: lawn, leafy tree, swing frame and seat, slide with its ladder, ball. Built in unit space (u = 1).
import * as THREE from 'three';
import { still, ball, tube, pillow } from './toy-people-kit.js';

export const SWING = { top: 0.93, len: 0.7, half: 0.235 };
// the slide in plan x/y: the chute runs from its top (x1, y1) down to its foot (x0, y0)
export const SLIDE = { x0: 0.82, y0: 0.09, x1: 1.17, y1: 0.43, ladder: 1.37 };

const at = (g, x, y, z) => g.translate(x, y, z);

export function lawn(u) {
  const list = [[ball(1, 0, -0.025, -0.02, 0.68, 0.035, 0.42, 48), 0x5cbf3e]];
  const flowers = [[-0.55, 0.2], [-0.2, 0.33], [0.12, 0.37], [0.5, 0.25], [0.6, -0.1], [-0.62, -0.08]];
  flowers.forEach(([x, z], i) => {
    for (let p = 0; p < 5; p++) list.push([ball(0.017, x + 0.022 * Math.cos(p * 1.257), 0.018, z + 0.022 * Math.sin(p * 1.257), 1, 0.6, 1), i % 2 ? 0xffffff : 0xff8fc0]);
    list.push([ball(0.014, x, 0.026, z), 0xffd21f]);
  });
  return still(u, list, 'lawn', { glow: 0.25 });
}

export function tree(u) {
  const list = [[tube([[0, 0, 0], [0.015, 0.3, 0], [0, 0.75, 0]], 0.055), 0x8a5a33], [ball(0.085, 0, 0.01, 0, 1, 0.45, 1), 0x8a5a33],
    [tube([[0, 0.5, 0], [-0.1, 0.68, 0], [-0.18, 0.8, 0]], 0.028), 0x8a5a33], [tube([[0, 0.55, 0], [0.11, 0.7, 0], [0.2, 0.8, 0]], 0.028), 0x8a5a33]];
  const leaves = [[0, 1.0, 0, 0.23, 0x2f9e3f], [-0.24, 0.88, 0.02, 0.17, 0x3bb047], [0.25, 0.89, 0.02, 0.17, 0x3bb047],
    [-0.13, 1.1, 0.05, 0.15, 0x52c24a], [0.16, 1.09, 0.04, 0.14, 0x46b845], [0.02, 0.84, 0.09, 0.15, 0x52c24a]];
  for (const [x, y, z, r, c] of leaves) list.push([ball(r, x, y, z, 1, 0.9, 0.75, 32), c]);
  return still(u, list, 'tree', { glow: 0.2 });
}

export function swingFrame(u) {
  const { top, half } = SWING, list = [[tube([[-half - 0.04, top, 0], [0, top, 0], [half + 0.04, top, 0]], 0.026), 0xff9d1c]];
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      list.push([tube([[s * (half + 0.035), 0.015, f * 0.19], [s * half, top, 0]], 0.022), 0x1f86e0]);
      list.push([ball(0.034, s * (half + 0.035), 0.018, f * 0.19, 1, 0.6, 1), 0x145a9c]);
    }
    list.push([ball(0.038, s * half, top, 0), 0xffd21f]);
  }
  return still(u, list, 'swingFrame');
}

// hangs from the pivot: two ropes and a board, `len` below
export function swingSeat(u) {
  const y = -SWING.len, list = [[at(pillow(0.29, 0.04, 0.14, 0.6), 0, y - 0.02, 0), 0xe8402c]];
  for (const s of [-1, 1]) list.push([tube([[s * 0.135, 0, 0], [s * 0.135, y / 2, 0], [s * 0.135, y, 0]], 0.009), 0xfff0c8]);
  return still(u, list, 'swingSeat', { glow: 0.35 });
}

export function slide(u) {
  const { x0, y0, x1, y1, ladder } = SLIDE, list = [];
  const path = [[x0 - 0.1, y0 - 0.035], [x0 - 0.02, y0 - 0.04], [x0 + 0.08, y0 + 0.025], [x1 - 0.06, y1 - 0.075], [x1 + 0.02, y1 - 0.025], [x1 + 0.1, y1 - 0.025]];
  for (let k = -3; k <= 3; k++) list.push([tube(path.map(([x, y]) => [x, y, k * 0.033]), 0.022), 0xffc414]);
  for (const s of [-1, 1]) {
    list.push([tube(path.map(([x, y]) => [x, y + 0.045, s * 0.125]), 0.026), 0xee3d32]);
    list.push([tube([[ladder + 0.015, 0.01, s * 0.11], [x1 + 0.09, y1, s * 0.11], [x1 + 0.07, y1 + 0.17, s * 0.12], [x1 - 0.02, y1 + 0.13, s * 0.125], [x1 - 0.06, y1 - 0.02, s * 0.125]], 0.018), 0x1f86e0]);
    list.push([tube([[x1, y1 - 0.04, s * 0.09], [x1, 0.01, s * 0.11]], 0.022), 0x1f86e0]);
  }
  for (let i = 1; i <= 4; i++) {
    const f = i / 5, x = ladder + 0.015 + (x1 + 0.09 - ladder - 0.015) * f;
    list.push([tube([[x, y1 * f, -0.11], [x, y1 * f, 0], [x, y1 * f, 0.11]], 0.018), 0x3aa6ff]);
  }
  return still(u, list, 'slide');
}

export function playBall(u) {
  const r = 0.06, list = [[ball(r, 0, 0, 0, 1, 1, 1, 28), 0xee3d32],
    [new THREE.TorusGeometry(r * 0.99, 0.011, 10, 36), 0xffffff], [ball(0.022, 0, 0, r * 0.93, 1, 1, 0.45), 0xffd21f]];
  return still(u, list, 'ball', { glow: 0.35 });
}
