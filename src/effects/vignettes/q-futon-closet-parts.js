// Props for q-futon-closet: the tatami room with its built-in closet, sliding doors, bedding, the odds and ends.
import * as THREE from 'three';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const box = (w, h, d, x, y, z, e = 0.2) => (Math.min(w, h, d) < 0.012 ? new THREE.BoxGeometry(w, h, d)
  : e > 0.35 ? pillow(w, h, d, e) : rbox(w, h, d, Math.min(0.008, Math.min(w, h, d) * 0.3), 2)).translate(x, y, z);
const cyl = (r, h, x, y, z, rx = 0, rz = 0, seg = 20) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(rx).rotateZ(rz).translate(x, y, z);
const WOOD = 0x6b4128, DARK = 0x3a2418;
export const floorY = (z) => 0.07 - 0.18 * z;                    // the mats lean toward the viewer
export const X0 = 0.19, X1 = 1.15, BASE = 0.082, TOP = 1.02, SHELF = 0.47, DW = (X1 - X0) / 2;

export function tatami(u) {
  const list = [];
  for (const [x, w] of [[0.47, 0.64], [1.13, 0.66]]) {
    list.push([box(w, 0.03, 0.78, x, -0.015, -0.02, 0.1), 0xb9ad6c]);
    for (let i = 0; i < 24; i++) list.push([box(w - 0.02, 0.002, 0.004, x, 0.0005, -0.39 + i * 0.032), 0xa29755]);
    for (const s of [-1, 1]) list.push([box(0.026, 0.006, 0.78, x + s * (w / 2 - 0.013), 0.001, -0.02), 0x2f4a38]);
  }
  const g = still(u, list, 'tatami');
  g.position.y = 0.07 * u; g.rotation.x = Math.atan(0.18); return g;
}

export function walls(u) {
  const l = [], H = TOP - BASE, cx = (X0 + X1) / 2, w = X1 - X0;
  // inside the cupboard
  l.push([box(w, H, 0.02, cx, BASE + H / 2, -0.43), 0x7d5a3e], [box(0.02, H, 0.32, X0, BASE + H / 2, -0.27), 0x8d684a], [box(0.02, H, 0.32, X1, BASE + H / 2, -0.27), 0x8d684a]);
  for (let i = 1; i < 8; i++) l.push([box(0.004, H, 0.004, X0 + (i * w) / 8, BASE + H / 2, -0.418), 0x684730]);
  l.push([box(w, 0.035, 0.31, cx, SHELF - 0.018, -0.265), 0xb98a5a], [box(w, 0.04, 0.02, cx, SHELF - 0.02, -0.108), WOOD]);
  l.push([box(w, 0.03, 0.32, cx, BASE + 0.005, -0.27), 0x9a7350]);
  l.push([box(w, 0.02, 0.34, cx, TOP + 0.005, -0.27), 0x5c3f2a]);
  // frame
  for (const x of [X0 - 0.014, X1 + 0.014]) l.push([box(0.036, H + 0.06, 0.07, x, BASE + H / 2, -0.085), WOOD]);
  l.push([box(w + 0.064, 0.038, 0.08, cx, TOP + 0.012, -0.082), WOOD], [box(w + 0.064, 0.032, 0.08, cx, BASE, -0.082), WOOD]);
  // the wall round it
  l.push([box(w + 0.064, 0.13, 0.04, cx, TOP + 0.093, -0.11), 0xd9cdb0], [box(0.34, TOP + 0.1, 0.04, X1 + 0.2, (TOP + 0.16) / 2 + 0.02, -0.11), 0xd9cdb0]);
  return still(u, l, 'walls');
}

export function shoji(u) {                                        // the paper window with the sun on it
  const g = new THREE.Group(); g.name = 'shoji';
  const x = 1.33, y = 0.66, w = 0.25, h = 0.52, l = [];
  for (let i = 0; i <= 3; i++) l.push([box(i % 3 ? 0.008 : 0.022, h, 0.014, x - w / 2 + (i * w) / 3, y, -0.078), WOOD]);
  for (let i = 0; i <= 5; i++) l.push([box(w, i % 5 ? 0.008 : 0.022, 0.014, x, y - h / 2 + (i * h) / 5, -0.078), WOOD]);
  g.add(still(u, l, 'shoji-frame'));
  g.add(still(u, [[box(w, h, 0.008, x, y, -0.088), 0xfff3d0]], 'shoji-paper', { glow: 0.75 }));
  return g;
}

export function door(u, side) {                                   // origin: the door's left edge
  const g = new THREE.Group(); g.name = `door-${side}`;
  const H = TOP - BASE - 0.035, y = BASE + 0.012 + H / 2, l = [[box(DW, H, 0.016, DW / 2, y, 0, 0.12), 0xf3ead2]];
  for (const x of [0.006, DW - 0.006]) l.push([box(0.014, H, 0.024, x, y, 0, 0.3), DARK]);
  for (const yy of [y - H / 2 + 0.006, y + H / 2 - 0.006]) l.push([box(DW, 0.014, 0.024, DW / 2, yy, 0, 0.3), DARK]);
  const stalks = side ? [[0.09, 0.72], [0.15, 0.52]] : [[0.3, 0.66], [0.37, 0.46]];
  stalks.forEach(([sx, sh], k) => {
    const y0 = y - H / 2 + 0.02;
    l.push([cyl(0.0065, sh, sx, y0 + sh / 2, 0.009, 0, 0, 10), 0x93a878]);
    for (let n = 1; n < 6; n++) l.push([cyl(0.0085, 0.006, sx, y0 + (n * sh) / 5.4, 0.009, 0, 0, 10), 0x6f8a5c]);
    for (let n = 0; n < 9; n++) {
      const d = n % 2 ? 1 : -1, a = d * (0.5 + (n % 3) * 0.22), yy = y0 + sh * (0.5 + 0.065 * n) + k * 0.015;
      l.push([ball(1, 0, 0, 0, 0.032, 0.0075, 0.004, 10).translate(0.032, 0, 0).rotateZ(d > 0 ? a - 0.9 : Math.PI - a + 0.9).translate(sx, yy, 0.01), 0x86a06c]);
    }
  });
  const px = side ? 0.05 : DW - 0.06;
  l.push([cyl(0.028, 0.008, px, 0.52, 0.012, Math.PI / 2), DARK], [new THREE.TorusGeometry(0.028, 0.006, 8, 24).translate(px, 0.52, 0.017), 0x1c1210]);
  g.add(still(u, l, 'door')); return g;
}

export function junk(u) {                                         // below the shelf: fan, boxes, rolled carpet
  const l = [], fx = 0.32, fy = 0.31, z = -0.22;
  l.push([cyl(0.06, 0.02, fx, BASE + 0.03, z), 0xe8eef0], [cyl(0.012, 0.16, fx, BASE + 0.11, z), 0xc8d0d4]);
  for (const [r, dz] of [[0.09, 0.03], [0.055, 0.04], [0.09, -0.01]]) l.push([new THREE.TorusGeometry(r, 0.005, 8, 36).translate(fx, fy, z + dz), 0xdfe6e8]);
  for (let i = 0; i < 12; i++) l.push([cyl(0.0022, 0.09, 0, 0.045, 0, 0, 0, 6).rotateZ((i / 12) * Math.PI * 2).translate(fx, fy, z + 0.036), 0xdfe6e8]);
  for (let i = 0; i < 4; i++) l.push([ball(1, 0, 0.038, 0, 0.026, 0.04, 0.006, 14).rotateZ(i * 1.57 + 0.4).translate(fx, fy, z + 0.01), 0x5aa9c8]);
  l.push([ball(0.022, fx, fy, z + 0.045), 0x3c6e84]);
  l.push([box(0.19, 0.13, 0.17, 0.55, BASE + 0.085, -0.26), 0xbb8c56], [box(0.04, 0.132, 0.172, 0.55, BASE + 0.085, -0.26), 0xd7b47c]);
  l.push([box(0.15, 0.1, 0.15, 0.565, BASE + 0.2, -0.265), 0xa97c4a], [box(0.152, 0.02, 0.152, 0.565, BASE + 0.235, -0.265), 0x8a623a]);
  const cy = BASE + 0.065, cz = -0.15;
  l.push([cyl(0.052, 0.34, 0.82, cy, cz, 0, Math.PI / 2, 28), 0x9c3f3a]);
  for (const [dx, col] of [[-0.12, 0xe8c87a], [0.12, 0xe8c87a]]) l.push([cyl(0.054, 0.025, 0.82 + dx, cy, cz, 0, Math.PI / 2, 28), col]);
  for (const r of [0.016, 0.034]) l.push([new THREE.TorusGeometry(r, 0.004, 8, 24).rotateY(Math.PI / 2).translate(0.648, cy, cz), 0xe8c87a]);
  return still(u, l, 'junk');
}

export function spare(u) {                                        // bedding already on the shelf, at the back
  const l = [];
  l.push([box(0.3, 0.075, 0.13, 0.37, SHELF + 0.04, -0.34, 0.5), 0x8fb3cf], [box(0.29, 0.06, 0.12, 0.37, SHELF + 0.105, -0.345, 0.5), 0xe9d9a8]);
  l.push([box(0.2, 0.08, 0.12, 0.88, SHELF + 0.04, -0.3, 0.8), 0xf6f2ea], [box(0.19, 0.07, 0.11, 0.87, SHELF + 0.11, -0.31, 0.8), 0xc9dbe8], [box(0.17, 0.14, 0.11, 1.05, SHELF + 0.07, -0.3, 0.5), 0xd99a8a]);
  return still(u, l, 'spare');
}

export function panel(u, x) {                                     // one third of the mattress, origin at its hinge
  const l = [[box(0.236, 0.048, 0.22, x, 0, 0, 0.45), 0xf4f1ea]];
  for (const d of [-0.05, 0.05]) l.push([box(0.018, 0.051, 0.223, x + d, 0, 0, 0.3), 0x4a74a8]);
  return still(u, l, 'mattress');
}

export function quilt(u) {
  const l = [[box(0.27, 0.085, 0.23, 0, 0, 0, 0.6), 0xb8413c], [box(0.274, 0.03, 0.233, 0, -0.012, 0, 0.3), 0xf1e6d6]];
  for (let i = 0; i < 5; i++) for (const [dy, dz] of [[0.02, 0.112], [0.042, 0]]) l.push([ball(0.012, -0.092 + i * 0.046, dy, dz + (i % 2) * 0.012, 1, dz ? 1 : 0.3, dz ? 0.3 : 1), 0xf3c969]);
  return still(u, l, 'quilt');
}

export function comic(u) {
  return still(u, [[box(0.12, 0.018, 0.14, 0, 0, 0), 0xf7f3e8], [box(0.122, 0.006, 0.142, 0, 0.011, 0), 0xf2c230], [ball(0.035, 0.015, 0.014, 0.01, 1, 0.12, 1), 0xd8433a],
    [box(0.08, 0.004, 0.022, -0.005, 0.015, -0.045), 0x2e5fa8], [box(0.122, 0.022, 0.012, 0, 0, 0.07), 0xf2c230]], 'comic');
}

export function cat(u) {
  const l = [], O = 0xe39a4c, C = 0xf8e6c8;
  l.push([ball(0.048, 0, 0.048, 0, 0.95, 1.05, 1), O], [ball(0.028, 0, 0.038, 0.03, 0.9, 1.1, 0.8), C], [ball(0.043, 0, 0.12, 0.012, 1.08, 0.94, 0.95), O], [ball(0.017, 0, 0.107, 0.047, 1.25, 0.8, 0.7), C]);
  for (const s of [-1, 1]) {
    l.push([new THREE.ConeGeometry(0.018, 0.032, 14).rotateZ(-s * 0.35).translate(s * 0.027, 0.159, 0.01), O], [ball(0.0065, s * 0.017, 0.127, 0.05), 0x2a1c14]);
    l.push([ball(0.016, s * 0.022, 0.012, 0.042, 1, 0.75, 1.2), C]);
  }
  l.push([ball(0.006, 0, 0.113, 0.06), 0xc96a6a], [tube([[0.03, 0.02, -0.02], [0.085, 0.015, 0.01], [0.08, 0.012, 0.06], [0.04, 0.012, 0.07]], 0.012), O]);
  return still(u, l, 'cat');
}

export function torch(u) {                                        // points along +x
  return still(u, [[cyl(0.015, 0.075, 0, 0, 0, 0, Math.PI / 2), 0x2f6fb0], [cyl(0.025, 0.028, 0.048, 0, 0, 0, Math.PI / 2), 0x8d969c], [ball(0.021, 0.063, 0, 0, 0.25, 1, 1), 0xfff2b0]], 'torch', { glow: 0.6 });
}

export function boyArm(u) {                                       // a sleeve of length 1 along +y, and the hand at its end
  const sleeve = still(u, [[cyl(0.026, 1, 0, 0.5, 0), 0x4f9ad0]], 'boy-sleeve');
  const hand = still(u, [[ball(0.03, 0, 0, 0, 1, 0.85, 1), 0xf4c7a4], [ball(0.012, 0.022, 0, 0.018), 0xf4c7a4]], 'boy-hand');
  return { sleeve, hand };
}

export function apron(u) {                                        // for the mother's torso (origin at the hips)
  const arc = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24, -1.15, 2.3).scale(1, 1, 0.84);
  const g = still(u, [[arc([[0.128, -0.17], [0.11, -0.08], [0.1, 0], [0.095, 0.03]]), 0x4e8c7a], [arc([[0.096, 0.025], [0.099, 0.04], [0.095, 0.052]]), 0x35655a],
    [box(0.09, 0.09, 0.014, 0, 0.095, 0.083), 0x4e8c7a]], 'apron');
  g.material.side = THREE.DoubleSide; return g;
}
