// 考える to think (w1281020): "I'm thinking about my next move." A stone chess table in an autumn park. A man in a tweed jacket,
// chin on his fist, thinks; opposite, a pigeon on two books. He reaches for the knight, shakes his head (0.9-2.4), strokes his
// chin (2.4-3.3), almost takes the bishop, no (3.3-4.5); leaves settle on his hair. The pigeon shifts its feet, looks at us, at
// him, pecks a piece forward (5.5-5.9). His eyes widen; he sinks his chin into both fists and thinks again (6.6-9.3). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, tube, ring } from './toy-people-kit.js';
import { glow, shadow } from './scene-kit.js';
import { table, board, piece, stool, books, pigeon, leaf, park } from './q-chess-pigeon-parts.js';

const LOOP = 10, SEAT = 0.22, BIG = 1.14;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const all = new THREE.Group(); all.name = 'park-table'; all.scale.setScalar(1.13); all.position.copy(L(0.74, 0, 0)).multiplyScalar(-0.13); group.add(all);
  const put = (o, x, y, z, into = all) => { o.position.copy(L(x, y, z)); into.add(o); return o; };
  put(park(u), 0, 0, 0).position.copy(L(0, 0, 0));
  const sun = put(glow(u, { color: 0xffc46a, w: 1.3, h: 1.0 }), 0.85, 0.6, -0.62); sun.set(0.4);
  put(shadow(u, { w: 1.3, d: 0.5 }), 0.75, 0.004, 0.05);
  put(table(u), 0.71, 0, 0.1);
  const top = put(board(u), 0.71, 0.37, 0.1); top.rotation.x = 0.5;
  const set = (kind, ivory, x, z) => { const p = piece(u, kind, ivory); p.position.set(x * u, 0.005 * u, z * u); top.add(p); return p; };
  const knight = set('knight', true, 0.055, 0.11), bishop = set('bishop', true, 0.07, -0.08);
  knight.rotation.y = Math.PI; set('king', true, 0.14, -0.13); set('pawn', true, -0.005, 0.0);
  const pawn = set('pawn', false, -0.12, 0.07); set('king', false, -0.15, -0.07); set('rook', false, -0.17, 0.13); set('knight', false, -0.04, -0.11);
  put(stool(u), 0.3, 0, 0.1); put(books(u), 0.3, SEAT, 0.1); put(stool(u), 1.13, 0, -0.03);
  const bird = put(pigeon(u), 0.31, SEAT + 0.092, 0.12); bird.scale.setScalar(1.22);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', skin: 'light', outfit: 'suit', top: 0x80633f, bottom: 0x44434b, tie: 0x80633f, shoes: 0x33231a, glasses: 0x2a1c18 });
  put(man.group, 1.13, 0, -0.03); man.group.rotation.y = -0.82; man.group.scale.setScalar(BIG);
  const d = man.dims, R = d.headR / u, HY = d.headY / u;
  man.head.add(still(u, [[ring(0.06, 0.024, 0, 0.002, 0), 0xb23a2c], [ring(0.062, 0.013, 0, 0.022, 0.004), 0xd0542f], [tube([[0.025, 0.012, 0.062], [0.038, -0.05, 0.095], [0.04, -0.11, 0.098]], 0.022), 0xb23a2c]], 'scarf'));
  // a furrowed forehead: two long shallow creases
  const crease = (y, w) => [tube([[-w, HY + R * y, R * 0.93], [-w * 0.45, HY + R * (y + 0.045), R * 0.995], [0, HY + R * y, R * 1.0], [w * 0.45, HY + R * (y + 0.045), R * 0.995], [w, HY + R * y, R * 0.93]], 0.0022), 0xcd9478];
  man.head.add(still(u, [crease(0.43, 0.04), crease(0.54, 0.032)], 'furrow'));
  const leaves = [[0xe8852a, 0.035, 1.03, 0.03, 0.9, -0.15], [0xc9421c, -0.085, 0.92, 0.045, 2.5, 4], [0xf0ae35, 0.092, 0.88, -0.01, 3.9, -0.5]].map(([c, x, y, z, at, turn], i) => {
    const l = leaf(u, c); man.head.add(l); return { l, x, y: HY + R * y, z, at, turn, i };
  });
  const falling = [0, 1, 2].map((i) => { const l = leaf(u, [0xe8852a, 0xc9421c, 0xf0ae35][i]); all.add(l); l.userData.flies = true; return l; });
  const tmp = V(), inMan = (world) => man.group.worldToLocal(world);
  const atHead = (x, y, z) => { man.handPos('R'); man.head.updateWorldMatrix(true, false); return inMan(man.head.localToWorld(V(x * u, y * u, z * u))); };
  const atPiece = (p, dy, k) => { p.updateWorldMatrix(true, false); const at = inMan(p.localToWorld(V(0, dy * u, 0))); return at; };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { kn: [0.9, 0.7, 'smooth'], knb: [2.1, 0.45], bi: [3.3, 0.75, 'smooth'], bib: [4.4, 0.5], both: [6.5, 0.8, 'smooth'], bothb: [9.35, 0.6], peck: [5.55, 0.3], back: [9.35, 0.6, 'smooth'] });
    const reachK = T.kn - T.knb, reachB = T.bi - T.bib, both = T.both - T.bothb, wide = inOut(v, 5.95, 0.25, 6.6, 0.4);
    const stroke = inOut(v, 2.5, 0.3, 3.15, 0.3), shake = inOut(v, 1.75, 0.2, 2.25, 0.2) + inOut(v, 4.15, 0.2, 4.5, 0.2);
    // the eyes wander over the board from piece to piece, resting on each
    const eyes = v < 0.8 ? -0.14 : v < 7.4 ? 0.02 : v < 8.0 ? 0.2 * EASE.smooth(between(v, 7.4, 7.6)) : v < 8.6 ? lerp(0.2, -0.22, EASE.smooth(between(v, 8, 8.2))) : lerp(-0.22, -0.14, EASE.smooth(between(v, 8.6, 8.8)));
    man.reset(); man.idle(t, LOOP); man.sit(1, (SEAT + 0.05) * u / BIG);
    man.lean(0.2 + 0.24 * (reachK + reachB) + 0.1 * both - 0.12 * wide, 0);
    const yaw = eyes + shake * 0.2 * Math.sin(v * 15) - 0.08 * reachK;
    man.look(yaw, -0.14 - 0.06 * both + 0.2 * wide, 0.05 * (1 - both));
    man.face(wide > 0.05 ? 'surprised' : 'thinking', wide > 0.05 ? wide * 0.4 : 1); man.blink(bump(v, 0.5, 0.2) + bump(v, 4.75, 0.2) + bump(v, 8.3, 0.2));
    // chin on the right fist; the left one joins it for the long think
    const rub = stroke * 0.04 * Math.sin((v - 2.5) * 13);
    man.arm('R', atHead(-0.028 + rub, HY - R * 0.86, R * 0.98), 1);
    const chinL = atHead(0.04, HY - R * 0.9, R * 0.95), kn = atPiece(knight, 0.11), bi = atPiece(bishop, 0.12);
    const rest = V(0.13 * u, 0.29 * u, 0.2 * u);
    const hand = rest.clone().lerp(kn, reachK).lerp(bi, reachB).lerp(chinL, both);
    hand.y += 0.02 * u * (bump(v, 0.9, 0.7) + bump(v, 3.3, 0.75));
    man.arm('L', hand, 1);
    // leaves: they sail down on to his hair and lie there until the loop turns over
    leaves.forEach(({ l, x, y, z, at, turn, i }) => {
      const k = between(v, at - 0.9, at), o = 1 - between(v, 9.4, 9.9), s = (v < at - 0.9 ? 0 : o) * 1.15;
      l.visible = s > 0.01; l.scale.setScalar(Math.max(0.01, s));
      l.position.set((x + 0.1 * Math.sin(k * 7 + i * 2) * (1 - k)) * u, (y + 0.42 * (1 - k)) * u, (z + 0.02) * u);
      l.rotation.set(0.75 + 0.6 * Math.sin(k * 9) * (1 - k), turn * 0.3 + (1 - k) * 3, (i - 1) * -0.55 + 0.5 * Math.sin(k * 8) * (1 - k));
    });
    falling.forEach((l, i) => {
      const q = (ph + i / 3) % 1;
      l.position.copy(L([0.55, 0.22, 1.32][i] + 0.06 * Math.sin(q * 14 + i), 1.05 - 1.04 * q, -0.25 + 0.15 * i)); l.rotation.set(0.9 + Math.sin(q * 20) * 0.7, q * 9, i + Math.sin(q * 15));
      l.scale.setScalar(Math.max(0.01, Math.min(1, q * 8, (1 - q) * 8)));
    });
    // the pigeon: one foot, the other, a look at us, at him, and the peck
    const B = bird.userData, stepL = bump(v, 4.3, 0.35) + bump(v, 4.95, 0.25), stepR = bump(v, 4.65, 0.3) + bump(v, 8.1, 0.3);
    const us = inOut(v, 4.55, 0.25, 5.0, 0.25) + inOut(v, 7.0, 0.3, 7.9, 0.3), strike = inOut(v, 5.35, 0.32, 5.85, 0.4), tap = bump(v, 5.66, 0.2);
    B.legs[0].position.y = stepL * 0.022 * u; B.legs[1].position.y = stepR * 0.022 * u;
    B.body.rotation.set((stepL - stepR) * 0.12, 0, -0.42 * strike - 0.08 * tap);
    B.neck.rotation.z = -0.95 * strike - 0.3 * tap + 0.05 * Math.sin(ph * Math.PI * 8);
    B.head.rotation.set(0, -1.25 * us, 0.75 * strike + 0.25 * us * Math.sin(v * 2) * 0.3);
    B.neck.rotation.y = -0.2 * us;
    bird.position.copy(L(0.31 + 0.085 * strike, SEAT + 0.092, 0.12));
    pawn.position.x = (-0.12 + 0.075 * (T.peck - T.back)) * u;
    pawn.position.y = (0.005 + 0.04 * bump(v, 9.35, 0.6) + 0.012 * wobble(v, 5.85, 0.3, 5)) * u;
  } };
}
export const SCENES = { 'q-chess-pigeon': make };
