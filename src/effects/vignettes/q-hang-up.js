// 掛ける "to hang up; to let hang" (plan 068, card w1207610): a woman stands beside the word with a red coat in her
// left hand. 0-0.5 Idle facing the learner, the coat held low at her left front, her hand on the collar; 0.5-1.2 she
// turns to the rack (+35°) and lifts the coat up over the peg's ball (collar 0.71,0.63,0.0); 1.15-1.6 the collar slips
// down over the peg (0.71,0.526,-0.05) and her hand eases off; 1.6-2.0 she lets go, the hand drops to her side;
// 1.7-3.9 the coat hangs from the peg and swings (pitch 16°→-14°→9°→-5°→2°→0, dying out), she watches and nods;
// 3.9-4.4 the hand reaches the collar again and lifts it straight up over the ball; 4.6-4.9 down at the peg
// (0.72,0.48,-0.04); 4.9-6.0 out and down to the carry point (0.75,0.42,0.18); 4.6-5.4 she turns back to the learner;
// 6-7 Idle exactly as at the start, so the loop ends where it began. The coat's origin is the collar's centre — the
// point that goes over the peg; it carries userData.flies (it hangs in the air on the peg, nothing holds it).
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { G, mesh, merge, solid } from '../pieces/shape-kit.js';

const D = Math.PI / 180;

function hangUp(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal', ADULT * u);                                       // her feet at (0.44, 0, 0.14): she never walks
  const rack = new THREE.Group(); rack.name = 'rack';
  const wood = mesh(merge([G.cyl(0.09 * u, 0.11 * u, 0.03 * u, 0, 0.015 * u, 0), G.cyl(0.028 * u, 0.034 * u, 0.5 * u, 0, 0.25 * u, 0),
    G.box(0.3 * u, 0.042 * u, 0.042 * u, -0.15 * u, 0.48 * u, 0)]), solid(0x8a5a30, 0.35)); wood.name = 'rackWood';   // the arm merged into the wood
  const peg = mesh(merge([G.cyl(0.019 * u, 0.019 * u, 0.05 * u, -0.27 * u, 0.526 * u, 0), G.sphere(0.03 * u, -0.27 * u, 0.581 * u, 0)]), solid(0xc8a04a, 0.5)); peg.name = 'peg';
  rack.add(wood, peg); rack.position.set(B.maxX + 0.98 * u, floor, -0.05 * u);
  const coat = new THREE.Group(); coat.name = 'coat'; coat.userData.flies = true;      // origin: the collar's centre = the peg
  const collar = mesh(G.torus(0.05 * u, 0.015 * u).rotateX(Math.PI / 2), solid(0xe8695a, 0.45)); collar.name = 'collar';   // a neck ring, hole up and down
  const body = mesh(merge([G.box(0.2 * u, 0.26 * u, 0.06 * u, 0, -0.23 * u, 0), G.box(0.06 * u, 0.18 * u, 0.06 * u, -0.12 * u, -0.21 * u, 0, 0.18),
    G.box(0.06 * u, 0.18 * u, 0.06 * u, 0.12 * u, -0.21 * u, 0, -0.18), G.box(0.2 * u, 0.045 * u, 0.05 * u, 0, -0.13 * u, 0)]), solid(0xc93f34, 0.42)); body.name = 'coatBody';
  const placket = mesh(G.box(0.04 * u, 0.22 * u, 0.014 * u, 0, -0.23 * u, 0.035 * u), solid(0xf2e6d2, 0.5)); placket.name = 'placket';   // touches the body's front face, never inside it
  coat.add(collar, body, placket);
  for (const p of coat.children) p.userData.flies = true;      // the hanging body is in the air on the peg on purpose (the fault scan reads each mesh)
  group.add(a.group, rack, coat);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const T = timeline(v, { lift: [0.5, 0.65], seat: [1.15, 0.45], off: [3.9, 0.5], down: [4.6, 0.3], out: [4.9, 0.5], outx: [4.9, 1.1], outz: [5.4, 0.6],
        s1: [1.6, 0.15], s2: [1.75, 0.5], s3: [2.25, 0.45], s4: [2.7, 0.4], s5: [3.1, 0.4], s6: [3.5, 0.4] });   // the swing's keys: 16,-14,9,-5,2,0 at 1.75..3.9
      a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
      a.group.position.set(B.maxX + 0.44 * u, floor, 0.14 * u);
      a.group.rotation.y = 35 * between(v, 0.5, 1.2) * (1 - between(v, 4.6, 5.4)) * D;   // 0° -> +35° (the rack) -> 0°
      a.bow(0.18 * bump(v, 0.5, 1.3) + 0.12 * bump(v, 4.0, 1.2));                        // she leans into the rack twice
      a.turn('Head', 0.2 * inOut(v, 2.5, 0.4, 2.9, 0.4));      // she nods at the coat hanging there (never a.nod: it comes out 0)
      // the coat's own path, a pure function of v (the plan's beat table is the truth): carried -> up over the ball ->
      // onto the peg -> hangs and swings about the peg (its middle never moves) -> straight up off the peg -> down at
      // the peg -> out and down to carried; each segment eases in and out, and the lift-off rises before it moves forward
      const px = 0.75 - 0.04 * T.lift + 0.01 * T.down + 0.03 * T.outx;
      const py = 0.42 + 0.21 * T.lift - 0.104 * T.seat + 0.104 * T.off - 0.15 * T.down - 0.06 * T.out;
      const pz = 0.18 - 0.18 * T.lift - 0.05 * T.seat + 0.01 * T.down + 0.2 * T.out + 0.02 * T.outz;
      const pitch = 16 * T.s1 - 30 * T.s2 + 23 * T.s3 - 14 * T.s4 + 7 * T.s5 - 2 * T.s6;
      coat.position.set(B.maxX + px * u, floor + py * u, pz * u);
      coat.rotation.set(pitch * D, 0, 0);
      // the left hand (skill hold-a-prop): the palm's surface against the collar's ring, never the fist inside it; the
      // collar's LIVE middle every frame, toward from her chest to the collar, kept flat so her arm stays above the
      // coat's shoulder band. On for the carry and the take-off; while the coat hangs the hand rests at her side at
      // (0.54, 0.38, 0.24) (Idle alone leaves it 0.02u from the swaying coat). 1 at both ends of the loop, so the wrap
      // does not jump. No a.hold: the coat's place is scripted.
      const mid = group.localToWorld(coat.position.clone()), toward = mid.clone().sub(a.at('chest'));
      toward.y = 0; toward.normalize();   // flat, from the side: her fist stays at the collar's height, her arm above the coat's shoulder band
      const kGrip = 1 - between(v, 1.6, 2.0) + between(v, 3.9, 4.3);
      a.grip('L', mid, toward, 0.065 * u, kGrip, { down: 0.2 });   // the elbow pole lifted: it no longer sags into the coat's sleeves
      a.handTo('L', new THREE.Vector3(B.maxX + 0.54 * u, floor + 0.38 * u, 0.24 * u), between(v, 1.6, 2.0) * (1 - between(v, 3.5, 3.9)));
      // her right hand stays at her side: nothing is called for it, the clip's Idle pose is enough.
    },
  };
}

export const SCENES = { 'q-hang-up': hangUp };