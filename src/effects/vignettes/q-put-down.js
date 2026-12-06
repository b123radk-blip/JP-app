// Putting (plan 063, card 置く): a woman stands beside the word holding a cup in her left hand; she turns to the little
// wooden table next to her, looks down at it, and sets the cup down on the gold ring in the middle of its top. The ring
// pulses as it lands; she lets go, the cup stays there, she straightens up, turns back and nods: it is put. The cup then
// shrinks away on the ring and pops back into her hand, so the loop ends where it began. Loop 8 s:
//   0.0-0.9  Idle, the cup in her left hand at chest height (its bottom (0.84, 0.52, 0.24), clear of her hair)
//   0.9-1.6  she turns 12° -> 45° toward the table and her head tips down at it
//   1.5-1.7  her grip eases onto the cup's upper side; 1.2-2.8 she bows 0.3 in and out
//   1.6-2.4  the cup goes down onto the ring: bottom (0.84, 0.52, 0.24) -> (0.88, 0.36, 0.03), her hand rides its side
//   2.4-2.75 the ring pulses once (bump at 2.5) as the cup lands; the cup does not move
//   2.9-3.4  she lets go: grip 1 -> 0, her hand drops back to her side; the cup stays
//   3.4-4.4  she straightens up and turns back to 12°; her head lifts
//   4.4-6.3  Idle, she looks at the cup and gives one small nod; the cup does not move
//   6.5-6.8  the cup shrinks to nothing on the ring; out of sight 6.8-7.15 (it moves back to her hand while invisible)
//   7.15-7.5 it pops back into her hand at (0.84, 0.52, 0.24); 7.5-8.0 Idle as at the start
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const MID = new THREE.Vector3(), TOWARD = new THREE.Vector3(), CHEST = new THREE.Vector3(), WS = new THREE.Vector3();

function putDown(ctx, spec, stage) {
  const D = Math.PI / 180, u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', ADULT * u);
  const table = solidProp([                                              // the little wooden table: its bottom middle is the origin
    [G.box(0.38 * u, 0.035 * u, 0.24 * u, 0, 0.345 * u, 0), 0x9a6a3a],
    [G.cyl(0.018 * u, 0.018 * u, 0.33 * u, -0.16 * u, 0.165 * u, -0.09 * u), 0x7a4a28],
    [G.cyl(0.018 * u, 0.018 * u, 0.33 * u, 0.16 * u, 0.165 * u, -0.09 * u), 0x7a4a28],
    [G.cyl(0.018 * u, 0.018 * u, 0.33 * u, -0.16 * u, 0.165 * u, 0.09 * u), 0x7a4a28],
    [G.cyl(0.018 * u, 0.018 * u, 0.33 * u, 0.16 * u, 0.165 * u, 0.09 * u), 0x7a4a28],
  ], 0.32);
  const spot = solidProp([[G.torus(0.12 * u, 0.014 * u).rotateX(Math.PI / 2), 0xffd75e]], 0.9);   // the gold ring painted on the top
  const cup = solidProp([                                                 // its origin is its bottom middle: a tapered cup with a handle on +x
    [G.cyl(0.11 * u, 0.085 * u, 0.15 * u, 0, 0.075 * u, 0, 0, 0, 0, 20), 0xf4efe6],
    [G.torus(0.045 * u, 0.014 * u, 0, 0.11 * u, 0.085 * u, 0), 0x3a6ad0],
  ], 0.3);
  table.name = 'table'; spot.name = 'spot'; cup.name = 'cup';
  table.position.set(B.maxX + 0.88 * u, floor, 0);
  spot.position.set(B.maxX + 0.88 * u, floor + 0.37 * u, 0.03 * u);
  group.add(a.group, table, spot, cup);
  const loop = 8, R = 0.11 * u;                                            // the cup's radius: the palm rests against it, never inside
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      a.pose('Idle', t);                                                   // ALWAYS first, every frame
      a.group.position.set(B.maxX + 0.42 * u, floor, 0.10 * u);            // her feet never leave the spot
      a.group.rotation.y = 12 * D + 33 * D * between(v, 0.9, 1.6) * (1 - between(v, 3.4, 4.4));   // 12° -> 45° -> 12°
      a.bow(0.3 * inOut(v, 1.2, 0.4, 2.4, 0.4));                           // bends toward the table: in 1.2-1.6, out 2.4-2.8
      a.turn('Head', 0.25 * inOut(v, 0.9, 0.7, 3.4, 1.0));                 // looks down at the table top, then lifts again
      // the cup's own path (pure function of v): held -> down on the ring -> hidden -> back in the hand
      const k = between(v, 1.6, 2.4) * (1 - between(v, 6.8, 7.15));    // 0 while held, 1 on the ring, back to 0 while hidden
      cup.position.set(B.maxX + (0.84 + (0.88 - 0.84) * k) * u, floor + (0.52 + (0.36 - 0.52) * k) * u, (0.24 + (0.03 - 0.24) * k) * u);
      cup.rotation.set(0, 0, 0);                                       // it never tips: it stands upright
      const gone = between(v, 6.5, 6.8) * (1 - between(v, 7.15, 7.5)); // 1 while it is out of sight
      pop(cup, 1 - gone, cup.position.x, cup.position.y, cup.position.z);
      // her hand: on the cup's side while she carries and sets it, off it afterwards (grip on the cup's live middle, in world space)
      const hold = between(v, 1.5, 1.7) * (1 - between(v, 2.9, 3.4));  // grip in, grip out
      MID.copy(cup.position); MID.y += 0.11 * u;                             // the cup's upper side, where it is widest
      group.localToWorld(MID);                                         // the cup's position is group-local; grip wants world
      a.at('chest', CHEST);
      TOWARD.copy(MID).sub(CHEST).normalize();
      a.grip('L', MID, TOWARD, R * group.getWorldScale(WS).y, hold);
      spot.scale.setScalar(1 + 0.12 * bump(v, 2.4, 0.3));                 // the ring pulses once as the cup lands
      a.turn('Head', 0.2 * inOut(v, 4.8, 0.5, 5.8, 0.5));                  // one small nod at the cup she has put down
    },
  };
}

export const SCENES = { 'q-put-down': putDown };