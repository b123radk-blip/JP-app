// 借りる "to borrow" (plan 040, card w1323560): a boy asks with open hands; a girl holds out her red book, he takes it
// from her hand, hugs it to his chest and bows a thank-you - he borrowed it. Loop 8 s, nothing moving while the strokes
// draw: 0-1.0 Idle, she holds the book in her right hand at her side-front (0.60, 0.42, 0.17), its cover to the learner;
// 1.0-2.0 he asks: both his hands come forward, palms up ((0.92, 0.40, 0.15) and (0.95, 0.40, 0.08)) and his head tips a
// little; 2.0-2.8 she holds it out to the middle between them (0.76, 0.48, 0.12); 2.8-3.4 his left palm comes to its
// right edge, both holding it (3.0-3.4); 3.4-4.1 she lets go (her hand back to her side) and he draws it to his chest
// (0.98, 0.42, 0.12), his right palm joining its left edge at 4.1-4.35 (reaching for it earlier puts his arm straight
// through the book); 4.6-5.2 he bows a thank-you holding it and is straight again by 5.6, a small pink heart popping over
// his head at 5.0; 5.6-6.95 they stand, she smiling and he hugging the book, his hands letting go at 6.95-7.3; the book
// fades out of his hands at 7.0-7.15, travels back to her hand while it is all but gone (7.15-7.35, her palm on it again
// from 7.15) and fades back in at 7.35-7.65, so the loop ends where it began and the book never flies back. It is held by its side edges: each palm rests against the book's left or
// right face (grip, r = half its width), never inside it.
import * as THREE from 'three';
import { acts, timeline, inOut, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { heart } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { clamp01 } from '../pieces/util.js';
import { pop, ADULT } from './q-common.js';

// the scene's own numbers are in its units (x from the kanji's right edge); the hands reach in WORLD space, so every
// point or direction the kit is given goes through the vignette group's matrix (MID: the book's middle, AX: its +x)
const P = new THREE.Vector3(), MID = new THREE.Vector3(), AX = new THREE.Vector3(), UP = new THREE.Vector3(), T1 = new THREE.Vector3(), WS = new THREE.Vector3();

function borrow(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const gal = actor('gal2', ADULT * u), guy = actor('guy2', ADULT * u);
  group.add(gal.group, guy.group);
  // the book: 0.17 wide, 0.22 tall, 0.04 thick, one mesh (one material, so the whole book fades together) named cover:
  // red front and back boards and a red spine, white page edges between them showing on the top, bottom and fore-edge, and
  // a gold title stripe on the front
  const book = new THREE.Group(); book.name = 'book';
  const cover = solidProp([[G.box(0.17 * u, 0.22 * u, 0.009 * u, 0, 0, 0.0155 * u), 0xc03030], [G.box(0.17 * u, 0.22 * u, 0.009 * u, 0, 0, -0.0155 * u), 0xc03030], [G.box(0.016 * u, 0.22 * u, 0.04 * u, -0.077 * u, 0, 0), 0xc03030], [G.box(0.144 * u, 0.212 * u, 0.022 * u, 0.006 * u, 0, 0), 0xf4f0e6], [G.box(0.11 * u, 0.022 * u, 0.005 * u, 0.012 * u, 0.055 * u, 0.021 * u), 0xd8a838]], 0.4);
  cover.name = 'cover';
  book.add(cover);
  const feel = heart(u, { s: 0.12, color: 0xff6a8a });
  group.add(book, feel);
  // where the book goes: her side-front, held out to the middle between them, then his chest, and back to her while it
  // is faded out; r is the grip radius (its middle to its side edge), and the palms rest against that edge
  const loop = 8, r = 0.085 * u, GRIP = { out: 0.5, down: 0.5 }, LEAN = 0.6;
  const P0 = new THREE.Vector3(X(0.60), floor + 0.42 * u, 0.17 * u), P1 = new THREE.Vector3(X(0.76), floor + 0.48 * u, 0.12 * u), P2 = new THREE.Vector3(X(0.98), floor + 0.42 * u, 0.12 * u);
  cover.material.transparent = true;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { offer: [2.0, 0.8], hug: [3.4, 0.9], back: [7.15, 0.2] });
      P.copy(P0).lerp(P1, T.offer).lerp(P2, T.hug).lerp(P0, T.back);
      book.position.copy(P); book.rotation.x = LEAN;                       // the cover tipped toward the learner
      // it fades out of his hands (7.0-7.15), travels back to her while it is all but gone (7.15-7.35) and fades back in
      // her hand (7.35-7.65): the learner never sees it move on its own. (The window sits between the checks' 0.5 s
      // moments on purpose: `the book shows big` is measured at every one of them.)
      cover.material.opacity = clamp01(1 - between(v, 7.0, 7.15) + between(v, 7.35, 7.65));
      // the same three things in world space: the book's middle, the way its side edges face, and straight up (palms up)
      const ws = group.getWorldScale(WS).y, rw = r * ws;
      MID.copy(P); group.localToWorld(MID);
      AX.copy(group.localToWorld(T1.set(P.x + u, P.y, P.z))).sub(MID).normalize();
      UP.copy(group.localToWorld(T1.set(P.x, P.y + u, P.z))).sub(MID).normalize();
      const at = (x, y, z) => group.localToWorld(T1.set(X(x), floor + y * u, z * u));
      // she: Idle, her right palm against the book's left edge from the start until she lets go (3.5-4.1), and again at
      // the end (7.15-7.45), so her hand is on it while it travels back and before it fades back in
      gal.pose('Idle', t);
      gal.group.position.set(X(0.45), floor, 0); gal.group.rotation.y = 1.05;
      const hk = clamp01(1 - between(v, 3.5, 4.1) + between(v, 7.15, 7.45));
      if (hk > 0) gal.grip('R', MID, AX, rw, hk, GRIP);
      // he: Idle; asking with both hands forward and palms up (1.0-2.8), his head tipping a little
      guy.pose('Idle', t);
      guy.group.position.set(X(1.08), floor, 0.02 * u); guy.group.rotation.y = -1.05;
      // the bow first: the grips below solve against the body as it is now, so the bow cannot shove a fist into the book
      guy.bow(0.42 * inOut(v, 4.6, 0.4, 5.2, 0.4));
      const ask = inOut(v, 1.0, 0.8, 2.0, 0.7);
      if (ask > 0) {
        guy.handTo('R', at(0.92, 0.40, 0.15), ask, GRIP); guy.twist('R', UP, ask);
        guy.handTo('L', at(0.95, 0.40, 0.08), ask, GRIP); guy.twist('L', UP, ask);
      }
      guy.turn('Head', 0.16 * ask);
      // his left palm takes the book's right edge (2.6-3.0) and keeps it through the bow; his right joins on the left
      // edge once the book is at his chest (4.1-4.35 - reaching for it earlier puts his arm through the book); both let
      // go while the book is faded out (6.95-7.3)
      const lk = clamp01(between(v, 2.6, 3.0) - between(v, 6.95, 7.3)), rk = clamp01(between(v, 4.1, 4.35) - between(v, 6.95, 7.3));
      if (lk > 0) guy.grip('L', MID, T1.copy(AX).negate(), rw, lk, GRIP);
      if (rk > 0) guy.grip('R', MID, AX, rw, rk, GRIP);
      // a heart over his head as he bows
      pop(feel, bump(v, 5.0, 0.9), ...group.worldToLocal(guy.at('over', new THREE.Vector3())).toArray());
    },
  };
}

export const SCENES = { 'q-borrow': borrow };