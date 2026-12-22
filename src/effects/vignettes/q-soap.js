// Lathering (plan 198, card 石鹸 w1382590): a teen girl holds a pink soap bar in her left hand at hip height and rubs
// its top with her right hand, four strokes (1.0-3.4); white lather swells over the bar into a mound (3.8-4.4); a bubble
// breaks off the mound's crown and floats up-left toward the learner to pop (4.4-5.6); at the pop she flinches — her
// right hand snaps up beside the mound (5.5-5.9) and her head lifts — then she settles back down to the bar (6.1-7.5);
// the lather shrinks away (6.6-7.0). Loop 8 s; the bar does not move, only the hands, the lather and the bubble.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { places, between } from './helpers.js';
import { many, flies } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { TEEN, pop } from './q-common.js';

const N = 14;                                                  // lather bubbles in the mound
const A = [0.316, 0.487, 0.212], B = [0.501, 0.487, 0.212];    // the two ends of a scrub stroke across the bar's top
const REST = [0.438, 0.36, 0.04], FLINCH = [0.363, 0.6, 0.12]; // the right hand's rest and its startle point
const WP = [0.48, 0.54, 0.07], UP = [0.4, 0.56, 0.1];           // the drop's waypoint over the bar's back edge, and the reach's lift over its top-left edge (straight lines cut the corner)
const FC = [0.37, 0.5, 0.04];                                   // the flinch's waypoint in front of the bar (z under its front face 0.125), so the fist clears its corner on the way up
const FLY0 = [0.358, 0.545, 0.22], FLY1 = [0.318, 0.66, 0.34]; // the bubble: the mound's crown, up-left and toward the learner
const HOLD = [0.6, 0.38, 0.17];                              // the left palm against the bar's +x side face (the bar is 0.25u long: its middle is no place for a fist)

function soapScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const who = actor('gal2', TEEN * u);
  const soap = OBJECTS['soap'](u * 1.054);                     // the picture-book pink bar, resting on its origin (bottom middle)
  const foam = many([[G.sphere(u, 0, 0, 0), 0xffffff]], N, 0.6);   // unit spheres, each scaled to its own size
  const bubble = flies(solidProp([[G.sphere(0.025 * u, 0, 0, 0), 0xe8f6ff]], 0.7));
  soap.name = 'soap'; foam.name = 'foam'; bubble.name = 'bubble';
  const P = (p) => L(p[0], p[1], p[2]);
  const b0 = P(FLY0), b1 = P(FLY1);
  const hand = new THREE.Vector3(), to = (p, k) => { hand.x += (p[0] - hand.x) * k; hand.y += (p[1] - hand.y) * k; hand.z += (p[2] - hand.z) * k; };
  for (let i = 0; i < N; i++) {                                // the mound: a centre bubble, two even rings and a top knob, so the
    let dx = 0, dy = 0.06, dz = 0, k = 0.052;                   // pool's box stays centred on the mesh point (the offset goal)
    if (i > 0 && i <= 6) { const a = (i - 1) / 6 * Math.PI * 2; dx = Math.cos(a) * 0.045; dz = Math.sin(a) * 0.032; dy = 0.05; k = 0.036; }
    else if (i > 6 && i <= 12) { const a = (i - 7) / 6 * Math.PI * 2 + 0.5; dx = Math.cos(a) * 0.078; dz = Math.sin(a) * 0.055; dy = 0.028; k = 0.031; }
    else { dy = 0.1; k = 0.034; }
    foam.set(i, dx * u, dy * u, dz * u, k);                    // many() takes world units
  }
  foam.commit();
  group.add(who.group, soap, foam, bubble);
  const loop = 8;
  return {
    group,
    step(t) {
      const A_ = acts(ctx, t, loop), pre = A_.u < 0, v = pre ? 0 : A_.v;   // nothing moves while the strokes draw
      const T = timeline(v, { lift: [1.0, 0.35], s1: [1.35, 0.25], s2: [1.6, 0.6], s3: [2.2, 0.6], s4: [2.8, 0.6], away: [3.4, 0.16], down: [3.56, 0.3], up1: [5.5, 0.25], up2: [5.75, 0.15], back: [6.1, 1.4], reach: [1.0, 0.4], release: [7.5, 0.5] });
      who.pose('Idle', t);
      who.group.position.copy(L(0.6, 0, 0.107)); who.group.rotation.y = 0;   // facing the learner
      const look = W(0.458, 0.385, 0.17);                      // world point: the group is placed by the app, not here
      who.alive(v, { loop, seed: 3, look, lookK: inOut(v, 4.4, 0.4, 6.4, 0.4) });   // she watches the lather from 4.4 to 6.8
      who.turn('Head', -0.19 * inOut(v, 5.5, 0.4, 5.9, 0.4));                // the head lifts with the flinch (negative pitch lifts), back to 0 by 6.3
      // the left hand holds the bar at hip height the whole loop: the palm against its side face, the bar never inside the fist
      who.grip('L', W(HOLD[0], HOLD[1], HOLD[2]), new THREE.Vector3(-1, 0, 0), 0.012 * u, 1);
      soap.position.copy(L(0.458, 0.3, 0.17));                 // the bar does not move this loop: one place, hip height
      // the right hand: onto the bar's top, four strokes across it, down to rest, up at the pop, down again
      hand.set(REST[0], REST[1], REST[2]);
      to(UP, T.lift); to(A, T.s1); to(B, T.s2); to(A, T.s3); to(B, T.s4); to(WP, T.away); to(REST, T.down); to(FC, T.up1); to(FLINCH, T.up2); to(REST, T.back);
      who.handTo('R', W(hand.x, hand.y, hand.z), T.reach * (1 - T.release), { out: 0.6, down: -0.4 });   // the elbow folds up and out: the forearm stays above the bar's top
      // the lather: swells over the bar (3.8-4.4), shrinks away (6.6-7.0); hidden outside [3.8, 7.0]
      pop(foam, between(v, 3.8, 4.4) * (1 - between(v, 6.6, 7.0)), ...L(0.411, 0.44, 0.212).toArray());
      // the bubble: breaks off the crown at 4.4, drifts up-left for 1.1 s, shrinks to nothing by 5.6 (the pop)
      const fly = between(v, 4.4, 5.5), gone = 1 - between(v, 5.45, 5.6);
      bubble.position.lerpVectors(b0, b1, fly);
      bubble.scale.setScalar(Math.max(1e-4, gone));
      bubble.visible = !pre && v >= 4.4 && v < 5.6;
    },
  };
}

export const SCENES = { 'q-soap': soapScene };