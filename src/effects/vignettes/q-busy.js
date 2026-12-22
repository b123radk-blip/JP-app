// 忙しい: a woman cannot stop. Phone at her right ear, a bundle of letters in her left arm; her little child tugs at her,
// each tug shakes a letter loose into a tower at her feet; she glances down at it, lifts her shoulders — what can she do?
// — and goes back to talking, and a fifth letter slides loose with no tug at all: the work keeps coming.
// beats (loop 8): tugs at 0.6 / 1.9 / 3.1 / 4.6 (mail1..4 loose 1.3 / 2.6 / 3.8 / 5.3, land +0.4 later);
// her glance at the child 0.5-1.1, down at the tower 4.5-5.6; the tower rocks 5.85-6.15; her shrug 5.9-6.3;
// mail5 slides loose 6.25-6.65; the slabs shrink away top first 6.85-7.53; the loop ends where it began.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT, KID } from './q-common.js';
import { places, between } from './helpers.js';
import { smooth, clamp01 } from '../pieces/util.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

const PAPER = 0xf2efe4;
// the five letters: when each shakes loose, when it lands, and where it lands (bottom y, x, z in u)
const MAIL = [[1.3, 1.7, 0.72, 0.038, 0.30], [2.6, 3.0, 0.75, 0.048, 0.29], [3.8, 4.2, 0.715, 0.058, 0.305],
  [5.3, 5.7, 0.745, 0.068, 0.295], [6.25, 6.65, 0.73, 0.078, 0.30]];
// the four tugs: when each starts, the grab point and the pull point on the bundle's outer edge (tug 4 is the big one)
const TUGS = [[0.6, 0.74, 0.43, 0.17, 0.78, 0.44, 0.14], [1.9, 0.74, 0.43, 0.17, 0.78, 0.44, 0.14],
  [3.1, 0.74, 0.43, 0.17, 0.78, 0.44, 0.14], [4.6, 0.74, 0.44, 0.16, 0.79, 0.45, 0.13]];

function scene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group), loop = 8;
  const who = actor('gal2', ADULT * u); group.add(who.group);
  who.group.position.copy(L(0.50, 0, 0));                        // her feet, facing the learner
  const kid = actor('guy2', KID * u); group.add(kid.group);
  kid.group.position.copy(L(0.82, 0, 0.05));                     // the child's feet, turned toward the woman
  kid.group.rotation.y = -60 * Math.PI / 180;
  const letters = OBJECTS['letters'](u * 1.45); letters.name = 'letters';   // scale 1.45: the library bundle a shade smaller than the plan's box rendered under the 8% `big` goal, and the probe needs its red band and paper edges to read from the seat
  const bundle = new THREE.Group(); bundle.name = 'bundle'; bundle.add(letters);
  bundle.position.copy(L(0.66, 0.44, 0.18)); bundle.rotation.x = 35 * Math.PI / 180;   // its top tilted toward the learner (45° turned the tilted stack into "an open book" for the probe)
  group.add(bundle);
  const phone = OBJECTS['phone'](u, { on: 1 }); phone.name = 'phone'; group.add(phone);
  const pile = solidProp([[G.box(0.26 * u, 0.018 * u, 0.18 * u, 0, 0.009 * u, 0), PAPER]]);
  pile.name = 'pile'; pile.position.copy(L(0.74, 0, 0.30)); group.add(pile);
  const from = L(0.76, 0.36, 0.26);                              // where a letter shakes loose, under the bundle's outer edge
  const mail = MAIL.map(([a, b, x, y, z], i) => {
    const m = solidProp([[G.box(0.24 * u, 0.01 * u, 0.16 * u, 0, 0.005 * u, 0), PAPER]]);
    m.name = ['mail1', 'mail2', 'mail3', 'mail4', 'mail5'][i]; m.position.copy(from); group.add(m);
    return { m, a, b, to: L(x, y, z) };
  });
  const shrink = [7.33, 7.21, 7.09, 6.97, 6.85];                 // mail1 ... mail5: the top of the tower goes first
  const grab = (v, g) => inOut(v, g, 0.4, g + 0.7, 0.2), pull = (v, g) => inOut(v, g + 0.7, 0.2, g + 0.85, 0.3);
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
    who.pose('Idle', t); kid.pose('Idle', t);
    // the woman's glances: the child (0.5-1.1), then down at the tower (4.5-5.6); the child: up at her (0.2-1.4), then the tower (6.0-6.9)
    const kKid = inOut(v, 0.5, 0.2, 0.9, 0.2), kDown = inOut(v, 4.5, 0.2, 5.4, 0.2);
    const kUp = inOut(v, 0.2, 0.2, 1.2, 0.2), kTower = inOut(v, 6.0, 0.2, 6.7, 0.2);
    who.alive(v, { loop, seed: 1, look: kKid > 0 ? kid.at('eyes') : W(0.74, 0.09, 0.30), lookK: Math.max(kKid, kDown) });
    kid.alive(v, { loop, seed: 2, look: kUp > 0 ? who.at('eyes') : W(0.74, 0.09, 0.30), lookK: Math.max(kUp, kTower) });
    // the phone at her right ear: the palm against its outer (learner-left) side, then the phone rests on the palm
    who.grip('R', W(0.40, 0.84, 0.05), new THREE.Vector3(-0.6, 0, -0.8).normalize(), 0.02 * u, 1);
    who.hold(phone, 'R', group, 0.02 * u);
    // the bundle stays in her left arm all loop: her palm rests on its outer side
    who.grip('L', W(0.66, 0.48, 0.18), new THREE.Vector3(0.5, 0, -0.85).normalize(), 0.05 * u, 1);
    // the child's tugs: a grab on the bundle's outer edge, then a small pull toward her; her body never moves
    for (const [g, gx, gy, gz, px, py, pz] of TUGS) {
      const p = pull(v, g);
      if (p > 0) kid.handTo('L', W(px, py, pz), p);
      else { const q = grab(v, g); if (q > 0) kid.handTo('L', W(gx, gy, gz), q); }
    }
    // the falling letters: each shakes loose at a, falls (eased in) to its place on the tower by b, in the air on purpose
    for (let i = 0; i < mail.length; i++) {
      const { m, a, b, to } = mail[i], k = between(v, a, b);
      m.position.lerpVectors(from, to, k * k); m.rotation.y = 6.283 * k;
      m.userData.flies = v >= a - 0.05 && v < b;
      const s = 1 - smooth(clamp01((v - shrink[i]) / 0.2));             // shrinks away, top of the tower first, and stays gone
                                                                        // (inOut(..., false) would pop each slab back to full scale right after its window: the layout hides it from t0+0.2)
      m.scale.setScalar(Math.max(0, s));
      m.visible = v >= a - 0.05 && s > 0.001;                           // hidden under the bundle until its tug (the blockout's 0.05 margin, so the fall goals' first sample sees it)
    }
    // the payoff: the tower rocks once (5.85-6.15) while she lifts her shoulders once (5.9-6.3) and looks down at it
    pile.rotation.y = 5 * Math.PI / 180 * bump(v, 5.85, 0.3);
    const shrug = inOut(v, 5.9, 0.2, 6.1, 0.2) * 0.02 * u;
    for (const n of ['ShoulderR', 'ShoulderL']) { const b = who.node(n); if (b) b.position.y += shrug; }
  } };
}
export const SCENES = { 'q-busy': scene };