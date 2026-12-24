// Props of 帰り: the snow hill, the house at its top, the bakery stall at its foot, the sledge, the loaf, hats and scarves.
// All lengths x u. The hill's face leans back, so it is seen from the side as one long slope with room to zigzag on it.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';

const clamp = (x) => Math.max(0, Math.min(1, x));
export const X0 = 0.5, X1 = 1.05;                                          // where the sledge stops below, and starts above
export const ridge = (x) => { const t = clamp((x - 0.42) / 0.74); return 0.11 + 0.65 * (0.6 * t + 0.4 * t * t * (3 - 2 * t)); };
export const depth = (y) => 0.17 - 0.45 * y;                               // z of the hill's face at height y
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, Math.max(w, h) > 0.2 ? 2 : 1).translate(x, y, z);
const shape = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); return s; };

function face(x0, x1, fy, fz) {
  const nu = 70, nv = 14, pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const x = x0 + (x1 - x0) * i / nu, t = j / nv; pos.push(x, fy(x, t), fz(x, t)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function hill(u) {
  const bump = (x, t) => 0.006 * Math.sin(x * 23 + t * 9) * Math.sin(t * Math.PI);
  const low = (x, t) => -0.04 + t * (ridge(x) + 0.04);
  const list = [[face(0.15, 1.45, low, (x, t) => depth(low(x, t)) + bump(x, t)), 0xc4d4f2],
    [face(0.15, 1.45, (x, t) => ridge(x) - 0.09 * t * t, (x, t) => depth(ridge(x)) - 0.11 * Math.sin(t * Math.PI / 2)), 0xaabce4],
    [tube(Array.from({ length: 24 }, (_, i) => { const x = 0.15 + 1.3 * i / 23; return [x, ridge(x) - 0.004, depth(ridge(x))]; }), 0.011, 60), 0xeef4ff]];
  for (const [x, t, r] of [[0.3, 0.3, 0.07], [0.95, 0.22, 0.11], [1.28, 0.45, 0.1], [1.1, 0.12, 0.08]]) { const y = low(x, t); list.push([ball(r, x, y - r * 0.18, depth(y) - r * 0.1, 1.5, 0.42, 0.6, 16), 0xd3e0f8]); }
  return still(u, list, 'hill', { glow: 0.22, roughness: 0.9 });
}
export function pine(u, h) {
  const list = [[G.cyl(0.012, 0.016, 0.06, 0, 0.03, 0, 0, 0, 0, 8), 0x4a3428]];
  for (let i = 0; i < 4; i++) { const r = h * (0.3 - i * 0.055), y = 0.045 + i * h * 0.19;
    list.push([lathe([[0, y], [r, y - 0.008], [r * 0.82, y + h * 0.05], [r * 0.3, y + h * 0.22], [0, y + h * 0.3]], 0.7, 20), 0x1f4a48], [lathe([[0, y + h * 0.31], [r * 0.3, y + h * 0.215], [r * 0.62, y + h * 0.11], [r * 0.3, y + h * 0.14], [0, y + h * 0.16]], 0.75, 20), 0xe4eeff]); }
  return still(u, list, 'pine', { glow: 0.2 });
}
// the house, standing on y = 0: walls, a snowy gable roof, chimney, a doorway; panes and the door are separate
export const DOOR = { x: -0.052, w: 0.066, h: 0.11 };
export function house(u) {
  const g = new THREE.Group(); g.name = 'house';
  const c = [[box(0.25, 0.17, 0.11, 0, 0.085, -0.02), 0x8a4e32]];
  for (let i = 1; i < 6; i++) c.push([box(0.253, 0.004, 0.113, 0, i * 0.028, -0.02, 0.002), 0x66361f]);
  c.push([G.slab(shape([[-0.135, 0.165], [0.135, 0.165], [0, 0.265]]), 0.1, 0.004).translate(0, 0, -0.02), 0x8a4e32], [box(0.035, 0.09, 0.035, 0.072, 0.25, -0.02), 0x6a4038], [box(0.047, 0.018, 0.047, 0.072, 0.298, -0.02, 0.008), 0xf0f6ff]);
  c.push([G.slab(shape([[-0.165, 0.158], [0, 0.285], [0.165, 0.158], [0.15, 0.142], [0, 0.257], [-0.15, 0.142]]), 0.135, 0.006).translate(0, 0, -0.012), 0x5a2c30],
    [tube([[-0.162, 0.168, 0.052], [-0.082, 0.235, 0.055], [0, 0.296, 0.056], [0.082, 0.235, 0.055], [0.162, 0.168, 0.052]], 0.017, 40), 0xf2f7ff]);
  for (const x of [0.012, 0.085]) c.push([box(0.062, 0.062, 0.008, x, 0.092, 0.038, 0.004), 0xd8b070], [box(0.07, 0.012, 0.02, x, 0.056, 0.042, 0.004), 0xf0f6ff]);
  c.push([box(DOOR.w + 0.016, DOOR.h + 0.008, 0.008, DOOR.x, DOOR.h / 2, 0.034, 0.003), 0x3a2018]);
  g.add(still(u, c, 'house-walls', { glow: 0.24 }));
  const lit = new THREE.MeshBasicMaterial({ color: 0xffd45e }), panes = new THREE.Group(); panes.name = 'panes';
  const pane = (w, h, x, y, z, name) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), lit); m.position.set(x * u, y * u, z * u); m.name = name; return m; };
  for (const x of [0.012, 0.085]) panes.add(pane(0.05, 0.05, x, 0.092, 0.0435, 'window'));
  panes.add(pane(DOOR.w, DOOR.h, DOOR.x, DOOR.h / 2, 0.0395, 'doorway'));
  g.add(panes, still(u, [0.012, 0.085].flatMap((x) => [[box(0.005, 0.052, 0.004, x, 0.092, 0.046, 0.001), 0x6a3a20], [box(0.052, 0.005, 0.004, x, 0.092, 0.046, 0.001), 0x6a3a20]]), 'mullions'));
  const door = new THREE.Group(); door.name = 'door'; door.position.set((DOOR.x - DOOR.w / 2) * u, 0, 0.046 * u);
  door.add(still(u, [[box(DOOR.w, DOOR.h, 0.008, DOOR.w / 2, DOOR.h / 2, 0, 0.003), 0x2f6a58], [ball(0.006, DOOR.w - 0.012, 0.052, 0.007), 0xf0c850], [box(0.04, 0.035, 0.004, DOOR.w / 2, 0.078, 0.005, 0.002), 0x3f8a70]], 'door-leaf', { glow: 0.25 }));
  g.add(door);
  return { group: g, door };
}
export function stall(u) {
  const c = [[box(0.2, 0.085, 0.09, 0, 0.043, 0, 0.008), 0x7a4a2a], [box(0.22, 0.016, 0.11, 0, 0.092, 0, 0.005), 0xb8844c]];
  for (const x of [-0.098, 0.098]) c.push([box(0.012, 0.23, 0.012, x, 0.115, -0.04, 0.003), 0x5a3420]);
  for (let i = 0; i < 6; i++) { const x = -0.0975 + i * 0.039, col = i % 2 ? 0xf4ead8 : 0xb83830; c.push([box(0.0392, 0.012, 0.13, x, 0, 0, 0.003).rotateX(0.35).translate(0, 0.235, -0.01), col], [ball(0.0196, x, 0.208, 0.051, 1, 0.9, 0.3, 10), col]); }
  c.push([tube([[-0.1, 0.262, -0.055], [0, 0.268, -0.052], [0.1, 0.262, -0.055]], 0.012, 12), 0xf0f6ff]);
  for (const [x, y] of [[-0.055, 0.12], [0.0, 0.117]]) c.push([ball(0.033, x, y, 0.01, 1.15, 0.72, 0.9, 16), 0xc8842e], [tube([[x - 0.02, y + 0.021, 0.022], [x, y + 0.026, 0.028], [x + 0.02, y + 0.021, 0.022]], 0.004, 8), 0xf0c878]);
  c.push([G.cyl(0.002, 0.002, 0.035, 0.078, 0.2, 0.05, 0, 0, 0, 8), 0x2a2020], [box(0.038, 0.008, 0.032, 0.078, 0.182, 0.05, 0.003), 0x2a2020], [box(0.038, 0.008, 0.032, 0.078, 0.13, 0.05, 0.003), 0x2a2020]);
  const g = new THREE.Group(); g.name = 'stall'; g.add(still(u, c, 'stall-wood', { glow: 0.3 }));
  const flame = new THREE.Mesh(new THREE.CapsuleGeometry(0.015 * u, 0.018 * u, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffc860 }));
  flame.position.set(0.078 * u, 0.156 * u, 0.05 * u); flame.name = 'lantern'; g.add(flame);
  return g;
}
// the sledge: length along z, its front (curled runners) at +z
export function sledge(u) {
  const c = [];
  for (const x of [-0.044, 0.044]) {
    c.push([tube([[x, 0.006, -0.12], [x, 0.004, 0], [x, 0.007, 0.1], [x, 0.03, 0.14], [x, 0.062, 0.128], [x, 0.055, 0.108]], 0.0065, 28), 0xb8282a]);
    for (const z of [-0.085, 0.065]) c.push([box(0.01, 0.038, 0.012, x, 0.024, z, 0.003), 0x8a5a30]);
  }
  for (const x of [-0.033, 0, 0.033]) c.push([box(0.029, 0.01, 0.22, x, 0.046, -0.012, 0.004), 0xc08a4a]);
  c.push([tube([[-0.044, 0.04, 0.124], [0, 0.04, 0.136], [0.044, 0.04, 0.124]], 0.005, 8), 0x6a4020]);
  return still(u, c, 'sledge', { glow: 0.3, roughness: 0.55 });
}
export function loaf(u) {
  const c = [[ball(0.048, 0, 0, 0, 1.12, 0.82, 0.95, 20), 0xc47c28]];
  for (const k of [-1, 1]) c.push([tube([[-0.03, 0.026, k * 0.018 + 0.022], [0, 0.038, 0.026], [0.03, 0.026, 0.022 - k * 0.018]], 0.0055, 10), 0xf4d08a]);
  return still(u, c, 'loaf', { glow: 0.35 });
}
// a knitted cap for a head of radius R (world units), placed at the head's middle
export function woolHat(u, R, colour, fold) {
  const r = R / u;
  return still(u, [[lathe([[1.06, 0.34], [1.04, 0.72], [0.8, 1.07], [0.45, 1.24], [0, 1.3]].map(([a, b]) => [a * r, b * r]), 1, 28), colour], [ring(1.04 * r, 0.13 * r, 0, 0.42 * r, 0), fold], [ball(0.27 * r, 0, 1.4 * r, 0), fold]], 'wool-hat', { glow: 0.3 });
}
// a scarf: a collar ring, and a tail that trails along -z from the neck (its own group, to swing)
export function scarf(u, s, colour) {
  const g = new THREE.Group(); g.name = 'scarf';
  g.add(still(u, [[ring(0.062 * s, 0.022 * s, 0, 0.008 * s, 0), colour]], 'scarf-ring', { glow: 0.35 }));
  const tail = new THREE.Group(); tail.name = 'scarf-end'; tail.position.set(0.025 * s * u, 0.008 * s * u, -0.06 * s * u);
  tail.add(still(u, [[tube([[0, 0, 0], [0.012 * s, 0.014 * s, -0.06 * s], [0.02 * s, -0.008 * s, -0.12 * s], [0.028 * s, 0.01 * s, -0.175 * s]], 0.019 * s, 20), colour], [ball(0.022 * s, 0.028 * s, 0.01 * s, -0.175 * s, 1, 1, 1, 10), 0xfff4e0]], 'scarf-strip', { glow: 0.35 }));
  g.add(tail);
  return { group: g, tail };
}
