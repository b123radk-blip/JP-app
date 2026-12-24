// Props of q-school-rabbits: the school house, the yard, hutch, rabbits, carrot, lunch box, climbing frame, bar, sunflowers.
// Everything is built in plan units (u = 1, origin at the word's right edge on the ground).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { still, ball, pillow, tube, lathe } from './toy-people-kit.js';

export const gy = (z) => (0.36 - z) * 0.16;                       // the yard leans toward the viewer
const box = (w, h, d, x, y, z, e = 0.12) => rbox(w, h, d, Math.min(w, h, d) * Math.max(0.2, e), 1).translate(x, y, z);
const rod = (a, b, r) => tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, 4);
export const WZ = -0.4;                                           // the school's front wall
export const WIN = { x0: 0.66, pitch: 0.155, w: 0.135, rows: [[0.47, 0.65], [0.735, 0.865], [0.925, 1.045]] };

export function yard(u) {
  const g = new THREE.PlaneGeometry(1.45, 0.76, 1, 1).rotateX(-Math.PI / 2 + 0.16).translate(0.86, gy(-0.02) - 0.004, -0.02);
  const list = [[g, 0xd9b98a]];
  for (let i = 0; i < 70; i++) { const x = 0.16 + ((i * 0.7549) % 1) * 1.38, z = -0.36 + ((i * 0.5698) % 1) * 0.68; list.push([ball(0.006, x, gy(z) - 0.002, z, 1.6, 0.4, 1, 6), i % 2 ? 0xc3a276 : 0xe8cda0]); }
  return still(u, list, 'yard', { glow: 0.22 });
}

export function school(u) {
  const list = [], add = (g, c) => list.push([g, c]), z = WZ, base = gy(z);
  add(box(1.2, 1.095 - base, 0.04, 0.9, (1.095 + base) / 2, z - 0.02, 0.04), 0xf2e3bd);
  add(box(1.25, 0.04, 0.07, 0.9, 1.11, z - 0.01), 0xb8604a);       // roof edge
  add(box(1.22, 0.025, 0.05, 0.9, 0.695, z), 0xd9c493);              // floor band
  add(box(1.22, 0.025, 0.05, 0.9, 0.895, z), 0xd9c493);
  add(box(1.22, 0.05, 0.06, 0.9, base + 0.02, z), 0xa89a86);        // plinth
  const win = (x, y0, y1, w) => {
    add(box(w + 0.018, y1 - y0 + 0.018, 0.012, x, (y0 + y1) / 2, z + 0.002, 0.08), 0xfffdf6);
    add(box(w, y1 - y0, 0.008, x, (y0 + y1) / 2, z + 0.008, 0.05), 0x8fc3df);
    add(box(w + 0.03, 0.014, 0.03, x, y0 - 0.012, z + 0.014), 0xffffff);
  };
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) win(WIN.x0 + i * WIN.pitch + 0.068, ...WIN.rows[r], WIN.w);
  win(0.4, ...WIN.rows[2], 0.11); win(0.55, ...WIN.rows[2], 0.11);
  // paper flowers and handprints on the upper panes
  const cols = [0xe8485a, 0xffc22e, 0x4cab5a, 0x9b6bd0, 0xf5812f, 0xe96aa8];
  const flower = (x, y, c) => { for (let k = 0; k < 6; k++) add(ball(0.011, x + 0.015 * Math.cos(k * 1.047), y + 0.015 * Math.sin(k * 1.047), z + 0.014, 1, 1, 0.25), c); add(ball(0.009, x, y, z + 0.017, 1, 1, 0.4), 0xfff1a0); };
  const hand = (x, y, c, tilt) => { add(ball(0.012, x, y, z + 0.014, 1, 1.1, 0.2), c); for (let k = 0; k < 5; k++) { const a = tilt + (k - 2) * 0.42; add(G.capsule(0.0038, 0.015, x - Math.sin(a) * 0.019, y + Math.cos(a) * 0.019, z + 0.014, a), c); } };
  for (let r = 1; r < 3; r++) for (let i = 0; i < 5; i++) {
    const x = WIN.x0 + i * WIN.pitch + 0.068, [y0, y1] = WIN.rows[r], y = (y0 + y1) / 2, c = cols[(i + r * 2) % 6];
    if ((i + r) % 2) flower(x - 0.025, y - 0.015, c); else hand(x + 0.02, y - 0.012, c, (i - 2) * 0.15);
  }
  flower(0.4, 0.975, cols[0]); hand(0.56, 0.975, cols[3], -0.2);
  // the door: an open dark way in, a little canopy and a step
  add(box(0.21, 0.47, 0.02, 0.5, base + 0.225, z + 0.002, 0.08), 0x9a5a3c);
  add(box(0.17, 0.44, 0.02, 0.5, base + 0.215, z + 0.008, 0.05), 0x3a2b2a);
  add(box(0.045, 0.43, 0.03, 0.392, base + 0.215, z + 0.03), 0xb06a44);
  add(box(0.045, 0.43, 0.03, 0.608, base + 0.215, z + 0.03), 0xb06a44);
  add(box(0.27, 0.035, 0.09, 0.5, base + 0.485, z + 0.035, 0.3), 0xc8503f);
  add(box(0.27, 0.025, 0.09, 0.5, base + 0.004, z + 0.04), 0xbdb2a0);
  // the clock over the door: no figures
  const cy = 0.775;
  add(G.cyl(0.092, 0.092, 0.024, 0.5, cy, z + 0.012, Math.PI / 2, 0, 0, 40), 0x3f4d63);
  add(G.cyl(0.076, 0.076, 0.012, 0.5, cy, z + 0.026, Math.PI / 2, 0, 0, 40), 0xfffdf4);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; add(ball(k % 3 ? 0.0035 : 0.0065, 0.5 + 0.061 * Math.sin(a), cy + 0.061 * Math.cos(a), z + 0.034), 0x3f4d63); }
  add(rod([0.5, cy, z + 0.037], [0.5 - 0.033, cy + 0.019, z + 0.037], 0.006), 0x22283a);   // about ten o'clock
  add(rod([0.5, cy, z + 0.039], [0.5 + 0.047, cy + 0.027, z + 0.039], 0.0042), 0x22283a);
  add(ball(0.008, 0.5, cy, z + 0.04), 0xc8503f);
  return still(u, list, 'school', { glow: 0.28 });
}

export function frames(u) {                                        // the window bars stand in front of whatever is inside
  const list = [];
  for (let i = 0; i < 5; i++) for (const [y0, y1] of WIN.rows) {
    const x = WIN.x0 + i * WIN.pitch + 0.068;
    list.push([box(0.007, y1 - y0, 0.006, x, (y0 + y1) / 2, WZ + 0.036), 0xfffdf6]);
  }
  return still(u, list, 'window-bars', { glow: 0.3 });
}

export function ears(u) {                                          // the brown rabbit seen indoors: ears and crown over the sill
  const list = [];
  for (const s of [-1, 1]) {
    list.push([ball(0.02, s * 0.022, 0.072, 0, 0.9, 3.1, 0.35).rotateZ(-s * 0.05), 0x9c6436]);
    list.push([ball(0.01, s * 0.022, 0.076, 0.007, 0.9, 4, 0.2).rotateZ(-s * 0.05), 0xe9a7a0]);
  }
  list.push([ball(0.044, 0, -0.008, 0, 1.1, 0.9, 0.2), 0x9c6436]);
  return still(u, list, 'ears-inside');
}

export function rabbit(u, fur, belly, name) {                      // faces +x, sits on y = 0, about 0.15 long
  const list = [], add = (g, c) => list.push([g, c]);
  add(ball(0.05, -0.012, 0.052, 0, 1.22, 1, 0.95), fur);
  add(ball(0.036, -0.048, 0.04, 0.022, 1.2, 1, 0.8), fur); add(ball(0.036, -0.048, 0.04, -0.022, 1.2, 1, 0.8), fur);
  add(ball(0.034, 0.032, 0.05, 0, 1, 1, 0.95), belly);
  add(ball(0.04, 0.055, 0.1, 0, 1.05, 0.98, 1), fur);
  add(ball(0.02, 0.09, 0.087, 0, 1, 0.8, 1.15), belly);
  add(ball(0.0065, 0.111, 0.093, 0), 0xe9848c);
  for (const s of [-1, 1]) {
    add(ball(0.0075, 0.081, 0.114, s * 0.028), 0x241a1e);
    add(ball(0.0025, 0.086, 0.118, s * 0.031), 0xffffff);
    add(ball(0.015, 0, 0, 0, 0.55, 3.2, 1).rotateZ(0.3).translate(0.031, 0.17, s * 0.022), fur);
    add(ball(0.0085, 0, 0, 0, 0.5, 4, 1).rotateZ(0.3).translate(0.037, 0.171, s * 0.028), 0xeaa3a3);
    add(ball(0.016, 0.052, 0.012, s * 0.026, 1.7, 0.75, 1), belly);
    add(ball(0.018, -0.03, 0.012, s * 0.044, 2.2, 0.7, 1), fur);
  }
  add(ball(0.022, -0.075, 0.055, 0), 0xfffaf2);
  return still(u, list, name, { glow: 0.28 });
}

export function carrot(u) {                                        // lies along x, leaves at +x
  const list = [[lathe([[0.001, -0.075], [0.008, -0.06], [0.017, -0.01], [0.023, 0.045], [0.019, 0.06], [0.001, 0.066]], 1, 16).rotateZ(-Math.PI / 2), 0xf07a1c]];
  for (let k = 0; k < 4; k++) list.push([tube([[0.06, 0, 0], [0.09, (k - 1.5) * 0.013, 0.004], [0.115, (k - 1.5) * 0.03, 0.006]], 0.0045, 8), 0x3f9b3a], [ball(0.011, 0.115, (k - 1.5) * 0.03, 0.006, 1.5, 0.8, 0.5), 0x53b348]);
  return still(u, list, 'carrot', { glow: 0.3 });
}

export function lunch(u) {                                         // an open lunch box, origin under its middle
  const list = [], add = (g, c) => list.push([g, c]);
  add(box(0.15, 0.035, 0.1, 0, 0.018, 0, 0.2), 0xc8323c);
  add(box(0.132, 0.012, 0.084, 0, 0.036, 0, 0.2), 0x6e1c22);
  add(box(0.062, 0.026, 0.078, -0.033, 0.046, 0, 0.45), 0xfffdf4);
  add(ball(0.009, -0.033, 0.061, 0), 0xb83248);
  add(box(0.032, 0.026, 0.038, 0.02, 0.048, -0.018, 0.4), 0xffd23c);
  add(ball(0.017, 0.05, 0.047, 0.016), 0x3f9440); add(ball(0.012, 0.038, 0.052, 0.022), 0x4fae4a);
  add(ball(0.013, 0.015, 0.047, 0.022), 0xe5402f); add(ball(0.014, 0.05, 0.047, -0.022, 1.2, 0.8, 1), 0xb0713c);
  return still(u, list, 'lunch-box');
}

export function hutch(u) {                                         // middle of its floor at the origin, the door faces front-left
  const list = [], add = (g, c) => list.push([g, c]), W = 0.3, H = 0.24, D = 0.14, wood = 0xc4894f, dark = 0x8d5a30;
  add(box(W, 0.035, D, 0, 0.04, 0), wood);
  add(box(W, H, 0.015, 0, 0.04 + H / 2, -D / 2), dark);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) add(box(0.025, H + 0.04, 0.025, x, (H + 0.04) / 2, z), wood);
  for (const z of [-D / 2, D / 2]) add(box(W + 0.02, 0.025, 0.025, 0, 0.04 + H, z), wood);
  for (let i = 0; i < 30; i++) { const x = ((i * 0.7549) % 1 - 0.5) * W * 0.85, z = ((i * 0.5698) % 1 - 0.5) * D * 0.8; add(G.capsule(0.003, 0.04, x, 0.063 + (i % 3) * 0.005, z, 1.2 + (i % 5) * 0.18), 0xe8c660); }
  for (let i = 1; i < 6; i++) add(rod([i * W / 12, 0.055, D / 2], [i * W / 12, 0.03 + H, D / 2], 0.0028), 0x777f88);   // wire on the right half
  for (let j = 1; j < 4; j++) add(rod([0, 0.05 + j * H / 4, D / 2], [W / 2, 0.05 + j * H / 4, D / 2], 0.0028), 0x777f88);
  add(rod([0, 0.05, D / 2], [0, 0.04 + H, D / 2], 0.007), dark);
  for (const s of [-1, 1]) add(pillow(0.2, 0.028, D + 0.08, 0.15).rotateZ(-s * 0.42).translate(s * 0.09, H + 0.09, 0), 0xd33a32);
  add(box(0.03, 0.03, D + 0.09, 0, H + 0.13, 0, 0.6), 0xa82a26);
  add(box(W * 0.8, 0.07, 0.012, 0, H + 0.065, D / 2 - 0.01), wood);
  return still(u, list, 'hutch', { glow: 0.26 });
}

export function playthings(u) {                                    // climbing frame and horizontal bar, left of the door
  const list = [], add = (g, c) => list.push([g, c]);
  const xs = [0.15, 0.25, 0.35], zs = [-0.3, -0.19], y0 = gy(-0.24);
  for (const z of zs) { for (const x of xs) add(rod([x, gy(z), z], [x, y0 + 0.4, z], 0.0085), 0x2f7fd0); for (const h of [0.13, 0.27, 0.4]) add(rod([0.15, y0 + h, z], [0.35, y0 + h, z], 0.0085), h > 0.3 ? 0xe8485a : 0xffc22e); }
  for (const x of xs) for (const h of [0.27, 0.4]) add(rod([x, y0 + h, zs[0]], [x, y0 + h, zs[1]], 0.0075), 0x2f7fd0);
  for (const x of [0.14, 0.33]) add(rod([x, gy(0), 0], [x, gy(0) + 0.215, 0], 0.01), 0x3a9a6a);
  add(rod([0.135, gy(0) + 0.205, 0], [0.335, gy(0) + 0.205, 0], 0.0075), 0xc8ced6);
  return still(u, list, 'frame-and-bar', { glow: 0.3 });
}

export function sunflowers(u, spots) {                             // [x, z, height] each, in a clay pot
  const list = [], add = (g, c) => list.push([g, c]);
  spots.forEach(([x, z, h], n) => {
    const y = gy(z), top = y + h;
    add(lathe([[0.001, 0], [0.032, 0], [0.043, 0.065], [0.05, 0.067], [0.05, 0.082], [0.038, 0.08], [0.001, 0.072]], 1, 20).translate(x, y, z), 0xc46a3e);
    add(tube([[x, y + 0.07, z], [x + 0.012, y + h * 0.6, z], [x, top, z]], 0.007, 10), 0x4a8c36);
    for (const s of [-1, 1]) add(ball(0.03, x + s * 0.034, y + h * (0.55 + s * 0.08), z, 1.25, 0.55, 0.3).translate(0, 0, 0), 0x57a040);
    for (let k = 0; k < 13; k++) { const a = k * Math.PI * 2 / 13; add(ball(0.013, 0, 0, 0, 0.7, 2.1, 0.3).translate(0, 0.043, 0).rotateZ(a + n).translate(x, top, z + 0.006), 0xffc91a); }
    add(ball(0.029, x, top, z + 0.012, 1, 1, 0.45), 0x6a3d1c);
  });
  return still(u, list, 'sunflowers', { glow: 0.32 });
}
