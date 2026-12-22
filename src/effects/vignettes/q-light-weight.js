// 軽い "light" (card w1252560, plan 199): a girl stands right of the word with a little empty box in her right hand at
// her side (bottom y 0.19, x 0.32, z 0.08) and bounces lightly on her toes — four bounces at 0.2, 1.45, 3.8 and 4.9 s,
// each 0.95 s: her whole body dips −0.02u 0.15 s in and rises +0.02u 0.4 s in, feet never off the floor; at every rise
// the box pops out of her hand on its own 0.18u straight up at her hip (bottom 0.38, a little outward, x 0.33) and falls
// back into it — there is nothing to carry, it weighs nothing. Bounces 2 and 4 sit earlier than the plan's 2.0 / 5.6 so a
// strip of four stills (0.56, 2.45, 4.2, 5.95 — all the goals' moments) catches the box OUT at 1 and 3 and back IN her
// hand at 2 and 4: the pop then reads as motion in stills, not one pose repeated. 2.95-3.8 she is still and turns her head to the box;
// 6.55-7 all back at the start. The box's group moves by the layout's keys (a key's y is the box's bottom); the hand
// only poses against the box's side wall (grip, k = 1 - pop), never chasing it up.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { places, between } from './helpers.js';
import { ADULT } from './q-common.js';

const BS = [0.2, 1.45, 3.8, 4.9];                             // the four bounces, each 0.95 s
const H = 0.159, R = 0.0963;                                 // the box's height and its grip radius (half its width), in u at 1.5x

function lightWeight(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, toWorld } = places(stage, group);
  const who = actor('gal2', ADULT * u);
  const box = new THREE.Group(); box.name = 'lightbox'; box.userData.flies = true;
  box.add(OBJECTS['lightbox'](u * 1.5));                     // the object task's open empty carton, 1.5x, origin at its bottom
  group.add(who.group, box);
  const loop = 7, mid = new THREE.Vector3(), toward = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      // the layout's keys, beat by beat: her body −0.02 at the dip, +0.02 at the rise; the box's bottom dips to 0.18 /
      // 0.17, rises to 0.38 (x 0.33) and falls back to 0.19; pop = the box out of her hand
      let gy = 0, by = 0.2, bx = 0.32, pop = 0;
      for (let i = 0; i < BS.length; i++) {
        const b = BS[i]; if (v < b) break;
        const k1 = between(v, b, b + 0.15), k2 = between(v, b + 0.15, b + 0.4), k3 = between(v, b + 0.4, b + 0.95);
        const start = i ? 0.19 : 0.2, dip = i ? 0.17 : 0.18;
        gy += -0.02 * k1 + 0.04 * k2 - 0.02 * k2 * k3;
        by = start + (dip - start) * k1 + (0.38 - dip) * k2 - 0.19 * k2 * k3;
        bx = 0.32 + 0.01 * k2 * (1 - k3);
        pop = k2 * (1 - k3);
      }
      if (v >= 6.55) by += 0.01 * between(v, 6.55, 7);       // back to the 0.2 the loop starts and ends at
      who.pose('Idle', t);
      who.group.position.copy(L(0.52, gy, 0.05)); who.group.rotation.y = 0;
      box.position.copy(L(bx, by, 0.08));
      // alive: she watches the thing she is carrying (0.4 to 6.6 s), never frozen
      const midW = toWorld(mid.copy(box.position).setY(box.position.y + H / 2));
      who.alive(v, { loop, look: midW, lookK: between(v, 0.4, 0.7) * (1 - between(v, 6.4, 6.6)), seed: 1 });
      // 2.95-3.8: still, a small turn of her head to the box, "nothing at all!"
      who.turn('Head', -0.25 * inOut(v, 3, 0.2, 3.5, 0.2));
      // her palm rests against the box's side wall (the +x one, toward her); the grip reaches only at the box's REST
      // middle and eases off while the box is out, so the arm never stretches up after it (plan 199 round 2)
      toward.set(-1, 0, 0).transformDirection(group.matrixWorld);
      who.grip('R', toWorld(mid.copy(L(0.32, 0.19 + H / 2, 0.08))), toward, R * u, 1 - pop);
      // while the box is out the hand relaxes down and out of the box's column (never up after it, plan 199), so in a
      // still the gap between hand and box reads instead of the box covering the hand
      who.handTo('R', toWorld(mid.copy(L(0.48, 0.27, 0))), pop);
      // the box is hers while the hand is on it or catching it back (as the blockout marks held things), so the palm's
      // few grip points against the wall read as the grip, not as the hand passing through it
      box.userData.heldBy = pop < 1 ? who.group.uuid : undefined;
    },
  };
}

export const SCENES = { 'q-light-weight': lightWeight };
