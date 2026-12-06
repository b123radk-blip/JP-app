// 咲く "to bloom" (plan 077b, card w1297210): a chubby chick fidgets beside a pink bud on its stem, leans in and pecks it —
// the bud pops open into a big flower, six pink petals round a gold centre, with a sparkle above; the chick hops back in
// surprise and dances; the petals fold back into the bud and the loop begins again. Beats (loop 8 s, nothing moves while
// the strokes draw): 0-1.9 idle with two fidget hops (bump 0.6, 1.15); 1.9-2.75 clip `eat`, the body leans in (x 0.70 ->
// 0.62 over 1.9-2.15, held to 2.55, back by 2.8) and pecks the bud; 2.55-3.3 the first sparkle pops over the flower,
// hiding the swap; 2.55-2.75 the bud scales out, 2.8-3.4 the flower scales in; 2.95-3.15 the surprise hop, 3.15-3.35 the
// chick steps back along the ground to x 0.76; 3.4-5.7 clip `dance` in place; 5.7-6.0 idle, it steps home to 0.70;
// 6.3-6.5 the flower folds out, 6.5-6.75 the bud scales back in, the second sparkle 6.45-7.05 covers the swap;
// 6.8-7.35 two more fidget hops; 7.35-8 idle exactly as at the start. The chick has no bones: every move is a clip plus
// its group's position keys; it holds and touches nothing (its beak comes near the bud, never into it).
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { pop } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

function saku(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('chick', 0.42 * u);
  a.group.name = 'chick';
  const stem = solidProp([[G.cyl(0.016 * u, 0.024 * u, 0.20 * u, 0, 0.10 * u, 0), 0x4f9a3f],
    [G.sphere(0.06 * u, -0.065 * u, 0.09 * u, 0, 1.5, 0.4, 0.7), 0x5cb04a], [G.sphere(0.05 * u, -0.06 * u, 0.16 * u, 0, 1.5, 0.4, 0.7), 0x5cb04a]], 0.3);
  const bud = solidProp([[G.sphere(0.075 * u), 0xe86aa0]], 0.3);
  const flower = solidProp([[G.sphere(0.065 * u, 0.125 * u, 0, 0), 0xf07ab0], [G.sphere(0.065 * u, 0.0625 * u, 0.108 * u, 0), 0xf07ab0],
    [G.sphere(0.065 * u, -0.0625 * u, 0.108 * u, 0), 0xf07ab0], [G.sphere(0.065 * u, -0.125 * u, 0, 0), 0xf07ab0],
    [G.sphere(0.065 * u, -0.0625 * u, -0.108 * u, 0), 0xf07ab0], [G.sphere(0.065 * u, 0.0625 * u, -0.108 * u, 0), 0xf07ab0],
    [G.sphere(0.07 * u, 0, 0, 0.025 * u), 0xffd23e]], 0.35);
  const sparkle = burst(u, { s: 0.18, color: 0xffe27a });
  stem.name = 'stem'; bud.name = 'bud'; flower.name = 'flower'; sparkle.name = 'sparkle';
  stem.position.set(B.maxX + 0.30 * u, floor, 0.10 * u);
  bud.position.set(B.maxX + 0.30 * u, floor + 0.275 * u, 0.10 * u);
  group.add(a.group, stem, bud, flower, sparkle);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const clip = v < 1.9 ? 'idle' : v < 2.75 ? 'eat' : v < 3.4 ? 'idle' : v < 5.7 ? 'dance' : 'idle';
      a.pose(clip, t);                                       // ALWAYS first, every frame, before any move
      a.group.rotation.y = -Math.PI / 2;                     // facing the stem, every frame, whole loop
      const x = 0.70 - 0.06 * inOut(v, 1.9, 0.25, 2.55, 0.25) + 0.06 * inOut(v, 3.15, 0.2, 5.7, 0.3);   // lean in and back; step back and home
      const hop = 0.02 * bump(v, 0.6, 0.3) + 0.02 * bump(v, 1.15, 0.3) + 0.02 * bump(v, 2.95, 0.2) + 0.02 * bump(v, 6.8, 0.15) + 0.02 * bump(v, 7.2, 0.15);
      a.group.position.set(B.maxX + x * u, floor + hop * u, 0.10 * u);
      // the bud and the flower scale (pure functions of v; the sparkles hide the swaps)
      const kBud = 1 - inOut(v, 2.55, 0.2, 6.5, 0.25), kFlower = inOut(v, 2.8, 0.6, 6.3, 0.2);
      bud.scale.setScalar(Math.max(0, kBud)); bud.visible = kBud > 0.01;
      flower.scale.setScalar(Math.max(0, kFlower)); flower.visible = kFlower > 0.01;
      // it grows out of the stalk: its lowest petal point (0.173u below its centre) stays at the stem's top while it opens
      flower.position.set(B.maxX + 0.30 * u, floor + (0.385 - 0.173 * (1 - kFlower)) * u, 0.10 * u);
      pop(sparkle, between(v, 2.55, 2.8) * (1 - between(v, 3.05, 3.3)) + between(v, 6.45, 6.7) * (1 - between(v, 6.8, 7.05)),
        B.maxX + 0.30 * u, floor + 0.72 * u, 0.14 * u);
    },
  };
}

export const SCENES = { 'q-bloom2': saku };