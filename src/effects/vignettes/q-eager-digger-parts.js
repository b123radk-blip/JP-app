// Props for q-eager-digger: a neat front garden (lawn, white fence, tulips, holes and heaps), the dog's working legs and
// mud, a big bone, a watering can, the potted tree, a butterfly and a rain cloud.
import * as THREE from 'three';
import { still, ball, lathe, tube, pillow } from './toy-people-kit.js';

export const SLOPE = 0.25;
export const gy = (z) => -SLOPE * z;
const r1 = (i, a = 0.7549) => (i * a) % 1;

export function lawn(u) {
  const g = new THREE.Group(); g.name = 'lawn';
  const top = still(u, [[pillow(1.38, 0.05, 0.74, 0.3).translate(0.82, -0.025, -0.08), 0x74ad42]], 'lawn-top', { glow: 0.2, roughness: 0.95 });
  const list = [];
  for (let i = 0; i < 150; i++) { const x = 0.16 + r1(i) * 1.32, z = -0.38 + r1(i, 0.5698) * 0.64, h = 0.012 + 0.01 * r1(i, 0.3137);
    list.push([new THREE.ConeGeometry(0.0045, h, 5).rotateZ((r1(i, 0.43) - 0.5) * 0.7).translate(x, h / 2 - 0.002, z), [0x93c858, 0x66a03a][i % 2]]); }
  g.add(top, still(u, list, 'tufts'));
  g.rotation.x = Math.atan(SLOPE);
  return g;
}
export function garden(u) {                      // white picket fence with a row of tulips before it
  const list = [];
  for (let i = 0; i < 19; i++) { const x = 0.36 + i * 0.06;
    list.push([pillow(0.03, 0.2, 0.014, 0.25).translate(x, 0.1, 0), 0xf6f3ea], [ball(0.015, x, 0.2, 0, 1, 0.8, 0.47, 10), 0xf6f3ea]); }
  for (const y of [0.06, 0.15]) list.push([pillow(1.11, 0.022, 0.012, 0.2).translate(0.9, y, -0.012), 0xe6e2d6]);
  for (let i = 0; i < 11; i++) { const x = 0.39 + i * 0.099, h = 0.1 + 0.015 * (i % 2), c = [0xe0413c, 0xf3b52c, 0xe86a9a][i % 3];
    list.push([tube([[x, 0, 0.05], [x + 0.004, h * 0.5, 0.052], [x, h, 0.05]], 0.0045, 8), 0x3f7e34]);
    list.push([lathe([[0, 0], [0.018, 0.006], [0.024, 0.022], [0.019, 0.042], [0.015, 0.038], [0.0, 0.026]], 1, 14).translate(x, h - 0.004, 0.05), c]);
    for (const s of [-1, 1]) list.push([ball(0.03, x + s * 0.016, 0.03, 0.053, 0.28, 1.2, 0.22, 10).translate(0, 0, 0), 0x4f9440]); }
  return still(u, list, 'fence-tulips', { glow: 0.3 });
}
export function hole(u, list, x, z, s = 1) {     // a dark opening with a crumbly rim, pushed onto a list in plan units
  const y = gy(z);
  list.push([ball(0.085 * s, x, y + 0.003, z, 1, 0.1, 0.62, 24), 0x2e1a10]);
  for (let i = 0; i < 18; i++) { const a = i * 0.349; list.push([ball(0.016 + 0.006 * r1(i), x + Math.cos(a) * 0.09 * s, y + 0.007, z + Math.sin(a) * 0.058 * s, 1, 0.7, 1, 8), [0x7a5030, 0x66401f][i % 2]]); }
}
export function heap(u, list, x, z, s = 1) {     // a neat cone of earth
  const y = gy(z);
  list.push([lathe([[0.085 * s, 0], [0.06 * s, 0.035 * s], [0.03 * s, 0.068 * s], [0.008 * s, 0.082 * s], [0, 0.083 * s]], 0.8, 24).translate(x, y - 0.004, z), 0x74492a]);
  for (let i = 0; i < 22; i++) { const h = r1(i, 0.5698), a = i * 2.4, R = 0.085 * s * (1 - h * 0.9);
    list.push([ball(0.012 + 0.005 * r1(i), x + Math.cos(a) * R, y + h * 0.07 * s, z + Math.sin(a) * R * 0.8, 1, 0.8, 1, 8), [0x86582f, 0x5e3a1e][i % 2]]); }
}
export const earth = (u, list, name) => still(u, list, name, { glow: 0.25, roughness: 0.95 });

export function dogLegs(u, coat, paw) {          // four limbs and paws the scene places itself, in the dog's own frame
  const m = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, roughness: 0.8 });
  const limbs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.026 * u, 0.033 * u, u, 14, 1, true).translate(0, u / 2, 0), m(coat), 4);
  const paws = new THREE.InstancedMesh(new THREE.SphereGeometry(0.033 * u, 18, 12).scale(1, 0.72, 1.3), m(paw), 4);
  const joints = new THREE.InstancedMesh(new THREE.SphereGeometry(0.033 * u, 14, 10), limbs.material, 4);
  limbs.name = 'dig-legs'; paws.name = 'dig-paws'; joints.name = 'dig-hips';
  for (const o of [limbs, paws, joints]) o.frustumCulled = false;
  const Y = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), mx = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), s = new THREE.Vector3();
  const set = (i, hip, foot) => {
    a.set(...hip).multiplyScalar(u); b.set(...foot).multiplyScalar(u); d.subVectors(b, a); const len = d.length();
    q.setFromUnitVectors(Y, d.normalize()); limbs.setMatrixAt(i, mx.compose(a, q, s.set(1, len / u, 1)));
    joints.setMatrixAt(i, mx.compose(a, q0, one)); paws.setMatrixAt(i, mx.compose(b, q0, one));
    limbs.instanceMatrix.needsUpdate = joints.instanceMatrix.needsUpdate = paws.instanceMatrix.needsUpdate = true;
  };
  return { meshes: [limbs, paws, joints], set };
}
export function mud(u) {                         // splashes on the dog's head (its frame: skull middle at y .074, z .018)
  const C = 0x5a3820, on = (x, y, z, r, sx = 1.2, sy = 0.8) => [ball(r, x, y, z, sx, sy, 0.5, 10), C];
  return still(u, [on(-0.058, 0.163, 0.024, 0.017), on(0.06, 0.168, 0.022, 0.014), on(-0.045, 0.14, 0.064, 0.012), on(0.052, 0.042, 0.095, 0.022),
    on(-0.07, 0.05, 0.072, 0.017), on(0.012, 0.046, 0.132, 0.015, 1.5, 0.7), on(-0.028, 0.142, 0.082, 0.01)], 'dog-mud', { glow: 0.2 });
}
export function bone(u) {                        // origin where the hand holds it, the bone across the fist along x
  const c = 0xfff4dc, list = [[tube([[-0.05, 0, 0], [0.03, 0.002, 0], [0.11, 0, 0]], 0.0125, 16), c]];
  for (const x of [-0.055, 0.115]) for (const s of [-1, 1]) list.push([ball(0.0215, x, s * 0.0155, 0, 1, 1, 0.9, 18), c]);
  return still(u, list, 'bone', { glow: 0.3, roughness: 0.6 });
}
export function wateringCan(u) {
  const C = 0x3f8f86;
  return still(u, [[lathe([[0, 0], [0.062, 0], [0.066, 0.01], [0.062, 0.105], [0.052, 0.112], [0, 0.106]]), C], [tube([[-0.055, 0.03, 0], [-0.1, 0.075, 0], [-0.14, 0.13, 0]], 0.012, 12), C],
    [lathe([[0.01, 0], [0.028, 0.018], [0.024, 0.022], [0, 0.022]], 1, 20).rotateZ(0.8).translate(-0.14, 0.13, 0), 0xd9b24a], [tube([[0.04, 0.105, 0], [0.085, 0.14, 0], [0.1, 0.09, 0], [0.062, 0.03, 0]], 0.008, 24), C], [new THREE.TorusGeometry(0.064, 0.005, 6, 30).rotateX(Math.PI / 2).translate(0, 0.075, 0), 0xd9b24a]], 'can', { roughness: 0.4 });
}
export function sapling(u) {                     // a small potted tree; origin at the pot's foot
  const list = [[lathe([[0, 0], [0.05, 0], [0.07, 0.085], [0.079, 0.087], [0.079, 0.108], [0.066, 0.108], [0.062, 0.096], [0, 0.094]]), 0xc4673c],
    [ball(0.062, 0, 0.096, 0, 1, 0.22, 1, 16), 0x4a3020], [tube([[0, 0.09, 0], [0.006, 0.17, 0], [0, 0.25, 0]], 0.0095, 12), 0x7a5030], [ball(0.06, 0, 0.3, 0, 1, 1, 1, 20), 0x4f8f3a]];
  for (let i = 0; i < 70; i++) { const y = 1 - 2 * ((i + 0.5) / 70), a = i * 2.4, R = Math.sqrt(1 - y * y);
    list.push([ball(0.025, Math.cos(a) * R * 0.078, 0.3 + y * 0.072, Math.sin(a) * R * 0.078, 1, 0.8, 0.8, 8), [0x5fa844, 0x4f9038, 0x79bc50][i % 3]]); }
  for (let i = 0; i < 6; i++) list.push([ball(0.012, Math.cos(i * 1.05) * 0.07, 0.3 + 0.04 * Math.sin(i * 2.1), Math.sin(i * 1.05) * 0.07 + 0.02, 1, 1, 1, 8), 0xd8343a]);
  return still(u, list, 'sapling', { glow: 0.3 });
}
export function butterfly(u) {
  const g = new THREE.Group(); g.name = 'butterfly'; g.userData.flies = true;
  const wing = (s) => { const w = still(u, [[ball(0.04, s * 0.034, 0.012, 0, 1, 0.9, 0.12, 18), 0x3fb8ff], [ball(0.027, s * 0.026, -0.027, 0, 1, 0.9, 0.14, 14), 0x2a7fe8],
    [ball(0.012, s * 0.048, 0.02, 0.004, 1, 1, 0.3, 8), 0xffffff]], 'wing', { glow: 0.45 }); g.add(w); return w; };
  const wings = [wing(-1), wing(1)];
  g.add(still(u, [[ball(0.008, 0, 0, 0, 1, 3.4, 1, 10), 0x2a1a10], [tube([[0, 0.02, 0], [-0.016, 0.052, 0]], 0.0022, 4), 0x2a1a10], [tube([[0, 0.02, 0], [0.016, 0.052, 0]], 0.0022, 4), 0x2a1a10]], 'bfly-body'));
  return { g, flap(k) { wings[0].rotation.y = -k; wings[1].rotation.y = k; } };
}
export function cloud(u) {
  const list = [];
  for (const [x, y, r] of [[-0.16, 0, 0.07], [-0.07, 0.035, 0.095], [0.05, 0.025, 0.105], [0.15, 0, 0.075], [0, -0.01, 0.09]]) list.push([ball(r, x, y, 0, 1, 0.8, 0.7, 24), 0xb9c3d4]);
  return still(u, list, 'cloud', { glow: 0.35, roughness: 1 });
}
