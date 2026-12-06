// 浴びる (plan 093, card w1547450): a girl stands under a standing shower column; the water switches on and dashes down
// over her head. Loop 8 s: 0-0.8 Idle, dry, alive under the head; 0.8-1.6 she glances up at the column and raises both
// hands toward it (they come down again by 3.5); 1.6 a flash pops at the head and from 1.7 the water pool falls (each
// drop a 0.55 s cycle, the pool off by 5.6); 1.9-2.5 the payoff — the cold: a small hop, the chest hunches, the head
// tucks; 2.6-3.5 she relaxes: arms a little wider over her head, head tipped back, one happy bounce; 3.5-4.7 she washes
// her hair: hands at her head sides, elbows out, small scrub circles; 4.7-5.2 she shakes her head (two shakes, a few
// drops fly off at 4.9); 5.2-5.6 the water switches off and her hands ease back to the clip; 5.6-6.0 one last shiver;
// 6.0-6.4 she wrings her hair dry (a short reach up and down), 6.4-6.6 a small shrug; 6.6-8.0 Idle again, standing in
// the puddle as it shrinks away (hidden from 6.4); the loop ends where it started. The puddle grows while the water
// falls (1.9-5.4) and shrinks away by 6.4. IK and the gaze work in world space, so the plan's effect-local points go
// through group.localToWorld (W, lookW); the plan's Chest turn is the rig's Torso (there is no Chest bone). The
// column's base stands at x 0.75, not the plan's 1.14: its gooseneck reaches 0.19u toward -x, so the head lands at
// x 0.56 over the girl and the water (the plan's head at 0.55); a base at 1.14 would leave the head at 0.95, away
// from the water, and the shrugging fist would clip the head's rim band.
import * as THREE from 'three';
import { acts, bump, inOut, rand } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { many, burst, DROP } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { ADULT, pop } from './q-common.js';

const DEG = Math.PI / 180, UPW = new THREE.Vector3(0, 1, 0);

function shower3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;                                          // x from the kanji's right edge, in u (effect-local)
  const W = (x, y, z, out) => group.localToWorld(out.set(X(x), floor + y * u, z * u));   // the same point in world (IK is world-space)
  const vR = new THREE.Vector3(), vL = new THREE.Vector3();
  const who = actor('gal2', ADULT * u);
  const pipe = OBJECTS['shower-column'](u); pipe.name = 'pipe';
  pipe.position.set(X(0.75), floor, 0.05 * u); pipe.rotation.y = -99 * DEG;  // its arm reaches over the girl toward -x
  const water = many(DROP(0.9 * u, 0xbfe9ff), 30, 0.6); water.name = 'water'; water.userData.flies = true;   // drops of ~0.023u, brighter than the plan's 0x8fd4ff: the plan's 0.05 u made sub-pixel drops, the seat must see the fall
  const puddle = solidProp([[G.cyl(0.16 * u, 0.16 * u, 0.018 * u, 0, 0.009 * u, 0), 0x5aa7c4]], 0.4); puddle.name = 'puddle';
  puddle.position.set(X(0.5), floor, 0.02 * u);                            // under where the water lands
  const flash = burst(u, { s: 0.05, color: 0x9ad8ff });                     // the switch-on flash at the head
  const spray = burst(u, { s: 0.03 });                                      // a few drops off her head in the shake
  group.add(who.group, pipe, water, puddle, flash, spray);
  group.updateMatrixWorld(true);
  const lookL = new THREE.Box3().setFromObject(pipe).getCenter(new THREE.Vector3());   // the column's middle, effect-local
  const lookW = new THREE.Vector3();                                                    // ... in world, every frame (lookAt is world-space)
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;                  // nothing moves while the strokes draw
      const sh = bump(v, 1.9, 0.6);                                         // the cold: the flinch
      const k1 = inOut(v, 0.8, 0.4, 3.1, 0.4), k2 = inOut(v, 2.6, 0.4, 3.1, 0.4);
      const hop = (0.025 * sh + 0.012 * bump(v, 2.9, 0.4) + 0.012 * bump(v, 5.6, 0.4)) * u;
      lookW.copy(lookL); group.localToWorld(lookW);
      who.pose('Idle', t);
      who.group.position.set(X(0.47), floor + hop, 0.05 * u);               // feet at x 0.47, z 0.05, turned 6°
      who.group.rotation.y = 6 * DEG;
      who.alive(v, { loop, look: lookW, lookK: inOut(v, 0.8, 0.4, 1.7, 0.3), seed: 1 });
      who.turn('Torso', 0.12 * sh, 0, 0);                                   // the flinch: shoulders hunch
      who.turn('Head', 0.1 * sh - 0.15 * k2, 0, 0);                         // head tucks at the cold, tips back while enjoying it
      // 0.8-3.5 both hands rise toward the head, wide of her face so the water and her eyes stay clear; a little wider
      // and higher while she enjoys it (2.6-3.5)
      who.handTo('R', W(0.27 - 0.05 * k2, 0.72 + 0.05 * k2, 0.11, vR), k1);
      who.handTo('L', W(0.72 + 0.05 * k2, 0.72 + 0.05 * k2, 0.12, vL), k1);
      // 3.5-4.7 she washes her hair: hands at her head sides, elbows out, small scrub circles
      const k3 = inOut(v, 3.5, 0.4, 4.3, 0.4), sc = 0.01 * k3;
      who.handTo('R', W(0.42 + Math.sin(v * 8) * sc, 0.72 + Math.cos(v * 8) * sc, 0, vR), k3, { out: 0.9, down: 0.5 });
      who.handTo('L', W(0.59 + Math.sin(v * 8 + 2.1) * sc, 0.72 + Math.cos(v * 8 + 2.1) * sc, 0, vL), k3, { out: 0.9, down: 0.5 });
      // 4.7-5.2 she shakes her head: two shakes
      who.turn('Head', 0, 0.3 * Math.sin((v - 4.7) * 12) * inOut(v, 4.7, 0.1, 5.0, 0.2), 0);
      // 6.0-6.4 she wrings her hair dry (a short reach up and down), 6.4-6.6 a small shrug
      const k4 = inOut(v, 6.0, 0.15, 6.25, 0.15);
      who.handTo('R', W(0.42, 0.72, 0, vR), k4, { out: 0.9, down: 0.5 });
      who.handTo('L', W(0.59, 0.72, 0, vL), k4, { out: 0.9, down: 0.5 });
      const k5 = 0.5 * inOut(v, 6.4, 0.1, 6.5, 0.1);
      if (k5 > 0) {
        who.handTo('R', who.local(-0.32, 0.55, 0.18, vR), k5, { out: 0.9, down: 0.9 });
        who.handTo('L', who.local(0.32, 0.55, 0.18, vL), k5, { out: 0.9, down: 0.9 });
        who.twist('R', UPW, k5); who.twist('L', UPW, k5);
        who.turn('Head', 0, 0, 0.2 * k5);
      }
      // the water: 30 drops, each falling from y 1.05 to y 0.02 on a 0.55 s cycle, a fixed phase and jitter per drop
      const wf = between(v, 1.6, 1.7) * (1 - between(v, 5.4, 5.6));        // on at the switch (the flash covers it), off by 5.6
      for (let i = 0; i < 30; i++) {
        const f = ((v / 0.55 + rand(i, 1)) % 1 + 1) % 1;
        water.set(i, X(0.56 + (rand(i, 0) - 0.5) * 0.08), floor + (1.05 - 1.03 * f) * u, (-0.02 + (rand(i, 2) - 0.5) * 0.04) * u, 1.15 * wf);
      }
      water.commit();
      pop(flash, bump(v, 1.6, 0.3), X(0.573), floor + 1.05 * u, -0.02 * u); // at the head, gone by 1.9
      pop(spray, bump(v, 4.9, 0.3), X(0.47), floor + 0.93 * u, 0.05 * u);   // at her head, in the shake
      // the puddle: grows while the water falls, shrinks away, hidden from 6.4
      const ps = inOut(v, 1.9, 3.5, 5.5, 0.9);
      puddle.scale.set(Math.max(1e-4, ps), 1, Math.max(1e-4, ps));
      puddle.visible = v >= 1.9 && v < 6.4;
    },
  };
}

export const SCENES = { 'q-shower3': shower3 };