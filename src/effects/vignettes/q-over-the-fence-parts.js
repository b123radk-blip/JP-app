// Props of the three neighbouring houses: houses with different roofs, gardens side by side, low picket fences, the
// cucumber frame, hats and apron, and the things that travel over the fences. All in units of u.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { rbox as soft } from './scene-kit.js';
import { rand } from './timeline.js';

const at = (g, x, y, z) => g.translate(x, y, z);
const rbox = (w, h, d, r) => soft(w, h, d, r, 1);          // small on the picture: one step of bevel
const idx = (g) => g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()]);
const slab = (pts, depth, x, y, z) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))); return idx(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(x, y, z)); };

// three houses in a row: cream with a dark tiled gable, blue with a red hipped roof, rose with a green curved roof
export function houses(u) {
  const list = [], Z = -0.36;
  const front = (x, w, h, wall, door) => {
    list.push([at(rbox(w, h, 0.07, 0.008), x, h / 2, Z), wall]);
    list.push([at(rbox(0.115, 0.27, 0.014, 0.004), x - 0.07, 0.135, Z + 0.038), 0xf0e6d0], [at(rbox(0.09, 0.25, 0.012, 0.004), x - 0.07, 0.125, Z + 0.047), door], [ball(0.008, x - 0.045, 0.13, Z + 0.057), 0xe8c060]);
    for (const [wx, wy] of [[x + 0.075, 0.24], [x - 0.07, 0.43], [x + 0.075, 0.43]]) {
      list.push([at(rbox(0.11, 0.11, 0.012, 0.004), wx, wy, Z + 0.038), 0xf6efe0], [at(rbox(0.088, 0.088, 0.01, 0.003), wx, wy, Z + 0.045), 0xffc870],
        [at(rbox(0.008, 0.09, 0.008, 0.002), wx, wy, Z + 0.052), 0xf6efe0], [at(rbox(0.09, 0.008, 0.008, 0.002), wx, wy, Z + 0.052), 0xf6efe0], [at(rbox(0.13, 0.014, 0.03, 0.004), wx, wy - 0.062, Z + 0.046), 0x8a6a50]);
    }
  };
  front(0.36, 0.37, 0.53, 0xe9d3a2, 0x6a4a34);
  list.push([slab([[-0.21, 0], [0.21, 0], [0, 0.22]], 0.09, 0.36, 0.53, Z - 0.045), 0x3f4a5c]);
  for (const s of [-1, 1]) list.push([at(new THREE.BoxGeometry(0.306, 0.024, 0.11).rotateZ(-s * 0.808), 0.36 + s * 0.108, 0.645, Z + 0.006), 0x2c3445]);
  front(0.77, 0.38, 0.57, 0xa9c4cc, 0x8a3a30);
  list.push([slab([[-0.215, 0], [0.215, 0], [0.09, 0.18], [-0.09, 0.18]], 0.09, 0.77, 0.57, Z - 0.045), 0xb0503a]);
  for (let i = 1; i < 5; i++) list.push([at(rbox(0.41 - i * 0.048, 0.008, 0.012, 0.003), 0.77, 0.57 + i * 0.036, Z + 0.056), 0x8c3c2c]);
  list.push([at(rbox(0.045, 0.12, 0.045, 0.006), 0.84, 0.77, Z), 0x8a5040]);
  front(1.19, 0.37, 0.5, 0xe4b4a8, 0x3f6a58);
  const arc = []; for (let i = 0; i <= 20; i++) { const a = Math.PI - (i / 20) * Math.PI; arc.push([Math.cos(a) * 0.205, Math.sin(a) * 0.17]); }
  list.push([slab(arc, 0.09, 1.19, 0.5, Z - 0.045), 0x4f7a54]);
  list.push([slab([[-0.21, 0], [0.21, 0], [0.21, 0.02], [-0.21, 0.02]], 0.11, 1.19, 0.49, Z - 0.055), 0x35553c]);
  return still(u, list, 'houses', { glow: 0.2 });
}

// lawns, stepping stones to each door, flowers, the cucumber frame on the left, a persimmon tree on the right
export function gardens(u) {
  const list = [], greens = [0x6f8f3a, 0x80a044, 0x688a40];
  [[0.355, 0.43, 0], [0.775, 0.41, 1], [1.195, 0.43, 2]].forEach(([x, w, i]) => {
    list.push([at(rbox(w, 0.04, 0.66, 0.008), x, -0.021, -0.02), greens[i]]);
    for (let k = 0; k < 3; k++) list.push([at(pillow(0.085, 0.012, 0.06, 0.6), x - 0.07 + 0.01 * (k % 2), 0.001, -0.27 + k * 0.09), 0xb8ab98]);
  });
  const blade = (x, z, h, c) => list.push([at(new THREE.ConeGeometry(0.006, h, 4), x, h / 2 - 0.004, z), c]);
  for (let i = 0; i < 130; i++) blade(0.15 + ((i * 0.7549) % 1) * 1.25, -0.3 + ((i * 0.5698) % 1) * 0.6, 0.018 + 0.018 * rand(i), i % 2 ? 0x557a2c : 0x94b450);
  for (let i = 0; i < 18; i++) {                                  // flowers in the middle and right gardens
    const x = i < 10 ? 0.62 + ((i * 0.7549) % 1) * 0.3 : 1.06 + ((i * 0.7549) % 1) * 0.3, z = 0.2 + 0.11 * ((i * 0.5698) % 1), h = 0.035 + 0.03 * rand(i, 2);
    list.push([at(new THREE.CylinderGeometry(0.003, 0.003, h, 5), x, h / 2, z), 0x4a6a2a], [ball(0.015, x, h, z, 1, 0.7, 1), [0xf26a7a, 0xffd050, 0xf4f0f8][i % 3]]);
  }
  // cucumber frame
  for (const x of [0.17, 0.27]) list.push([at(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 8), x, 0.23, -0.2), 0x8a6a40]);
  for (const y of [0.2, 0.33, 0.44]) list.push([at(rbox(0.13, 0.008, 0.008, 0.002), 0.22, y, -0.2), 0x8a6a40]);
  for (let i = 0; i < 34; i++) list.push([ball(0.026 + 0.008 * rand(i), 0.155 + ((i * 0.7549) % 1) * 0.135, 0.06 + ((i * 0.5698) % 1) * 0.4, -0.19 + 0.02 * rand(i, 3), 1, 0.7, 0.4), i % 2 ? 0x3f7a2a : 0x5a9436]);
  for (let i = 0; i < 9; i++) { const x = 0.165 + ((i * 0.618) % 1) * 0.11, y = 0.09 + ((i * 0.381) % 1) * 0.3; list.push([tube([[x, y + 0.04, -0.17], [x + 0.008, y, -0.165], [x + 0.002, y - 0.04, -0.17]], 0.014, 8), 0x2f6a1e]); }
  // persimmon tree
  list.push([tube([[1.37, 0, -0.22], [1.35, 0.18, -0.22], [1.37, 0.34, -0.23]], 0.018, 12), 0x6a4a34]);
  for (const [x, y, r] of [[1.36, 0.4, 0.075], [1.31, 0.35, 0.05], [1.4, 0.34, 0.05]]) list.push([ball(r, x, y, -0.23), 0x6a8a34]);
  for (let i = 0; i < 7; i++) list.push([ball(0.017, 1.31 + 0.1 * rand(i, 4), 0.33 + 0.12 * rand(i, 5), -0.15), 0xf07a1a]);
  return still(u, list, 'gardens', { glow: 0.16 });
}

export const FENCES = [0.565, 0.975];
// low picket fences running from the houses toward the viewer, a little aslant so that they show their sides
export function fences(u) {
  const list = [];
  FENCES.forEach((x) => {
    const P = (k) => [x - 0.045 + 0.09 * k, -0.32 + 0.63 * k];
    for (let i = 0; i <= 11; i++) {
      const [px, pz] = P(i / 11), end = i === 11, h = end ? 0.23 : 0.19;
      list.push([at(rbox(end ? 0.032 : 0.022, h, end ? 0.032 : 0.022, 0.006), px, h / 2, pz), 0xd9b98a], [ball(end ? 0.022 : 0.014, px, h, pz, 1, 0.8, 1, 8), 0xe6c998]);
    }
    for (const y of [0.065, 0.14]) { const [ax, az] = P(0), [bx, bz] = P(1); list.push([tube([[ax, y, az], [bx, y, bz]], 0.011, 2), 0xc4a070]); }
  });
  return still(u, list, 'fences', { glow: 0.2 });
}

// one cucumber: curved, blunt ends, a pale tip
function cucumber(list, n, x, y, z, turn, tilt) {
  const L = 0.078 + 0.014 * rand(n, 2), bend = 0.02 + 0.012 * rand(n, 5), seat = (g) => g.rotateZ(tilt).rotateY(turn).translate(x, y, z);
  const c = n % 3 === 0 ? 0x5c9a2c : n % 3 === 1 ? 0x35701c : 0x478624;
  list.push([seat(tube([[-L, bend * 0.6, 0], [-L * 0.4, -bend * 0.3, 0], [L * 0.4, -bend * 0.3, 0], [L, bend * 0.6, 0]], 0.0185, 10)), c]);
  for (const s of [-1, 1]) list.push([seat(ball(0.0188, s * L, bend * 0.6, 0, 1.15, 1, 1, 10)), s > 0 ? 0xc8d058 : c]);
}

// the things that travel: each with its middle at the origin
export function cucumbers(u) {
  const list = [];
  let n = 0;
  for (const [y, count] of [[-0.032, 4], [0.002, 4], [0.036, 3], [0.07, 2]]) for (let i = 0; i < count; i++, n++)
    cucumber(list, n, 0.026 * (rand(n, 3) - 0.5), y, (i - (count - 1) / 2) * 0.034, 0.7 * (rand(n, 4) - 0.5), 0.8 * (rand(n, 1) - 0.5));
  return still(u, list, 'cucumbers', { glow: 0.24 });
}
// the old man's basket, still full to overflowing
export function harvest(u) {
  const list = [[lathe([[0, 0], [0.068, 0], [0.098, 0.085], [0.104, 0.092], [0.09, 0.098], [0, 0.08]], 1, 28), 0xb8863e]];
  for (const [r, y] of [[0.078, 0.025], [0.088, 0.055], [0.1, 0.094]]) list.push([ring(r, 0.006, 0, y, 0), 0x8a5a24]);
  for (let i = 0; i < 13; i++) cucumber(list, i + 20, 0.09 * (rand(i, 6) - 0.5), 0.1 + 0.05 * rand(i, 7) * (i > 6 ? 1.6 : 1), 0.07 * (rand(i, 8) - 0.5), 3.1 * rand(i, 9), 1.1 * (rand(i, 10) - 0.5));
  return still(u, list, 'harvest', { glow: 0.22 });
}
// a jar of pickled cucumbers beside a round cake on a board
export function jarCake(u) {
  const list = [[at(rbox(0.22, 0.016, 0.11, 0.004), 0, -0.055, 0), 0xb08050]];
  list.push([lathe([[0, 0], [0.044, 0], [0.05, 0.012], [0.05, 0.095], [0.038, 0.112], [0, 0.112]], 1, 32).translate(-0.055, -0.047, 0), 0xc8d878]);
  for (let i = 0; i < 4; i++) list.push([at(pillow(0.018, 0.078, 0.018, 0.8), -0.083 + i * 0.019, 0.002, 0.044), i % 2 ? 0x55802a : 0x6c9a34]);
  list.push([lathe([[0, 0], [0.043, 0], [0.043, 0.022], [0, 0.022]], 1, 32).translate(-0.055, 0.064, 0), 0xc8322a]);
  list.push([lathe([[0, 0], [0.056, 0], [0.058, 0.008], [0.056, 0.048], [0.048, 0.056], [0, 0.058]], 1, 32).translate(0.055, -0.047, 0), 0xe8b060]);
  list.push([lathe([[0, 0.046], [0.059, 0.042], [0.059, 0.056], [0.046, 0.066], [0, 0.068]], 1, 32).translate(0.055, -0.047, 0), 0xfff4e6]);
  for (let i = 0; i < 5; i++) list.push([ball(0.011, 0.055 + 0.032 * Math.cos(i * 1.257), 0.025, 0.032 * Math.sin(i * 1.257)), 0xd8323a]);
  return still(u, list, 'jar-and-cake', { glow: 0.26 });
}
export function fish(u) {
  const list = [[pillow(0.24, 0.092, 0.05, 0.95), 0x8fa8bc], [at(pillow(0.21, 0.05, 0.053, 0.9), 0.004, -0.018, 0), 0xe8eef2], [at(pillow(0.2, 0.03, 0.052, 0.9), 0, 0.027, 0), 0x3f5a78]];
  list.push([slab([[0, 0], [0.075, 0.056], [0.052, 0], [0.075, -0.056]], 0.006, 0.096, 0, -0.003), 0x55708c], [slab([[-0.035, 0], [0.04, 0], [0.028, 0.032]], 0.006, -0.01, 0.038, -0.003), 0x55708c]);
  list.push([ball(0.014, -0.082, 0.01, 0.022), 0xffffff], [ball(0.007, -0.084, 0.01, 0.034), 0x101418], [ring(0.036, 0.003, 0, 0, 0).rotateX(Math.PI / 2).scale(0.7, 1, 1).translate(-0.05, -0.002, 0.022), 0x55708c]);
  return still(u, list, 'fish', { glow: 0.3 });
}

export function strawHat(u, r) {
  return still(u, [[lathe([[r * 1.85, 0], [r * 1.9, 0.008], [r * 1.05, 0.018], [r * 0.98, 0.07], [r * 0.6, 0.095], [0, 0.1]], 1, 36), 0xe2bc62], [ring(r * 1.02, 0.008, 0, 0.024, 0), 0x8a3a2a]], 'straw-hat', { glow: 0.2 });
}
