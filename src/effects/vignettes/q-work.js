// Working (plan 169, card 働く w1451150): a workman in a hi-vis vest at a bench right of the word nails a wooden crate's
//   lid shut, then stops to set the hammer down and wipe his brow. Loop 8 s, nothing moves while the strokes draw.
//   0.0-0.9  rest: Idle, bent over the crate (bow 0.25), the hammer's grip at (0.70, 0.64, 0.10) head-up over the lid,
//            the left palm on the lid's front edge, his face on it.
//   1.0-2.62 three blows: each stroke up to the top (1.0, 1.62, 2.24) and back down on the lid (1.32, 1.94, 2.50);
//            at every blow its nail sinks 0.006 u flush and a small dust puff pops at the lid. The crate never moves.
//   2.7-4.7  the break: the bow eases out 2.6-3.0 and he stands up straight; his right hand eases 2.9-3.3 down to the
//            bench and sets the hammer down head-down (2.9-3.7, resting 3.7-5.1); his left hand leaves the crate and
//            goes up to his brow 3.3-4.6, his face up and forward, not on the crate.
//   4.7-5.5  back to work: the hand eases back 4.7-5.5 and the hammer lifts with it 5.1-5.5 to the ready grip; the
//            bow comes back in 5.1-5.5.
//   5.6-6.85 three light taps seating the nails (tops 5.6, 6.1, 6.6; taps 5.85, 6.35, 6.85), a smaller dust puff each.
//   7.3-8.0  rest again in exactly the 0.0 pose; the nails ease back up 7.4-7.9 and the dust is gone by 7.2, so the
//            loop ends where it started.
// The right hand grips the hammer's handle the whole loop (the grip poses the arm; the hammer has its own keyed path,
// set every frame, never moved by hold()); the left hand steadies the lid while he works and goes to his brow at the break.
import * as THREE from 'three';
import { acts, timeline, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { hammer, burst } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

const D = Math.PI / 180;
// the hammer's keys [t, x, y, z, pitch] (the turn -40 is constant); its origin is the grip on the handle, the head
// across x at the top: pitch 20 head-up, 175 head-down on the lid, 45 ready, 180 set down head-down on the bench
const HK = [
  [0, 0.70, 0.64, 0.10, 45], [1.0, 0.71, 0.72, 0.10, 20], [1.32, 0.70, 0.66, 0.10, 175],
  [1.62, 0.71, 0.72, 0.10, 20], [1.94, 0.67, 0.66, 0.10, 175], [2.24, 0.68, 0.72, 0.10, 20],
  [2.5, 0.64, 0.66, 0.10, 175], [2.7, 0.70, 0.64, 0.10, 45], [2.9, 0.70, 0.64, 0.10, 45],
  [3.7, 0.78, 0.42, 0.10, 180], [5.1, 0.78, 0.42, 0.10, 180], [5.5, 0.70, 0.64, 0.10, 45],
  [5.6, 0.71, 0.72, 0.10, 20], [5.85, 0.70, 0.66, 0.10, 170], [6.1, 0.68, 0.72, 0.10, 20],
  [6.35, 0.67, 0.66, 0.10, 170], [6.6, 0.68, 0.72, 0.10, 20], [6.85, 0.64, 0.66, 0.10, 170],
  [7.3, 0.70, 0.64, 0.10, 45], [8, 0.70, 0.64, 0.10, 45]];
const HB = Object.fromEntries(HK.slice(0, -1).map((k, i) => ['s' + i, [k[0], HK[i + 1][0] - k[0]]]));   // one eased beat per leg
const NAIL_AT = [1.3, 1.92, 2.48], NAIL_X = [0.69, 0.66, 0.63];   // each nail sinks at its blow, back up 7.4-7.9
const TOWARD = new THREE.Vector3(-0.86, 0.2, 0.46).normalize();   // from his hand to the crate: the palm faces the handle
const GRIP_OFF = new THREE.Vector3(0, 0, 0.004);                  // the grip centre a little toward the viewer: where the wrist twist lands the fist, the palm against the handle (measured: see the report)

function myScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), loop = 8;
  const who = actor('worker', ADULT * u);
  who.group.position.set(B.maxX + 0.82 * u, B.minY, -0.02 * u); who.group.rotation.y = -75 * D;   // beside the bench, facing left toward the crate
  const bench = solidProp([[G.box(0.36 * u, 0.24 * u, 0.26 * u, 0, 0.12 * u, 0), 0x8a5a30]], 0.3);
  bench.name = 'bench'; bench.position.set(B.maxX + 0.56 * u, B.minY, 0.06 * u);
  const crateG = new THREE.Group(); crateG.name = 'crate';   // it is nailed down on the bench: it never moves, no keys at all
  crateG.add(OBJECTS['crate'](u)); crateG.position.set(B.maxX + 0.56 * u, B.minY + 0.24 * u, 0.06 * u);
  const hamG = new THREE.Group(); hamG.name = 'hammer';
  hamG.add(hammer(0.3 * u));                                  // 0.3 scale: a 0.19 u claw hammer whose head lands on the lid
  const nails = NAIL_X.map((x, i) => {
    const n = solidProp([[G.box(0.024 * u, 0.006 * u, 0.024 * u), 0xd0d8e4], [G.box(0.007 * u, 0.014 * u, 0.007 * u, 0, -0.010 * u), 0xd0d8e4]]);
    n.name = ['nail1', 'nail2', 'nail3'][i]; n.position.set(B.maxX + x * u, B.minY + 0.492 * u, 0.11 * u); return n;
  });
  const dust = burst(u, { s: 0.03, color: 0xd8c9a8 }); dust.name = 'dust';       // the blow's puff (burst marks itself flies)
  const dustT = burst(u, { s: 0.02, color: 0xd8c9a8 });                          // the tap's smaller puff
  // the look point, the lid's front edge and the brow, in this group's frame; world every frame (the holder may be turned)
  const crateAt = new THREE.Vector3(B.maxX + 0.56 * u, B.minY + 0.36 * u, 0.06 * u), lidAt = new THREE.Vector3(B.maxX + 0.66 * u, B.minY + 0.50 * u, 0.22 * u), browAt = new THREE.Vector3(B.maxX + 0.84 * u, B.minY + 0.66 * u, 0);
  group.add(who.group, bench, crateG, hamG, dust, dustT, ...nails);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      const HT = timeline(v, HB);                                            // each hammer leg eased smooth, never a hard switch
      const hi = Math.max(0, Math.min(HK.findLastIndex((k) => v >= k[0]), HK.length - 2));
      const val = (j) => HK[hi][j] + (HK[hi + 1][j] - HK[hi][j]) * HT['s' + hi];   // the key between the two keys around v
      const kLook = inOut(v, 0.1, 0.4, 2.1, 0.4) + inOut(v, 5.0, 0.4, 6.6, 0.4);   // his face on the crate while he works, up through the break
      const bowK = 0.25 * Math.max(inOut(v, 0, 0.4, 2.6, 0.4), inOut(v, 5.1, 0.4, 7.5, 0.4));   // bent over the work, straight for the break
      const kLid = Math.max(1 - between(v, 2.6, 3.0), between(v, 5.0, 5.4));   // the left palm on the lid: 1 on [0, 3.0] and [5.0, 8], 0 across the break
      const kBrow = inOut(v, 3.3, 0.4, 4.6, 0.4);                             // ...then up to his brow 3.3-4.6
      who.pose('Idle', t);
      who.group.position.set(B.maxX + 0.82 * u, B.minY, -0.02 * u); who.group.rotation.y = -75 * D;
      who.alive(pre ? 0 : v, { loop, look: group.localToWorld(crateAt.clone()), lookK: kLook, seed: 1 });   // v = 0 in pre, so the setup pose is exactly the t+0 pose
      who.bow(bowK);
      // the hammer: its own keyed path (the grip stays at the hand; the pitch 20 <-> 175 is the stroke)
      hamG.position.set(B.maxX + val(1) * u, B.minY + val(2) * u, val(3) * u);
      hamG.rotation.set(val(4) * D, -40 * D, 0);
      // the nails: 0.492 until their blow, 0.486 flush by +0.1 s, back up 7.4-7.9 (the crate itself never moves)
      for (const [i, n] of nails.entries()) n.position.y = B.minY + (0.492 - 0.006 * inOut(v, NAIL_AT[i], 0.1, 7.4, 0.5)) * u;
      // the dust: a puff at each blow and each tap, gone by 7.15
      pop(dust, bump(v, 1.32, 0.3) + bump(v, 1.94, 0.3) + bump(v, 2.5, 0.3), B.maxX + 0.62 * u, B.minY + 0.52 * u, 0.10 * u);
      pop(dustT, bump(v, 5.85, 0.3) + bump(v, 6.35, 0.3) + bump(v, 6.85, 0.3), B.maxX + 0.62 * u, B.minY + 0.52 * u, 0.10 * u);
      // the hands: the right one grips the hammer's handle the whole loop (never released, even set down on the bench);
      // the left one steadies the lid while he works and wipes his brow at the break. The grip radius is 0 and the
      // centre a touch toward the viewer: the plan's r 0.012 put the fist through the hammer's head at the break, and
      // the wrist twist swings the fist off the handle; these two numbers, measured, make the palm rest on it (report)
      who.grip('R', group.localToWorld(hamG.position.clone().add(GRIP_OFF)), TOWARD, 0, 1);
      who.handTo('L', group.localToWorld(lidAt.clone()), kLid); who.handTo('L', group.localToWorld(browAt.clone()), kBrow);
    },
  };
}

export const SCENES = { 'q-work': myScene };