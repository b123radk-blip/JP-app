// 吸う (plan 167, card w1228260): a man right of the word takes a deep breath in. Loop 7 s: 0-0.9 Idle, hands at his
// sides, no air; 0.9-1.6 both hands rise to chest height (in over 0.4 s, there from 1.3), his chin lifts a little;
// 1.2-2.9 six pale air streaks appear right of him and stream down-left into his face, each shrinking to nothing 0.10u
// short of his mouth (the fan slides 0.13u toward him), his torso tips back and he watches them come; 2.9-3.9 he HOLDS
// the full breath: everything stops, only alive's tiny weight shift goes on; 3.9-4.6 his torso and head tip return;
// 5.0-5.5 his hands ease down to his sides; 5.5-7.0 Idle as at 0, so the loop ends where it started. No streak ever
// leaves his face: air going out would read as 吐く "breathe out".
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { smooth } from '../pieces/util.js';                     // the easing timeline.js uses for its beats
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { G, mesh, solid } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

const D = Math.PI / 180, F0 = new THREE.Vector3(), S1 = new THREE.Vector3(), E1 = new THREE.Vector3(), Wp = new THREE.Vector3(), LW = new THREE.Vector3();

function inhale(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const W = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // x from the kanji's right edge, y up from the ground line
  const who = actor('guy', ADULT * u);
  who.group.position.copy(W(0.4, 0, 0.14)); who.group.rotation.y = 22 * D;          // turned 22° toward the learner's right
  // the air: six pale bars in a group named 'air' (its origin at the fan's middle, so the whole fan can slide as one)
  const air = new THREE.Group();
  air.name = 'air'; air.userData.flies = true;
  air.position.copy(W(0.86, 0.65, 0.15));
  const geo = G.box(0.14 * u, 0.045 * u, 0.045 * u, 0, 0, 0), mat = solid(0xe4f4ff);
  const bars = [];
  for (let i = 0; i < 6; i++) {
    const m = mesh(geo, mat); m.name = 'air'; m.rotation.z = 0.22; m.userData.flies = true;
    m.position.set((0.74 + 0.05 * i - 0.86) * u, (0.78 - 0.05 * i - 0.65) * u, (0.13 + 0.025 * (i % 3) - 0.15) * u);
    bars.push(m); air.add(m);
  }
  group.add(who.group, air);
  const loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      who.pose('Idle', t);                                                      // ALWAYS first, every frame, before any gesture
      group.updateWorldMatrix(true, true);
      const kLook = inOut(v, 1.3, 0.5, 2.9, 0.1);                                // he watches the streaks come
      who.alive(v, { loop, look: group.localToWorld(LW.copy(air.position)), lookK: kLook });
      // the hands come up to chest height (in over 0.4 s, home again after 5.0) and his chin lifts a little
      const k1 = inOut(v, 0.9, 0.4, 5.0, 0.4);
      who.handTo('R', group.localToWorld(Wp.copy(W(0.50, 0.52, 0.24))), k1);
      who.handTo('L', group.localToWorld(Wp.copy(W(0.32, 0.50, 0.22))), k1);
      who.turn('Head', -0.06 * inOut(v, 0.9, 1.2, 3.9, 0.4));
      who.turn('Torso', -0.07 * inOut(v, 1.3, 1.4, 3.9, 0.4));                   // tips back while the breath is drawn in, holds until 3.9, settles by 4.3
      // the fan slides 0.13u toward him during the inhale and eases back while the streaks are hidden
      const kSlide = inOut(v, 1.2, 1.7, 4.4, 0.5);                               // up by 2.9, back to 0 while the streaks are hidden (before the wrap)
      air.visible = v >= 1.2 && v < 4.4;
      air.position.copy(W(0.86 - 0.13 * kSlide, 0.65, 0.15));
      // F, the point the air is drawn into: his face point from the model every frame, never hard-coded (into group space)
      who.at('mouth', F0); group.worldToLocal(F0);
      for (let i = 0; i < 6; i++) {
        const m = bars[i], kI = smooth(between(v, 1.2 + 0.1 * i, 3.0 + 0.1 * i));   // each streak is gone at his face just after 2.9 (staggered)
        S1.copy(W(0.74 + 0.05 * i, 0.78 - 0.05 * i, 0.13 + 0.025 * (i % 3)));
        E1.copy(F0).addScaledVector(S1.clone().sub(F0).normalize(), 0.10 * u);   // 0.10u short of the face along the line from it
        m.position.lerpVectors(S1, E1, kI).sub(air.position);
        m.scale.setScalar(Math.max(1 - kI * kI, 1e-3));                          // shrinks slowly at first, then fast as it reaches his face
      }
    },
  };
}

export const SCENES = { 'q-inhale': inhale };