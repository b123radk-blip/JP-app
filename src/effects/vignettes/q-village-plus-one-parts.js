// The mountain village for 人口: meadow, notice board, painted wooden figures, houses, well, goat, baby and hat.
import * as THREE from 'three';
import { still, ball, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

// a rounded box with only as many facets as its size needs
export function soft(w, h, d, e = 0.18) {
  const n = Math.max(w, h, d) > 0.5 ? 32 : Math.max(w, h, d) > 0.05 ? 9 : 7, g = new THREE.SphereGeometry(1, n, Math.max(6, n * 0.6 | 0)), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}
const box = (w, h, d, x, y, z, c, e) => [soft(w, h, d, e).translate(x, y, z), c];
const log = (r, len, x, y, z, c) => [new THREE.CapsuleGeometry(r, len - r, 2, 7).rotateZ(Math.PI / 2).translate(x, y, z), c];
const gable = (w, h, d, x, y, z, c) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h);
  return [new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(x, y, z - d / 2), c];
};
function roof(list, w, h, d, x, y, z, c) {
  const L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) list.push([soft(L + 0.03, 0.025, d, 0.12).rotateZ(-s * a).translate(x + s * w / 4, y + h / 2 + 0.008, z), c]);
  list.push(log(0.014, d, 0, 0, 0, 0x5a3a28)); list[list.length - 1][0].rotateY(Math.PI / 2).translate(x, y + h + 0.015, z);
}
function cabin(list, x, z, w, h, wall, top) {
  const n = Math.round(h / 0.045), r = h / n / 2;
  for (let i = 0; i < n; i++) list.push(log(r * 1.08, w, x, r + i * r * 2, z, i % 2 ? wall : new THREE.Color(wall).multiplyScalar(0.86).getHex()));
  list.push(box(w * 0.9, h, 0.09, x, h / 2, z - 0.055, 0x7a5232));
  list.push(gable(w, w * 0.4, 0.05, x, h, z - 0.02, 0xb98a58)); roof(list, w, w * 0.4, 0.17, x, h, z - 0.01, top);
}
const DOOR = { x: 1.36, z: -0.09, w: 0.21, h: 0.57 };
export { DOOR };
export function village(u) {
  const list = [];
  list.push(box(1.34, 0.08, 0.72, 0.81, -0.04, -0.08, 0x86b84e, 0.12));
  // the house with the door (right): log walls left and right of the doorway and over it
  const wood = 0xa8703e, dark = 0x8c5a32;
  for (let i = 0; i < 14; i++) {
    const y = 0.023 + i * 0.046, c = i % 2 ? wood : dark;
    if (y < DOOR.h) { list.push(log(0.025, 0.06, DOOR.x - DOOR.w / 2 - 0.028, y, DOOR.z, c), log(0.025, 0.04, DOOR.x + DOOR.w / 2 + 0.02, y, DOOR.z, c)); }
    else list.push(log(0.025, 0.32, DOOR.x - 0.01, y, DOOR.z, c));
  }
  list.push(box(0.3, 0.63, 0.02, DOOR.x - 0.01, 0.31, DOOR.z - 0.2, 0x3a2418), gable(0.33, 0.15, 0.05, DOOR.x - 0.01, 0.64, DOOR.z - 0.02, 0xb98a58));
  roof(list, 0.34, 0.15, 0.24, DOOR.x - 0.01, 0.64, DOOR.z - 0.06, 0xa8402e);
  list.push(box(0.025, DOOR.h, 0.05, DOOR.x - DOOR.w / 2, DOOR.h / 2, DOOR.z + 0.008, 0x5a3a24), box(0.025, DOOR.h, 0.05, DOOR.x + DOOR.w / 2, DOOR.h / 2, DOOR.z + 0.008, 0x5a3a24), box(DOOR.w + 0.04, 0.03, 0.05, DOOR.x, DOOR.h + 0.008, DOOR.z + 0.008, 0x5a3a24), box(DOOR.w + 0.05, 0.02, 0.09, DOOR.x, 0.008, DOOR.z + 0.04, 0x9a968c));
  // three more houses behind, their doors and windows
  [[0.24, -0.36, 0.22, 0.34, 0x9a6638, 0x5a6c86], [0.62, -0.39, 0.22, 0.28, 0xb07c48, 0xa8402e]].forEach(([x, z, w, h, c, r]) => {
    cabin(list, x, z, w, h, c, r);
    list.push(box(0.055, 0.14, 0.02, x - w * 0.2, 0.07, z + 0.022, 0x4a2e1c), box(0.065, 0.065, 0.02, x + w * 0.2, h * 0.55, z + 0.022, 0xf0e4c8), box(0.048, 0.048, 0.02, x + w * 0.2, h * 0.55, z + 0.028, 0x35506e));
  });
  // well
  const wx = 0.2, wz = -0.13;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) { const a = (i + j % 2 * 0.5) / 11 * 6.283; list.push([soft(0.043, 0.04, 0.035, 0.35).rotateY(-a + Math.PI / 2).translate(wx + Math.cos(a) * 0.075, 0.022 + j * 0.04, wz + Math.sin(a) * 0.065), [0x9c9890, 0xb0aaa0, 0x86827c][(i + j) % 3]]); }
  list.push([G.cyl(0.062, 0.062, 0.01, wx, 0.135, wz, 0, 0, 0, 24), 0x2a4a60]);
  for (const s of [-1, 1]) list.push(box(0.02, 0.3, 0.02, wx + s * 0.075, 0.15, wz, 0x6a4428));
  list.push([G.cyl(0.008, 0.008, 0.15, wx, 0.25, wz, 0, 0, Math.PI / 2, 10), 0x6a4428], [G.cyl(0.0022, 0.0022, 0.06, wx, 0.22, wz, 0, 0, 0, 6), 0xd8c498], [lathe([[0.001, 0], [0.022, 0], [0.028, 0.038], [0.024, 0.038]], 1, 18).translate(wx, 0.155, wz), 0x7a5232]);
  roof(list, 0.21, 0.06, 0.12, wx, 0.3, wz, 0x6a4428);
  // the notice board: two posts, planks, a little roof, a shelf for five figures
  const bz = -0.15;
  for (const x of [0.33, 1.17]) list.push(box(0.04, 0.99, 0.04, x, 0.49, bz, 0x6a4020));
  for (let i = 0; i < 5; i++) list.push(box(0.86, 0.072, 0.025, 0.75, 0.625 + i * 0.074, bz, i % 2 ? 0xe2c594 : 0xd8b882, 0.1));
  list.push(box(0.9, 0.022, 0.04, 0.75, 0.585, bz, 0x8a5a30), box(0.9, 0.022, 0.04, 0.75, 0.975, bz, 0x8a5a30));
  roof(list, 0.99, 0.085, 0.13, 0.75, 0.995, bz, 0x8a3a2a);
  list.push(box(0.88, 0.02, 0.075, 0.75, 0.631, bz + 0.045, 0x8a5a30, 0.15));   // the shelf they stand on
  // the crate the old man climbs, grass tufts, flowers
  list.push(box(0.12, 0.11, 0.09, 0.99, 0.055, -0.06, 0xc09050, 0.12), box(0.126, 0.016, 0.096, 0.99, 0.03, -0.06, 0x8a5a30, 0.12), box(0.126, 0.016, 0.096, 0.99, 0.085, -0.06, 0x8a5a30, 0.12));
  for (let i = 0; i < 14; i++) { const r = (k) => { const s = Math.sin(i * 91.7 + k) * 43758.5; return s - Math.floor(s); }; const x = 0.2 + r(1) * 1.2, z = 0.04 + r(2) * 0.22; list.push([ball(0.012, x, 0.002, z, 1, 0.8, 1, 8), 0x6a9c3a]); if (i % 3 === 0) list.push([ball(0.008, x + 0.012, 0.014, z, 1, 0.7, 1, 8), i % 2 ? 0xfff0a0 : 0xffffff]); }
  return still(u, list, 'village', { glow: 0.22 });
}
export function mountains(u) {
  const list = [];
  for (const [x, z, r, h, c] of [[0.36, -0.56, 0.22, 0.9, 0x6f8fae], [1.36, -0.58, 0.3, 1.08, 0x7796b4], [0.86, -0.54, 0.34, 0.52, 0x5f8a72]]) {
    list.push([lathe([[r, 0], [r * 0.72, h * 0.3], [r * 0.42, h * 0.65], [r * 0.2, h * 0.88], [r * 0.08, h * 0.98], [0.001, h]], 0.25, 22).translate(x, -0.02, z), c]);
    if (h > 0.6) list.push([lathe([[r * 0.215, h * 0.87], [r * 0.085, h * 0.985], [0.001, h * 1.008]], 0.3, 22).translate(x, -0.02, z), 0xf4f6fa]);
  }
  return still(u, list, 'mountains', { glow: 0.35 });
}
// a painted wooden figure that stands on the shelf; origin just above its head
export function figure(u, { top, hair, skirt, baby, h = 0.265 }) {
  const list = [], d = 0.022, flat = (s, c, z = 0) => list.push([new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -d / 2 + z), c]);
  const disc = (r, x, y) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, Math.PI * 2); return s; };
  const poly = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); return s; };
  const size = baby ? h * 0.7 : h, drop = 0.022, k = size / 0.24, at = [];
  if (baby) {
    const s = new THREE.Shape(); s.moveTo(0, -0.24); s.bezierCurveTo(0.1, -0.2, 0.085, -0.06, 0, -0.04); s.bezierCurveTo(-0.085, -0.06, -0.1, -0.2, 0, -0.24);
    flat(s, top); flat(disc(0.046, 0, -0.065), 0xf4c8a4, 0.006); flat(poly([[-0.062, -0.13], [0.06, -0.16], [0.052, -0.18], [-0.066, -0.15]]), 0xffffff, 0.006); at.push(-0.065);
  } else {
    flat(skirt ? poly([[-0.064, -0.19], [-0.024, -0.082], [0.024, -0.082], [0.064, -0.19]]) : poly([[-0.04, -0.17], [-0.044, -0.086], [-0.02, -0.074], [0.02, -0.074], [0.044, -0.086], [0.04, -0.17]]), top);
    for (const s of [-1, 1]) flat(poly([[s * 0.008, -0.24], [s * 0.038, -0.24], [s * 0.032, -0.165], [s * 0.008, -0.165]]), skirt ? 0x6a4a3a : 0x3c3430, -0.003);
    flat(disc(0.042, 0, -0.04), 0xf4c8a4, 0.004);
    flat(poly([[-0.046, -0.032], [-0.038, -0.004], [0, 0.004], [0.038, -0.004], [0.046, -0.032], [0.02, -0.018], [-0.02, -0.02]]), hair, 0.009); at.push(-0.04);
  }
  for (const s of [-1, 1]) list.push([ball(0.0055, s * 0.015, at[0] - 0.004, d / 2 + (baby ? 0.012 : 0.01), 1, 1, 0.5, 8), 0x2a2020]);
  for (const g of list) g[0].scale(k * 1.14, k, 1).translate(0, -drop, 0);
  return still(u, list, 'figure', { glow: 0.42 });
}
export function goat(u) {
  const g = new THREE.Group(); g.name = 'goat';
  const w = 0xe8e2d4, b = [[G.capsule(0.058, 0.09, 0, 0.14, -0.005).translate(0, -0.14, 0).rotateX(Math.PI / 2).translate(0, 0.14, 0), w], [ball(0.055, 0, 0.145, -0.04, 1, 1, 1), w], [ball(0.03, 0.02, 0.165, -0.02, 1.3, 1, 1.4), 0x9a7450]];
  for (const x of [-0.033, 0.033]) for (const z of [-0.055, 0.04]) b.push([G.cyl(0.015, 0.01, 0.1, x, 0.058, z, 0, 0, 0, 10), w], [ball(0.013, x, 0.01, z + 0.003, 1, 0.8, 1.2, 8), 0x4a3c30]);
  b.push([tube([[0, 0.17, -0.085], [0, 0.2, -0.11], [0, 0.22, -0.11]], 0.012, 8), w]);
  g.add(still(u, b, 'goat-body', { glow: 0.28 }));
  const head = new THREE.Group(); head.name = 'goat-head'; head.position.set(0, 0.175 * u, 0.055 * u); head.rotation.order = 'YXZ'; g.add(head);
  const h = [[tube([[0, -0.01, 0], [0, 0.04, 0.025], [0, 0.07, 0.035]], 0.026, 10), w], [ball(0.042, 0, 0.08, 0.045, 0.95, 1, 1), w], [ball(0.028, 0, 0.065, 0.082, 1, 0.9, 1.1), 0xf2ece0], [ball(0.012, 0, 0.074, 0.11, 1.4, 0.8, 0.6, 8), 0x8a6a5a], [tube([[0, 0.04, 0.085], [0, 0.015, 0.08], [0, -0.008, 0.07]], 0.008, 8), 0xd8d0c0]];
  for (const s of [-1, 1]) h.push([ball(0.0085, s * 0.026, 0.093, 0.078, 1, 1, 0.8, 8), 0x1a1410], [ball(0.03, s * 0.06, 0.082, 0.035, 1.2, 0.42, 0.55, 12), 0xc8b090], [tube([[s * 0.018, 0.11, 0.045], [s * 0.028, 0.15, 0.025], [s * 0.042, 0.16, -0.01]], 0.008, 12), 0x8a7458]);
  head.add(still(u, h, 'goat-face', { glow: 0.28 }));
  return { group: g, head };
}
export const baby = (u) => still(u, [[ball(0.047, 0, 0, 0, 1.55, 0.95, 0.9), 0xffd45c], [ball(0.036, -0.066, 0.018, 0.006), 0xf4c8a4], [ball(0.039, -0.074, 0.026, -0.006), 0xfff4e0], [G.torus(0.04, 0.007, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).scale(1, 0.98, 0.94).translate(0.004, 0, 0), 0xffffff], [ball(0.005, -0.078, 0.022, 0.039, 1.4, 0.5, 0.5, 6), 0x4a3028], [ball(0.005, -0.053, 0.022, 0.04, 1.4, 0.5, 0.5, 6), 0x4a3028]], 'baby', { glow: 0.4 });
export const hat = (u) => still(u, [[lathe([[0.001, 0.085], [0.05, 0.08], [0.066, 0.05], [0.068, 0.008], [0.1, 0.006], [0.104, 0.016], [0.108, 0.002], [0.066, -0.004], [0.001, -0.002]], 1, 32), 0x2a2830], [G.torus(0.068, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.018, 0), 0x8a3430]], 'hat');
export function door(u) {
  const g = new THREE.Group(); g.name = 'door';
  const l = [];
  for (let i = 0; i < 4; i++) l.push(box(DOOR.w / 4 - 0.002, DOOR.h - 0.02, 0.022, (i + 0.5) * DOOR.w / 4, DOOR.h / 2, 0, i % 2 ? 0x3f7a9a : 0x4a88a8, 0.1));
  l.push(box(DOOR.w - 0.02, 0.025, 0.03, DOOR.w / 2, 0.13, 0, 0x2f5a76), box(DOOR.w - 0.02, 0.025, 0.03, DOOR.w / 2, 0.43, 0, 0x2f5a76), [ball(0.012, DOOR.w - 0.03, 0.28, 0.02), 0xe0b848]);
  g.add(still(u, l, 'door-leaf', { glow: 0.25 }));
  return g;
}
