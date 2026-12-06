// 浴びる (plans/qwen/queue/079b-abiru-build.md, card w1547450): a woman stands under a standing shower, water dashing
// down from the head over her head and body the whole loop. Loop 7 s: 0-1.2 Idle, calm under the spray; 1.2-1.7 the
// cold flinch (a quick bow of 0.22, in and out); 1.8-5.6 she washes and enjoys it — chained handTo reaches, each easing
// into the next: right hand her shoulder -> chest -> up over her head (3.2-4.0, the payoff) -> down -> up again; the
// left hand mirrors, up too; her head tips back and looks up at the shower head 2.0-5.6; 5.6-6.0 the reaches ease out;
// 6.0-7.0 Idle, so the loop ends where it started. The shower is one fixture drawn as two pieces (pole on the ground
// behind her, arm + head disc above her); the water is a many() spray of DROP droplets, each cycling down over her.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, DROP, flies } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { ADULT } from './q-common.js';

const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3();

function shower2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const who = actor('gal2', ADULT * u);
  // the standing shower: the pole rests on the ground behind her, the head assembly (arm + disc) hangs above her head
  const pole = solidProp([[G.cyl(0.03 * u, 0.038 * u, 1.18 * u, 0, 0.59 * u, 0), 0x9aa4b0]], 0.3);
  const head = flies(solidProp([[G.box(0.035 * u, 0.035 * u, 0.42 * u, 0, 1.15 * u, 0.20 * u), 0x9aa4b0], [G.cyl(0.10 * u, 0.12 * u, 0.045 * u, 0, 1.13 * u, 0.40 * u), 0xcdd6de]], 0.4));
  pole.name = 'shower'; head.name = 'showerhead';
  pole.position.set(X(0.62), floor, Z(-0.42)); head.position.copy(pole.position);   // the pole sits back far enough that her long hair clears it
  // the water: droplets dashing from the head (y 1.13) down over her head and body, spread across the head's width,
  // each cycling down once a second (a whole number of falls per loop, so the seam closes), staggered by rand(i)
  const water = flies(many(DROP(u, 0x7fd0ff), 22, 0.7)); water.name = 'water';
  group.add(who.group, pole, head, water);
  const loop = 7, px = X(0.62);
  // the hand paths in world space: her side, then the plan's waypoints; RD / LD are the leg deltas
  const RV = [[0.56, 0.46, 0.12], [0.52, 0.70, 0.12], [0.60, 0.58, 0.16], [0.48, 0.76, 0.10], [0.56, 0.64, 0.13], [0.50, 0.72, 0.11]].map((p) => new THREE.Vector3(X(p[0]), floor + p[1] * u, Z(p[2])));
  const LV = [[0.70, 0.46, 0.10], [0.78, 0.62, 0.10], [0.80, 0.76, 0.09], [0.74, 0.66, 0.10]].map((p) => new THREE.Vector3(X(p[0]), floor + p[1] * u, Z(p[2])));
  const RD = RV.slice(1).map((p, i) => p.clone().sub(RV[i])), LD = LV.slice(1).map((p, i) => p.clone().sub(LV[i]));
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { r1: [1.8, 0.7], r2: [2.5, 0.7], r3: [3.2, 0.8], r4: [4.0, 0.8], r5: [4.8, 0.8], l1: [2.0, 1.0], l2: [3.0, 1.0], l3: [4.0, 1.6] });
      const rk = between(v, 1.7, 2.1) * (1 - between(v, 5.6, 6.0)), lk = between(v, 1.9, 2.3) * (1 - between(v, 5.6, 6.0));
      const lookK = inOut(v, 2.0, 0.4, 5.2, 0.4);                              // she looks up at the water 2.0-5.6
      who.pose('Idle', t);
      who.group.position.set(px, floor, Z(0.05));
      who.alive(v, { loop, look: group.localToWorld(W.set(px, floor + 1.13 * u, Z(-0.02))), lookK });   // breath, weight shift, glance at the shower head
      who.bow(0.22 * bump(v, 1.2, 0.5));                                       // the cold flinch: in and out by 1.7
      if (lookK > 0) who.turn('Head', -0.16 * lookK);                          // the head tips back under the water
      // the hands: each leg of the path eases into the next (one beat active at a time, so the target never jumps);
      // k eases the reach in when the washing starts and out at 5.6-6.0, back to her sides
      who.handTo('R', group.localToWorld(W2.copy(RV[0]).addScaledVector(RD[0], T.r1).addScaledVector(RD[1], T.r2).addScaledVector(RD[2], T.r3).addScaledVector(RD[3], T.r4).addScaledVector(RD[4], T.r5)), rk, { out: 0.6, down: 0.6 });
      who.handTo('L', group.localToWorld(W3.copy(LV[0]).addScaledVector(LD[0], T.l1).addScaledVector(LD[1], T.l2).addScaledVector(LD[2], T.l3)), lk, { out: 0.6, down: 0.6 });
      // the spray: a drop fades in at the head, falls over her and fades out at her waist, one fall per second
      for (let i = 0; i < 22; i++) {
        const fall = ((v + rand(i, 3)) % 1 + 1) % 1, dx = (rand(i, 1) - 0.5) * 0.20, dz = (rand(i, 2) - 0.5) * 0.12;
        water.set(i, px + dx * u, floor + (1.13 - 0.72 * fall) * u, Z(-0.02 + dz), Math.min(1, fall * 10, (1 - fall) * 6));
      }
      water.commit();
    },
  };
}

export const SCENES = { 'q-shower2': shower2 };