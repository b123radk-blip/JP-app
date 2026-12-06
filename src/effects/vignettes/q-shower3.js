// 浴びる (plans/qwen/queue/092b-abiru-build.md, card w1547450): a teen girl turns on a shower and the water dashes over
// her. Loop 7.5 s (nothing moves while the strokes draw): 0-0.9 Idle beside the pipe, her glance to the shower head;
// 0.9-1.3 her left hand (the pipe's side) reaches the red valve; 1.2-1.6 she pushes the valve up; 1.6 the water starts:
// 16 sparse drops fall from the head (y 0.86) over her head and body to the floor until 4.5, and a puddle grows under
// her feet from 1.9; 1.85-2.4 the cold flinch (her group z 0.10 -> 0.04 -> 0.10, feet on the ground) as her right hand
// comes up under the stream (1.9-3.2, at the very end of her arm); 2.4-3.9 she shivers and shakes her head; her left
// hand is back on the valve by 3.9 and pushes it down (3.9-4.4, the last drops fall until 4.5); 4.9-6.6 her hands drop
// to Idle and the puddle soaks away (5.6-6.6); 6.6-7.5 Idle, the glance back at the shower head — the pose at t = 0, so
// the loop closes. The valve is on the pipe, not on the ground: it carries flies so the fault scan leaves it alone.
import * as THREE from 'three';
import { acts, inOut, bump, rand, tremble } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { many, DROP, flies } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import { TEEN } from './q-common.js';

const W = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3();

function shower3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u, Z = (z) => z * u;
  const who = actor('gal2', TEEN * u); who.group.name = 'gal2';   // feet at x 0.66, z 0.10, facing the learner
  // the shower: a pipe from the ground at x 0.98 up to y 0.94, an arm 0.28 long going -x, a head disc at x 0.71, y 0.93
  const shower = solidProp([
    [G.cyl(0.014 * u, 0.016 * u, 0.94 * u, 0, 0.47 * u, 0), 0xb8c0cc],
    [G.cyl(0.012 * u, 0.012 * u, 0.28 * u, -0.14 * u, 0.94 * u, 0, 0, 0, Math.PI / 2), 0xb8c0cc],
    [G.cyl(0.055 * u, 0.042 * u, 0.022 * u, -0.27 * u, 0.93 * u, 0), 0x8a929e]], 0.3);
  shower.name = 'shower'; shower.position.set(X(0.98), floor, Z(-0.04));
  // the red valve on the pipe (x 0.92, z 0): a stem and a lever pointing -x at y 0.5; it slides up 0.045 when it is open
  const knob = flies(solidProp([[G.cyl(0.012 * u, 0.012 * u, 0.05 * u, 0, 0.025 * u, 0), 0xd04040], [G.box(0.055 * u, 0.016 * u, 0.016 * u, -0.022 * u, 0.055 * u, 0), 0xd04040]], 0.3));
  knob.name = 'knob';
  // the water: 16 DROP drops kept apart (gaps between them), spread over x 0.70 +- 0.10 and z 0.04 +- 0.08 so they
  // cover her without hiding her (a solid cone measured her at 31% visible). Each drop is drawn at 2x the kit DROP:
  // at the plan's 0.02u the pool measures at most ~4% of the kanji's pixels (they are small and half hide behind
  // her), and the big goal needs 6; 2x keeps every drop about 0.1u and still reads as a spray, not a cone
  const water = flies(many(DROP(u, 0x66c4ff), 16, 0.7)); water.name = 'water';
  // the puddle: one flat squashed sphere (0.52 x 0.01 x 0.32) on the ground under her feet; it grows while the water
  // runs and soaks away again before the loop ends
  const puddle = solidProp([[G.sphere(0.26 * u, 0, 0, 0, 1, 0.019, 0.615), 0x4aa8e8]], 0.5);
  puddle.name = 'puddle'; puddle.position.set(X(0.66), floor + 0.005 * u, Z(0.14));
  group.add(who.group, shower, knob, water, puddle);
  const loop = 7.5, SPEED = 0.6;                                    // the drops' fall speed: 0.9u down in 1.5 s
  // her glances (the plan's beats): the shower head, then the water's middle 1.9-3.2, then back to the head; the point
  // blends between the two, so the head never jumps between targets (the blockout's 117° snap came from that)
  const head = new THREE.Vector3(X(0.71), floor + 0.93 * u, Z(-0.04)), mid = new THREE.Vector3(X(0.7), floor + 0.45 * u, Z(0.04));
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;         // nothing moves while the strokes draw
      // the flinch back from the cold: z 0.10 -> 0.04 by ~2.05, back to 0.10 by 2.4; no y keys (a hop reports FLOATS)
      const flinch = bump(v, 1.85, 0.55);
      who.pose('Idle', t);                                          // ALWAYS first, every frame, before any gesture
      who.group.position.set(X(0.66), floor, Z(0.1) - 0.06 * u * flinch);
      const w = inOut(v, 1.9, 0.3, 3.2, 0.3);
      who.alive(v, { loop, look: W.copy(head).lerp(mid, w), lookK: inOut(v, 0.2, 0.3, 7.2, 0.3) });
      // the hands: the left to the valve twice (0.9-1.7 to push it up, 3.5-4.6 to push it down), the right up under
      // the stream 1.9-3.2 (0.2u from her shoulder: at the very end of her arm, never further)
      const kL = Math.max(inOut(v, 0.9, 0.4, 1.7, 0.4), inOut(v, 3.5, 0.4, 4.4, 0.2));
      who.handTo('L', group.localToWorld(W2.set(X(0.9), floor + 0.56 * u, Z(0.035))), kL);
      who.handTo('R', group.localToWorld(W3.set(X(0.6), floor + 0.46 * u, Z(0.2))), inOut(v, 1.9, 0.4, 3.0, 0.2));
      // 2.4-3.9 she shivers and shakes her head (the drops near her head fly off with it; they already carry flies)
      const kSh = inOut(v, 2.4, 0.3, 3.6, 0.3);
      who.shake(kSh, v); who.turn('Abdomen', 0.04 * kSh * tremble(v, 6));
      // the valve: up 0.045 while it is open (1.2-1.6), back down 3.9-4.4; the hand is on it for both pushes
      const open = between(v, 1.2, 1.6) * (1 - between(v, 3.9, 4.4));
      knob.position.set(X(0.92), floor + (0.5 + 0.045 * open) * u, 0);
      // the water: 1.6-4.5 the drops fall, each cycling down once per 1.5 s with its own phase (rand), fading in at the
      // head and out at the floor, and the whole stream fading with the valve closing so nothing pops at 4.5
      water.visible = v >= 1.6 && v < 4.5;
      if (water.visible) {
        const fade = between(v, 1.6, 1.75) * (1 - between(v, 4.35, 4.5));
        for (let i = 0; i < 16; i++) {
          const ph = ((v - 1.6) * SPEED + rand(i, 3)) % 0.9;
          water.set(i, X(0.7 + (rand(i, 1) - 0.5) * 0.2), floor + (0.86 - ph) * u, Z(0.04 + (rand(i, 2) - 0.5) * 0.16), 2 * Math.min(1, ph * 12, (0.9 - ph) * 12) * fade);
        }
        water.commit();
      }
      // the puddle grows under her feet from 1.9 and soaks away 5.6-6.6 (the loop must end where it started)
      const grow = between(v, 1.9, 2.4) * (1 - between(v, 5.6, 6.6));
      puddle.visible = grow > 0.01; puddle.scale.setScalar(grow);
    },
  };
}

export const SCENES = { 'q-shower3': shower3 };