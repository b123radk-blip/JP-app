// Props for 無くなる: the veranda of an old house, a stepping stone, four pairs of shoes, a fox and its cubs.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const PITCH = 0.144, X0 = 0.265, GAP = 4, ROWZ = 0.23, SS = 1.32, YAW = 0.42, TILT = 0.24;
export const rowY = (z) => 0.12 - (z - ROWZ) * 0.17;

// one shoe, toe toward +z, sole at y = 0
function boot() {
  return [[pillow(0.085, 0.022, 0.135, 0.5).translate(0, 0.011, 0.005), 0x15251a], [ball(0.045, 0, 0.038, 0.028, 0.92, 0.7, 1.2), 0x2f6b45],
    [G.cyl(0.042, 0.036, 0.13, 0, 0.09, -0.022, 0, 0, 0, 24), 0x2f6b45], [ring(0.04, 0.007, 0, 0.155, -0.022), 0x4d8a62], [G.cyl(0.035, 0.035, 0.004, 0, 0.157, -0.022, 0, 0, 0, 20), 0x122016]];
}
function red() {
  return [[pillow(0.074, 0.016, 0.11, 0.6).translate(0, 0.008, 0), 0xf1ead8], [ball(0.037, 0, 0.028, 0.012, 0.95, 0.72, 1.3), 0xe0352c], [ball(0.03, 0, 0.033, -0.03, 1.1, 0.85, 0.9), 0xe0352c],
    [ball(0.02, 0, 0.051, -0.018, 1.2, 0.25, 1.25), 0x5c1612], [tube([[-0.033, 0.038, 0], [0, 0.064, 0.002], [0.033, 0.038, 0]], 0.0055), 0xc0241e], [ball(0.007, 0.022, 0.058, 0.006), 0xf6d35a]];
}
function geta() {
  return [[pillow(0.084, 0.022, 0.135, 0.3).translate(0, 0.04, 0), 0xe0b878], [pillow(0.078, 0.032, 0.022, 0.25).translate(0, 0.016, 0.033), 0xc49556], [pillow(0.078, 0.032, 0.022, 0.25).translate(0, 0.016, -0.033), 0xc49556],
    [tube([[-0.032, 0.05, -0.012], [-0.016, 0.075, 0.018], [0, 0.062, 0.043]], 0.0075), 0x2c3f86], [tube([[0.032, 0.05, -0.012], [0.016, 0.075, 0.018], [0, 0.062, 0.043]], 0.0075), 0x2c3f86], [ball(0.009, 0, 0.054, 0.046), 0x2c3f86]];
}
export function brogue() {
  return [[pillow(0.084, 0.016, 0.158, 0.55).translate(0, 0.011, 0.006), 0x2c160a], [pillow(0.074, 0.018, 0.04, 0.3).translate(0, 0.009, -0.052), 0x231006],
    [ball(0.041, 0, 0.036, 0.033, 0.95, 0.68, 1.35), 0x93420f], [ball(0.039, 0, 0.043, -0.032, 1.0, 0.95, 1.05), 0x93420f],
    [ball(0.027, 0, 0.074, -0.034, 1.05, 0.28, 1.15), 0x1c0c05], [ring(0.028, 0.006, 0, 0.074, -0.034), 0xb05a20],
    [tube([[-0.02, 0.066, 0.006], [0.018, 0.063, 0.02]], 0.0035), 0xf0d8a0], [tube([[0.02, 0.066, 0.006], [-0.018, 0.063, 0.02]], 0.0035), 0xf0d8a0], [ball(0.012, -0.014, 0.053, 0.062, 1, 0.35, 1.6), 0xe0a066]];
}
const KINDS = [boot, boot, red, red, brogue, brogue, geta, geta];
const posed = (list) => list.map(([g, c]) => [g.scale(SS, SS, SS).rotateY(YAW).rotateX(TILT), c]);
const placed = (list, x, y, z) => posed(list).map(([g, c]) => [g.translate(x, y, z), c]);
export function row(u) {   // every shoe but the one that goes
  const list = [];
  KINDS.forEach((k, i) => { if (i !== GAP) list.push(...placed(k(), X0 + i * PITCH, rowY(ROWZ) + 0.012, ROWZ)); });
  return still(u, list, 'shoes', { glow: 0.28, roughness: 0.35 });
}
export const shoe = (u, name) => still(u, posed(brogue()), name, { glow: 0.28, roughness: 0.3 });

export function house(u) {
  const list = [], paper = [];
  // the veranda: boards running away from us, a front beam, short legs
  for (let i = 0; i < 12; i++) list.push([pillow(0.094, 0.035, 0.36, 0.2).translate(0.25 + i * 0.098, 0.172 + rand(i, 1) * 0.003, -0.14), [0x8a5a34, 0x7d5030, 0x94623a][i % 3]]);
  list.push([pillow(1.19, 0.045, 0.035, 0.25).translate(0.79, 0.145, 0.045), 0x5e3a22]);
  for (const x of [0.24, 0.66, 1.06, 1.35]) list.push([pillow(0.045, 0.17, 0.045, 0.25).translate(x, 0.05, 0.02), 0x452a18]);
  list.push([pillow(1.19, 0.14, 0.02, 0.2).translate(0.79, 0.075, -0.06), 0x1c140e]);
  // two sliding paper doors in a timber frame
  paper.push([pillow(0.66, 0.86, 0.02, 0.1).translate(0.69, 0.62, -0.33), 0xefe6cf]);
  for (let i = 0; i <= 8; i++) list.push([G.cyl(0.0045, 0.0045, 0.86, 0.36 + i * 0.0825, 0.62, -0.316, 0, 0, 0, 6), 0x6b4a30]);
  for (let j = 1; j < 6; j++) list.push([pillow(0.66, 0.009, 0.008, 0.2).translate(0.69, 0.19 + j * 0.143, -0.316), 0x6b4a30]);
  for (const x of [0.36, 0.69, 1.03]) list.push([pillow(0.035, 0.9, 0.035, 0.25).translate(x, 0.63, -0.31), 0x4a2e1c]);
  list.push([pillow(0.74, 0.05, 0.045, 0.25).translate(0.69, 1.08, -0.31), 0x4a2e1c]);
  const g = new THREE.Group(); g.name = 'house';
  g.add(still(u, list, 'timber', { glow: 0.2 }), still(u, paper, 'paper', { glow: 0.3 }));
  return g;
}
export function stone(u) {
  return still(u, [
    [pillow(1.18, 0.09, 0.27, 0.7).translate(0, -0.045, 0).rotateX(0.168).translate(0.77, rowY(ROWZ), ROWZ), 0xb9b6ad],
    [pillow(1.2, 0.03, 0.36, 0.8).rotateX(0.14).translate(0.8, -0.008, 0.17), 0x5c5c3a],
  ], 'stone', { glow: 0.2 });
}
// the edge of the wood: a green bank, round trees
export function wood(u) {
  const list = [[ball(0.2, 1.4, 0.188, -0.22, 1.3, 1, 0.6), 0x5d9c3c], [ball(0.2, 1.37, 0.25, -0.34, 1.05, 1.15, 0.35), 0x4f8c34]];
  for (const [x, y, r] of [[1.13, 0.78, 0.12], [1.28, 0.88, 0.14], [1.42, 0.74, 0.12], [1.2, 0.66, 0.1], [1.36, 0.6, 0.11]]) list.push([ball(r, x, y, -0.4, 1, 1.05, 0.35), 0x2f6b30], [ball(r * 0.6, x - 0.04, y + 0.04, -0.37, 1, 1, 0.35), 0x3f8438]);
  for (const x of [1.16, 1.36]) list.push([G.cyl(0.018, 0.025, 0.4, x, 0.45, -0.42, 0, 0, 0, 10), 0x5a3b24]);
  return still(u, list, 'wood', { glow: 0.2 });
}
// three cubs asleep in and against a shoe (origin: the sole)
export function cubs(u) {
  const list = brogue().map(([g, c]) => [g.rotateY(1.45).scale(1.55, 1.25, 1.55), c]);
  for (const [x, y, z, s] of [[-0.035, 0.1, 0.02, 1], [0.055, 0.082, 0.035, -1], [0.115, 0.04, 0.06, -1]]) {
    list.push([ball(0.036, x, y, z, 1.25, 0.82, 1), 0xe0701f], [ball(0.028, x + s * 0.034, y + 0.008, z + 0.025), 0xe87a26],
      [ball(0.013, x + s * 0.045, y - 0.002, z + 0.048, 1.2, 0.8, 1), 0xf6eeda], [ball(0.006, x + s * 0.052, y - 0.001, z + 0.058), 0x231208],
      [ball(0.012, x + s * 0.016, y + 0.033, z + 0.028, 0.7, 1.4, 0.5), 0x7a3410], [ball(0.012, x + s * 0.05, y + 0.033, z + 0.026, 0.7, 1.4, 0.5), 0x7a3410],
      [tube([[x + s * 0.022, y + 0.014, z + 0.052], [x + s * 0.038, y + 0.016, z + 0.053]], 0.0022), 0x3a1c0a],
      [ball(0.02, x - s * 0.04, y - 0.012, z + 0.03, 1.5, 0.8, 0.9), 0xd8681c], [ball(0.012, x - s * 0.068, y - 0.012, z + 0.034), 0xf6eeda]);
  }
  return still(u, list, 'cubs', { glow: 0.35 });
}
// a fox facing +x, about 0.3 tall; parts: head, tail, four legs
export function fox(u) {
  const g = new THREE.Group(); g.name = 'fox';
  const RED = 0xd9621a, LIGHT = 0xf5ecd8, DARK = 0x2a1710;
  g.add(still(u, [[ball(0.072, 0, 0.14, 0, 1.6, 0.95, 0.9), RED], [ball(0.06, 0.075, 0.148, 0, 1, 1.1, 0.92), RED], [ball(0.045, 0.1, 0.132, 0, 0.85, 1.15, 0.9), LIGHT],
    [tube([[0.075, 0.16, 0], [0.12, 0.215, 0]], 0.036), RED]], 'fox-body'));
  const head = new THREE.Group(); head.name = 'fox-head'; head.position.set(0.12 * u, 0.22 * u, 0); head.rotation.order = 'YZX';
  const face = [[ball(0.052, 0.01, 0.012, 0, 1.05, 0.95, 1.05), RED], [ball(0.034, 0.038, -0.012, 0.022, 1, 0.75, 0.8), LIGHT], [ball(0.034, 0.038, -0.012, -0.022, 1, 0.75, 0.8), LIGHT],
    [lathe([[0.001, 0], [0.028, 0.004], [0.018, 0.035], [0.008, 0.07], [0.001, 0.075]]).rotateZ(-Math.PI / 2).translate(0.04, -0.001, 0), RED], [ball(0.016, 0.082, -0.012, 0, 1.6, 0.6, 1), LIGHT], [ball(0.012, 0.117, 0, 0), DARK]];
  for (const s of [-1, 1]) {
    face.push([lathe([[0.001, 0], [0.027, 0.002], [0.016, 0.035], [0.001, 0.068]]).rotateX(s * 0.28).translate(-0.004, 0.048, s * 0.03), RED],
      [lathe([[0.001, 0], [0.015, 0.002], [0.001, 0.038]]).rotateX(s * 0.28).translate(0.012, 0.055, s * 0.033), DARK],
      [ball(0.0095, 0.052, 0.024, s * 0.026, 0.8, 1, 0.8), DARK], [ball(0.003, 0.061, 0.028, s * 0.028), 0xffffff]);
  }
  head.add(still(u, face, 'fox-face', { glow: 0.28 })); g.add(head);
  const tail = new THREE.Group(); tail.name = 'fox-tail'; tail.position.set(-0.1 * u, 0.15 * u, 0);
  const fur = [];   // a fat brush: many overlapping rounds along a curve, white at the tip
  for (let i = 0; i <= 22; i++) {
    const k = i / 22, r = 0.022 + 0.042 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.1)) * (k > 0.85 ? 1 - (k - 0.85) * 4 : 1);
    fur.push([ball(r, -0.01 - 0.19 * Math.sin(k * 1.45), 0.006 + 0.21 * k * k, 0, 1, 1, 0.9), k > 0.76 ? LIGHT : RED]);
  }
  tail.add(still(u, fur, 'fox-brush', { glow: 0.3 }));
  g.add(tail);
  const legs = [[0.085, 0.032], [0.085, -0.032], [-0.075, 0.034], [-0.075, -0.034]].map(([x, z]) => {
    const l = new THREE.Group(); l.name = 'fox-leg'; l.position.set(x * u, 0.12 * u, z * u);
    l.add(still(u, [[G.cyl(0.022, 0.014, 0.07, 0, -0.025, 0, 0, 0, 0, 12), RED], [G.capsule(0.013, 0.05, 0, -0.082, 0), DARK], [ball(0.017, 0.01, -0.112, 0, 1.4, 0.7, 1), DARK]], 'fox-paw'));
    g.add(l); return l;
  });
  return { group: g, head, tail, legs };
}
export const bowtie = (u) => still(u, [[ball(0.022, -0.022, 0, 0, 1.2, 0.95, 0.45), 0xc22626], [ball(0.022, 0.022, 0, 0, 1.2, 0.95, 0.45), 0xc22626], [ball(0.01, 0, 0, 0.008), 0x8a1414]], 'bowtie');
