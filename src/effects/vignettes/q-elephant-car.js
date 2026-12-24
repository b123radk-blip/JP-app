// 無理 impossible (w1530970): a tall grey elephant tries to get into a tiny round cream car, told completely seriously.
// LOOP 10 s: 0-1.2 it walks in carrying a small suitcase; 1.2-2.1 puts it on the roof rack; 2.1-2.6 looks at the car;
// 2.6-3.4 one front foot in: the car tips, springs sink; 3.3-4.3 the trunk goes in and comes out of the back window and
// beeps the horn; 4.3-7.2 held: jammed, wheels splayed, a hub cap rolls off and falls flat, a long look at us, the ears
// hang; 7.2-7.9 it draws out; 7.9-8.5 shakes its head; 8.5-9.0 takes its case; 9.0-10 walks off into the dark.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, ball, tube } from './toy-people-kit.js';
import { glow, shadow, fader } from './scene-kit.js';
import { skin, blob, bend, ear, car, suitcase, street } from './q-elephant-car-parts.js';
const M = new THREE.Matrix4();
const LOOP = 10, CARX = 0.40, HOME = 1.04;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const sm = (k) => EASE.smooth(Math.max(0, Math.min(1, k)));

function elephant(u) {
  const g = new THREE.Group(); g.name = 'elephant';
  const mat = skin(u), upper = new THREE.Group(); upper.name = 'upper'; g.add(upper);
  const body = blob(u, mat, 0.27, 0.235, 0.17, (v, n) => {
    v.y += 0.035 * Math.exp(-(((n.x + 0.45) / 0.45) ** 2)) * Math.max(0, n.y) - 0.04 * Math.max(0, n.x) ** 2 * Math.max(0, n.y) - 0.02 * Math.max(0, -n.y) * (1 - n.x * n.x);
  });
  body.position.set(0, 0.55 * u, 0); upper.add(body);
  const head = new THREE.Group(); head.name = 'head'; head.position.set(-0.2 * u, 0.66 * u, 0); upper.add(head);
  const skull = blob(u, mat, 0.145, 0.175, 0.13, (v, n) => {
    v.y += 0.022 * Math.max(0, n.y) * Math.abs(Math.sin(n.z * 2.4)); v.x -= 0.02 * Math.max(0, -n.y) * Math.max(0, -n.x);
    v.z *= 1 - 0.28 * Math.max(0, -n.y);
  });
  skull.position.set(-0.07 * u, 0.04 * u, 0); head.add(skull);
  const eyes = still(u, [-1, 1].flatMap((s) => [[ball(0.017, -0.165, 0.055, s * 0.094, 1, 1, 0.7), 0x17100c], [ball(0.005, -0.172, 0.062, s * 0.107), 0xffffff],
    [tube([[-0.19, 0.072, s * 0.095], [-0.165, 0.086, s * 0.108], [-0.138, 0.076, s * 0.1]], 0.007, 12), 0x6a6460]]), 'eyes', { glow: 0.2 });
  head.add(eyes);
  const ears = [1, -1].map((s) => { const e = new THREE.Group(); e.name = 'ear'; e.position.set(-0.04 * u, 0.08 * u, s * 0.11 * u); const m = ear(u, mat); if (s < 0) m.scale.z = 1; e.add(m); head.add(e); return { e, s }; });
  head.add(still(u, [-1, 1].map((s) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.14, -0.06, s * 0.06), V(-0.2, -0.13, s * 0.075), V(-0.27, -0.14, s * 0.08), V(-0.31, -0.1, s * 0.08)]), 20, 0.011, 10), 0xf1e7cd]), 'tusks', { glow: 0.35, roughness: 0.4 }));
  const trunk = bend(u, mat, 44, 18, (k) => (lerp(0.062, 0.023, k ** 0.8) + 0.0022 * Math.sin(k * 150)) * (k > 0.97 ? 0.85 : 1), 2); g.add(trunk.mesh);
  const tail = bend(u, mat, 16, 8, (k) => 0.018 * (1 - k * 0.6), 4); upper.add(tail.mesh);
  const tuft = still(u, [[ball(0.024, 0, 0, 0, 0.7, 1.6, 0.7), 0x3a3432]], 'tuft'); upper.add(tuft);
  // legs: near front, far front, near hind, far hind
  const proto = still(u, [-0.8, 0, 0.8].map((a) => [ball(0.018, -Math.cos(a) * 0.063, 0.017, Math.sin(a) * 0.063, 0.8, 1, 0.9), 0xd8ccb4]), 'nails');
  const nails = new THREE.InstancedMesh(proto.geometry, proto.material, 4); nails.name = 'nails'; nails.frustumCulled = false; g.add(nails);
  const legs = [[-0.15, 0.09], [-0.11, -0.095], [0.15, 0.09], [0.19, -0.095]].map(([x, z], i) => {
    const leg = bend(u, mat, 24, 18, (k) => (k < 0.2 ? lerp(0.05, 0.085, k / 0.2) : k < 0.55 ? lerp(0.085, 0.058, (k - 0.2) / 0.35) : k < 0.86 ? lerp(0.058, 0.055, (k - 0.55) / 0.31) : 0.055 + 0.018 * Math.sin(((k - 0.86) / 0.14) * 2.3)) , 6 + i);
    g.add(leg.mesh);
    return { leg, x, z, hind: i > 1 };
  });
  return { g, upper, head, ears, trunk, tail, tuft, legs, nails };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const st = street(u); st.lamp.position.set(0.24 * u, 0, -0.2 * u); st.bulb.position.copy(st.lamp.position);
  const halo = glow(u, { color: 0xffc878, w: 0.42 }); halo.position.set(0.37 * u, 0.97 * u, -0.19 * u);
  const pool = shadow(u, { w: 0.75, d: 0.36, color: 0xffb45a }); pool.position.set(0.5 * u, 0.004 * u, 0);
  const sh = shadow(u, { w: 0.7, d: 0.3 }), sh2 = shadow(u, { w: 0.42, d: 0.24 });
  const C = car(u), bag = suitcase(u), E = elephant(u);
  root.add(st.pavement, st.lamp, st.bulb, halo, pool, sh, sh2, C.g, bag, E.g);
  const fade = fader(E.g), fadeBag = fader(bag), fadeCaps = C.caps.map(fader);

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const inK = between(v, 0, 1.2), outK = between(v, 9.0, 10);
    const x = HOME + 0.14 * (1 - EASE.out(inK)) + 0.2 * sm(outK) ** 1.3;
    const walking = bump(v, -0.1, 1.4) + between(v, 9.0, 9.3);
    const phase = v < 5 ? EASE.out(inK) * 1.5 : outK * 1.5;
    const foot = inOut(v, 2.55, 0.8, 7.2, 0.7), thread = inOut(v, 3.25, 1.05, 7.0, 0.8);
    const tip = inOut(v, 3.0, 0.4, 7.3, 0.45), beep = bump(v, 4.3, 0.22) + bump(v, 4.6, 0.22);
    const see = inOut(v, 5.0, 0.6, 6.7, 0.5), droop = inOut(v, 5.9, 0.6, 8.8, 0.5), no = inOut(v, 7.9, 0.15, 8.4, 0.2);
    const groan = wobble(v, 3.2, 0.9, 4) + wobble(v, 7.5, 0.7, 4);
    const onRoof = sm(between(v, 1.2, 2.0)), back = sm(between(v, 8.4, 9.0));

    // the car: pitches about its back wheels, sinks, wheels splay
    C.g.position.set(CARX * u, 0, 0); C.g.rotation.y = -0.12;
    C.body.position.set(0, (-0.022 * tip + 0.008 * groan - 0.006 * beep) * u, 0);
    C.body.rotation.z = -0.13 * tip + 0.04 * groan;
    C.door.rotation.y = -2.15 + 0.08 * groan;
    C.wheels.forEach((w) => { const f = w.position.x > 0 ? 1 : 0.5; w.rotation.set(-0.42 * tip * f, 0.3 * tip * f, 0); });
    C.g.updateMatrixWorld(true);
    const inCar = (px, py, pz = 0) => V(px * u, py * u, pz * u).applyEuler(C.body.rotation).add(C.body.position).applyEuler(C.g.rotation).add(C.g.position).divideScalar(u);
    // the hub cap rolls off in a circle and falls flat
    const roll = between(v, 4.5, 5.8), fall = sm(between(v, 5.8, 6.3)), gone = between(v, 9.0, 9.4), newCap = between(v, 9.45, 9.9);
    C.caps.forEach((c, i) => {
      const w = C.wheels[i];
      c.position.set(w.position.x, w.position.y, w.position.z + 0.017 * u); c.rotation.set(w.rotation.x, w.rotation.y, 0);
      if (i === 1 && v > 4.5 && v < 9.4) {
        const a = EASE.out(roll) * 4.4, R = 0.08;
        c.position.set((0.11 + R * Math.sin(a) * 1.3) * u, lerp(lerp(0.046, 0.026, between(v, 4.5, 4.75)), 0.008, fall) * u, (0.125 + R * (1 - Math.cos(a)) * 0.75) * u);
        c.rotation.set(-Math.PI / 2 * fall + 0.25 * Math.sin(a) * (1 - fall), 0.5 * Math.sin(a) * (1 - fall), -a * 3);
      }
      c.scale.setScalar(i === 1 && v > 4.5 && v < 9.4 ? 1.3 : 1); fadeCaps[i](i === 1 ? (v < 9.45 ? 1 - gone : newCap) : 1);
    });

    // the elephant
    E.g.position.set(x * u, 0, 0.015 * u); E.g.rotation.y = 0.16; E.g.scale.setScalar(1.08);
    const lean = foot * 0.04 + thread * 0.035;
    E.upper.position.set(-lean * u, (-0.03 * thread + 0.008 * Math.abs(Math.sin(phase * Math.PI * 4)) * walking + 0.004 * Math.sin(time * Math.PI * 2 / 2.5)) * u, 0);
    E.head.rotation.set(0, 0.75 * see + 0.45 * Math.sin((v - 7.9) * 16) * no, 0.12 * thread - 0.05 * see + 0.06 * inOut(v, 2.0, 0.3, 2.5, 0.3));
    E.head.position.y = (0.66 - 0.03 * droop) * u;
    E.ears.forEach(({ e, s }) => {
      const flap = 0.12 * Math.sin(time * Math.PI * 2 / 2) * (1 - droop);
      e.rotation.set(s * 0.12 * droop, -s * (0.42 + flap - 0.25 * droop) + (s < 0 ? 0.1 : 0), -0.42 * droop);
    });
    E.head.updateMatrix(); E.upper.updateMatrix(); E.g.updateMatrix();
    const inv = E.g.matrix.clone().invert();
    const toE = (p) => p.clone().multiplyScalar(u).applyMatrix4(inv).divideScalar(u);
    E.legs.forEach((q, i) => {
      const hip = V(q.x, q.hind ? 0.48 : 0.5, q.z).add(V(E.upper.position.x / u, E.upper.position.y / u, 0));
      const f = phase * Math.PI * 2 + [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5][i];
      const sole = V(q.x - 0.055 * Math.cos(f) * walking, 0.05 * Math.max(0, Math.sin(f)) * walking, q.z);
      let knee = hip.clone().lerp(sole, 0.5).add(V(q.hind ? 0.02 : -0.012, 0, 0));
      if (i === 0 && foot > 0) {
        const into = toE(inCar(0.068, 0.082, 0.075));
        sole.lerp(into, foot); sole.y += 0.13 * Math.sin(Math.PI * foot);
        knee = hip.clone().lerp(sole, 0.5).add(V(-0.075 * foot, 0.035 * foot, 0.04 * foot));
      }
      const ankle = sole.clone().lerp(knee, 0.28);
      q.leg.set([hip.add(V(0, 0.05, -q.z * 0.25)), knee, ankle, sole]);
      E.nails.setMatrixAt(i, M.makeScale(i === 0 && foot > 0.9 ? 0 : 1, i === 0 && foot > 0.9 ? 0 : 1, i === 0 && foot > 0.9 ? 0 : 1).setPosition(sole.x * u, sole.y * u, sole.z * u));
    });
    E.nails.instanceMatrix.needsUpdate = true;
    // the trunk: base on the face, then a way of four more points
    const hp = (px, py, pz) => V(px, py, pz).multiplyScalar(u).applyMatrix4(E.head.matrix).applyMatrix4(E.upper.matrix).divideScalar(u);
    const base = hp(-0.15, 0.04, 0), root2 = hp(-0.23, -0.04, 0);
    const way = (pts) => [base, root2, ...pts];
    const hang = way([hp(-0.25, -0.18, 0.01), hp(-0.23, -0.31, 0.03), hp(-0.27, -0.37, 0.04), hp(-0.31, -0.33, 0.04)]);
    const roofAt = inCar(0, 0.305), carryAt = V(x - 0.44, 0.33 + 0.01 * Math.sin(phase * 12) * walking, 0.09);
    const caseAt = carryAt.clone().lerp(roofAt, onRoof - back);
    if (onRoof > 0 && back < 1) caseAt.y += 0.14 * Math.sin(Math.PI * onRoof) * (back > 0 ? 0 : 1) + 0.14 * Math.sin(Math.PI * back);
    const holdK = v < 5 ? 1 - between(v, 2.05, 2.4) : between(v, 8.3, 8.6);
    const handle = toE(caseAt.clone().add(V(0, 0.072, 0)));
    const carry = way([hp(-0.3, -0.13, 0.03), handle.clone().add(V(0.075, 0.09, 0)), handle.clone().add(V(0.015, 0.035, 0)), handle.clone().add(V(-0.02, -0.005, 0.01))]);
    const through = way([toE(inCar(0.13, 0.23, 0.13)), toE(inCar(0.045, 0.155, 0.085)), toE(inCar(-0.215, 0.19, 0.05)), toE(inCar(-0.175 + 0.012 * beep, 0.075 - 0.008 * beep, 0.135))]);
    const pts = hang.map((p, i) => p.clone().lerp(carry[i], sm(holdK)).lerp(through[i], sm(thread)));
    if (thread > 0 && thread < 1) { pts[3].y += 0.06 * Math.sin(Math.PI * thread); }
    E.trunk.set(pts);
    const sway = 0.03 * Math.sin(time * Math.PI * 2 / 2.5);
    const t0 = V(0.25, 0.6, 0), t2 = V(0.31 + sway, 0.33, 0.02);
    E.tail.set([t0, V(0.3, 0.52, 0), t2]); E.tuft.position.copy(t2).multiplyScalar(u);

    bag.position.copy(caseAt).multiplyScalar(u); bag.rotation.set(0, -0.12, (C.body.rotation.z) * (onRoof - back));
    const alpha = Math.min(between(v, 0, 0.5), 1 - between(v, 9.35, 9.95));
    fade(alpha); fadeBag(alpha);
    sh.position.set((x - 0.03) * u, 0.006 * u, 0); sh.set(0.55 * alpha); sh2.position.set(CARX * u, 0.008 * u, 0); sh2.set(0.6);
    halo.set(0.85); pool.set(0.28);
  } };
}
export const SCENES = { 'q-elephant-car': make };
