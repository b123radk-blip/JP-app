// 太る to put on weight (w1408220): a terrarium with a wooden house whose round door is the measure. A slim golden
// hamster runs out, once round and in (0-1.4). Out again; a hand drops a seed and a cucumber slice (1.9-3.3), it grows.
// It squeezes at the door (3.3-4.3), eats a nut and a walnut (4.4-5.8), now a ball. It turns, takes a run and backs in:
// plop, stuck in the door (6.5). Held to 9.1 with the pale outline of its slim self on the wall; it pops inside (to 9.9).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { shadow, glow, fader } from './scene-kit.js';
import { hamster, house, terrarium, straw, wheel, foods, ghost } from './q-hamster-too-round-parts.js';

const LOOP = 10, HX = 1.12, HZ = 0.0, EAT = [0.6, 0.08];
// [time, x, z, facing]: where the hamster's middle is; in between it eases
const PATH = [[0, HX, -0.42, 0], [0.4, HX, 0.14, 0], [0.75, 0.82, 0.17, -1.5], [1.1, 0.82, 0.03, -3.1], [1.4, 0.98, 0.14, -4.7], [1.6, HX, 0.12, -Math.PI], [1.78, HX, -0.42, -Math.PI], // round and in
  [1.95, HX, -0.42, -Math.PI * 2], [1.96, HX, -0.42, 0], [2.14, HX, 0.14, 0], [2.36, EAT[0], EAT[1], -1.3], [2.5, EAT[0], EAT[1], 0],
  [3.42, EAT[0], EAT[1], 0], [3.66, HX, 0.2, 2.3], [3.88, HX, 0.11, Math.PI], [4.02, HX, 0.03, Math.PI], [4.1, HX, 0.09, Math.PI], [4.22, HX, 0.14, 0.2], [4.5, EAT[0], EAT[1], -1.4], [4.65, EAT[0], EAT[1], 0],
  [5.75, EAT[0], EAT[1], 0], [6.1, HX - 0.04, 0.2, 0.9], [6.2, HX, 0.16, 0], [6.35, HX, 0.25, 0], [6.55, HX, -0.04, 0],
  [9.15, HX, -0.04, 0], [9.3, HX, 0.0, 0], [9.65, HX, -0.42, 0], [10, HX, -0.42, 0]];
const EATS = [{ drop: 2.35, gone: 2.85 }, { drop: 2.95, gone: 3.48 }, { drop: 4.6, gone: 5.1 }, { drop: 5.2, gone: 5.75 }];
const WIDE = [0.9, 1.15, 0.7, 0.95];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0.035, 0)); W.rotation.x = 0.16; group.add(W);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  W.add(terrarium(u), ...straw(u));
  const home = house(u); home.position.copy(P(HX, 0, 0.012)); W.add(home);
  const wh = wheel(u); wh.group.position.copy(P(0.4, 0.005, -0.27)); W.add(wh.group);
  const gh = ghost(u); gh.position.copy(P(0.72, 0.035, -0.37)); gh.scale.setScalar(1.18); W.add(gh); const ghostK = fader(gh);
  const H = hamster(u); W.add(H.group);
  const under = shadow(u, { w: 0.34, d: 0.22 }); W.add(under);
  const lamp = glow(u, { color: 0xffc870, w: 0.9, h: 0.7 }); lamp.position.copy(P(0.85, 0.42, -0.375)); W.add(lamp);
  const food = foods(u); W.add(...food);
  const hand = realHand(u, { side: 'R', size: 0.24, skin: 'light', sleeve: 0x3d5a80, cuff: 0xf2f2ee, arm: 0.6 }); W.add(hand.group);

  const at = (v) => {
    let i = 0; while (i < PATH.length - 2 && v >= PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1], k = EASE.smooth(between(v, a[0], b[0]));
    return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), r: lerp(a[3], b[3], k), moving: Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.02 ? Math.sin(Math.PI * between(v, a[0], b[0])) : 0 };
  };
  const dropAt = P(EAT[0] + 0.02, 0.56, 0.27);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    let fat = 0; EATS.forEach((e) => { fat += 0.25 * EASE.back(between(v, e.gone - 0.12, e.gone + 0.2)); });
    if (v > 9.75) fat = 0;                                     // slim again while it is out of sight
    const p = at(v), squash = wobble(v, 6.55, 0.7, 4), push = bump(v, 3.82, 0.35), chew = EATS.reduce((s, e) => s + bump(v, e.gone - 0.2, 0.55), 0);
    const hop = Math.abs(Math.sin(v * 17)) * 0.022 * p.moving * (1 - fat * 0.5);
    H.group.position.copy(P(p.x, hop, p.z)); H.group.rotation.set(0, p.r, Math.sin(v * 17) * 0.05 * p.moving + push * Math.sin(v * 30) * 0.06);
    const deep = 1 - between(-p.z, 0.08, 0.36) * 0.6;          // smaller as it goes back into the dark
    H.group.scale.set((1 - push * 0.09 + squash * 0.06) * deep, (1 + push * 0.07 - squash * 0.06) * deep, deep);
    H.group.position.y += (1 - deep) * 0.12 * u; H.group.visible = p.z > -0.4;
    // evenly rounder: body, head, cheeks, a second chin
    const bx = lerp(0.82, 1.68, fat), by = lerp(0.88, 1.52, fat), bz = lerp(1.16, 1.3, fat), breath = 1 + Math.sin(t * Math.PI * 1.2) * 0.012;
    H.body.scale.set(bx * breath, by * breath, bz); H.body.position.set(0, (0.012 + 0.092 * by) * u, lerp(-0.035, -0.02, fat) * u);
    const hs = lerp(1, 1.2, fat);
    H.head.scale.setScalar(hs); H.head.position.set(0, lerp(0.158, 0.218, fat) * u + bump(v, 2.45, 0.2) * 0.008 * u, lerp(0.07, 0.12, fat) * u);
    H.head.rotation.x = chew * Math.sin(v * 28) * 0.035;
    H.cheeks.forEach((c, i) => { const s = i ? 1 : -1, puff = 1 + chew * (0.22 + 0.12 * Math.sin(v * 24)); c.position.set(s * lerp(0.031, 0.052, fat) * u, -0.03 * u, 0.062 * u); c.scale.setScalar(lerp(0.66, 1.3, fat) * puff); });
    H.chin.scale.setScalar(Math.max(0.001, EASE.smooth(between(fat, 0.3, 1)))); H.chin.position.set(0, -0.066 * u, 0.048 * u);
    // stuck: it thinks
    const think = inOut(v, 7.0, 0.3, 8.6, 0.3), side = think * Math.sin((v - 7) * 2.6);
    const blink = bump(v, 2.55, 0.34) + bump(v, 7.55, 0.34) + bump(v, 8.5, 0.34);
    H.eyes.forEach((e, i) => { e.position.set(((i ? 1 : -1) * 0.038 + side * 0.008) * u, (0.012 + think * 0.006) * u, 0.072 * u); e.scale.y = Math.max(0.12, 1 - blink); });
    H.head.rotation.z = side * 0.08;
    const paddle = inOut(v, 7.9, 0.15, 8.4, 0.2), stuck = inOut(v, 6.55, 0.1, 9.15, 0.15);
    H.feet.forEach((f, i) => {
      const s = i % 2 ? 1 : -1, front = i < 2, step = Math.sin(v * 17 + (i === 0 || i === 3 ? 0 : Math.PI)) * p.moving;
      f.position.set(s * lerp(front ? 0.048 : 0.06, front ? 0.085 : 0.1, fat) * u, Math.max(0, step) * 0.02 * u + (front ? stuck * (0.022 + Math.max(0, Math.sin(v * 14 + i * 3.14)) * 0.03 * paddle) : 0) * u,
        (front ? lerp(0.085, 0.14, fat) + stuck * 0.045 : -0.085) * u + step * 0.02 * u);
    });
    const inside = between(p.z, 0.0, -0.1);
    under.position.set(p.x * u, 0.028 * u, (p.z + 0.02) * u); under.scale.set(lerp(0.7, 1.15, fat), 1, lerp(0.8, 1.1, fat)); under.set((1 - inside) * 0.5, 0);
    lamp.set(0.3, 0);
    wh.turn.rotation.z = -EASE.smooth(between(v, 0.4, 2.2)) * Math.PI * 2;
    ghostK(inOut(v, 6.9, 0.6, 9.0, 0.45));

    // the hand: comes down from above, lets one thing fall at each meal, goes again
    const here = inOut(v, 1.35, 0.55, 5.3, 0.6), tip = dropAt.clone().add(P((1 - here) * -0.2, (1 - here) * 0.75 + Math.sin(v * 5) * 0.006, 0));
    let open = 0.03, shown = null;
    EATS.forEach((e, i) => { open += bump(v, e.drop - 0.08, 0.3) * 0.045; if (v < e.drop && v > (i ? EATS[i - 1].drop + 0.25 : 1.35)) shown = i; });
    hand.group.visible = v > 1.36 && v < 5.88;
    hand.pose(hand.pinch(open * u));
    hand.place({ at: tip, by: 'pinch', fingers: [0.25, -1, 0], palm: [0.45, 0.1, -1], elbow: tip.clone().add(P(-0.22, 0.58, 0)) });
    food.forEach((f, i) => {
      const e = EATS[i], fall = between(v, e.drop, e.drop + 0.22), lift = EASE.smooth(between(v, e.drop + 0.2, e.gone - 0.06)), eaten = between(v, e.gone - 0.14, e.gone);
      f.visible = (shown === i && hand.group.visible) || (v >= e.drop && v < e.gone);
      if (v < e.drop) f.position.copy(tip).add(P(0, -0.012 - WIDE[i] * 0.02, 0.01));
      else {
        const floor = P(EAT[0], 0.05, EAT[1] + lerp(0.19, 0.24, fat)), mouth = P(EAT[0], lerp(0.11, 0.16, fat), EAT[1] + lerp(0.17, 0.25, fat));
        f.position.lerpVectors(dropAt, floor, fall * fall).lerp(mouth, lift);
        f.position.y += bump(v, e.drop + 0.22, 0.14) * 0.035 * u;
      }
      f.scale.setScalar(Math.max(0.01, 1 - eaten)); f.rotation.z = fall * (1 - fall) * 0.6;
    });
  } };
}
export const SCENES = { 'q-hamster-too-round': make };
