// 忘れる "to forget; to leave carelessly" (plan 140 rework, card w1519210): a park at dusk. A woman comes to a park
// bench carrying her handbag, sets it down on the seat, and walks away without it — the bag just sits there, alone.
// A few steps on she stops, turns to the learner and shakes her head — "oh no, I forgot it!" — walks back, bends
// down, takes the bag off the bench and holds it in her arms. She never puts it back: the loop ends with the bag
// in her arms, which is where it began.
// Beats (loop 10 s; nothing moves while the strokes draw, so the scene shows its v = 0 pose until they finish):
//   0.0-0.5  Idle at (0.66, 0.30) turned to the learner; the bag's base at (0.81, 0.52, 0.40) in her left arm
//   0.5-0.9  she turns to the bench (0 -> 90 deg, the bench on her left)
//   0.9-2.0  she sets the bag down: bow 0.5; the hand leaves the hug up and in front to the waypoint (0.76, 0.40,
//            0.30) over 0.9-1.3, then down over the bag (the aim 0.66, 0.24, 0.00 — the palm comes down on its
//            strap),
//            arriving at 1.7; the hand stays on the bag until 2.1
//   2.1-2.6  she lets go: the hand moves to the point in front of her chest (0.72, 0.45, 0.26) and eases back to
//            her side; the bag stays on the seat
//   2.4-3.0  she turns around (90 -> -90): she is only walking off, she has not forgotten anything yet
//   3.0-3.9  the walk away, x 0.66 -> 0.15 (Walk blends in from 3.0): the bag sits alone on the bench behind her
//   3.9-4.3  she stops and turns to the learner (-90 -> 0)
//   4.3-5.0  the payoff: she shakes her head 4.35-4.95 — the bag alone on the bench and her back to it
//   5.0-5.4  she turns back (0 -> 90)
//   5.4-6.3  the walk back, x 0.15 -> 0.66, her left side to the bag
//   6.3-7.0  she bends (bow 0.5) and her hand eases down over the bag from her chest, gripping from 6.7; she looks
//            down at it
//   7.0-7.85 she takes it with her: the hand rises to the waypoint (7.0-7.45) and on to the hug (7.45-7.85); the bag
//            rides on the hand. From 7.0 the bag is hers again — nothing is put back
//   7.6-8.1  she turns to the learner (90 -> 0)
//   8.1-10   Idle with the bag in her arms; she looks down at it (8.4-9.1). The loop ends where it began.
// The bag (library bag3, resting on its base) is in her left arm from 7.0 through the loop's seam to 2.1 and on the
// seat (base at (0.66, 0.24, -0.02); the seat's top is at 0.2255) from 2.1 to 7.0. While held it is placed at the
// palm every frame (grip + hold, the hand leading), and the held place and the keyed place blend over 0.15 s at 2.1
// and 7.0 so nothing jumps. The wrist twists about 100 deg each way at most, so a palm that has to face the bag's far
// side (-z, away from her body) never gets there: the twist clamps, and where it gives up the palm flips to the other
// side of the fist in one frame and takes the bag with it. The hand therefore turns only a quarter turn — palm facing
// her at the hug, palm DOWN over the bag at the bench — and holds it by its strap, whose loop stands 0.18u above the
// base. The grip radius is the distance from the palm's surface to the point the hand aims at (the bag's base): 0.040
// to the hug's back face, 0.175 up the strap to the top of the bag.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { between } from './helpers.js';

const D = Math.PI / 180;
// the blockout's keys (layout.json): [t, x, y, z, turn] — y and z never change, so `at` moves x and turn in straight
// lines between them (q-stroll); 0 deg faces the learner, 90 deg faces +x (the bench on her left), -90 walks away
const KEYS = [[0, 0.66, 0, 0.3, 0], [0.5, 0.66, 0, 0.3, 0], [0.9, 0.66, 0, 0.3, 90], [2.4, 0.66, 0, 0.3, 90],
  [3, 0.66, 0, 0.3, -90], [3.9, 0.15, 0, 0.3, -90], [4.3, 0.15, 0, 0.3, 0], [5, 0.15, 0, 0.3, 0],
  [5.4, 0.15, 0, 0.3, 90], [6.3, 0.66, 0, 0.3, 90], [7.6, 0.66, 0, 0.3, 90], [8.1, 0.66, 0, 0.3, 0],
  [10, 0.66, 0, 0.3, 0]];
const at = (v) => {
  let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++;
  const k0 = KEYS[i], k1 = KEYS[i + 1], f = Math.min(1, Math.max(0, (v - k0[0]) / (k1[0] - k0[0])));
  return [k0[1] + (k1[1] - k0[1]) * f, k0[4] + (k1[4] - k0[4]) * f];
};

function forget(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 10;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local: x from the kanji's right edge
  // the ground: a flat green strip, its top on the ground line, so the bench, the bag and her feet all rest on it
  const grass = solidProp([[G.box(1.35 * u, 0.03 * u, 0.62 * u, 0, 0.015 * u, 0), 0x5f9a4a]], 0.3);
  grass.name = 'grass';
  grass.position.set(B.maxX + 0.62 * u, floor - 0.03 * u, 0.02 * u);
  // the park bench and her handbag: library objects at their real size (the library's k), resting on their origin;
  // the bench faces the learner and stands still all loop
  const bench = OBJECTS['bench'](u * 1);
  bench.name = 'bench';
  bench.position.set(B.maxX + 0.8 * u, floor, -0.06 * u);
  const bag = OBJECTS['bag3'](u * 1);
  bag.name = 'bag';
  // name every mesh of the bag too: the scene opens a plain group up into its meshes, and the `rests` goal matches
  // thing('bag') against the support list by id, so a mesh carrying the name is what it has to find
  bag.traverse((o) => { if (o.isMesh) o.name = 'bag'; });
  // the woman: she stands and walks on the grass in front of the bench at z 0.30, at x 0.66 by the bench and x 0.15
  // where she stops; she reaches for the bag with her left hand: facing +x her left side is toward the bench (-z),
  // so every reach is a straight side-down reach, not a twist behind her back
  const who = actor('gal2', ADULT * u);
  group.add(grass, bench, bag, who.group);
  // the hand's places are where the BAG's base goes (the grip aims the palm 0.175 off it, palm down), so the two by
  // the bench sit on the seat and the hand stands over them holding the strap; the bag's keyed place
  const hug = L(0.81, 0.52, 0.4), way = L(0.76, 0.4, 0.3), seat = L(0.66, 0.24, 0), chest = L(0.72, 0.45, 0.26);
  const grab = L(0.66, 0.24, 0), onSeat = L(0.66, 0.24, -0.02);   // onSeat: the bag's base on the seat
  const RH = 0.040 * u, RS = 0.175 * u;                 // the grip radius: the hug's back face, then up the strap to the bag's top
  const AIM = new THREE.Vector3(), TOW = new THREE.Vector3(), LOOK = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const [x, turn] = at(v);
      // the clips blend, never switch (a hard Idle/Walk cut jumps a foot; the motion check fails it)
      const wk = Math.min(1, inOut(v, 3.0, 0.3, 3.9, 0.3) + inOut(v, 5.4, 0.3, 6.3, 0.3));
      who.poseBlend('Idle', t, 'Walk', 0.3, wk);
      who.group.position.set(B.maxX + x * u, floor, 0.3 * u);
      who.group.rotation.y = turn * D;
      // the bag: in her hand from 7.0 through the loop's seam to 2.1, on the bench from 2.1 to 7.0 — one test
      // covers the wrap; the held place and the keyed place blend over 0.15 s at each change
      const held = v >= 7.0 || v <= 2.1;
      const bh = held ? (v <= 2.1 ? 1 : between(v, 7.0, 7.15)) : 1 - between(v, 2.1, 2.25);
      // the hand's path: the layout's reach points, eased; while held the hand leads the bag and the bag rides on
      // the palm
      const T = timeline(v, { s1: [0.9, 0.4], s2: [1.3, 0.4], s3: [2.1, 0.5], s4: [6.3, 0.4], s5: [7.0, 0.45], s6: [7.45, 0.4] });
      // the hand's path, piecewise: hug -> way -> seat (set down), seat -> chest (let go), chest -> grab (reach and
      // take, eased so the fist comes down over the bag instead of through it), grab -> way -> hug (lift into arms)
      if (v <= 0.9) AIM.copy(hug);
      else if (v <= 1.3) AIM.copy(hug).lerp(way, T.s1);
      else if (v <= 2.1) AIM.copy(way).lerp(seat, T.s2);
      else if (v < 6.3) AIM.copy(seat).lerp(chest, T.s3);
      else if (v < 7.0) AIM.copy(chest).lerp(grab, T.s4);
      else if (v <= 7.45) AIM.copy(grab).lerp(way, T.s5);
      else AIM.copy(way).lerp(hug, T.s6);
      // the palm turns over twice: to face down over the bag for the set-down (0.9-1.7) and again for the reach
      // (6.0-6.4), and back to facing her while she lets go (2.2-2.6) and lifts the bag into her arms (7.45-7.85)
      const p = Math.min(1, inOut(v, 0.9, 0.8, 2.2, 0.4) + inOut(v, 6.0, 0.4, 7.45, 0.4));
      TOW.set(0, -Math.sin(Math.PI * 0.5 * p), Math.cos(Math.PI * 0.5 * p));
      const r = RH + (RS - RH) * p;                                // the palm rests on the hug's back, then on the bag's top
      // she lives while she acts: the two bows to the bag, the head shake at the payoff (4.35-4.95), and her looks
      // at the bag as she takes it (6.7-7.0) and in her arms (8.4-9.1, the `looks` goal)
      // the second bow eases out by 7.3 so her head is up before the bag's strap rises past it (7.35-7.45)
      const bowK = 0.5 * inOut(v, 0.9, 0.4, 2.0, 0.3) + 0.5 * inOut(v, 6.3, 0.4, 7.0, 0.3);
      const lookK = Math.min(1, inOut(v, 6.6, 0.4, 7.5, 0.3) + inOut(v, 8.1, 0.3, 9.1, 0.3));
      LOOK.copy(onSeat).lerp(AIM, bh);
      who.alive(v, { loop, seed: 3, look: group.localToWorld(LOOK), lookK });
      who.bow(bowK);
      who.shake(Math.min(1, inOut(v, 4.35, 0.2, 4.95, 0.1)), v);
      // the grip: the left hand on the bag from 7.0 through the seam to 2.1, off while the bag stays on the bench,
      // reaching for it again from 6.3 (it arrives at 6.7; the reach is 0.23 u against her 0.28 u arm)
      const gk = v <= 2.6 ? 1 : v < 6.3 ? 1 - between(v, 2.6, 3.0) : between(v, 6.3, 6.7);
      if (gk > 0) who.grip('L', group.localToWorld(AIM), TOW, r, gk);
      // the bag at the hand every frame while held (never a fixed point while the hand moves), else on the seat.
      // userData.heldBy marks it as hers while the hand is on it (as the blockout does), so the inspector reads the
      // palm resting against the bag as a grip, not as the bag passing through her; on the bench it is just the bag
      bag.userData.heldBy = bh > 0 ? who.group.uuid : undefined;
      if (bh > 0) {
        who.hold(bag, 'L', group, r);
        if (bh < 1) bag.position.lerp(onSeat, 1 - bh);
      } else bag.position.copy(onSeat);
    },
  };
}

export const SCENES = { 'q-forget': forget };