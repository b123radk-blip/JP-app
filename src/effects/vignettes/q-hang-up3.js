// 掛ける "to hang up; to let hang" (plan 131, card w1207610): a woman (gal3) takes her red coat by the loop of its
// hanger up to a brass peg on a wooden coat stand, hooks the loop over the peg and lets go with an empty hand — the coat
// stays hung there and swings on the peg while she watches it settle, then she takes it down again.
// Loop 8 s: 0-1.0 Idle, her right hand already on the loop at (0.44, 0.58, -0.20) below the peg, her eyes on the coat;
// 1.0-1.9 the lift: the loop rises 0.10u to 0.68, above the peg at 0.63, while her torso turns 0.12 rad toward the stand;
// 1.9-2.5 onto the peg: the loop drops 0.06u to 0.62, the peg inside the ring, her hand still on the loop; 2.5-2.9 she
// lets go and the arm hangs; 2.5-5.4 the coat swings on the peg about its loop (-12° by 3.1, the hem toward the learner,
// +8° by 3.7, -5° by 4.3, +2.5° by 4.9, still by 5.4) while she watches it and dips her head once (4.4-5.3); 5.0-5.4 her
// hand eases back onto the loop; 6.4-6.9 she lifts the loop off the peg (0.68) and 6.9-7.4 brings it down to the hold it
// had at t 0 (0.58); 7.4-8.0 Idle exactly as at the start, so the loop closes.
// The coat is the library object coat2 at 1.04 inside a holder whose origin is its loop (0.448u above the object's base):
// the holder's place is the loop and the swing turns about the peg, not about the hem. Her hand grips the loop from the
// front (the palm against the ring, never inside it) and the coat's place is scripted, so nothing is a.hold'd.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180, TOWARD = new THREE.Vector3(0, 0, -1);   // the loop is beyond her hand: her palm faces -z, at it

function hangUp3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local: x from the kanji's right edge
  const who = actor('gal3', ADULT * u);
  const stand = solidProp([[G.cyl(0.12 * u, 0.13 * u, 0.02 * u, 0, 0.01 * u, 0), 0x8a5a2b], [G.cyl(0.022 * u, 0.026 * u, 0.74 * u, 0, 0.37 * u, 0), 0x9a6633]], 0.3);
  stand.name = 'stand'; stand.position.copy(L(0.44, 0, -0.24));
  // the peg: one brass rod (r 0.013u, 0.22u) out of the post toward the learner, z -0.21 to +0.01 (the loop hangs on it
  // at z -0.20, its ring's back 0.005u into the post's face, on the rod's root), its front end turned up 0.035u so the
  // coat cannot slide off
  const peg = solidProp([[G.cyl(0.013 * u, 0.013 * u, 0.22 * u, 0, 0, 0.11 * u, Math.PI / 2), 0xc8a04a], [G.cyl(0.013 * u, 0.013 * u, 0.035 * u, 0, 0.015 * u, 0.22 * u), 0xc8a04a]], 0.5);
  peg.name = 'peg'; peg.position.copy(L(0.44, 0.63, -0.21));
  const coat = OBJECTS['coat2'](u * 1.04);                                        // 0.37u wide, its loop 0.448u up
  coat.name = 'coat'; coat.position.y = -0.448 * u;                               // its loop at the holder's origin
  const hanger = new THREE.Group(); hanger.add(coat);
  group.add(who.group, stand, peg, hanger);
  who.group.position.set(B.maxX + 0.7 * u, floor, 0.06 * u); who.group.rotation.y = -20 * D;   // right of the coat, clear of it
  const pegAt = L(0.44, 0.63, -0.1), w = new THREE.Vector3(), lp = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { up: [1.0, 0.9], down: [1.9, 0.6], lift: [6.4, 0.5], down2: [6.9, 0.5], off: [2.5, 0.4], on: [5.0, 0.4],
        s1: [2.5, 0.6], s2: [3.1, 0.6], s3: [3.7, 0.6], s4: [4.3, 0.6], s5: [4.9, 0.5] });
      who.pose('Idle', t);                                                        // ALWAYS first, every frame
      who.group.position.set(B.maxX + 0.7 * u, floor, 0.06 * u); who.group.rotation.y = -20 * D;
      // she watches the peg while she hangs the coat and the swinging coat afterwards; nobody stands frozen
      who.alive(v, { loop, look: group.localToWorld(w.copy(pegAt)), lookK: Math.max(inOut(v, 0.8, 0.4, 2.6, 0.4), inOut(v, 2.9, 0.4, 5.3, 0.4)) });
      who.turn('Torso', 0, -0.12 * inOut(v, 1.0, 0.4, 2.5, 0.4));                 // into the lift, straight again as she lets go
      who.turn('Head', 0.22 * inOut(v, 4.4, 0.5, 4.9, 0.4));                      // one dip as the swing settles
      // the loop's height (0.58 in her hand, 0.68 above the peg, 0.62 hung) and the swing about it: the plan's extremes
      // in turn, each eased in and out, so the coat is still from 5.4 on and where it began at 8.0
      const y = 0.58 + 0.1 * T.up - 0.06 * T.down + 0.06 * T.lift - 0.1 * T.down2;
      const pitch = -12 * T.s1 + 20 * T.s2 - 13 * T.s3 + 7.5 * T.s4 - 2.5 * T.s5;
      hanger.position.copy(L(0.44, y, -0.2)); hanger.rotation.x = pitch * D;
      // her right hand: on the loop from the first frame, off over 2.5-2.9, back on over 5.0-5.4 and on across the wrap
      const k = 1 - T.off * (1 - T.on);
      // the grip point is the loop's centre and the radius the ring's own 0.021u plus a hair: at 0.032u her palm's skin
      // stays just in front of the coat's front face through the lift, and still touches the ring (seat: touching)
      if (k > 0) who.grip('R', group.localToWorld(lp.copy(hanger.position)), TOWARD, 0.032 * u * group.getWorldScale(w).y, k);
    },
  };
}

export const SCENES = { 'q-hang-up3': hangUp3 };