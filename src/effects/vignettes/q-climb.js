// 登る (noboru, "to ascend; to go up"), card w1352570, plan 147: a monkey climbs UP a tall tree.
//   0.0-0.5 rest: it clings to the foot of the trunk (feet y 0.06), the crown still, the leaves at scale 0.
//   0.5-3.5 the climb up: inOut rise, feet y 0.06 -> 0.38 up the front of the trunk, with a small hand-over-hand side sway.
//   3.5-5.0 at the top: it holds at feet y 0.38 under the leaves, clinging and looking out (gentle idle sway).
//   3.9 payoff (0.4 s after it tops out): the leaves scatter — a green leaf cluster pops at the crown and drifts up
//     (y 1.02 -> 1.30), shrinking to nothing by 5.2 s; it stays on screen from 3.9 to 5.2 s.
//   5.0-7.3 the climb down: inOut fall, feet y 0.38 -> 0.06 back down the trunk.
//   7.3-8.0 rest: back at the foot of the trunk, the leaves gone; the loop ends exactly where it started.
// The monkey is a static model (no clips): the whole group moves, never a bone. userData.flies = true: it is up on the
// tree, not on the ground, so inspect calls it "in the air on purpose" instead of FLOATS ABOVE. Its back stays a hair
// in front of the trunk (z 0.33 puts its back at ~0.125 against the trunk face at 0.11).
import * as THREE from 'three';
import { createModel } from '../models.js';
import { acts, inOut } from './timeline.js';
import { pop } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

function climb(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const tx = B.maxX + 0.62 * u;                            // the trunk's middle, in the group
  // the tree: one brown trunk and three green canopy balls (the crown), the two small ones resting on leaf1
  const trunk = solidProp([[G.cyl(0.11 * u, 0.11 * u, 0.82 * u, 0, 0.41 * u, 0), 0x7a4a24]]);
  trunk.name = 'tree'; trunk.position.set(tx, floor, 0);
  const crown = [[0.62, 1.02, 0, 0.22, 0x4f8f38, 'leaf1'], [0.50, 1.33, 0.04, 0.14, 0x5aa040, 'leaf2'], [0.74, 1.33, -0.04, 0.14, 0x5aa040, 'leaf3']]
    .map(([x, y, z, r, c, name]) => {
      const ball = new THREE.Group();
      ball.add(solidProp([[G.sphere(r * u), c]])); ball.name = name;
      ball.position.set(B.maxX + x * u, floor + y * u, z * u);
      return ball;
    });
  // the monkey: a static model, moved as a whole; its group origin is at its feet
  const m = createModel('monkey', { height: 0.42 * u });
  m.group.name = 'monkey'; m.group.userData.flies = true;
  // the leaves (the payoff): four flat green leaf boxes as one mesh, in the air on purpose
  const leaves = solidProp([
    [G.box(0.05 * u, 0.012 * u, 0.03 * u, 0, 0, 0), 0x4f8f38],
    [G.box(0.04 * u, 0.012 * u, 0.028 * u, 0.04 * u, 0.02 * u, 0.01 * u), 0x5aa040],
    [G.box(0.04 * u, 0.012 * u, 0.028 * u, -0.04 * u, 0.01 * u, -0.01 * u), 0x5aa040],
    [G.box(0.035 * u, 0.012 * u, 0.024 * u, 0.01 * u, -0.02 * u, 0.03 * u), 0x4f8f38],
  ], 0.4);
  leaves.name = 'leaves'; leaves.userData.flies = true;
  group.add(trunk, ...crown, m.group, leaves);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;   // pre: the strokes are still drawing; the scene rests at v = 0
      // the climb is one number: 0 before 0.5, up to 1 by 3.5, held to 5.0, back down to 0 by 7.3, so the loop closes
      const climbK = inOut(v, 0.5, 3.0, 5.0, 2.3);
      const y = 0.06 + 0.32 * climbK;                                   // feet height: 0.06 at the foot, 0.38 at the top
      // a small hand-over-hand sway while it is moving, gone at both ends so the loop closes
      const moving = climbK > 0.001 && climbK < 0.999 ? 1 : 0;
      m.group.position.set(tx + 0.015 * u * Math.sin(v * 7) * moving, B.minY + y * u, 0.33 * u);
      // a gentle idle sway so it never stands frozen: two whole cycles in the 8 s loop, 0 at t = 0 and t = 8
      m.group.rotation.z = 0.03 * Math.sin(v * 2 * Math.PI / 4);
      // the payoff: the leaves pop at the crown, rising and shrinking to nothing (scale 0 at v = 0 and v = 8)
      const f = (v - 3.9) / 1.3;
      const k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;
      pop(leaves, k, B.maxX + (0.62 + 0.06 * f) * u, B.minY + (1.02 + 0.28 * f) * u, 0.16 * u);
    },
  };
}

export const SCENES = { 'q-climb': climb };