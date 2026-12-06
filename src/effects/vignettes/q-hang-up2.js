// 掛ける "to hang up; to let hang" (plan 078, card w1207610): a girl (gal2) stands beside a wooden wall with a blue
// coat hanging on a brass hook; she takes the coat off by its left sleeve, lifts it to show it and hangs it back, and
// the coat swings on the hook — then she does it once more and the swing settles, her eyes on the coat the whole loop.
// Loop 8 s: 0-1 Idle, head turned to the coat; 1.0-2.35 the left hand reaches out to the sleeve; 2.35-2.8 she lifts the
// coat off the hook (collar rises 0.575 -> 0.63); 2.8-3.35 she holds it up (show); 3.35-3.6 she lowers it back onto the
// hook; 3.6-4.9 she lets go and eases her hand home; 4.8-6.15 the second reach (same points, shifted); 6.15-6.6 the
// second lift; 6.6-7.4 the coat swings on the hook (+14° at 6.9, -12° at 7.15, 0° at 7.4) as the payoff; 7.15-7.55 it
// hangs back at rest while 7.15-7.6 the hand releases; 7.6-8.0 Idle exactly as at the start, so the loop closes.
// The coat's origin is its collar's top (the point that sits on the hook); it carries userData.flies (it hangs on the
// hook and is held in the air by her hand half the loop, nothing stands beneath it). The hand grips the coat's left
// sleeve from the front: the fist's palm rests ~0.02u off the sleeve's front face, never inside it.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { ADULT } from './q-common.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

const D = Math.PI / 180;
const P = (x, y, z) => new THREE.Vector3(x, y, z);   // a hand point in u: x from the kanji's right edge, y up, z toward the learner
const ease = (f) => (f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f));

function hangUp2(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8;
  const a = actor('gal2', ADULT * u);
  // the wall: one box, its face at z 0, right edge x 1.30, left edge x 0.96 (clear of the girl's body)
  const wall = solidProp([[G.box(0.34 * u, 0.95 * u, 0.06 * u, 0, 0, 0), 0x8a5a30]], 0.3);
  wall.name = 'wall'; wall.position.set(B.maxX + 1.13 * u, floor + 0.475 * u, floor - 0.03 * u);
  // the hook: one merged mesh, an arm out of the wall (z 0..0.10) and an upturned tip (y 0.54..0.63, z 0.082..0.10)
  const peg = solidProp([
    [G.box(0.032 * u, 0.032 * u, 0.10 * u, 0, 0, 0.05 * u), 0xd8b060],
    [G.box(0.032 * u, 0.09 * u, 0.018 * u, 0, 0.045 * u, 0.091 * u), 0xd8b060],
  ], 0.5);
  peg.name = 'peg'; peg.position.set(B.maxX + 1.13 * u, floor + 0.54 * u, 0);
  // the coat: one merged mesh, origin at the collar's top (the point that sits on the hook)
  const coat = solidProp([
    [G.box(0.22 * u, 0.27 * u, 0.045 * u, 0, -0.155 * u, 0), 0x3a6ea8],
    [G.box(0.05 * u, 0.20 * u, 0.045 * u, -0.135 * u, -0.13 * u, 0), 0x2f5a8a],
    [G.box(0.05 * u, 0.20 * u, 0.045 * u, 0.135 * u, -0.13 * u, 0), 0x2f5a8a],
    [G.box(0.09 * u, 0.025 * u, 0.045 * u, 0, -0.0125 * u, 0), 0x3a6ea8],
  ], 0.4);
  coat.name = 'coat'; coat.userData.flies = true;
  group.add(a.group, wall, peg, coat);
  a.group.position.set(B.maxX + 0.64 * u, floor, 0.24 * u); a.group.rotation.y = 0;   // turned to the learner; never walks
  // the hand's waypoints (in u, the layout's reach windows), reached through the grip ramp; the release path stays in
  // front of the coat's panel (z >= 0.19) or left of it, so the hand never crosses the panel
  const W = [
    [1.0, 1.45, P(0.78, 0.42, 0.26)], [1.45, 1.9, P(1.02, 0.48, 0.20)], [1.9, 2.35, P(1.02, 0.50, 0.185)], [2.35, 2.8, P(1.02, 0.56, 0.185)],
    [3.6, 4.05, P(0.95, 0.42, 0.26)], [4.05, 4.5, P(0.84, 0.30, 0.20)],
    [4.8, 5.25, P(0.78, 0.42, 0.26)], [5.25, 5.7, P(1.02, 0.48, 0.20)], [5.7, 6.15, P(1.02, 0.50, 0.185)], [6.15, 6.6, P(1.02, 0.56, 0.185)],
    [7.15, 7.6, P(0.84, 0.30, 0.20)],
  ];
  // the hand's world target and the reach amount k for the left hand at this moment (Idle when k = 0). Each window
  // [s, e] glides the hand from the point before it (Idle before the first) to its own point over the whole window, so
  // back-to-back windows chain smoothly with no jump (the hand is already moving). k is 1 through the span, ramping
  // 0->1 over the first 0.4 s and 1->0 over the last 0.4 s (the fist arrives and returns). Outside: Idle (k 0).
  const wp = (x, y, z) => group.localToWorld(P(B.maxX + x * u, floor + y * u, z * u));
  const reach = (v) => {
    const t0 = W[0][0], last = W[W.length - 1], t1 = last[1] + 0.4;
    if (v < t0 || v >= t1) return [null, 0];
    const k = Math.min(ease((v - t0) / 0.4), ease((t1 - v) / 0.4));            // ramps in at the first reach, out at the last
    const i = W.findIndex(([s, e]) => v <= e + 1e-9);                           // the window this moment is in, or the one after the last
    if (i < 0) return [wp(...last[2].toArray()), k];                            // after the last window: hold its point, k eases it home
    const [s, e, tgt] = W[i], here = wp(...tgt.toArray());
    if (i === 0) return [here, k];                                             // the first window: handTo eases from Idle (k ramps in)
    const prev = wp(...W[i - 1][2].toArray());                                 // the point before this window: glide from it to here
    return [prev.lerp(here, ease((v - s) / (e - s))), k];
  };
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      a.pose('Idle', t);                                                        // ALWAYS first, every frame
      a.alive(v, { loop, look: group.localToWorld(P(1.13, 0.58, 0.12)), lookK: 0.8 });   // breath, weight shift, gaze on the coat
      // the coat: origin y (hung 0.575, lifted 0.63) and pitch (the swing, degrees) as pure functions of v
      const lift = Math.max(inOut(v, 2.35, 0.45, 3.35, 0.25), inOut(v, 6.15, 0.45, 7.15, 0.4));
      const y = 0.575 + 0.055 * lift;
      const swing = 14 * bump(v, 6.75, 0.3) - 12 * bump(v, 7.025, 0.25);
      coat.position.set(B.maxX + 1.13 * u, floor + y * u, 0.1225 * u);
      coat.rotation.x = swing * D;
      // the left hand (skill hold-a-prop): grip the coat's left sleeve from the front (palm faces the coat, -z) so the
      // fist rests ~0.02u off the sleeve's front face, never inside it; the coat's place is scripted, so no a.hold here
      // (grip eases off before each window ends so the hand returns to Idle)
      const [tgt, k] = reach(v);
      if (tgt) {
        const ws = group.getWorldScale(new THREE.Vector3()).y;
        a.handTo('L', tgt, k, { out: 0.4, down: 0.6 });
        a.twist('L', P(0, 0, -1), k);
      }
    },
  };
}

export const SCENES = { 'q-hang-up2': hangUp2 };