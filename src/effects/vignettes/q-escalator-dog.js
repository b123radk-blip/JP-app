// エスカレーター escalator (w1028580): an escalator seen from the side, running evenly all the time. A dachshund with a red
// lead waits at the bottom, lets two steps go by, hops on the third and sits, rides up looking straight ahead (held over
// 3 s), hops off at the top, turns round and trots away; then it is back at the bottom. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { fader, shadow } from './scene-kit.js';
import { store, escalator, step, dachshund, railPath, H, SW, RISE, Y0, Y1 } from './q-escalator-dog-parts.js';

const LOOP = 10, SPEED = (12 * SW) / LOOP, N = 7, START = 0.23, ON = 2.6, ONX = 0.46, OFF = 6.55, MARKS = 9;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(store(u), 0, 0, 0); put(escalator(u), 0, 0, 0);
  const one = step(u), steps = new THREE.InstancedMesh(one.geometry, one.material, N), o = new THREE.Object3D();   // one draw call
  steps.name = 'steps'; steps.frustumCulled = false; o.rotation.x = 0.14; group.add(steps);
  const dog = dachshund(u); dog.scale.setScalar(1.22); group.add(dog);
  const fade = fader(dog);
  const sh = shadow(u, { w: 0.28, d: 0.13 }); group.add(sh);
  const marks = many([[G.sphere(0.0062 * u), 0xc4ccd6]], MARKS, 0.5); marks.position.copy(L(0, 0, 0)); group.add(marks);
  const rail = railPath(0.145), len = rail.getLength(), p = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the steps: one of them is under the dog from ON to OFF
    const span = N * SW;
    for (let i = 0; i < N; i++) {
      const x = START + ((((ONX - START + SPEED * (v - ON) + i * SW) % span) + span) % span);
      o.position.copy(L(x, H(x), 0)); o.scale.y = Math.min(1, 0.34 + ((H(x) - Y0) / RISE) * 0.75); o.updateMatrix(); steps.setMatrixAt(i, o.matrix);
    }
    steps.instanceMatrix.needsUpdate = true;
    // light on the rubber shows the handrail gliding with the steps (a whole number of gaps each loop)
    const gap = len / MARKS, shift = (v / LOOP) * Math.round((SPEED * LOOP) / gap) * gap;
    for (let i = 0; i < MARKS; i++) {
      const f = ((i * gap + shift) % len) / len;
      rail.getPointAt(f, p);
      marks.set(i, p.x * u, (p.y + 0.012) * u, p.z * u, Math.min(1, f * 14, (1 - f) * 14), 0);
    }
    marks.commit();

    const T = timeline(v, { sit: [ON + 0.3, 0.45], stand: [OFF - 0.55, 0.35], turn: [7.1, 0.5] });
    const sit = T.sit - T.stand;
    const rideX = ONX + SPEED * (v - ON);
    let x, y, z = 0, walk = 0, phase = 0, tuck = 0, yaw = 0, show = 1;
    if (v < ON - 0.45) {                                            // trot in and wait
      const k = between(v, 0, 0.7);
      x = lerp(0.2, 0.26, k); y = Y0; walk = 1 - between(v, 0.5, 0.75); phase = v * 3; show = 1;
      if (v < 0.5) show = 0.5 + v;
    } else if (v < ON) {                                            // the neat jump on
      const k = between(v, ON - 0.45, ON);
      x = lerp(0.26, ONX, k); y = lerp(Y0, H(ONX), k) + Math.sin(Math.PI * k) * 0.1; tuck = Math.sin(Math.PI * k);
    } else if (v < OFF) {
      x = rideX; y = H(x);
    } else if (v < OFF + 0.4) {                                     // off at the top
      const k = between(v, OFF, OFF + 0.4), from = ONX + SPEED * (OFF - ON);
      x = lerp(from, 1.31, k); y = lerp(H(from), Y1, k) + Math.sin(Math.PI * k) * 0.09; tuck = Math.sin(Math.PI * k);
    } else if (v < 9.2) {                                           // turn round, trot away behind
      const k = between(v, 7.55, 8.5);
      x = lerp(1.31, 1.22, EASE.smooth(k)); y = Y1; z = -0.17 * between(v, 7.55, 8.3);
      yaw = Math.PI * T.turn; walk = inOut(v, 7.1, 0.15, 8.4, 0.15); phase = v * 3.2; show = 1 - between(v, 8.1, 8.55);
    } else {                                                        // and there it is again at the bottom
      const k = between(v, 9.2, LOOP);
      x = lerp(0.17, 0.2, k); y = Y0; walk = 1; phase = (v - LOOP) * 3; show = 0.5 * between(v, 9.2, 9.7);
    }
    dog.position.copy(L(x + 0.012 * sit, y + 0.004, z + 0.012));
    dog.rotation.y = yaw;
    // it looks down at the steps going by, then straight ahead
    const watch = inOut(v, 0.75, 0.2, 1.25, 0.2) + inOut(v, 1.55, 0.2, 2.0, 0.15);
    dog.userData.pose({ sit, walk, phase, tuck, wag: inOut(v, 1.9, 0.2, 2.3, 0.2) + inOut(v, 9.3, 0.2, 9.8, 0.2), t: v });
    const head = dog.getObjectByName('dog-head');
    head.rotation.z += -0.38 * watch;
    fade(show);
    sh.position.copy(L(x, y + 0.008, z + 0.012)); sh.set(0.5 * show * (1 - tuck), 0);
  } };
}
export const SCENES = { 'q-escalator-dog': make };
