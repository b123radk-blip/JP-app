// Props for q-hide-and-seek: an old summer garden (lawn, hedge, thin birch, barrel, washing line and sheet, stone pillar,
// flower pots) and the things that dress the toy people (dungaree bib and pigtails, the grandfather's belly and braces).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, ring, lathe, tube, sheet, pillow } from './toy-people-kit.js';
import { mat, solid } from './scene-kit.js';

export const SLOPE = 0.16;                       // the lawn leans toward the viewer: its height at depth z is -SLOPE * z
export const gy = (z) => -SLOPE * z;

export function lawn(u) {                         // origin at the word's edge, ground line z = 0
  const g = new THREE.Group(); g.name = 'lawn';
  const top = still(u, [[pillow(1.4, 0.05, 0.66, 0.3).translate(0.82, -0.025, -0.08), 0x6fa63e]], 'lawn-top', { glow: 0.2, roughness: 0.95 });
  const list = [];
  for (let i = 0; i < 120; i++) {
    const x = 0.16 + ((i * 0.7549) % 1) * 1.3, z = -0.36 + ((i * 0.5698) % 1) * 0.58, h = 0.014 + 0.012 * ((i * 0.3137) % 1);
    list.push([new THREE.ConeGeometry(0.005, h, 5).rotateZ(((i * 0.43) % 1 - 0.5) * 0.7).translate(x, h / 2 - 0.002, z), [0x86bd4c, 0x5f9636, 0x9cc95a][i % 3]]);
  }
  for (let i = 0; i < 16; i++) { const x = 0.2 + ((i * 0.618) % 1) * 1.2, z = -0.22 + ((i * 0.414) % 1) * 0.42; list.push([ball(0.008, x, 0.008, z, 1, 0.6, 1, 8), 0xfff4e0], [ball(0.0035, x, 0.014, z, 1, 1, 1, 6), 0xf2b632]); }
  g.add(top, still(u, list, 'tufts', { glow: 0.3 }));
  g.rotation.x = Math.atan(SLOPE);
  return g;
}
export function hedge(u) {
  const list = [[pillow(1.05, 0.2, 0.08, 0.5).translate(0.9, 0.1, 0), 0x2f6432]];
  for (let i = 0; i < 90; i++) {
    const x = 0.38 + ((i * 0.7549) % 1) * 1.05, y = 0.02 + ((i * 0.5698) % 1) * 0.2;
    list.push([ball(0.031 + 0.01 * ((i * 0.37) % 1), x, y, 0.035 + 0.012 * ((i * 0.23) % 1), 1.2, 0.8, 0.7, 8), [0x3c7a38, 0x4d8c3f, 0x2f6432][i % 3]]);
  }
  return still(u, list, 'hedge', { glow: 0.25, roughness: 0.9 });
}
export function birch(u) {                        // very thin and young, a small crown high above every head
  const g = new THREE.Group(); g.name = 'birch';
  const list = [[G.cyl(0.009, 0.019, 1.0, 0, 0.5, 0, 0, 0, 0, 16), 0xf2eee4]];
  for (let i = 0; i < 17; i++) { const y = 0.03 + i * 0.056 + 0.02 * Math.sin(i * 3), r = 0.019 - 0.01 * y, a = Math.sin(i * 2.3) * 1.2; list.push([ball(0.008, Math.sin(a) * r * 0.85, y, Math.cos(a) * r * 0.85, 1.5, 0.45, 0.6, 8), 0x2e2a28]); }
  for (const [x, y] of [[0.1, 1.07], [-0.11, 1.03], [0.02, 1.13]]) list.push([tube([[0, y - 0.15, 0], [x * 0.5, y - 0.06, 0], [x, y, 0]], 0.0045, 10), 0xd9d3c6]);
  g.add(still(u, list, 'birch-trunk'));
  const leaves = [];
  for (let i = 0; i < 70; i++) {
    const c = [[0.11, 1.06], [-0.12, 1.03], [0.01, 1.12]][i % 3], a = i * 2.39, r = 0.075 * Math.sqrt((i * 0.7549) % 1);
    leaves.push([ball(0.023, c[0] + r * Math.cos(a), c[1] + r * 0.7 * Math.sin(a), ((i * 0.5698) % 1 - 0.5) * 0.08, 1, 0.75, 0.35, 8), [0x9cc648, 0x7fb23c, 0xb9d85e][i % 3]]);
  }
  const crown = still(u, leaves, 'birch-crown', { glow: 0.35 }); g.add(crown);
  return { g, crown };
}
export function barrel(u, H = 0.34) {
  const g = new THREE.Group(); g.name = 'barrel';
  const R = (y) => 0.118 + 0.03 * Math.sin(Math.PI * y / H), prof = [];
  for (let i = 0; i <= 14; i++) { const y = (i / 14) * H; prof.push([R(y), y]); }
  prof.push([R(H) - 0.014, H], [R(H) - 0.016, H - 0.05]);
  g.add(solid(u, mat.wood(u, 0x9a6232, { along: 'y' }), 'barrel-wood', lathe(prof, 1, 32)));
  const list = [];
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, pts = []; for (let j = 0; j <= 6; j++) { const y = H * j / 6; pts.push([Math.sin(a) * (R(y) + 0.001), y, Math.cos(a) * (R(y) + 0.001)]); } list.push([tube(pts, 0.0028, 5), 0x5a3418]); }
  for (const y of [0.03, 0.1, H - 0.09, H - 0.018]) list.push([new THREE.TorusGeometry(R(y) + 0.004, 0.009, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), 0x4a4a52]);
  g.add(still(u, list, 'barrel-hoops', { glow: 0.2, roughness: 0.55 }));
  return g;
}
export function cap(u, color) {                   // the boy's cap alone; origin at its rim
  return still(u, [[G.dome(0.13, 0.1, 0, 0, 0), color], [ring(0.128, 0.009, 0, 0.004, 0), color], [ball(0.085, 0, 0.004, 0.125, 1, 0.14, 0.7, 24), color], [ball(0.015, 0, 0.102, 0, 1, 0.7, 1, 12), color],
    ...Array.from({ length: 11 }, (_, i) => { const a = -2.6 + i * 0.52; return [ball(0.028, Math.sin(a) * 0.105, -0.01 - 0.008 * (i % 2), Math.cos(a) * 0.105, 1, 0.8, 1, 10), 0x6a4024]; })], 'cap-alone');
}
export function washline(u) {                     // posts and rope; the sheet is its own group hung from the line
  const g = new THREE.Group(); g.name = 'washline';
  const list = [];
  for (const x of [0.28, 0.92]) list.push([G.cyl(0.011, 0.014, 1.0, x, 0.5, 0, 0, 0, 0, 12), 0x8a6a48], [ball(0.018, x, 1.0, 0, 1, 1, 1, 12), 0x8a6a48]);
  list.push([tube([[0.28, 0.97, 0], [0.45, 0.93, 0], [0.6, 0.922, 0], [0.75, 0.93, 0], [0.92, 0.97, 0]], 0.004, 40), 0xe8e0cc]);
  g.add(still(u, list, 'line'));
  return g;
}
export function linen(u, w = 0.36, h = 0.65) {    // origin on the line, hangs downward
  const g = new THREE.Group(); g.name = 'linen';
  const geo = sheet(30, 24, (s, t) => { const x = (s - 0.5) * w * (1 + 0.04 * t); return [x, -h * t - 0.008 * t * Math.sin(s * 9), 0.018 * t * Math.sin(s * 19) + 0.008 * Math.sin(s * 7 + t * 5) * t]; });
  const m = mat.cloth(u, 0xdde6f6); m.side = THREE.DoubleSide; m.emissiveIntensity = 0.28;
  g.add(solid(u, m, 'sheet', geo));
  const list = [];
  for (const s of [-1, 1]) list.push([pillow(0.016, 0.045, 0.018, 0.4).translate(s * w * 0.4, -0.002, 0.008), 0xd89a4c]);
  for (const y of [h - 0.05, h - 0.085]) list.push([tube(Array.from({ length: 12 }, (_, i) => { const s = i / 11; return [(s - 0.5) * w * 1.035, -y, 0.018 * (y / h) * Math.sin(s * 19) + 0.008 * Math.sin(s * 7 + 5 * y / h) + 0.006]; }), 0.005, 44), 0x6d8fd0]);
  g.add(still(u, list, 'sheet-trim'));
  return g;
}
export function pillar(u) {                       // an old stone garden pillar with a cap and a ball
  return solid(u, mat.stone(u, 0xb8b0a0), 'pillar',
    pillow(0.15, 0.06, 0.15, 0.2).translate(0, 0.03, 0), pillow(0.105, 0.6, 0.105, 0.18).translate(0, 0.35, 0),
    pillow(0.15, 0.05, 0.15, 0.25).translate(0, 0.67, 0), lathe([[0, 0.69], [0.04, 0.695], [0.026, 0.715], [0.055, 0.75], [0.05, 0.79], [0.025, 0.812], [0, 0.816]]));
}
export function pot(u, s = 1) {                   // the smallest flower pot
  return still(u, [[lathe([[0, 0], [0.028, 0], [0.04, 0.062], [0.046, 0.063], [0.046, 0.078], [0.037, 0.078], [0.035, 0.07], [0, 0.068]]), 0xc4673c],
    [ball(0.033, 0, 0.068, 0, 1, 0.3, 1, 14), 0x4a3020], [tube([[0, 0.07, 0], [0.004, 0.1, 0], [0, 0.118, 0]], 0.003, 8), 0x4d8c3f],
    ...[0, 1, 2, 3, 4].map((i) => [ball(0.012, Math.cos(i * 1.257) * 0.014, 0.12 + Math.sin(i * 1.257) * 0.014, 0, 1, 1, 0.5, 10), 0xf06a86]), [ball(0.008, 0, 0.12, 0.006, 1, 1, 1, 8), 0xffd25a]], 'pot');
}
export function dungarees(u) {                    // child torso: origin at the hips
  const z = (x, y, r = 0.087) => Math.sqrt(Math.max(0, r * r - x * x)) * 0.84 + 0.003;
  const C = 0x3f66a8, list = [[sheet(16, 10, (s, t) => { const x = (s - 0.5) * 0.098, y = 0.02 + t * 0.098; return [x, y, z(x, y) + 0.003]; }), C]];
  for (const s of [-1, 1]) {
    list.push([tube([[s * 0.042, 0.112, z(0.042, 0.11) + 0.004], [s * 0.05, 0.15, 0.064], [s * 0.055, 0.176, 0.03], [s * 0.052, 0.178, -0.03], [s * 0.035, 0.13, -0.07], [s * 0.015, 0.06, -0.078]], 0.009, 30), C]);
    list.push([ball(0.01, s * 0.038, 0.108, z(0.038, 0.1) + 0.012, 1, 1, 0.6, 10), 0xffcb45]);
  }
  list.push([ring(0.082, 0.007, 0, 0.025, 0, 0.84), 0x2f4f86], [pillow(0.045, 0.032, 0.008, 0.4).translate(0, 0.066, z(0, 0.06) + 0.006), 0x34578f]);
  return still(u, list, 'dungarees');
}
export function pigtails(u, hair) {               // child head: origin at the neck, head middle at 0.128
  const list = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 10; i++) { const k = i / 10; list.push([ball(0.03 + 0.022 * Math.sin(Math.PI * Math.min(0.9, k * 0.8 + 0.1)) - 0.016 * k, s * (0.15 + 0.05 * Math.sin(k * 1.7)), 0.135 - 0.11 * k * k, -0.035, 1, 1, 1, 9), hair]); }
    list.push([new THREE.TorusGeometry(0.031, 0.011, 8, 20).rotateY(Math.PI / 2).translate(s * 0.14, 0.137, -0.035), 0xe0454c]);
  }
  return still(u, list, 'pigtails');
}
export function grandpaDress(u) {                 // elder torso: a round belly and braces
  const belly = still(u, [[ball(0.096, 0, 0, 0, 1.16, 1.02, 1, 26), 0xf1e7d2], [ring(0.108, 0.011, 0, -0.045, 0, 0.86), 0x4a3426], [pillow(0.026, 0.022, 0.01, 0.3).translate(0, -0.045, 0.094), 0xd8a83c],
    ...[0.04, 0.005].map((y) => [ball(0.007, 0, y, 0.096, 1, 1, 0.5, 10), 0x8a7a66])], 'belly');
  belly.position.set(0, 0.07 * u, 0.038 * u);
  const list = [];
  for (const s of [-1, 1]) {
    list.push([tube([[s * 0.052, 0.025, 0.122], [s * 0.056, 0.075, 0.133], [s * 0.056, 0.125, 0.122], [s * 0.06, 0.19, 0.092], [s * 0.07, 0.245, 0.04], [s * 0.066, 0.25, -0.03], [s * 0.02, 0.14, -0.092]], 0.011, 40), 0x9a2f2a]);
    list.push([ball(0.011, s * 0.052, 0.028, 0.133, 1, 1, 0.6, 10), 0xffcb45]);
  }
  return { belly, braces: still(u, list, 'braces') };
}
export function finger(u, color) { return still(u, [[G.capsule(0.013, 0.048, 0, 0.022, 0), color]], 'finger'); }
