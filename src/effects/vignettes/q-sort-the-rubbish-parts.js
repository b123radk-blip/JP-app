// Props for q-sort-the-rubbish. Unit space (u = 1); the scene scales its root by u.
import * as THREE from 'three';
import { still, lathe, ball, tube, sheet, lerp } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
const pillow = (w, h, d, e = 0.3) => rbox(w, h, d, Math.min(w, h, d) * e * 1.4, 2);

const cyl = (r, h, x = 0, y = 0, z = 0, rz = 0) => new THREE.CylinderGeometry(r, r, h, 24).rotateZ(rz).translate(x, y, z);
const bottleGeo = () => lathe([[0.001, 0], [0.028, 0.002], [0.033, 0.012], [0.033, 0.11], [0.026, 0.135], [0.012, 0.155], [0.011, 0.19], [0.015, 0.192], [0.015, 0.2], [0.001, 0.2]], 1, 28);

// the little picture on each bin's plate (about 0.07 tall, origin in its middle)
function icon(kind) {
  const C = 0x1c2430;
  if (kind === 'bottle') return [[bottleGeo().scale(0.62, 0.45, 0.15).translate(0, -0.045, 0), C]];
  if (kind === 'can') return [[pillow(0.046, 0.068, 0.012, 0.25), C], [pillow(0.04, 0.006, 0.014, 0.4).translate(0, 0.024, 0.002), 0xf4f2ea], [pillow(0.04, 0.006, 0.014, 0.4).translate(0, -0.024, 0.002), 0xf4f2ea]];
  if (kind === 'paper') return [[pillow(0.074, 0.058, 0.01, 0.2), C], [pillow(0.06, 0.012, 0.012, 0.3).translate(0, 0.016, 0.002), 0xf4f2ea], ...[-0.002, -0.017].flatMap((y) => [-0.016, 0.016].map((x) => [pillow(0.025, 0.006, 0.012, 0.3).translate(x, y, 0.002), 0xf4f2ea]))];
  const core = lathe([[0.001, -0.033], [0.02, -0.038], [0.028, -0.028], [0.022, -0.018], [0.011, -0.006], [0.01, 0.004], [0.015, 0.014], [0.029, 0.026], [0.022, 0.036], [0.008, 0.034], [0.001, 0.029]], 1, 24).scale(1, 1, 0.25);
  return [[core, 0xe2b45a], [ball(0.027, 0, 0.028, 0.001, 1.15, 0.5, 0.32), 0xc8302a], [ball(0.027, 0, -0.03, 0.001, 1.1, 0.46, 0.32), 0xc8302a], [tube([[0, 0.03, 0], [0.002, 0.043, 0], [0.008, 0.05, 0]], 0.0028, 10), C], [ball(0.011, 0.018, 0.044, 0, 1.3, 0.55, 0.3).rotateZ(0.12), 0x2f8a4a], ...[-1, 1].map((a) => [ball(0.0032, a * 0.003, -0.002 + a * 0.007, 0.006, 0.8, 1.5, 0.6), C])];
}
// a bin, origin on the ground; the lid stands open behind
export function bin(color, kind) {
  const g = new THREE.Group(); g.name = 'bin-' + kind;
  const dark = new THREE.Color(color).multiplyScalar(0.62).getHex();
  const list = [[pillow(0.152, 0.29, 0.13, 0.16).translate(0, 0.15, 0), color], [pillow(0.164, 0.026, 0.142, 0.2).translate(0, 0.292, 0), dark], [pillow(0.136, 0.012, 0.114, 0.25).translate(0, 0.302, 0), 0x101014],
    [pillow(0.158, 0.135, 0.022, 0.2).rotateX(-0.22).translate(0, 0.368, -0.085), color], [pillow(0.05, 0.014, 0.022, 0.4).translate(0, 0.432, -0.092), dark],
    [pillow(0.108, 0.108, 0.012, 0.22).translate(0, 0.16, 0.065), 0xf4f2ea]];
  for (const [geo, c] of icon(kind)) list.push([geo.scale(1.12, 1.12, 1).translate(0, 0.16, 0.073), c]);
  for (const x of [-0.055, 0.055]) list.push([cyl(0.016, 0.02, x, 0.016, -0.05, Math.PI / 2), 0x202024]);
  g.add(still(1, list, 'bin-body', { glow: 0.2, roughness: 0.55 })); return g;
}
// the green crow net, hinged at the back of its bin (origin at the hinge)
export function net() {
  const list = [], C = 0x52e08a, W = 0.176, D = 0.15, at = (s, t) => [lerp(-W / 2, W / 2, s), 0.05 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (0.6 + 0.4 * Math.sin(Math.PI * s)) - 0.05 * Math.max(0, t - 0.8) * 5 * 0.6, t * D];
  for (let i = 0; i <= 7; i++) list.push([tube(Array.from({ length: 9 }, (_, j) => at(i / 7, j / 8)), 0.0028, 20), C]);
  for (let j = 0; j <= 5; j++) list.push([tube(Array.from({ length: 9 }, (_, i) => at(i / 8, j / 5)), 0.0028, 20), C]);
  for (const s of [0, 0.5, 1]) list.push([ball(0.008, ...at(s, 1)), 0xdfe4e8]);
  return still(1, list, 'net', { glow: 0.4 });
}

// ---- the rubbish (origins in their middles) ----
export function bottle() {
  return still(1, [[bottleGeo().translate(0, -0.095, 0), 0x2f9a58], [cyl(0.0345, 0.055, 0, -0.035, 0), 0xf4f0e0], [cyl(0.035, 0.016, 0, -0.035, 0), 0xd84838], [cyl(0.014, 0.016, 0, 0.108, 0), 0xf2f2f2]], 'bottle', { glow: 0.3, roughness: 0.2 });
}
export function can() {
  return still(1, [[cyl(0.036, 0.09), 0xd8362c], [cyl(0.0366, 0.026), 0xf4f4f0], ...[-1, 1].flatMap((a) => [[cyl(0.032, 0.008, 0, a * 0.048, 0), 0xc8ced6], [new THREE.TorusGeometry(0.033, 0.004, 8, 32).rotateX(Math.PI / 2).translate(0, a * 0.046, 0), 0xaab0ba]])], 'can', { glow: 0.3, roughness: 0.3 });
}
export function paper() {
  const list = [];
  for (let i = 0; i < 4; i++) list.push([pillow(0.115, 0.022, 0.05, 0.15).translate((i % 2) * 0.006 - 0.003, -0.036 + i * 0.024, 0), i % 2 ? 0xd8d4c8 : 0xece8dc]);
  list.push([pillow(0.07, 0.01, 0.053, 0.2).translate(-0.012, 0.036, 0), 0x50545c]);
  for (const y of [0.014, -0.01, -0.03]) list.push([pillow(0.09, 0.004, 0.054, 0.3).translate(0.004, y, 0), 0x8a8c90]);
  list.push([pillow(0.008, 0.104, 0.06, 0.3), 0xa8743a], [pillow(0.12, 0.007, 0.06, 0.3), 0xa8743a], [ball(0.008, 0, 0.052, 0.01), 0xa8743a]);
  return still(1, list, 'newspaper', { glow: 0.25 });
}
export function banana() {
  const list = [];
  for (const [a, b] of [[-1, 0.25], [1, 0.2], [0.15, 1]]) list.push([tube([[0, 0.028, 0], [a * 0.03, 0.02, b * 0.02], [a * 0.05, -0.01, b * 0.034], [a * 0.058, -0.048, b * 0.04]], 0.0135, 20), 0xffd42a], [ball(0.009, a * 0.058, -0.052, b * 0.04), 0x6a4a1a]);
  list.push([ball(0.022, 0, 0.028, 0, 1, 1.1, 1), 0xf6c41e], [cyl(0.008, 0.028, 0, 0.056, 0), 0x6a5a22]);
  return still(1, list, 'banana-peel', { glow: 0.3 });
}
export function duck() {
  const Y = 0xffd21c;
  return still(1, [[ball(0.042, 0, -0.018, 0, 1.2, 0.85, 1), Y], [ball(0.031, -0.018, 0.035, 0.006), Y], [ball(0.017, -0.052, 0.03, 0.012, 1.4, 0.55, 1.1), 0xff7a1a], [ball(0.02, 0.048, -0.004, 0, 1, 0.7, 0.8), Y],
    [ball(0.006, -0.028, 0.045, 0.034), 0x14100c], [ball(0.022, 0.006, -0.015, 0.035, 1.35, 0.8, 0.5), 0xf4b810]], 'duck', { glow: 0.4, roughness: 0.25 });
}

// ---- the big clear bag (origin on the ground), with flaps that open ----
export function bag() {
  const g = new THREE.Group(); g.name = 'bag';
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, emissive: 0x8aa0b8, emissiveIntensity: 0.25, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const geo = lathe([[0.001, 0.002], [0.09, 0.006], [0.128, 0.05], [0.13, 0.11], [0.11, 0.17], [0.07, 0.215], [0.058, 0.232]], 0.85, 36), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.07 * Math.sin(Math.atan2(z, x) * 5 + y * 30); p.setXYZ(i, x * k, y, z * k); }
  geo.computeVertexNormals();
  const skin = new THREE.Mesh(geo, plastic); skin.name = 'bag-skin'; skin.renderOrder = 3; g.add(skin);
  const flaps = [-1, 1].map((a) => { const h = new THREE.Group(); h.name = 'flap'; h.position.set(a * 0.056, 0.23, 0); const m = new THREE.Mesh(sheet(8, 4, (s, t) => [-a * 0.05 * t * (1 - 0.3 * Math.abs(s - 0.5)), t * 0.07 + 0.008 * Math.sin(s * 12) * t, (s - 0.5) * 0.09 * (1 - 0.6 * t)]), plastic); m.name = 'flap-skin'; m.renderOrder = 4; h.add(m); g.add(h); return h; });
  const junk = [];   // what stays in it: crumpled paper, a milk carton, a yoghurt pot, a box, wrappers
  [[-0.066, 0.045, 0.012, 0xd8d6ce], [0.012, 0.036, -0.03, 0xb89870], [-0.008, 0.11, -0.02, 0xc8c6c0], [0.072, 0.092, 0.0, 0xa8acb4]].forEach(([x, y, z, c], i) => {
    const b = new THREE.IcosahedronGeometry(0.036, 1), q = b.attributes.position;
    for (let j = 0; j < q.count; j++) { const k = 1 + 0.24 * Math.sin(q.getX(j) * 310 + i) * Math.sin(q.getY(j) * 270 + 2) * Math.sin(q.getZ(j) * 250 + 1); q.setXYZ(j, q.getX(j) * k, q.getY(j) * k, q.getZ(j) * k); }
    const flat = b.toNonIndexed(); flat.computeVertexNormals(); flat.setIndex([...Array(flat.attributes.position.count).keys()]); junk.push([flat.translate(x, y, z), c]);
  });
  const box = (w, h, d, rz, x, y, z, c) => junk.push([pillow(w, h, d, 0.12).rotateZ(rz).translate(x, y, z), c]);
  box(0.05, 0.095, 0.05, 0.35, -0.032, 0.07, 0.045, 0xf2f4f4); box(0.051, 0.03, 0.051, 0.35, -0.032, 0.07, 0.046, 0x3a78c8); box(0.044, 0.018, 0.044, 0.35, -0.052, 0.122, 0.045, 0xe4e8ea);
  box(0.095, 0.035, 0.06, -0.25, 0.048, 0.035, 0.035, 0xb08a58); box(0.06, 0.036, 0.008, 0.9, 0.03, 0.105, 0.05, 0xc83a44); box(0.05, 0.03, 0.008, -0.6, -0.075, 0.11, 0.015, 0x4a9a5a);
  junk.push([lathe([[0.001, 0], [0.022, 0.001], [0.031, 0.056], [0.035, 0.058], [0.001, 0.059]], 1, 20).rotateZ(-1.2).translate(0.022, 0.066, 0.05), 0xf0e4d0]);
  const inner = still(1, junk, 'bag-junk', { glow: 0.22 }); g.add(inner);
  return { group: g, flaps };
}

// ---- the side street ----
export function street() {
  const g = new THREE.Group(); g.name = 'street';
  const ground = [[pillow(1.34, 0.03, 0.66, 0.1).translate(0.79, -0.016, 0), 0x8a8c90]];
  for (let i = 0; i < 6; i++) ground.push([pillow(0.006, 0.006, 0.64, 0.4).translate(0.34 + i * 0.2, -0.001, 0), 0x6c6e74]);
  ground.push([pillow(1.32, 0.006, 0.006, 0.4).translate(0.79, -0.001, 0.12), 0x6c6e74]);
  const floor = still(1, ground, 'pavement', { glow: 0.2 }); floor.rotation.x = 0.12;
  const wall = [[pillow(1.1, 0.4, 0.05, 0.1).translate(0.89, 0.2, -0.3), 0xa89a88]];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) wall.push([pillow(0.176, 0.09, 0.02, 0.14).translate(0.43 + i * 0.18 + (j % 2) * 0.02, 0.052 + j * 0.097, -0.272), (i * 3 + j) % 4 ? 0xc4b6a2 : 0xb6a894]);
  wall.push([pillow(1.14, 0.04, 0.09, 0.3).translate(0.89, 0.418, -0.29), 0x5a626e]);
  for (const [x, y, r] of [[0.5, 0.44, 0.06], [0.58, 0.47, 0.075], [0.68, 0.45, 0.055], [1.1, 0.45, 0.06], [1.18, 0.44, 0.05]]) wall.push([ball(r, x, y, -0.37, 1.1, 0.9, 0.7), 0x4a8a4e]);
  const P = 0x3a4450;
  wall.push([cyl(0.014, 1.04, 1.385, 0.52, -0.22), P], [cyl(0.024, 0.12, 1.385, 0.06, -0.22), P], [tube([[1.385, 1.03, -0.22], [1.36, 1.08, -0.22], [1.29, 1.075, -0.22]], 0.01, 20), P],
    [lathe([[0.001, 0.04], [0.03, 0.035], [0.052, 0.0], [0.001, 0.0]]).translate(1.28, 1.035, -0.22), P], [ball(0.028, 1.28, 1.03, -0.22, 1, 0.8, 1), 0xfff2c0]);
  g.add(floor, still(1, wall, 'wall', { glow: 0.2 })); return g;
}
export function broom() {
  const list = [[cyl(0.009, 0.6, 0, 0.37, 0), 0xc89a58], [pillow(0.066, 0.035, 0.035, 0.4).translate(0, 0.085, 0), 0x8a5a30], [cyl(0.011, 0.02, 0, 0.67, 0), 0xc8402c]];
  for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5), z = ((i * 0.5698) % 1 - 0.5) * 0.03; list.push([tube([[x * 0.055, 0.075, z], [x * 0.085, 0.04, z], [x * 0.12, 0.004, z * 1.4]], 0.0042, 8), i % 3 ? 0xd8b048 : 0xb89038]); }
  return still(1, list, 'broom', { glow: 0.25 });
}
// ---- clothes added to the toy torsos (y = 0 at the hips) ----
export function robe() {
  const C = 0xf2e6c8, D = 0xd89a3a, list = [];
  for (const a of [-1, 1]) list.push([tube([[a * 0.045, 0.255, 0.035], [a * 0.035, 0.19, 0.088], [a * 0.002, 0.07, 0.086], [-a * 0.02, 0.03, 0.084]], 0.012, 24), C]);
  list.push([new THREE.TorusGeometry(0.088, 0.012, 10, 40).rotateX(Math.PI / 2).scale(1, 1.3, 0.86).translate(0, 0.02, 0), D], [ball(0.017, 0.022, 0.02, 0.082), D]);
  for (const a of [0, 1]) list.push([tube([[0.022, 0.015, 0.09], [0.02 + a * 0.035, -0.03, 0.105], [0.016 + a * 0.05, -0.085, 0.115]], 0.008, 16), D]);
  return still(1, list, 'robe-trim');
}
export function apron() {
  const W = 0xf6f2e6, rad = (y) => (y < 0 ? lerp(0.1, 0.152, -y / 0.15) : lerp(0.1, 0.104, y / 0.13)) + 0.008;
  const at = (s, t) => { const y = lerp(-0.125, 0.11, t), a = (s - 0.5) * (t > 0.62 ? 1.1 : 1.7), r = rad(y); return [r * Math.sin(a), y, r * Math.cos(a) * 0.86]; };
  const list = [[sheet(16, 16, at), W], [tube(Array.from({ length: 7 }, (_, i) => at(i / 6, 0.62)), 0.006, 20), 0xd86a5a]];
  for (const a of [-1, 1]) list.push([tube([at(0.5 + a * 0.45, 1), [a * 0.055, 0.17, 0.082], [a * 0.05, 0.225, 0.05]], 0.0065, 16), W]);
  list.push([pillow(0.082, 0.058, 0.028, 0.3).translate(0, -0.03, rad(-0.03) * 0.86 + 0.006), 0xe8d8c0], [pillow(0.086, 0.008, 0.032, 0.4).translate(0, 0.0, rad(0) * 0.86 + 0.01), 0xd86a5a]);
  return still(1, list, 'apron', { glow: 0.35 });
}
// ruffled hair: a few tufts that stick out, on the head (y = head middle)
export function tufts(color, R, y) {
  return still(1, [[-0.75, 0.75], [-0.3, 1], [0.15, 1.02], [0.6, 0.86], [1.0, 0.5], [-1.1, 0.4]].map(([a, k], i) => [tube([[Math.sin(a) * R * 0.85, y + Math.cos(a) * R * 0.85, 0], [Math.sin(a) * R * 1.13, y + Math.cos(a) * R * 1.13, 0.012], [Math.sin(a + (i % 2 ? 0.28 : -0.28)) * R * 1.32, y + Math.cos(a + (i % 2 ? 0.28 : -0.28)) * R * 1.3, 0.016]], 0.01, 12), color]), 'tufts');
}
