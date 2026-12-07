// 締める "to tie; to fasten" (plan 149, card w1436570): a woman stands beside a wooden desk with a cardboard parcel
// on it, wrapped with a red ribbon whose knot sits on top near her end with two short tails. She bends over it, takes
// one tail in each hand and pulls them apart — the knot cinches tighter with every pull. Three pulls (0.04, 0.05 and
// 0.06 u), then one big last pull: the knot squeezes down flat and tight and a little sparkle bursts on it; she gives
// it one testing tug (it holds) and nods, pleased, watching the knot she has fastened.
// Beats (loop 8.4 s = two Idle cycles, so the clip pose at the end meets its start; nothing moves while the strokes
// draw, so the scene shows its v = 0 pose until they finish):
//   0.0-0.9  rest: she stands beside the desk turned to it, hands at her sides, looking down at the parcel; the knot
//            is loose, no sparkle
//   0.9-1.3  she eases into her bend and both hands reach the tails (right on tailB at z 0.09, left on tailA at z 0.31)
//   pull 1   1.3-1.7 out (0.04 u each hand, apart along z), 1.7-2.1 back; the knot eases to c 0.35, then back
//   pull 2   2.1-2.5 out (0.05 u), 2.5-2.9 back; the knot to c 0.6, easing back
//   pull 3   2.9-3.3 out (0.06 u, the payoff pull), the apex held while the knot squeezes to c 1.0, back by 4.2
//   3.3-4.2  the sparkle bursts on the knot (as the last pull lands; the plan's 3.5 start left the probe's t+3.5
//            picture with scale 0 — it rises 3.3-3.45 so picture 3 shows it full size, gone by 4.2)
//   4.4-4.8  the testing tug: one small last tug (0.025 u — the way one checks a knot holds; the knot does not move)
//   5.2-5.9  her hands leave the tails and ease back to her sides as she straightens up from the bend
//   5.9-6.5  she nods at the tight knot, still looking at it
//   6.5-7.8  rest: standing straight, watching the knot she fastened; the knot stays tight until 6.6 s, then eases
//            back to loose (c 1.0 -> 0 by 7.8) — the ribbon relaxing is the loop-closing convention
//   7.8-8.4  rest: everything back at its t = 0 place and pose, so the loop ends exactly where it started.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, pop } from './q-common.js';
import { burst } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';

function tieUp(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, loop = 8.4;
  // plan units: x from the kanji's right edge; handTo and alive's look aim in WORLD space (the effect group sits at the
  // kanji's height), so the point goes through group.localToWorld (as q-call and the blockout do)
  const W = (x, y, z) => group.localToWorld(new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u));
  const DOWN = new THREE.Vector3(0, -1, 0);   // world down: the palms face the tail tops from above
  // the desk (library object, one draw call) and the wrapped parcel (its budget 4): both stand still all loop. The
  // parcel rests 0.01 u into the desk top (0.372 against 0.382) so there is no FLOATS fault
  const desk = OBJECTS['desk'](u * 1);
  desk.position.set(B.maxX + 0.44 * u, floor, 0.20 * u); desk.rotation.y = Math.PI / 2;   // turned 90 deg: its long side along z
  const parcelG = OBJECTS['parcel'](u);
  parcelG.name = 'parcel';
  parcelG.position.set(B.maxX + 0.45 * u, floor + 0.372 * u, 0.20 * u);
  // the knot the cinch squeezes: the object's own part, flattened, widened and squeezed down as c rises 0 -> 1
  const knot = parcelG.getObjectByName('knot'), knotY0 = knot.position.y;
  knot.name = 'knot';   // the plan: the knot gets its own name in the code (the object's file must not change)
  // the sparkle on the knot after the big pull: in the air on purpose (userData.flies)
  const sp = burst(u, { s: 0.18 });
  sp.name = 'sparkle'; sp.userData.flies = true;
  // the woman: feet at (0.81, 0, 0.20), turned -90 deg to face the desk and the kanji
  const p = actor('gal2', ADULT * u);
  group.add(desk, parcelG, p.group, sp);
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      // the cinch: each pull tightens it (0.35, then +0.25, then to 1.0 — the testing tug does not move it, it is
      // tight); it eases a little loose between pulls; the last pull holds until 6.6 s and eases back to 0 by 7.8 s
      const c = 0.35 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.25 * inOut(v, 2.1, 0.4, 2.5, 0.4) + inOut(v, 2.9, 0.4, 6.6, 1.2);
      knot.scale.set(1 + 0.25 * c, 1 - 0.35 * c, 1 + 0.25 * c);
      knot.position.y = knotY0 - 0.02 * c * u;
      // the sparkle: pops as the last pull lands (3.3), full size by 3.45, gone by 4.2 s (scale 0 outside, loop closes)
      pop(sp, inOut(v, 3.3, 0.15, 4.05, 0.15), B.maxX + 0.575 * u, floor + 0.62 * u, 0.20 * u);
      p.pose('Idle', t);
      p.group.position.set(B.maxX + 0.82 * u, floor, 0.20 * u); p.group.rotation.y = -Math.PI / 2;   // 0.01 u back from the plan's 0.81: the left fist at the apex (t+3.5) grazed the parcel box's front-top corner (the plan's own fallback)
      p.alive(v, { loop, look: W(0.575, 0.575, 0.20), lookK: 1 });   // breath, weight shift; looks down at the parcel and her hands all loop
      p.bow(0.4 * inOut(v, 0.9, 0.4, 5.5, 0.4));                    // into the bend by 1.3 s, out of it by 5.9 s
      // the pulls: her hands ride the tails out and back. k 0 at rest, 1 on the tails (1.3 to 5.2); s the pull
      // amount: three pulls (0.04, 0.05, 0.06 u — the third held 0.5 s at its apex) and one 0.025 u testing tug.
      // Right hand on tailB (the -z tail) at z 0.09, left hand on tailA (the +z tail) at z 0.31, both at the knot's x.
      // grip (not plain handTo) so the palm rests ON the 0.008 u strip (its middle at y 0.582, r half its thickness):
      // the fist paddle is 0.074 u thick, so a handTo at the strip would sink the paddle into the box top (the clear goal)
      const k = inOut(v, 0.9, 0.4, 5.2, 0.4);
      const s = 0.04 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.05 * inOut(v, 2.1, 0.4, 2.5, 0.4)
        + 0.06 * inOut(v, 2.9, 0.4, 3.3, 0.5) + 0.025 * inOut(v, 4.4, 0.4, 4.8, 0.4);
      p.grip('R', W(0.575, 0.582, 0.09 - s), DOWN, 0.004 * u, k);
      p.grip('L', W(0.575, 0.582, 0.31 + s), DOWN, 0.004 * u, k);
      p.turn('Head', 0.25 * inOut(v, 5.9, 0.3, 6.2, 0.3), 0, 0);    // the pleased nod down at the tight knot (~14 deg)
    },
  };
}

export const SCENES = { 'q-tie-up': tieUp };