// 曲がる (magaru, to bend; to curve): a tall green reed stands straight, a gust sweeps past,
// the reed bows far over into a deep C-curve and holds it while two leaves shake loose,
// then it springs back upright, unbroken. Loop 6.5 s:
//   0-0.9 straight with a tiny idle sway; 0.9-1.75 gust streaks sweep left to right;
//   1.5-2.6 the bow; 2.6-3.3 the curve holds (tremble); 2.75-3.6 two leaves flutter away;
//   3.3-4.2 whip back (overshoot); 4.2-5.4 damped settling; 5.4-6.5 quiet rest.
import * as THREE from 'three';
import { acts, timeline, lerp, tremble, between, inOut } from './timeline.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';

const UP = new THREE.Vector3(0, 1, 0);

function myScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const B0 = new THREE.Vector3(B.maxX + 0.36 * u, floor, 0.06 * u);          // the base, on the ground
  const DIR = new THREE.Vector3(0.82, 0, 0.57).normalize();                  // bow direction: right and toward the learner
  const L = 0.80 * u, TH = 1.4, N = 9;                                       // 1.4 rad = 80 degrees at the deepest curve
  const AXIS = new THREE.Vector3().crossVectors(UP, DIR).normalize();        // the axis the stalk turns about
  const stem = many([[G.cyl(0.045 * u, 0.05 * u, 0.10 * u, 0, 0, 0), 0x6aa832]], N);
  stem.name = 'reed';
  const leavesOn = many([[G.box(0.16 * u, 0.035 * u, 0.012 * u, 0, 0, 0), 0x86c34a]], 5);
  leavesOn.name = 'reedLeaves';
  const tip = mesh(merge([G.box(0.24 * u, 0.06 * u, 0.02 * u, 0.10 * u, 0, 0), G.box(0.20 * u, 0.06 * u, 0.02 * u, -0.08 * u, 0.05 * u, 0)]), solid(0x86c34a));
  tip.name = 'reedTip';
  const gust = many([[G.box(0.30 * u, 0.012 * u, 0.012 * u, 0, 0, 0), 0xe8f4ff]], 3);
  gust.name = 'gust'; gust.userData.flies = true;                            // in the air on purpose, in front of the reed
  const loose = many([[G.box(0.14 * u, 0.04 * u, 0.012 * u, 0, 0, 0), 0x9ccf55]], 2);
  loose.name = 'leaves'; loose.userData.flies = true;
  group.add(stem, leavesOn, tip, gust, loose);
  const arcPt = (s, k, R) => {                                               // point and tangent along the bent stalk
    const phi = k * TH * s / L;
    return { p: new THREE.Vector3().copy(B0).addScaledVector(UP, R * Math.sin(phi)).addScaledVector(DIR, R * (1 - Math.cos(phi))),
             tan: new THREE.Vector3().copy(UP).multiplyScalar(Math.cos(phi)).addScaledVector(DIR, Math.sin(phi)).normalize() };
  };
  const loop = 6.5;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;                     // pre: exactly the t = 0 pose
    const T = timeline(v, { bow: [1.5, 1.1, 'out'], whip: [3.3, 0.9, 'back'] });
    const k = v < 1.5 ? 0.008 * Math.sin(v * 2.1)                            // idle sway, tiny
      : v < 2.6 ? lerp(0, 1, T.bow)                                          // bowing over
      : v < 3.3 ? 1 + 0.012 * tremble(v, 3.0)                                // holding it
      : v < 4.2 ? lerp(1, 0, T.whip)                                         // springing back, overshooting
      : 0.012 * (1 - between(v, 4.2, 5.4)) * Math.sin(v * 6);                // damped settling
    const R = TH > 1e-3 ? L / (TH * Math.max(Math.abs(k), 1e-3)) : 0;
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) {                                            // stalk segments along the arc, length kept
      const s = (i + 0.5) / N * L, { p, tan } = arcPt(s, k, R);
      q.setFromUnitVectors(UP, tan); e.setFromQuaternion(q);
      stem.set(i, p.x, p.y, p.z, 1, e.z, e.y, e.x);
    }
    stem.commit();
    const spots = [0.45, 0.58, 0.70, 0.82, 0.92];                            // five leaves on the upper half
    for (let i = 0; i < 5; i++) {
      const { p, tan } = arcPt(spots[i] * L, k, R);
      q.setFromUnitVectors(UP, tan); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, i % 2 ? 0.7 : -0.7));
      e.setFromQuaternion(q);
      leavesOn.set(i, p.x, p.y, p.z, 1, e.z, e.y, e.x);
    }
    leavesOn.commit();
    const end = arcPt(L, k, R);                                              // the tip cluster at the arc's end
    tip.position.copy(end.p); tip.quaternion.setFromUnitVectors(UP, end.tan);
    const g = inOut(v, 0.9, 0.8, 1.7, 0.15);                                // gust: up, then gone by 1.85
    for (let i = 0; i < 3; i++) gust.set(i, B.maxX + lerp(0.02, 1.05, between(v, 0.9 + 0.12 * i, 1.6 + 0.12 * i)) * u,
      floor + [0.30, 0.52, 0.74][i] * u, (0.16 + 0.02 * i) * u, g);
    gust.commit();
    for (let i = 0; i < 2; i++) {                                            // loose leaves leave from the live tip
      const qv = between(v, 2.7 + 0.12 * i, 3.5 + 0.15 * i);
      loose.set(i, end.p.x + (0.18 + 0.08 * i) * u * qv, end.p.y - 0.43 * u * qv * qv + 0.06 * u * Math.sin(Math.PI * qv),
        end.p.z + 0.11 * u * qv, qv <= 0 || qv >= 1 ? 0 : 1 - 0.6 * qv);
    }
    loose.commit();
  } };
}
export const SCENES = { 'q-bend': myScene };
