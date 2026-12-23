// Props of どうぞ: the kitchen wall, the table with its checked cloth, the blue plate with rice balls, golden rolls and
// a slice of melon, her open hands, headscarf and apron.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, ring, sheet } from './toy-people-kit.js';
import { AGES, DEPTH, profile, radiusAt } from './toy-people-body.js';
import { SKINS } from './toy-people.js';
import { G } from '../pieces/shape-kit.js';

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const WOOD = 0xb9824c, WHITE = 0xfbf6ea;

// the sunny wall: cream paint, a tiled band, a window with red curtains, a shelf with jars
export function wall(u) {
  const l = [[pillow(1.12, 1.16, 0.04, 0.1).translate(0.86, 0.58, -0.02), 0xf0d9a8]];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) l.push([box(0.085, 0.075, 0.006).translate(0.355 + i * 0.092, 0.27 + j * 0.082, 0.005), (i + j) % 2 ? 0xfdf4df : 0xd9e6d2]);
  l.push([box(0.29, 0.31, 0.01).translate(0.54, 0.84, 0.005), 0xbfe6f7], [box(0.29, 0.09, 0.008).translate(0.54, 0.73, 0.008), 0x9ccc74],
    [ball(0.05, 0.6, 0.77, 0.008, 1.3, 0.9, 0.15), 0x6fae58], [ball(0.032, 0.46, 0.92, 0.012, 1, 1, 0.2), 0xfff2b0]);
  for (const x of [0.39, 0.54, 0.69]) l.push([pillow(0.018, 0.34, 0.025, 0.3).translate(x, 0.84, 0.012), WHITE]);
  for (const y of [0.685, 0.84, 0.995]) l.push([pillow(0.32, 0.018, 0.028, 0.3).translate(0.54, y, 0.014), WHITE]);
  for (const s of [-1, 1]) l.push([tube([[0.54 + s * 0.175, 1.02, 0.03], [0.54 + s * 0.15, 0.9, 0.035], [0.54 + s * 0.18, 0.78, 0.035], [0.54 + s * 0.17, 0.69, 0.03]], 0.035), 0xd8584a]);
  l.push([tube([[0.33, 1.035, 0.035], [0.75, 1.035, 0.035]], 0.009), WOOD], [pillow(0.34, 0.025, 0.09, 0.3).translate(1.19, 0.83, 0.04), WOOD]);
  [[1.08, 0xd9a04a, 0.1], [1.19, 0x7fa86a, 0.13], [1.3, 0xc96a50, 0.085]].forEach(([x, c, h]) => l.push(
    [lathe([[0, 0], [0.036, 0.004], [0.042, 0.02], [0.042, h - 0.02], [0.028, h], [0, h]]).translate(x, 0.842, 0.045), c], [G.cyl(0.03, 0.03, 0.018, x, 0.85 + h, 0.045), WHITE]));
  return still(u, l, 'wall', { glow: 0.42 });
}
// the table: a red and white checked cloth; origin in the middle of its top
export function table(u, w, d) {
  const l = [[pillow(w, 0.05, d, 0.1).translate(0, -0.027, 0), 0xf6ead2]];
  for (let i = -5; i <= 5; i++) l.push([box(0.03, 0.002, d * 0.97).translate(i * 0.097, -0.001, 0), 0xe58a78]);
  for (let j = -2; j <= 2; j++) l.push([box(w * 0.98, 0.002, 0.03).translate(0, -0.0002, j * 0.108), 0xe58a78]);
  return still(u, l, 'table', { glow: 0.3 });
}
// the cloth hanging from the front edge (scene space: h high, w wide)
export function drape(u, w, h) {
  const at = (s, t, lift) => [(s - 0.5) * w, h * t, Math.sin(s * 38) * 0.014 * (1 - t) + lift];
  const l = [[sheet(80, 3, (s, t) => at(s, t, 0)), 0xf1e2c8]];
  for (let i = 0; i < 11; i++) l.push([sheet(8, 3, (s, t) => at((i + 0.35 + s * 0.3) / 11, t, 0.002)), 0xd97563]);
  l.push([sheet(80, 1, (s, t) => at(s, 0.2 + t * 0.1, 0.003)), 0xd97563]);
  return still(u, l, 'drape', { glow: 0.3 });
}
// the plate with everything on it, origin under its middle, radius R
export function plate(u, R) {
  return still(u, [[lathe([[0, 0], [R * 0.68, 0], [R * 0.74, 0.012], [R, 0.034], [R * 0.985, 0.046], [R * 0.74, 0.027], [R * 0.66, 0.02], [0, 0.02]], 1, 56), 0x2459c9],
    [ring(R * 0.99, 0.008, 0, 0.042, 0), 0x3f7ae8], [ring(R * 0.71, 0.0055, 0, 0.024, 0), WHITE], [ring(R * 0.86, 0.004, 0, 0.037, 0), WHITE]], 'plate', { glow: 0.32, roughness: 0.25 });
}
function onigiri(x, z, ry, k = 1) {
  const s = new THREE.Shape(); s.moveTo(-0.048, 0);
  s.lineTo(0.048, 0); s.quadraticCurveTo(0.088, 0.004, 0.066, 0.045); s.lineTo(0.022, 0.112);
  s.quadraticCurveTo(0, 0.14, -0.022, 0.112); s.lineTo(-0.066, 0.045); s.quadraticCurveTo(-0.088, 0.004, -0.048, 0);
  const rice = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.018, bevelSegments: 4, curveSegments: 10 }).translate(0, 0.014, -0.0175);
  const list = [[rice, 0xfffdf4], [pillow(0.066, 0.064, 0.082, 0.22).translate(0, 0.031, 0), 0x17301f]];
  for (let i = 0; i < 9; i++) list.push([ball(0.0042, Math.sin(i * 2.4) * 0.03, 0.075 + (i % 3) * 0.018, 0.037, 1.5, 0.8, 0.6, 7), 0xe9e4d2]);
  list.push([ball(0.009, 0, 0.098, 0.036, 1, 1, 0.5), 0xd83a3a]);
  return list.map(([g, c]) => [g.scale(k, k, k).rotateY(ry).translate(x, 0.02, z), c]);
}
function roll(x, z, ry) {
  const list = [[ball(0.062, 0, 0.042, 0, 1.25, 0.72, 0.95, 28), 0xe8a23c], [ball(0.05, 0, 0.062, 0, 1.2, 0.55, 0.85, 24), 0xf2b84e]];
  for (const i of [-1, 0, 1]) list.push([tube([[i * 0.03 - 0.008, 0.075, 0.04], [i * 0.03, 0.094, 0.004], [i * 0.03 + 0.008, 0.078, -0.035]], 0.0065), 0xffdd8a]);
  return list.map(([g, c]) => [g.rotateY(ry).translate(x, 0.02, z), c]);
}
function melon(x, z) {
  const half = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, Math.PI, Math.PI * 2, false); s.lineTo(-r, 0); return s; };
  const slab = (r, d, y) => new THREE.ExtrudeGeometry(half(r), { depth: d, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 28 }).translate(0, y, -d / 2);
  const list = [[slab(0.11, 0.042, 0.112), 0x3f8a3c], [slab(0.097, 0.05, 0.113), 0xd6ec96], [slab(0.082, 0.056, 0.114), 0xffa23c]];
  for (let i = -3; i <= 3; i++) list.push([ball(0.0065, i * 0.016, 0.098 - Math.abs(i) * 0.002, 0.032, 0.7, 1.3, 0.5, 8), 0xffe2a8]);
  return list.map(([g, c]) => [g.translate(x, 0.02, z), c]);
}
export const food = (u) => still(u, [...onigiri(-0.1, -0.085, 0.2), ...onigiri(0.015, -0.135, 0, 1.12), ...onigiri(0.125, -0.08, -0.2),
  ...roll(-0.15, 0.055, 0.6), ...roll(0.15, 0.06, -0.6), ...melon(0, 0.075)], 'food', { glow: 0.34, roughness: 0.4 });

// an open hand, palm up, fingers toward +z, thumb toward side s; origin at the wrist
export function palm(u, s) {
  const c = SKINS.light, l = [[ball(0.04, 0, 0, 0.038, 1.05, 0.42, 1.12, 24), c], [ball(0.025, 0, 0.001, 0.005, 1.15, 0.7, 1.1), c]];
  [-1.5, -0.5, 0.5, 1.5].forEach((i) => l.push([tube([[i * 0.019, 0, 0.062], [i * 0.022, 0.001, 0.094], [i * 0.0235, 0.008, 0.116 - Math.abs(i) * 0.008]], 0.0102), c],
    [ball(0.0102, i * 0.0235, 0.008, 0.116 - Math.abs(i) * 0.008), c]));
  l.push([tube([[s * 0.028, 0, 0.022], [s * 0.054, 0.003, 0.046], [s * 0.064, 0.012, 0.07]], 0.0118), c], [ball(0.0118, s * 0.064, 0.012, 0.07), c],
    [ball(0.023, 0, 0.012, 0.042, 1, 0.14, 1), 0xf6bfa6]);
  return still(u, l, 'palm', { glow: 0.36 });
}
// the headscarf, for a head of radius R whose middle is Y up (lengths in u)
export function headscarf(u, R, Y) {
  const cap = new THREE.SphereGeometry(R * 1.14, 40, 18, 0, Math.PI * 2, 0, 1.22).rotateX(-0.42).translate(0, Y + 0.004, -0.004);
  const l = [[cap, 0xd9473c], [ball(0.022, 0, Y + R * 1.16, -0.02), 0xd9473c]];
  for (const s of [-1, 1]) l.push([ball(0.036, s * 0.045, Y + R * 1.2, -0.02, 1.35, 0.5, 0.5).translate(-s * 0.045, -(Y + R * 1.2), 0).rotateZ(s * 0.5).translate(s * 0.045, Y + R * 1.2, 0), 0xd9473c]);
  for (let i = 0; i < 22; i++) {
    const v = new THREE.Vector3().setFromSphericalCoords(R * 1.145, 0.25 + (i % 3) * 0.36, i * 2.4).applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.42);
    l.push([ball(0.0085, v.x, v.y + Y + 0.004, v.z - 0.004, 1, 1, 1, 8), WHITE]);
  }
  const m = still(u, l, 'headscarf', { glow: 0.34 }); m.material.side = THREE.DoubleSide; return m;
}
// the apron over an adult's front, in the torso's own space
export function apron(u) {
  const A = AGES.adult, P = profile(A), L = A.neck - A.hip;
  const at = (phi, y, lift) => { const r = y < 0 ? radiusAt(P, 0.022) - y * 0.45 : radiusAt(P, y); return [(r + lift) * Math.sin(phi), y, (r + lift) * Math.cos(phi) * DEPTH]; };
  const l = [[sheet(20, 14, (s, t) => at((s - 0.5) * 2 * (1.25 - 0.6 * t), -0.11 + t * (L * 0.72 + 0.11), 0.007)), WHITE],
    [sheet(20, 1, (s, t) => at((s - 0.5) * 2.5, 0.022 + t * 0.022, 0.011)), 0x3f9a8c]];
  for (const s of [-1, 1]) l.push([tube([at(s * 0.65, L * 0.72, 0.008), at(s * 0.9, L - 0.02, 0.008)], 0.008), WHITE]);
  const m = still(u, l, 'apron', { glow: 0.34 }); m.material.side = THREE.DoubleSide; return m;
}
