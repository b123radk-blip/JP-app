// 浴びる "to dash over oneself; to take a shower" (plan 069, card w1547450): a woman stands beside the word under a
// shower stand — a metal pipe rising from the floor behind her reaches over her head and ends in a shower head. Loop 7 s:
// 0-0.6 Idle, arms at her sides, no water; 0.8-1.2 both hands rise beside her head; 1.2-2.0 her head tips back into the
// water (held to 4.8, forward again by 5.6); 1.3-1.6 the water fades in and pours from the shower head onto her head (44
// drops, each falling from the head down to just above her, gone at its stop height, never into her); 2.4-2.8 and
// 3.6-4.0 two happy bounces in place (the feet leave the floor by 0.025u: a hop, on purpose); 1.7-4.4 she holds the
// pose; 5.2-5.5 the water stops (fades out); 5.4-5.8 her hands come down; 5.8-7.0 Idle exactly as at the start, so the
// loop ends where it began. Nothing is held: the hands only rise and fall; the stand never moves.
import * as THREE from 'three';
import { acts, inOut, bump, rand } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { many, DROP } from '../pieces/kit-things.js';

function showerScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', ADULT * u);                                          // her feet: (0.62, 0, 0.05), turn 0 the whole loop
  // the stand, about the pipe's foot as its origin (0.95, 0, -0.05): the upright merges with its arm so the cantilever
  // never reads FLOATS ABOVE on its own; the head (neck + cone, narrow at the top) hangs from the arm's far end over
  // her head, cantilevered with nothing under it: flies, so the checker does not call it FLOATS above her head
  const shower = new THREE.Group(); shower.name = 'shower';
  const pipe = mesh(merge([G.cyl(0.03 * u, 0.036 * u, 1.15 * u, 0, 0.575 * u, 0), G.box(0.31 * u, 0.05 * u, 0.05 * u, -0.155 * u, 1.15 * u, 0)]), solid(0x9fb2bd, 0.55));
  const sHead = mesh(merge([G.cyl(0.02 * u, 0.02 * u, 0.09 * u, -0.31 * u, 1.1 * u, 0), G.cyl(0.05 * u, 0.075 * u, 0.06 * u, -0.31 * u, 1.05 * u, 0)]), solid(0xc8d2da, 0.6));
  pipe.name = 'pipe'; sHead.name = 'sHead'; sHead.userData.flies = true;
  shower.add(pipe, sHead); shower.position.set(B.maxX + 0.95 * u, floor, -0.05 * u);
  // the water: a narrow stream over her head, 44 drops in one instanced mesh, the column only ±0.08 around her axis
  // (her head's width), so no drop ever falls past her head where her arms or shoulders could be hit
  const water = many(DROP(u), 44); water.name = 'water'; water.userData.flies = true;
  water.position.set(B.maxX + 0.64 * u, floor, 0.02 * u);                      // right over her head
  group.add(a.group, shower, water);
  const loop = 7;
  const W = new THREE.Vector3();                                                                // a scratch point (handTo clones its target)
  const handR = (x) => group.localToWorld(W.set(B.maxX + x * u, floor + 0.76 * u, 0.12 * u));   // beside her head, in WORLD space: the effect group sits at the kanji's height
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;                    // pre: the strokes are still drawing
      a.pose('Idle', t);                                                       // ALWAYS first, every frame, before any gesture
      // two happy bounces in place: the whole body up 0.025u twice (a hop, on purpose), she never walks
      a.group.position.set(B.maxX + 0.62 * u, floor + 0.025 * u * (bump(v, 2.4, 0.4) + bump(v, 3.6, 0.4)), 0.05 * u);
      a.turn('Head', -0.3 * inOut(v, 1.2, 0.8, 4.8, 0.8));                     // head tips back into the water, held to 4.8, forward again by 5.6
      // her hands up beside her head, nothing held: handTo only (no grip, no prop in the fists); each reach starts
      // 0.4 s before the hand has to be somewhere, and comes back down from 5.4 (helpers' between takes start, end)
      const k = between(v, 0.8, 1.2) * (1 - between(v, 5.4, 5.8));
      a.handTo('R', handR(0.42), k);                                                            // her right, on the learner's left
      a.handTo('L', handR(0.82), k);                                                            // her left
      // the water: a pure function of v. k fades it in 1.3-1.6 (after her hands are up at 1.2) and out 5.2-5.5 (before
      // her hands are back down at 5.8), so it is off at both ends of the loop; each drop cycles 0.55 s from under the
      // shower head down to its stop height over her head (0.97, where the layout parked them), gone within the last
      // 2% of the cycle — a drop is never at her body, and it is 0 at the wrap so the loop closes
      const fade = between(v, 1.3, 1.6) * (1 - between(v, 5.2, 5.5));
      for (let i = 0; i < 44; i++) {
        const fall = ((v / 0.55 + rand(i, 3)) % 1 + 1) % 1;
        const s = fade * (fall < 0.98 ? 1 : Math.max(0, 1 - (fall - 0.98) / 0.02));
        water.set(i, (rand(i, 1) - 0.5) * 0.16 * u, (1 - 0.03 * fall) * u, (rand(i, 2) - 0.5) * 0.16 * u, s);
      }
      water.commit();
    },
  };
}

export const SCENES = { 'q-shower': showerScene };