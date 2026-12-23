// いる to be, of living things (w1577980): a dusk pond seen from above, dark and still: "nothing there". 0-1.0 empty water;
// 1.0 one ring; 2.2 a pale shadow moves deep down; 3.4 another ring; 3.8-5.8 a big old white and orange koi rises, glides
// under the lily pads, its scales begin to shine; 5.8 it is at the surface, one eye turned up to us, mouth opens once (6.3),
// a frog looks from it to us; 5.8-8.6 it hangs there, fins moving, warm light: IT IS THERE. 8.6-10 it sinks into the dark.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { water, koi, pad, frog, lantern, rim, reeds } from './q-fish-is-there-parts.js';

const LOOP = 10, TILT = 0.95;
// t, x, z (on the pond; +z = lower on the picture), heading, depth, lift above the water
const PATH = [
  [0, 0.34, -0.14, -3.0, 1], [2.0, 0.3, -0.1, -3.0, 1], [2.7, 0.14, -0.04, -3.25, 0.78], [3.5, -0.14, -0.06, -3.6, 0.76],
  [4.3, -0.27, 0.12, -4.5, 0.55], [5.1, -0.1, 0.19, -5.75, 0.24], [5.9, 0.07, 0.07, -8.7 + 6.2832 - 0.1, 0],
  [8.6, 0.05, 0.085, -2.45, 0], [9.6, -0.1, 0.1, -2.7, 1], [10, -0.14, 0.11, -2.8, 1],
];
PATH[4][3] = -3.9; PATH[5][3] = -3.1; PATH[6][3] = -2.45;
function track(v, k) {
  let i = 0; while (i < PATH.length - 2 && v > PATH[i + 1][0]) i++;
  const a = PATH[i], b = PATH[i + 1], h = b[0] - a[0], s = Math.min(1, Math.max(0, (v - a[0]) / h));
  const slope = (j) => { const p = PATH[Math.max(0, j - 1)], n = PATH[Math.min(PATH.length - 1, j + 1)], c = PATH[j]; return (c[k] - p[k]) * (n[k] - c[k]) <= 0 ? 0 : (n[k] - p[k]) / (n[0] - p[0]); };
  const s2 = s * s, s3 = s2 * s;
  return a[k] * (2 * s3 - 3 * s2 + 1) + slope(i) * h * (s3 - 2 * s2 + s) + b[k] * (-2 * s3 + 3 * s2) + slope(i + 1) * h * (s3 - s2);
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const pond = new THREE.Group(); pond.name = 'pond'; pond.position.copy(L(0.82, 0.53, -0.05)); pond.rotation.x = TILT; group.add(pond);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); pond.add(o); return o; };
  const wat = water(u); at(wat, 0, 0, 0); at(rim(u), 0, 0, 0);
  const fish = koi(u); pond.add(fish);
  const warm = glow(u, { color: 0xc8782a, w: 0.85, h: 0.6 }); warm.rotation.x = -Math.PI / 2; warm.renderOrder = 0; at(warm, 0.04, 0.008, 0.08);
  const pads = [at(pad(u, 0.14, 2.4), -0.34, 0.16, 0.22), at(pad(u, 0.105, 0.5), -0.44, 0.15, -0.01), at(pad(u, 0.15, -2.4, true), -0.22, 0.14, -0.29), at(pad(u, 0.135, 2.9), 0.36, 0.14, 0.2)];
  const fr = frog(u); at(fr, 0.37, 0.165, 0.21); fr.rotation.x = -TILT * 0.75; fr.scale.setScalar(1.15);
  const lan = lantern(u); at(lan, 0.37, 0.03, -0.46); lan.rotation.x = -TILT * 0.9;
  for (const [x, z, s] of [[-0.46, -0.37, 1], [0.6, -0.1, 0.8]]) { const r = reeds(u); at(r, x, 0.02, z); r.rotation.x = -TILT * 0.85; r.scale.setScalar(s); }
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, U = fish.userData.u, TAU = Math.PI * 2;
    const x = track(v, 1), z = track(v, 2), head = track(v, 3), deep = Math.max(0, Math.min(1, track(v, 4)));
    const there = inOut(v, 5.5, 0.6, 8.5, 0.7), hover = Math.sin(v * TAU / 2.5) * there;
    fish.position.set((x + 0.006 * hover) * u, (0.085 - deep * 0.06) * u, (z + 0.008 * Math.sin(v * TAU / 5) * there) * u);
    const look = inOut(v, 5.7, 0.6, 8.4, 0.7);
    fish.rotation.set(0, head + 0.05 * hover, 0.2 * look, 'YZX'); fish.rotateX(-0.55 * look);
    fish.scale.setScalar(u * lerp(1.3, 0.9, deep));
    U.swim.value = v * TAU * 1.0; U.bend.value = lerp(1, 0.45, there); U.deep.value = deep;
    U.shine.value = inOut(v, 4.7, 0.9, 8.5, 0.8); U.warm.value = there;
    U.mouth.value = bump(v, 6.25, 0.8) + 0.35 * bump(v, 7.6, 0.6);
    warm.set(there * 0.4);
    const rings = wat.userData.u.ring.value;
    [[1.0, 0.04, 0.05, 1], [3.4, -0.14, -0.04, 0.9], [6.2, -0.14, 0.2, 0.8]].forEach(([s, rx, rz, k], i) => rings[i].set(rx, rz, between(v, s, s + 2.2), k));
    wat.userData.u.ph.value = ph;
    pads.forEach((p, i) => { p.rotation.y = 0.05 * Math.sin(ph * TAU + i * 2); p.position.y = (0.145 + 0.004 * Math.sin(ph * TAU * 3 + i) + 0.008 * bump(v, 6.7, 0.7) * (i === 0 ? 1 : 0.4)) * u; });
    // the frog: looks at the koi as it comes, then out at us
    const see = inOut(v, 4.6, 0.6, 9.2, 0.6), us = inOut(v, 6.9, 0.45, 8.9, 0.5);
    const h = fr.userData.head; h.rotation.set(0.28 * see * (1 - us) - 0.05 * us, -0.95 * see * (1 - us) + 0.1 * us, 0.12 * us);
    h.position.y = (0.078 + 0.003 * Math.sin(ph * TAU * 6)) * u;
    lan.userData.halo.set(0.55 + 0.06 * Math.sin(ph * TAU * 4), ph);
  } };
}
export const SCENES = { 'q-fish-is-there': make };
