// ÃÂ§ÃÂ½ÃÂ®ÃÂ£ÃÂÃÂ "to put; to place" (plan 134, card w1421850): a man (guy2) stands at the entryway where his closed umbrella
// stands tip-down in its round umbrella stand by the wooden step. He takes it out by the gold hooked handle, holds it
// out and looks it over while the house dog (shiba) hops over to watch, then puts it back tip-down in the stand, lets
// go and stands up: it stays there in its place, and the loop ends with it exactly where it began.
// Loop 8 s (nothing moves while the strokes draw):
//   0.0-0.1  Idle, facing the learner, his left hand at his side; the umbrella tip-down in the stand, its tip on the
//            stand's floor at (1.0, 0.015, 0.26) and the grip on its straight handle part at (1.0, 0.425, 0.26).
//   0.1-0.5  his left hand rises in open air, clear of the furled canopy, to the waypoint (0.98, 0.56, 0.12).
//   0.3-1.1  his body turns 0ÃÂÃÂ° -> 20ÃÂÃÂ° toward the stand.
//   0.5-0.9  the hand comes back to the hook and the grip closes on it, above the canopy's top.
//   0.9-1.6  he lifts the umbrella up out of its stand: its tip goes from (1.0, 0.015, 0.26) to (0.98, 0.13, 0.28).
//   1.0-5.6  he looks at the umbrella (at the stand while he lowers it back into it); 1.2-5.2 he bows 0.35 to look at it.
//   1.6-4.6  the hold: the umbrella stands still in his hand while he looks at it; 3.15-3.95 the dog hops over to watch
//            (x 0.32 -> 0.42 -> 0.34 -> 0.40 -> 0.32, one small hop per step).
//   4.6-5.4  he lowers it back into the stand: the tip onto the stand's floor, the hook still up, the bundle clear of
//            the rim (r 0.089 < 0.105).
//   5.2-6.0  his body turns back from 20ÃÂÃÂ° to 0ÃÂÃÂ°.
//   5.4-5.8  he lets go: the hand draws back from the hook to a point behind the canopy (x 1.06, y 0.5, z 0.06 ÃÂ¢ÃÂÃÂ clear
//            of its furled bundle, whose front face is at z 0.17), the grip opens there and the hand eases home.
//   5.8-8.0  Idle: the umbrella stands in the stand exactly where it was at t 0, so the loop ends where it began.
// The umbrella is the library object stood up out of its 55ÃÂÃÂ° lean and flipped tip-down (that is how an umbrella stands
// in its stand, and how it hangs from the hand while it is taken out); its Group's origin is its tip, on the floor.
// His hand grips the straight part of the hooked handle (0.41u above the tip, the hook tube's own radius 0.011u), so
// the palm rests against the hook's skin and no fist is inside it, and the umbrella's place is scripted, so nothing is
// a.hold'd.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180, HOOK = 0.41;                  // the hooked handle's straight part, above the umbrella's tip
const TOWARD = new THREE.Vector3(0.832, 0, 0.555);    // from his hand to the hook: the way he stands to the stand

function putDown3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local: x from the kanji's right edge
  const who = actor('guy2', ADULT * u), dog = actor('shiba', 0.4 * u);
  dog.group.name = 'shiba';                                                          // the goals name the dog
  // the entryway: a wall behind everything, the wooden step to the right, and the round umbrella stand on the floor
  const wall = solidProp([[G.box(1.3 * u, 0.98 * u, 0.05 * u, 0, 0.49 * u, 0), 0xc8b394]], 0.3);
  wall.name = 'wall'; wall.position.copy(L(0.62, 0, -0.3));
  const step = solidProp([[G.box(0.26 * u, 0.24 * u, 0.38 * u, 0, 0.12 * u, 0), 0x7a5433]], 0.3);
  step.name = 'step'; step.position.copy(L(1.2, 0, -0.08));
  const stand = solidProp([[G.lathe([[0.118 * u, 0], [0.118 * u, 0.02 * u], [0.114 * u, 0.1 * u], [0.105 * u, 0.1 * u], [0.105 * u, 0.02 * u], [0, 0.015 * u]], 0, 0, 0), 0x5a3d26]], 0.3);
  stand.name = 'stand'; stand.position.copy(L(1.0, 0, 0.26));
  // the closed umbrella: stood up out of the library's 55ÃÂÃÂ° lean, flipped tip-down, and re-centred on its tip
  const um = OBJECTS['umbrella'](u, { closed: 1 });
  um.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-Math.SQRT1_2, 0, Math.SQRT1_2), -0.9599));
  um.rotateX(Math.PI);
  um.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(um);
  um.position.x -= (b.min.x + b.max.x) / 2; um.position.z -= (b.min.z + b.max.z) / 2; um.position.y -= b.min.y;
  const umbrella = new THREE.Group(); umbrella.name = 'umbrella'; umbrella.add(um);
  group.add(who.group, dog.group, wall, step, stand, umbrella);
  const way = L(0.98, 0.56, 0.12), free = L(1.06, 0.5, 0.06);                        // the hand's two safe waypoints
  const inStand = L(1.0, 0.015, 0.26), inHand = L(0.98, 0.13, 0.28);                 // the umbrella's tip
  const standRim = L(1.0, 0.1, 0.26), w = new THREE.Vector3(), hook = new THREE.Vector3(), look = new THREE.Vector3(), at = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { reach: [0.1, 0.4], grip: [0.5, 0.4], turn: [0.3, 0.8], lift: [0.9, 0.7], lower: [4.6, 0.8],
        turnBack: [5.2, 0.8], off: [5.4, 0.4], home: [5.5, 0.3], h1: [3.15, 0.2, 'linear'], h2: [3.35, 0.2, 'linear'], h3: [3.55, 0.2, 'linear'], h4: [3.75, 0.2, 'linear'] });
      who.pose('Idle', t);                                                        // ALWAYS first, every frame
      who.group.position.set(B.maxX + 0.82 * u, floor, 0.14 * u);
      who.group.rotation.y = 20 * D * (T.turn - T.turnBack);
      // the umbrella's tip: on the stand's floor, up in his hand, and back down onto the floor before the hand lets go
      const f = T.lift * (1 - T.lower);
      umbrella.position.set(lerp(inStand.x, inHand.x, f), lerp(inStand.y, inHand.y, f), lerp(inStand.z, inHand.z, f));
      // the hooked handle's straight part: the umbrella's tip and HOOK up
      hook.set(umbrella.position.x, umbrella.position.y + HOOK * u, umbrella.position.z);
      // he lives while he works: his head on the umbrella's hook, and on the stand once it is going back into it
      look.copy(hook).lerp(standRim, T.lower);
      who.alive(v, { loop, seed: 2, look: group.localToWorld(look), lookK: inOut(v, 1.0, 0.4, 5.2, 0.4) });
      who.bow(0.35 * inOut(v, 1.2, 0.4, 5.2, 0.4));
      // the two-stage hand: up in open air clear of the canopy, then back to the hook with the grip closing on it; the
      // release draws it back to the far waypoint (clear of the bundle it has just put down) and lets go there
      const k = Math.max(T.reach, T.grip) * (1 - T.home);
      if (k > 0) who.grip('L', group.localToWorld(at.copy(way).lerp(hook, T.grip).lerp(free, T.off)), TOWARD, 0.011 * u * group.getWorldScale(w).y, k);
      // the dog hops over to watch (the plan's x keys, a small hop over each of them), then waits again
      const hop = bump(v, 3.15, 0.2) + bump(v, 3.35, 0.2) + bump(v, 3.55, 0.2) + bump(v, 3.75, 0.2);
      dog.pose('Idle', t);
      dog.group.position.set(B.maxX + (0.32 + 0.1 * T.h1 - 0.08 * T.h2 + 0.06 * T.h3 - 0.08 * T.h4) * u, floor + 0.02 * u * hop, 0.2 * u);
      dog.group.rotation.y = 55 * D;
    },
  };
}

export const SCENES = { 'q-put-down3': putDown3 };
