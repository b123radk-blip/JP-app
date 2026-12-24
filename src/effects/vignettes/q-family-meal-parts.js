// Props of 食事 (q-family-meal): the low round table on tatami with its cushions, and the dishes of a family meal.
// Everything lies in the table's own frame: y = 0 is the table top, x to the right, z toward the near person.
import * as THREE from 'three';
import { many } from '../pieces/kit-things.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

const disc = (r, h, y, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg).translate(0, y, 0);
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function setting(u) {
  const g = new THREE.Group(); g.name = 'setting';
  g.add(solid(u, mat.wood(u, 0x7c4422, { along: 'x' }), 'table-top', lathe([[0, -0.055], [0.43, -0.055], [0.462, -0.04], [0.47, -0.012], [0.462, -0.002], [0.45, 0], [0, 0]], 1, 72)));
  g.add(still(u, [[rbox(1.13, 0.02, 1.14, 0.006).translate(0, -0.14, 0), 0x9c9a58],
    ...[-0.27, 0.27].map((x) => [rbox(0.022, 0.006, 1.14, 0.002).translate(x, -0.128, 0), 0x2c3a2a]),
    [disc(0.3, 0.09, -0.09), 0x3a2012]], 'tatami', { glow: 0.14 }));
  const seats = [[0, 0.5], [-0.5, 0], [0, -0.5], [0.5, 0]].map(([x, z]) => [pill(0.24, 0.07, 0.24, 0.5).translate(x, -0.1, z), 0x3c4a7a]);
  g.add(still(u, seats, 'cushions', { glow: 0.14 }));
  return g;
}

// a rounded box with fewer faces than the people's: dishes are small
function pill(w, h, d, e = 0.35) {
  const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}
const sized = (u, list) => list.map(([g, c]) => [g.scale(u, u, u), c]);
const named = (m, name) => Object.assign(m, { name });
const holder = (name, ...parts) => { const g = new THREE.Group(); g.name = name; g.add(...parts); return g; };

// rice and soup: four of each, one draw call for the bowls and one for what is in them
export function riceBowls(u) {
  const bowl = [[lathe([[0, 0], [0.032, 0], [0.034, 0.012], [0.056, 0.03], [0.068, 0.062], [0.062, 0.064], [0.05, 0.04], [0, 0.03]], 1, 28), 0xe9ecf0],
    [new THREE.TorusGeometry(0.0615, 0.0045, 6, 28).rotateX(Math.PI / 2).translate(0, 0.047, 0), 0x2d4f8c], [new THREE.TorusGeometry(0.066, 0.0035, 6, 28).rotateX(Math.PI / 2).translate(0, 0.063, 0), 0x2d4f8c]];
  const grains = [[ball(0.055, 0, 0, 0, 1, 0.62, 1, 16), 0xfbf8ee]];
  for (let k = 0; k < 24; k++) { const r = 0.05 * Math.sqrt(rnd(k, 1)), a = rnd(k, 7) * 7, y = 0.034 * Math.sqrt(Math.max(0, 1 - (r / 0.056) ** 2)); grains.push([ball(0.008, r * Math.cos(a), y, r * Math.sin(a), 1.4, 0.8, 0.9, 6), 0xffffff]); }
  return [named(many(sized(u, bowl), 4, 0.22), 'rice-bowls'), named(many(sized(u, grains), 4, 0.3), 'rice')];
}
export function soupBowls(u) {
  const bowl = [[lathe([[0, 0], [0.028, 0], [0.03, 0.012], [0.05, 0.026], [0.058, 0.058], [0.052, 0.06], [0.044, 0.042], [0, 0.036]], 1, 28), 0xa81c14]];
  const list = [[disc(0.05, 0.004, 0, 28), 0xc08a3c]];
  for (const [x, z] of [[-0.018, 0.006], [0.016, -0.014], [0.012, 0.022]]) list.push([rbox(0.018, 0.012, 0.018, 0.003, 1).rotateY(x * 30).translate(x, 0.004, z), 0xf6efd8]);
  for (let k = 0; k < 6; k++) list.push([new THREE.TorusGeometry(0.006, 0.0025, 5, 10).rotateX(Math.PI / 2).translate((rnd(k, 2) - 0.5) * 0.06, 0.006, (rnd(k, 6) - 0.5) * 0.06), 0x4f9a34]);
  return [named(many(sized(u, bowl), 4, 0.25), 'soup-bowls'), named(many(sized(u, list), 4, 0.3), 'miso')];
}

export function fish(u) {
  const plate = [[pill(0.3, 0.022, 0.17, 0.4).translate(0, 0.011, 0), 0x34465e], [pill(0.265, 0.008, 0.135, 0.4).translate(0, 0.022, 0), 0x52688a], [ball(0.016, 0.105, 0.032, 0.035, 1.2, 0.6, 1), 0xf4f2e4], [ball(0.022, -0.085, 0.033, 0.046, 1, 0.5, 0.8), 0xe8d84a]];
  const tail = (x) => tube([[x, 0.04, 0], [x + 0.028, 0.04, -0.024], [x + 0.036, 0.04, -0.03]], 0.009), tail2 = (x) => tube([[x, 0.04, 0], [x + 0.028, 0.04, 0.024], [x + 0.036, 0.04, 0.03]], 0.009);
  const head = [[ball(0.034, -0.078, 0.045, 0, 1.15, 0.6, 1), 0xa9793e], [ball(0.008, -0.09, 0.065, 0.008), 0xf4f0e0], [ball(0.004, -0.091, 0.072, 0.009), 0x141010], [tail(0.08), 0x6a4420], [tail2(0.08), 0x6a4420]];
  const body = [[ball(0.05, 0, 0.045, 0, 1.75, 0.45, 0.78, 32), 0xb98844], [ball(0.042, 0, 0.055, -0.008, 1.7, 0.35, 0.6), 0x8a5c2a]];
  for (let k = 0; k < 4; k++) body.push([tube([[-0.04 + k * 0.028, 0.064, -0.022], [-0.028 + k * 0.028, 0.072, 0], [-0.018 + k * 0.028, 0.064, 0.022]], 0.0045), 0x4a2a10]);
  const bones = [[tube([[-0.06, 0.036, 0], [0.085, 0.036, 0]], 0.0045), 0xf2ead2]];
  for (let k = 0; k < 6; k++) bones.push([tube([[-0.035 + k * 0.02, 0.033, -0.028], [-0.045 + k * 0.02, 0.036, 0], [-0.035 + k * 0.02, 0.033, 0.028]], 0.0025), 0xf2ead2]);
  const meat = still(u, body, 'fish-meat'), skeleton = still(u, [...bones], 'fish-bones');
  return { g: holder('fish', still(u, [...plate, ...head], 'fish-plate', { roughness: 0.45 }), meat, skeleton), meat, skeleton };
}

export function pumpkin(u) {
  const bowl = still(u, [[lathe([[0, 0], [0.045, 0], [0.05, 0.01], [0.08, 0.03], [0.09, 0.055], [0.083, 0.056], [0.07, 0.032], [0, 0.022]]), 0x2f6a62]], 'pumpkin-bowl', { glow: 0.2, roughness: 0.3 });
  const chunk = many(sized(u, [[pill(0.048, 0.034, 0.042, 0.55), 0xf08a1c], [pill(0.05, 0.012, 0.044, 0.55).translate(0, -0.014, 0), 0x2f5a20]]), 5, 0.3);
  const at = [[-0.032, 0.048, -0.022], [0.028, 0.048, -0.028], [0.034, 0.048, 0.022], [-0.024, 0.048, 0.03], [0.002, 0.07, 0]];
  return { g: holder('pumpkin-set', bowl, named(chunk, 'pumpkin')), show(on) { at.forEach(([x, y, z], k) => chunk.set(k, x * u, y * u, z * u, on(k) ? 1 : 0, (rnd(k, 5) - 0.5) * 0.5)); chunk.commit(); } };
}

const sliceList = () => [[pill(0.03, 0.05, 0.078, 0.4), 0xffce34], ...[-0.015, 0.015].map((x) => [new THREE.TorusGeometry(0.013, 0.0035, 4, 12, Math.PI * 1.6).rotateY(Math.PI / 2).translate(x, 0, 0), 0xe09a12]), [pill(0.031, 0.008, 0.079, 0.4).translate(0, 0.022, 0), 0xf0a820]];
export function omelette(u) {
  const plate = still(u, [[pill(0.2, 0.022, 0.12, 0.35).translate(0, 0.011, 0), 0xe8e4d8], [pill(0.205, 0.008, 0.125, 0.35).translate(0, 0.008, 0), 0x2d4f8c]], 'omelette-plate', { glow: 0.2, roughness: 0.3 });
  const slices = many(sized(u, sliceList()), 5, 0.3);
  return { g: holder('omelette-set', plate, named(slices, 'omelette')), show(on) { for (let k = 0; k < 5; k++) slices.set(k, (-0.07 + k * 0.035) * u, 0.047 * u, 0, on(k) ? 1 : 0, -0.18); slices.commit(); } };
}

export function pickles(u) {
  const list = [[lathe([[0, 0], [0.038, 0], [0.058, 0.028], [0.052, 0.03], [0.035, 0.012], [0, 0.012]]), 0xd8d2c0]];
  for (let k = 0; k < 6; k++) list.push([disc(0.017, 0.008, 0).rotateZ((rnd(k, 1) - 0.5) * 0.9).translate(-0.022 + (k % 3) * 0.022, 0.024 + (k > 2 ? 0.009 : 0), k > 2 ? 0.008 : -0.012), k % 2 ? 0xf2cc2c : 0x6a9a3a]);
  list.push([ball(0.012, 0.014, 0.038, 0.012), 0xc8283a]);
  return { g: holder('pickle-set', still(u, list, 'pickles', { glow: 0.3, roughness: 0.4 })) };
}

export function teapot(u) {
  return { g: holder('teapot-set', still(u, [
    [lathe([[0, 0], [0.045, 0], [0.072, 0.025], [0.074, 0.055], [0.055, 0.085], [0.03, 0.095], [0, 0.095]]), 0x5a6e50], [lathe([[0, 0.092], [0.035, 0.094], [0.02, 0.108], [0, 0.11]]), 0x3f5238], [ball(0.012, 0, 0.118, 0), 0x2a1c10],
    [tube([[-0.06, 0.04, 0], [-0.095, 0.06, 0], [-0.115, 0.095, 0]], 0.013), 0x5a6e50],
    [tube([[-0.045, 0.085, 0], [-0.03, 0.15, 0], [0.03, 0.15, 0], [0.045, 0.085, 0]], 0.008), 0x6a4420],
  ], 'teapot', { glow: 0.2, roughness: 0.3 })) };
}

// the two chopsticks of one hand, laid each frame from h.stick(0 | 1)
export function sticks(u, color, name) {
  const geo = new THREE.CylinderGeometry(0.0055 * u, 0.0085 * u, 1, 10).translate(0, 0.5, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.35, emissive: color, emissiveIntensity: 0.25 }), 2);
  m.name = name; m.frustumCulled = false;
  const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), d = new THREE.Vector3(), M = new THREE.Matrix4(), s = new THREE.Vector3();
  return { mesh: m, set(h, k) {
    m.visible = k > 0.01; m.material.transparent = k < 0.99; m.material.opacity = k;
    for (let i = 0; i < 2; i++) { const l = h.stick(i); d.subVectors(l.to, l.from); const len = d.length(); q.setFromUnitVectors(Y, d.normalize()); m.setMatrixAt(i, M.compose(l.from, q, s.set(1, len, 1))); }
    m.instanceMatrix.needsUpdate = true;
  } };
}
export const morsels = (u) => named(many(sized(u, [[pill(0.038, 0.028, 0.032, 0.6), 0xffffff]]), 4, 0.3), 'morsels');
