// スポーツ sports (w1073210): a sunny city park on a Sunday, seen as a leaning model: a running track round a football
// pitch, a tennis court, a swimming pool and a basketball court, all busy at once. Loop 10 s; each field brightens
// softly at its best moment: goal 2.5, smash 4.4, dunk 6.2, the swimmers' and runners' finish 8.0.
import * as THREE from 'three';
import { acts, lerp, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { TILT, STAND, FIELD, ground, trees, gear, athletes, sportBalls, racket } from './q-park-sports-parts.js';
const LOOP = 10, TAU = Math.PI * 2;
const HITS = [0, 1.05, 2.1, 3.25, 4.4, 5.0, 6.05, 7.05, 8.0, 9.0, 10];
// a path of [time, x, depth] points, followed at an even pace between them
function path(v, keys) {
  let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = EASE.smooth(Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0]))));
  return { x: lerp(a[1], b[1], k), d: lerp(a[2], b[2], k), moving: Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.02 ? Math.sin(Math.PI * k) : 0 };
}
// the running track's middle line, s = 0..1 round from the finish line at the front
function lap(s) {
  const W = 0.559, H = 0.424, r = 0.165, sx = 2 * (W - r), sz = 2 * (H - r), arc = r * Math.PI / 2, len = 2 * sx + 2 * sz + 4 * arc;
  let p = ((s % 1) + 1) % 1 * len;
  const segs = [[sx / 2, k => [k, -H], 0], [arc, k => corner(W - r, -(H - r), -Math.PI / 2, k)], [sz, k => [W, -(H - r) + k]], [arc, k => corner(W - r, H - r, 0, k)],
    [sx, k => [W - r - k, H]], [arc, k => corner(-(W - r), H - r, Math.PI / 2, k)], [sz, k => [-W, H - r - k]], [arc, k => corner(-(W - r), -(H - r), Math.PI, k)], [sx / 2, k => [-(W - r) + k, -H]]];
  function corner(cx, cz, a0, k) { const a = a0 + k / r; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }
  for (const [l, f] of segs) { if (p <= l) { const [x, z] = f(p); return { x, d: 0.475 + z }; } p -= l; }
  return { x: 0, d: 0.475 - H };
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const park = new THREE.Group(); park.name = 'park'; park.position.copy(L(0.82, 0.055, 0.3)); park.rotation.x = TILT; group.add(park);
  park.add(ground(u), trees(u)); const g = gear(u); park.add(g.group);
  const people = athletes(u, 15,
    [0xffffff, 0xffd21f, 0x8a3fd1, 0x18b5a4, 0xe8262f, 0xe8262f, 0xe8262f, 0x1f4fd8, 0xff7a1a, 0xffffff, 0xe8262f, 0x1f4fd8, 0xffd21f, 0xffd21f, 0xff4f9a],
    [0x20263a, 0x20263a, 0x20263a, 0x20263a, 0xffffff, 0xffffff, 0xffffff, 0x20263a, 0x20263a, 0x20263a, 0xffffff, 0x20263a, 0x20263a, 0xffffff, 0x1f4fd8]);
  park.add(...people.group);
  const splash = many([[new THREE.SphereGeometry(0.012 * u, 8, 6), 0xffffff]], 16, 0.6); splash.userData.flies = true; park.add(splash);
  const balls = sportBalls(u); park.add(balls.foot, balls.tennis, balls.basket);
  const rackets = [racket(u), racket(u)]; rackets.forEach((r, i) => { r.name = `racket ${i}`; park.add(r); });
  const lights = Object.entries(FIELD).map(([name, [x, d, w, h]]) => { const s = glow(u, { color: 0xffe9a0, w: w * 1.15, h: h * 1.25 }); s.rotation.x = -Math.PI / 2; s.position.set(x * u, 0.012 * u, -d * u); park.add(s); return { name, s }; });
  const best = { foot: 2.6, tennis: 4.6, basket: 6.3, pool: 8.0 };
  const run = (ph, k = 1) => ({ legs: [Math.sin(ph) * 0.9 * k, -Math.sin(ph) * 0.9 * k], arms: [-Math.sin(ph) * 0.9 * k, Math.sin(ph) * 0.9 * k] });
  const face = (from, to) => Math.atan2(to.x - from.x, from.d - to.d);          // yaw toward a spot (front of a figure = +z = nearer)
  const [fx, fz] = FIELD.foot, [tx, tz] = FIELD.tennis, [px, pz, pw] = FIELD.pool, [bx, bz] = FIELD.basket, gx = g.goalX;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, f = v % 5;
    // runners, 0..3: one lap a loop, the yellow one over the line at 8.0
    for (let i = 0; i < 4; i++) {
      const s = (v - 8) / LOOP + [0, -0.07, -0.34, -0.58][(i + 3) % 4], a = lap(s), b = lap(s + 0.006), win = i === 1 ? bump(v, 7.9, 1.2) : 0;
      const p = run(v * TAU * 2.4 + i * 1.7);
      if (win) p.arms = [lerp(p.arms[0], -2.7, win), lerp(p.arms[1], -2.7, win)];
      people.set(i, { x: a.x, d: a.d, y: Math.abs(Math.sin(v * TAU * 2.4 + i * 1.7)) * 0.012, yaw: face(a, b), lean: 0.15, size: 1.15, ...p });
    }
    // football, 4..6 attack, 7 keeper (every 5 s: pass, pass, shot, goal, ball back)
    const P = [[fx - 0.15, fz - 0.07], [fx - 0.08, fz + 0.085], [fx + 0.02, fz - 0.03]];
    const fb = path(f, [[0, P[0][0] + 0.035, P[0][1]], [0.5, P[0][0] + 0.035, P[0][1]], [1.1, P[1][0] + 0.03, P[1][1] - 0.01], [1.3, P[1][0] + 0.035, P[1][1] - 0.01], [1.9, P[2][0] + 0.035, P[2][1]], [2.15, P[2][0] + 0.035, P[2][1]], [2.55, gx + 0.04, fz + 0.035], [3.5, gx + 0.035, fz + 0.035], [4.5, P[0][0] + 0.035, P[0][1]], [5, P[0][0] + 0.035, P[0][1]]]);
    const goal = bump(f, 2.45, 0.6);
    balls.foot.position.set(fb.x * u, (0.027 + 0.055 * bump(f, 2.15, 0.55) + 0.04 * bump(f, 3.5, 1)) * u, -fb.d * u); balls.foot.rotation.set(v * TAU, 0, -fb.x * 30);
    g.net.scale.x = 1.4 + 0.9 * goal;
    const kicks = [0.45, 1.3, 2.12];
    for (let i = 0; i < 3; i++) {
      const [x, d] = P[i], k = bump(f, kicks[i] - 0.12, 0.34), jog = Math.sin(f * TAU / 5 + i * 2) * 0.025, cheer = bump(f, 2.6, 1.3);
      const p = run(f * TAU * 2 + i, 0.3); p.legs[1] = lerp(p.legs[1], -1.2, k);
      if (cheer) p.arms = [lerp(p.arms[0], -2.8, cheer), lerp(p.arms[1], -2.8, cheer)];
      people.set(4 + i, { size: 1.18, x: x + jog, d, y: cheer * 0.025 * Math.abs(Math.sin(f * 14)), yaw: face({ x, d }, i === 2 ? { x: gx, d: fz } : { x: P[i + 1][0], d: P[i + 1][1] }) * 0.75, ...p });
    }
    const dive = bump(f, 2.2, 1.0);
    people.set(7, { size: 1.18, x: gx - 0.035, d: fz - 0.03 * dive - 0.01 * Math.sin(f * TAU / 2.5), y: 0.015 * dive, yaw: -1.1, lean: 0, arms: [-1.3 * dive - 0.3, -1.3 * dive - 0.3], out: [0.8, 0.8], legs: [0.2, -0.2] });
    // tennis, 8 and 9
    let h = 0; while (v >= HITS[h + 1]) h++;
    const k = (v - HITS[h]) / (HITS[h + 1] - HITS[h]), smash = h === 4, spot = n => [tx + (n % 2 ? 0.125 : -0.125), tz + [0.05, -0.06, -0.02, 0.07, 0.0, -0.05, 0.04, -0.04, 0.06, -0.06][n % 10]];
    const a = spot(h), b = spot(h + 1);
    balls.tennis.position.set(lerp(a[0], b[0], k) * u, (smash ? lerp(0.19, 0.02, k) : 0.07 + 0.11 * Math.sin(Math.PI * k) + (h === 3 ? 0.12 * k : 0)) * u, -lerp(a[1], b[1], k) * u);
    for (let i = 0; i < 2; i++) {
      // where this player last hit and will hit next, and how far through the swing he is (tau: s from his nearest hit)
      const mine = (h % 2) === i, from = spot(mine ? h : h - 1 + (h === 0 ? 10 : 0)), to = spot(mine ? h + 2 : h + 1), m = mine ? k / 2 : 0.5 + k / 2;
      const d = lerp(from[1], to[1], EASE.smooth(m)), x = from[0] + (i ? 0.035 : -0.035);
      let tau = 9; for (let n = i; n <= 10; n += 2) for (const w of [-LOOP, 0, LOOP]) { const e = v - HITS[n] - w; if (Math.abs(e) < Math.abs(tau)) tau = e; }
      const swing = Math.abs(tau) < 0.34 ? Math.sin(tau / 0.34 * Math.PI) : 0;
      const jump = i === 0 ? bump(v, 4.05, 0.7) : 0;
      const arm = -1.3 - 0.8 * swing - 1.5 * jump;
      people.set(8 + i, { size: 1.18, x, d, y: 0.06 * jump, yaw: i ? -0.9 : 0.9, legs: [0.35 * Math.sin(m * 12), -0.35 * Math.sin(m * 12)], arms: i ? [arm, -0.3] : [-0.3, arm], out: [0.5, 0.5] });
      const hp = people.hand(8 + i, i ? 0 : 1); rackets[i].position.copy(hp); rackets[i].rotation.set(STAND, 0, (i ? 1 : -1) * (0.9 - 0.8 * swing - 0.7 * jump));
    }
    // basketball, 10 dunks (every 5 s, at 1.2), 11 and 12 around him
    const hx = g.hoop.x, start = [bx - 0.14, bz - 0.04], under = [hx - 0.04, bz];
    const du = path(f, [[0, start[0], start[1]], [0.85, under[0] - 0.05, under[1]], [1.2, under[0], under[1]], [1.7, under[0] - 0.01, under[1]], [3.6, start[0] + 0.02, start[1] + 0.1], [5, start[0], start[1]]]);
    const up = bump(f, 0.75, 0.95), running = f < 0.8 || f > 1.75 ? 1 : 0;
    const dp = run(f * TAU * 2.6, running * (1 - up)); dp.arms[1] = lerp(dp.arms[1], -2.75, Math.min(1, up * 1.6)); dp.legs[0] += 0.7 * up;
    people.set(10, { size: 1.2, x: du.x, d: du.d, y: 0.085 * up, yaw: 1.0 - 0.4 * up, ...dp });
    const hand = people.hand(10, 1), bounce = Math.abs(Math.sin(f * Math.PI * 2.4));
    const dribble = new THREE.Vector3((du.x + 0.04) * u, (0.029 + 0.07 * bounce) * u, -(du.d - 0.01) * u);
    const top = g.hoop.clone().multiplyScalar(u).add(new THREE.Vector3(0, 0.035 * u, 0)), low = new THREE.Vector3(g.hoop.x * u, 0.029 * u, -bz * u + 0.01 * u);
    const ball = balls.basket.position;
    if (f < 0.6) ball.copy(dribble);
    else if (f < 0.85) ball.copy(dribble).lerp(hand, between(f, 0.6, 0.85));
    else if (f < 1.1) ball.copy(hand).lerp(top, EASE.smooth(between(f, 0.9, 1.1)));
    else if (f < 1.7) ball.copy(top).lerp(low, EASE.in(between(f, 1.1, 1.7)));
    else ball.copy(low).lerp(dribble, EASE.smooth(between(f, 1.7, 2.3)));
    for (let i = 0; i < 2; i++) {
      const x = bx + [-0.085, -0.02][i] + 0.045 * Math.sin(f * TAU / 5 + i * 3), d = bz + [0.1, -0.095][i] + 0.015 * Math.cos(f * TAU / 2.5 + i), raise = bump(f, 0.8 + i * 0.1, 0.9);
      people.set(11 + i, { size: 1.18, x, d, y: 0.02 * raise, yaw: 1.1, ...run(f * TAU * 1.6 + i * 2, 0.45), arms: [-0.4 - 2 * raise, -0.4 - 2 * raise] });
    }
    // swimming, 13..14: there and back, both home at the left wall at 8.0 (15: a coach at the pool side)
    for (let i = 0; i < 2; i++) {
      const ph = (v - 8) / LOOP * TAU + i * 1.25, c = -Math.cos(ph), x = px + c * (pw / 2 - 0.07) * (i ? 0.97 : 1), d = pz + (i ? -0.064 : 0.064), dir = Math.sin(ph) >= 0 ? 1 : -1;
      const stroke = v * TAU * 1.5 + i * 2, done = i === 0 ? bump(v, 7.9, 1.3) : 0, turn = Math.tanh(Math.sin(ph) * 5), lie = 1.35 * (1 - done);
      const yaw = turn * Math.PI / 2, off = Math.sin(yaw) * 0.09 * Math.sin(lie);
      people.set(13 + i, { x: x - off, d, y: -0.012 - 0.07 * done + 0.006 * Math.sin(stroke * 2), yaw, lean: lie, size: 1.15, legs: [0.3 * Math.sin(stroke * 3), -0.3 * Math.sin(stroke * 3)], arms: [done ? lerp(Math.atan2(Math.sin(stroke), Math.cos(stroke)), -2.8, done) : stroke, done ? lerp(Math.atan2(Math.sin(stroke + Math.PI), Math.cos(stroke + Math.PI)), -2.8, done) : stroke + Math.PI], out: [0.3 + 0.3 * done, 0.3 + 0.3 * done] });
      for (let j = 0; j < 8; j++) {
        const age = (v * 2 + j / 8) % 1, back = x - turn * (0.09 + age * 0.07);
        splash.set(i * 8 + j, back * u, (0.016 + 0.02 * Math.sin(age * Math.PI) * (j % 3)) * u, -(d + (j % 3 - 1) * 0.02 * (0.4 + age)) * u, Math.abs(turn) * (1 - age) * (1 - done), 0);
      }
    }
    splash.commit();
    people.commit();
    for (const { name, s } of lights) s.set(0.4 * bump(v, best[name] - 0.6, 1.8), v / LOOP);
  } };
}
export const SCENES = { 'q-park-sports': make };
