// 足りる to be enough (w1404740): a fence of twelve bare boards, a hand with a broad brush, a glass jar of blue paint.
// Dip 0, boards 1-4 (a third gone), dip, boards 5-8 (a finger left at 2.3), scrape the jar 3.8-4.4, boards 9-11,
// the other hand turns the jar upside down 4.9, one last drop creeps 5.3-6.0 and falls on the bristles, the jar goes
// back, board 12 slowly to the last corner 6.45-7.45. Blue fence and empty jar held to 9.5; then it runs back. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader } from './scene-kit.js';
import { N, Y0, Y1, FZ, BLUE, JR, JH, TIP, boardX, fence, frame, meadow, jar, brush } from './q-paint-just-enough-parts.js';
const LOOP = 10, JX = 1.265, JZ = 0.19;
// when each board is painted: [start, length]
const SLOT = [];
for (let i = 0; i < 4; i++) SLOT.push([0.5 + i * 0.3, 0.3]);
for (let i = 0; i < 4; i++) SLOT.push([2.45 + i * 0.31, 0.31]);
SLOT.push([4.55, 0.16], [4.71, 0.16], [4.87, 0.16], [6.68, 0.85]);
const DOWN = [0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1];
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function checked(hand, u) {
  hand.group.traverse((o) => {
    if (!o.isMesh || !o.name.startsWith('sleeve')) return;
    o.material.onBeforeCompile = (s) => {
      s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC = position;');
      s.fragmentShader = 'varying vec3 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float a = atan(vC.x, vC.z);
        float c1 = step(0.55, fract(a * 1.9)), c2 = step(0.55, fract(vC.y * 9.0));
        diffuseColor.rgb *= 1.0 - 0.32 * (c1 + c2);`);
    };
  });
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0, 0)); group.add(W);
  const fc = fence(u), J = jar(u), B = brush(u);
  W.add(meadow(u), frame(u), fc, J.group, B.group);
  const R = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0xd0453a, cuff: 0xd8574a, arm: 0.36 });
  const Lh = realHand(u, { side: 'L', size: 0.3, skin: 'light', sleeve: 0xd0453a, cuff: 0xd8574a, arm: 0.4 });
  checked(R, u); checked(Lh, u); W.add(R.group, Lh.group);
  const fadeR = fader(R.group), fadeL = fader(Lh.group), fadeB = fader(B.group);
  const PAINT = V(-0.34, 0.62, -0.7).normalize(), DIP = V(-0.55, -0.66, -0.5).normalize(), Y = V(0, 1, 0);
  const tip = V(), dir = V(), f = V(), palm = V(), at = V(), q = new THREE.Quaternion(), qs = new THREE.Quaternion(), qd = new THREE.Quaternion(), bristle = new THREE.Color(0x4a3524), blue = new THREE.Color(BLUE);
  const mouth = V(JX - 0.01, JH + 0.1, JZ), inside = V(JX - 0.03, 0.27, JZ - 0.01), AWAY = V(1.5, 0.42, 0.25);

  // where the bristle tip is on board i, k 0..1 along its stroke
  const onBoard = (i, k, out) => out.set(boardX(i), lerp(DOWN[i] ? Y1 - 0.04 : Y0 + 0.02, DOWN[i] ? Y0 + 0.02 : Y1 - 0.04, k), FZ + 0.018);
  // the brush's way: keys of [time, tip, direction]
  const keys = [];
  const key = (t, p, d = PAINT) => keys.push([t, p.clone(), d]);
  const dip = (a, b) => { key(a, mouth, DIP); key((a + b) / 2, inside, DIP); key(b, mouth, DIP); };
  const stroke = (i) => { const [a, l] = SLOT[i]; key(a + l * (i === N - 1 ? 0.04 : 0.12), onBoard(i, 0, V())); key(a + l * 0.94, onBoard(i, 1, V())); };
  key(0, mouth, DIP); key(0.1, inside, DIP); key(0.19, mouth, DIP);
  for (let i = 0; i < 4; i++) stroke(i);
  dip(1.97, 2.2);
  for (let i = 4; i < 8; i++) stroke(i);
  key(3.9, mouth, DIP); key(4.07, V(JX - 0.05, 0.24, JZ), DIP); key(4.13, V(JX - 0.01, 0.26, JZ + 0.02), DIP); key(4.19, V(JX - 0.045, 0.24, JZ + 0.02), DIP); key(4.36, mouth, DIP);
  for (let i = 8; i < 11; i++) stroke(i);
  const under = V(0.99, 0.37, 0.16);
  key(5.35, under); key(6.42, under);
  stroke(N - 1);
  key(7.85, AWAY); key(9.4, AWAY); key(10, mouth, DIP);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 9.45, 9.95));
    const U = fc.material && fc.userData.uni;
    U.fade.value = 1 - back;
    for (let i = 0; i < N; i++) {
      const [a, l] = SLOT[i];
      U.p.value[i] = v >= 9.97 ? 0 : between(v, a + l * (i === N - 1 ? 0.04 : 0.12), a + l * 0.94);
      U.down.value[i] = DOWN[i];
    }
    // the brush
    let n = 0; while (n < keys.length - 2 && v >= keys[n + 1][0]) n++;
    const [ta, pa, da] = keys[n], [tb, pb, db] = keys[n + 1];
    const painting = SLOT.some(([a, l], i) => v >= a + l * (i === N - 1 ? 0.04 : 0.12) && v < a + l * 0.94);
    let k = between(v, ta, tb); if (!painting) k = EASE.smooth(k);
    tip.lerpVectors(pa, pb, k); q.setFromUnitVectors(da, db); qs.identity().slerp(q, EASE.smooth(k)); dir.copy(da).applyQuaternion(qs);
    if (!painting && da === PAINT && db === PAINT) tip.z += Math.sin(Math.PI * k) * 0.05;
    if (da !== db) tip.y += Math.sin(Math.PI * k) * 0.09;
    q.setFromUnitVectors(Y, dir); B.group.quaternion.copy(q);
    at.copy(tip).addScaledVector(dir, -TIP); B.group.position.copy(at).multiplyScalar(u);
    // the bristles: loaded after a dip, paler as the paint runs out, loaded again by the drop
    const load = v < 0.18 ? 0 : v < 3.6 ? 1 : v < 4.1 ? 0.55 : v < 6.05 ? lerp(0.75, 0.3, between(v, 4.4, 5)) : v < 9.4 ? 1 : 1 - back;
    B.tip.material.color.copy(bristle).lerp(blue, load); B.tip.material.emissive.copy(blue).multiplyScalar(load * 0.25);
    // the right hand holds the handle
    qd.setFromUnitVectors(PAINT, dir);
    f.set(-0.8, 0.05, -0.55).applyQuaternion(qd).addScaledVector(dir, -f.dot(dir)).normalize();
    palm.crossVectors(f, dir).normalize(); if (palm.x > 0) palm.negate();
    R.pose(R.grip(0.019 * u));
    R.place({ at: at.clone().multiplyScalar(u), by: 'grip', fingers: f, palm, elbow: at.clone().addScaledVector(f, -0.4).add(V(0, -0.03, 0.06)).multiplyScalar(u) });
    const rv = 1 - between(v, 7.6, 7.95) * (1 - between(v, 9.45, 9.8));
    fadeR(rv); fadeB(rv);
    // how much is left in the jar
    let lv = 1 - 0.34 * between(v, 0.06, 0.18) - 0.54 * between(v, 2.0, 2.18);
    lv *= 1 - between(v, 4.0, 4.3);
    if (v > 9.45) lv = back;
    J.paint.scale.y = Math.max(0.001, lv); J.paint.visible = lv > 0.005;
    // the jar: lifted by the other hand, turned over above the brush, set back
    const up = EASE.smooth(between(v, 4.95, 5.4)) * (1 - EASE.smooth(between(v, 6.17, 6.57)));
    const ang = up * 2.55, c = V(lerp(JX, 1.04, up), lerp(JH / 2, 0.63, up) + Math.sin(Math.PI * up) * 0.1, lerp(JZ, 0.15, up));
    J.group.rotation.z = ang;
    const axis = V(-Math.sin(ang), Math.cos(ang), 0);
    J.group.position.copy(c).addScaledVector(axis, -JH / 2).multiplyScalar(u);
    const side = V(Math.cos(ang), Math.sin(ang), 0);
    const grip = c.clone().addScaledVector(side, JR + 0.004).addScaledVector(axis, -0.03);
    const came = EASE.smooth(between(v, 4.65, 4.95)) * (1 - EASE.smooth(between(v, 6.57, 6.9)));
    fadeL(came);
    if (came > 0) {
      const hp = grip.clone().add(V((1 - came) * 0.2, 0, (1 - came) * 0.05));
      Lh.pose(Lh.grip(0.085 * u));
      Lh.place({ at: hp.clone().multiplyScalar(u), by: 'palm', fingers: V(-0.73, -0.42 * up, -0.55).normalize(), palm: side.clone().negate(), elbow: hp.clone().add(V(0.32, 0.18 * up, 0.24)).multiplyScalar(u) });
    }
    // the last drop: creeps down the inside of the upturned jar to its mouth, then falls on the bristles
    const creep = between(v, 5.35, 6.0), fall = EASE.in(between(v, 6.0, 6.16));
    const d = J.drop; d.visible = v > 4.4 && v < 6.16;
    d.position.set((JR - 0.022) * u * -0.55, lerp(0.07, JH - 0.012, EASE.smooth(creep)) * u, (JR - 0.012) * u);
    d.rotation.z = -ang;
    if (fall > 0) {
      J.group.updateMatrix();
      const from = d.position.clone().applyMatrix4(J.group.matrix), to = tip.clone().multiplyScalar(u);
      from.lerp(to, fall); d.position.copy(from.applyMatrix4(J.group.matrix.clone().invert()));
    }
    d.scale.setScalar(1.15 + 0.3 * creep + bump(v, 6.0, 0.16) * 0.2);
  } };
}
export const SCENES = { 'q-paint-just-enough': make };
