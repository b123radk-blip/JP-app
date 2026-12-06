// つける (plans/qwen/queue/070b-tsukeru-build.md): a woman stands beside the word at night, her left hand resting on a
// wall switch with a red knob; above it a bulb hangs from a lamp arm on the wall. Loop 7 s: 0-1.5 Idle, the hand already
// on the knob; 1.5-1.9 she pushes the knob up; 1.9 the bulb lights yellow, a halo pops in and a star burst pops (gone by
// 2.7); 2.1-4.0 she turns her head up to the bulb (a happy hop in place 2.2-2.6, two nods 2.9-3.6); 3.8-4.2 she pushes
// the knob back down; 4.2 the light goes out and the halo shrinks by 4.45; 5.0-5.9 one last glance at the dark bulb;
// 5.9-7.0 Idle as at the start, so the loop begins again. The knob is the only mover; nothing is held.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

function switchOn(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal3', ADULT * u);                       // her feet: (B.maxX + 0.76*u, floor, 0.10*u), turn 0
  const wx = B.maxX + 1.09 * u, wz = -0.28 * u;             // the wall's origin: the panel's bottom middle
  const wall = mesh(merge([G.box(0.44 * u, 1.30 * u, 0.07 * u, 0, 0.65 * u, 0), G.box(0.16 * u, 0.24 * u, 0.03 * u, -0.09 * u, 0.66 * u, 0.05 * u)]), solid(0xd9d2c3, 0.45));
  wall.name = 'wall'; wall.position.set(wx, floor, wz);
  const lamp = mesh(merge([G.box(0.05 * u, 0.05 * u, 0.22 * u, -0.09 * u, 1.22 * u, 0.14 * u), G.cyl(0.008 * u, 0.008 * u, 0.09 * u, -0.09 * u, 1.175 * u, 0.24 * u)]), solid(0xd9d2c3, 0.45));
  lamp.name = 'lamp'; lamp.userData.flies = true;           // fixed to the panel's face; the checker only looks down
  lamp.position.set(wx, floor, wz);
  const knob = solidProp([[G.box(0.055 * u, 0.10 * u, 0.09 * u), 0xd03040]], 0.5);   // the only prop that moves
  knob.name = 'knob';
  const bulb = solidProp([[G.sphere(0.085 * u), 0x7c848e]], 0.3); bulb.name = 'bulb'; bulb.userData.flies = true;
  bulb.position.set(B.maxX + 1.00 * u, floor + 1.045 * u, -0.04 * u);   // its top touches the cord's bottom (y 1.13)
  bulb.material.emissive.setHex(0xffdf70);
  const glow = solidProp([[G.cyl(0.13 * u, 0.13 * u, 0.01 * u, 0, 0, 0, Math.PI / 2), 0xffdf70]], 0.9);
  glow.name = 'glow'; glow.userData.flies = true;           // a flat disc BEHIND the bulb, never a shell around it
  const sparkle = burst(u, { s: 0.22, color: 0xffe060 }); sparkle.name = 'sparkle';   // burst is already flies
  group.add(a.group, wall, lamp, knob, bulb, glow, sparkle);
  const loop = 7, KV = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;   // pre: the strokes are still drawing
      a.pose('Idle', t);                                     // ALWAYS first, every frame, before any gesture
      a.group.position.set(B.maxX + 0.76 * u, floor + 0.02 * bump(v, 2.2, 0.4), 0.10 * u);   // the happy hop in place
      // the press: onK eases 0 -> 1 over 1.5-1.9 and back 1 -> 0 over 3.8-4.2 (0 at both ends of the loop)
      const onK = inOut(v, 1.5, 0.4, 3.8, 0.4);
      knob.position.set(B.maxX + 1.00 * u, floor + (0.62 + 0.09 * onK) * u, -0.17 * u);
      const lit = v >= 1.9 && v < 4.2;                       // the light: a pure function of v, no state
      bulb.material.emissiveIntensity = lit ? 0.9 : 0;
      // the head: turns up and over to the bulb (held 2.1-4.0), two nods at the light, one last glance at the dark bulb
      const kHead = inOut(v, 2.1, 0.6, 4.0, 0.6), k2 = inOut(v, 5.0, 0.3, 5.5, 0.4);
      a.turn('Head', -0.15 * kHead - 0.1 * k2 + 0.2 * (bump(v, 2.95, 0.3) + bump(v, 3.3, 0.3)), -0.35 * kHead - 0.2 * k2, 0);
      // the palm against the knob's left face, the fist never inside it: grip takes the knob's LIVE middle every frame,
      // `toward` angled 0.35 away from the learner so the fist's back stays clear of the plate; k is 1 from the first
      // frame (her hand rests on the knob for the whole loop; the setup pose never jumps)
      KV.copy(knob.position); group.localToWorld(KV);            // grip wants world space
      a.grip('L', KV, new THREE.Vector3(1, 0, -0.35).normalize(), 0.032 * u, 1);
      // the halo pops in with the light and shrinks before the loop ends; the star pop is gone by 2.7
      pop(glow, inOut(v, 1.9, 0.4, 4.15, 0.3), B.maxX + 1.00 * u, floor + 1.00 * u, -0.145 * u);
      pop(sparkle, between(v, 1.9, 0.25) * (1 - between(v, 2.45, 0.25)), B.maxX + 1.00 * u, floor + 1.045 * u, 0.16 * u);
    },
  };
}

export const SCENES = { 'q-switch-on': switchOn };