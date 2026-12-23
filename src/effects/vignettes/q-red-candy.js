// 飴 hard candy (w1153520): the counter of an old sweet shop, three lidded jars of coloured candies behind and an
// open jar of red ones in front. A brass scoop (0.2-2.4 s) lifts one big ruby candy out and tips it onto white
// paper (2.5-3.0); it clicks, rolls, spins and lies still (3.0-4.2). Clear paper folds round it and twists its
// ends (4.2-5.3), then opens again (5.5-6.2). The candy glows with its red light on the paper (6.1-8.4, the key
// picture), rolls into the scoop and goes back into its jar (8.4-10).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { R, JARS, bigCandy, jarCandies, jars, scoop, counter, paper, wrapper } from './q-red-candy-parts.js';

const LOOP = 10, J = JARS[3];
const sm = (v, a, b) => EASE.smooth(between(v, a, b));
function track(keys, v) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = sm(v, a[0], b[0]);
  return a.slice(1).map((x, j) => lerp(x, b[j + 1], k));
}
const HOME = [J.x, 0.29, J.z], STILL = [0.87, R + 0.006, 0.17];
const REST = [1.1, 0.006, -0.07, 0];
// scoop: t, x, y, z of the bowl's bottom, tip (+ = mouth to the left)
const SCOOP = [[0, ...REST], [0.2, ...REST], [0.7, 0.85, 0.6, 0.0, 0], [1.05, J.x, 0.55, J.z, 0], [1.45, J.x, HOME[1] - R, J.z, 0], [1.6, J.x, HOME[1] - R, J.z, 0],
  [2.0, J.x, 0.56, J.z, 0], [2.5, 1.05, 0.3, 0.17, 0], [2.95, 1.09, 0.17, 0.17, 1.15], [3.2, 1.09, 0.17, 0.17, 1.15], [3.9, ...REST],
  [7.9, ...REST], [8.45, 1.04, 0.015, 0.17, 0.85], [8.75, 1.04, 0.015, 0.17, 0.85], [9.0, 0.99, 0.2, 0.17, 0], [9.3, J.x, 0.56, J.z, 0], [9.55, J.x, HOME[1] - R + 0.02, J.z, 0], [9.68, J.x, HOME[1] - R + 0.02, J.z, 0], [9.86, 0.62, 0.62, 0.0, 0], [LOOP, ...REST]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const bench = new THREE.Group(); bench.name = 'bench'; bench.position.copy(L(0, 0.2, 0)); bench.rotation.x = 0.32; group.add(bench);
  const lamp2 = glow(u, { color: 0xffd090, w: 0.8, h: 0.7 }); lamp2.position.copy(L(0.82, 0.66, -0.45)); group.add(lamp2); lamp2.set(0.7, 0);
  const lamp = glow(u, { color: 0xffb050, w: 1.4, h: 1.25 }); lamp.position.copy(L(0.82, 0.55, -0.48)); group.add(lamp);
  const sheet = paper(u), candy = bigCandy(u), wrap = wrapper(u), ladle = scoop(u);
  bench.add(counter(u), jarCandies(u), jars(u), sheet, candy, ladle, wrap);
  const under = shadow(u, { w: 0.22, d: 0.14 }); bench.add(under);
  const halo = glow(u, { color: 0xff2a38, w: 0.62, h: 0.62 }); bench.add(halo); halo.renderOrder = 1;
  const Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
  const rest = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, -0.3, 0.35));
  const inScoop = (v) => { const [x, y, z, tip] = track(SCOOP, v); return [x - Math.sin(tip) * R * 0.98, y + Math.cos(tip) * R * 0.98 + 0.012, z]; };
  return { group, step(t) {
    const S = acts(ctx, t, LOOP), v = S.u < 0 ? 0 : S.v;
    const [sx, sy, sz, tip] = track(SCOOP, v);
    ladle.position.set(sx * u, sy * u, sz * u); ladle.rotation.z = tip;
    // where the candy is, and how far it has rolled (positive = to the left)
    let p, roll = 0, spin = 0;
    if (v < 1.45) p = HOME;
    else if (v < 2.85) p = inScoop(v);
    else if (v < 3.1) { const a = inScoop(2.85), k = between(v, 2.85, 3.1); p = [lerp(a[0], 0.97, k), lerp(a[1], STILL[1], k * k), lerp(a[2], STILL[2], k)]; roll = 0.6 * k; }
    else if (v < 8.45) {
      const k = EASE.out(between(v, 3.1, 3.95)), back = bump(v, 3.95, 0.35) * 0.016;
      const hop = bump(v, 3.1, 0.26) * 0.05 + bump(v, 3.36, 0.18) * 0.018;
      p = [lerp(0.97, STILL[0], k) + back, STILL[1] + hop, STILL[2]];
      roll = 0.6 + (0.97 - p[0]) / R; spin = 7 * EASE.out(between(v, 3.5, 4.3));
    } else if (v < 8.85) { const k = sm(v, 8.45, 8.85), a = inScoop(8.85); p = [lerp(STILL[0], a[0], k), lerp(STILL[1], a[1], k), STILL[2]]; roll = 0.6 + (0.97 - p[0]) / R; spin = 7; }
    else if (v < 9.55) { p = inScoop(v); roll = 0.6 + (0.97 - inScoop(8.85)[0]) / R; spin = 7; }
    else { const a = inScoop(9.55), k = sm(v, 9.55, 9.75); p = a.map((c, i) => lerp(c, HOME[i], k)); roll = 0.6 + (0.97 - inScoop(8.85)[0]) / R; spin = 7; }
    candy.position.set(p[0] * u, p[1] * u, p[2] * u);
    // it turns as it rolls, spins, and ends the loop the way it began
    const home = sm(v, 9.1, 9.75);
    candy.quaternion.setFromAxisAngle(Y, spin).multiply(Q.setFromAxisAngle(Z, roll)).multiply(rest);
    candy.quaternion.slerp(rest, home);
    const key = inOut(v, 5.9, 0.6, 8.2, 0.4);
    candy.userData.glow(key);
    const onPaper = sm(v, 2.9, 3.2) * (1 - sm(v, 8.5, 9.0)), wk = inOut(v, 4.15, 0.75, 5.55, 0.7);
    const power = onPaper * (0.72 + 0.28 * key) * (1 - 0.35 * wk);
    sheet.userData.set(p[0] - 0.04, p[2] + 0.07, power, roll * 1.3 + spin + Math.sin(v * 2.5) * 0.25 * key);
    under.position.set(p[0] * u, 0.008 * u, p[2] * u); under.set(onPaper);
    halo.position.set(p[0] * u, (p[1] - 0.02) * u, (p[2] - R - 0.02) * u); halo.set(onPaper * (0.25 + 0.5 * key + 0.12 * bump(v, 6.6, 0.9) + 0.12 * bump(v, 7.5, 0.9)), v / LOOP);
    const wa = sm(v, 3.95, 4.25) * (1 - sm(v, 6.0, 6.35));
    wrap.visible = wa > 0.01;
    wrap.position.set(STILL[0] * u, STILL[1] * u, STILL[2] * u);
    wrap.userData.set(wk, inOut(v, 4.85, 0.45, 5.5, 0.35), wa);
    wrap.rotation.z = wobbleAt(v);
    lamp.set(0.95 + 0.05 * Math.sin(v / LOOP * Math.PI * 2), v / LOOP);
  } };
}
const wobbleAt = (v) => Math.sin(v * 38) * 0.035 * (bump(v, 5.2, 0.35) + bump(v, 4.85, 0.3));
export const SCENES = { 'q-red-candy': make };
