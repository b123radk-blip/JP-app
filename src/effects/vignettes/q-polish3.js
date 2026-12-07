// 磨く "to polish; to shine" (plan 130, card w1523940): a woman (gal2) stands beside the word holding one brown shoe
// up at her waist under its sole; her glances follow the shoe the whole time. Beats (loop 7 s):
//   0.0-1.2  Idle, breathing and a weight shift; her left hand already holds the shoe under its sole, her right hand
//            brings the cloth (already at its rubbing place, x 0.60) up to it by 1.2.
//   1.2-3.9  the rubbing: three strokes across the shoe's front-top edge, each 0.08 u, the cloth sliding on the
//            surface: x 0.62 -> 0.70 by 1.65, back to 0.62 by 2.1; out by 2.55; back by 3.0; out by 3.45; back by 3.9.
//            y stays 0.60, z 0.25; her body bows 0.18 over her work, left hand steady under the sole.
//   3.9-4.3  the last stroke finishes; the cloth rests on the shoe, both hands still.
//   4.35-4.6 the payoff: the white shine streak pops on the shoe's top (4.35) and three gold sparkles pop over it
//            (4.45-4.6), then twinkle in place (a slow bob, all under 0.02 u). The shine fades 5.9-6.0 with a smoothstep
//            (a linear 0.1 s shrink is one frame's jump, a snap; smoothstep keeps the first frame under the 30% floor);
//            the sparkles fade 5.9-6.2.
//   4.5-5.9  she lifts and tips the shoe to show it off: pitch 0 -> 35 over 4.5-5.1, held to 5.9; the shine rides the
//            tilt (0.78, 0.55, 0.24) and the cloth stays on the front-top edge (0.66, 0.60, 0.245); the sparkles ride
//            at (0.78, 0.70, 0.28).
//   5.9-6.5  the shoe comes back down (pitch 0); the sparkles shrink away by 6.2, the shine by 6.0.
//   6.5-7.0  the shoe is back at (0.78, 0.45, 0.17), the right hand eases home by 6.9 (the cloth rests on the shoe),
//            Idle again: the loop ends exactly where it started.
// The shoe rests against the palm from below its sole (grip + hold, toward up into the shoe); the cloth's middle is
// its live keyed point (the plan's rubbing keys), never a fixed point, and it stays draped on the shoe's front-top
// edge, so its place is the keyed one (hold would drag it with the hand that lets go at the end). The right hand
// presses the cloth down from above (grip toward DOWN): from the shoe's front side the fist and forearm sat inside
// the shoe. The shoe is bigger than the plan's 0.9 scale (1.2): at 0.9 the picture probe could not read it as a shoe.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { stars } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);

function polish3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 7;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const who = actor('gal2', ADULT * u);
  const shoe = OBJECTS['shoe3'](u * 1.2); shoe.name = 'shoe';                     // 0.40 x 0.17 x 0.15, toe +x (bigger than the plan's 0.9: the probe could not read it at that size)
  const cloth = OBJECTS['polish-cloth'](u); cloth.name = 'polish-cloth';          // 0.069 x 0.026 x 0.069
  const shine = solidProp([[G.box(0.11 * u, 0.012 * u, 0.035 * u, 0, 0.006 * u, 0), 0xffffff]], 0.9);
  shine.name = 'shine';
  const sparkle = stars(u, { r: 0.06, s: 0.05, n: 3, color: 0xfff0a0 });
  sparkle.name = 'sparkle';
  group.add(who.group, shoe, cloth, shine, sparkle);
  const shoeAt = L(0.78, 0.45, 0.145);                       // the shoe's bottom middle (its origin rests there), all loop
  const flat = L(0.73, 0.575, 0.18), up = L(0.78, 0.55, 0.24);            // the shine: flat on top, then riding the tilt
  const topA = L(0.78, 0.62, 0.17), topB = L(0.78, 0.60, 0.235);         // her glances: the shoe's top centre
  const w = new THREE.Vector3(), look = new THREE.Vector3();
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { gripR: [0.8, 0.4], s1: [1.2, 0.45, 'linear'], b1: [1.65, 0.45, 'linear'], s2: [2.1, 0.45, 'linear'],
        b2: [2.55, 0.45, 'linear'], s3: [3.0, 0.45, 'linear'], b3: [3.45, 0.45, 'linear'], fade: [5.9, 0.1] });
      const SH = inOut(v, 4.5, 0.6, 5.9, 0.6);              // the show: the shoe tips up and back, the payoff rides it
      // the cloth's x: the six rubbing legs (0.08 u each), then it rides the show; y stays 0.55, z 0.245 -> 0.24
      const cx = 0.62 + 0.08 * (T.s1 + T.s2 + T.s3 - T.b1 - T.b2 - T.b3) + 0.04 * SH, cz = 0.25 - 0.005 * SH;
      const pitch = 35 * D * SH;
      who.pose('Idle', t);                                   // ALWAYS first, every frame
      who.group.position.set(B.maxX + 0.52 * u, floor, 0.05 * u);
      who.group.rotation.y = 0;
      // she lives while she works: her head on the shoe's top, and on it through the show too
      look.copy(topA).lerp(topB, SH);
      who.alive(v, { loop, seed: 3, look: group.localToWorld(look), lookK: 1 });
      who.bow(0.18 * inOut(v, 1.1, 0.4, 3.6, 0.4));
      // the left hand holds the shoe under its sole all loop (its palm under the sole, r 0.01: skin-to-sole 0.01 u)
      who.grip('L', group.localToWorld(w.copy(shoeAt)), UP, 0.01 * u, 1);
      who.hold(shoe, 'L', group, 0.01 * u);
      shoe.rotation.x = pitch;
      // the right hand brings the cloth up to the shoe's front-top edge by 1.2, presses it down from above while it rubs,
      // and eases home by 6.9 (grip from above: the front grip put the fist and forearm inside the bigger shoe)
      const kR = T.gripR * (1 - between(v, 6.5, 6.9));
      if (kR > 0) who.grip('R', group.localToWorld(w.set(B.maxX + cx * u, floor + 0.615 * u, cz * u)), DOWN, 0.015 * u, kR);
      cloth.position.set(B.maxX + cx * u, floor + 0.60 * u, cz * u);
      // the payoff: the white shine pops on the shoe's top (4.35), gone by 6.0; the sparkles pop over it (4.45-4.6),
      // twinkle in place and shrink away by 6.2
      pop(shine, between(v, 4.35, 4.45) * (1 - T.fade), lerp(flat.x, up.x, SH), lerp(flat.y, up.y, SH), lerp(flat.z, up.z, SH));
      shine.rotation.x = pitch;
      const bob = 0.008 * Math.sin(v * 4);
      pop(sparkle, between(v, 4.45, 4.6) * (1 - between(v, 5.9, 6.2)), lerp(0.78, 0.78, SH) * u + B.maxX,
        floor + lerp(0.72, 0.70, SH) * u + bob, lerp(0.2, 0.28, SH) * u);
    },
  };
}

export const SCENES = { 'q-polish3': polish3 };