// ボールペン ball-point pen (w1123590), "please write your name in ball-point pen". Extreme close-up of a clear blue
// ball-point over a writing slope. 10 s loop: 0-2.4 it stands upright and clicks (out 0.35, in 1.15, out 1.95: button
// down, spring squeezes, tip jumps); 2.4-3.1 it leans and sets its ball on the paper; 3.1-5.6 it writes a looping
// signature with a line under it in shining blue, the ink sinking in the tube; 5.6-6.9 it lifts, turns once, light runs
// up the barrel; 6.9-9.2 held with its ball at the end of the line; 9.2-10 it rises upright, the line fades, the tip clicks in.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { ballpoint, slope, inkLine } from './q-ballpoint-parts.js';

const LOOP = 10, TILT = 0.86;
const SIGN = [[-0.27, 0.2], [-0.36, 0.3], [-0.34, 0.43], [-0.24, 0.49], [-0.17, 0.43], [-0.21, 0.32], [-0.27, 0.22], [-0.24, 0.19], [-0.15, 0.3], [-0.11, 0.33], [-0.11, 0.21],
  [-0.06, 0.22], [-0.02, 0.31], [0.01, 0.21], [0.06, 0.3], [0.1, 0.48], [0.05, 0.47], [0.07, 0.2], [0.12, 0.21], [0.18, 0.32], [0.18, 0.21], [0.24, 0.23], [0.34, 0.4], [0.38, 0.33],
  [0.27, 0.19], [0.0, 0.13], [-0.27, 0.11], [-0.33, 0.08], [-0.22, 0.065], [0.05, 0.09], [0.32, 0.15]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = slope(u, TILT); desk.group.position.copy(L(0.71, 0.04, 0.22)); group.add(desk.group);
  const under = shadow(u, { w: 1.4, d: 0.5 }); under.position.copy(L(0.74, 0.005, 0.02)); group.add(under);
  const line = inkLine(u, SIGN); desk.top.add(line.group);
  const pen = ballpoint(u); group.add(pen.root);
  const gleam = glow(u, { color: 0xbfe0ff, w: 0.17, h: 0.17 }); group.add(gleam);
  const spark = glow(u, { color: 0xffffff, w: 0.075, h: 0.075 }); group.add(spark);
  const onPaper = (k) => { const p = line.at(k); return new THREE.Vector3(p.x * u, 0.004 * u, p.z * u).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT).add(desk.group.position); };
  const home = L(0.68, 0.23, 0.12), start = onPaper(0), end = onPaper(1), axis = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const w = between(v, 3.1, 5.6), k = EASE.smooth(w) * 0.6 + w * 0.4;                     // how much is written
    const down = EASE.smooth(between(v, 2.4, 3.1)), up = EASE.smooth(between(v, 9.15, 9.85));
    const lift = inOut(v, 5.65, 0.5, 6.45, 0.55);
    // the clicks
    const out = EASE.back(between(v, 0.42, 0.62)) - EASE.back(between(v, 1.22, 1.42)) + EASE.back(between(v, 2.02, 2.22)) - between(v, 9.72, 9.86);
    const press = bump(v, 0.3, 0.34) + bump(v, 1.1, 0.34) + bump(v, 1.9, 0.34) + bump(v, 9.6, 0.34);
    const writing = w > 0 && w < 1;
    const p = w > 0 ? onPaper(k) : start.clone();
    p.lerpVectors(home, p, down).lerp(home, up);
    p.y += (0.13 * lift + 0.06 * bump(v, 2.4, 0.7) + 0.07 * bump(v, 9.15, 0.7)) * u; p.z += 0.05 * lift * u;
    pen.root.position.copy(p);
    const lean = down * (1 - up), s = line.at(k).x;
    pen.root.rotation.set(0.22 * lean, 0, -(0.04 + lean * (0.4 + 0.2 * s * (w > 0 ? 1 : 0) - 0.14 * lift)));
    const level = lerp(0.62, 0.47, k * (1 - up));
    pen.set(Math.min(1.08, Math.max(0, out)), Math.min(1, press), level, k * (1 - up) * 70);
    pen.spin.rotation.y = -0.35 + Math.PI * 2 * EASE.smooth(between(v, 5.7, 6.9));
    for (const l of pen.lines) l.visible = true;
    line.set(v < 3.1 ? 0 : k, 1 - between(v, 9.2, 9.75));
    // light running up the barrel, and the glint at the ball
    const run = between(v, 5.75, 6.85);
    axis.set(0, 1, 0).applyEuler(pen.root.rotation);
    gleam.position.copy(p).addScaledVector(axis, lerp(0.18, 0.82, run) * u); gleam.position.z += 0.08 * u;
    gleam.set(bump(v, 5.75, 1.1) * 0.9, run);
    spark.position.copy(p); spark.position.z += 0.05 * u; spark.position.y += 0.012 * u;
    spark.set(writing ? 0.55 : 0.8 * bump(v, 7.3, 0.9) + 0.6 * bump(v, 8.3, 0.8), t % 1);
  } };
}
export const SCENES = { 'q-ballpoint': make };
