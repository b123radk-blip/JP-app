// 着物 kimono (w1423240): a silk kimono, seen from the back, spread on a black lacquer stand in a dark tatami room. Its
// picture wakes. Loop 9.5 s: 0.5-2.0 a light passes over the silk; from 1.2 the waves at the hem roll; 1.8-4.2 five cranes
// glide from the left sleeve over the back to the right sleeve; 4.2-7.3 they hold in mid flight (the key picture), the
// lowest stretches its neck over the sleeve's edge and drops one white feather (5.3), which sinks to the mat (7.6);
// 7.3-9.2 every crane finds its place again and the feather fades.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import { kimono, stand, tatami, flock, feather, fold } from './q-crane-kimono-parts.js';

const LOOP = 9.5;
// [home x, home y, home heading, flight x, flight y, flight heading, size]; kimono's own units (x from its middle)
const CRANES = [
  [-0.43, 0.78, 0.35, -0.17, 0.79, 0.3, 0.9],
  [-0.40, 0.55, 0.55, -0.08, 0.53, 0.2, 0.82],
  [-0.14, 0.68, 0.2, 0.15, 0.71, 0.42, 1.1],
  [-0.08, 0.44, 0.45, 0.37, 0.8, 0.3, 0.86],
  [0.24, 0.66, 0.3, 0.38, 0.56, -0.62, 1.08],                              // the one who looks over the edge
];
const CX = 0.825, BASE = 0.045, Z = -0.08, S = 1.06;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const floor = tatami(u); floor.position.copy(L(CX, 0, 0)); floor.rotation.x = 0.2; group.add(floor);
  const rack = stand(u); rack.position.copy(L(CX, 0.012, Z)); rack.scale.setScalar(S); group.add(rack);
  const K = kimono(u); K.group.position.copy(L(CX, BASE, Z)); K.group.scale.multiplyScalar(S); group.add(K.group);
  const birds = flock(u, CRANES.length); birds.group.position.copy(K.group.position); birds.group.scale.setScalar(S); group.add(birds.group);
  const fl = feather(u); fl.userData.flies = true; group.add(fl); const fade = fader(fl);
  const lamp = glow(u, { color: 0xffd9a8, w: 1.5, h: 1.35 }); lamp.position.copy(L(0.74, 0.62, -0.3)); group.add(lamp);
  const sh = shadow(u, { w: 1.2, d: 0.3 }); sh.position.copy(L(CX, 0.032, Z + 0.02)); sh.rotation.x = 0.2; group.add(sh);
  const at = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = (v / LOOP) * Math.PI * 2;
    const wake = inOut(v, 1.1, 1.0, 8.0, 1.3);
    K.U.wake.value = wake; K.U.ph.value = Math.PI * 2 * EASE.smooth(between(v, 1.1, 9.4));
    K.U.sweep.value = v < 4 ? lerp(-0.95, 0.95, between(v, 0.4, 2.4)) : -2;
    lamp.set(0.2 + 0.04 * Math.sin(P)); sh.set(1);
    CRANES.forEach(([hx, hy, ha, fx, fy, fa, size], i) => {
      const go = EASE.smooth(between(v, 1.7 + i * 0.12, 3.9 + i * 0.12)), back = EASE.smooth(between(v, 7.1 + i * 0.1, 8.9 + i * 0.1)), k = go - back;
      const flying = inOut(v, 1.4 + i * 0.1, 0.7, 8.6 + i * 0.1, 0.8), arc = Math.sin(Math.PI * go) * (go < 1 ? 1 : 0) + Math.sin(Math.PI * back) * (back < 1 ? 1 : 0);
      const drift = k * Math.sin(v * 1.6 + i * 1.3) * 0.012;
      const x = lerp(hx, fx, k) + drift, y = lerp(hy, fy, k) + arc * (i === 4 ? 0.07 : 0.055) + drift * 0.6;
      const beat = flying * Math.sin((v - 1.4) * Math.PI * 2 * 1.15 - i * 1.25) - (1 - flying) * 0.05;
      const reach = i === 4 ? inOut(v, 4.3, 0.9, 6.6, 0.8) : 0;
      at.set(x * u, y * u, (fold(x, y) + 0.036 + 0.014 * flying + i * 0.002) * u);
      birds.set(i, { at, a: lerp(ha, fa, k) + arc * 0.12, size: size * 1.06, beat: beat * (1 - reach * 0.6), reach, dip: -0.2 * reach + 0.08 * Math.sin(P * 3 + i) * flying });
    });
    // the feather: leaves the stretched neck, sinks in swings to the mat, lies, fades
    const f = between(v, 5.3, 7.7), x0 = CX + 0.56, y0 = BASE + 0.42, sway = Math.sin(f * Math.PI * 3) * 0.075 * (1 - f * 0.4);
    fl.position.copy(L(x0 - 0.1 * f + sway, lerp(y0, 0.015, f * f * 0.35 + f * 0.65), Z + 0.1 + 0.19 * f));
    fl.rotation.set(-1.1 * EASE.in(f), 0, lerp(-0.7, 0.15, f) + Math.cos(f * Math.PI * 3) * 0.55 * (1 - f));
    fl.scale.setScalar(1.05);
    fade(inOut(v, 5.2, 0.35, 8.3, 0.8));
  } };
}
export const SCENES = { 'q-crane-kimono': make };
