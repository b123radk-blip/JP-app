// 立てる to stand (something) up (w1551530): a white egg lies on a dark table under one lamp. Two hands come in (0.6-1.5 s),
// raise it on its blunt end (1.6-2.4), open by a hair (2.8): it tips and rolls in a curve; a finger stops it at the edge
// (3.9). Back to the middle, up again, finer (4.6-6.0); the fingers open one after another (6.1-7.0) and it STANDS, held
// 7.0-9.3 between the two open hands while a fly settles on top. The fly leaves: tock, it lies again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, beam } from './scene-kit.js';
import { HH, R, egg, table, eggShadow, fly } from './q-egg-on-end-parts.js';
const LOOP = 10, MID = [0.83, 0.0], EDGE = [0.97, 0.19], TILT = 0.24;
const ty = (z) => 0.3 - z * Math.tan(TILT);                 // the leaning table top
const V3 = (a) => new THREE.Vector3(...a);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), root = new THREE.Group(); root.name = 'still-life';
  root.position.copy(L(0, 0, 0)); group.add(root);
  const top = table(u, 0.27, 1.41); top.position.y = 0.3 * u; top.rotation.x = TILT; root.add(top);
  const outer = new THREE.Group(), lean = new THREE.Group(), body = egg(u); outer.name = 'egg-at'; lean.name = 'egg-lean'; lean.add(body); outer.add(lean); root.add(outer);
  const shade = eggShadow(u); shade.rotation.x = TILT; root.add(shade);
  const pool = glow(u, { color: 0xffe2b0, w: 0.85, h: 0.4, power: 1.6 }); pool.rotation.x = TILT - Math.PI / 2; pool.position.set(MID[0] * u, (ty(0) + 0.006) * u, 0); root.add(pool);
  const cone = beam(u, { len: 0.75, r0: 0.04, r1: 0.25, color: 0xffe6bc }); cone.rotation.z = -Math.PI / 2; cone.position.set(MID[0] * u, 1.08 * u, -0.06 * u); root.add(cone);
  const dust = many([[G.sphere(0.0028 * u), 0xffe9c4]], 26, 1); dust.name = 'dust'; dust.userData.flies = true; root.add(dust);
  const bug = fly(u); root.add(bug.g);
  const opts = { size: 0.39, skin: 'light', sleeve: 0xf4f2ec, cuff: 0xdcd9d0, arm: 0.34 };
  const hands = [-1, 1].map((s) => { const h = realHand(u, { ...opts, side: s < 0 ? 'L' : 'R' }); root.add(h.group); return h; });

  // the egg at second v: x, z on the table, a (0 upright .. 1 lying), yaw, roll about its own axis
  const eggAt = (v) => {
    const up1 = EASE.smooth(between(v, 1.65, 2.45)), tip = EASE.in(between(v, 2.95, 3.3)), roll = EASE.out(between(v, 3.15, 3.95)), home = EASE.smooth(between(v, 4.15, 4.85)), up2 = EASE.smooth(between(v, 4.95, 5.9)), fall = EASE.in(between(v, 9.35, 9.62)), k = roll - home;
    let a = 1 - up1 + tip - up2 + fall;
    a += 0.09 * wobble(v, 2.82, 0.35, 5) + 0.05 * wobble(v, 2.45, 0.3, 4) + 0.035 * wobble(v, 5.9, 0.5, 2.5) - 0.02 * bump(v, 6.55, 0.3) + 0.012 * wobble(v, 7.0, 0.5, 3) + 0.018 * wobble(v, 8.25, 0.4, 5) + 0.07 * wobble(v, 9.62, 0.35, 4);
    const x = lerp(MID[0], EDGE[0], k) + 0.05 * Math.sin(Math.PI * roll) * (1 - home), z = lerp(MID[1], EDGE[1], k * k * (3 - 2 * k));
    const yaw = -1.1 * k + 0.5 * inOut(v, 5.3, 0.3, 5.6, 0.3) - 0.2 * bump(v, 5.8, 0.25);
    return { x, z, a, yaw, roll: 7.5 * k };
  };
  const centre = (e) => { const c = Math.cos(e.a * Math.PI / 2), s = Math.sin(e.a * Math.PI / 2); return Math.hypot(HH * c, R * 0.97 * s); };
  const halfW = (e) => Math.hypot(R * Math.cos(e.a * Math.PI / 2), HH * Math.sin(e.a * Math.PI / 2));

  // one hand: s -1 the left, 1 the right; where its index pad goes and what its fingers do
  function hand(h, s, v) {
    const e = eggAt(v), cy = ty(e.z) + centre(e), w = halfW(e);
    const on = [e.x + s * (w * 0.93), cy + 0.008, e.z + 0.012];
    const rest = [MID[0] + s * 0.2, ty(0.05) + 0.16, 0.07], wide = [MID[0] + s * 0.205, ty(0) + 0.13, 0.03];
    const mix = (a, b, k) => a.map((c, i) => lerp(c, b[i], k));
    let p = mix(rest, on, EASE.smooth(between(v, 0.6, 1.55)));
    const hair = inOut(v, 2.8, 0.15, 3.0, 0.2);                                  // the fingers open by a hair
    p[0] += s * 0.014 * hair;
    if (v > 3.05 && v < 4.1) {
      const off = [MID[0] + s * 0.15, ty(0) + 0.16, 0.02];
      if (s < 0) p = mix(p, off, EASE.smooth(between(v, 3.1, 3.5)));
      else { const stop = [EDGE[0] + halfW(eggAt(3.95)) * 0.9, ty(EDGE[1]) + R + 0.012, EDGE[1] + 0.02]; p = mix(p, stop, EASE.smooth(between(v, 3.2, 3.75))); }
    }
    if (v >= 4.1) {
      const from = s < 0 ? [MID[0] - 0.15, ty(0) + 0.16, 0.02] : [EDGE[0] + halfW(eggAt(3.95)) * 0.9, ty(EDGE[1]) + R + 0.012, EDGE[1] + 0.02];
      p = mix(from, on, EASE.smooth(between(v, 4.1, 4.35)));
      p = mix(p, wide, EASE.smooth(between(v, 6.75, 7.25)));
      p[0] += s * 0.006 * between(v, 6.6, 6.75);
      p = mix(p, rest, EASE.smooth(between(v, 9.4, 9.95)));
    }
    // fingers: loosely curled round the shell; after the second try they open one by one: little, ring, middle, index
    const pose = h.pinch(0.085 * u).slice(), straight = [0.04, 0.1, 0.05];
    [[9, 6.05], [6, 6.25], [3, 6.45], [0, 6.75]].forEach(([at, t0], n) => {
      const k = EASE.smooth(between(v, t0, t0 + 0.22)) * (1 - EASE.smooth(between(v, 9.45, 9.9))) * (n === 3 ? 0.75 : 1);
      for (let i = 0; i < 3; i++) pose[at + i] = lerp(pose[at + i], straight[i] + (n === 3 ? 0.12 : 0), k);
    });
    const spread = between(v, 6.7, 7.1) * (1 - between(v, 9.45, 9.9)); pose[12] = lerp(pose[12], 0.6, spread); pose[14] = lerp(pose[14], -0.1, spread);
    h.pose(pose, 'point', s > 0 ? inOut(v, 3.15, 0.35, 4.05, 0.25) : 0);
    const to = { at: V3(p).multiplyScalar(u), by: 'index', fingers: [-s * 0.86, -0.3 - 0.06 * spread, -0.4], palm: [-s * 0.22, -0.72, -0.66] };
    h.place(to);
    h.place({ ...to, elbow: h.point('wrist').add(new THREE.Vector3(s * 0.3 * u, 0.13 * u, 0.07 * u)) });
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, T = v / LOOP * Math.PI * 2;
    const e = eggAt(v), y = ty(e.z) + centre(e), sa = Math.sin(e.a * Math.PI / 2);
    outer.position.set((e.x - 0.012 * sa) * u, y * u, e.z * u); outer.rotation.y = e.yaw;
    lean.rotation.z = e.a * Math.PI / 2; body.rotation.y = e.roll;
    shade.position.set((e.x + 0.012 - 0.02 * sa) * u, (ty(e.z) + 0.004) * u, (e.z + 0.006) * u); shade.rotation.y = e.yaw; shade.scale.set(0.85 + 0.65 * sa, 1, 0.9 + 0.1 * sa);
    hands.forEach((h, i) => hand(h, i ? 1 : -1, v));
    pool.set(0.5, v / LOOP); cone.set(0.55, v / LOOP);
    for (let i = 0; i < 26; i++) { const p = (rand(i, 1) + v / LOOP) % 1, x = MID[0] + (rand(i, 2) - 0.5) * 0.36 + 0.012 * Math.sin(T * 3 + i);
      dust.set(i, x * u, (0.98 - p * 0.62) * u, (-0.12 + rand(i, 3) * 0.16) * u, (0.4 + rand(i, 4) * 0.7) * Math.min(1, Math.min(p, 1 - p) * 6)); }
    dust.commit();
    // the fly: in from the right, round the egg, onto its top, and away
    const sit = [MID[0], ty(0) + 2 * HH - 0.006, 0.004], come = between(v, 7.3, 8.25), go = EASE.in(between(v, 9.2, 9.85));
    bug.g.visible = v > 7.3 && v < 9.85;
    const ang = -0.3 + come * Math.PI * 3.2, rad = 0.17 * (1 - EASE.smooth(come)) ;
    let fx = sit[0] + Math.cos(ang) * rad + 0.25 * (1 - EASE.out(between(v, 7.3, 7.7))), fy = sit[1] + Math.sin(ang * 1.7) * rad * 0.35 + 0.16 * (1 - EASE.smooth(come)), fz = sit[2] + Math.sin(ang) * rad * 0.6;
    fx += -0.4 * go; fy += 0.35 * go;
    const flying = 1 - between(v, 8.1, 8.35) * (1 - between(v, 9.15, 9.35));
    bug.g.position.set(fx * u, (fy + 0.012 * e.a) * u, fz * u); bug.g.scale.setScalar(2.1 * (1 - between(v, 9.65, 9.85)));
    const head = -ang - Math.PI / 2, land = EASE.smooth(between(v, 7.85, 8.3)), sitting = -0.5 + 0.7 * EASE.smooth(between(v, 8.55, 8.75)), off = EASE.smooth(between(v, 9.15, 9.45));
    const end = 0.3 - Math.PI * 3.7, flat = lerp(head, end + Math.atan2(Math.sin(sitting - end), Math.cos(sitting - end)), land);
    bug.g.rotation.y = flat + Math.atan2(Math.sin(Math.PI - flat), Math.cos(Math.PI - flat)) * off;
    bug.wings.forEach((j, i) => { const s = i ? 1 : -1; j.rotation.x = -s * (0.35 + 0.4 * Math.sin(v * 75)) * flying; j.rotation.y = -s * 0.35 * (1 - flying); });
  } };
}
export const SCENES = { 'q-egg-on-end': make };
