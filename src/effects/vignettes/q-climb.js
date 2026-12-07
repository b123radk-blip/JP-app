// 登る (to ascend; to go up): a monkey clings to a tall tree trunk and scrambles up to the leafy top; the leaves scatter as it tops out.
// Beats (loop 8 s; nothing moves while the strokes draw):
//   0.0-0.5 rest: the monkey clings at the foot of the trunk (feet y 0.06), the crown still, the leaves at scale 0
//   0.5-3.5 the climb up: inOut rise, feet y 0.06 -> 0.38 on the front of the trunk, with the small hand-over-hand side sway
//   3.5-5.0 at the top: it holds at feet y 0.38, clinging and looking out (the gentle idle sway)
//   3.9-5.2 the payoff (0.4 s after it tops out): the leaves pop at the crown and drift up (y 1.02 -> 1.30), shrinking to nothing by 5.2 s
//   5.0-7.3 the climb down: inOut fall, feet y 0.38 -> 0.06
//   7.3-8.0 rest: back at the foot of the trunk, the leaves gone; the loop ends exactly where it started
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { pop } from './q-common.js';
import { createModel } from '../models.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
function climbScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  // the tree: one brown trunk standing on the ground, and the crown of three green balls (the two small ones rest on leaf1)
  const trunk = solidProp([[G.cyl(0.11 * u, 0.11 * u, 0.82 * u, 0, 0.41 * u, 0), 0x7a4a24]]);
  trunk.name = 'tree';
  const tree = new THREE.Group(); tree.add(trunk); tree.position.set(B.maxX + 0.62 * u, floor, 0); group.add(tree);
  for (const [x, y, z, r, color, name] of [[0.62, 1.02, 0, 0.22, 0x4f8f38, 'leaf1'], [0.50, 1.33, 0.04, 0.14, 0x5aa040, 'leaf2'], [0.74, 1.33, -0.04, 0.14, 0x5aa040, 'leaf3']]) {
    const ball = solidProp([[G.sphere(r * u, 0, 0, 0), color]]);
    ball.name = name;
    const g = new THREE.Group(); g.add(ball); g.position.set(B.maxX + x * u, floor + y * u, z * u); group.add(g);
  }
  // the monkey: a static model moved as a whole (never posed), on the front face of the trunk, facing the learner
  const m = createModel('monkey', { height: 0.42 * u });
  m.group.name = 'monkey'; m.group.userData.flies = true; group.add(m.group);
  // the leaves: one mesh of four flat green boxes, in the air on purpose, popped at the crown when the monkey tops out
  const leaves = solidProp([[G.box(0.05 * u, 0.012 * u, 0.03 * u, 0, 0, 0), 0x4f8f38], [G.box(0.04 * u, 0.012 * u, 0.028 * u, 0.04 * u, 0.02 * u, 0.01 * u), 0x5aa040], [G.box(0.04 * u, 0.012 * u, 0.028 * u, -0.04 * u, 0.01 * u, -0.01 * u), 0x5aa040], [G.box(0.035 * u, 0.012 * u, 0.024 * u, 0.01 * u, -0.02 * u, 0.03 * u), 0x4f8f38]], 0.4);
  leaves.name = 'leaves'; leaves.userData.flies = true; group.add(leaves);
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    const climb = inOut(v, 0.5, 3.0, 5.0, 2.3);         // 0 before 0.5, up to 1 by 3.5, held to 5.0, back down to 0 by 7.3
    const y = 0.06 + 0.32 * climb;
    m.group.position.set(B.maxX + 0.62 * u, B.minY + y * u, 0.33 * u);
    const moving = climb > 0.001 && climb < 0.999 ? 1 : 0;
    m.group.position.x += 0.015 * u * Math.sin(v * 7) * moving;   // the hand-over-hand sway, gone at both ends
    m.group.rotation.z = 0.03 * Math.sin(v * 2 * Math.PI / 4);    // the idle sway: two whole cycles in the loop, so 0 at t = 0 and 8
    const f = (v - 3.9) / 1.3; const k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;
    pop(leaves, k, B.maxX + (0.62 + 0.06 * f) * u, B.minY + (1.02 + 0.28 * f) * u, 0.16 * u);
  } };
}
export const SCENES = { 'q-climb': climbScene };