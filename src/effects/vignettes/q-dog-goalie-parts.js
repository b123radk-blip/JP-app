// Props of q-dog-goalie: the pitch with its goal line, the goal and net, the ball, the goalkeeper's gloves, band and legs.
import * as THREE from 'three';
import { still, pillow, ball, tube } from './toy-people-kit.js';

export const R = 0.08, COAT = 0xe0913f, CREAM = 0xfff0d6;
export const SLOPE = 0.26, ground = (z) => 0.082 - SLOPE * z;     // the pitch leans to the viewer, so its line shows
const WHITE = 0xfbfaf5;
export const GOAL = { x0: 0.6, x1: 1.44, top: 0.74, z: -0.03, back: -0.3 };

export function pitch(u) {
  const list = [], tilt = Math.atan(SLOPE);
  const slab = (w, h, d, x, z, c, up = 0) => list.push([pillow(w, h, d, 0.08).rotateX(tilt).translate(x, ground(z) - h / 2 + up, z), c]);
  for (let i = 0; i < 9; i++) slab(0.152, 0.035, 0.76, 0.224 + i * 0.147, 0, i % 2 ? 0x5cab3c : 0x6fbd48, i % 2 ? 0.0004 : 0);
  slab(1.27, 0.012, 0.05, 0.875, 0.015, WHITE, 0.006);                       // the goal line
  slab(0.014, 0.012, 0.3, 0.56, 0.17, WHITE, 0.006);
  list.push([ball(0.028, 0.52, ground(0.2), 0.2, 1, 0.14, 1), WHITE]);       // the penalty spot
  for (let i = 0; i < 110; i++) {
    const x = 0.18 + ((i * 0.7549) % 1) * 1.3, z = -0.33 + ((i * 0.5698) % 1) * 0.67;
    if (Math.abs(z - 0.015) > 0.05) list.push([new THREE.ConeGeometry(0.0055, 0.026, 5).translate(x, ground(z) + 0.01, z), i % 3 ? 0x4f9a33 : 0x86cc55]);
  }
  return still(u, list, 'pitch', { glow: 0.3 });
}
export function goal(u) {
  const { x0, x1, top, z, back } = GOAL, y = ground(z), h = y + top, yb = ground(back), hb = yb + top * 0.8;
  const post = (a, b, r = 0.022) => [tube([a, b], r, 4), WHITE];
  const list = [post([x0, y - 0.02, z], [x0, h, z]), post([x1, y - 0.02, z], [x1, h, z]), post([x0 - 0.022, h, z], [x1 + 0.022, h, z]), [ball(0.023, x0, h, z), WHITE], [ball(0.023, x1, h, z), WHITE],
    post([x0, h, z], [x0, hb, back], 0.009), post([x1, h, z], [x1, hb, back], 0.009), post([x0, yb, back], [x0, hb, back], 0.009), post([x1, yb, back], [x1, hb, back], 0.009), post([x0, hb, back], [x1, hb, back], 0.009)];
  const net = [], strand = (a, b) => net.push([tube([a, b], 0.0022, 1), 0xdfe6ee]);
  for (let i = 0; i <= 14; i++) { const x = x0 + ((x1 - x0) * i) / 14; strand([x, yb, back], [x, hb, back]); strand([x, hb, back], [x, h, z]); }
  for (let i = 0; i <= 10; i++) { const k = i / 10; strand([x0, yb + (hb - yb) * k, back], [x1, yb + (hb - yb) * k, back]); for (const x of [x0, x1]) strand([x, yb + (hb - yb) * k, back], [x, y + top * k, z]); }
  const g = new THREE.Group(); g.name = 'goal';
  g.add(still(u, list, 'frame', { glow: 0.45, roughness: 0.4 }), still(u, net, 'net', { glow: 0.4 }));
  return g;
}
export function football(u) {
  const list = [[new THREE.SphereGeometry(R, 36, 26), WHITE]], t = (1 + Math.sqrt(5)) / 2;
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  for (const [a, b] of [[1, t], [-1, t], [1, -t], [-1, -t]]) for (const v of [[0, a, b], [a, b, 0], [b, 0, a]]) {
    const n = new THREE.Vector3(...v).normalize();
    list.push([new THREE.CircleGeometry(R * 0.36, 5).applyQuaternion(q.setFromUnitVectors(up, n)).translate(n.x * R * 1.008, n.y * R * 1.008, n.z * R * 1.008), 0x1c2030]);
  }
  return still(u, list, 'football', { glow: 0.35, roughness: 0.5 });
}
// an orange keeper's glove: the palm faces -y, fingers toward +z
export function glove(u) {
  const list = [[pillow(0.09, 0.052, 0.082, 0.55), 0xff7a12], [pillow(0.07, 0.014, 0.06, 0.5).translate(0, -0.022, 0.004), WHITE], [new THREE.CylinderGeometry(0.031, 0.034, 0.032, 20).rotateX(Math.PI / 2).translate(0, 0, -0.048), 0x23252c]];
  for (let i = -1.5; i <= 1.5; i++) list.push([new THREE.CapsuleGeometry(0.0115, 0.028, 4, 10).rotateX(Math.PI / 2).translate(i * 0.022, 0, 0.046), 0xff7a12]);
  list.push([new THREE.CapsuleGeometry(0.013, 0.025, 4, 10).rotateX(Math.PI / 2).rotateY(0.8).translate(0.048, -0.004, 0.012), 0xff7a12]);
  const m = still(u, list, 'glove', { glow: 0.4 });
  m.geometry.scale(1.35, 1.35, 1.35); m.geometry.computeBoundingSphere(); return m;
}
// a headband for the dog, in its head's space (du = the dog's u)
export function band(du) {
  return still(du, [[new THREE.TorusGeometry(0.0905, 0.012, 10, 48).rotateX(Math.PI / 2 - 0.16).scale(1.07, 1, 0.99).translate(0, 0.074 + 0.04, 0.018), 0x1fae5a]], 'band', { glow: 0.35 });
}
// the dog's own four legs, free to stretch: two instanced meshes (bones and joints). set(i, a, b, r), then commit()
export function legs(u) {
  const make = (geo, n, name) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(COAT).multiplyScalar(0.3), roughness: 0.75 }), n);
    m.frustumCulled = false; m.name = name; return m;
  };
  const bone = make(new THREE.CylinderGeometry(0.8, 1, 1, 16, 1, true), 4, 'leg-bones'), joint = make(new THREE.SphereGeometry(1, 18, 12), 8, 'leg-joints');
  const coat = new THREE.Color(COAT), cream = new THREE.Color(CREAM);
  for (let i = 0; i < 4; i++) { bone.setColorAt(i, coat); joint.setColorAt(i * 2, coat); joint.setColorAt(i * 2 + 1, i < 2 ? coat : cream); }
  const g = new THREE.Group(); g.name = 'legs'; g.add(bone, joint);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return {
    group: g,
    set(i, a, b, r) {                                             // a, b in group units; i 0,1 front, 2,3 hind (cream paws)
      D.subVectors(b, a); const len = D.length();
      Q.setFromUnitVectors(Y, D.normalize());
      bone.setMatrixAt(i, M.compose(P.copy(a).lerp(b, 0.5), Q, S.set(r * u, len, r * u)));
      joint.setMatrixAt(i * 2, M.compose(a, Q, S.setScalar(r * u)));
      const paw = i < 2 ? 0.8 : 1.15;
      joint.setMatrixAt(i * 2 + 1, M.compose(b, Q.identity(), i < 2 ? S.setScalar(r * u * paw) : S.set(r * u * paw, r * u * 0.85, r * u * paw * 1.2)));
    },
    commit() { bone.instanceMatrix.needsUpdate = joint.instanceMatrix.needsUpdate = true; },
  };
}
