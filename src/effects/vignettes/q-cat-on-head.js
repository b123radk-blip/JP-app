// 頭 head (w1582310), 猫が頭の上に座っています: a calm bald man reads in his armchair; a tabby climbs over the chair back
// and settles on his head. Loop 10 s: 0.2-1.3 the cat comes up behind the chair, 1.3-2.1 two taps on the shining head,
// 2.1-3.1 it steps up, 3.1-4.3 turns round once, 4.3-5.0 kneads, 5.0-5.7 lies down in a ring, tail over his forehead,
// 5.7-8.4 held: the cat as a hat (he looks up, at us, turns a page; the tail flicks across his glasses),
// 8.4-8.9 it stretches, 8.9-9.9 climbs off and down behind the chair.
import * as THREE from 'three';
import { acts, bump, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { H, CHAIR_Z, headTop, chairTop, man, paper, chair, lamp, cat } from './q-cat-on-head-parts.js';
const LOOP = 10;
const TOP = H.y + H.ry, smooth = (k) => k * k * (3 - 2 * k);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// where the cat is: [second, x, y of its middle over the paws, z, turn (0 = facing +x), nose up]
const PATH = [
  [0, 1.13, 0.3, -0.34, Math.PI, 0], [0.25, 1.13, 0.3, -0.34, Math.PI, 0], [0.8, 1.1, 0.6, -0.27, Math.PI, 0.7], [1.3, 1.02, chairTop(1.02) + 0.09, -0.13, Math.PI, 0.12],
  [2.1, 1.01, chairTop(1.01) + 0.1, -0.12, Math.PI, 0.18], [2.65, 0.89, TOP + 0.06, -0.04, Math.PI, 0.24], [3.1, 0.74, TOP + 0.092, 0, Math.PI, 0],
  [4.3, 0.74, TOP + 0.092, 0, 3 * Math.PI, 0], [8.45, 0.74, TOP + 0.092, 0, 3 * Math.PI, 0], [8.9, 0.76, TOP + 0.08, 0, 2 * Math.PI, -0.1],
  [9.3, 1.03, chairTop(1.03) + 0.11, -0.13, 2 * Math.PI, -0.3], [9.65, 1.12, 0.5, -0.31, 2 * Math.PI, -0.8], [10, 1.13, 0.3, -0.34, 3 * Math.PI, 0],
];
function place(v) {
  let i = 0; while (i < PATH.length - 2 && v > PATH[i + 1][0]) i++;
  const a = PATH[i], b = PATH[i + 1], k = smooth(between(v, a[0], b[0])), at = (n) => lerp(a[n], b[n], k);
  return { x: at(1), y: at(2), z: at(3), turn: at(4), pitch: at(5) };
}
const onThing = (x, z) => Math.max(headTop(x, z), x > 0.3 && x < 1.18 && z < CHAIR_Z + 0.11 ? chairTop(x) : -9);

// the ring it lies in, on top of the head: rump, hip, middle, shoulder, chest, neck
const ring = (deg, r, y) => V(H.x + Math.sin(deg * Math.PI / 180) * r, TOP + y, Math.cos(deg * Math.PI / 180) * r * 0.8 - 0.015);
const CURL = [ring(55, 0.098, 0.028), ring(100, 0.11, 0.046), ring(160, 0.105, 0.06), ring(225, 0.11, 0.056), ring(275, 0.11, 0.045), ring(308, 0.105, 0.042)];
const onFace = (x, y) => V(x, y, H.rz * Math.sqrt(Math.max(0.05, 1 - ((x - H.x) / H.rx) ** 2 - ((y - H.y) / H.ry) ** 2)) + 0.028);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = new THREE.Group(); room.position.copy(L(0.74 * -0.13, 0, 0)); room.scale.setScalar(1.13); group.add(room);
  const M = man(u), news = paper(u), kitty = cat(u); room.add(chair(u), lamp(u), M.g, news.g, kitty.g);
  const warm = glow(u, { color: 0xffc878, w: 0.85, h: 0.8 }); warm.position.set(0.34 * u, 0.94 * u, -0.18 * u); room.add(warm);
  const shine = glow(u, { color: 0xfff2d8, w: 0.12, h: 0.1 }); shine.position.set((H.x - 0.08) * u, (H.y + 0.13) * u, (H.rz + 0.015) * u); room.add(shine);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = place(v);
    const lie = smooth(between(v, 5.0, 5.75)) * (1 - smooth(between(v, 8.4, 8.75))), stretch = bump(v, 8.4, 0.7), breath = Math.sin(v / LOOP * Math.PI * 2 * 4);
    const c = Math.cos(P.turn), s = Math.sin(P.turn), cp = Math.cos(P.pitch), sp = Math.sin(P.pitch);
    const W = (x, y, z) => V(P.x + (x * cp - y * sp) * c - z * s, P.y + x * sp + y * cp, P.z + (x * cp - y * sp) * s + z * c);
    // spine: standing (turned and tipped) blended into the ring
    const arch = stretch * 0.07, stand = [W(-0.14, 0.01 + arch * 0.6, 0), W(-0.09, 0.012 + arch, 0), W(-0.02, arch * 0.5, 0), W(0.055, 0.005 - stretch * 0.03, 0), W(0.095, 0.02 - stretch * 0.04, 0), W(0.125, 0.045 - stretch * 0.04, 0)];
    const spine = stand.map((p, i) => p.lerp(CURL[i], lie)); spine[2].y += breath * 0.004 * lie; spine[3].y += breath * 0.003 * lie;
    kitty.body.set(spine);
    // paws: each under its hip or shoulder, standing on whatever is there, lifted to step, tap and knead
    const stepping = inOut(v, 2.1, 0.2, 4.15, 0.25) + inOut(v, 8.9, 0.15, 9.6, 0.2), climb = between(v, 0.25, 0.9);
    const tap = bump(v, 1.35, 0.32) + bump(v, 1.72, 0.32), reach = smooth(between(v, 1.3, 1.45)) * (1 - smooth(between(v, 2.55, 2.9)));
    const knead = [bump(v, 4.3, 0.4), bump(v, 4.65, 0.4)];
    [[0.085, 0.05], [0.085, -0.05], [-0.095, 0.055], [-0.095, -0.055]].forEach(([x, z], i) => {
      const front = i < 2, phase = [0, 0.5, 0.75, 0.25][i], gait = Math.max(0, Math.sin((v * 2.2 + phase) * Math.PI * 2)) * stepping;
      const root = W(x * 0.85, -0.02, z * 0.7), paw = W(x + 0.012, -0.09, z);
      const sur = onThing(paw.x, paw.z), grip = smooth(between(v, 0.75, 1.25)) * (1 - smooth(between(v, 9.35, 9.6)));
      if (sur > -1) paw.y = lerp(paw.y, sur + 0.018, grip);
      paw.y += gait * 0.045 + (front ? knead[i] * 0.045 : 0) + (1 - grip) * Math.abs(Math.sin(climb * 9 + i * 2)) * 0.03;
      // the testing paw: the front paw on the near side goes out to the head
      const near = c < 0 ? 1 : 0;
      if (i === near && reach > 0) { const hx = 0.87, hz = 0.03, on = V(hx, headTop(hx, hz) + 0.018 + tap * 0.055 * (v < 2.05 ? 1 : 0), hz); paw.lerp(on, reach); }
      if (i === 1 - near) { const k = smooth(between(v, 2.1, 2.4)) * (1 - smooth(between(v, 2.55, 2.9))); if (k > 0) { paw.lerp(V(0.84, headTop(0.84, -0.04) + 0.018, -0.04), k); paw.y += bump(v, 2.1, 0.35) * 0.05; } }
      const tucked = spine[front ? 4 : 1].clone(); tucked.y -= 0.02; const end = paw.lerp(tucked, lie);
      const hip = root.lerp(spine[front ? 3 : 1], lie), knee = hip.clone().lerp(end, 0.52); knee.x += (front ? -0.012 : -0.035) * c * (1 - lie); knee.z += (front ? -0.012 : -0.035) * s * (1 - lie);
      kitty.legs[i].set([hip, knee, end]);
    });
    // tail: up and waving while it walks; round the front of the ring and down over his forehead when it lies
    const sway = Math.sin(v * 3.4) * 0.03;
    const up = [W(-0.13, 0.015 + arch * 0.6, 0), W(-0.18, 0.04, 0), W(-0.215, 0.1, sway * 0.4), W(-0.215, 0.17, sway), W(-0.19, 0.22, sway * 1.4), W(-0.155, 0.235, sway * 1.7)];
    if (v < 0.9 || v > 9.3) up.forEach((p) => { p.y = Math.min(p.y, chairTop(p.x) - 0.05 + between(v, 0.6, 0.9) * (v < 5 ? 0.4 : 0)); });
    const flick = bump(v, 6.3, 0.5) - bump(v, 6.75, 0.5) + 0.5 * (bump(v, 7.6, 0.4) - bump(v, 7.95, 0.4));
    const down = [CURL[0], ring(35, 0.125, 0.026), ring(8, 0.13, 0.015), onFace(H.x - 0.025, H.y + 0.165), onFace(H.x - 0.05 + flick * 0.04, H.y + 0.11), onFace(H.x - 0.045 + flick * 0.13, H.y + 0.055 - Math.abs(flick) * 0.035)];
    kitty.tail.set(up.map((p, i) => p.lerp(down[i], lie)));
    // its head: watches the bald head, then rests on the front left of the ring
    const hp = W(0.165, 0.085 - stretch * 0.04, 0).lerp(V(H.x - 0.115, TOP + 0.052 + breath * 0.002, 0.095), lie);
    kitty.head.position.copy(hp).multiplyScalar(u);
    let yaw = c * 0.7; yaw = lerp(yaw, -0.2, lie);
    const sniff = inOut(v, 1.0, 0.3, 2.0, 0.3);
    kitty.head.rotation.set(sniff * 0.35, yaw, -0.14 * lie); kitty.head.scale.setScalar(1.04);
    const asleep = v > 5.8 && v < 8.4; kitty.open.visible = !asleep && !(v > 4.95 && v <= 5.8); kitty.shut.visible = !kitty.open.visible;
    kitty.g.visible = v > 0.2 && v < 9.93;
    // the man: reads; feels it, looks up without moving his head, then at us, turns a page
    const lookUp = inOut(v, 2.5, 0.3, 5.9, 0.3), atUs = inOut(v, 6.0, 0.25, 6.9, 0.3), read = (1 - lookUp) * (1 - atUs);
    M.pupils.position.set(Math.sin(v * 2.5) * 0.004 * read * u, (-0.009 * read + 0.01 * lookUp) * u, 0);
    const blink = Math.max(bump(v, 0.9, 0.34), bump(v, 2.2, 0.34), bump(v, 6.2, 0.34), bump(v, 8.0, 0.34));
    const lid = lerp(0.42 * read + 0.22 * lookUp + 0.15 * atUs, 1, blink);                          // lids lowered while he reads
    M.lids.scale.y = Math.max(0.02, lid); M.lids.position.y = (0.008 + 0.028 * (1 - lid)) * u; M.lids.visible = lid > 0.05;
    const turning = v > 7.0 && v < 7.9;
    news.turn.visible = turning; news.turn.rotation.y = turning ? -Math.PI * EASE.smooth(between(v, 7.0, 7.9)) : 0;
    news.turn.position.z = (0.004 + Math.sin(between(v, 7.0, 7.9) * Math.PI) * 0.02) * u;
    warm.set(0.3, v / LOOP); shine.set(0.55 * (1 - lie * 0.6), v / LOOP);
  } };
}
export const SCENES = { 'q-cat-on-head': make };
