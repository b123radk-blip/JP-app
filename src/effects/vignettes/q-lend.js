// 貸す "to lend; to loan" (plan 166, card w1411160): a man offers his closed red-and-cream umbrella by its hook to a
// friend; she takes it, the rain starts behind them, she raises it and uses it — and then carries it back to his hand.
// The return trip is what makes it 貸す "lend" and not 借りる "borrow": the umbrella ends where it began, in his hand.
// Loop 9 s; nothing moves while the strokes draw (v = 0):
//   0.0-0.6 rest: he holds the umbrella at REST (0.56, 0.24, 0.20) by its hook, left palm on the gold ball; she stands
//     at 0.91. He starts looking at her at 0.9.
//   0.6-1.0 he offers it: the umbrella travels REST -> OFFERED (0.79, 0.268, 0.230) (beat offer [0.6, 0.4]); his left
//     fist travels with it to the OFFERED palm point (handTo, k 1 over [0.6, 1.8]).
//   1.0-1.4 she reaches: her right fist eases from her side to the hook 0.05 u up the shaft; she looks at him from 1.3.
//   1.4-1.8 both hold it (the moment a child reads as "he lends it to her"): the umbrella stands still at OFFERED
//     (1.0-3.0); her palm is on it from 1.4, his from before; he lets go at 1.8.
//   1.8-2.2 he lets go: his left fist eases back to REST's palm point (0.421, 0.420, 0.087) and hangs there; the grip
//     relaxes to the clip pose over [2.2, 2.6].
//   2.2-3.0 the two look at each other over the exchanged umbrella (his look [0.9, 2.8], hers [1.3, 2.8]).
//   3.0-3.4 she raises it: OFFERED -> RAISED (0.84, 0.488, 0.210) (beat raise [3.0, 0.4]); her fist travels with it.
//   3.4-6.4 the rain falls (pool eased in 3.4-3.55, out 6.25-6.4, scale 0 outside); she holds the closed umbrella
//     raised over her head; he looks at her [3.9, 5.0], she looks back at him [4.4, 5.6].
//   4.3-5.1 he waves good-bye: his right fist to (0.26, 0.76, 0.28) (amount inOut(v, 4.3, 0.4, 5.1, 0.4)) with a
//     little wag on top; his left hand hangs at REST's palm point.
//   6.3-6.7 she lowers it back: RAISED -> OFFERED (beat lower [6.3, 0.4]); the rain stops at 6.4 but she keeps holding it.
//   6.7-7.9 he takes it back: his left fist eases to the hook again (grip 1 over [6.7, 7.9]); the umbrella stands
//     still at OFFERED until 7.9. She lets go at 7.4 (her grip window ends, her hand eases back over 0.4 s).
//   7.9-8.3 he draws it home: OFFERED -> REST (beat home [7.9, 0.4]), his left fist with the live hook back to REST.
//   8.3-9.0 rest: everything at its t = 0 place and pose — the loop ends where it started.
// The umbrella is the library object (OBJECTS['umbrella'], closed) in a wrapper group named 'umbrella': the wrapper
// moves along the path and turns rotation.y = pi every frame (as the blockout's holder does), so the built-in lean
// stays and the hook sits at position + (-0.154, 0.132, -0.110) u (toward the owner), the tip at + (0.116, 0.321,
// 0.103) u (up and toward the friend). The palms rest against the hook at the plan's palm points (handTo, the
// blockout's elbow pole) - the furl is fat right above the hook, so a twisted grip would bury the fist in it.
import * as THREE from 'three';
import { acts, timeline, inOut, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';

const D = Math.PI / 180;
const REST = [0.56, 0.24, 0.20], OFFERED = [0.79, 0.268, 0.230], RAISED = [0.84, 0.488, 0.210];
// the palms' places (u) from the plan's path table: the fist goes to the palm point of the row the umbrella is at,
// blended with the umbrella's own beat - so through every travel the hand tracks the live hook (mixing the palm
// points is the same as the live hook plus a mixed offset). handTo with the blockout's elbow pole: the palms rest
// against the hook, and the fat furl above it stays clear of both fists (what plan_check measured).
const GUY_REST_P = [0.421, 0.420, 0.087], GUY_OFF_P = [0.592, 0.432, 0.110];
const GAL_OFF_P = [0.726, 0.464, 0.129], GAL_RAIS_P = [0.773, 0.612, 0.089];
const HAND_OPTS = { out: 0.4, down: 0.6 };
// plan-space helpers: lerp three numbers, a 0..1 ramp with a smooth ease
const mix3 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const ramp = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

function lend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 9;
  // the scene's numbers are in its units (x from the kanji's right edge, y up from the ground line, z toward the
  // learner); the hands reach in world space, so every point the kit is given goes through the vignette group's matrix
  const T1 = new THREE.Vector3(), T2 = new THREE.Vector3();
  const W = (x, y, z, out = T1) => group.localToWorld(out.set(B.maxX + x * u, floor + y * u, z * u));
  // the umbrella: the library object in its wrapper (the wrapper is what moves and turns; the object keeps its lean)
  const umb = new THREE.Group(); umb.name = 'umbrella';
  umb.add(OBJECTS['umbrella'](u, { closed: 1 }));
  group.add(umb);
  // the two people: feet fixed (guy at 0.34 turned 35° toward the friend, gal2 at 0.91 turned -25° toward him)
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  guy.group.position.set(B.maxX + 0.34 * u, floor, 0.16 * u); guy.group.rotation.y = 35 * D;
  gal.group.position.set(B.maxX + 0.91 * u, floor, 0.10 * u); gal.group.rotation.y = -25 * D;
  group.add(guy.group, gal.group);
  // the rain: one pool of 24 drops in the strip behind and right of the two (x 0.85-1.20, z -0.40 to -0.15)
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true; group.add(rain);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4] });
      // the umbrella's path: REST -> OFFERED -> RAISED -> OFFERED -> REST, every leg eased by its beat
      let P = REST;
      P = mix3(P, OFFERED, T.offer); P = mix3(P, RAISED, T.raise); P = mix3(P, OFFERED, T.lower); P = mix3(P, REST, T.home);
      umb.position.set(B.maxX + P[0] * u, floor + P[1] * u, P[2] * u);
      umb.rotation.y = Math.PI;
      // the people: Idle first, then alive (breath, weight shift; the glances ease off while they look at each other)
      guy.pose('Idle', t); gal.pose('Idle', t);
      const gk = Math.max(inOut(v, 0.9, 0.4, 2.8, 0.4), inOut(v, 3.9, 0.4, 5.0, 0.4));
      const sk = Math.max(inOut(v, 1.3, 0.4, 2.8, 0.4), inOut(v, 4.4, 0.4, 5.6, 0.4));
      guy.alive(v, { loop, seed: 1, glanceK: 1 - gk }); gal.alive(v, { loop, seed: 2, glanceK: 1 - sk });
      // the looks: each turns his / her head to the other's head (both heads snapshotted before either turns)
      guy.node('Head').getWorldPosition(T1); gal.node('Head').getWorldPosition(T2);
      guy.lookAt(T2.clone(), gk); gal.lookAt(T1.clone(), sk);
      // guy's left hand: the hook's palm point while the umbrella travels out and back, hanging at his side between
      const kL = v <= 2.2 ? 1 : v <= 2.6 ? 1 - ramp(v, 2.2, 2.6) : v < 6.7 ? 0 : v < 7.1 ? ramp(v, 6.7, 7.1) : 1;
      if (kL > 0) {
        let c;
        if (v < 0.6) c = GUY_REST_P;                                          // at REST: the start
        else if (v < 1.0) c = mix3(GUY_REST_P, GUY_OFF_P, T.offer);           // offering: the palm travels with it
        else if (v < 1.8) c = GUY_OFF_P;                                      // held out at OFFERED
        else if (v < 2.2) c = mix3(GUY_OFF_P, GUY_REST_P, ramp(v, 1.8, 2.2)); // letting go: back to REST's place
        else if (v < 6.7) c = GUY_REST_P;                                     // hanging (the grip relaxes to the clip)
        else if (v < 7.9) c = GUY_OFF_P;                                      // taking it back
        else if (v < 8.3) c = mix3(GUY_OFF_P, GUY_REST_P, T.home);            // drawing it home
        else c = GUY_REST_P;                                                  // and the end
        guy.handTo('L', W(c[0], c[1], c[2]), kL, HAND_OPTS);
      }
      // guy's right hand: the good-bye wave over [4.3, 5.5] with a little wag on top
      const wk = inOut(v, 4.3, 0.4, 5.1, 0.4);
      guy.handTo('R', W(0.26 + 0.015 * Math.sin((v - 4.3) * 2 * Math.PI * 2.5) * wk, 0.76, 0.28), wk, HAND_OPTS);
      // gal2's right hand: the hook's palm point 0.05 u up the shaft; RAISED while she uses it in the rain, back after
      const kR = v < 1 ? 0 : v < 1.4 ? ramp(v, 1, 1.4) : v <= 7.4 ? 1 : v < 7.8 ? 1 - ramp(v, 7.4, 7.8) : 0;
      if (kR > 0) {
        let c;
        if (v < 3.0) c = GAL_OFF_P;
        else if (v < 3.4) c = mix3(GAL_OFF_P, GAL_RAIS_P, T.raise);           // the lift travels with it
        else if (v < 6.3) c = GAL_RAIS_P;
        else if (v < 6.7) c = mix3(GAL_RAIS_P, GAL_OFF_P, T.lower);           // lowered back
        else c = GAL_OFF_P;
        gal.handTo('R', W(c[0], c[1], c[2]), kR, HAND_OPTS);
      }
      // the umbrella is held while a hand is on it (userData.heldBy, as the blockout and q-forget do: her hand is
      // on it 1.2-7.6 s, when both grips are past half): the inspector then reads a palm at the hook rim as the
      // grip, not the furl passing through the hand - what plan_check measured on the layout
      umb.userData.heldBy = v >= 1.2 && v <= 7.6 ? gal.group.uuid : guy.group.uuid;
      // the rain: each drop falls and wraps (period 0.5 s, a different phase per drop); the pool is scale 0 outside
      // [3.4, 6.4] (eased over 0.15 s at each edge so nothing pops)
      const vis = v >= 3.4 && v <= 6.4 ? Math.min(ramp(v, 3.4, 3.55), 1 - ramp(v, 6.25, 6.4)) : 0;
      for (let i = 0; i < 24; i++) {
        const fall = (((v - 3.4) / 0.5 + rand(i, 1)) % 1 + 1) % 1;      // a different phase per drop
        const base = 0.12 + 0.13 * Math.floor(i / 7) + 0.04 * (i % 3); // the drop's place in the strip
        rain.set(i, B.maxX + (0.85 + (i % 7) * 0.058) * u, floor + base * (1 - fall) * u,
          (-0.40 + (i % 5) * 0.062) * u, vis);                          // each drop falls to the ground line and wraps
      }
      rain.commit();
    },
  };
}

export const SCENES = { 'q-lend': lend };