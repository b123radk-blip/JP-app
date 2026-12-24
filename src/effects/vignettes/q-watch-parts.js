// 細かい small, fine (w1295530): a watchmaker's bench under one lamp: an open gold pocket watch, and beside it the loose
// parts in rows, down to grains, a thumb giving the measure. 10 s: 0.6 tweezers take the tiniest screw; 1.6 the lens is
// drawn over it and shows a perfect screw with slot and thread (held 2.6-5.4, the key picture); it is carried over, set
// in and turned; 6.9 the balance swings and all the little wheels run; then the hand goes home.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow } from './scene-kit.js';
import { materials, bench, watch, looseParts, tweezers, lens, rod, lamp, screwGeo } from './q-watch-parts-parts.js';

const LOOP = 10, TILT = 0.75, X = new THREE.Vector3(1, 0, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), M = materials();
  const O = L(0.8, 0.37, 0);
  const B = (x, y, z, out = new THREE.Vector3()) => out.set(x, y, z).applyAxisAngle(X, TILT).multiplyScalar(u).add(O);   // bench point -> group
  const dir = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(X, TILT);
  const top = new THREE.Group(); top.position.copy(O); top.rotation.x = TILT; group.add(top);
  top.add(bench(u));
  const W = watch(u, M); W.g.position.set(-0.3 * u, 0, -0.04 * u); W.g.scale.setScalar(1.1); top.add(W.g);
  const loose = looseParts(u, M); loose.position.set(-0.01 * u, 0, -0.04 * u); top.add(loose);
  const light = glow(u, { color: 0xffdc9a, w: 1.25, h: 0.75, power: 1.5 }); light.rotation.x = -Math.PI / 2; light.position.set(-0.02 * u, 0.004 * u, -0.03 * u); top.add(light);
  const lm = lamp(u, M); lm.position.copy(L(0.97, 1.03, -0.05)); lm.rotation.z = -0.25; group.add(lm);

  // the screw that travels
  const screw = new THREE.Mesh(screwGeo(0.014 * u), M.blue); screw.name = 'screw'; group.add(screw);

  // the thumb that gives the measure: a resting left hand, a dozen grains on its nail
  const still = realHand(u, { side: 'L', size: 0.56, skin: 'light', sleeve: 0x394a68, cuff: 0xf2f2ee, arm: 0.45 }); group.add(still.group);
  still.pose('thumb').place({ at: B(0.18, 0.08, 0.16), by: 'thumb', fingers: dir(-0.95, 0, 0.3), palm: dir(0.05, -0.75, -0.65), elbow: B(1.1, 0.1, 0.3) });
  const nail = new THREE.Vector3(), N = new THREE.Vector3();
  if (still.mesh) {
    group.updateMatrixWorld(true); still.mesh.skeleton.update();
    const pad = still.point('thumb'), g = still.mesh.geometry, P = g.getAttribute('position'), E = g.getAttribute('uv1'), p = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < P.count; i++) {
      if (E.getX(i) < 0.5) continue;
      p.fromBufferAttribute(P, i); still.mesh.applyBoneTransform(i, p); p.applyMatrix4(still.mesh.matrixWorld); group.worldToLocal(p);
      if (p.distanceTo(pad) < 0.075 * u) { nail.add(p); n++; }
    }
    if (n) { nail.divideScalar(n); N.subVectors(nail, pad).normalize(); } else { nail.copy(pad); N.set(0, 0.6, 0.8); }
  }
  const a1 = new THREE.Vector3(1, 0, 0).addScaledVector(N, -N.x).normalize(), a2 = new THREE.Vector3().crossVectors(N, a1);
  const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0078 * u, 10, 8), M.blue, 12); grains.name = 'grains';
  const mx = new THREE.Matrix4(), q = new THREE.Vector3();
  for (let i = 0; i < 12; i++) {
    q.copy(nail).addScaledVector(a1, ((i % 4) - 1.5) * 0.0175 * u).addScaledVector(a2, (Math.floor(i / 4) - 1) * 0.0165 * u).addScaledVector(N, 0.008 * u);
    grains.setMatrixAt(i, mx.makeTranslation(q.x, q.y, q.z));
  }
  group.add(grains);

  // the working hand with the tweezers
  const h = realHand(u, { side: 'R', size: 0.5, skin: 'light', sleeve: 0x394a68, cuff: 0xf2f2ee, arm: 0.5 }); group.add(h.group);
  const tw = tweezers(u, M, 0.4); group.add(tw);

  const lz = lens(u, M); group.add(lz.g);
  const arm1 = rod(u, M.gold), arm2 = rod(u, M.gold), knob = new THREE.Mesh(new THREE.SphereGeometry(0.027 * u, 20, 14), M.gold); knob.name = 'knob';
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * u, 0.055 * u, 0.05 * u, 28), M.gold); foot.name = 'foot'; group.add(arm1, arm2, knob, foot);
  const base = B(0.6, 0.03, -0.34); foot.position.copy(base);

  const home = B(0.47, 0.27, -0.12), row = B(0.53, 0.02, -0.15), up = L(0.93, 0.66, 0.12), over = B(-0.19, 0.19, -0.06), seat = B(-0.19, 0.095, -0.04);
  const tip = new THREE.Vector3(), lensAt = new THREE.Vector3(), park = L(1.3, 0.86, 0.12), held = L(0.93, 0.66, 0.3), elbow = new THREE.Vector3(), rim = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { reach: [0.5, 0.7], lift: [1.4, 0.9], carry: [5.3, 0.8], down: [6.15, 0.35], rise: [7.1, 0.3], home: [7.5, 0.9], lensIn: [1.7, 0.9], lensOut: [5.0, 0.7] });
    tip.copy(home).lerp(row, T.reach);
    tip.lerp(up, T.lift).lerp(over, T.carry).lerp(seat, T.down).lerp(over, T.rise).lerp(home, T.home);
    tip.y += u * (0.05 * Math.sin(Math.PI * T.reach) * (T.reach < 1 ? 1 : 0) + 0.04 * Math.sin(Math.PI * T.carry));
    const twist = inOut(v, 6.5, 0.25, 6.95, 0.25) * Math.sin((v - 6.5) * 13);
    h.pose(h.pen());
    h.placePen({ at: tip, fingers: dir(-0.75 + 0.1 * twist, 0, -0.66), up: dir(0.1 * twist, 1, 0.1), elbow: rim.copy(tip).add(d.set(0.62, 0.02, 0.24).multiplyScalar(u)) });
    const pl = h.penLine(); tw.position.copy(pl.to); d.subVectors(pl.from, pl.to).normalize(); tw.quaternion.setFromUnitVectors(Y, d);
    const gripped = v > 1.3 && v < 7.05;
    tw.scale.set(1 - 0.35 * (between(v, 1.15, 1.35) - between(v, 7.0, 7.2)), 1, 1);

    // the screw: in its row, in the tweezers, in the watch; a new one grows in its row before the loop closes
    const inRow = v < 1.3, back = between(v, 9.0, 9.7);
    if (gripped) { screw.position.copy(tip); screw.rotation.set(0.5, twist * 3, 0); screw.scale.setScalar(1); }
    else if (inRow || back > 0) { screw.position.copy(row); screw.rotation.set(0.5, 0, 0); screw.scale.setScalar(inRow ? 1 : Math.max(0.001, back)); }
    else { screw.position.copy(seat); screw.rotation.set(0.5, 0, 0); screw.scale.setScalar(Math.max(0.001, 1 - between(v, 8.6, 9.0))); }

    // the lens is drawn over it
    const k = T.lensIn - T.lensOut;
    lensAt.copy(park).lerp(held, k); lz.g.position.copy(lensAt); lz.g.rotation.y = -0.12;
    const see = EASE.smooth(between(k, 0.6, 1));
    lz.view.visible = see > 0.01; lz.view.scale.setScalar(Math.max(0.01, see));
    lz.spin.rotation.set(0.55, 0.5 * Math.sin((v - 2.6) * 1.6), 0.12);
    rim.copy(lensAt); rim.x += (lz.R + 0.02) * u * 0.94; rim.y -= (lz.R + 0.02) * u * 0.34;
    elbow.copy(base).lerp(rim, 0.5); elbow.x += 0.14 * u; elbow.y += 0.04 * u;
    arm1.put(base, elbow); arm2.put(elbow, rim); knob.position.copy(elbow);

    // the balance wheel shivers, swings, and everything runs
    const run = between(v, 6.9, 9.4), env = inOut(v, 6.9, 0.7, 8.9, 0.8);
    W.bal.rotation.y = env * 1.4 * Math.sin((v - 6.9) * Math.PI * 3) + 0.08 * inOut(v, 6.7, 0.1, 7.0, 0.1) * Math.sin(v * 30);
    const turn = EASE.smooth(run);
    W.wheels.forEach((w, i) => { w.rotation.y = (i % 2 ? -1 : 1) * turn * Math.PI * 2 * [1, 1, 2, 2, 2][i]; });
    light.set(0.3, 0);
  } };
}
export const SCENES = { 'q-watch-parts': make };
