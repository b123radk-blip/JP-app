// 咲く (plan 067, card w1297210): a time-lapse bloom beside the word — no person, no pot, no label. A soil bed on the
// kanji's right; on it a green stem carries a closed pink bud, and two smaller side buds never open (the contrast).
// Loop 8 s: 0-1.2 rest, the plant sways (0.025 rad, 3 cycles per loop, so t and t+8 match); 1.2-2.8 the bud opens —
// six petals swing ≈90° on their hinges from a cluster converged toward the learner to a flat radial fan around the
// gold centre, the head lifts 0.045u as the stem seems to stretch; 3.0-3.9 one gold sparkle pops at the open centre;
// 3.2-5.2 the open flower shows off; 5.2-6.9 the petals fold back into the bud and the head settles by 6.6;
// 6.9-8 rest as at the start, so the loop ends where it began.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { G, mesh, solid } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';
import { pop, lerp } from './q-common.js';

function bloomScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, floor = B.minY, group = new THREE.Group(), loop = 8;
  const soil = solidProp([[G.box(0.84 * u, 0.07 * u, 0.28 * u, 0, 0.035 * u, 0), 0x6b4a2f]], 0.4);
  soil.name = 'soil'; soil.position.set(B.maxX + 1.05 * u, floor, 0);
  const plant = new THREE.Group();                                   // everything that sways; origin at the soil top
  plant.position.set(B.maxX + 1.05 * u, floor + 0.06 * u, 0);
  const stem = solidProp([[G.cyl(0.013 * u, 0.017 * u, 0.62 * u, 0, 0.31 * u, -0.03 * u), 0x3f9a45],
    [G.sphere(0.028 * u, -0.05 * u, 0.30 * u, -0.03 * u, 1.6, 0.55, 0.8), 0x4aae50],
    [G.sphere(0.028 * u, 0.05 * u, 0.40 * u, -0.03 * u, 1.6, 0.55, 0.8), 0x4aae50]], 0.4);
  stem.name = 'stem';
  const budL = solidProp([[G.cyl(0.011 * u, 0.014 * u, 0.30 * u, -0.31 * u, 0.15 * u, 0.05 * u), 0x3f9a45],
    [G.sphere(0.035 * u, -0.31 * u, 0.325 * u, 0.05 * u, 1, 1.3, 1), 0xff7aa8]], 0.45);
  budL.name = 'budL';
  const budR = solidProp([[G.cyl(0.011 * u, 0.014 * u, 0.24 * u, 0.33 * u, 0.12 * u, -0.03 * u), 0x3f9a45],
    [G.sphere(0.035 * u, 0.33 * u, 0.265 * u, -0.03 * u, 1, 1.3, 1), 0xff7aa8]], 0.45);
  budR.name = 'budR';
  const bloom = new THREE.Group(); bloom.name = 'bloom';             // the head, relative to the plant
  bloom.position.set(0, 0.59 * u, 0.03 * u);                         // world y 0.65 at rest; rises to 0.695
  bloom.rotation.x = 0.13;                                           // face tilted up toward the learner
  bloom.add(mesh(G.sphere(0.058 * u, 0, 0, 0, 1, 1, 0.7), solid(0xffd23e, 0.55)));
  const hinges = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, h = new THREE.Group(); h.rotation.z = a - Math.PI / 2;
    const hinge = new THREE.Group(), p = mesh(G.sphere(0.05 * u, 0, 0.155 * u, 0, 0.55, 1.9, 0.30), solid(0xff7aa8, 0.5));
    p.name = 'petal'; p.userData.flies = true;                       // hung on the head, not standing on anything
    hinge.add(p); h.add(hinge); bloom.add(h); hinges.push(hinge);
  }
  // sepals: three small green ellipsoids cupping the base from behind, 120° apart, one mesh named 'bud' (static)
  const sepals = solidProp([0, 1, 2].map((i) => [G.sphere(0.028 * u, 0, 0.065 * u, -0.09 * u, 1, 1.4, 0.5).rotateZ((i / 3) * Math.PI * 2), 0x3f9a45]), 0.4);
  sepals.name = 'bud';
  const glit = burst(u, { s: 0.15, n: 6, color: 0xffe060 }); glit.name = 'glit';   // s 0.3 hid the open fan at t+3.5 (visible 53%, big 14%); 0.15 reads as a glint and keeps the goals
  group.add(soil, plant); plant.add(stem, bloom, budL, budR, glit); bloom.add(sepals);
  // The plan's hinge frame maps a petal's local +y to the radial direction and swings it toward the learner
  // (petal direction = (cosθ·r̂, sinθ·ẑ)), so the plan's two angle values swap roles here: the rest state is the
  // cluster converged toward the learner (the closed bud, ≈95-100°) and the open state the flat radial fan with its
  // tips a hair toward the learner (≈8-13°); each petal still swings ≈88-92°, as the plan's beat table asks.
  const THc = (i) => Math.PI / 2 + 0.16 - 0.04 * (i % 3), THo = (i) => 0.14 + 0.04 * (i % 3);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;          // pre: the strokes are still drawing
      const k = timeline(v, { open: [1.2, 1.6, 'out'] }).open *      // 0 bud → 1 open
        (1 - timeline(v, { close: [5.2, 1.7, 'in'] }).close);
      plant.rotation.z = 0.025 * Math.sin(t * Math.PI * 0.75);       // 3 cycles per loop: t and t+8 match
      for (let i = 0; i < 6; i++) hinges[i].rotation.x = lerp(THc(i), THo(i), k);
      bloom.position.y = (0.59 + 0.045 * k) * u;                     // the lift as it opens (world 0.65 → 0.695)
      const sp = inOut(v, 3.0, 0.3, 3.5, 0.4);                       // the sparkle: in 3.0-3.3, out 3.5-3.9
      pop(glit, sp, bloom.position.x, bloom.position.y, bloom.position.z + 0.06 * u);
      glit.rotation.z = v;
    },
  };
}

export const SCENES = { 'q-bloom': bloomScene };