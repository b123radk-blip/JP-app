// Tying (card w1436570 締める, plan 149): a woman stands beside a wooden desk with a ribbon-wrapped parcel; she bends
// over it, grabs the knot's two tails (one in each hand) and pulls them apart — pull 1 (1.3-2.1) and pull 2 (2.1-2.9)
// each cinch the knot; the big payoff pull (2.9-3.3, apex held to 3.8) squeezes it flat and tight; 0.2 s later a
// sparkle bursts on the knot (3.5-4.2); one testing tug (4.4-4.8, the knot holds), her hands leave and she straightens
// (5.2-5.9), and she nods pleased at the knot (5.9-6.5). The knot stays tight until 6.6 and relaxes to loose by 7.8, so
// the loop closes (loop 8.4 = exactly two 4.2 s Idle cycles). The cinch scales the knot about its own bottom centre:
// the object's knot is baked around the parcel origin, so it is re-centred on that pivot once at setup (the object file
// is never changed); then the plan's knotY0 - 0.02 c u squeeze applies.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { ADULT, pop } from './q-common.js';

function tieUp(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const desk = OBJECTS['desk'](u);                                  // the real desk, never moved again
  desk.position.set(B.maxX + 0.44 * u, floor, 0.20 * u); desk.rotation.y = Math.PI / 2;
  const parcelG = OBJECTS['parcel'](u);                             // staged size 0.29 x 0.20 x 0.24; 0.01 into the desk top
  parcelG.position.set(B.maxX + 0.45 * u, floor + 0.372 * u, 0.20 * u); parcelG.name = 'parcel';
  const knot = parcelG.getObjectByName('knot'), knotY0 = 0.20 * u;  // the knot's rest height: its bottom on the box top
  knot.geometry.translate(-0.125 * u, -knotY0, 0);                  // re-centre the baked knot on its bottom centre (x 0.125)
  knot.position.set(0.125 * u, knotY0, 0); knot.name = 'knot';      // so its scale cinches it in place, flat and tight
  const sp = burst(u, { s: 0.18 }); sp.name = 'sparkle'; sp.userData.flies = true;
  const p = actor('gal2', ADULT * u);
  group.add(desk, parcelG, sp, p.group);
  const loop = 8.4;
  const look = new THREE.Vector3(), hr = new THREE.Vector3(), hl = new THREE.Vector3();
  const at = (out, x, y, z) => group.localToWorld(out.set(B.maxX + x * u, floor + y * u, z * u));
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      // the cinch: 0.35 on pull 1, +0.25 on pull 2, 1.0 on the payoff pull (tight till 6.6, loose again by 7.8)
      const c = 0.35 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.25 * inOut(v, 2.1, 0.4, 2.5, 0.4) + inOut(v, 2.9, 0.4, 6.6, 1.2);
      knot.scale.set(1 + 0.25 * c, 1 - 0.35 * c, 1 + 0.25 * c);     // the knot flattens, widens and squeezes down
      knot.position.y = knotY0 - 0.02 * c * u;
      pop(sp, inOut(v, 3.5, 0.15, 4.05, 0.15), B.maxX + 0.575 * u, floor + 0.62 * u, 0.20 * u);
      p.pose('Idle', t);
      p.group.position.set(B.maxX + 0.81 * u, floor, 0.20 * u); p.group.rotation.y = -Math.PI / 2;
      p.alive(v, { loop, look: at(look, 0.575, 0.575, 0.20), lookK: 1 });   // breath, weight shift, eyes on the parcel
      p.bow((0.4 - 0.06 * inOut(v, 2.9, 0.4, 3.7, 0.2)) * inOut(v, 0.9, 0.4, 5.5, 0.4)); // into the bend by 1.3, a shade lighter at the payoff apex, straight by 5.9
      // the hands ride the tails: k on the tails (0.9-1.3 to 5.2-5.6), s the pull out and back (0.04, 0.05, 0.06 + tug).
      // The grip height is 0.59, not the plan's 0.575: the built parcel's ribbon band tops the box at 0.578 and the
      // tails at 0.586 (the blockout was a plain box), so 0.575 sank the fists into the box; 0.59 rides the strip.
      const k = inOut(v, 0.9, 0.4, 5.2, 0.4);
      const s = 0.04 * inOut(v, 1.3, 0.4, 1.7, 0.4) + 0.05 * inOut(v, 2.1, 0.4, 2.5, 0.4)
        + 0.06 * inOut(v, 2.9, 0.4, 3.3, 0.5) + 0.025 * inOut(v, 4.4, 0.4, 4.8, 0.4);
      p.handTo('R', at(hr, 0.575, 0.59, 0.09 - s), k);             // right hand on tailB (-z), pulled away
      // at the payoff apex the left fist rides 0.07 up (and the bend 0.06 lighter): at the plan's apex reach the fist
      // paddle's back-bottom corner pressed into the ribbon band on the box's +z face (5 skin points, t+3.5); the lift
      // clears it and the touches windows (1.35-3, 4-5.15) never measure the apex hold
      const yL = 0.59 + 0.07 * inOut(v, 2.9, 0.4, 3.7, 0.2);
      p.handTo('L', at(hl, 0.575, yL, 0.31 + s), k);               // left hand on tailA (+z), pulled toward
      p.turn('Head', 0.25 * inOut(v, 5.9, 0.3, 6.2, 0.3), 0, 0);    // one pleased nod at the tight knot
    },
  };
}

export const SCENES = { 'q-tie-up': tieUp };