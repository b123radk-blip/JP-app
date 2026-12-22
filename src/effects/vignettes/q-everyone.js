// みんな (w1202150): six people of different ages stand in a shallow arc facing the learner; one by one,
// left to right, each raises a right hand and waves, until all six wave at once. Loop 8 s:
// 0-1 all stand arms down; 1-5.4 the wave ripples (one every 0.8 s, hand up over 0.4 s, swinging 1.1 s period);
// 5.4-7 all six wave; 7-7.4 hands come down in start order, loop ends as it began.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { places } from './helpers.js';
import { ADULT, TEEN, KID } from './q-common.js';

function everyone(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const people = [
    { a: actor('guy', KID * u),     name: 'p1', at: [0.14, 0, -0.20], x: [-0.26, -0.04],  y: 0.68, z: -0.05, start: 1.0 },
    { a: actor('guy2', ADULT * u),  name: 'p2', at: [0.438, 0, -0.05], x: [-0.01, 0.22],  y: 1.00, z: 0.10, start: 1.8 },
    { a: actor('gal', TEEN * u),    name: 'p3', at: [0.80, 0, 0.02],  x: [0.36, 0.56],  y: 0.88, z: 0.20,  start: 2.6 },
    { a: actor('guy3', ADULT * u),  name: 'p4', at: [1.16, 0, 0.28],  x: [0.64, 0.88],  y: 1.05, z: 0.55, start: 3.4 },
    { a: actor('gal2', TEEN * u),   name: 'p5', at: [1.50, 0, 0.18],  x: [1.06, 1.30], y: 0.76, z: 0.32, start: 4.2 },
    { a: actor('gal3', KID * u),    name: 'p6', at: [1.88, 0, -0.10], x: [1.48, 1.78], y: 0.85, z: -0.05, start: 5.0 },
  ];
  for (const p of people) group.add(p.a.group);
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
    for (const p of people) {
      const a = p.a;
      a.pose('Idle', t);
      a.alive(v, { loop, look: W(p.at[0], 0.6, p.at[2] + 0.7), lookK: 0 });
      a.group.position.copy(L(...p.at));
      a.group.rotation.y = 0;
      a.handTo('R', W((p.x[0] + p.x[1]) / 2 - (p.x[1] - p.x[0]) / 2 * Math.sin(2 * Math.PI * (v - p.start) / 1.1), p.y, p.z),
        inOut(v, p.start, 0.4, 7.0, 0.4), { out: 0.9, down: 0.4 });
    }
  } };
}

export const SCENES = { 'q-everyone': everyone };
