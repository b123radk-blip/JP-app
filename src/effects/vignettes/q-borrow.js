// 借りる (plan 038, card w1323560): a boy asks a girl with open hands, palms up; she holds her red book out to him by
// its left edge (the cover to the learner); he takes it by its right edge, they both hold it a moment, she lets go and
// he brings it to his chest with both hands and bows a thank-you (a small heart pops over his head); at the end the
// book fades out in his hands and fades back into her right hand, so the loop ends where it started. Loop 8 s: 0-1.0
// Idle, the book in her right hand at her side-front (0.60, 0.42, 0.17, cover a little toward the learner); 1.0-2.0 he
// asks (both hands forward, palms up, head a little forward); 2.0-2.8 she holds it out to the middle between them and
// each takes a small step in (0.76, 0.48, 0.12, the cover tipping back toward the learner as it crosses the middle);
// 2.8-3.4 he takes it (his left hand to its right edge; both hold it 3.0-3.4); 3.4-4.3 she lets go (her hand back to
// her side) and he brings it to his chest (0.98, 0.42, 0.12, both his
// hands on it); 4.6-5.2 he bows a thank-you (about 20°, the book still), a heart over his head at 5.0, straight by
// 5.6; 5.6-7.0 they stand; 7.0-7.5 the book fades out in his hands and moves back to her hand; 7.5-8.0 it fades back
// in there and his hands come down, so t+8 is t+0. The actors and the layout are plans/qwen/layouts/038-kariru-borrow.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { heart } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { pop, ADULT } from './q-common.js';

const W = new THREE.Vector3(), W2 = new THREE.Vector3(), WT = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), D60 = Math.PI / 3;

function borrow(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, hu = ADULT * u;
  const X = (x) => B.maxX + x * u;
  const girl = actor('gal2', hu), boy = actor('guy2', hu);
  group.add(girl.group, boy.group);
  // the book: a red cover (front and back boards, the spine at the left), white pages showing at the fore edge, top and
  // bottom, and a gold title stripe on the front; one merged mesh with one material, so the whole book fades together
  const cover = solidProp([
    [G.box(0.17 * u, 0.22 * u, 0.008 * u, 0, 0, 0.016 * u), 0xc03030],
    [G.box(0.17 * u, 0.22 * u, 0.008 * u, 0, 0, -0.016 * u), 0xc03030],
    [G.box(0.012 * u, 0.22 * u, 0.04 * u, -0.079 * u, 0, 0), 0xc03030],
    [G.box(0.15 * u, 0.226 * u, 0.026 * u, 0.006 * u, 0, 0), 0xf4f0e6],
    [G.box(0.11 * u, 0.026 * u, 0.004 * u, 0.012 * u, 0.055 * u, 0.02 * u), 0xd8a830],
  ], 0.4);
  cover.material.transparent = true; cover.name = 'cover'; cover.userData.flies = true; // held or in transit, never stands
  const book = new THREE.Group(); book.name = 'book'; book.add(cover);
  const love = heart(u, { s: 0.07 });
  group.add(book, love);
  // where the book is: her side-front, the middle between them, his chest
  const P0 = new THREE.Vector3(X(0.60), floor + 0.42 * u, 0.17 * u), P1 = new THREE.Vector3(X(0.76), floor + 0.48 * u, 0.12 * u), P2 = new THREE.Vector3(X(0.98), floor + 0.42 * u, 0.12 * u);
  const AL = new THREE.Vector3(X(0.92), floor + 0.40 * u, 0.15 * u), AR = new THREE.Vector3(X(0.95), floor + 0.40 * u, 0.08 * u);
  // a point on the book's left (-1) or right (+1) edge, in world space
  const edge = (side, out) => out.set(side * 0.085 * u, 0, 0).applyAxisAngle(UP, book.rotation.y).add(book.position);
  const loop = 8, r = 0.02 * u;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { out: [2.0, 0.8], take: [3.4, 0.9], away: [3.4, 0.5], reach: [7.2, 0.6], home: [7.0, 0.5], bow: [4.6, 0.6], up: [5.2, 0.4] });
      const askL = inOut(v, 1.0, 1.0, 2.4, 0.4), askR = inOut(v, 1.0, 1.0, 3.1, 0.4);
      girl.pose('Idle', t); boy.pose('Idle', t);
      // small steps toward each other while the book crosses the middle (their arms alone cannot span it) and back
      // before the book leaves, so t+8 meets t+0
      const gs = 0.05 * T.out * (1 - T.home), bs = inOut(v, 2.6, 0.5, 6.9, 0.6);
      girl.group.position.set(X(0.45 + gs), floor, 0); girl.group.rotation.y = 1.05;
      boy.group.position.set(X(1.08 - 0.07 * bs), floor, 0.02 * u); boy.group.rotation.y = -1.05;
      // the book: her side -> the middle (cover to the learner) -> his chest, and back to her hand while it fades out
      book.position.copy(P0).lerp(P1, T.out).lerp(P2, T.take).lerp(P0, T.home);
      book.rotation.y = D60 * (1 - T.out) * (1 - T.take) * (1 - T.home) - D60 * T.take * (1 - T.home) + D60 * T.home;
      book.rotation.x = 0.62 * T.out * (1 - between(v, 3.4, 4.0)); // the cover tips back toward the learner as it crosses
      cover.material.opacity = Math.max(0.08, 1 - between(v, 7.0, 7.5) + between(v, 7.5, 8.0));
      // grips take world points: the effect group sits Y.kanji up in world, so every target goes through it
      group.updateWorldMatrix(true, false);
      // she holds the left edge: her hand from her side to it and back (also reaching for it at the end, while it fades in)
      const hk = Math.max(1 - T.away, T.reach);
      if (hk > 0) girl.grip('R', group.localToWorld(edge(-1, W)), WT.set(1, 0, 0).applyAxisAngle(UP, book.rotation.y).transformDirection(group.matrixWorld), r, hk, { out: 0.6, down: 0.6 });
      // he asks with both hands, palms up, head a little forward, then takes the right edge with his left hand (3.0-3.4
      // both hold it) and the left edge with his right hand as he brings the book to his chest; his hands come down
      // again after the book has left
      if (askL > 0) { boy.handTo('L', W2.copy(AL).applyMatrix4(group.matrixWorld), askL); boy.twist('L', UP, askL); }
      if (askR > 0) { boy.handTo('R', W2.copy(AR).applyMatrix4(group.matrixWorld), askR); boy.twist('R', UP, askR); }
      boy.turn('Head', 0.12 * askL);
      const lk = between(v, 2.7, 3.0) * (1 - between(v, 7.4, 7.9)), rk = between(v, 3.5, 4.0) * (1 - between(v, 7.4, 7.9));
      if (lk > 0) boy.grip('L', group.localToWorld(edge(1, W)), WT.set(-1, 0, 0).applyAxisAngle(UP, book.rotation.y).transformDirection(group.matrixWorld), r, lk, { out: 0.6, down: 0.6 });
      if (rk > 0) boy.grip('R', group.localToWorld(edge(-1, W)), WT.set(1, 0, 0).applyAxisAngle(UP, book.rotation.y).transformDirection(group.matrixWorld), r, rk, { out: 0.6, down: 0.6 });
      // a thank-you bow (about 20°, the book stays), a small heart pops over his head at the deepest point
      boy.bow(0.35 * T.bow * (1 - T.up));
      pop(love, bump(v, 5.0, 0.6) * 1.1, X(1.08 - 0.07 * bs), floor + 0.98 * u, 0.05 * u);
    },
  };
}

export const SCENES = { 'q-borrow': borrow };