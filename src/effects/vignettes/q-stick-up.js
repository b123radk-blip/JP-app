// 貼る (plan 065, card w1427900): a woman stands beside the word holding a white poster with a red sun on it; she turns
// to the little wall section next to her, sets the poster on the wall and presses it flat with her palm (a small
// smoothing slide down its left edge), lets go, straightens up, looks at it and gives one small nod: it stays. The
// poster then shrinks away on the wall and pops back into her hand, so the loop ends where it began. Loop 8 s:
//   0.0-0.8  Idle, the poster in her left hand in front of her chest (middle (0.90, 0.47, 0.30)), palm already on its left edge
//   0.8-1.5  she turns 0° -> 45° toward the wall, her head follows
//   1.5-2.5  the poster goes up onto the wall: middle -> (1.12, 0.47, 0.012), its back flat on the wall's face; her palm rides its edge
//   2.3-3.4  she leans in to press (bow 0.22 in and out); 2.5-3.3 the palm slides down the poster's left edge, (0.95, 0.52) -> (0.955, 0.47); the poster does not move
//   3.3-3.8  she lets go: grip 1 -> 0, her hand drops to her side; the poster stays
//   3.5-4.5  she straightens up and turns back to 0°
//   4.5-6.2  Idle, she looks at the stuck poster and gives one small nod; the poster does not move
//   6.2-6.5  the poster shrinks to nothing on the wall; out of sight 6.5-7.0 (it eases back to her hand while unseen)
//   7.0-7.3  it pops back into her hand; her palm returns to its edge over 6.9-7.4
//   7.3-8.0  Idle exactly as at the start
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { ADULT, pop, lerp } from './q-common.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const MID = new THREE.Vector3(), TOWARD = new THREE.Vector3(), WS = new THREE.Vector3();

function stickUp(ctx, spec, stage) {
  const D = Math.PI / 180, u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const a = actor('gal2', ADULT * u);
  const wall = solidProp([                                             // the little plaster wall section: its bottom middle is the origin
    [G.box(0.34 * u, 0.78 * u, 0.07 * u, 0, 0.39 * u, 0), 0xd8c49e],
    [G.box(0.38 * u, 0.09 * u, 0.09 * u, 0, 0.045 * u, 0), 0x8a6a4a],
    [G.box(0.38 * u, 0.05 * u, 0.09 * u, 0, 0.79 * u, 0), 0x8a6a4a],
  ], 0.3);
  const note = solidProp([                                             // its origin is its middle: white paper with a red sun on its +z face
    [G.box(0.24 * u, 0.30 * u, 0.014 * u, 0, 0, 0), 0xfdfaf0],
    [G.cyl(0.055 * u, 0.055 * u, 0.006 * u, 0, 0.03 * u, 0.008 * u, Math.PI / 2), 0xe04a3a],
  ], 0.4);
  wall.name = 'wall'; note.name = 'note';
  note.userData.flies = true;                                          // stuck on a vertical wall, never falls: skips FLOATS ABOVE
  wall.position.set(B.maxX + 1.17 * u, floor, -0.03 * u);              // its face is at z 0.005, turned at the learner
  group.add(a.group, wall, note);
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      a.pose('Idle', t);                                               // ALWAYS first, every frame
      a.group.position.set(B.maxX + 0.70 * u, floor, 0.10 * u);        // her feet never leave the spot
      a.group.rotation.y = 45 * D * between(v, 0.8, 1.5) * (1 - between(v, 3.5, 4.5));   // 0° -> 45° -> 0° toward the wall
      a.bow(0.22 * inOut(v, 2.3, 0.4, 3.0, 0.4));                      // leans in to press: in 2.3-2.7, out 3.0-3.4
      a.turn('Head', 0.15 * bump(v, 4.9, 0.7));                        // one small nod at the stuck poster
      // the poster's own path (pure function of v): held -> onto the wall -> (unseen) -> back in the hand
      const k = between(v, 1.5, 2.5) * (1 - between(v, 6.5, 7.0));     // 0 held, 1 on the wall, back to 0 while unseen
      note.position.set(B.maxX + lerp(0.90, 1.12, k) * u, floor + 0.47 * u, lerp(0.30, 0.012, k) * u);
      note.rotation.set(0, 0, 0);                                      // it never tips: it stands square on the wall
      const gone = between(v, 6.2, 6.5) * (1 - between(v, 7.0, 7.3));  // 1 while it is out of sight
      pop(note, 1 - gone, note.position.x, note.position.y, note.position.z);
      // her hand: the palm's surface on the poster's left edge while she carries and presses it, off it after; the grip
      // takes the poster's LIVE middle every frame, so the palm rides it through the whole carry by itself
      const press = between(v, 2.5, 2.9);                              // 0 while carrying, 1 once it is on the wall
      const slide = 0.05 * u * press * (1 - between(v, 2.9, 3.3));     // the smoothing slide: high on the edge, then down it
      MID.copy(note.position); MID.y += slide;
      group.localToWorld(MID);                                         // grip wants world space
      TOWARD.set(1, 0, 0);                                              // sideways: the palm faces the poster's left edge from her +x side
      const hold = Math.max(1 - between(v, 3.3, 3.8), between(v, 6.9, 7.4));   // on from the start, off 3.3-3.8, on again 6.9-7.4
      a.grip('L', MID, TOWARD, (0.14 + 0.005 * press) * u * group.getWorldScale(WS).y, hold);   // r a little past half the poster's width: the palm rests ON the edge, never in the paper
    },
  };
}

export const SCENES = { 'q-stick-up': stickUp };