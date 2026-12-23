// Shared parts of the three "people near to us" scenes (妹, 奥さん, あなた): placing hands in scene coordinates, plank
// floors, a door frame, books, hair buns, puffed cheeks.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

// a toy person drawn `s` times its size
export function person(u, opts, s = 1) { const t = toy(u, opts); t.group.scale.setScalar(s); t.size = s; return t; }
// a scene point -> the person's own frame, and back
export function own(t, p) { t.group.updateMatrix(); return p.clone().applyMatrix4(t.group.matrix.clone().invert()); }
export function armTo(t, side, p, k = 1) { if (k > 0.001) t.arm(side, own(t, p), k); }
export function handAt(t, side) { const p = t.handPos(side); t.group.updateMatrix(); return p.applyMatrix4(t.group.matrix); }

// boards running to the back, leaning a little toward the viewer
export function floor(u, { x0 = 0.3, x1 = 1.4, color = 0xa9713f, n = 8, d = 0.56 } = {}) {
  const g = new THREE.Group(); g.name = 'floor';
  const w = (x1 - x0) / n, a = [], b = [];
  for (let i = 0; i < n; i++) (i % 2 ? a : b).push(rbox(w - 0.004, 0.04, d, 0.006).translate(x0 + w * (i + 0.5), -0.02, 0));
  g.add(solid(u, mat.wood(u, color, { along: 'z' }), 'boards-a', ...a), solid(u, mat.wood(u, new THREE.Color(color).multiplyScalar(0.84).getHex(), { along: 'z' }), 'boards-b', ...b));
  g.rotation.x = 0.17;
  return g;
}
// a thick closed book: two boards, a round spine toward the viewer, cream page edges
export function book(u, cover, w = 0.17, h = 0.05) {
  const d = 0.12;
  return still(u, [
    [rbox(w, 0.01, d, 0.004).translate(0, h - 0.005, 0), cover], [rbox(w, 0.01, d, 0.004).translate(0, 0.005, 0), cover],
    [rbox(w, h, 0.016, 0.007).translate(0, h / 2, d / 2 - 0.008), cover],
    [rbox(w - 0.012, h - 0.018, d - 0.022, 0.003).translate(0, h / 2, -0.004), 0xf6ecd2],
    [rbox(w * 0.45, 0.006, 0.004, 0.002).translate(0, h * 0.62, d / 2 + 0.001), 0xf0c65a],
    [rbox(w * 0.3, 0.005, 0.004, 0.002).translate(0, h * 0.38, d / 2 + 0.001), 0xf0c65a],
  ], 'book', { glow: 0.25 });
}
// two round buns on top of a toy's head, each with a ribbon
export function buns(u, t, hair, ribbon) {
  const R = t.dims.headR / u, y = t.dims.headY / u, list = [];
  for (const s of [-1, 1]) list.push([ball(R * 0.36, s * R * 0.72, y + R * 0.86, -R * 0.05), hair], [G.torus(R * 0.27, R * 0.08, Math.PI * 2, s * R * 0.58, y + R * 0.7, -R * 0.02, 0).rotateX(0), ribbon]);
  t.head.add(still(u, list, 'buns'));
}
// cheeks that can be puffed up: call .set(k)
export function cheeks(u, t, color = 0xf2a08c) {
  const R = t.dims.headR / u, y = t.dims.headY / u, g = [];
  for (const s of [-1, 1]) {
    const m = still(u, [[ball(R * 0.27, 0, 0, 0, 1, 0.85, 0.75), color]], 'cheek', { glow: 0.4 });
    m.position.set(s * R * 0.6 * u, (y - R * 0.36) * u, R * 0.74 * u); t.head.add(m); g.push(m);
  }
  return { set(k) { for (const m of g) { m.visible = k > 0.02; m.scale.setScalar(0.3 + 0.8 * k); } } };
}
// an open hand with fingers, laid over a toy's mitten when a gesture must be read: .set(pos, fingers, palm, k, mirror)
export function openHand(u, color = 0xf6c9a6) {
  const list = [[pillow(0.066, 0.028, 0.064, 0.6), color]];
  [-0.024, -0.008, 0.008, 0.024].forEach((x, i) => list.push([G.capsule(0.0085, [0.03, 0.042, 0.044, 0.035][i], 0, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0, [0.046, 0.053, 0.054, 0.048][i]), color]));
  list.push([G.capsule(0.0105, 0.033, 0, 0, 0, 0).rotateX(Math.PI / 2).rotateY(0.75).translate(0.043, 0, 0.012), color]);
  const m = still(u, list, 'open-hand', { glow: 0.42 }), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), b = new THREE.Matrix4();
  m.set = (pos, fingers, palm, k = 1, size = 1) => {
    z.set(...fingers).normalize(); y.set(...palm).addScaledVector(z, -y.dot(z)).normalize(); x.crossVectors(y, z);
    m.quaternion.setFromRotationMatrix(b.makeBasis(x, y, z)); m.position.copy(pos); m.scale.setScalar(size * Math.min(1, k)); m.visible = k > 0.05;
  };
  return m;
}
export { still, pillow, ball, tube, mat, solid, rbox, G };
