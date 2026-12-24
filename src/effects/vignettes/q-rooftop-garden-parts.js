// Props of 屋上: the brick building and its flat roof, the city round it, the roof garden and the pigeon. Lengths x u.
import * as THREE from 'three';
import { still, ball, sheet, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const ry = (z) => 0.34 + (0.29 - z) * 0.34;          // height of the roof floor at depth z
export const SLOPE = Math.atan(0.34);
const X0 = 0.44, X1 = 1.44, ZF = 0.29, ZB = -0.4;
const box = (w, h, d, r, x, y, z) => rbox(w, h, d, r, 1).translate(x, y, z);

export function building(u) {
  const list = [[box(X1 - X0, 0.34, 0.02, 0.004, (X0 + X1) / 2, 0.17, ZF - 0.014), 0xc9a48c]];
  const tones = [0xb4533c, 0xa84a36, 0xbd6044, 0x9c4332];
  for (let j = 0; j < 17; j++) for (let i = 0; i < 22; i++) {
    const a = Math.max(X0, X0 + (i - (j % 2) * 0.5) * 0.047), b = Math.min(X1, X0 + (i + 1 - (j % 2) * 0.5) * 0.047);
    if (b - a > 0.01) list.push([new THREE.BoxGeometry(b - a - 0.004, 0.0165, 0.01).translate((a + b) / 2, 0.01 + j * 0.02, ZF - 0.002), tones[(i * 7 + j * 3) % 4]]);
  }
  for (let i = 0; i < 5; i++) { const x = 0.55 + i * 0.198;
    list.push([box(0.09, 0.14, 0.012, 0.004, x, 0.14, ZF + 0.006), 0xf1ead8], [box(0.072, 0.122, 0.008, 0.002, x, 0.14, ZF + 0.012), 0x37546e], [box(0.006, 0.122, 0.004, 0.001, x, 0.14, ZF + 0.018), 0xf1ead8],
      [box(0.072, 0.006, 0.004, 0.001, x, 0.155, ZF + 0.018), 0xf1ead8], [box(0.11, 0.014, 0.024, 0.004, x, 0.064, ZF + 0.012), 0xd8cdb6], [box(0.11, 0.016, 0.018, 0.004, x, 0.218, ZF + 0.008), 0xd8cdb6]); }
  list.push([box(X1 - X0 + 0.02, 0.02, 0.035, 0.006, (X0 + X1) / 2, 0.303, ZF + 0.008), 0xd8cdb6]);
  // the floor of the roof
  list.push([sheet(20, 10, (s, t) => { const z = ZB + (ZF - ZB) * t; return [X0 + (X1 - X0) * s, ry(z), z]; }), 0x9b9690]);
  for (let i = 1; i < 6; i++) list.push([box(0.004, 0.003, 0.73, 0.001, 0, 0, 0).rotateX(SLOPE).translate(X0 + i * 0.167, ry(-0.055), -0.055), 0x85807a]);
  // the low wall: front, left, right and back, with stone coping
  const wall = (x, z, w, d, h) => { list.push([box(w, h, d, 0.004, x, ry(z) + h / 2 - 0.004, z), 0xae503a], [box(w + 0.01, 0.012, d + 0.01, 0.004, x, ry(z) + h, z), 0xe4dac4]); };
  wall((X0 + X1) / 2, ZF - 0.008, X1 - X0, 0.022, 0.028);
  wall((X0 + X1) / 2, ZB, X1 - X0, 0.022, 0.05);
  for (const x of [X0 + 0.008, X1 - 0.008]) for (let i = 0; i < 9; i++) wall(x, ZF - 0.05 - i * 0.077, 0.022, 0.08, 0.065);
  // the iron railing behind, and two air vents and a pipe
  for (let i = 0; i <= 16; i++) { const x = X0 + 0.012 + i * (X1 - X0 - 0.024) / 16; list.push([G.cyl(0.0028, 0.0028, 0.075, x, ry(ZB) + 0.088, ZB), 0x35383e]); }
  list.push([G.cyl(0.004, 0.004, X1 - X0, (X0 + X1) / 2, ry(ZB) + 0.126, ZB, 0, 0, Math.PI / 2), 0x35383e]);
  for (const [x, z] of [[0.505, -0.33], [0.775, -0.12]]) list.push([G.cyl(0.016, 0.02, 0.05, x, ry(z) + 0.025, z, 0, 0, 0, 24), 0xc3c8cc], [lathe([[0, 0.018], [0.02, 0.012], [0.032, 0], [0.028, -0.004], [0, -0.004]]).translate(x, ry(z) + 0.056, z), 0xd4d8dc]);
  return still(u, list, 'building', { glow: 0.28, roughness: 0.9 });
}

export function city(u) {
  const list = [];
  const tower = (x, w, h, z, col, glass) => {
    list.push([box(w, h, 0.02, 0.006, x, h / 2, z), col]);
    for (let j = 0; j < Math.floor((h - 0.06) / 0.042); j++) list.push([new THREE.BoxGeometry(w - 0.018, 0.022, 0.004).translate(x, h - 0.04 - j * 0.042, z + 0.012), glass]);
    for (let i = 1; i < 4; i++) list.push([new THREE.BoxGeometry(0.005, h - 0.02, 0.004).translate(x - w / 2 + i * w / 4, h / 2, z + 0.015), col]);
    list.push([box(w * 0.5, 0.03, 0.02, 0.004, x, h + 0.012, z), col]);
  };
  tower(0.47, 0.11, 0.9, -0.45, 0xa8c0d8, 0x6c8cb0); tower(0.62, 0.12, 0.72, -0.43, 0xc6d0da, 0x8aa0b6); tower(0.84, 0.15, 0.8, -0.44, 0xd2c8c0, 0x8d93a4);
  tower(1.01, 0.12, 1.06, -0.47, 0xb4cce2, 0x769ac0); tower(1.19, 0.13, 0.84, -0.45, 0xc0c8d0, 0x8298ae); tower(1.37, 0.13, 1.0, -0.46, 0x9fb6cc, 0x6a86a8);
  return still(u, list, 'city', { glow: 0.55, roughness: 1 });
}

// the canyon left of the house: the street far below, with its pavements and lines
export const street = (s) => [0.31 + 0.02 * s, 0.012 + 0.3 * s, 0.24 - 0.62 * s];
export function canyon(u) {
  const strip = (dx0, dx1, lift, color, w = 1) => [sheet(2, 8, (a, t) => { const [x, y, z] = street(t), k = 1 - 0.4 * t * w; return [x + (dx0 + (dx1 - dx0) * a) * k, y + lift, z]; }), color];
  const list = [strip(-0.13, 0.13, 0, 0xb9bec4), strip(-0.085, 0.085, 0.002, 0x4a5059)];
  for (let i = 0; i < 9; i++) { const [x, y, z] = street(i / 9 + 0.03); list.push([box(0.006, 0.016, 0.003, 0.001, x, y + 0.004, z + 0.002), 0xf0f0e8]); }
  for (let i = 0; i < 5; i++) { const [x, y, z] = street(0.08 + i * 0.2); list.push([ball(0.016 - i * 0.0015, x - 0.108 * (1 - 0.08 * i), y + 0.012, z), 0x4f8048]); }
  return still(u, list, 'street', { glow: 0.35, roughness: 1 });
}

export function hut(u) {
  const list = [[box(0.045, 0.5, 0.14, 0.008, -0.11, 0.25, -0.02), 0xc8674a], [box(0.045, 0.5, 0.14, 0.008, 0.11, 0.25, -0.02), 0xc8674a], [box(0.22, 0.07, 0.14, 0.008, 0, 0.495, -0.02), 0xc8674a],
    [box(0.19, 0.47, 0.012, 0.003, 0, 0.23, -0.08), 0x221c20], [box(0.29, 0.026, 0.19, 0.008, 0, 0.54, -0.015), 0x555a62], [box(0.012, 0.46, 0.02, 0.003, -0.092, 0.23, 0.052), 0xf1ead8], [box(0.012, 0.46, 0.02, 0.003, 0.092, 0.23, 0.052), 0xf1ead8], [box(0.196, 0.014, 0.02, 0.003, 0, 0.462, 0.052), 0xf1ead8]];
  const g = new THREE.Group(); g.name = 'hut'; g.add(still(u, list, 'hut-walls', { glow: 0.28, roughness: 0.9 }));
  const door = still(u, [[box(0.165, 0.45, 0.012, 0.004, 0.0825, 0.225, 0), 0x2f7d74], [box(0.11, 0.15, 0.004, 0.002, 0.0825, 0.33, 0.008), 0x3f9a8e], [box(0.11, 0.15, 0.004, 0.002, 0.0825, 0.12, 0.008), 0x3f9a8e], [ball(0.009, 0.14, 0.225, 0.012), 0xd9b45a]], 'hut-door', { glow: 0.3 });
  door.position.set(-0.088 * u, 0, 0.056 * u); door.rotation.y = -1.95; g.add(door);
  return g;
}

export function tank(u) {
  const list = [];
  for (const x of [-0.07, 0.07]) for (const z of [-0.045, 0.045]) list.push([G.cyl(0.007, 0.007, 0.13, x, 0.065, z), 0x3c3a3a]);
  for (const s of [-1, 1]) list.push([G.cyl(0.0035, 0.0035, 0.18, 0, 0.065, 0.047, 0, 0, s * 0.9), 0x3c3a3a]);
  list.push([box(0.18, 0.016, 0.13, 0.004, 0, 0.135, 0), 0x4a4240]);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; list.push([box(0.02, 0.19, 0.012, 0.004, 0, 0, 0).rotateY(a).translate(Math.sin(a) * 0.082, 0.24, Math.cos(a) * 0.082), i % 3 ? 0x9a6638 : 0x84552e]); }
  for (const y of [0.165, 0.24, 0.315]) list.push([G.torus(0.09, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y, 0), 0x34302e]);
  list.push([lathe([[0, 0.41], [0.008, 0.405], [0.104, 0.338], [0.1, 0.33], [0, 0.335]]), 0x5b6470], [ball(0.012, 0, 0.415, 0), 0x34302e]);
  return still(u, list, 'water-tank', { glow: 0.3 });
}

// the garden: beds, tomatoes on poles, cabbages, sunflowers, a bean arch, two beehives, a deck chair, a washing line
export function garden(u) {
  const list = [], leaf = [0x4f9a34, 0x3f8a2e, 0x66ad3c];
  const bed = (x, z, w, d, h) => { const y = ry(z); list.push([box(w, h, d, 0.006, x, y + h / 2, z), 0xb07a46], [box(w - 0.02, 0.012, d - 0.02, 0.003, x, y + h, z), 0x4a3020]);
    for (const s of [-1, 1]) list.push([box(0.014, h + 0.012, 0.014, 0.003, x + s * (w / 2 - 0.004), y + h / 2 + 0.004, z + d / 2), 0x8a5a32]); list.push([box(w, 0.004, 0.003, 0.001, x, y + h / 2, z + d / 2 + 0.001), 0x84552e]); };
  bed(1.02, -0.01, 0.3, 0.11, 0.055);
  for (let p = 0; p < 4; p++) { const x = 0.915 + p * 0.072, z = -0.015 - (p % 2) * 0.02, y = ry(z) + 0.055;
    list.push([G.cyl(0.0035, 0.0035, 0.21, x, y + 0.105, z - 0.008), 0xd2a864]);
    for (let i = 0; i < 9; i++) { const a = i * 2.3 + p; list.push([ball(0.022 - i * 0.001, x + Math.cos(a) * 0.019, y + 0.02 + i * 0.019, z + Math.sin(a) * 0.012, 1.2, 0.65, 0.8, 10), leaf[i % 3]]); }
    for (let i = 0; i < 4; i++) list.push([ball(0.0145, x + (i % 2 ? 0.02 : -0.018), y + 0.038 + i * 0.037, z + 0.024, 1, 0.92, 1, 14), 0xe8321f]); }
  bed(0.81, 0.18, 0.36, 0.1, 0.04);
  for (let c = 0; c < 4; c++) { const x = 0.68 + c * 0.087, y = ry(0.18) + 0.072;
    list.push([ball(0.03, x, y, 0.18, 1, 0.85, 1, 16), 0xa8d470]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + c; list.push([ball(0.028, x + Math.cos(a) * 0.022, y - 0.013, 0.18 + Math.sin(a) * 0.02, 1, 0.45, 1, 12).translate(0, 0, 0), i % 2 ? 0x5fa25a : 0x78b868]); } }
  bed(1.115, -0.24, 0.13, 0.08, 0.05);
  for (const [x, h, z] of [[1.075, 0.3, -0.24], [1.135, 0.37, -0.25], [1.165, 0.24, -0.22]]) { const y = ry(z) + 0.05;
    list.push([G.cyl(0.0045, 0.0055, h, x, y + h / 2, z), 0x4f8a2e], [ball(0.026, x - 0.022, y + h * 0.45, z, 1.3, 0.45, 0.8, 10), 0x4f9a34], [ball(0.026, x + 0.022, y + h * 0.65, z, 1.3, 0.45, 0.8, 10), 0x3f8a2e]);
    for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; list.push([ball(0.016, 0.03, 0, 0, 1.35, 0.55, 0.3, 8).rotateZ(a).translate(x, y + h, z + 0.008), 0xffc61a]); }
    list.push([ball(0.022, x, y + h, z + 0.012, 1, 1, 0.55, 16), 0x5a3418]); }
  // the bean arch
  const ay = ry(-0.2);
  for (const z of [-0.23, -0.17]) list.push([tube([[0.84, ay, z], [0.85, ay + 0.2, z], [0.91, ay + 0.27, z], [0.97, ay + 0.2, z], [0.98, ay, z]], 0.005, 40), 0x8a6a48]);
  for (let i = 0; i < 46; i++) { const k = i / 45, a = Math.PI * (1 - k), x = 0.91 + Math.cos(a) * 0.068, y = ay + (k < 0.16 || k > 0.84 ? Math.min(k, 1 - k) / 0.16 * 0.17 : 0.17 + Math.sin((k - 0.16) / 0.68 * Math.PI) * 0.1), z = -0.2 + ((i * 0.5698) % 1 - 0.5) * 0.06;
    list.push([ball(0.017, x, y, z, 1.2, 0.8, 0.7, 8), leaf[i % 3]]); if (i % 4 === 1) list.push([G.capsule(0.0035, 0.032, x, y - 0.026, z + 0.012, 0.15), 0x8fc43e]); }
  // two white beehives
  for (const [x, z] of [[1.3, -0.03], [1.385, -0.13]]) { const y = ry(z);
    for (let i = 0; i < 3; i++) list.push([box(0.085, 0.044, 0.07, 0.006, x, y + 0.038 + i * 0.047, z), 0xf7f4ea]);
    list.push([box(0.1, 0.02, 0.084, 0.007, x, y + 0.172, z), 0x8d949c], [box(0.036, 0.008, 0.006, 0.002, x, y + 0.028, z + 0.036), 0x3a2e28], [box(0.07, 0.016, 0.055, 0.003, x, y + 0.008, z), 0x8a5a32]); }
  // the deck chair, seen from its side
  const dy = ry(0.17);
  for (const z of [0.135, 0.205]) { const stick = (a, b) => [tube([[a[0], dy + a[1], z], [b[0], dy + b[1], z]], 0.0055, 2), 0xc98e52];
    list.push(stick([1.16, 0.004], [1.3, 0.17]), stick([1.18, 0.09], [1.3, 0.004]), stick([1.14, 0.075], [1.24, 0.06])); }
  list.push([sheet(14, 2, (s, t) => { const x = 1.15 + 0.142 * s, y = s < 0.4 ? 0.079 - Math.sin(s / 0.4 * Math.PI / 2) * 0.026 : 0.053 + ((s - 0.4) / 0.6) ** 1.3 * 0.112; return [x, dy + y, 0.138 + t * 0.064]; }), 0xf0a22c]);
  // the washing line's posts and line
  for (const x of [1.314, 1.426]) list.push([G.cyl(0.004, 0.004, 0.2, x, ry(0.14) + 0.1, 0.14), 0x55585c]);
  return still(u, list, 'garden', { glow: 0.33, roughness: 0.85 });
}

export function pigeon(u) {
  const g = new THREE.Group(); g.name = 'pigeon';
  g.add(still(u, [[ball(0.028, 0, 0.042, 0, 1.45, 1, 1), 0x8a93a6], [ball(0.016, -0.04, 0.042, 0, 1.8, 0.45, 0.8), 0x5c6376], [ball(0.019, 0.016, 0.047, 0.015, 1.4, 0.8, 0.5), 0x6c7488], [ball(0.019, 0.026, 0.056, 0, 1, 1.1, 0.9), 0x5f8a80],
    [G.cyl(0.003, 0.003, 0.022, 0.004, 0.01, 0.01), 0xd8604a], [G.cyl(0.003, 0.003, 0.022, -0.008, 0.01, -0.01), 0xd8604a]], 'pigeon-body'));
  const head = still(u, [[ball(0.015, 0, 0, 0), 0x737c92], [ball(0.006, 0.016, -0.002, 0, 1.8, 0.8, 0.8), 0x33333a], [ball(0.0035, 0.005, 0.004, 0.0135), 0xf08a2a]], 'pigeon-head');
  head.position.set(0.038 * u, 0.076 * u, 0); g.add(head);
  return { g, head };
}

export function can(u) {
  return still(u, [[lathe([[0, -0.034], [0.032, -0.034], [0.034, -0.028], [0.031, 0.026], [0.027, 0.03], [0, 0.03]]), 0x3f8fd0], [G.torus(0.031, 0.004, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.022, 0), 0xd4dde4],
    [tube([[0, -0.015, 0.025], [0, 0.012, 0.062], [0, 0.034, 0.088]], 0.0065, 16), 0x3f8fd0], [ball(0.012, 0, 0.037, 0.092, 1, 1, 0.6), 0xd4dde4], [tube([[0, 0.028, 0.012], [0, 0.064, 0], [0, 0.05, -0.028], [0, 0.0, -0.033]], 0.0055, 24), 0x2f6fa8]], 'watering-can', { glow: 0.32, roughness: 0.4 });
}
