// 置く "to put; to place" (plan 073b, card w1421850): a schoolkid sets her school bag down on her low table, lets go, and
// the bag stays there. Beats (loop 7 s; v is the second into the loop, nothing moves while the strokes draw):
//   0-1.0    Idle at +30°: she stands beside the low table with the bag hanging by its gold handle in front of her hips,
//            her left hand on the handle (the reach eases in over 0-0.4), looking at it.
//   0.6-1.0  she turns her head to the bag / the table (the look, ONE long window to 4.6).
//   1.0-1.4  the carry: the bag goes up off the ground and toward the table (its bottom 0.08 -> 0.30), her hand rides it.
//   1.4-1.8  the hold at the top of the carry while she bows in (the bow rises 1.4-1.8).
//   1.8-2.2  the lowering: the bag comes down onto the table top (origin y 0.48 -> 0.35; at 2.2 its bottom meets the top).
//   2.2-2.6  it stands there while her hand is still on the handle.
//   2.6-3.0  the let-go: the grip eases out and her hand comes back down to her hip; the bag does not move at all.
//   3.2-4.1  the payoff: a star pop goes off above the bag on the table (full 3.4-3.95, gone by 4.1); she straightens up
//            (the bow eases out 3.0-3.4) and nods at the bag where it stands.
//   4.9-5.3  her hand comes back above the handle and onto it again, before the bag moves.
//   5.3-5.7  she lifts it off the table up to the carry place; 5.7-6.0 it is held there.
//   6.0-6.4  and brings it back down to her side, where it was at the start.
//   6.4-7.0  Idle exactly as at t = 0 (bag at her side, hand on the handle, no bow, no look), so the loop ends where it
//            began. The bag's own place is a pure function of v, so it stands on the table while her hand is off it.
// The bag's origin is the TOP OF ITS FLAP, where its handle rises: its bottom is always 0.18u below it and the handle's
// apex 0.053u above it (the wire's own centre line 0.04u above it). She grips that LIVE wire line (r = the wire radius,
// skill hold-a-prop), so the palm's skin rests on top of the wire and the fist never goes inside the bag; the bag's place is scripted (like q-hang-up's coat), so no a.hold — hold would put
// the bag's origin at the grip's centre, 0.053u above the beat table, and would drag it off the table while she lets go.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { TEEN, pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

const D = Math.PI / 180;

function putDown2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', TEEN * u);                                       // her feet: (B.maxX + 0.26*u, floor, 0.18*u), +30°
  const table = solidProp([                                                // a child's low table (座卓): its top surface at y 0.18
    [G.box(0.30 * u, 0.04 * u, 0.26 * u, 0, 0.16 * u, 0), 0xc08a4e],
    [G.box(0.045 * u, 0.14 * u, 0.045 * u, -0.115 * u, 0.07 * u, -0.09 * u), 0x8a5f34], [G.box(0.045 * u, 0.14 * u, 0.045 * u, 0.115 * u, 0.07 * u, -0.09 * u), 0x8a5f34],
    [G.box(0.045 * u, 0.14 * u, 0.045 * u, -0.115 * u, 0.07 * u, 0.09 * u), 0x8a5f34], [G.box(0.045 * u, 0.14 * u, 0.045 * u, 0.115 * u, 0.07 * u, 0.09 * u), 0x8a5f34]], 0.35);
  table.name = 'table'; table.position.set(B.maxX + 0.56 * u, floor, -0.05 * u);           // never moved
  const bag = solidProp([                                       // the school bag, built about the TOP OF ITS FLAP (origin 0)
    [G.box(0.22 * u, 0.16 * u, 0.13 * u, 0, -0.10 * u, 0), 0x3a6ad0], [G.box(0.23 * u, 0.05 * u, 0.14 * u, 0, -0.025 * u, 0.005 * u), 0x2f56a8],
    [G.torus(0.05 * u, 0.013 * u, Math.PI, 0, -0.01 * u, 0), 0xe0b040]], 0.45);            // gold half-torus handle, apex +0.053
  bag.name = 'bag';
  const sparkle = burst(u, { s: 0.24, color: 0xffe060 }); sparkle.name = 'sparkle';        // burst is already flies
  group.add(a.group, table, bag, sparkle);
  const TMP = new THREE.Vector3(), TMP2 = new THREE.Vector3(), TMP3 = new THREE.Vector3(), loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
      // the bag's path, the plan's beat table (its origin: 0.26 at her side, 0.48 carried, 0.35 on the table top): up
      // 1.0-1.4, down onto the top 1.8-2.2, back up off it 5.3-5.7, and down to her side 6.0-6.4 (0.22u, the goal's window)
      const up = between(v, 1.0, 1.4) * (1 - between(v, 6.0, 6.4)), down = between(v, 1.8, 2.2) * (1 - between(v, 5.3, 5.7));
      const bagX = 0.50 + 0.02 * up + 0.02 * down, bagY = 0.26 + 0.22 * up - 0.13 * down, bagZ = 0.19 - 0.05 * up - 0.13 * down;
      bag.position.set(B.maxX + bagX * u, floor + bagY * u, bagZ * u);
      pop(sparkle, between(v, 3.2, 3.4) * (1 - between(v, 3.95, 4.1)), B.maxX + 0.66 * u, floor + 0.56 * u, -0.02 * u);
      a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
      a.group.position.set(B.maxX + 0.26 * u, floor, 0.18 * u); a.group.rotation.y = 30 * D;   // toward the table, whole loop
      a.bow(0.22 * inOut(v, 1.4, 0.4, 3.0, 0.4));            // she leans in while she places, and straightens up by 3.4
      // where she looks: the bag's live middle, ONE long window (overlapping windows snap the head, plan 072); a world
      // point, so the group's own place is folded in (group.localToWorld, as q-pour does)
      a.alive(v, { loop, look: group.localToWorld(TMP.set(B.maxX + bagX * u, floor + (bagY - 0.06) * u, bagZ * u)), lookK: inOut(v, 0.6, 0.4, 4.2, 0.4) });
      a.turn('Head', 0.3 * (bump(v, 3.5, 0.35) + bump(v, 4.0, 0.35)));   // she nods at the bag where it stands (never a.nod)
      // the grip: the palm against the handle's arc, never the fist inside it; k is 1 whenever she holds it (0 while the
      // bag stands on the table, so her hand goes back to the clip's Idle pose at her hip and the bag never moves with it)
      const kHold = Math.min(1, 1 - between(v, 2.6, 3.0) + between(v, 4.9, 5.3));
      // she comes back for it from ABOVE and in FRONT (the plan's beat table: above the handle by 5.0, on it by 5.3), so the
      // grip's point rides 0.097u over the live wire line (to y 0.49, the plan's waypoint) and 0.13u in front of it while she
      // reaches, and settles onto the handle over 5.0-5.3; a straight reach from her hip cuts through the bag's side
      const over = between(v, 4.4, 4.6) * (1 - between(v, 5.0, 5.3));
      a.grip('L', group.localToWorld(TMP2.set(B.maxX + bagX * u, floor + (bagY + 0.04 + 0.097 * over) * u, bagZ * u + 0.13 * over)),
        new THREE.Vector3(0, -1, 0), 0.013 * u, kHold);      // the palm's skin on the wire's top, the fist never inside it
    },
  };
}

export const SCENES = { 'q-put-down2': putDown2 };