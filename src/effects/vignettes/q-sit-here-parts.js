// Props of q-sit-here: eight identical slatted theatre seats (one of them can take a warm light), the stone tiers behind,
// the old lady's shawl and her pointing finger.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube as tube0 } from './toy-people-kit.js';

import { rbox } from './scene-kit.js';

const tube = (pts, r) => tube0(pts, r, 12);
const pillow = (w, h, d, e) => rbox(w, h, d, Math.min(w, h, d) * (e > 0.3 ? 0.49 : 0.3));
export const PITCH = 0.185, X0 = 0.26, SEAT = 0.215, TIP = 0.24;       // spacing, first seat, height, tilt of the seat
export const seatX = (i) => X0 + PITCH * i;
// one seat, origin on the ground under its middle
function seatGeos(dx, wood, iron) {
  const tip = (g, y, z) => g.rotateX(TIP).translate(dx, y, z);
  const list = [];
  for (const [j, z] of [-0.056, -0.004, 0.048].entries()) list.push([pillow(0.166, 0.022, 0.048, 0.22).translate(0, 0, z), wood[j % 2]].map((v, i) => (i ? v : tip(v, SEAT - 0.012, 0))));
  for (const [j, y] of [0.085, 0.14, 0.195].entries()) list.push([pillow(j === 2 ? 0.162 : 0.158, j === 2 ? 0.06 : 0.042, 0.022, j === 2 ? 0.45 : 0.22).translate(dx, SEAT + y - 0.01, -0.092 - y * 0.12), wood[(j + 1) % 2]]);
  for (const s of [-1, 1]) {
    const x = dx + s * 0.073;
    list.push([tube([[x, 0.008, 0.075], [x, 0.09, 0.052], [x, SEAT - 0.04, 0.052]], 0.008), iron], [tube([[x, 0.008, -0.11], [x, 0.11, -0.085], [x, SEAT, -0.105], [x, SEAT + 0.19, -0.13]], 0.008), iron],
      [tube([[x, SEAT - 0.04, 0.055], [x, SEAT - 0.03, -0.09]], 0.007), iron]);
  }
  return list;
}
export function seats(u) {
  const list = [];
  for (let i = 0; i < 7; i++) list.push(...seatGeos(seatX(i), [0x4a5a8e, 0x40507f], 0x232b48));
  return still(u, list, 'seats', { glow: 0.18 });
}
// the same seat in lamp light, laid over the one beside her
export function litSeat(u) {
  const m = still(u, seatGeos(0, [0xffc04e, 0xf59a34], 0xd9822c), 'lit-seat', { glow: 1.0 });
  m.material.transparent = true; return m;
}
export function theatre(u) {
  const list = [];
  const tier = (y, z, col, lip) => {
    list.push([pillow(1.24, 0.09, 0.07, 0.12).translate(0.83, y, z), col], [pillow(1.26, 0.022, 0.09, 0.25).translate(0.83, y + 0.052, z + 0.005), lip]);
  };
  tier(0.05, -0.27, 0x232b4a, 0x39436a); tier(0.17, -0.34, 0x1d2440, 0x313a60);
  list.push([pillow(1.3, 0.022, 0.34, 0.2).translate(0.82, -0.011, -0.02), 0x252c48]);
  // two lamp posts at the ends
  for (const x of [0.2, 1.46]) list.push([tube([[x, 0, -0.3], [x, 0.6, -0.3]], 0.009), 0x151a2c], [G.sphere(0.028, x, 0.625, -0.3), 0xffd9a0], [G.dome(0.038, 0.022, x, 0.65, -0.3), 0x151a2c]);
  return still(u, list, 'theatre', { glow: 0.2 });
}
// a knitted shawl over the shoulders, open in front; origin at the neck
export function shawl(u) {
  const g = new THREE.Group(); g.name = 'shawl';
  const R = [[0.062, 0.006], [0.105, -0.022], [0.138, -0.062], [0.152, -0.11], [0.156, -0.145]], D = 0.86, A = 0.5;
  const pts = R.map(([r, y]) => new THREE.Vector2(r, y));
  const cloth = new THREE.LatheGeometry(pts, 40, A, Math.PI * 2 - A * 2).scale(1, 1, D);
  const edge = (a) => tube(R.map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r * D]), 0.008);
  const hem = tube(Array.from({ length: 25 }, (_, i) => { const a = A + (i / 24) * (Math.PI * 2 - A * 2); return [Math.sin(a) * 0.156, -0.145, Math.cos(a) * 0.156 * D]; }), 0.008);
  const m = still(u, [[cloth, 0xa8435c], [edge(A), 0xe8b9a2], [edge(-A), 0xe8b9a2], [hem, 0xe8b9a2], [G.sphere(0.017, 0, -0.03, 0.098), 0xf2c14e]], 'shawl-cloth', { glow: 0.3 });
  m.material.side = THREE.DoubleSide; g.add(m); return g;
}
// her forefinger (the toy hand is a mitten): from its origin straight down
export function finger(u) { return still(u, [[G.capsule(0.0125, 0.045, 0, -0.026, 0), 0xf6c5a4]], 'finger', { glow: 0.35 }); }
