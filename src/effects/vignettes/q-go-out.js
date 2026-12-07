// 出かける (plan 138, card w1598550): a morning at the front door. Loop 7 s, nothing moves while the strokes draw:
//   0-0.7   Idle, the woman stands at (0.92, 0.30) turned -40° (facing the learner, angled toward the door), the handbag
//           in her left hand; from 0.35 her head eases toward the door (looks window 1, to 1.85);
//   0.7-1.1 her right hand eases from her side to the knob at (0.73, 0.52, 0.12);
//   1.1-1.3 the hand rests on the knob (the touches window), looking at the door;
//   1.3-1.7 the door swings open 75° about its left-edge hinge, away from the learner, into the house; her hand rides
//           the knob's live middle until 1.7, then eases back to her side by 2.1; the warm morning light shows through
//           the doorway and stays lit and open until 3.0 (the payoff);
//   1.7-1.9 the beat before leaving: she looks at the lit doorway, still at her place;
//   1.9-2.45 she turns and steps to the doorway: (0.92, 0.30) -> (0.80, 0.22) -> (0.70, 0), turn -40° -> -90° -> -150°;
//           the Walk clip blends in from 2.15 (back to Idle from 4.25, never a hard switch);
//   2.45-2.85 she walks out: (0.70, 0) -> (0.63, -0.12), turn -150° -> -180° (her back to the learner); her scale eases
//           1 -> 0 from 2.5 to 2.85 (the bag is her child and shrinks with her); her right hand waves once;
//   2.85-3.0 the doorway holds: she is gone (scale 0), the light still shows through the open doorway;
//   3.0-3.6 the door swings shut; 3.6-4.3 the quiet morning;
//   4.3-4.75 she is back at her place, scale eases 0 -> 1 (the -180° -> -40° turn happened while she was out, 2.85-4.3,
//           and the walk back is out of sight); her left hand takes the bag again from 4.6;
//   5.0-6.5 she glances at the door once more (looks window 2);
//   6.2-6.9 the settling turn -40° -> -52° -> -40°, a small turn toward the door as if about to go out again;
//   6.9-7.0 Idle, breathing: the loop ends exactly where it started.
// The door is kit shapes on a hinge group (the library door bakes opts.open at build time, so it cannot swing); the
// handbag is the library bag3 at its real size, a child of her group so it leaves and returns with her.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { OBJECTS } from '../pieces/objects/index.js';

// her keys (layout.json): t, x, z, turn° — x from the kanji's right edge; linear between the keys, the long one
// (2.85 -> 4.3) while she is out of sight
const KEYS = [[0, 0.92, 0.30, -40], [1.9, 0.92, 0.30, -40], [2.2, 0.80, 0.22, -90], [2.45, 0.70, 0.0, -150],
  [2.7, 0.63, -0.12, -180], [2.85, 0.63, -0.12, -180], [4.3, 0.92, 0.30, -40], [6.2, 0.92, 0.30, -40],
  [6.55, 0.92, 0.30, -52], [6.9, 0.92, 0.30, -40], [7, 0.92, 0.30, -40]];
const W = new THREE.Vector3(), TW = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3();

function goOut(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  // the door on its hinge at the opening's left edge (x 0.30): the leaf and the gold knob swing together, away from the
  // learner, into the house; the wall either side, the piece over it and the warm morning light 0.55 behind the wall
  const hinge = new THREE.Group();
  hinge.position.set(B.maxX + 0.30 * u, floor, 0);
  const door = solidProp([[G.box(0.48 * u, 0.95 * u, 0.06 * u, 0.24 * u, 0.475 * u, 0), 0x8a5a30]], 0.15);
  const KNOB = [0.43 * u, 0.52 * u, 0.12 * u];   // the gold ball's middle in the hinge frame; its geometry is baked there
  const knob = solidProp([[G.sphere(0.02 * u, ...KNOB), 0xf4c445]], 0.3);
  knob.userData.flies = true;                    // on the leaf, in the air on the door: the fault scan reads each mesh
  door.name = 'door'; knob.name = 'knob'; hinge.add(door, knob);
  const house = new THREE.Group();
  house.position.set(B.maxX, floor, 0);
  const wall = solidProp([
    [G.box(0.10 * u, 1.10 * u, 0.06 * u, 0.25 * u, 0.55 * u, -0.06 * u), 0x5b6470],
    [G.box(0.24 * u, 0.95 * u, 0.06 * u, 0.96 * u, 0.475 * u, -0.06 * u), 0x5b6470],
    [G.box(0.54 * u, 0.15 * u, 0.06 * u, 0.57 * u, 1.025 * u, -0.06 * u), 0x5b6470],
  ], 0.15);
  wall.name = 'wall';
  const light = solidProp([[G.box(0.50 * u, 0.95 * u, 0.02 * u, 0.57 * u, 0.475 * u, -0.55 * u), 0xffd27a]], 1);
  light.name = 'light';
  house.add(wall, light);
  // the woman and her handbag: the bag3 object is a child of her group at the place that puts its origin (bottom middle)
  // at (1.08, 0.12, 0.44) when she stands at (0.92, 0.30) turned -40°, so it leaves and returns with her
  const who = actor('gal2', ADULT * u);
  const bag = OBJECTS['bag3'](u * 1);
  bag.name = 'bag';
  bag.position.set(0.2126 * u, 0.12 * u, 0.0044 * u);
  who.group.add(bag);
  group.add(who.group, hinge, house);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // the plan gives the door open: [1.3, 0.4, 'out']; 'out' is fastest at its start, so the hinge's speed jumps
      // 0 -> max in one frame at t+1.3 and the hand riding the knob snaps 0.09u there (animate-beats: ease the value
      // that changes at the snap). The default 'smooth' (zero speed at both ends, as the plan's own shut beat uses)
      // keeps the same 0 -> +75 deg over 1.3 -> 1.7, the same hold and the same close.
      const T = timeline(v, { reach: [0.7, 0.4], back: [1.7, 0.4], open: [1.3, 0.4], shut: [3.0, 0.6], walk: [2.15, 0.3], idle: [4.25, 0.3] });
      who.poseBlend('Idle', t, 'Walk', 0.3, T.walk - T.idle);
      // alive all loop; the two door-glances look at the door's middle, in world (the scene group carries the kanji's
      // place and turn, so every point handed to the kit goes through localToWorld)
      const look = inOut(v, 0.35, 0.4, 1.85, 0.4) + inOut(v, 5.0, 0.4, 6.5, 0.4);
      who.alive(v, { loop, seed: 7, glanceK: 0, look: group.localToWorld(W2.set(B.maxX + 0.54 * u, floor + 0.475 * u, 0)), lookK: look });
      // her place and turn are pure functions of the keys; her scale is the leaving (1 -> 0 by 2.85, back by 4.75),
      // kept off zero so the bones never go degenerate, and she is hidden while it is too small to read
      let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++;
      const k0 = KEYS[i], k1 = KEYS[i + 1], f = Math.min(1, Math.max(0, (v - k0[0]) / (k1[0] - k0[0])));
      who.group.position.set(B.maxX + (k0[1] + (k1[1] - k0[1]) * f) * u, floor, (k0[2] + (k1[2] - k0[2]) * f) * u);
      who.group.rotation.y = (k0[3] + (k1[3] - k0[3]) * f) * Math.PI / 180;
      const s = 1 - inOut(v, 2.5, 0.35, 4.3, 0.45);
      who.group.scale.setScalar(Math.max(0.05, s));
      who.group.visible = s > 0.05;
      // the door swings away from the learner, into the house, and shuts again
      hinge.rotation.y = 75 * (T.open - T.shut) * Math.PI / 180;
      hinge.updateMatrixWorld(true);
      // the grip radii are world units: the scene group carries the kanji's world scale
      const ws = group.getWorldScale(W3).y;
      // the right hand: to the knob from 0.7, riding its live middle while the door opens, back to her side by 2.1;
      // then one wave beside her head as she turns away (2.45 to 2.9)
      const kR = T.reach * (1 - T.back);
      if (kR > 0) {
        hinge.localToWorld(W.set(...KNOB));   // the knob's live middle (the ball rides the hinge, baked off its origin)
        who.grip('R', W, TW.copy(W).sub(who.fist('R')).normalize(), 0.02 * u * ws, kR);
      }
      who.wave('R', inOut(v, 2.45, 0.2, 2.72, 0.18), v);
      // the left hand on the bag's live strap crown (0.18 u above its origin in the bag's own frame), the fist
      // resting on it from above; off while she is out and back in, on again from 4.6 through the wrap
      const kB = 1 - inOut(v, 2.5, 0.3, 4.6, 0.3);
      if (kB > 0) {
        bag.localToWorld(W.set(0, 0.18 * u, 0));
        who.grip('L', W, TW.copy(W).sub(who.fist('L')).normalize(), 0.02 * u * ws, kB);
      }
    },
  };
}

export const SCENES = { 'q-go-out': goOut };