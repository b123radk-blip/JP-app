// バス (w1098390) bus: a rainy city night. A deep red bus with a cream band and warm windows comes out of the drizzle and
// pulls in at a shelter where two people wait. 10 s loop: 0-2.4 headlights grow, the bus arrives and dips on its springs
// (2.3); 2.7 the folding doors open; 3.0-4.4 and 3.8-5.2 the two walk over and step up; 4.4-6.4 they are seen going along
// the windows and sitting down; 6.3-6.8 doors close; 6.7-8.2 indicator; 7.3-8.9 it pulls away and fades; 9.0-9.9 the
// next two fade in under the shelter.
import * as THREE from 'three';
import { acts, inOut, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { makeBus, figure, street, rain, reflections, headGlow } from './q-bus-night-parts.js';

const LOOP = 10, YAW = 0.43, TILT = 0.27;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'night-stop'; root.position.copy(L(0, 0.095, 0)); root.rotation.x = TILT; root.scale.setScalar(u); group.add(root);
  const B = makeBus(), wet = reflections(), drops = rain();
  root.add(street(), wet, B.bus, drops);
  const people = [figure(0x2c3c62, true), figure(0x4a3048, false)]; people.forEach((p) => root.add(p.g));
  const heads = headGlow(YAW); B.bus.add(heads);
  const START = [[1.225, 0.23], [1.345, 0.21]], DOOR = [0.995, 0.215], IN = [0.975, 0.125];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the bus: in from the back left, out to the right
    const come = EASE.out(between(v, 0, 2.4)), go = EASE.smooth(between(v, 7.2, 9.6));
    const alpha = EASE.smooth(between(v, 0.05, 1.3)) * (1 - EASE.smooth(between(v, 8.0, 9.0)));
    const x = lerp(0.52, 0.675, come) + 0.3 * go, z = lerp(-0.3, -0.1, come) - 0.13 * go, sc = lerp(0.68, 1, come), yaw = lerp(0.75, YAW, come) - 0.07 * go;
    B.bus.position.set(x, 0, z); B.bus.scale.setScalar(sc); B.bus.rotation.y = -yaw; B.bus.visible = alpha > 0.005;
    for (const m of B.materials) { m.opacity = alpha * m.userData.base; m.depthWrite = m.blending !== THREE.AdditiveBlending && alpha > 0.6; }
    B.body.position.y = -0.012 * wobble(v, 2.15, 1.1, 1.6) - 0.005 * (inOut(v, 3.95, 0.15, 4.2, 0.3) + inOut(v, 4.75, 0.15, 5.0, 0.3));
    for (const w of B.wheels) w.rotation.z = -(come * 7 + go * 5);
    const open = inOut(v, 2.65, 0.5, 6.3, 0.5);
    for (const d of B.doors) d.rotation.y = d.userData.s * open * 1.45;
    B.wiper.rotation.x = 0.55 * Math.sin(v * Math.PI * 2 / 1.25);
    const blink = inOut(v, 6.7, 0.3, 8.6, 0.3) * (0.5 - 0.5 * Math.cos((v - 6.7) * Math.PI * 2 / 0.8));
    B.ind.visible = blink > 0.1; B.indGlow.material.uniforms.a.value = blink * alpha;
    // headlights in the drizzle
    heads.material.uniforms.a.value = EASE.smooth(between(v, 0, 0.6)) * (1 - EASE.smooth(between(v, 8.2, 9.0)));
    const U = wet.material.uniforms;
    U.bx.value = x; U.bz.value = z; U.s.value = sc; U.yaw.value = yaw; U.a.value = alpha; U.p.value = v / LOOP; U.door.value = open;
    drops.material.uniforms.p.value = v / LOOP;

    // the two who wait, walk to the door and step up
    const back = v > 8.9;
    people.forEach((p, i) => {
      const at = 3.0 + i * 0.85, walk = back ? 0 : between(v, at, at + 0.95), step = back ? 0 : EASE.smooth(between(v, at + 0.95, at + 1.35));
      const [sx, sz] = START[i];
      const px = lerp(lerp(sx, DOOR[0], walk), IN[0], step), pz = lerp(lerp(sz, DOOR[1], walk), IN[1], step);
      p.g.position.set(px, 0.07 * step, pz); p.g.scale.setScalar(1.08);
      const idleYaw = -0.75 + 0.06 * Math.sin(v * Math.PI * 2 / 5 + i * 2), walkYaw = Math.atan2(DOOR[0] - sx, DOOR[1] - sz), inYaw = Math.PI + 0.2;
      const turn = back ? 0 : EASE.smooth(between(v, at - 0.3, at + 0.15));
      p.g.rotation.y = lerp(lerp(idleYaw, walkYaw, turn), inYaw - Math.PI * 2, step);
      const k = inOut(v, at, 0.2, at + 1.15, 0.2) * (back ? 0 : 1), swing = Math.sin(walk * Math.PI * 5 + step * 4) * 0.55 * k;
      p.legs[0].rotation.x = swing; p.legs[1].rotation.x = -swing;
      const o = back ? EASE.smooth(between(v, 9.05 + i * 0.1, 9.85 + i * 0.05)) : 1 - EASE.smooth(between(v, at + 1.15, at + 1.4));
      p.mat.opacity = o; p.mat.depthWrite = o > 0.6; p.g.visible = o > 0.01;
      // seen again inside: along the windows, then down onto a seat
      const r = B.riders[i], on = at + 1.2, ride = EASE.smooth(between(v, on + 0.15, on + 1.35)), sit = EASE.smooth(between(v, on + 1.35, on + 1.75));
      r.visible = v >= on && v < 9.05;
      const rx = lerp(0.39, i ? -0.02 : -0.21, ride);
      r.position.set(rx, 0.268 + 0.006 * Math.abs(Math.sin(ride * 14)) * (1 - sit) - 0.022 * sit, 0.062);
      r.scale.setScalar(EASE.smooth(between(v, on, on + 0.25)) * 1.3);
    });
  } };
}
export const SCENES = { 'q-bus-night': make };
