// 散歩 "walk; stroll" (card w1303620, plan 139): a garden path in the sun. A woman in a light coat takes a slow walk
// along the path with her shiba trotting a step beside her; at the far end she stops by the park bench, turns to the
// learner and looks down at the dog, and the dog drops its head and sniffs the path beside her feet; then she turns
// and they stroll back the way they came. What everyone sees is a person walking slowly along a path with a dog —
// that IS 散歩.
// Beats (loop 8 s; nothing moves while the strokes draw, so the scene shows its v = 0 rest pose until they finish):
//   0.0-0.9  both Idle at their places, she faces the learner; from 0.1 her head eases down toward the dog
//            (glance 1: 0.1-1.0, fully turned 0.4-0.7 — the first `looks` goal window is 0.45-0.65)
//   0.9-1.3  she turns onto the path (0 -> 90 deg, the `turns` goal); the Walk clip blends in from 1.0 over 0.3 s
//   1.3-3.4  the stroll away from the kanji: she walks x 0.45 -> 0.98 on the path (z 0.30) turned 90 deg; the dog
//            trots with her x 0.67 -> 1.10 on the grass in front (z 0.62), its Walk blending in from 1.1
//   3.4-3.9  she stops by the bench: her turn eases 90 -> 0 (she faces the learner, the bench behind her) and the
//            Walk blends back out from 3.4 over 0.3 s; the dog stops too (its walk blends out from 3.5). She is
//            still by 4.0 (the `still` goals, 4.0-4.7)
//   3.9-4.7  the payoff: she looks down at the dog (glance 2: 3.85-4.75, fully turned 4.15-4.45 — the goal window
//            is 4.2-4.5); at 4.2 the dog drops its head and sniffs the path (Idle_2_HeadLow blends in over 0.3 s),
//            it stays sniffing until 4.7 and eases back to Idle from 4.7 over 0.2 s
//   4.7-5.1  the sniff eases out; she turns to go back (0 -> -90 deg) and the Walk blends back in from 4.8 over
//            0.3 s; the dog turns -90 deg (4.7-4.9) and walks from 4.9
//   5.1-7.0  the stroll back: she walks x 0.98 -> 0.45 turned -90 deg; the dog trots x 1.10 -> 0.67 behind her on
//            her right, so the pair never swaps sides and no arm meets the dog's tail
//   7.0-7.4  both settle: their turns ease -90 -> 0 and both clips blend back to Idle (from 7.0 over 0.3 s)
//   7.4-8.0  rest where the loop began (place, turn and clip all back at t = 0); alive breathes through the whole
//            loop, the quiet 1.5 s at the seam included
import * as THREE from 'three';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { acts, inOut } from './timeline.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { OBJECTS } from '../pieces/objects/index.js';

// the blockout's keys (layout.json): [t, x, y, z, turn] — y and z never change, so `at` moves x and turn in
// straight lines between them (q-go-out); 0 deg faces the learner, 90 deg faces +x
const WOMAN = [[0, 0.45, 0, 0.3, 0], [0.9, 0.45, 0, 0.3, 0], [1.3, 0.45, 0, 0.3, 90], [3.4, 0.98, 0, 0.3, 90],
  [3.9, 0.98, 0, 0.3, 0], [4.7, 0.98, 0, 0.3, 0], [5.1, 0.98, 0, 0.3, -90], [7, 0.45, 0, 0.3, -90],
  [7.4, 0.45, 0, 0.3, 0], [8, 0.45, 0, 0.3, 0]];
const DOG = [[0, 0.67, 0, 0.62, 0], [1.1, 0.67, 0, 0.62, 0], [1.3, 0.67, 0, 0.62, 90], [3.5, 1.1, 0, 0.62, 90],
  [3.9, 1.1, 0, 0.62, 0], [4.7, 1.1, 0, 0.62, 0], [4.9, 1.1, 0, 0.62, -90], [7, 0.67, 0, 0.62, -90],
  [7.4, 0.67, 0, 0.62, 0], [8, 0.67, 0, 0.62, 0]];
const at = (keys, v) => {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const k0 = keys[i], k1 = keys[i + 1], f = Math.min(1, Math.max(0, (v - k0[0]) / (k1[0] - k0[0])));
  return [k0[1] + (k1[1] - k0[1]) * f, k0[4] + (k1[4] - k0[4]) * f];
};
const W = new THREE.Vector3();   // the scratch the dog's live head point is built in, every frame

function stroll(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  // the ground and the path: flat strips with their tops on the kanji's ground line, deliberately not tilted (a
  // tilted strip sank its far edge below the ground line — the blockout measured that fault)
  const grass = solidProp([[G.box(1.35 * u, 0.03 * u, 0.55 * u, 0, 0.015 * u, 0), 0x6ab04c]], 0.3);
  grass.name = 'grass';
  grass.position.set(B.maxX + 0.72 * u, floor - 0.03 * u, -0.18 * u);
  const path = solidProp([[G.box(1.15 * u, 0.02 * u, 0.36 * u, 0, 0.01 * u, 0), 0xd8c8a0]], 0.3);
  path.name = 'path';
  path.position.set(B.maxX + 0.72 * u, floor - 0.02 * u, 0.32 * u);
  // the path's hedge and lamp, all resting on the grass
  const bush = solidProp([[G.box(0.34 * u, 0.26 * u, 0.26 * u, 0, 0.13 * u, 0), 0x4f8a46]], 0.3);
  bush.name = 'bush';
  bush.position.set(B.maxX + 0.26 * u, floor, -0.24 * u);
  const post = solidProp([[G.cyl(0.025 * u, 0.025 * u, 0.62 * u, 0, 0.31 * u, 0), 0x5a5f66]], 0.3);
  post.name = 'post';
  post.position.set(B.maxX + 0.12 * u, floor, -0.02 * u);
  const lamp = solidProp([[G.sphere(0.06 * u, 0, 0.06 * u, 0), 0xffe9a0]], 0.3);
  lamp.name = 'lamp';
  lamp.position.set(B.maxX + 0.12 * u, floor + 0.62 * u, -0.02 * u);
  // the park bench where the stroll stops and the flower pot at the path's far end: library objects at their real
  // size, resting on their origin, still all loop
  const bench = OBJECTS['bench'](u * 1);
  bench.name = 'bench';
  bench.position.set(B.maxX + 1.02 * u, floor, -0.3 * u);
  const flower = OBJECTS['potted-flower'](u * 1);
  flower.name = 'flower';
  flower.position.set(B.maxX + 1.24 * u, floor, -0.02 * u);
  // the woman (she carries nothing and reaches for nothing: her arms swing with the Walk clip and hang in Idle, so
  // no grip, no handTo anywhere) and her shiba at about half her height, the way a real one is beside a person
  const who = actor('gal2', ADULT * u);
  const dog = actor('shiba', 0.3 * u);
  dog.group.name = 'shiba';                                                          // the goals name the dog
  group.add(grass, path, bush, post, lamp, bench, flower, who.group, dog.group);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      // their places and turns are pure functions of the keys
      const [wx, wt] = at(WOMAN, v), [dx, dt] = at(DOG, v);
      who.group.position.set(B.maxX + wx * u, floor, 0.3 * u);
      who.group.rotation.y = wt * Math.PI / 180;
      dog.group.position.set(B.maxX + dx * u, floor, 0.62 * u);
      dog.group.rotation.y = dt * Math.PI / 180;
      // the clips blend, never switch (a hard Idle/Walk cut jumps a foot 0.2u in one frame; the motion check fails it)
      const wk = Math.min(1, inOut(v, 1.0, 0.3, 3.4, 0.3) + inOut(v, 4.8, 0.3, 7.0, 0.3));
      const dk = Math.min(1, inOut(v, 1.1, 0.3, 3.5, 0.3) + inOut(v, 4.9, 0.3, 7.0, 0.3));
      const sn = inOut(v, 4.2, 0.3, 4.7, 0.2);   // the sniff: head down by 4.5, held to 4.7, back up by 4.9
      who.poseBlend('Idle', t, 'Walk', 0.3, wk);
      // the dog's two blends never overlap in time, so one blend carries both: Walk while it trots, and while it
      // stands still it eases from Idle into Idle_2_HeadLow (its head down, sniffing) and back
      dog.poseBlend('Idle', t, dk > 0.5 ? 'Walk' : 'Idle_2_HeadLow', 0.3, Math.max(dk, sn));
      // alive right after the poses; the two glances are her looking down at the dog's live head height (a world
      // point: the scene group carries the kanji's place and turn, so it goes through localToWorld — q-go-out), and
      // glanceK: 0 on the dog keeps its eyes from wandering so its sniff reads as the dog's own act
      const glanceK = Math.min(1, inOut(v, 0.1, 0.3, 0.7, 0.3) + inOut(v, 3.85, 0.3, 4.45, 0.3));
      const dogPoint = group.localToWorld(W.set(dog.group.position.x, floor + 0.24 * u, dog.group.position.z));
      who.alive(v, { loop, seed: 5, look: dogPoint, lookK: glanceK });
      dog.alive(v, { loop, seed: 9, glanceK: 0 });
    },
  };
}

export const SCENES = { 'q-stroll': stroll };