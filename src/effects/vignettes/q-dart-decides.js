// 決まる (w1591420) "The place for our trip is decided": a lamp-lit desk with an old globe, a packed suitcase, a straw hat and a
// woolly hat. A hand pushes the globe (1.0 s), it spins and the lands blur; the hand brings a red dart, aims twice and tosses it
// (3.2 s, tock at 3.4). The globe slows, comes round once more and stops with the dart upright in a tiny island (5.6). A palm
// unfolds, a wave laps; the hand takes the woolly hat away and lays the straw hat on the suitcase. Held to 9.2, then it fades back.
import * as THREE from 'three';
import { acts, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { table, glow, shadow, fader } from './scene-kit.js';
import { R, TILT, FRONT, ISLE, TIP, globeBall, stand, dart, palm, suitcase, strawHat, woolHat, lamp } from './q-dart-decides-parts.js';

const LOOP = 10, TOP = 0.2, LEAN = 0.15, GX = 0.69, CY = 0.4, HIT = 3.4, STOP = 5.7;
const smooth = (k) => k * k * (3 - 2 * k);
// the globe's turn (radians): from rest, three turns to the hit, one more while it slows
const hermite = (k, p0, p1, m0, m1) => { const a = k * k, b = a * k; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + k) * m0 + (-2 * b + 3 * a) * p1 + (b - a) * m1; };
function turn(v) {
  const T = Math.PI * 2, w = 6.4;
  if (v < 1.1) return 0;
  if (v < HIT) return hermite((v - 1.1) / (HIT - 1.1), 0, 3 * T, 0, w * (HIT - 1.1));
  if (v < STOP) return hermite((v - HIT) / (STOP - HIT), 3 * T, 4 * T, w * (STOP - HIT), 0);
  return 4 * T;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (x, y, z) => [x, TOP - z * LEAN + y, z];                  // a point y above the (leaning) table top
  const put = (o, x, y, z) => { o.position.copy(L(...at(x, y, z))); group.add(o); return o; };
  const desk = table(u, { w: 1.24, d: 0.56, h: TOP, color: 0x5c3218, legs: true }); desk.position.copy(L(0.82, 0, 0));
  desk.children.forEach((c) => { c.position.y -= c.name === 'table-top' ? TOP * u : 0; if (c.name === 'table-top') { c.position.y = TOP * u * (1 - Math.cos(LEAN)); c.rotation.x = LEAN; } });
  group.add(desk);
  const light = glow(u, { color: 0xffb060, w: 1.25, h: 1.1 }); light.position.copy(L(0.46, 0.62, -0.42)); group.add(light);
  put(lamp(u), 0.25, 0, -0.08);
  put(shadow(u, { w: 0.42, d: 0.3 }), GX, 0.004, 0).rotation.x = LEAN;
  put(stand(u, CY), GX, 0, -0.01);
  const axis = put(new THREE.Group(), GX, CY, -0.01); axis.name = 'globe-axis'; axis.rotation.z = TILT;
  const spin = new THREE.Group(); spin.name = 'globe-spin'; axis.add(spin);
  const ball = globeBall(u); spin.add(ball);

  // what grows on the island, riding on the ball: the stuck dart, the palm and a ring of surf
  const n = ISLE, up = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const unTilt = (v) => v.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), -TILT);
  const stickDir = unTilt(new THREE.Vector3(0.12, 0.72, 0.68).normalize());         // the dart stands up out of the island
  const stuck = dart(u); spin.add(stuck); const spot = n.clone().multiplyScalar(R * u);
  const tree = palm(u); spin.add(tree);
  const east = unTilt(new THREE.Vector3(-1, 0, 0)); east.addScaledVector(n, -east.dot(n)).normalize();
  tree.position.copy(n).multiplyScalar(Math.cos(0.13)).addScaledVector(east, Math.sin(0.13)).multiplyScalar(R * u);
  const treeUp = unTilt(new THREE.Vector3(-0.22, 0.9, 0.36).normalize()); tree.quaternion.setFromUnitVectors(up, treeUp);
  const surf = [0, 1].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 6, 48), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, depthWrite: false }));
    m.name = `surf-${i}`; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); spin.add(m); return m;
  });

  put(suitcase(u), 1.14, 0, -0.08);
  const straw = put(strawHat(u), 0.99, 0, 0.17), wool = put(woolHat(u), 1.27, 0, 0.17);
  const fadeS = fader(straw), fadeW = fader(wool);
  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0xcabd9c, cuff: 0xeee6d2, arm: 0.6 }); group.add(hand.group);
  const flying = dart(u); group.add(flying);

  // the hand: [second, pinch point (plan), fingers, palm, gap between thumb and finger (null: an open hand)]
  const A0 = [[-0.75, -0.25, -0.6], [-0.1, -1, 0.25]], PUSH = [[-0.85, 0.05, -0.55], [-0.55, 0, 0.85]], AIM = [[-0.95, 0.2, -0.15], [-0.15, -0.55, 0.82]], GRAB = [[-0.6, -0.65, -0.45], [-0.6, 0.35, 0.7]];
  const REST = [1.72, 0.5, 0.3], aim = [1.08, 0.73, 0.3], HW = at(1.3, 0.06, 0.19), SB = at(1.08, 0.02, 0.19), SC = [1.14, 0.362, -0.06];
  const keys = [
    [0, REST, A0, null], [0.45, REST, A0, null], [0.95, [1.02, 0.6, 0.24], PUSH, null], [1.3, [0.79, 0.58, 0.34], PUSH, null],
    [1.55, [1.0, 0.6, 0.4], PUSH, null], [2.05, [1.55, 0.66, 0.32], AIM, 0.012], [2.55, aim, AIM, 0.012], [2.8, [1.17, 0.74, 0.32], AIM, 0.012],
    [2.97, [1.05, 0.73, 0.3], AIM, 0.012], [3.08, [1.14, 0.74, 0.31], AIM, 0.012], [3.2, [0.98, 0.75, 0.3], AIM, 0.05], [3.5, [0.98, 0.72, 0.3], AIM, null],
    [4.5, [1.45, 0.56, 0.3], A0, null], [5.9, [1.45, 0.56, 0.3], A0, null], [6.35, HW, GRAB, 0.02], [6.5, HW, GRAB, 0.02],
    [7.0, [1.62, 0.55, 0.22], GRAB, 0.02], [7.35, [1.2, 0.36, 0.22], GRAB, null], [7.55, SB, GRAB, 0.012], [8.05, [1.17, SC[1] + 0.06, 0.02], GRAB, 0.012],
    [8.4, [SC[0] + 0.08, SC[1] + 0.02, -0.02], GRAB, 0.012], [8.55, [1.27, SC[1] + 0.07, 0.04], GRAB, null], [9.1, REST, A0, null], [LOOP, REST, A0, null]];
  const turnOf = ([f, p]) => { const y = new THREE.Vector3(...f).normalize(), z = new THREE.Vector3(...p); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
  const Q = keys.map((k) => turnOf(k[2])), P = keys.map((k) => L(...k[1]));
  const q = new THREE.Quaternion(), pos = new THREE.Vector3(), fwd = new THREE.Vector3(), pal = new THREE.Vector3();
  const shape = (g) => (g == null ? 'relaxed' : hand.pinch(g * u));
  function pose(v) {
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = smooth(between(v, a[0], b[0]));
    pos.lerpVectors(P[i], P[i + 1], k); q.copy(Q[i]).slerp(Q[i + 1], k);
    hand.pose(shape(a[3]), shape(b[3]), k);
    hand.place({ at: pos, by: 'pinch', fingers: fwd.set(0, 1, 0).applyQuaternion(q), palm: pal.set(0, 0, 1).applyQuaternion(q) });
    return pos;
  }
  const brim = (p) => L(...p);
  const hwHome = L(...at(1.27, 0, 0.17)), hwOff = hwHome.clone().sub(brim(HW)), sbHome = L(...at(0.99, 0, 0.17)), sbOff = sbHome.clone().sub(brim(SB)), top = L(...SC);
  const from = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3(), d0 = new THREE.Vector3(), d1 = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const a = turn(v), speed = (turn(v + 0.02) - turn(v - 0.02)) / 0.04;
    spin.rotation.y = -a; ball.userData.blur(Math.min(0.42, Math.max(0, speed - 2) * 0.04));
    const gone = between(v, 9.2, 9.6);
    ball.userData.grow(between(v, 5.7, 6.3) * (1 - gone));

    // the dart: in the fingers, through the air, then in the island
    const held = pose(v);
    const nose = d0.set(-0.95, -0.05, -0.3).normalize();
    flying.visible = v > 1.8 && v < HIT;
    if (v < 3.17) { flying.position.copy(held); flying.quaternion.setFromUnitVectors(X, nose); } else if (v < HIT) {
      const k = between(v, 3.17, HIT); from.copy(L(0.98, 0.75, 0.3));
      to.copy(spot).addScaledVector(stickDir, TIP * u * 0.8).applyAxisAngle(new THREE.Vector3(0, 0, 1), TILT).add(axis.position);
      flying.position.lerpVectors(from, to, k); flying.position.y += 0.1 * u * Math.sin(Math.PI * k);
      d1.copy(stickDir).applyAxisAngle(new THREE.Vector3(0, 0, 1), TILT).negate();
      flying.quaternion.setFromUnitVectors(X, dir.copy(nose).lerp(d1, smooth(k)).normalize());
    }
    stuck.visible = v >= HIT && gone < 1;
    const shake = wobble(v, HIT, 0.7, 5) * 0.09;
    dir.copy(stickDir).addScaledVector(east, shake).normalize();
    stuck.position.copy(spot).addScaledVector(dir, TIP * u * 0.8); stuck.quaternion.setFromUnitVectors(X, dir.negate());
    stuck.scale.setScalar(Math.max(1e-3, 1 - gone));

    // the island comes alive
    const grow = EASE.back(between(v, 5.75, 6.4)) * (1 - gone);
    tree.visible = grow > 0.01; tree.scale.setScalar(Math.max(1e-3, grow * 1.35));
    surf.forEach((m, i) => {
      const f = ((v - 5.8) / 1.3 + i * 0.5) % 1, r = lerp(0.31, 0.2, f);
      m.position.copy(n).multiplyScalar(R * Math.cos(r) * 1.006 * u); m.scale.setScalar(R * Math.sin(r) * u);
      m.material.opacity = v > 5.8 ? Math.sin(Math.PI * f) * 0.9 * between(v, 5.8, 6.2) * (1 - gone) : 0; m.visible = m.material.opacity > 0.01;
    });

    // the hats: the woolly one is taken away, the straw one is laid on the suitcase; then both fade back to the start
    const back = v > 9.45;
    wool.position.copy(hwHome); if (v > 6.45 && !back) wool.position.copy(held).add(hwOff);
    wool.visible = back || v < 7.0; fadeW(back ? between(v, 9.45, 9.9) : 1 - between(v, 6.8, 7.0));
    straw.position.copy(sbHome); straw.rotation.z = 0;
    if (!back && v > 7.55) { if (v < 8.4) straw.position.copy(held).add(sbOff).lerp(top, smooth(between(v, 8.0, 8.4))); else straw.position.copy(top); }
    fadeS(back ? between(v, 9.45, 9.9) : 1 - between(v, 9.15, 9.45));
    light.set(0.55 + 0.06 * bump(v, HIT, 0.4), 0);
  } };
}
export const SCENES = { 'q-dart-decides': make };
