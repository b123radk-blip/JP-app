// Props of 中学校 q-floor-cloth-race: the school corridor (plank floor, window wall with the sports ground and a chestnut
// tree, sliding classroom door, shoe lockers), wet stripes, floor cloths, buckets, broom, headscarf and sailor collar.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const SLOPE = 0.34;                                 // the floor leans toward the viewer: y = -z * SLOPE
export const gy = (z) => 0.14 - z * SLOPE;
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 2).translate(x, y, z);

export function floor(u) {                                 // local y = 0 is the top; boards run toward the viewer
  const g = new THREE.Group(); g.name = 'corridor-floor';
  const l = [];
  const tones = [0xb57c46, 0xa86f3b, 0xbd864e, 0xae7641];
  for (let i = 0; i < 12; i++) l.push([box(0.103, 0.04, 0.86, 0.2 + i * 0.104, -0.022, -0.02, 0.004), tones[(i * 3) % 4]]);
  for (let i = 0; i < 12; i++) l.push([box(0.09, 0.003, 0.004, 0.2 + i * 0.104, -0.001, -0.3 + ((i * 0.618) % 1) * 0.55, 0.001), 0x7a4a26]);
  l.push([box(1.25, 0.05, 0.03, 0.772, -0.03, 0.415), 0x7a4a2a]);
  g.add(still(u, l, 'boards', { glow: 0.2, roughness: 0.45 }));
  g.rotation.x = Math.atan(SLOPE); g.position.y = 0.14 * u;
  return g;
}

// the back wall at z = -0.44, standing on the floor's far edge (its own y = 0 there)
export function wall(u) {
  const l = [[box(1.16, 0.86, 0.02, 0.84, 0.43, -0.012), 0xe9e2cf], [box(1.16, 0.16, 0.012, 0.84, 0.08, 0.004), 0x9c7a56], [box(1.18, 0.04, 0.035, 0.84, 0.875, 0), 0x8a6644]];
  // window: sky, the sports ground, goal, chestnut tree
  const wx = 0.57, wy = 0.5, W = 0.54, H = 0.48;
  l.push([box(W, H, 0.006, wx, wy, 0), 0x9fd4f4], [box(W, 0.17, 0.008, wx, wy - 0.155, 0.001), 0xd9b47c], [box(W, 0.022, 0.009, wx, wy - 0.068, 0.0015), 0x6f9c5a]);
  for (const x of [-0.19, -0.08]) l.push([box(0.006, 0.07, 0.004, wx + x, wy - 0.09, 0.008, 0.002), 0xffffff]);
  l.push([box(0.116, 0.006, 0.004, wx - 0.135, wy - 0.055, 0.008, 0.002), 0xffffff]);
  l.push([box(0.03, 0.2, 0.008, wx + 0.13, wy - 0.1, 0.007, 0.004), 0x6a4a30]);
  const leaf = [0x3f8a3c, 0x55a046, 0x6cb04c];
  [[0.13, 0.08, 0.085], [0.06, 0.04, 0.07], [0.2, 0.05, 0.065], [0.09, 0.14, 0.065], [0.18, 0.13, 0.06], [0.13, 0.02, 0.06]].forEach(([x, y, r], i) => l.push([ball(r, wx + x, wy + y, 0.008 + i * 0.001, 1, 1, 0.18), leaf[i % 3]]));
  for (const [x, y] of [[0.07, 0.07], [0.17, 0.12], [0.21, 0.02], [0.12, -0.01]]) {
    l.push([ball(0.017, wx + x, wy + y, 0.028), 0xb8c24a]);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; l.push([G.capsule(0.0022, 0.012, wx + x + Math.cos(a) * 0.019, wy + y + Math.sin(a) * 0.019, 0.03, a - Math.PI / 2), 0xd2d86a]); }
  }
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) l.push([box(0.018, H + 0.02, 0.02, wx + x, wy, 0.018), 0x7a5434]);
  for (const y of [-H / 2, 0.1, H / 2]) l.push([box(W + 0.03, 0.018, 0.022, wx, wy + y, 0.02), 0x7a5434]);
  // sliding classroom door with a pane; behind it a blackboard and desks
  const dx = 1.0;
  l.push([box(0.25, 0.7, 0.02, dx, 0.35, 0.01), 0x8a5a34], [box(0.21, 0.66, 0.012, dx, 0.34, 0.024), 0xb98050], [box(0.15, 0.26, 0.006, dx, 0.47, 0.031), 0xcfe0e0]);
  l.push([box(0.13, 0.09, 0.004, dx, 0.52, 0.035), 0x2f5f4a], [box(0.06, 0.012, 0.004, dx - 0.025, 0.41, 0.036), 0x8a5a34], [box(0.06, 0.012, 0.004, dx + 0.045, 0.385, 0.036), 0x8a5a34]);
  l.push([box(0.012, 0.27, 0.006, dx, 0.47, 0.04), 0x8a5a34], [box(0.16, 0.012, 0.006, dx, 0.47, 0.04), 0x8a5a34], [box(0.012, 0.07, 0.012, dx - 0.08, 0.3, 0.036), 0x3a2a20], [box(0.29, 0.022, 0.03, dx, 0.715, 0.02), 0x6a4428]);
  // shoe lockers at the end
  l.push([box(0.23, 0.46, 0.08, 1.28, 0.23, 0.04), 0xc89a62]);
  const shoe = [0x3a6ac0, 0xd8504a, 0x4a9a5a, 0x555a66];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
    const x = 1.227 + c * 0.106, y = 0.075 + r * 0.108;
    l.push([box(0.094, 0.092, 0.006, x, y, 0.081), 0x5a3e28]);
    for (const s of [-1, 1]) l.push([ball(0.019, x + s * 0.022, y - 0.026, 0.088, 0.9, 0.7, 1), 0xeeeae0], [ball(0.012, x + s * 0.022, y - 0.028, 0.104, 1, 0.7, 0.6), shoe[(r + c) % 4]]);
  }
  return still(u, l, 'corridor-wall', { glow: 0.26 });
}

export function stripe(u) {                                // wet shine, 1 long along +z from its origin: scale z
  return still(u, [[box(0.16, 0.003, 1, 0, 0.002, 0.5, 0.001), 0xbfe2f0], [box(0.03, 0.003, 0.9, -0.038, 0.004, 0.5, 0.001), 0xffffff], [box(0.008, 0.003, 0.7, 0.042, 0.004, 0.55, 0.001), 0xffffff]], 'wet-stripe', { glow: 0.42, roughness: 0.12 });
}
export function rag(u) {
  return still(u, [[box(0.18, 0.026, 0.1, 0, 0.015, 0, 0.012), 0xf4f7fa], [box(0.182, 0.008, 0.016, 0, 0.017, 0.03, 0.003), 0x4a8ad0], [box(0.16, 0.012, 0.085, 0.004, 0.032, -0.004, 0.006), 0xdfe8f0]], 'floor-cloth');
}
export function bucket(u, color = 0x4f86c6) {              // origin at the bottom middle, 0.13 tall
  return still(u, [[lathe([[0.001, 0.004], [0.052, 0], [0.068, 0.12], [0.074, 0.126], [0.066, 0.128], [0.058, 0.11], [0.05, 0.02], [0.001, 0.02]], 1, 24), color],
    [tube([[-0.066, 0.11, 0], [-0.04, 0.17, 0.015], [0, 0.19, 0.02], [0.04, 0.17, 0.015], [0.066, 0.11, 0]], 0.004, 16), 0x606878],
    [new THREE.CircleGeometry(0.06, 20).rotateX(-Math.PI / 2).translate(0, 0.09, 0), 0x9fc8dc]], 'bucket', { roughness: 0.4 });
}
export function broom(u) {                                 // origin where the hand grips, bristles up
  const l = [[G.cyl(0.009, 0.009, 0.46, 0, 0.14, 0, 0, 0, 0, 10), 0xc99a5c], [box(0.15, 0.035, 0.04, 0, 0.37, 0, 0.01), 0xb0463a]];
  for (let i = 0; i < 15; i++) l.push([new THREE.CapsuleGeometry(0.006, 0.08, 2, 6).rotateZ((i - 7) * -0.035).translate((i - 7) * 0.012, 0.43, (i % 2) * 0.012 - 0.006), i % 3 ? 0xd8b060 : 0xc09448]);
  return still(u, l, 'broom');
}
// a triangular cleaning kerchief over the top of the head (R = head radius, cy = the head's middle above the neck)
export function kerchief(u, R, cy, color) {
  const cap = new THREE.SphereGeometry(R * 1.2, 24, 8, 0, Math.PI * 2, 0, 1.0).scale(1, 0.98, 1.02).rotateX(-0.3).translate(0, cy + R * 0.02, 0);
  const rim = new THREE.TorusGeometry(R * 1.01, R * 0.07, 6, 32).rotateX(Math.PI / 2 - 0.3).translate(0, cy + R * 0.66, -R * 0.2);
  return still(u, [[cap, color], [rim, color], [ball(R * 0.17, 0, cy + R * 0.3, -R * 1.2), color], [ball(R * 0.12, R * 0.2, cy + R * 0.14, -R * 1.2, 1, 1.6, 0.6), color]], 'kerchief', { glow: 0.4 });
}
export function sailor(u) {                                // collar and white scarf, in an adult torso's frame (from the hips)
  const l = [[box(0.17, 0.085, 0.012, 0, 0.2, -0.088), 0x27325a], [box(0.15, 0.007, 0.006, 0, 0.17, -0.096), 0xffffff]];
  for (const s of [-1, 1]) l.push([tube([[s * 0.06, 0.255, 0.04], [s * 0.04, 0.215, 0.086], [0, 0.17, 0.09]], 0.013, 12), 0x27325a], [tube([[s * 0.007, 0.168, 0.096], [s * 0.022, 0.13, 0.092], [s * 0.026, 0.1, 0.086]], 0.009, 10), 0xffffff]);
  l.push([ball(0.016, 0, 0.17, 0.096), 0xffffff]);
  return still(u, l, 'sailor');
}
export function gakuran(u) {                               // stand-up collar and brass buttons of a boy's jacket
  const l = [[new THREE.TorusGeometry(0.046, 0.013, 8, 24).rotateX(Math.PI / 2).translate(0, 0.255, 0.004), 0x1c2236], [new THREE.TorusGeometry(0.047, 0.004, 6, 24).rotateX(Math.PI / 2).translate(0, 0.268, 0.004), 0xffffff]];
  for (let i = 0; i < 4; i++) l.push([ball(0.011, 0, 0.21 - i * 0.047, 0.086 - i * 0.004), 0xf0c04a]);
  return still(u, l, 'gakuran');
}
