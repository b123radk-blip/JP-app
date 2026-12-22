// 暇 spare time (w1577280): a cleared desk in afternoon light (closed laptop, empty in-tray, coffee, a slow clock) and a
// man's two hands with nothing to do. 10 s loop: 0-5.2 the right hand builds a tower of seven coins, one at a time;
// 5.2-6.2 it considers the tower and points; 6.2 one finger tips it over; 6.2-7.7 the coins spill and roll in an arc;
// 7.2-8.35 both hands rest, the left index drums twice; 8.35-9.85 the left hand sweeps the coins back into a heap; 10 = 0.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { desk, laptop, tray, coffee, steam, clock, coins, windowLight, COIN_H as H, COIN_R as CR } from './q-free-time-parts.js';
import { realHand } from '../pieces/real-hand.js';
import { HAND_POSES, mixPose } from '../pieces/real-hand-pose.js';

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

// right hand: [time, point, pinch weight, pointing weight of the path]; the point is the coin, the index pad or the palm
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
  k.push([5.5, V(TX + 0.2, top + 0.07, 0.08), 0, 0], [5.85, V(TX + 0.11, top + 0.012, 0.03), 0, 0], [6.07, V(TX + 0.052, top + 0.002, 0.012), 0, 0],
    [6.27, V(TX - 0.01, top - 0.004, 0.03), 0, 0], [6.6, V(TX + 0.15, top + 0.03, 0.09), 0, 0], [7.2, V(1.04, 0.03, 0.13), 0, 0],
    [8.35, V(1.04, 0.03, 0.13), 0, 0], [8.8, V(1.18, 0.04, 0.16), 0, 0], [9.55, V(1.18, 0.04, 0.16), 0, 0], [LOOP, REST, 1, 0]);
  return k;
})();
const L0 = V(0.42, 0.03, 0.15);
const LEFT = [[0, L0], [6.9, L0], [8.35, L0], [8.6, V(0.34, 0.11, 0.08)], [8.85, V(0.36, 0.04, 0.14)], [9.55, V(0.85, 0.04, 0.17)], [9.68, V(0.83, 0.11, 0.12)], [9.99, L0], [LOOP, L0]];
function follow(keys, v, out) {
  let i = 1; while (i < keys.length - 1 && keys[i][0] < v) i++;
  const a = keys[i - 1], b = keys[i], k = smooth(a[0], b[0], v);
  out.lerpVectors(a[1], b[1], k);
  return lerp(a[2] ?? 0, b[2] ?? 0, k);
}
// the drumming pose: rest with the index finger raised
const TAP = HAND_POSES.rest.map((x, i) => (i === 0 ? -0.4 : i === 1 ? 0.05 : i === 2 ? 0.02 : x));
// (flat fingers for the sweep, a touch of the resting curl)
const EDGE = mixPose(HAND_POSES.flat, HAND_POSES.rest, 0.4);
const PADS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
// which way the fingers point (turned `yaw` to the left of straight away, dipping by `dip`) and the palm, rolled from
// facing down by `roll` (+: toward +x)
function aim(yaw, dip, roll, f, p) {
  f.set(-Math.sin(yaw) * Math.cos(dip), -Math.sin(dip), -Math.cos(yaw) * Math.cos(dip));
  p.set(0, -1, 0).addScaledVector(f, f.y).normalize().applyAxisAngle(f, -roll);
  if (Math.abs(roll) > 0.01 && Math.sign(p.x) !== Math.sign(roll)) p.applyAxisAngle(f, 2 * roll);
}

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
  const look = { size: 0.4, skin: 'light', sleeve: 0xa9c4e6, cuff: 0xf4f7fc, arm: 0.52 };
  const R = realHand(u, { side: 'R', ...look }), Lh = realHand(u, { side: 'L', ...look }); top.add(R.group, Lh.group);
  // the sleeves come toward the learner, so fade them out well before their closed far end
  for (const h of [R, Lh]) h.group.traverse((o) => {
    if (!o.name.startsWith('sleeve') || !o.isMesh) return;
    const at = o.geometry.getAttribute('position'), c = o.geometry.getAttribute('color');
    for (let i = 0; i < at.count; i++) c.setW(i, c.getW(i) * EASE.smooth(between(at.getY(i), -0.88, -0.45)));
    o.renderOrder = 3;
  });

  const p = V(0, 0, 0), a = V(0, 0, 0), pos = V(0, 0, 0), pivot = V(0, 0, 0), elbow = V(0, 0, 0), qf = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
  const m = new THREE.Matrix4(), one = V(1, 1, 1), f = V(0, 0, 0), n = V(0, 0, 0), f2 = V(0, 0, 0), n2 = V(0, 0, 0);
  // the two holds: thumb under and index over the coin's near edge, and a little wider to let it go
  const HOLD = R.pinch(H * u), OPEN = R.pinch((H + 0.05) * u), hold = [], rpose = [];
  // the roll (a natural slant, knuckles toward the learner) that sets the index over the thumb
  R.pose(HOLD).place({ by: 'wrist', fingers: [0, 1, 0], palm: [0, 0, 1] });
  const across = R.point('index').sub(R.point('thumb'));                       // in the hand's own frame
  const level = (yaw, dip) => {
    let best = 0, least = 1e9;
    for (let roll = -1.35; roll <= 1.35; roll += 0.02) {
      aim(yaw, dip, 0, f, n); n.applyAxisAngle(f, roll);
      const y = across.y * f.y + across.z * n.y + across.x * a.crossVectors(f, n).y, cost = -y / across.length() + 0.3 * roll * roll;
      if (cost < least) { least = cost; best = roll; }
    }
    return best;
  };
  const GY = 1.0, GD = 0.4, ROLL = level(GY, GD);
  // place a hand so that its working point (the coin, the index pad or the palm) is at `target`, its pads above the wood
  function place(h, target, pinch, index, fingers, palm, out, floor, down) {
    h.place({ by: 'wrist', fingers, palm });
    const anchor = h.point('palm');
    if (pinch > 0) anchor.lerp(h.point('pinch'), pinch);
    if (index > 0) anchor.lerp(h.point('index'), index);
    const at = V(target.x * u, target.y * u, target.z * u).sub(anchor), free = Math.max(0, 1 - pinch - index);
    let low = 1e9; for (const k of PADS) low = Math.min(low, at.y + h.point(k).y);
    at.y += (Math.max(0, floor * u - low) * (1 - down) + (-0.018 * u - low) * down) * free;   // on its edge: right down on the wood
    elbow.set(at.x + out[0] * u, at.y + (out[2] ?? -0.07) * u, at.z + out[1] * u);              // dipping off the near edge
    h.place({ at, by: 'wrist', fingers, palm, elbow });
  }
  // coin i at v: heap -> carried -> tower -> tipped -> flung / rolled -> lying -> swept back into the heap
  function coin(i, v, front) {
    const t = i * P, ox = -Math.sin(GY) * (CR - 0.004), oz = -Math.cos(GY) * (CR - 0.004);
    qf.identity();
    if (v < t + 0.44 * P) return pos.copy(HEAP[i]);
    if (v < t + 0.88 * P) { follow(RIGHT, v, pos); pos.x += ox; pos.z += oz; return pos; }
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
    // right hand: pinching while it builds, one finger for the tower, flat at rest, on its edge for the sweep
    const pin = follow(RIGHT, v, p), point = inOut(v, 5.25, 0.45, 6.55, 0.4);
    const i = Math.floor(v / P), fr = v / P - i, open = v < N * P ? (fr < 0.35 ? 1 - smooth(0, 0.35, fr) : smooth(0.8, 1, fr)) : 1 - smooth(N * P, 5.6, v) + smooth(9.4, LOOP, v);
    const edge = inOut(v, 8.35, 0.45, 9.55, 0.4);
    mixPose(HOLD, OPEN, open, hold); mixPose(mixPose(HAND_POSES.rest, EDGE, edge, rpose), hold, pin, rpose);
    R.pose(rpose, 'point', point);
    if (v < N * P) { p.x += Math.sin(GY) * (CR - 0.004) * pin; p.z += Math.cos(GY) * (CR - 0.004) * pin; }
    else { p.x += Math.sin(GY) * (CR - 0.004) * pin * (1 - smooth(N * P, 5.6, v) + smooth(9.55, LOOP, v)); p.z += Math.cos(GY) * (CR - 0.004) * pin * (1 - smooth(N * P, 5.6, v) + smooth(9.55, LOOP, v)); }
    aim(0.85, 0.06 - 0.02 * edge, -0.7 * edge, f, n);                                   // at rest (palm down) or on its edge
    aim(GY, GD, 0, f2, n2); n2.applyAxisAngle(f2, ROLL); f.lerp(f2, pin); n.lerp(n2, pin);
    aim(1.2, 0.34, 0, f2, n2); f.lerp(f2, point).normalize(); n.lerp(n2, point).normalize();
    place(R, p, pin, point, f, n, [0.4, lerp(0.3, 0.24, Math.max(pin, point)), lerp(-0.07, 0.1, Math.max(pin, point))], 0.008, edge);
    // left hand
    follow(LEFT, v, p);
    const sweep = inOut(v, 8.35, 0.45, 9.55, 0.4), drum = bump(v, 7.45, 0.34) + bump(v, 7.9, 0.34);
    Lh.pose(sweep > 0 ? mixPose(HAND_POSES.rest, EDGE, sweep) : HAND_POSES.rest, TAP, drum);
    aim(lerp(-0.75, -0.6, sweep), 0.06 - 0.02 * sweep, 0.6 * sweep, f, n);
    place(Lh, p, 0, 0, f, n, [lerp(-0.2, -0.34, sweep), lerp(0.4, 0.36, sweep)], 0.008, sweep);
    // the coins
    const front = v > 8.85 ? p.x + 0.09 : 0;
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
