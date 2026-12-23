// レストラン restaurant (w1145310): a rainy blue evening, the warm window of a small restaurant under a striped awning. Two
// friends sit at a table with a white cloth; a cook works in the steam of the kitchen hatch. A waiter brings two covered
// plates (0.3-1.8 s), sets them down, lifts the silver covers (2.5-3.3); the friends touch their glasses (4.0-5.6, the
// waiter standing by) and begin to eat (5.8-7.6); the covers go back and he carries the plates off (7.6-9.9). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { steam, joined } from './scene-kit.js';
import { toy } from './toy-people.js';
import { still, lathe, pillow } from './toy-people-kit.js';
import { front, room, street, diningTables, linen, chairs, plate, cloche, glassParts, forkParts, halo, WIN } from './q-restaurant-window-parts.js';

const LOOP = 10, S = 0.66, TY = 0.36, TZ = -0.19, CX = 1.02, E = EASE.smooth;
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (p) => new THREE.Vector3(p[0] * u, p[1] * u, p[2] * u);
  set.add(front(u));
  const road = street(u); set.add(road);
  const inside = new THREE.Group(); inside.name = 'inside'; inside.scale.setScalar(S); inside.position.y = 0.1 * u; set.add(inside);
  inside.add(room(u));
  const cloth = linen();
  inside.add(diningTables(u, cloth, [[CX, TZ, 0.54, TY, 0.26], [0.56, -0.45, 0.22, 0.34, 0.14]], [[G.cyl(0.011, 0.011, 0.07, CX, TY + 0.035, TZ - 0.02), 0xf6ecd4], [G.cyl(0.026, 0.03, 0.01, CX, TY + 0.005, TZ - 0.02), 0xc79a42]]));
  const flame = still(u, [[lathe([[0.001, 0], [0.011, 0.012], [0.006, 0.028], [0.001, 0.04]], 1, 14), 0xffc24a]], 'flame', { glow: 1 }); flame.position.set(CX * u, (TY + 0.072) * u, (TZ - 0.02) * u); inside.add(flame);
    // the two friends
  const friends = [
    { x: 0.67, ry: 1.0, hand: 'R', t: toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'sweater', top: 0x2f8f9a, bottom: 0x3a3f55 }), dir: -1 },
    { x: 1.37, ry: -1.0, hand: 'L', t: toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'tan', outfit: 'sweater', top: 0xc8622f, bottom: 0x2e3444, glasses: true }), dir: 1 },
  ];
  inside.add(chairs(u, friends.map((f) => [f.x + f.dir * 0.015, TZ, f.dir])));
  const glasses = many(glassParts(), 2, 0.55), forks = many(forkParts(), 2, 0.4);
  for (const m of [glasses, forks]) { m.scale.setScalar(u); m.userData.flies = true; inside.add(m); }
  for (const f of friends) { f.t.group.position.set(f.x * u, 0, TZ * u); f.t.group.rotation.y = f.ry; inside.add(f.t.group); }
  const waiter = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: 0xf4f2ec, bottom: 0x1c1c22, mustache: true }); inside.add(waiter.group);
  const hip = waiter.dims.hip / u;
  waiter.group.add(still(u, [[pillow(0.15, 0.21, 0.035, 0.25).translate(0, hip - 0.07, 0.062), 0x17171d], [pillow(0.158, 0.025, 0.135, 0.5).translate(0, hip + 0.035, 0), 0x17171d], [pillow(0.05, 0.022, 0.02, 0.6).translate(0, waiter.dims.neck / u - 0.02, 0.07), 0x17171d]], 'apron', { glow: 0.2 }));
  const cook = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', skin: 'warm', outfit: 'sweater', top: 0xf6f6f2, bottom: 0x44464e }); inside.add(cook.group);
  const h = cook.dims.headY / u, r = cook.dims.headR / u;
  cook.head.add(still(u, [[lathe([[r * 0.66, h + r * 0.62], [r * 0.66, h + r * 1.15], [r * 0.9, h + r * 1.4], [r * 0.82, h + r * 1.7], [r * 0.4, h + r * 1.83], [0.001, h + r * 1.85]]), 0xffffff]], 'toque', { glow: 0.45 }));
  const vapour = steam(u, { w: 0.3, h: 0.45, n: 3 }); vapour.position.set(1.64 * u, 0.82 * u, -0.6 * u); inside.add(vapour);
  const meals = [-1, 1].map((s) => {
    const m = { s, plate: plate(u), lid: cloche(u), at: [CX + s * 0.135, TY + 0.003, TZ + 0.05], };
    m.plate.scale.setScalar(1.3); m.lid.scale.setScalar(1.25); inside.add(m.plate, m.lid); return m;
  });
  const hot = steam(u, { w: 0.54, h: 0.24, n: 2 }); hot.position.set(CX * u, (TY + 0.045) * u, (TZ + 0.04) * u); inside.add(hot);
  // the window glass: faint slanting shine and beads of rain
  const shine = halo(u, 0.45, 0.66, 0.03, 0.1, 0.75, 0xbfd4ff, 0.14); shine.rotation.z = -0.6; set.add(shine);
    for (const [x, y, w, col, k] of [[1.147, 0.7, 0.3, 0xffb860, 0.65]]) set.add(halo(u, x, y, 0.12, w, w * 0.8, col, k));
  const drop = [[new THREE.CylinderGeometry(0.0014, 0.0022, 0.045, 5, 1, true), 0x8fa6d8]];
  const rain = many(drop, 70, 0.5), drips = many([[new THREE.SphereGeometry(0.006, 7, 5).scale(1, 1.7, 1), 0xd8e6ff]], 44, 0.7);
  for (const m of [rain, drips]) { m.userData.flies = true; }
  rain.scale.setScalar(u); drips.scale.setScalar(u); set.add(rain, drips);
  for (let i = 0; i < 30; i++) drips.set(14 + i, lerp(WIN.x0 + 0.03, WIN.x1 - 0.03, rand(i, 7)), lerp(WIN.y0 + 0.04, WIN.y1 - 0.02, rand(i, 8)), 0.035, 0.3 + rand(i, 9) * 0.35, 0);
  const toFrame = (f, p, ry) => { const dx = p[0] - f[0], dz = p[2] - f[2], c = Math.cos(ry), s = Math.sin(ry); return P([dx * c - dz * s, p[1] - f[1], dx * s + dz * c]); };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, q = (a, b) => E(between(v, a, b));
    road.set(v / LOOP);
    for (let i = 0; i < 70; i++) { const f = ((v / LOOP * (10 + (i % 4) * 2) + rand(i, 1)) % 1), x = 0.16 + rand(i, 2) * 1.36; rain.set(i, x + 0.03 * (1 - f), 1.16 * (1 - f) + 0.01, 0.22 + rand(i, 3) * 0.14, f > 0.98 ? 0 : 1, 0.04); }
    rain.commit();
    for (let i = 0; i < 14; i++) { const f = (v / LOOP * (7 + (i % 3)) + rand(i, 5)) % 1, hang = Math.min(1, f / 0.55), fall = Math.max(0, (f - 0.55) / 0.45); drips.set(i, 0.23 + i * 0.069, 0.878 - 0.86 * fall * fall, 0.19, f > 0.98 ? 0 : 0.4 + 0.7 * hang, 0); }
    drips.commit();
    flame.scale.set(1, 1 + 0.12 * Math.sin(v * Math.PI * 1.8) + 0.06 * Math.sin(v * Math.PI * 4.6), 1); 
    // the cook stirs and turns
    cook.reset(); cook.idle(t, LOOP); cook.group.position.set(1.52 * u, 0.25 * u, -0.68 * u); cook.face('smile', 1); cook.look(0.3 * Math.sin(v / LOOP * 4 * Math.PI), -0.25);
    const stir = v / LOOP * 2 * Math.PI * 8;
    cook.arm('L', P([0.1 + 0.022 * Math.cos(stir), 0.5 + 0.012 * Math.sin(stir), 0.14]), 1);
    vapour.set(0.8, v / LOOP * 3 % 1);
    // the waiter: in from behind the door post, to the table, and back
    const walkIn = between(v, 0.3, 1.75), walkOut = between(v, 8.75, 9.95);
    const wx = v < 5 ? lerp(2.05, CX, E(walkIn)) : lerp(CX, 2.05, E(Math.min(1, walkOut * 1.3))), moving = bump(v, 0.3, 1.45) ** 0.3 + bump(v, 8.75, 1.2) ** 0.3, wz = -0.4, ry = v < 5 ? -1.2 * (1 - q(1.4, 1.95)) : 1.2 * q(8.55, 8.95) - 2.4 * q(9.6, 9.99);
    const down = q(1.8, 2.4) - q(8.2, 8.7), lift = q(2.7, 3.3) - q(7.6, 8.2), reach = q(2.4, 2.65) - q(8.2, 8.4), rest = q(3.3, 3.6) - q(7.3, 7.6);
    waiter.reset(); waiter.idle(t, LOOP); waiter.group.position.set(wx * u, 0, wz * u); waiter.group.rotation.y = ry;
    waiter.legs((v < 5 ? E(walkIn) : E(walkOut)) * (1.03 / 0.36), Math.min(1, moving)); waiter.face('smile', 1); waiter.blink(bump(v, 4.6, 0.2) + bump(v, 6.9, 0.2));
    waiter.look(0, -0.35 * (down - q(3.4, 3.9) + q(7.2, 7.6))); waiter.lean(0.12 * (inOut(v, 1.8, 0.6, 3.0, 0.5) + inOut(v, 7.6, 0.5, 8.4, 0.4)), 0);
    const W = [wx, 0, wz];
    const carried = (s) => [wx + s * 0.16 * Math.cos(ry) + 0.13 * Math.sin(ry), 0.43, wz - s * 0.155 * Math.sin(ry) + 0.13 * Math.cos(ry)];
    for (const m of meals) {
      const side = m.s > 0 ? 'L' : 'R', pos = mix(carried(m.s), m.at, down);
      const aside = [CX + m.s * 0.18, 0.53, wz + 0.01];
      const onPlate = [pos[0], pos[1], pos[2]], lidAt = mix(onPlate, aside, lift); lidAt[1] += 0.1 * Math.sin(Math.PI * lift);
      m.plate.position.copy(P(pos)); m.lid.position.copy(P(lidAt)); m.lid.rotation.z = -m.s * 0.5 * lift;
      // hand: under the plate while carrying, then on the knob of the cover
      const under = [pos[0] + m.s * 0.045, pos[1] - 0.012, pos[2] - 0.02], knob = [lidAt[0] + m.s * 0.01, lidAt[1] + 0.13, lidAt[2] - 0.005];
      waiter.arm(side, toFrame(W, mix(under, knob, reach), ry), 1);
      m.plate.visible = m.lid.visible = wx < 1.8;
    }
    hot.set(1.6 * lift * lift, v / LOOP * 5 % 1);
    // the friends: reach for the glass, touch, drink in the sight, set it down, eat
    friends.forEach((f, i) => {
      const T = f.t, s = i ? 1 : -1, F = [f.x, 0, TZ];
      T.reset(); T.idle(t + i * 1.7, LOOP); T.sit(1, 0.2 * u);
      T.face('smile', 1); T.blink(bump(v, 1.3 + i * 0.8, 0.2) + bump(v, 6.6 + i * 0.5, 0.2));
      const toWaiter = inOut(v, 1.2 + i * 0.15, 0.6, 2.7, 0.6);
      T.look(-s * 0.1 - s * 0.25 * toWaiter, -0.2 * inOut(v, 2.8, 0.5, 3.5, 0.4) + 0.12 * toWaiter - 0.15 * inOut(v, 5.9, 0.4, 7.6, 0.4));
      const home = [CX + s * 0.07, TY, TZ - 0.07 + 0.01 * s], up = [CX + s * 0.038, 0.465, TZ + 0.08];
      const take = q(3.3, 3.7) - q(6.0, 6.35), raise = q(3.55, 4.05) - q(5.5, 6.0), clink = bump(v, 4.0, 0.22) + bump(v, 4.45, 0.22);
      const at = mix(home, up, raise); at[0] -= s * 0.008 * clink;
      glasses.set(i, at[0], at[1], at[2], 1, s * (0.1 * raise + 0.06 * clink));
      const grip = [at[0] + s * 0.022, at[1] + 0.037, at[2] + 0.012], lap = [f.x - s * 0.13, TY + 0.015, TZ + 0.07];
      const eat = q(5.95, 6.4) - q(7.4, 7.8), bite = bump(v, 6.25, 0.75) + bump(v, 7.0, 0.7);
      const dish = [CX + s * 0.17, TY + 0.07, TZ + 0.08], mouth = [f.x - s * 0.095, T.dims.neck / u - 0.03, TZ + 0.1];
      let hand = mix(lap, grip, take);
      const forkAt = mix(dish, mouth, bite);
      hand = mix(hand, forkAt, eat);
      T.arm(f.hand, toFrame(F, hand, f.ry), 1);
      T.arm(f.hand === 'L' ? 'R' : 'L', toFrame(F, [f.x - s * 0.1, TY + 0.012, TZ - 0.07], f.ry), 1);
      forks.set(i, hand[0] - s * 0.012, hand[1] - 0.005, hand[2] + 0.025, eat > 0.5 ? 1 : 0, s * (0.9 - 0.4 * bite));
    });
    glasses.commit(); forks.commit();
  } };
}
export const SCENES = { 'q-restaurant-window': make };
