// 待つ "to wait" (plans 061 / 061b, card w1410590): a schoolkid waits for a late bus at a bus stop — a pole with a blue
// sign carrying a white bus — on the pavement beside a strip of road. Loop 8 s: 0-0.9 Idle facing the learner; 0.9-2.0 the
// first look up the road (body 38°, head up, left hand at his brow); 2.6-3.2 restless weight shift; 3.2-4.8 the second
// look (body 44°, both hands at his sides); 4.7-5.8 a shrug (both hands out and up to chest height); 6.2-7.4 the payoff:
// the body turns fast to 50° and his left hand lifts beside his shoulder — the bus is coming; 7.4-8.0 back to Idle, so
// the loop closes. Nothing arrives or leaves; the waiting itself is the story.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { TEEN } from './q-common.js';

function waitScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, D = Math.PI / 180;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const Wp = (x, y, z) => group.localToWorld(P(x, y, z));            // handTo aims in WORLD space: the effect group sits at the kanji's height
  // the bus-stop sign: a grey post, the blue board, the white bus on its front, the dark windows (all in front of the board)
  const sign = new THREE.Group(); sign.name = 'sign';
  const post = solidProp([[G.cyl(0.018 * u, 0.018 * u, 0.74 * u, 0, 0.37 * u, 0), 0x6a7280]], 0.2); post.name = 'post';
  const board = solidProp([[G.box(0.28 * u, 0.28 * u, 0.04 * u, 0, 0.87 * u, 0), 0x2f6fd0]], 0.3); board.name = 'sign';
  const mark = solidProp([
    [G.box(0.21 * u, 0.095 * u, 0.012 * u, 0, 0.875 * u, 0.026 * u), 0xf2f4f8],
    [G.cyl(0.026 * u, 0.026 * u, 0.012 * u, -0.058 * u, 0.818 * u, 0.026 * u, Math.PI / 2, 0, 0), 0xf2f4f8],
    [G.cyl(0.026 * u, 0.026 * u, 0.012 * u, 0.058 * u, 0.818 * u, 0.026 * u, Math.PI / 2, 0, 0), 0xf2f4f8],
  ], 0.4); mark.name = 'busMark';
  const glass = solidProp([-0.068, -0.023, 0.023, 0.068].map((x) => [G.box(0.04 * u, 0.034 * u, 0.012 * u, x * u, 0.898 * u, 0.038 * u), 0x1b2430]), 0.3); glass.name = 'busGlass';
  sign.add(post, board, mark, glass); sign.position.copy(P(0.38, 0, 0.0));
  // the road: a low grey strip left to right in front of the boy, with three white dashes on top
  const road = new THREE.Group(); road.name = 'road';
  const strip = solidProp([[G.box(0.82 * u, 0.025 * u, 0.30 * u, 0, 0.0125 * u, 0), 0x59616b]]); strip.name = 'road';
  const line = solidProp([-0.29, 0, 0.29].map((x) => [G.box(0.09 * u, 0.008 * u, 0.035 * u, x * u, 0.029 * u, 0), 0xf2f4f8])); line.name = 'roadLine';
  road.add(strip, line); road.position.copy(P(0.71, 0, 0.25));
  // the boy who waits: on the pavement behind the road; he never walks
  const boy = actor('guy2', TEEN * u);
  boy.group.position.copy(P(0.72, 0, -0.02));
  group.add(sign, road, boy.group);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const look1 = inOut(v, 0.9, 0.5, 2.0, 0.6), look2 = inOut(v, 3.2, 0.6, 4.3, 0.5);   // each back to 0 by its beat's end (2.6, 4.8)
      const shrug = inOut(v, 4.7, 0.5, 5.3, 0.5), lift = inOut(v, 6.3, 0.4, 6.9, 0.5);    // back by 5.8; the hand holds 6.7-6.9, down by 7.4
      const bob = lift >= 1 ? 0.02 * Math.sin((v - 6.7) * 9) : 0;   // the two small bobs of the raised hand (under 0.025u)
      boy.pose('Idle', t);                                          // ALWAYS first
      boy.group.position.copy(P(0.72, 0, -0.02));
      boy.group.rotation.y = (38 * look1 + 44 * look2 + 50 * lift) * D;
      boy.turn('Torso', -0.06 * shrug, 0, 0.04 * Math.sin(v * Math.PI / 2));   // the tip back of the shrug + the weight shift (0 at v 0 and 8)
      boy.turn('Head', -0.08 * look1 - 0.05 * look2 + 0.10 * shrug, 0.25 * look1 + 0.20 * look2, 0);
      group.updateWorldMatrix(true, false);
      boy.handTo('L', Wp(0.79, 0.62, 0.0), look1);                  // the hand at his brow, looking up the road
      boy.handTo('R', Wp(0.55, 0.52, 0.10), shrug);                 // the shrug: both hands out and up
      boy.handTo('L', Wp(0.89, 0.52, 0.10), shrug);
      boy.handTo('L', Wp(0.80, 0.54 + bob, 0.06), lift);            // …and the hand up at the end
    },
  };
}

export const SCENES = { 'q-wait': waitScene };