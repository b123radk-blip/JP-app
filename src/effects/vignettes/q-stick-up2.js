// 貼る (card w1427900, plans/qwen/queue/075b-haru-build.md): a girl pastes a poster on a wall.
// 0.0-0.7 Idle facing the learner, the red poster on the wall beside her; 0.7-1.1 her left hand rises to the poster's
//   face, her body turns toward the wall (+22°) and leans in; 1.1-1.9 she presses and smooths down, palm sweeping the
//   poster's face top to bottom; 1.9-2.5 the pat: a firm little press settles it flat against the wall; 2.5-3.0 her hand
//   withdraws, she turns back to the learner and straightens; 3.0-4.2 a breath and a glance; 4.2-5.0 the nod (~15°):
//   done, it is stuck; 5.0-5.8 settle; 5.8-7.0 Idle exactly as at the start, so the loop closes.
// The poster is constant the whole loop (stuck on the wall; flies = true so the inspection does not call it floating);
// the girl never walks: her feet stay at (0.45, 0, 0.08) for the whole loop.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, lerp } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const D = Math.PI / 180;                                  // 22 * inOut(...) * D: degrees to radians

function stickUp2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', ADULT * u), loop = 7;
  const wall = solidProp([[G.box(0.5 * u, 0.95 * u, 0.05 * u, 0, 0.475 * u, 0), 0xc7bda8]]);
  wall.name = 'wall'; wall.position.set(B.maxX + 0.88 * u, floor, -0.16 * u);            // bottom-middle on the ground
  const poster = solidProp([[G.box(0.34 * u, 0.44 * u, 0.02 * u, 0, 0, 0), 0xe8503a]]);
  poster.name = 'poster'; poster.userData.flies = true;                                   // stuck to the wall, not the ground
  poster.position.set(B.maxX + 0.82 * u, floor + 0.64 * u, -0.12 * u);                    // its centre, on the wall's face
  group.add(wall, poster, a.group);
  const target = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      a.pose('Idle', t);                                                                  // ALWAYS first, every frame
      a.group.position.set(B.maxX + 0.45 * u, floor, 0.08 * u);
      a.group.rotation.y = 22 * inOut(v, 0.8, 0.4, 2.2, 0.6) * D;                         // 0° -> +22° (wall) -> 0° by 2.8
      a.bow(0.10 * inOut(v, 1.0, 0.4, 2.2, 0.4));                                         // leans in to press
      // her left hand reaches the poster's face and smooths down, then withdraws. handTo puts the palm's surface on the
      // point; keep the point a hair IN FRONT of the face (z -0.071) so the fist never sinks into the poster or the wall.
      // handTo aims in WORLD space, so the point goes through group.localToWorld (the effect group sits at the kanji).
      const k = inOut(v, 0.7, 0.4, 2.55, 0.4);                                             // 0 -> 1 (hand on the poster) -> 0
      const py = lerp(0.78, 0.50, between(v, 1.1, 1.9)) - 0.02 * bump(v, 2.1, 0.3);       // top -> bottom, then the pat dip
      target.set(B.maxX + 0.80 * u, floor + py * u, -0.071 * u);
      a.handTo('L', group.localToWorld(target), k);
      a.turn('Head', 0.26 * inOut(v, 4.2, 0.3, 4.7, 0.3));                                // the nod (~15°)
      a.alive(v, { loop });                                                               // breath, weight shift, glance
    },
  };
}

export const SCENES = { 'q-stick-up2': stickUp2 };