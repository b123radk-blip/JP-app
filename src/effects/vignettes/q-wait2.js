// 待つ "to wait" (plan 071b, card w1410590): a schoolgirl waits at the kerb beside a crossing light.
// Beats (loop 7 s; v is the second into the loop, nothing moves while the strokes draw):
//   0-1.35   Idle, the RED lamp lit, her head turned a little toward it (a glance).
//   1.35-2.4 she fidgets at the red light: two little hops in place and an impatient head shake.
//   2.4-3.2  the AMBER comes on; she stops shaking, glances at it, one small hop.
//   3.2      the GREEN comes on (the payoff).
//   3.25-4.25 a star burst pops above the light (rises at the payoff, held through the jump, fades just after).
//   3.3-3.9  she jumps for joy.
//   3.5-4.9  her left hand goes up beside her head; she keeps looking at the green.
//   5.0-5.8  the green stays lit, her head comes forward again.
//   5.8-6.2  the light cycles back to red; one last glance and a small fidget hop.
//   6.2-7.0  Idle exactly as at the start: the light is red, she stands still. The loop begins again.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { TEEN, pop } from './q-common.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';

function wait2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('gal2', TEEN * u);
  const lx = B.maxX + 0.40 * u;                                              // the light's post and lamps stand at x
  const light = mesh(merge([                                                 // base, post and housing as one mesh, origin at its bottom middle
    G.cyl(0.055 * u, 0.06 * u, 0.03 * u, 0, 0.015 * u, 0),
    G.cyl(0.022 * u, 0.026 * u, 0.53 * u, 0, 0.265 * u, 0),
    G.box(0.24 * u, 0.50 * u, 0.13 * u, 0, 0.77 * u, 0),
  ]), solid(0x46505c, 0.4));
  light.name = 'light'; light.position.set(lx, floor, 0.34 * u);
  const lamp = (colour, y) => {                                              // a lens that touches the housing's front face, never sunk into it
    const m = solidProp([[G.sphere(0.07 * u), colour]], 0.3);
    m.material.emissive.set(colour); m.material.emissiveIntensity = 0; m.userData.flies = true;   // lit = emissive, a pure function of v
    m.position.set(lx, floor + y * u, 0.475 * u); return m;
  };
  const lampRed = lamp(0xe0303c, 0.92), lampAmber = lamp(0xf0a020, 0.77), lampGreen = lamp(0x3ec06a, 0.62);
  lampRed.name = 'lampRed'; lampAmber.name = 'lampAmber'; lampGreen.name = 'lampGreen';
  const sparkle = burst(u, { s: 0.20, color: 0x8affc0 }); sparkle.name = 'sparkle';
  who.group.position.set(B.maxX + 0.70 * u, floor, 0.12 * u); who.group.rotation.y = -15 * Math.PI / 180;
  group.add(who.group, light, lampRed, lampAmber, lampGreen, sparkle);
  const TMP = new THREE.Vector3(), loop = 7;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const kRed = 1 - inOut(v, 2.4, 0.15, 5.8, 0.15), kAmber = inOut(v, 2.4, 0.15, 3.2, 0.15), kGreen = inOut(v, 3.2, 0.15, 5.8, 0.15);
      lampRed.material.emissiveIntensity = 0.9 * kRed; lampAmber.material.emissiveIntensity = 0.9 * kAmber; lampGreen.material.emissiveIntensity = 0.9 * kGreen;
      const hop = 0.02 * bump(v, 1.35, 0.35) + 0.02 * bump(v, 1.85, 0.35) + 0.015 * bump(v, 2.6, 0.3) + 0.03 * bump(v, 3.35, 0.5) + 0.015 * bump(v, 5.9, 0.3);
      who.pose('Idle', t);                                                   // ALWAYS first, every frame, before any gesture
      who.group.position.set(B.maxX + 0.70 * u, floor + hop * u, 0.12 * u);
      // where she looks: the red lamp, then the amber, then the green, then the red once more; nothing at the two ends
      const lookAt = (v < 2.0 || v > 5.2) ? lampRed : v < 3.2 ? lampAmber : lampGreen;
      const lookK = inOut(v, 0.3, 0.4, 1.0, 0.4) + inOut(v, 2.4, 0.4, 2.7, 0.4) + inOut(v, 3.3, 0.7, 4.6, 0.4) + inOut(v, 5.4, 0.4, 5.8, 0.4);
      who.alive(v, { loop, look: lookAt.getWorldPosition(TMP), lookK: Math.min(1, lookK) });
      if (v > 1.35 && v < 2.35) who.shake(0.6 * inOut(v, 1.35, 0.2, 2.15, 0.2), v);   // impatient, then still
      const kHand = inOut(v, 3.5, 0.3, 4.6, 0.4);                            // the "we can go!" hand, up and down inside the window
      who.handTo('L', who.local(0.24, 0.74, 0.10), kHand, { out: 0.9, down: 0.4 });
      pop(sparkle, between(v, 3.25, 3.5) * (1 - between(v, 4.0, 4.25)), lx, floor + 1.10 * u, 0.52 * u);
    },
  };
}
export const SCENES = { 'q-wait2': wait2 };