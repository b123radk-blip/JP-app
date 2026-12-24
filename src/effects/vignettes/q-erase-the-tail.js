// 消しゴム eraser (w1350080), "I rubbed out the cat's tail.": on a drawing board a pencil cat with a much too long tail.
// Loop 10 s: 0.2 it blinks; 0.5-1.5 a hand takes the eraser to the tip of the tail; 1.5-2.7 rubs: the line pales and is
// gone, crumbs roll; 2.7-4.9 held: eraser on the half-gone tail, the cat turns and looks; 4.9-5.8 the rest goes; 5.9-6.4
// the cat's paw pushes the eraser off; 6.5-8.0 the hand draws a short ringed tail with the pencil; 8.0-9.0 the cat swings
// it, eyes shut with content; 9.1-9.9 the old drawing comes back.
import * as THREE from 'three';
import { acts, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { realHand } from '../pieces/real-hand.js';
import { fader, shadow } from './scene-kit.js';
import { ball } from './toy-people-kit.js';
import * as P from './q-erase-the-tail-parts.js';

const LOOP = 10, V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (v, a, b) => EASE.smooth(between(v, a, b));
const LIE = { at: [0.2, -0.335, 0.045], rz: -1.5 }, STAND = -0.6, PEN_LIE = { at: [0.51, -0.14, 0.025], rz: -0.03 };
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const board = new THREE.Group(); board.name = 'board'; board.position.copy(L(0.8, 0.53, -0.06)); board.rotation.x = -0.34; group.add(board);
  board.add(P.desk(u));
  const add = (m, x = 0, y = 0, z = 0) => { m.position.set(x * u, y * u, z * u); board.add(m); return m; };
  add(P.catBody(u));
  const longC = P.curve(P.LONG), shortC = P.curve(P.SHORT);
  const solidInk = P.ink(), ghostInk = P.ink(0.28);
  const long = add(P.tail(u, P.LONG, solidInk)), ghost = add(P.tail(u, P.LONG, ghostInk, [], 'ghost'), 0, 0, -0.001);
  // the new tail turns about its root
  const root = P.SHORT[0], wag = add(new THREE.Group(), root[0], root[1], 0); wag.name = 'wag';
  const newInk = P.ink(), neat = P.tail(u, P.SHORT, newInk, [[0.62, 0.76]], 'new-tail'); neat.position.set(-root[0] * u, -root[1] * u, 0.001 * u); wag.add(neat);
  const head = add(new THREE.Group(), -0.19, -0.015, 0); head.name = 'head-turn'; head.add(P.catHead(u));
  const face = P.catFace(u); head.add(face);
  const [eo, es] = P.eyes(u), eyeG = new THREE.Group(); eyeG.name = 'eye-line'; eyeG.position.y = 0.122 * u; eyeG.add(eo, es); head.add(eyeG);
  const arm = add(P.paw(u), -0.15, -0.135, 0);

  const er = add(P.eraser(u)), pen = add(P.pencil(u));
  er.scale.multiplyScalar(1.25);
  const sh = shadow(u, { w: 0.28, d: 0.2 }); sh.rotation.x = Math.PI / 2; board.add(sh);
  const crumbs = many([[ball(0.0085, 0, 0, 0, 2.1, 1, 0.9, 10).scale(u, u, u), 0x6a6470]], 34, 0.5); crumbs.userData.flies = true; board.add(crumbs);
  const hand = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0x6a3038, cuff: 0xf4f0e6, arm: 0.55 }); board.add(hand.group);
  const see = fader(hand.group);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, gone = sm(v, 9.1, 9.9);
    // how much of the long tail is left (1 = all of it)
    const cut = v < 4.9 ? 1 - 0.47 * between(v, 1.5, 2.7) : 0.53 - 0.41 * between(v, 4.9, 5.75);
    const left = v > 9.1 ? 1 : cut, pale = v > 9.1 ? 0 : Math.min(0.1, 1 - cut);
    solidInk.opacity = v > 9.1 ? gone : 1 - sm(v, 6.5, 6.9) * (left < 0.2 ? 1 : 0);
    long.geometry.setDrawRange(0, Math.round(left * P.N) * 18);
    ghost.geometry.setDrawRange(Math.round(left * P.N) * 18, Math.round(pale * P.N) * 18); ghost.visible = pale > 0.005;
    ghostInk.opacity = 0.28 * (1 - sm(v, 6.3, 6.8));
    // the new tail: drawn, then tried out
    const drawn = between(v, 6.95, 7.85);
    neat.geometry.setDrawRange(0, Math.round(drawn * P.N) * 18); neat.visible = drawn > 0 && gone < 1; newInk.opacity = 1 - gone;
    wag.rotation.z = 0.3 * Math.sin((v - 8.05) * 7.2) * sm(v, 8.05, 8.3) * (1 - sm(v, 8.8, 9.1));
    // crumbs roll off the line where it was rubbed
    for (let i = 0; i < 34; i++) {
      const s = 0.97 - 0.82 * ((i + 0.5) / 34), when = s > 0.53 ? 1.5 + (1 - s) / 0.47 * 1.2 : 4.9 + (0.53 - s) / 0.41 * 0.85, k = between(v, when, when + 0.45);
      const p = longC.getPointAt(Math.min(1, s)), side = (rand(i, 1) - 0.5) * 0.14, fall = EASE.out(k) * (0.02 + 0.06 * rand(i, 2));
      crumbs.set(i, (p.x + side * k) * u, (p.y - fall) * u, 0.018 * u, k > 0 ? Math.max(1e-3, (0.65 + 0.8 * rand(i, 3)) * (1 - gone)) : 1e-3, rand(i, 4) * 3 + k * 5);
    }
    crumbs.commit();
    // the eraser: lying, rubbing along the tail, pushed away, lying again
    const at = longC.getPointAt(Math.max(0.12, Math.min(0.97, cut))), dir = longC.getTangentAt(Math.max(0.12, Math.min(0.97, cut)));
    const rubbing = sm(v, 1.45, 1.65) * (1 - sm(v, 2.55, 2.75)) + sm(v, 4.9, 5.05) * (1 - sm(v, 5.65, 5.8));
    const rub = Math.sin(v * 19) * 0.045 * rubbing;
    const on = [at.x + dir.x * rub, at.y + dir.y * rub, 0.014];
    const to = sm(v, 0.95, 1.5), off = sm(v, 5.98, 6.4);
    let e = mix(LIE.at, on, to), rz = lerp(LIE.rz, STAND, to);
    e = mix(e, LIE.at, off); rz = lerp(rz, LIE.rz, off); e[2] += 0.12 * (bump(v, 0.95, 0.55) + bump(v, 5.98, 0.42));
    er.position.set(e[0] * u, e[1] * u, e[2] * u); er.rotation.set(0.25 * to * (1 - off), 0, rz);
    sh.position.set((e[0] + 0.03) * u, (e[1] - 0.015) * u, 0.001 * u); sh.set(0.65, 0);
    // the pencil
    const pk = sm(v, 6.6, 6.95), back = sm(v, 7.9, 8.3), tip = shortC.getPointAt(drawn);
    let q = mix(PEN_LIE.at, [tip.x, tip.y, 0.012], pk); q = mix(q, PEN_LIE.at, back); q[2] += 0.1 * (bump(v, 6.6, 0.35) + bump(v, 7.9, 0.4));
    const up = pk * (1 - back);
    pen.position.set(q[0] * u, q[1] * u, q[2] * u); pen.rotation.set(0.45 * up, 0, lerp(PEN_LIE.rz, -0.75, up));
    // one hand: eraser, then pencil
    const held = (o, y) => V(0, y * u, 0).applyEuler(o.rotation).add(o.position);
    const toPen = sm(v, 6.15, 6.65) * (1 - sm(v, 8.85, 9.5)), a = held(er, 0.235), b = held(pen, 0.085), p = a.lerp(b, toPen);
    const away = 1 - sm(v, 0.55, 0.97) + sm(v, 8.25, 8.8);
    p.add(V(0.22 * u, -0.04 * u, 0.16 * u).multiplyScalar(Math.min(1, away)));
    p.z += 0.07 * u * (bump(v, 6.15, 0.5) + bump(v, 0.55, 0.4));
    hand.pose(hand.pinch(lerp(0.092, 0.03, toPen) * u));
    hand.place({ at: p, by: 'pinch', fingers: [-0.8, -0.3, -0.5], palm: [-0.15, -0.75, -0.65], elbow: p.clone().add(V(0.55 * u, 0.02 * u, 0.3 * u)) });
    see(sm(v, 0.5, 0.85) * (1 - sm(v, 8.35, 8.8)));
    // the cat: blinks, turns its head to the tail, pushes, is content
    const look = sm(v, 2.75, 3.35) * (1 - sm(v, 6.3, 6.8)), own = sm(v, 7.8, 8.2) * (1 - sm(v, 9.0, 9.4));
    head.rotation.z = -0.3 * look - 0.14 * own + 0.14 * bump(v, 8.4, 0.6);
    face.position.x = eyeG.position.x = (0.032 * look + 0.022 * own) * u; face.position.y = -0.012 * look * u;
    const content = v > 8.2 && v < 9.05;
    eo.visible = !content; es.visible = content;
    eyeG.scale.y = 1 - 0.9 * Math.min(1, bump(v, 0.2, 0.25) + bump(v, 3.6, 0.22) + bump(v, 4.3, 0.22) + bump(v, 9.5, 0.25));
    // the paw: from the chest to the eraser, and pushes it off
    const reach = sm(v, 5.75, 6.05) * (1 - sm(v, 6.4, 6.75)), aim = [e[0] - 0.02, e[1] + 0.05], dx = aim[0] + 0.15, dy = aim[1] + 0.135;
    arm.visible = reach > 0.03; arm.rotation.z = Math.atan2(dy, dx) * reach; arm.scale.set(Math.max(0.05, reach * Math.hypot(dx, dy) / 0.248), 1, 1);
  } };
}
export const SCENES = { 'q-erase-the-tail': make };
