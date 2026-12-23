// やる: the village square, the loaded cart in the mud, the headscarf. Geometry in unit space (u = 1).
import * as THREE from 'three';
import { still, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';
import { rbox } from './scene-kit.js';

const box = (w, h, d, e = 0.25) => rbox(w, h, d, Math.min(w, h, d) * e, 1);

export const TILT = 0.17;

export function square(u) {
  const g = new THREE.Group(); g.name = 'square'; g.rotation.x = TILT;
  const l = [[box(1.34, 0.05, 0.8, 0.12).translate(0.8, -0.027, -0.03), 0x8d7a66]];
  const tones = [0xa99a86, 0xb8a78e, 0x9c8c7a];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 15; i++) {
    const x = 0.2 + i * 0.085 + (j % 2) * 0.04 + (rand(i, j) - 0.5) * 0.008, z = -0.37 + j * 0.098;
    if (x > 1.43 || Math.hypot((x - 1.04) / 0.3, (z - 0.12) / 0.18) < 1) continue;
    l.push([ball(0.038, x, -0.009, z, 1, 0.32, 1.12, 6), tones[Math.floor(rand(j, i) * 3)]]);
  }
  g.add(still(u, l, 'cobbles', { glow: 0.2 }));
  return g;
}

function house(l, x, w, h, wall, roof) {
  const z = -0.4;
  l.push([box(w, h, 0.05, 0.1).translate(x, h / 2 - 0.05, z), wall]);
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.035, 0); s.lineTo(0, w * 0.46); s.lineTo(w / 2 + 0.035, 0); s.closePath();
  l.push([G.slab(s, 0.06, 0.008).translate(x, h - 0.05, z + 0.005), roof]);
  for (const y of [0.02, h * 0.55, h - 0.055]) l.push([box(w, 0.018, 0.02, 0.25).translate(x, y, z + 0.028), 0x6b4128]);
  for (const s2 of [-1, 1]) l.push([box(0.02, h, 0.02, 0.25).translate(x + s2 * (w / 2 - 0.012), h / 2 - 0.05, z + 0.028), 0x6b4128]);
  for (const s2 of [-1, 1]) {
    const wx = x + s2 * w * 0.22, wy = h * 0.75;
    l.push([box(0.082, 0.1, 0.02, 0.2).translate(wx, wy, z + 0.03), 0xf3e6c8], [box(0.062, 0.08, 0.02, 0.2).translate(wx, wy, z + 0.035), 0x55708a],
      [box(0.008, 0.08, 0.008, 0.3).translate(wx, wy, z + 0.046), 0xf3e6c8], [box(0.098, 0.016, 0.03, 0.3).translate(wx, wy - 0.058, z + 0.038), 0x6b4128]);
  }
  l.push([box(0.1, 0.2, 0.02, 0.35).translate(x, 0.06, z + 0.03), 0x7a4a2c], [ball(0.01, x + 0.028, 0.06, z + 0.045), 0xe0b048]);
}
export function houses(u) {
  const l = [];
  house(l, 0.53, 0.32, 0.5, 0xe8d2a8, 0xb4553a); house(l, 0.9, 0.36, 0.62, 0xd9b48c, 0x8a4a40); house(l, 1.27, 0.3, 0.46, 0xe9dcc0, 0xa8603a);
  return still(u, l, 'houses', { glow: 0.2 });
}

export function wheel(u, r = 0.11) {
  const wood = 0x8a5228, l = [[new THREE.TorusGeometry(r - 0.014, 0.016, 8, 32), wood], [new THREE.TorusGeometry(r, 0.008, 6, 32), 0x45403e], [G.cyl(0.024, 0.024, 0.05, 0, 0, 0, Math.PI / 2), 0x55392a], [ball(0.012, 0, 0, 0.028), 0x45403e]];
  for (let i = 0; i < 4; i++) l.push([G.capsule(0.0085, r * 2 - 0.05, 0, 0, 0, i * Math.PI / 4), 0xa86a36]);
  return still(u, l, 'wheel', { glow: 0.22 });
}

export function cartBody(u) {                              // origin between the axles, at axle height
  const l = [[box(0.43, 0.035, 0.22, 0.2).translate(0, 0.04, 0), 0x9a5e2e]];
  for (const z of [-0.11, 0.11]) {
    l.push([box(0.44, 0.05, 0.02, 0.3).translate(0, 0.095, z), 0xb87838]);
    for (const x of [-0.21, -0.07, 0.07, 0.21]) l.push([box(0.022, 0.1, 0.028, 0.3).translate(x, 0.085, z), 0x6e4022]);
  }
  for (const x of [-0.13, 0.13]) l.push([G.cyl(0.012, 0.012, 0.28, x, 0, 0, Math.PI / 2), 0x45403e]);
  l.push([tube([[0.2, 0.045, 0.05], [0.3, 0.03, 0.05], [0.34, -0.04, 0.05]], 0.011, 14), 0x6e4022]);
  const barrel = (x, y, z, s) => {
    const pts = [[0, 0], [0.055, 0], [0.072, 0.045], [0.075, 0.085], [0.072, 0.125], [0.055, 0.17], [0, 0.17]].map(([r, h]) => [r * s, h * s]);
    l.push([lathe(pts).translate(x, y, z), 0xc08244]);
    for (const h of [0.022, 0.148]) l.push([ring(0.065 * s, 0.006, x, y + h * s, z), 0x4a4440]);
    l.push([ring(0.0745 * s, 0.004, x, y + 0.085 * s, z), 0x8a5228], [G.cyl(0.045 * s, 0.045 * s, 0.006, x, y + 0.172 * s, z), 0x96602c]);
  };
  barrel(-0.135, 0.055, 0.015, 1); barrel(0.02, 0.055, -0.02, 1.08); barrel(0.155, 0.055, 0.02, 0.92);
  return still(u, l, 'cart', { glow: 0.22 });
}

export function mud(u) {                                   // origin at the ground under the cart: a wet pool with heaped edges
  const g = new THREE.Group(); g.name = 'mud';
  const l = [[ball(0.3, 0, -0.012, 0, 1, 0.09, 0.6, 32), 0x3b2416]];
  for (const [x, z, r] of [[-0.23, 0.12, 0.058], [-0.15, 0.165, 0.07], [-0.06, 0.155, 0.045], [0.07, 0.16, 0.05], [0.14, 0.165, 0.072], [0.23, 0.11, 0.055], [-0.27, 0.02, 0.045], [0.28, 0.0, 0.04]]) l.push([ball(r, x, 0.004, z, 1.2, 0.66, 0.7, 12), 0x6a4022]);
  g.add(still(u, l, 'puddle', { roughness: 0.25, glow: 0.2 }));
  return g;
}

export function plank(u) { return still(u, [[box(0.24, 0.022, 0.08, 0.2), 0xd9a25a], [box(0.2, 0.003, 0.008, 0.5).translate(0, 0.012, 0.015), 0xa86a36]], 'plank'); }

export function scarf(u, R) {                              // on a head: origin at the head's middle
  const cap = new THREE.SphereGeometry(R * 1.17, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(-0.62);
  const l = [[cap, 0xc8483c]];
  for (const s of [-1, 1]) l.push([tube([[s * R * 1.05, R * 0.18, R * 0.3], [s * R * 0.88, -R * 0.55, R * 0.62], [s * R * 0.12, -R * 0.99, R * 0.62]], 0.011, 20), 0xc8483c],
    [ball(0.022, s * 0.024, -R * 1.11, R * 0.66, 0.7, 1.4, 0.5), 0xc8483c]);
  l.push([ball(0.017, 0, -R * 1.01, R * 0.68), 0xa8342c]);
  for (let i = 0; i < 16; i++) { const a = rand(i, 3) * 6.28, t = 0.15 + rand(i, 7) * 1.2, v = new THREE.Vector3(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)).applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.62).multiplyScalar(R * 1.17); l.push([ball(0.008, v.x, v.y, v.z, 1, 1, 1, 8), 0xfff1dc]); }
  const m = still(u, l, 'scarf'); m.material.side = THREE.DoubleSide; return m;
}
