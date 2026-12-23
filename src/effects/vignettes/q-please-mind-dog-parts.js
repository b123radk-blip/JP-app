// Props for 頼む: the neighbour's front door, the big shaggy dog, the hat, suitcase, cup, towel turban and gown.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, pillow, ring, lathe } from './toy-people-kit.js';
import { mat, solid, rbox, glow } from './scene-kit.js';
import { rand } from './timeline.js';

const INK = 0x1d1210, PINK = 0xe8707e, WHITE = 0xffffff, BRASS = 0xe0ac3c;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, r, x, y, z) => rbox(w, h, d, r).translate(x, y, z);
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; if (kids.length) g.add(...kids); return g; };

// front of the house: wall with an open doorway (x 0.9..1.36), the door swung back flat on the wall, lamp, step
export function house(u, L) {
  const g = group('house');
  const at = (m, x, y, z) => { m.position.copy(L(x, y, z)); g.add(m); return m; };
  const wall = solid(u, mat.plaster(u, 0xd9b48c), 'wall', box(0.54, 1.16, 0.06, 0.012, 0.63, 0.58, 0), box(0.1, 1.16, 0.06, 0.012, 1.41, 0.58, 0), box(0.48, 0.12, 0.06, 0.012, 1.13, 1.1, 0));
  at(wall, 0, 0, -0.32);
  at(still(u, [[box(0.05, 1.06, 0.09, 0.012, 0.9, 0.53, 0), 0xf3ead9], [box(0.05, 1.06, 0.09, 0.012, 1.36, 0.53, 0), 0xf3ead9], [box(0.52, 0.055, 0.09, 0.012, 1.13, 1.06, 0), 0xf3ead9],
    [box(0.6, 0.03, 0.1, 0.01, 0.9, 1.165, 0), 0x8a5a48], [box(0.62, 0.03, 0.1, 0.01, 1.2, 1.165, 0), 0x8a5a48]], 'frame'), 0, 0, -0.3);
  at(still(u, [[box(0.5, 1.08, 0.02, 0.005, 1.13, 0.54, 0), 0x4a2a22], [box(0.3, 0.3, 0.02, 0.005, 1.17, 0.77, 0.012), 0x6a3c2a], [box(0.22, 0.02, 0.05, 0.005, 1.17, 0.63, 0.02), 0x7a4a32]], 'inside', { glow: 0.45 }), 0, 0, -0.42);
  const teal = 0x1f6670, dark = 0x174f58, door = [[box(0.44, 1.02, 0.035, 0.012, 0.64, 0.51, 0), teal]];
  for (const [y, h] of [[0.23, 0.3], [0.77, 0.37]]) for (const x of [0.535, 0.745]) door.push([box(0.15, h, 0.012, 0.006, x, y, 0.018), dark], [box(0.11, h - 0.04, 0.014, 0.006, x, y, 0.022), teal]);
  door.push([ball(0.028, 0.825, 0.5, 0.045, 1, 1, 0.8, 16), BRASS], [ball(0.012, 0.825, 0.5, 0.025), BRASS],
    [box(0.05, 0.07, 0.012, 0.006, 0.64, 0.8, 0.03), BRASS], [ball(0.022, 0.64, 0.815, 0.042, 1, 1, 0.7, 14), BRASS], [G.torus(0.042, 0.009, Math.PI * 2, 0.64, 0.765, 0.048), BRASS]);
  at(still(u, door, 'door', { roughness: 0.45 }), 0, 0, -0.27);
  // the porch lamp, still on
  at(still(u, [[box(0.05, 0.03, 0.07, 0.008, 0, 0.062, -0.02), INK], [G.cone(0.055, 0.04, 0, 0.042, 0.02), 0x2a2628], [G.cyl(0.028, 0.028, 0.01, 0, -0.052, 0.02), 0x2a2628]], 'lamp-iron'), 0.88, 0.93, -0.25);
  at(still(u, [[G.cyl(0.033, 0.026, 0.075, 0, -0.008, 0.02), 0xffdd8a]], 'lamp-glass', { glow: 1.1 }), 0.88, 0.93, -0.25);
  const shine = glow(u, { color: 0xffc468, w: 0.34, h: 0.34 }); at(shine, 0.88, 0.92, -0.2); shine.set(0.55);
  return { g, shine };
}

export function porch(u, L, gy) {
  const g = group('porch');
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1), mat.stone(u, 0x8d7f78));
  ground.name = 'ground'; ground.scale.set(0.68 * u, 0.02 * u, 0.38 * u); ground.rotation.x = Math.atan(0.2); ground.position.copy(L(0.82, gy(-0.02) - 0.012, -0.02)); g.add(ground);
  const step = solid(u, mat.stone(u, 0xb8aba0), 'step', box(0.46, 0.075, 0.24, 0.014, 0, 0, 0)); step.position.copy(L(1.13, gy(-0.14) + 0.02, -0.15)); g.add(step);
  const mat_ = still(u, [[box(0.42, 0.012, 0.2, 0.005, 0, 0, 0), 0x8a6236], [box(0.36, 0.014, 0.15, 0.005, 0, 0.001, 0), 0xb0844a]], 'doormat', { glow: 0.2, roughness: 1 });
  mat_.position.copy(L(0.76, gy(0) + 0.004, 0)); mat_.rotation.x = Math.atan(0.2); g.add(mat_);
  const tub = [[lathe([[0, 0], [0.05, 0], [0.072, 0.11], [0.082, 0.115], [0.078, 0.128], [0, 0.125]]), 0xb0603c]];
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt((i + 0.5) / 22); tub.push([ball(0.028, Math.cos(a) * r, 0.14 + 0.05 * (1 - r / 0.075) + 0.012 * rand(i, 1), Math.sin(a) * r, 1, 0.8, 1, 10), i % 2 ? 0x4f8a48 : 0x3c7040]); }
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + 1, r = 0.065 * Math.sqrt((i + 0.5) / 8); tub.push([ball(0.017, Math.cos(a) * r, 0.19 + 0.03 * (1 - r / 0.065), Math.sin(a) * r + 0.012, 1, 0.8, 1, 10), i % 2 ? 0xf2607a : 0xf8c23c]); }
  const t = still(u, tub, 'flower-tub'); t.position.copy(L(1.4, gy(0.08) - 0.005, 0.08)); g.add(t);
  return g;
}

// a rounded rod from a to b
const cap = (a, b, r, c) => {
  const d = V(...b).sub(V(...a)), g = new THREE.CapsuleGeometry(r, d.length(), 2, 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return [g, c];
};
const tones = [0xbd9265, 0xad8156, 0xcca376, 0xa0754c];
// locks hanging over an ellipsoid; keep(p) says where none may grow
function locks(list, c, r, n, len, th, keep, seed) {
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y);
    const p = [c[0] + Math.cos(a) * s * r[0], c[1] + y * r[1], c[2] + Math.sin(a) * s * r[2]];
    if (keep && !keep(p)) continue;
    list.push(cap(p, [c[0] + (p[0] - c[0]) * 1.1, Math.max(0.018, p[1] - len * (0.7 + 0.6 * rand(i, seed))), c[2] + (p[2] - c[2]) * 1.12], th, tones[i % 4]));
  }
}

// enormous, shaggy, sitting: head top about 0.58. `paw` is the leg it lifts (pivot at the shoulder), `head` turns
export function bigDog(u) {
  const g = group('big-dog');
  const fur = [[ball(0.125, 0, 0.14, -0.08, 1.05, 1.05, 1.1), tones[1]], [ball(0.11, 0, 0.26, 0.0, 1, 1.25, 0.95), tones[0]]];
  locks(fur, [0, 0.15, -0.08], [0.135, 0.13, 0.14], 125, 0.065, 0.015, null, 3);
  locks(fur, [0, 0.27, 0.005], [0.108, 0.13, 0.1], 130, 0.065, 0.0135, null, 5);
  for (const s of [-1, 1]) fur.push([ball(0.05, s * 0.12, 0.035, 0.05, 1, 0.75, 1.7), tones[0]]);
  const leg = (s) => {
    const list = [cap([0, 0, 0], [s * 0.01, -0.2, 0.05], 0.038, tones[0]), [ball(0.047, s * 0.012, -0.22, 0.078, 1, 0.72, 1.3), tones[2]]];
    for (let i = 0; i < 16; i++) { const k = i / 16, a = i * 2.4, x = Math.cos(a) * 0.036, z = Math.sin(a) * 0.036 + 0.05 * k; list.push(cap([x + s * 0.01 * k, -0.2 * k, z], [x * 1.2 + s * 0.01 * k, -0.2 * k - 0.045, z * 1.05], 0.012, tones[i % 4])); }
    for (const dx of [-0.018, 0.018]) list.push([tube([[s * 0.012 + dx, -0.21, 0.13], [s * 0.012 + dx, -0.235, 0.138]], 0.004), 0x5a3c28]);
    return list;
  };
  const legs = [-1, 1].map((s) => { const p = group(s > 0 ? 'dog-paw' : 'dog-leg', still(u, leg(s), 'dog-leg-fur', { glow: 0.24 })); p.position.set(s * 0.07 * u, 0.25 * u, 0.075 * u); g.add(p); return p; });
  // the cushion rolled up and strapped on its back
  const roll = [[G.cyl(0.062, 0.062, 0.33, 0, 0, 0, 0, 0, Math.PI / 2, 28), 0x3f6fb5]];
  for (const x of [-0.165, 0.165]) roll.push([ball(0.062, x, 0, 0, 0.25, 1, 1, 20), 0x2f5796], [G.torus(0.033, 0.006, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(x * 1.1, 0, 0), 0xf4ead2]);
  for (const x of [-0.08, 0.08]) roll.push([G.torus(0.064, 0.011, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(x, 0, 0), 0x6a3a26]);
  const cushion = group('cushion', still(u, roll, 'cushion-roll')); cushion.position.set(0, 0.34 * u, -0.13 * u); g.add(cushion);
  const body = still(u, [...fur, [G.torus(0.082, 0.014, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2 - 0.25).translate(0, 0.355, 0.04), 0xc8342c], [ball(0.022, 0, 0.318, 0.128, 1, 1, 0.6, 12), BRASS]], 'dog-body', { glow: 0.24 });
  g.add(body);
  const top = [[ball(0.1, 0, 0.035, 0, 1.08, 1, 0.98), tones[0]], [ball(0.052, 0, -0.012, 0.083, 1.2, 0.85, 1), tones[2]], [ball(0.028, 0, 0.012, 0.135, 1.3, 1, 1, 16), INK],
    [ball(0.02, 0, -0.064, 0.108, 1.1, 1.6, 0.5, 14), PINK]];
  for (const s of [-1, 1]) top.push([ball(0.019, s * 0.043, 0.045, 0.092, 1, 1.1, 0.8, 16), INK], [ball(0.0065, s * 0.043 + 0.006, 0.053, 0.108, 1, 1, 0.7, 8), WHITE],
    [tube([[s * 0.012, 0.092, 0.088], [s * 0.048, 0.09, 0.093], [s * 0.085, 0.052, 0.072]], 0.015), tones[2]]);
  locks(top, [0, 0.04, -0.005], [0.108, 0.104, 0.1], 155, 0.045, 0.0125, (p) => !(p[2] > 0.04 && p[1] < 0.12), 7);
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) top.push(cap([s * (0.085 + 0.012 * rand(i, 1)), 0.085 - i * 0.004, -0.05 + i * 0.008], [s * (0.128 + 0.018 * rand(i, 2)), -0.04 - 0.03 * rand(i, 4), -0.04 + i * 0.008], 0.018, tones[i % 2 ? 1 : 3]));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) top.push(cap([s * (0.015 + i * 0.01), -0.004, 0.125 - i * 0.01], [s * (0.045 + i * 0.02), -0.06 - i * 0.008, 0.115 - i * 0.015], 0.012, tones[2]));
  const head = group('dog-head', still(u, top, 'dog-head-fur', { glow: 0.24 })); head.position.set(0, 0.43 * u, 0.055 * u); head.rotation.order = 'YXZ'; g.add(head);
  return { g, head, paw: legs[1] };
}

// a straw hat: origin at the middle of the brim, crown up
export function strawHat(u) {
  const straw = 0xe8c471;
  return still(u, [[lathe([[0, -0.004], [0.165, -0.008], [0.172, 0.0], [0.165, 0.008], [0.1, 0.008], [0.095, 0.07], [0.078, 0.092], [0, 0.098]]), straw],
    [G.cyl(0.101, 0.102, 0.028, 0, 0.026, 0, 0, 0, 0, 40), 0x6a2c2c], [ring(0.14, 0.003, 0, 0.009, 0), 0xc99c4c], [ring(0.12, 0.003, 0, 0.009, 0), 0xc99c4c]], 'straw-hat', { glow: 0.25 });
}

// origin at the middle of the handle
export function suitcase(u) {
  const c = 0x8a4a28, list = [[box(0.19, 0.17, 0.085, 0.022, 0, -0.11, 0), c], [tube([[-0.04, -0.028, 0], [-0.032, 0.0, 0], [0.032, 0.0, 0], [0.04, -0.028, 0]], 0.009), 0x3c2016]];
  for (const x of [-0.055, 0.055]) list.push([box(0.022, 0.176, 0.092, 0.006, x, -0.11, 0), 0x4c2814], [box(0.03, 0.022, 0.012, 0.004, x, -0.07, 0.047), BRASS]);
  for (const x of [-0.087, 0.087]) for (const y of [-0.035, -0.185]) list.push([ball(0.016, x, y, 0.032, 1, 1, 1, 10), 0xc99a48]);
  return still(u, list, 'suitcase', { roughness: 0.55, glow: 0.22 });
}

export function cup(u) {
  return still(u, [[lathe([[0, -0.035], [0.028, -0.035], [0.036, 0.03], [0.031, 0.032], [0.026, 0.022], [0, 0.022]]), 0xf6f1e8], [G.torus(0.018, 0.006, Math.PI * 2, 0.042, 0, 0), 0xf6f1e8],
    [ball(0.028, 0, 0.022, 0, 1, 0.12, 1, 14), 0x6a3c20], [G.cyl(0.0335, 0.032, 0.012, 0, 0, 0, 0, 0, 0, 24), 0x2f7fc0]], 'cup', { glow: 0.35 });
}

// a towel wound round wet hair: hangs on the head group, round the head's middle (R radius, hc height)
export function turban(u, R, hc) {
  const c = 0x8fd6cc, s = 0xf6f4ee, list = [[ball(R * 1.1, 0, hc + R * 0.5, -R * 0.14, 1.04, 0.74, 1.0, 32), c]];
  list.push([G.torus(R * 0.98, R * 0.17, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2 - 0.38).translate(0, hc + R * 0.64, -R * 0.02), s]);
  list.push([tube([[-R * 0.8, hc + R * 0.85, R * 0.45], [-R * 0.1, hc + R * 1.3, R * 0.45], [R * 0.5, hc + R * 1.4, 0]], R * 0.17), c], [ball(R * 0.36, R * 0.42, hc + R * 1.38, -R * 0.2, 1.1, 0.9, 1, 20), c],
    [ball(R * 0.22, R * 0.65, hc + R * 1.55, -R * 0.2, 1, 1.2, 0.8, 14), s]);
  return still(u, list, 'turban', { glow: 0.25, roughness: 0.95 });
}

// the dressing gown: the long skirt (static, from the waist down) and collar and belt on the torso
export function gown(u, color, trim, L) {
  const skirt = still(u, [[lathe([[0, 0.02], [0.15, 0.025], [0.158, 0.045], [0.128, 0.19], [0.096, 0.34], [0.07, 0.37], [0, 0.37]]), color], [ring(0.153, 0.011, 0, 0.04, 0), trim]], 'gown-skirt', { roughness: 0.95 });
  skirt.scale.z = 0.84;
  const top = [[ring(0.085, 0.016, 0, L * 0.34, 0), trim], [ball(0.024, 0.02, L * 0.34, 0.085), trim],
    [tube([[0.018, L * 0.34, 0.088], [0.035, 0.02, 0.105], [0.045, -0.07, 0.115]], 0.011), trim], [tube([[0.015, L * 0.34, 0.088], [-0.005, 0, 0.108], [-0.012, -0.09, 0.12]], 0.011), trim]];
  for (const s of [-1, 1]) top.push([tube([[s * 0.045, L, 0.04], [s * 0.035, L * 0.72, 0.085], [-s * 0.008, L * 0.42, 0.083]], 0.016), trim]);
  return { skirt, torso: still(u, top, 'gown-collar', { roughness: 0.95 }) };
}

// two palms pressed together, fingers up; origin at their middle
export function palms(u, skin) {
  const list = [];
  for (const s of [-1, 1]) list.push([pillow(0.03, 0.095, 0.058, 0.8).translate(s * 0.0165, 0.012, 0), skin], [G.capsule(0.01, 0.032, s * 0.024, -0.004, 0.032, s * 0.3), skin]);
  return still(u, list, 'palms', { glow: 0.3 });
}
// a closed eye laid over one of the toy face's eyes (R head radius): skin, then a lid line
export function shutEye(u, R, hc, side, skin) {
  const x = side * 0.35, y = -0.02, z = Math.sqrt(1 - x * x - y * y), n = V(x, y, z / 0.95).normalize();
  const g = group('shut-eye', still(u, [[ball(R * 0.175, 0, 0, 0, 1, 1.15, 0.22, 20), skin], [tube([[-R * 0.14, -R * 0.005, R * 0.035], [0, -R * 0.06, R * 0.055], [R * 0.14, -R * 0.005, R * 0.035]], R * 0.028), INK]], 'lid', { glow: 0.28 }));
  g.position.set(x * R * u, (hc + y * R) * u, (z * 0.95 * R + 0.004) * u); g.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  return g;
}
