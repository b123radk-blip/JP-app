// 働く (hataraku): 0-0.9 bent over the crate, hammer ready; 1.0-2.62 three blows drive three nails flush, dust at each;
// 2.7-4.7 he stands straight, sets the hammer head-down on the bench and wipes his brow; 4.7-5.5 back to work;
// 5.6-6.85 three light taps seat the nails; 7.3-8.0 rest again, loop closes.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { hammer, burst } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const keyAt = (v, keys) => { // keys: [t, ...vals]; smooth ease between neighbours
  if (v <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (v <= keys[i][0]) {
    const f = smooth((v - keys[i - 1][0]) / Math.max(1e-3, keys[i][0] - keys[i - 1][0]));
    return keys[i - 1].slice(1).map((a, j) => a + (keys[i][j + 1] - a) * f);
  }
  return keys[keys.length - 1].slice(1);
};

const HAM_KEYS = [
  [0, 0.70, 0.64, 0.10, -40, 45], [1.0, 0.71, 0.72, 0.10, -40, 20], [1.32, 0.70, 0.66, 0.10, -40, 175],
  [1.62, 0.71, 0.72, 0.10, -40, 20], [1.94, 0.67, 0.66, 0.10, -40, 175], [2.24, 0.68, 0.72, 0.10, -40, 20],
  [2.5, 0.64, 0.66, 0.10, -40, 175], [2.7, 0.70, 0.64, 0.10, -40, 45], [2.9, 0.70, 0.64, 0.10, -40, 45],
  [3.7, 0.78, 0.42, 0.10, -40, 180], [4.7, 0.78, 0.42, 0.10, -40, 180], [5.1, 0.78, 0.42, 0.10, -40, 180],
  [5.5, 0.70, 0.64, 0.10, -40, 45], [5.6, 0.71, 0.72, 0.10, -40, 20], [5.85, 0.70, 0.66, 0.10, -40, 170],
  [6.1, 0.68, 0.72, 0.10, -40, 20], [6.35, 0.67, 0.66, 0.10, -40, 170], [6.6, 0.68, 0.72, 0.10, -40, 20],
  [6.85, 0.64, 0.66, 0.10, -40, 170], [7.3, 0.70, 0.64, 0.10, -40, 45], [8, 0.70, 0.64, 0.10, -40, 45],
];

function myScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const who = actor('worker', ADULT * u);
  who.group.position.set(X(0.82), floor, -0.02 * u); who.group.rotation.y = -75 * D;
  group.add(who.group);
  const bench = solidProp([[G.box(0.36 * u, 0.24 * u, 0.26 * u), 0x8a5a30]], 0.4);
  bench.name = 'bench'; bench.position.set(X(0.56), floor + 0.12 * u, 0.06 * u); group.add(bench);
  const crateG = new THREE.Group(); crateG.name = 'crate';
  crateG.add(OBJECTS['crate'](u)); crateG.position.set(X(0.56), floor + 0.24 * u, 0.06 * u); group.add(crateG);
  const hamG = new THREE.Group(); hamG.name = 'hammer';
  hamG.add(hammer(0.3 * u)); group.add(hamG);
  const nails = [];
  for (const [i, x] of [0.69, 0.66, 0.63].entries()) {
    const n = solidProp([[G.box(0.024 * u, 0.006 * u, 0.024 * u), 0xd0d8e4],
      [G.box(0.007 * u, 0.014 * u, 0.007 * u, 0, -0.010 * u), 0xd0d8e4]], 0.4);
    n.name = 'nail' + (i + 1); n.position.set(X(x), floor + 0.492 * u, 0.11 * u); group.add(n); nails.push(n);
  }
  const dust = burst(u, { s: 0.03, color: 0xd8c9a8 }); dust.name = 'dust'; group.add(dust);
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    who.pose('Idle', t);
    const lookK = Math.min(1, inOut(v, 0.1, 0.4, 2.5, 0.4) + inOut(v, 5.0, 0.4, 7.0, 0.4));
    who.alive(v, { loop: 8, look: group.localToWorld(new THREE.Vector3(X(0.56), floor + 0.36 * u, 0.06 * u)), lookK });
    const bowK = v < 2.6 ? 1 : v < 3.0 ? 1 - smooth((v - 2.6) / 0.4) : v < 5.1 ? 0 : v < 5.5 ? smooth((v - 5.1) / 0.4) : 1;
    who.bow(0.25 * bowK);
    const [hx, hy, hz, turn, pitch] = keyAt(v, HAM_KEYS);
    hamG.position.set(X(hx), floor + hy * u, hz * u); hamG.rotation.set(pitch * D, turn * D, 0);
    who.grip('R', group.localToWorld(hamG.position.clone().addScaledVector(new THREE.Vector3(-0.86, 0.2, 0.46).normalize(), 0.015 * u)), new THREE.Vector3(-0.86, 0.2, 0.46).normalize(), 0.006 * u, 1);
    const kLid = v < 3.0 ? 1 : v < 5.0 ? 1 - smooth((v - 3.0) / 0.4) : smooth((v - 5.0) / 0.4);
    who.handTo('L', group.localToWorld(new THREE.Vector3(X(0.66), floor + 0.50 * u, 0.20 * u)), Math.max(0, kLid));
    who.handTo('L', group.localToWorld(new THREE.Vector3(X(0.84), floor + 0.66 * u, 0.0)), inOut(v, 3.3, 0.4, 4.6, 0.4));
    const blows = [[1.3, 1.4], [1.92, 2.02], [2.48, 2.58]];
    nails.forEach((n, i) => {
      const [a, b] = blows[i];
      n.position.y = floor + (v < a ? 0.492 : v < b ? 0.492 - 0.006 * smooth((v - a) / 0.1) : v < 7.4 ? 0.486 : 0.486 + 0.006 * smooth((v - 7.4) / 0.5)) * u;
    });
    const dk = Math.max(bump(v, 1.32, 0.3), bump(v, 1.94, 0.3), bump(v, 2.5, 0.3), bump(v, 5.85, 0.3), bump(v, 6.35, 0.3), bump(v, 6.85, 0.3));
    pop(dust, dk, X(0.62), floor + 0.52 * u, 0.10 * u);
  } };
}
export const SCENES = { 'q-work': myScene };
