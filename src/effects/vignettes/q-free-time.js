// 暇 spare time (w1577280): a cleared desk in afternoon light (closed laptop, empty in-tray, coffee, a slow clock) and a
// man's two hands with nothing to do. 10 s loop: 0-5.2 the right hand builds a tower of seven coins, one at a time;
// 5.2-6.2 it considers the tower and points; 6.2 one finger tips it over; 6.2-7.7 the coins spill and roll in an arc;
// 7.2-8.35 both hands rest, the left index drums twice; 8.35-9.85 the left hand sweeps the coins back into a heap; 10 = 0.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { desk, laptop, tray, coffee, steam, clock, coins, shirtHand, windowLight, COIN_H as H } from './q-free-time-parts.js';

const LOOP = 10, N = 7, P = 0.75, TILT = 0.62, V = (x, y, z) => new THREE.Vector3(x, y, z);
const TX = 0.72, TZ = 0.01, HX = 1.0, HZ = 0.11;                    // the tower and the heap, on the desk
// the heap (top coins first, picked first), then where each coin of the tower ends up after the spill
const HEAP = [[-0.035, 1, -0.02], [0.05, 1, 0.035], [-0.085, 0, -0.04], [0.02, 0, -0.065], [0.095, 0, -0.01], [-0.06, 0, 0.055], [0.035, 0, 0.065]]
  .map(([x, l, z], i) => V(HX + x, H / 2 + l * H + (i % 3) * 0.0012, HZ + z));
const SPILL = [[0.66, 0.085], [0.61, -0.02], [0.63, 0.2], [0.53, 0.09], [0.49, -0.07], [0.54, 0.25], [0.44, 0.0]]
  .map(([x, z], i) => V(x, H / 2 + i * 0.0003, z));
const slot = (i) => V(TX + 0.003 * Math.sin(i * 2.7), H * (i + 0.5), TZ + 0.003 * Math.cos(i * 1.9));
const AXIS = V(0.45, 0, 0.9).normalize(), DIR = V(-0.9, 0, 0.45).normalize(), UP = V(0, 1, 0);
const smooth = (a, b, v) => EASE.smooth(between(v, a, b));

// right hand: [time, point, pose weights {pinch, point}, yaw]; the point is the finger tips (pinch), the index tip or the palm
const REST = V(1.07, 0.11, 0.13);
const RIGHT = (() => {
  const k = [[0, REST, 1, 0]];
  for (let i = 0; i < N; i++) {
    const t = i * P, up = (p, d = 0.07) => p.clone().setY(p.y + d);
    k.push([t + 0.2 * P, up(HEAP[i], 0.05), 1, 0], [t + 0.35 * P, HEAP[i], 1, 0], [t + 0.44 * P, HEAP[i], 1, 0],
      [t + 0.65 * P, up(V((HEAP[i].x + TX) / 2, Math.max(HEAP[i].y, slot(i).y), (HEAP[i].z + TZ) / 2), 0.1), 1, 0],
      [t + 0.86 * P, slot(i), 1, 0], [t + 0.93 * P, slot(i), 1, 0]);
  }
  const top = H * N;
  k.push([5.5, V(TX + 0.19, top + 0.04, 0.07), 0, 0.3], [5.85, V(TX + 0.1, top - 0.02, 0.01), 0, 1], [6.07, V(TX + 0.1, top - 0.02, 0.01), 0, 1],
    [6.27, V(TX - 0.005, top - 0.03, 0.02), 0, 1], [6.6, V(TX + 0.13, top, 0.07), 0, 0.7], [7.2, V(1.02, 0.056, 0.13), 0, 0],
    [8.35, V(1.02, 0.056, 0.13), 0, 0], [8.8, V(1.15, 0.058, 0.15), 0, 0], [9.55, V(1.15, 0.058, 0.15), 0, 0], [LOOP, REST, 1, 0]);
  return k;
})();
const L0 = V(0.4, 0.056, 0.17);
const LEFT = [[0, L0], [6.9, L0], [8.35, L0], [8.6, V(0.34, 0.09, 0.08)], [8.85, V(0.36, 0.052, 0.06)], [9.55, V(0.85, 0.052, 0.1)], [9.68, V(0.83, 0.08, 0.14)], [9.99, L0], [LOOP, L0]];
function follow(keys, v, out) {
  let i = 1; while (i < keys.length - 1 && keys[i][0] < v) i++;
  const a = keys[i - 1], b = keys[i], k = smooth(a[0], b[0], v);
  out.lerpVectors(a[1], b[1], k);
  return [lerp(a[2] ?? 0, b[2] ?? 0, k), lerp(a[3] ?? 0, b[3] ?? 0, k)];
}
const PINCH = { f: [0.28, 0.9, 0.95, 1], spread: 0.1, thumb: [0.8, 0.3] }, POINT = { f: [0, 0.95, 1, 1], spread: 0.1, thumb: [0.8, 0.7] };
const REL = { f: [0.05, 0.06, 0.08, 0.11], spread: 0.9, thumb: [0.05, 0.1] };
const EDGE = { f: [0.08, 0.1, 0.12, 0.16], spread: 0, thumb: [0.55, 0.3] };   // fingers together, to sweep with
const mix = (a, b, k) => ({ f: a.f.map((x, i) => lerp(x, b.f[i], k)), spread: lerp(a.spread, b.spread, k), thumb: a.thumb.map((x, i) => lerp(x, b.thumb[i], k)) });

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = new THREE.Group(); table.name = 'table'; table.position.copy(L(0.8, 0.36, -0.03)); table.rotation.x = TILT; group.add(table);
  const top = new THREE.Group(); top.name = 'top'; top.position.x = -0.8 * u; table.add(top);   // desk coords: x as the plan's, y up off the top
  const at = (o, x, y, z, yaw = 0) => { o.position.set(x * u, y * u, z * u); o.rotation.y = yaw; top.add(o); return o; };
  at(desk(u), 0.8, 0, 0);
  at(laptop(u), 0.42, 0, -0.21, 0.28);
  at(tray(u), 0.83, 0, -0.235, -0.06);
  at(coffee(u), 1.31, 0, -0.01, -0.5);
  const fume = steam(u); at(fume.mesh, 1.31, 0.12, -0.01);
  fume.mesh.rotation.x = -TILT;
  const ck = clock(u); at(ck.group, 1.17, 0.175, -0.27, -0.12); ck.group.rotation.x = -TILT * 0.85;
  const sun = windowLight(u); at(sun.mesh, 0.5, 0.004, 0);
  const money = coins(u, N); top.add(money);
  const R = shirtHand(u, -1), Lh = shirtHand(u, 1); R.group.name = 'hand-right'; Lh.group.name = 'hand-left'; top.add(R.group, Lh.group);

  const p = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
  const m = new THREE.Matrix4(), one = V(1, 1, 1), pos = V(0, 0, 0), pivot = V(0, 0, 0), qf = new THREE.Quaternion();
  // place a hand so that its working point (index+thumb, index tip or palm) is at p
  function place(hand, target, pinch, point, yaw, pitch) {
    const rig = hand.rig, anchor = rig.pointOn('palm', 0.6, a);
    if (pinch > 0) anchor.lerp(rig.pointOn('f0b', 1, b).add(rig.pointOn('tb', 1, pos)).multiplyScalar(0.5), pinch);
    if (point > 0) anchor.lerp(rig.pointOn('f0b', 1, b), point);
    q.setFromAxisAngle(UP, yaw).multiply(q2.setFromEuler(e.set(-Math.PI / 2 - pitch, 0, 0))).multiply(q2.setFromAxisAngle(UP, Math.PI));
    hand.group.quaternion.copy(q);
    hand.group.position.copy(target).multiplyScalar(u).sub(anchor.applyQuaternion(q));
  }
  // coin i at v: heap -> carried -> tower -> tipped -> flung / rolled -> lying -> swept back into the heap
  function coin(i, v, front) {
    const t = i * P;
    qf.identity();
    if (v < t + 0.44 * P) return pos.copy(HEAP[i]);
    if (v < t + 0.88 * P) { follow(RIGHT, v, pos); return pos; }
    if (v < 6.2) return pos.copy(slot(i));
    const fall = between(v, 6.2, 6.65), phi = 1.3 * fall * fall;
    pivot.set(TX, 0, TZ).addScaledVector(DIR, 0.056);
    const tipped = (angle) => { qf.setFromAxisAngle(AXIS, angle); return pos.copy(slot(i)).sub(pivot).applyQuaternion(qf).add(pivot); };
    if (v < 6.65) return tipped(phi);
    const rolls = i === 2 || i === 4 || i === 6, land = rolls ? 1.0 : 0.35 + i * 0.03, k = between(v, 6.65, 6.65 + land);
    tipped(1.3); q2.copy(qf);
    const s = SPILL[i], go = EASE.out(k);
    pos.lerp(s, go); pos.y = lerp(pos.y, s.y, Math.min(1, k * 2.5));
    qf.identity();
    if (rolls) {                                                   // up on its edge, rolls out along a curve, wobbles flat
      const stand = Math.min(smooth(0, 0.18, k), 1 - smooth(0.72, 1, k));
      pos.z += Math.sin(Math.PI * go) * 0.07;
      pos.y += stand * (0.056 - H / 2) + bump(k, 0, 0.2) * 0.04;
      qf.setFromEuler(e.set(stand * 1.4, go * 0.5 + Math.sin(k * 25) * 0.15 * smooth(0.6, 0.85, k) * (1 - k), stand * Math.sin(k * 9) * 0.12, 'YXZ'));
      qf.slerp(q2, 1 - smooth(0, 0.2, k));
    } else {
      pos.y += Math.sin(Math.PI * Math.min(1, k * 1.6)) * 0.035;
      qf.slerp(q2, 1 - smooth(0, 0.7, k));
    }
    if (v > 8.85) {                                                  // the sweeping hand's edge picks it up and brings it home
      const h = HEAP[i], g = between(front, s.x, h.x);
      pos.set(Math.max(s.x, Math.min(front, h.x)), lerp(s.y, h.y, smooth(0.7, 1, g)), lerp(s.z, h.z, EASE.smooth(g)));
      if (v > 9.55) pos.lerp(h, smooth(9.55, 9.85, v));
    }
    return pos;
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // right hand
    const [pinch, yawK] = follow(RIGHT, v, p);
    const point = inOut(v, 5.25, 0.4, 6.55, 0.35), pin = pinch * (1 - point);
    let pose = mix(REL, PINCH, pin);
    const i = Math.floor(v / P), f = v / P - i, open = v < N * P ? (f < 0.35 ? 1 - smooth(0, 0.35, f) : smooth(0.8, 1, f)) : 1 - smooth(N * P, 5.6, v) + smooth(9.4, LOOP, v);
    pose = mix(pose, { ...PINCH, f: [0.1, 0.9, 0.95, 1], thumb: [0.55, 0.15] }, open * pin);
    R.pose(mix(pose, POINT, point));
    place(R, p, pin, point, lerp(0.16, 1.0, yawK), 0.1 + 0.1 * pin);
    // left hand
    follow(LEFT, v, p);
    const sweep = inOut(v, 8.35, 0.45, 9.55, 0.4);
    Lh.pose(mix(REL, EDGE, sweep));
    const drum = bump(v, 7.45, 0.34) + bump(v, 7.9, 0.34);
    Lh.bone('f0a').rotation.x -= 0.75 * drum; Lh.update();
    place(Lh, p, 0, 0, lerp(-0.4, -0.12, sweep), 0.07 + 0.05 * sweep);
    // the coins
    const front = v > 8.85 ? p.x + 0.13 : 0;
    for (let c = 0; c < N; c++) {
      coin(c, v, front);
      money.setMatrixAt(c, m.compose(pos.multiplyScalar(u), qf, one));
    }
    money.instanceMatrix.needsUpdate = true;
    ck.sec.rotation.z = -Math.PI * 2 * (v / LOOP);
    fume.set(v / LOOP);
    sun.mesh.position.x = lerp(0.46, 0.8, v / LOOP) * u;
    sun.set(0.3 * Math.min(smooth(0, 1.3, v), 1 - smooth(8.7, LOOP, v)));
  } };
}
export const SCENES = { 'q-free-time': make };
