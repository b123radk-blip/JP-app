// The bones of the realistic hand (real-hand.js): joints, poses and the holds that are worked out for a given thing.
// Hand frame (right hand): wrist at 0, fingers +y, palm +z, thumb +x; the hand is 1 long. A pose is 17 numbers:
// index, middle, ring, little finger: three bends each (knuckle, middle, tip, radians); then spread, and the thumb's
// opposition (swings in front of the palm), adduction (toward the index finger), and its two bends.
import * as THREE from 'three';
import { limitPose } from './real-hand-limits.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), F4 = ['index', 'middle', 'ring', 'pinky'], SEG = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
const T4 = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'];
const f3 = (a, b, c) => [a, b, c], all = (i, m, r, p, s, t) => [...i, ...m, ...r, ...p, s, ...t];
export const HAND_POSES = {
  relaxed: all(f3(0.28, 0.42, 0.22), f3(0.36, 0.5, 0.26), f3(0.42, 0.55, 0.28), f3(0.46, 0.55, 0.28), 0.1, [0.25, 0.12, 0.15, 0.2]),
  open: all(f3(0.02, 0.06, 0.03), f3(0, 0.05, 0.03), f3(0.02, 0.06, 0.03), f3(0.04, 0.08, 0.04), 1, [-0.15, -0.1, 0, 0]),
  flat: all(f3(0.02, 0.05, 0.02), f3(0.02, 0.05, 0.02), f3(0.02, 0.05, 0.02), f3(0.02, 0.05, 0.02), 0, [-0.35, 0.3, 0.05, 0.05]),
  rest: all(f3(0.18, 0.3, 0.14), f3(0.2, 0.34, 0.16), f3(0.2, 0.34, 0.16), f3(0.16, 0.32, 0.16), 0.35, [-0.3, 0.12, 0.1, 0.12]),       // lying on a table, palm down
  fist: all(f3(1.5, 1.75, 0.95), f3(1.52, 1.78, 0.95), f3(1.5, 1.78, 0.95), f3(1.48, 1.72, 0.95), -0.15, [0.75, 0.35, 0.75, 0.85]),
  point: all(f3(0.04, 0.08, 0.04), f3(1.42, 1.72, 0.9), f3(1.46, 1.75, 0.9), f3(1.46, 1.7, 0.9), 0, [0.72, 0.36, 0.7, 0.75]),
  thumb: all(f3(1.5, 1.75, 0.95), f3(1.52, 1.78, 0.95), f3(1.5, 1.78, 0.95), f3(1.48, 1.72, 0.95), -0.15, [-0.35, 0.1, -0.1, -0.15]),
};

// rest: { jointName: [x, y, z] } of the right hand. mirror: -1 for a left hand (everything is worked out as a right hand).
export function skeleton(rest) {
  const J = Object.fromEntries(Object.entries(rest).map(([k, p]) => [k, V(...p)])), names = Object.keys(J), Z = V(0, 0, 1), Y = V(0, 1, 0);
  const M = Object.fromEntries(names.map((n) => [n, new THREE.Matrix4()])), q = new THREE.Quaternion(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), S = new THREE.Matrix4();
  const fingers = F4.map((f) => { const j = SEG.map((s) => `${f}-finger-${s}`), d = J[j[3]].clone().sub(J[j[0]]).normalize(); return { j, axis: V().crossVectors(d, Z).normalize() }; });
  const d3 = J[T4[3]].clone().sub(J[T4[2]]).normalize(), pad = J['index-finger-phalanx-proximal'].clone().sub(J[T4[2]]); pad.addScaledVector(d3, -pad.dot(d3)).normalize().lerp(Z, 0.35); pad.addScaledVector(d3, -pad.dot(d3)).normalize();
  const tAxis = V().crossVectors(d3, pad).normalize(), tLen = J[T4[1]].clone().sub(J[T4[0]]).normalize();
  const turn = (out, parent, at, axis, a) => { R.makeRotationFromQuaternion(q.setFromAxisAngle(axis, a)); T.makeTranslation(at.x, at.y, at.z); S.makeTranslation(-at.x, -at.y, -at.z); return out.copy(parent).multiply(T).multiply(R).multiply(S); };
  const I = new THREE.Matrix4(), tmp = new THREE.Matrix4();
  function set(p) {                                              // pose -> how every joint has moved from rest
    for (const n of names) M[n].identity();
    fingers.forEach(({ j, axis }, i) => {
      const side = -(i - 1.15) * 0.075 * p[12] * (1 - Math.min(1, Math.abs(p[3 * i]) / 1.6));
      turn(tmp, I, J[j[0]], Z, side - 0.05 * Math.min(1, Math.max(0, p[3 * i])) * (i - 1.2) * -1.6);      // bent fingers close toward the middle of the wrist
      turn(M[j[0]], tmp, J[j[0]], axis, p[3 * i]); turn(M[j[1]], M[j[0]], J[j[1]], axis, p[3 * i + 1]); turn(M[j[2]], M[j[1]], J[j[2]], axis, p[3 * i + 2]); M[j[3]].copy(M[j[2]]);
    });
    const [opp, add, b1, b2] = p.slice(13), base = J[T4[0]];
    turn(M[T4[0]], I, base, Y, -opp); turn(M[T4[0]], M[T4[0]], base, Z, add); turn(M[T4[0]], M[T4[0]], base, tLen, -0.55 * opp);
    turn(M[T4[1]], M[T4[0]], J[T4[1]], tAxis, b1); turn(M[T4[2]], M[T4[1]], J[T4[2]], tAxis, b2); M[T4[3]].copy(M[T4[2]]);
    return M;
  }
  // points on the skin: the pads of the fingertips, the middle of the palm
  const PAD = { thumb: J[T4[3]].clone().addScaledVector(pad, 0.036).addScaledVector(d3, -0.03) }; F4.forEach((f) => { PAD[f] = J[`${f}-finger-tip`].clone().add(V(0, -0.025, 0.033)); });
  const at = (n, out = V()) => out.copy(PAD[n]).applyMatrix4(M[n === 'thumb' ? T4[3] : `${n}-finger-tip`]);
  const jointAt = (n, out = V()) => out.copy(J[n]).applyMatrix4(M[n]);
  // walks some of the pose's numbers downhill until cost() is smallest
  // (tried from several thumb positions: one start can end in a dead end)
  function solve(p, free, cost) {
    let top = null, least = Infinity;
    for (const o of [0.5, 1, 1.5]) for (const d of [-0.5, 0, 0.5]) { const q0 = p.slice(); q0[13] = o; q0[14] = d; for (const [k, lo, hi] of free) q0[k] = Math.min(hi, Math.max(lo, q0[k])); const c = cost(walk(q0, free, cost)); if (c < least) { least = c; top = q0; } }
    return top;
  }
  function walk(p, free, cost) {
    let best = cost(p), step = 0.24;
    while (step > 0.004) { let better = false; for (const [k, lo, hi] of free) for (const s of [step, -step]) { const was = p[k]; p[k] = Math.min(hi, Math.max(lo, was + s)); const c = cost(p); if (c < best - 1e-7) { best = c; better = true; } else p[k] = was; } if (!better) step /= 2; }
    return p;
  }
  const a = V(), b = V(), c = V();
  // the thumb laid across the outside of the bent fingers, its pad on the middle finger's (or index finger's) middle bone
  const cross = (p, f = 'middle') => solve(p.slice(), [[13, 0.2, 1.7], [14, -0.9, 0.9], [15, -0.1, 0.95], [16, -0.1, 1.3]], (x) => {
    set(x); const j = fingers[F4.indexOf(f)].j; jointAt(j[1], a); jointAt(j[2], b); a.lerp(b, 0.6); a.z += 0.045; at('thumb', c); let bad = c.distanceToSquared(a) * 30;
    for (const [m, n, k] of [[T4[1], T4[2], 0], [T4[1], T4[2], 0.5], [T4[2], T4[3], 0], [T4[2], T4[3], 0.6]]) { jointAt(m, a).lerp(jointAt(n, b), k); for (const g of [0, 1]) for (const e of [1, 2, 3]) { jointAt(fingers[g].j[e], b); jointAt(fingers[g].j[e - 1], c); if (g || f === 'middle') for (const h of [0, 0.5]) bad += 12 * Math.max(0, 0.092 - V().lerpVectors(b, c, h).distanceTo(a)) ** 2; } }
    return bad + 0.004 * (x[15] ** 2 + x[16] ** 2); });
  const memo = new Map(), keep = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
  // thumb and index pads `gap` apart (hand lengths), the other fingers loosely curled behind
  const pinch = (gap = 0) => keep(`p${gap.toFixed(3)}`, () => {
    const p = all(f3(0.75, 0.8, 0.35), f3(0.85, 0.85, 0.4), f3(0.95, 0.95, 0.45), f3(1.0, 0.95, 0.45), 0.1, [0.75, 0.2, 0.2, 0.3]);
    return solve(p, [[0, 0.3, 1.2], [1, 0.3, 1.2], [2, 0.05, 0.6], [13, 0.1, 1.4], [14, -0.3, 0.7], [15, -0.1, 0.8], [16, -0.1, 0.9]], (x) => {
      set(x); at('thumb', a); at('index', b); const d = a.distanceTo(b); a.add(b).multiplyScalar(0.5);
      return (d - gap) ** 2 * 60 + (a.x - 0.14) ** 2 + (a.y - 0.68) ** 2 * 0.6 + 0.02 * ((x[15] - 0.25) ** 2 + (x[16] - 0.3) ** 2 + (x[2] - 0.3) ** 2 + (x[0] - x[1]) ** 2 * 0.5); });
  });
  // the whole hand round a bar of radius r (hand lengths) lying across the palm; its middle is gripAt(r)
  const gripAt = (r, out = V()) => out.set(-0.03, 0.44 + 0.1 * Math.min(1, r / 0.2), 0.075 + r);
  const grip = (r = 0.1) => keep(`g${r.toFixed(3)}`, () => {
    const p = HAND_POSES.flat.slice(), m = gripAt(r), gap = (n) => { jointAt(n, a); return Math.hypot(a.y - m.y, a.z - m.z); }; p[12] = 0;
    // each finger closes evenly until a bone touches the bar, then its outer joints go on alone
    fingers.forEach(({ j }, i) => {
      const touch = (from) => { set(p); let near = 9; for (let k = from; k < 3; k++) { jointAt(j[k], b); jointAt(j[k + 1], c); for (let s = k ? 0.1 : 0.45; s <= 1; s += 0.15) near = Math.min(near, Math.hypot(b.y + (c.y - b.y) * s - m.y, b.z + (c.z - b.z) * s - m.z)); } return near < r + 0.042; };
      [[0.8, 1, 0.6], [0, 1, 0.6], [0, 0, 1]].forEach((way, from) => { for (let x = 0; x < 60; x++) { const was = p.slice(3 * i, 3 * i + 3); way.forEach((w, k) => { p[3 * i + k] = Math.min([1.5, 1.8, 1.1][k], (x || from ? p[3 * i + k] : 0) + w * 0.03); }); limitPose(p); if (touch(from)) { was.forEach((w, k) => { p[3 * i + k] = w; }); break; } } });
    });
    return solve(p, [[13, 0.1, 1.5], [14, -0.4, 0.7], [15, -0.1, 0.9], [16, -0.1, 1]], (x) => { set(x); const t = gap(T4[3]) - r - 0.05, d = gap(T4[2]) - r - 0.055; jointAt(T4[3], a); return t * t * 30 + d * d * 20 + 0.3 * (a.x - 0.05) ** 2 + 0.1 * Math.min(0, a.z - m.z - 0.3 * r) ** 2 + 0.02 * (x[15] ** 2 + x[16] ** 2); });
  });
  const named = (n) => (n === 'fist' ? keep(n, () => cross(HAND_POSES.fist)) : n === 'point' ? keep(n, () => cross(HAND_POSES.point)) : HAND_POSES[n] ?? HAND_POSES.relaxed);
  return { set, M, J, names, at, jointAt, pinch, grip, gripAt, named };
}
export const mixPose = (a, b, k, out = []) => { for (let i = 0; i < 17; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; };
