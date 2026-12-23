// Shared by the four "starting and ending" words (さあ じゃ では それでは): a leaning floor, plan-space props, a keyframed walk
// and the big gestures (reach, point, bow). Props are built in plan coordinates [x from the word, y, z] in u.
import * as THREE from 'three';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { lerp, rand } from './timeline.js';

export const SL = 0.16, FRONT = 0.3;
export const floorY = (z) => SL * (FRONT - z);                     // the floor leans toward the viewer
export const sm = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
const Y = new THREE.Vector3(0, 1, 0);

export const box = (w, h, d, x, y, z, colour, e = 0.12) => [pillow(w, h, d, e).translate(x, y, z), colour];
export const stick = (pts, r, colour, seg = 20) => [tube(pts, r, seg), colour];
export const orb = (r, x, y, z, colour, sx = 1, sy = 1, sz = 1) => [ball(r, x, y, z, sx, sy, sz), colour];
// one static mesh in plan space
export function prop(u, L, list, name, opts) { const m = still(u, list, name, opts); m.position.copy(L(0, 0, 0)); return m; }
// floor slab x0..x1, z zb..FRONT; seams: thin darker strips lying on it
export function floor(x0, x1, zb, colour, seam, n = 0, th = 0.03) {
  const a = Math.atan(SL), d = (FRONT - zb) / Math.cos(a), zc = (FRONT + zb) / 2, w = x1 - x0;
  const list = [[pillow(w, th, d, 0.06).translate(0, -th / 2, 0).rotateX(a).translate((x0 + x1) / 2, floorY(zc), zc), colour]];
  for (let i = 1; i < n; i++) list.push([pillow(0.006, 0.004, d * 0.99, 0.2).rotateX(a).translate(x0 + (w * i) / n, floorY(zc) + 0.0005, zc), seam]);
  return list;
}

// keys [[time, x, z, facing]] -> where somebody is, how far they have walked and how much their legs move
export function track(v, keys) {
  let d = 0, prev = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], len = Math.hypot(k[1] - prev[1], k[2] - prev[2]);
    if (v < k[0]) {
      const f = sm(prev[0], k[0], v);
      return { x: lerp(prev[1], k[1], f), z: lerp(prev[2], k[2], f), ry: lerp(prev[3], k[3], f), d: d + len * f,
        m: len > 0.03 ? Math.min(1, 1.5 * Math.sin((Math.PI * (v - prev[0])) / (k[0] - prev[0]))) : 0 };
    }
    d += len; prev = k;
  }
  return { x: prev[1], z: prev[2], ry: prev[3], d, m: 0 };
}
export function place(t, u, L, p, lift = 0) { t.group.position.copy(L(p.x, floorY(p.z) + lift, p.z)); t.group.rotation.set(0, p.ry, 0); }
// a point of the scene group (Vector3) -> the person's own frame
export const local = (t, pos) => pos.clone().sub(t.group.position).applyAxisAngle(Y, -t.group.rotation.y);
export const reachTo = (t, side, pos, k = 1) => { if (k > 0.001) t.arm(side, local(t, pos), k); };
// a straight arm along a direction given in scene axes
export function point(t, u, side, dir, k = 1, long = 1) {
  if (k <= 0.001) return;
  const s = side === 'L' ? 1 : -1, d = new THREE.Vector3(...dir).normalize().applyAxisAngle(Y, -t.group.rotation.y);
  t.arm(side, d.multiplyScalar(t.dims.armLength * long).add(new THREE.Vector3(s * 0.08 * u, t.dims.neck - 0.045 * u, 0)), k);
}
// the middle of a palm, in the scene group
export const handAt = (t, side) => t.handPos(side).applyAxisAngle(Y, t.group.rotation.y).add(t.group.position);

// a leather case or bag, its handle's top at the origin, hanging down
export function bag(u, colour, w = 0.17, h = 0.12) {
  return still(u, [box(w, h, 0.055, 0, -h / 2 - 0.035, 0, colour, 0.18), box(w * 1.02, 0.012, 0.058, 0, -0.035 - h * 0.28, 0, 0x2a1b14),
    stick([[-w * 0.2, -0.038, 0], [-w * 0.13, -0.002, 0], [w * 0.13, -0.002, 0], [w * 0.2, -0.038, 0]], 0.007, 0x2a1b14),
    orb(0.009, 0, -0.035 - h * 0.28, 0.03, 0xd9b45a)], 'bag', { glow: 0.3, roughness: 0.5 });
}
export const jitter = (i, k, a) => (rand(i, k) - 0.5) * 2 * a;
