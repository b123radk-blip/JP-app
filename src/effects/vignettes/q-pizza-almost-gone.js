// ほとんど almost (w1522050): a ten-slice pizza steams on a floury board under a low lamp. Four different hands take slices,
// cheese stretching and snapping: three slowly (0.4-2.9 s), six quickly (to 4.9 s). One narrow slice with a basil leaf is left.
// All four hands come back round it (5.0-5.8), and draw away one after another (6.0-7.2). The big empty board holds to 9.2,
// then the pizza fades back in. Loop 10 s.
import * as THREE from 'three';
import { acts, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { steam, glow, fader } from './scene-kit.js';
import { slice, board, table, lamp, R, SLICE } from './q-pizza-almost-gone-parts.js';
const LOOP = 10, TILT = 0.72, DEG = Math.PI / 180;
const smooth = (x) => x * x * (3 - 2 * x), seg = (v, a, b) => smooth(between(v, a, b));
const HANDS = [
  { side: 'R', skin: 'light', sleeve: 0x2f5578, cuff: 0xf2f2ee, from: 0 },
  { side: 'L', skin: 'deep', sleeve: 0x9a3a2c, from: 55 },
  { side: 'R', skin: 'tan', sleeve: 0x4a6a3a, from: 120, bangle: true },
  { side: 'L', skin: 'warm', sleeve: 0xb9b4aa, cuff: 0x8d877c, from: 138 }
];
// [hand, slice, time of the grab, time to carry it away]
const TAKES = [[0, 3, 0.9, 0.75], [1, 5, 1.65, 0.75], [3, 7, 2.4, 0.75], [0, 2, 2.9, 0.55], [1, 4, 3.1, 0.55], [2, 6, 3.2, 0.55], [3, 9, 3.75, 0.55], [0, 1, 4.05, 0.55], [2, 8, 4.5, 0.55]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const top = new THREE.Group(); top.name = 'top'; top.position.copy(L(0.82, 0.45, 0)); top.rotation.x = TILT; group.add(top);
  top.add(table(u), board(u));
  const slices = Array.from({ length: 10 }, (_, i) => slice(u, i)); slices.forEach((s) => { s.position.y = 0.004 * u; top.add(s); });
  const Q = new THREE.Quaternion().setFromEuler(top.rotation);
  const P = (x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(u).applyQuaternion(Q).add(top.position);   // board point (u) -> group
  const D = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(Q).normalize();
  const hands = HANDS.map((o) => { const h = realHand(u, { side: o.side, size: 0.29, skin: o.skin, sleeve: o.sleeve, cuff: o.cuff, arm: o.from > 90 ? 0.24 : 0.34 }); group.add(h.group); return { h, o, fade: fader(h.group) }; });
  const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.042 * u, 0.008 * u, 10, 32), new THREE.MeshStandardMaterial({ color: 0xe0b050, roughness: 0.25, metalness: 0.55, emissive: 0x33220a, transparent: true })); bangle.name = 'bracelet'; group.add(bangle);

  // cheese threads: three per take, eight beads of string each
  const N = TAKES.length * 3 * 8, cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const thread = new THREE.InstancedMesh(cyl, new THREE.MeshStandardMaterial({ color: 0xf8e2a0, roughness: 0.35, emissive: 0x2a2008 }), N); thread.name = 'cheese-threads'; thread.frustumCulled = false; group.add(thread);
  const steamy = steam(u, { w: 0.55, h: 0.36, n: 4 }); steamy.position.copy(P(0, 0.06, -0.08)); group.add(steamy);
  const shade = lamp(u); shade.position.copy(L(1.16, 0.95, -0.3)); shade.rotation.z = -0.25; group.add(shade);
  const halo = glow(u, { color: 0xffc680, w: 0.6 }); halo.position.copy(L(1.14, 0.9, -0.32)); group.add(halo);

  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), mid = new THREE.Vector3(), dir = new THREE.Vector3(), up = D(0, 1, 0);
  const rimOf = (i) => { const a = -Math.PI / 2 + i * SLICE; return [Math.cos(a) * (R - 0.02), 0.04, -Math.sin(a) * (R - 0.02)]; };
  // where a hand is, given its pinch point and the angle it comes from
  const place = (H, at, from, pose, alpha, dip = 0.3) => {
    const c = Math.cos(from * DEG), s = Math.sin(from * DEG), fingers = D(-c, -dip, s), palm = D(0, -1, 0);
    H.fade(alpha); H.h.group.visible = alpha > 0.01; H.h.pose(pose);
    const elbow = at.clone().addScaledVector(fingers, -0.55 * u).addScaledVector(up, (from > 90 ? 0.24 : 0.1) * u);
    H.h.place({ at, by: 'pinch', fingers, palm, elbow });
    if (H.o.bangle) { bangle.visible = alpha > 0.01; bangle.material.opacity = alpha; const w = H.h.point('wrist'); dir.copy(w).sub(elbow).normalize(); bangle.position.copy(w).addScaledVector(dir, -0.035 * u); bangle.quaternion.setFromUnitVectors(S.set(0, 0, 1), dir); }
  };
  const travel = (i, from, k) => {                              // how far a taken slice has gone, board units
    const c = Math.cos(from * DEG), s = Math.sin(from * DEG), lift = smooth(Math.min(1, k * 3)), out = k * k * (1.6 - 0.6 * k);
    return new THREE.Vector3(c * 0.42 * out, 0.09 * lift + 0.2 * out, -s * 0.4 * out);
  };
  const fromOf = (hand, i) => { const a = -90 + i * 36, base = HANDS[hand].from; const d = ((a - base + 540) % 360) - 180; return base + Math.max(-25, Math.min(25, d * 0.3)); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, back = seg(v, 9.25, 9.95);
    for (let i = 0; i < 10; i++) { slices[i].position.set(0, 0.004 * u, 0); slices[i].material.opacity = 1; slices[i].visible = true; }
    let n = 0; const used = [false, false, false, false];
    TAKES.forEach(([hand, i, g, dur], ti) => {
      const from = fromOf(hand, i), rim = rimOf(i), k = between(v, g + 0.04, g + 0.04 + dur), gone = travel(i, from, k), alpha = 1 - seg(v, g + dur * 0.72, g + dur + 0.08);
      const s = slices[i];
      if (v >= g) { s.position.set(gone.x * u, (0.004 + gone.y) * u, gone.z * u); s.material.opacity = alpha; s.visible = alpha > 0.01; }
      if (back > 0) { s.position.set(0, 0.004 * u, 0); s.material.opacity = back; s.visible = true; }
      if (v >= g - 0.5 && v < g + dur + 0.1) {
        const come = 1 - seg(v, g - 0.5, g - 0.06), c = Math.cos(from * DEG), sn = Math.sin(from * DEG);
        const at = P(rim[0] + gone.x + c * 0.36 * come, rim[1] + gone.y + 0.14 * come, rim[2] + gone.z - sn * 0.36 * come);
        const H = hands[hand]; used[hand] = true;
        place(H, at, from, v < g - 0.12 ? H.h.pinch(0.09 * u) : H.h.pinch(0.022 * u), Math.min(between(v, g - 0.5, g - 0.3), alpha));
      }
      // the threads from the two cut edges
      const off = gone.length(), a = -Math.PI / 2 + i * SLICE;
      for (let j = 0; j < 3; j++) {
        const ea = a + (j - 1) * SLICE * 0.45, er = [0.13, 0.07, 0.2][j], p0 = P(Math.cos(ea) * er, 0.03, -Math.sin(ea) * er), p1 = P(Math.cos(ea) * er + gone.x, 0.03 + gone.y, -Math.sin(ea) * er + gone.z);
        const snapAt = 0.24 + 0.09 * rand(ti, j), snap = between(off, snapAt, snapAt + 0.09), on = v >= g && off > 0.004 && snap < 1;
        const pt = (f) => p0.clone().lerp(p1, f).addScaledVector(UP, -Math.sin(Math.PI * f) * Math.min(off, snapAt) * 0.28 * u * (1 + snap));
        for (let m = 0; m < 8; m++, n++) {
          let f0 = m / 8, f1 = (m + 1) / 8; const half = (1 - snap) * 0.5;
          if (snap > 0) { if (m < 4) { f0 *= 2 * half; f1 *= 2 * half; } else { f0 = 1 - (1 - f0) * 2 * half; f1 = 1 - (1 - f1) * 2 * half; } }
          if (!on) { thread.setMatrixAt(n, M.makeScale(0, 0, 0)); continue; }
          const x = pt(f0), y = pt(f1), len = x.distanceTo(y), r = u * (0.0022 + 0.006 * (1 - Math.min(1, off / snapAt)) + 0.004 * Math.pow(Math.abs(f0 + f1 - 1), 3));
          q.setFromUnitVectors(UP, dir.copy(y).sub(x).normalize()); thread.setMatrixAt(n, M.compose(mid.copy(x).add(y).multiplyScalar(0.5), q, S.set(r, len * 1.1, r)));
        }
      }
    });
    thread.instanceMatrix.needsUpdate = true;
    // all four come back round the last slice, hold, and draw away one after another
    hands.forEach((H, h) => {
      if (used[h]) return;
      const go = 6.1 + h * 0.3, inn = seg(v, 5.17 + h * 0.04, 5.8 + h * 0.04), leave = seg(v, go, go + 0.55);
      const from = [4, 58, 112, 160][h], c = Math.cos(from * DEG), s = Math.sin(from * DEG), far = 0.17 + 0.42 * (1 - inn) + 0.4 * leave + 0.012 * Math.sin(v * 5 + h) * (inn - leave);
      const alpha = Math.min(between(v, 5.17, 5.45), 1 - between(v, go + 0.2, go + 0.55));
      if (alpha > 0.01) place(H, P(c * far, 0.08 + 0.12 * (1 - inn) + 0.12 * leave, 0.24 - s * far * 0.9), from, 'relaxed', alpha);
      else { H.h.group.visible = false; if (H.o.bangle) bangle.visible = false; }
    });
    const hot = v < 4.8 ? 1 - 0.7 * between(v, 2, 4.8) : 0.3 + 0.7 * back;
    steamy.set(0.9 * hot, (v / LOOP) * 3 % 1); halo.set(0.45);
  } };
}
export const SCENES = { 'q-pizza-almost-gone': make };
