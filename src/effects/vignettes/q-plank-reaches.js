// 十分 enough (w1335080): この板の長さは十分です. Two mossy walls, a cleft with a stream; a tortoise on the left, a lettuce on
// the right. Gloved hands lay a short plank (0.2..1.1): it ends well short, tips, splashes (1.15..1.7). A longer one
// (1.6..2.6): just misses, scrapes, drops (2.6..3.35). The third, honey wood (3.3..4.3), reaches over both walls with
// plenty to spare; two knocks (4.55, 4.85); the tortoise walks to the middle (5.1..6.2), rests there (to 8.0), crosses,
// eats (9.0..9.6). The end fades to the start.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, beam, fader, joined } from './scene-kit.js';
import { TOP, EDGE_L, EDGE_R, walls, water, tortoise, lettuce, plank, gloved } from './q-plank-reaches-parts.js';

const LOOP = 10, LIE = TOP + 0.027, TILT = 0.34;
const PLANKS = [
  // len, left end, colour; in: it starts to come; down: it lies; off: it starts to go
  { len: 0.27, x0: 0.49, color: 0x77695a, in: 0.15, down: 1.0, off: 1.2 },
  { len: 0.43, x0: 0.495, color: 0x857058, in: 1.65, down: 2.55, off: 2.85 },
  { len: 0.69, x0: 0.4, color: 0xe09a3c, in: 3.25, down: 4.25, off: Infinity },
];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  [[0.45, 0.78, 0.6, 0x4f8a48], [1.05, 0.95, 0.75, 0x3f7a55], [1.22, 0.55, 0.55, 0x76a04a], [0.62, 1.05, 0.45, 0x9ab860]].forEach(([x, y, w, color]) => { const g = glow(u, { color, w, h: w * 0.8, power: 1.3 }); g.position.copy(L(x, y, -0.34)); g.set(0.3); group.add(g); });
  group.add(walls(u, L));
  const stream = water(u); stream.position.copy(L((EDGE_L + EDGE_R) / 2, 0.035, -0.03)); group.add(stream);
  const boards = PLANKS.map((p, i) => { const g = plank(u, p.len, p.color, 'plank' + i); group.add(g); return { ...p, g, fade: fader(g) }; });
  const turtle = tortoise(u); turtle.scale.setScalar(1.3); group.add(turtle); const turtleFade = fader(turtle);
  const salad = lettuce(u); salad.position.copy(L(1.29, TOP - 0.01, -0.08)); salad.rotation.x = 0.12; salad.scale.setScalar(1.2); group.add(salad);
  const hands = ['L', 'R'].map((s) => { const h = gloved(u, s); group.add(h.group); return { h, fade: fader(h.group) }; });
  const drops = many([[G.sphere(0.011 * u), 0xcdefee]], 28, 0.7); drops.userData.flies = true; group.add(drops);
  const sun = beam(u, { len: 0.95, r0: 0.05, r1: 0.26, color: 0xfff0bc }); sun.position.copy(L(0.3, 1.14, -0.25)); sun.rotation.z = -0.95; group.add(sun);
  const halo = glow(u, { color: 0xfff2c0, w: 0.9, h: 0.55 }); halo.position.copy(L(0.76, 0.5, -0.26)); group.add(halo);
  const motes = many([[G.sphere(0.005 * u), 0xfff4c8]], 16, 0.9); motes.userData.flies = true; group.add(motes);

  // where board i is at second v: middle [x, y], turn about z, how visible
  function pose(i, v) {
    const p = PLANKS[i], cx = p.x0 + p.len / 2, from = [cx + 0.17, 1.02];
    const come = EASE.smooth(between(v, p.in, p.down - 0.05)), land = between(v, p.in, p.down);
    let x = lerp(from[0], cx, come), y = lerp(from[1], LIE, come) + 0.1 * Math.sin(Math.PI * come), a = lerp(0.2, 0, come), k = between(v, p.in, p.in + 0.25);
    if (i === 2) a = -0.17 * Math.sin(Math.PI * EASE.smooth(between(land, 0.35, 1)));       // left end touches first
    if (v > p.off) {
      const tip = EASE.in(between(v, p.off, p.off + 0.28)), fall = EASE.in(between(v, p.off + 0.24, p.off + 0.55));
      const ta = -0.6 * tip, ex = EDGE_L - cx;                                             // tips about the left wall's edge
      const tx = EDGE_L - ex * Math.cos(ta), ty = TOP - ex * Math.sin(ta) + 0.022;
      a = ta - 0.55 * fall; x = lerp(tx, 0.75, fall); y = lerp(ty, 0.07, fall);
      k = 1 - between(v, p.off + 0.55, p.off + 0.8);
    }
    if (i === 2) k *= 1 - between(v, 9.55, 9.9);
    return { x, y, a, k };
  }
  const REST = [[1.14, 1.0, 0.02], [1.34, 0.92, 0.04]];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    stream.userData.set(v / LOOP);
    boards.forEach((b, i) => {
      const s = pose(i, v); b.g.position.copy(L(s.x, s.y + (i === 2 ? -0.008 * (bump(v, 4.55, 0.14) + bump(v, 4.85, 0.14)) : 0), 0.05));
      b.g.rotation.set(TILT, 0, s.a); b.fade(s.k); b.g.visible = s.k > 0.01;
    });
    // the hands: each takes a place on the board that is coming, lays it, and goes back up to the right
    const n = v < 1.55 ? 0 : v < 3.2 ? 1 : 2, p = PLANKS[n], s = pose(n, Math.min(v, p.down));
    const on = EASE.smooth(between(v, p.in - 0.1, p.in + 0.05)) * (1 - EASE.smooth(between(v, p.down + 0.02, p.down + 0.4)));
    const knock = inOut(v, 4.28, 0.22, 5.0, 0.4);
    hands.forEach(({ h, fade }, j) => {
      const along = (j ? 0.4 : -0.02) * p.len + (n === 0 ? (j ? 0.01 : -0.025) : 0);
      const grip = [s.x + along * Math.cos(s.a), s.y + along * Math.sin(s.a) + 0.012, 0.07];
      const near = n === 0 && v < p.down ? 1 : on;                                          // the first board comes in with the hands
      let at = REST[j].map((r, c) => lerp(r, grip[c], near));
      const mix = (p0, p1, k) => p0.map((c, d) => lerp(c, p1[d], k));
      const k2 = j === 1 ? knock : 0, up = 0.075 - 0.075 * (bump(v, 4.42, 0.26) + bump(v, 4.72, 0.26));
      const elbow = new THREE.Vector3(j ? 0.45 : 0.22, j ? 0.3 : 0.5, -0.04).multiplyScalar(u);
      h.pose(h.pinch(0.12 * u), 'fist', k2);
      const held = { at: L(...at), by: 'pinch', fingers: [-0.25, -1, -0.12], palm: [-1, 0.2, 0.1] };
      h.place(held); const wrist = h.point('wrist');
      if (k2 > 0) {                                                                          // the same hand, now a fist, knocks
        h.place({ at: L(0.9, TOP + 0.09 + up, 0.05), by: 'palm', fingers: [-0.55, -0.8, -0.15], palm: [-0.8, 0.5, 0.1] });
        wrist.lerp(h.point('wrist'), k2);
      }
      const to = { at: wrist, by: 'wrist', fingers: mix(held.fingers, [-0.55, -0.8, -0.15], k2), palm: mix(held.palm, [-0.8, 0.5, 0.1], k2) };
      h.place(to); h.place({ ...to, elbow: wrist.clone().add(elbow) });
      const k = between(v, 0, 0.3) * (1 - (j ? between(v, 5.05, 5.45) : between(v, 4.35, 4.7))); fade(k); h.group.visible = k > 0.01;
    });
    // the tortoise: waits, crosses, rests in the middle, goes on to the lettuce and eats
    const w1 = EASE.smooth(between(v, 5.1, 6.35)), w2 = EASE.smooth(between(v, 7.95, 8.85));
    const x = lerp(lerp(0.295, 0.735, w1), 1.075, w2);
    const onPlank = between(x, 0.335, 0.43) * (1 - between(x, 1.07, 1.16));
    const walking = bump(v, 5.1, 1.25) + bump(v, 7.95, 0.9), phase = (x / 0.11) * Math.PI * 2;
    turtle.position.copy(L(x, TOP + 0.052 * onPlank + 0.003 * Math.abs(Math.sin(phase)) * walking, 0.015));
    turtle.rotation.set(0.1, -0.18, 0.015 * Math.sin(phase) * walking);
    turtle.userData.legs.forEach((leg, i) => { const f = phase + (i === 0 || i === 3 ? 0 : Math.PI); leg.rotation.z = 0.42 * Math.sin(f) * Math.min(1, walking * 2.5); });
    const eat = inOut(v, 8.85, 0.25, 9.55, 0.25), chew = eat * Math.sin((v - 8.85) * 17);
    const neck = turtle.userData.neck, peer = inOut(v, 0.5, 0.5, 4.9, 0.3);
    neck.position.x = (0.08 + 0.014 * peer + 0.012 * eat) * u;
    neck.rotation.z = 0.2 * peer - 0.1 * eat + 0.07 * chew + 0.03 * Math.sin(t * 2 * Math.PI / 2.5);
    neck.rotation.y = -0.6 * inOut(v, 6.5, 0.4, 7.5, 0.4);
    turtle.userData.eyes.scale.y = 1 - 0.85 * (bump(v, 2.1, 0.2) + bump(v, 6.95, 0.22) + bump(v, 7.25, 0.22));
    const tk = between(v, 0, 0.4) * (1 - between(v, 9.6, 9.95)); turtleFade(tk); turtle.visible = tk > 0.01;
    const b = salad.userData.bite, gone = between(v, 9.0, 9.5) * (1 - between(v, 9.9, 10));
    b.position.set(-0.085 * u, (0.035 - 0.012 * gone) * u, 0.045 * u); b.rotation.set(0.2 + 0.2 * chew, 0, 0.9 + 0.15 * chew); b.scale.setScalar(1 - 0.75 * gone);
    // splashes where the two short boards go in, and a few crumbs where the second scrapes
    for (let i = 0; i < 28; i++) {
      const second = i >= 12, crumb = i >= 24;
      const at = crumb ? 2.88 : second ? 3.4 : 1.73, f = between(v, at, at + (crumb ? 0.7 : 0.6));
      const vx = (rand(i, 1) - 0.5) * 0.24, h = 0.08 + rand(i, 2) * 0.16;
      const px = crumb ? EDGE_R - 0.012 - rand(i, 3) * 0.03 : 0.75 + vx * f * 1.4, py = crumb ? TOP - 0.02 - 0.33 * f * f : 0.06 + 4 * h * f * (1 - f);
      const q = L(px, py, 0.05 + (rand(i, 4) - 0.5) * 0.08);
      drops.set(i, q.x, q.y, q.z, f > 0 && f < 1 ? (crumb ? 0.8 : 1.1 - 0.6 * f) : 0);
    }
    drops.commit();
    for (let i = 0; i < 16; i++) { const f = (v / LOOP + rand(i, 5)) % 1, q = L(0.25 + rand(i, 6) * 0.95 + 0.03 * Math.sin(f * 6.283 + i), 0.45 + rand(i, 7) * 0.55 + 0.05 * Math.sin(f * 6.283 * 2 + i), -0.18); motes.set(i, q.x, q.y, q.z, 0.6 + 0.4 * Math.sin(f * 6.283 * 3 + i)); }
    motes.commit();
    sun.set(0.75, v / LOOP); halo.set(0.16 + 0.14 * inOut(v, 4.25, 0.5, 8.6, 0.8), v / LOOP);
  } };
}
export const SCENES = { 'q-plank-reaches': make };
