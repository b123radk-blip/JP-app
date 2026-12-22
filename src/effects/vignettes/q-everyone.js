// みんな (plan 212, card w1202150): five real people in one line facing the learner; a wave travels
// down the line (woman 0.5, man1 1.5, woman2 2.5, man2 3.5, girl 4.5), each right hand rising beside
// the head and waving; by 5.2 everyone waves together, held to 7.0, then all hands ease down by 7.4.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { places } from './helpers.js';
import { ADULT } from './q-common.js';

function everyone(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const people = [
    { model: 'suitWoman', name: 'woman',  x: 0.05, hand: [0.19, 0.76, 0.26], rise: 0.5, lookAt: 'man1',   look: [1.0, 2.2] },
    { model: 'guy2',      name: 'man1',   x: 0.47, hand: [0.58, 0.74, 0.24], rise: 1.5, lookAt: 'woman2', look: [2.0, 3.2] },
    { model: 'gal2',      name: 'woman2', x: 0.89, hand: [0.94, 0.74, 0.24], rise: 2.5, lookAt: 'man2',   look: [3.0, 4.2] },
    { model: 'guy3',      name: 'man2',   x: 1.31, hand: [1.37, 0.76, 0.45], rise: 3.5, lookAt: 'girl',   look: [4.0, 5.2] },
    { model: 'gal3',      name: 'girl',   x: 1.73, hand: [1.87, 0.76, 0.26], rise: 4.5, lookAt: 'woman',  look: [5.3, 7.0] },
  ];
  const byName = Object.fromEntries(people.map((p) => [p.name, p]));
  const actors = people.map((p) => {
    const a = actor(p.model, ADULT * u);
    a.group.userData.actorName = p.name;
    a.group.position.copy(L(p.x, 0, 0.2));
    group.add(a.group);
    return a;
  });
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.v;
    actors.forEach((a, i) => a.pose('Idle', t));
    actors.forEach((a, i) => {
      const lookK = inOut(v, people[i].look[0], 0.4, people[i].look[1], 0.4);
      a.alive(v, { loop, seed: i, look: lookK > 0 ? W(byName[people[i].lookAt].x, 0.82, 0.2) : null, lookK });
    });
    group.updateWorldMatrix(true, true);
    actors.forEach((a, i) => {
      const p = people[i], k = inOut(v, p.rise, 0.4, 7.0, 0.4);
      if (k > 0) a.handTo('R', W(p.hand[0] + k * 0.035 * Math.sin(2 * Math.PI * 2.2 * (v - p.rise)), p.hand[1], p.hand[2]), k);
    });
  } };
}
export const SCENES = { 'q-everyone': everyone };
