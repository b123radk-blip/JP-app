// 箱 box (w1585650): a big open cardboard box, four flaps out, a ball and a teddy bear outside. 9.4 s loop.
// 0.4-2.1 the ball hops into the child's hands and she drops it in; 2.2-3.9 the same with the teddy; 4.2-6.1 she folds
// the flaps shut (sides, back, front); 6.2-6.8 pats the tape; the taped box stands shut till 7.4; it shakes,
// the flaps spring open (7.8) and the toys hop back out to where they began (7.9-9.0).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { BOX, BALL_R, TEDDY_H, cardboardBox, playBall, teddy } from './q-box-parts.js';

const LOOP = 9.4, BX = 0.67, BZ = -0.05, TURN = 0.34, KX = 1.21, KZ = 0.1, KT = -1.0;
const OPEN = [2.25, 2.3, 1.75, 4.35], LEN = [BOX.w * 0.44, BOX.w * 0.44, BOX.d / 2 - 0.009, BOX.d / 2 - 0.009];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const kid = toy(u, { age: 'child', hair: 'bob', outfit: 'sweater', top: 0x2f8fe0, bottom: 0x2d3e73, shoes: 0xe8343c }); group.add(kid.group);
  const box = cardboardBox(u), red = playBall(u), bear = teddy(u); group.add(box.group, red, bear);
  const Y = new THREE.Vector3(0, 1, 0);
  let kx = KX, kz = KZ;                                                    // where the child stands in this frame
  // a point of the box's own frame (u) -> plan [x, y, z]
  const onBox = (x, y, z) => [BX + x * Math.cos(TURN) + z * Math.sin(TURN), y, BZ - x * Math.sin(TURN) + z * Math.cos(TURN)];
  // a plan point -> the child's own frame (u), for arm()
  const toKid = ([x, y, z]) => { const X = x - kx, Z = z - kz, a = kid.group.rotation.y; return [X * Math.cos(a) - Z * Math.sin(a), y, X * Math.sin(a) + Z * Math.cos(a)].map((c) => c * u); };
  const fromKid = (p) => p.applyAxisAngle(Y, kid.group.rotation.y).add(kid.group.position);
  // both hands round a thing of half-width r at plan point c; returns where that thing really is (between the hands)
  const hold = (c, r, k) => {
    for (const [side, s] of [['L', 1], ['R', -1]]) { const p = toKid(c); p[0] += s * r * u; kid.arm(side, p, k); }
    const a = fromKid(kid.handPos('L')), b = fromKid(kid.handPos('R'));
    return a.add(b).multiplyScalar(0.5);
  };
  const fly = (from, to, h, f) => new THREE.Vector3().lerpVectors(from, to, f).add(new THREE.Vector3(0, 4 * h * f * (1 - f) * u, 0));
  const LOW = [1.02, 0.2, 0.28], HIGH = [0.99, 0.25, 0.26];
  const toys = [
    { mesh: red, r: BALL_R, rest: L(0.34, BALL_R, 0.32), inside: L(...onBox(-0.09, 0.11, 0.02)), in: 0.4, out: 8.0 },
    { mesh: bear, r: 0.07, rest: L(0.98, TEDDY_H, 0.36), inside: L(...onBox(0.07, 0.125, -0.02)), in: 2.2, out: 8.2 },
  ];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { sides: [4.3, 0.55], back: [4.95, 0.5], front: [5.55, 0.5], open: [7.75, 0.55, 'back'], turn: [4.0, 0.4], done: [6.8, 0.4] });
    kid.reset(); kid.idle(t, LOOP);
    const step = inOut(v, 3.95, 0.4, 6.7, 0.4);                  // a step up to the box for the folding
    kx = KX - 0.08 * step; kz = KZ + 0.12 * step;
    kid.group.position.copy(L(kx, 0, kz));
    kid.legs(step * 1.5, Math.max(bump(v, 3.95, 0.4), bump(v, 6.7, 0.4)));
    kid.group.rotation.y = KT - 0.2 * step + 0.55 * inOut(v, 6.75, 0.35, 7.45, 0.35);
    const lean = 0.2 * (inOut(v, 0.7, 0.4, 1.8, 0.4) + inOut(v, 2.5, 0.4, 3.6, 0.4)) + 0.04 * inOut(v, 4.15, 0.4, 6.6, 0.4);
    kid.lean(lean, 0);

    // the flaps
    const shut = [T.sides, T.sides, T.back, T.front], ang = shut.map((k, i) => OPEN[i] * (1 - k + T.open));
    ang.forEach((a, i) => box.set(i, a));
    const quake = wobble(v, 7.3, 0.55, 6);
    box.group.position.copy(L(BX, 0.012 * Math.abs(quake), BZ)); box.group.rotation.set(0, TURN, 0.05 * quake);
    const squash = 0.05 * (bump(v, 2.0, 0.25) + bump(v, 3.8, 0.25) + bump(v, 6.25, 0.2) + bump(v, 6.55, 0.2) - bump(v, 7.75, 0.35));
    box.group.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);

    // the toys: ground -> hands -> over the rim -> inside, later straight back out
    for (const { mesh, r, rest, inside, in: at, out } of toys) {
      const lift = timeline(v, { x: [at + 0.55, 0.45] }).x, k = inOut(v, at, 0.4, at + 1.3, 0.4);
      const where = [0, 1, 2].map((i) => lerp(LOW[i], HIGH[i], lift));
      let p = rest.clone(), spin = 0;
      if (v >= at && v < at + 1.15) {
        const hands = hold(where, r, k);
        p = fly(rest, hands, 0.14, between(v, at + 0.1, at + 0.5));
      } else if (v >= at + 1.15 && v < out) {
        const from = hold(HIGH, r, 1), f = between(v, at + 1.15, at + 1.65);
        p = fly(from, inside, 0.32, f); spin = f * Math.PI * 2;
        if (v < at + 1.7) hold(HIGH, r, k); else { kid.arm('L', null, 0); kid.arm('R', null, 0); }
      } else if (v >= out) {
        const f = between(v, out, out + 0.85);
        p = fly(inside, rest, 0.55, f); spin = (1 - f) * Math.PI * 2;
      }
      mesh.position.copy(p);
      mesh.position.y += (0.05 * bump(v, out + 0.85, 0.25)) * u;
      mesh.rotation.set(0, mesh === bear ? -0.1 : 0.4, spin);
    }

    // the near hand rides the flaps' near corners shut, then pats the lid
    const reach = inOut(v, 4.15, 0.25, 6.75, 0.25);
    if (reach > 0) {
      const tip = (i) => {
        const a = ang[i], c = Math.cos(a), s = Math.sin(a), n = LEN[i], h = BOX.h + 0.03;
        if (i === 1) return onBox(BOX.w / 2 - c * n, h + s * n, 0.17);
        return onBox(BOX.w / 2 - 0.02, h + s * n, i === 2 ? -BOX.d / 2 + c * n : BOX.d / 2 - c * n);
      };
      const k1 = between(v, 4.85, 5.0), k2 = between(v, 5.4, 5.6), k3 = between(v, 6.05, 6.2);
      const pat = onBox(0.23, BOX.h + 0.04 + 0.07 * (bump(v, 6.3, 0.3) + bump(v, 6.05, 0.2)), 0.15);
      const p = tip(1).map((c, i) => lerp(lerp(lerp(c, tip(2)[i], k1), tip(3)[i], k2), pat[i], k3));
      kid.arm('R', toKid(p), reach);
    }
    const up = inOut(v, 6.8, 0.3, 7.4, 0.2);
    kid.look(lerp(0.1, 0.45, up) + 0.3 * step, lerp(-0.2, 0, up), 0);
    kid.face('smile', 1); kid.blink(bump(v, 1.9, 0.2) + bump(v, 7.0, 0.2));
  } };
}
export const SCENES = { 'q-box': make };
