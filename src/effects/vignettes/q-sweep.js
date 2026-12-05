// 掃除 (plan 037, card w1399790): a man sweeps a little heap of dust along the floor into a blue dustpan. Loop 8 s:
// 0-1.0 Idle, the broom in both hands, its bristles on the floor just right of the dust; 1.0-5.0 four pushes, one a
//   second: 0.6 s of the bristles along the floor toward the pan (the dust heap sliding with them 0.06 u), then 0.35 s
//   lifting the bristles and bringing them back to just right of the heap, leaning into each push; 5.0-5.4 the dust
//   sinks into the pan; 5.4-6.2 he stands the broom up beside him with one hand (the left one lets go), a sparkle pops
//   over the clean floor at 5.6 and he is pleased until 7.0; 7.0-7.9 the broom comes back down to its rest pose and the
//   dust heap grows back where it started, so the loop ends where it started.
import * as THREE from 'three';
import { acts, bump, inOut, rand } from './timeline.js';
import { smooth } from '../pieces/util.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, burst, PUFF } from '../pieces/kit-things.js';
import { ADULT, pop } from './q-common.js';

const UPV = new THREE.Vector3(0, 1, 0), W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3(), W4 = new THREE.Vector3();
const LEAN = 0.7, HX = 0.478, HZ = -0.877;               // the handle leans 40° from upright, up toward the man and away from the learner (the lean both hands can reach)
const GRIP = [0.38, 0.52], R = 0.012;                     // the two hands along the handle from its bottom (u), the handle's radius
const BASE = 0.615, NET = 0.06, PUSH = [0.11, 0.11, 0.11, 0.05];   // the broom at rest, the dust a push, each push's travel

function sweepScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const who = actor('guy2', ADULT * u);
  // the broom: one group whose pivot is the bottom of the handle on the floor; the handle leans up toward the man, the
  // bristles a straw block flat on the floor under it (0.22 u across the sweep, 0.07 deep and tall)
  const broom = new THREE.Group();
  const handle = solidProp([[G.cyl(R * u, R * u, 0.62 * u, 0, 0.38 * u, 0), 0xc8a070]], 0.3);   // its foot on the bristles' top
  const bristles = solidProp([[G.box(0.07 * u, 0.07 * u, 0.22 * u, 0, 0.035 * u, 0), 0xd8b040]], 0.35);
  handle.name = 'handle'; bristles.name = 'bristles'; broom.name = 'broom';
  broom.add(handle, bristles);
  // the dustpan: a flat blue plate with a low back wall away from the man and a short handle behind it, its open edge
  // toward him, tilted toward the learner so its inside shows
  const pan = solidProp([
    [G.box(0.22 * u, 0.014 * u, 0.18 * u), 0x3070c0],
    [G.box(0.016 * u, 0.08 * u, 0.18 * u, -0.102 * u, 0.04 * u), 0x2a5fa0],
    [G.box(0.06 * u, 0.022 * u, 0.05 * u, -0.15 * u, 0.03 * u), 0x2a5fa0],
  ], 0.3);
  pan.name = 'dustpan';
  pan.position.set(X(0.22), floor + 0.032 * u, Z(0.28)); pan.rotation.x = 0.35;
  // the dust: 18 grey lumps, each at a fixed spot in a heap 0.16 u wide on the floor
  const dust = many(PUFF(0.7 * u, 0x8a8070), 18, 0.35); dust.name = 'dustpuff';
  const pile = new THREE.Group(); pile.name = 'dust'; pile.add(dust);   // the heap moves as one thing (the goals follow it)
  const sparkle = burst(u, { s: 0.13, n: 5, color: 0xffe060 });
  group.add(who.group, broom, pan, pile, sparkle);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // the four pushes: each eases the bristles PUSH toward the pan and the dust NET with them; the return lifts the
      // bristles and brings them back to just right of the heap they moved. Both come home again by 7.9 (the loop)
      let bx = BASE, hx = 0.5, lift = 0, lean = 0;
      for (let i = 0; i < 4; i++) {
        const c = 1 + i, p = smooth(between(v, c, c + 0.6)), b = smooth(between(v, c + 0.6, c + 0.95));
        bx -= PUSH[i] * p - (PUSH[i] - NET) * b; hx -= NET * p; lean = Math.max(lean, p * (1 - b));
        lift = Math.max(lift, bump(v, c + 0.6, 0.35) * 0.03);
      }
      bx += 4 * NET * between(v, 7.0, 7.9);               // the broom back to its rest pose
      hx += 4 * NET * between(v, 5.6, 6.8);               // the heap back to where it started, while it is under the pan
      // he tips the broom up beside him (the bristles off the floor, the handle steeper) and lets the left hand go; both come back
      const up = inOut(v, 5.4, 0.8, 7.0, 0.8), loose = inOut(v, 5.25, 0.3, 7.0, 0.7);
      const tl = LEAN * (1 - 0.15 * up), by = lift + 0.05 * up, bxp = bx + 0.04 * up;
      const dir = W.set(Math.sin(tl) * HX, Math.cos(tl), Math.sin(tl) * HZ);
      handle.quaternion.setFromUnitVectors(UPV, dir);
      broom.position.set(X(bxp), floor + by * u, Z(0.32));
      who.pose('Idle', t);
      who.group.position.set(X(0.72), floor, 0); who.group.rotation.y = -1.2;
      who.bow(0.14 * lean);                               // he leans into each push
      // both hands on the handle every frame: the palm against the tube (r = its radius), facing his body across it
      const grip = (side, d, k, rr = (R + 0.015) * u) => {
        if (k <= 0) return;
        W2.set(X(bxp) + dir.x * d * u, floor + (by + dir.y * d) * u, Z(0.32) + dir.z * d * u);   // where the palm is: the
        group.localToWorld(W2); W4.copy(dir).transformDirection(group.matrixWorld);              // handle, in world
        who.at('chest', W3).sub(W2).addScaledVector(W4, -W3.dot(W4));                            // the palm faces his chest
        who.grip(side, W2, W3.normalize(), rr, k, { out: 0.7, down: 0.6 });
      };
      grip('R', GRIP[1], 1); grip('L', GRIP[0], 1 - loose, R * u);
      // the dust: the heap slides with the bristles, sinks into the pan at 5.0 and grows back where it started
      const gone = 1 - between(v, 5.0, 5.4) + between(v, 7.0, 7.6);
      for (let i = 0; i < 18; i++) dust.set(i, X(0.5 + (rand(i, 0) - 0.5) * 0.16), floor + (0.045 + rand(i, 2) * 0.022) * u, Z(0.25 + (rand(i, 1) - 0.5) * 0.1), gone);
      pile.position.x = (hx - 0.5) * u;                                 // the whole heap slides with the bristles
      dust.commit();
      pop(sparkle, bump(v, 5.6, 0.9), X(0.26), floor + 0.13 * u, Z(0.28));   // the clean floor
      who.nod(between(v, 5.7, 6.0) * (1 - between(v, 6.4, 6.7)), v);
    },
  };
}

export const SCENES = { 'q-sweep': sweepScene };