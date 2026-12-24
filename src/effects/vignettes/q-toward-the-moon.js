// 向かう to go towards; to head towards (w1604800): a red and white rocket with a cat at the controls follows a dotted
// line of lights that leads from its nose to a big golden moon. Loop 10 s: 0-1.2 cruising; a rock crosses (1.0-3.4), the
// nose swings aside and the line bends (1.5-2.3), then swings back onto the moon (2.8-3.9); a comet flies the other way
// (4.1-5.6); 4.0-8.4 nose, line and moon in one straight axis (the long beat); 8.4-9.9 all glides back in a veil of stars.
import * as THREE from 'three';
import { acts, lerp, bump, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow } from './scene-kit.js';
import { moon, earth, rocket, cockpit, cat, paws, flame, rock, comet } from './q-toward-the-moon-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const M = moon(); group.add(M);
  const halo = glow(u, { color: 0xffd97a, w: 0.85, power: 2.2 }); group.add(halo);
  const uni = { ph: { value: 0 }, floorY: { value: 0 }, leftX: { value: 0 }, fade: { value: 0.1 } };
  const E = earth(uni); group.add(E);
  const ship = new THREE.Group(); ship.name = 'ship'; ship.scale.setScalar(0.92); group.add(ship); ship.add(rocket(u));
  const cabin = cockpit(u); cabin.position.set(0, 0.008 * u, 0.133 * u); cabin.scale.setScalar(1.14); ship.add(cabin);
  const pilot = cat(u); pilot.position.set(0, 0.008 * u, 0.012 * u); cabin.add(pilot);
  pilot.add(paws(u));
  const fire = flame(u); fire.position.y = -0.245 * u; ship.add(fire);
  const fireGlow = glow(u, { color: 0xff9a3a, w: 0.26 }); fireGlow.position.set(0, -0.3 * u, -0.02 * u); ship.add(fireGlow);

  const N = 9, dots = many([[G.sphere(0.016 * u), 0xfff2a8]], N, 1); dots.userData.flies = true; group.add(dots);
  const stone = rock(u); group.add(stone);
  const com = comet(u); group.add(com);
  const STARS = [[0.24, 0.86, 1], [0.47, 1.09, 0.6], [0.67, 0.9, 0.45], [0.82, 1.1, 0.8], [1.33, 0.56, 0.9], [1.06, 0.23, 0.65], [0.78, 0.09, 0.4], [1.36, 0.14, 0.5], [0.22, 0.5, 0.45]];
  const star = (() => { const s = new THREE.Shape(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.007 : 0.03; const x = Math.cos(a) * r * u, y = Math.sin(a) * r * u; if (!i) s.moveTo(x, y); else s.lineTo(x, y); } return new THREE.ShapeGeometry(s); })();
  const stars = many([[star, 0xeaf2ff]], STARS.length, 1); stars.userData.flies = true; group.add(stars);
  const V = 60, veil = many([[G.sphere(0.006 * u), 0xbcd4ff]], V, 1); veil.userData.flies = true; group.add(veil);

  const HOME = [0.46, 0.33], GOAL = [1.19, 0.92];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 8.4, 9.9));
    const near = EASE.smooth(between(v, 0, 6.4)) * (1 - back);           // how far the journey has got
    const dx = GOAL[0] - HOME[0], dy = GOAL[1] - HOME[1], len = Math.hypot(dx, dy), ax = dx / len, ay = dy / len, axis = Math.atan2(dy, dx);
    const R = lerp(0.165, 0.22, near);
    M.position.copy(L(GOAL[0], GOAL[1], -0.18)); M.scale.setScalar(R * u); M.rotation.y = -0.12 + 0.05 * near;
    halo.position.copy(L(GOAL[0], GOAL[1], -0.3)); halo.scale.setScalar(R / 0.215); halo.set(0.5);

    E.position.copy(L(0.5, -0.31 - 0.05 * near, -0.2)); E.scale.setScalar(lerp(0.57, 0.48, near) * u);
    const floor = W(0, 0.005, -0.2), left = W(0.13, 0, -0.2);
    uni.floorY.value = floor.y; uni.leftX.value = left.x; uni.fade.value = Math.abs(W(0.07, 0, -0.2).x - W(0, 0, -0.2).x); uni.ph.value = v / LOOP;

    // the nose: pushed aside by the rock, then back on course with a small overshoot
    const aside = EASE.smooth(between(v, 1.35, 2.25)) - EASE.smooth(between(v, 2.75, 3.65)) - 0.12 * bump(v, 3.6, 0.7);
    const heading = axis - 0.62 * aside;
    const s = 0.045 * near;
    const cx = HOME[0] + ax * s + 0.03 * aside, cy = HOME[1] + ay * s - 0.035 * aside + 0.006 * Math.sin((v / LOOP) * Math.PI * 2 * 4);
    ship.position.copy(L(cx, cy, 0.02)); ship.rotation.z = heading - Math.PI / 2;
    pilot.rotation.z = (axis - heading) * 0.35 + 0.42;                  // head nearly upright, leaning into the turn
    pilot.rotation.y = 0.18 + 0.12 * aside;
    const fl = 1 + 0.07 * Math.sin(v * Math.PI * 2 * 5) + 0.04 * Math.sin(v * Math.PI * 2 * 8.4);
    fire.scale.set(1, fl, 1); fireGlow.set(0.55 * fl);

    const hx = Math.cos(heading), hy = Math.sin(heading);
    const p0 = [cx + hx * 0.29, cy + hy * 0.29], p2 = [GOAL[0] - ax * (R + 0.02), GOAL[1] - ay * (R + 0.02)];
    const d = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]), p1 = [p0[0] + hx * d * 0.55, p0[1] + hy * d * 0.55];
    const count = Math.max(4, Math.min(N, Math.round(d / 0.047)));
    const flow = (v * 1.2) % 1;
    for (let i = 0; i < N; i++) {
      const k = (i + flow) / count, q = 1 - k;
      const x = q * q * p0[0] + 2 * q * k * p1[0] + k * k * p2[0], y = q * q * p0[1] + 2 * q * k * p1[1] + k * k * p2[1];
      const size = k > 1 ? 0 : Math.min(1, k * 6 + 0.3, (1 - k) * 6 + 0.3);
      dots.set(i, x * u + stage.box.maxX, y * u + stage.box.minY, 0.03 * u, size, 0);
    }
    dots.commit();

    const r = between(v, 0.7, 3.5);
    const rp = L(lerp(1.34, 0.42, r), lerp(0.36, 1.06, r), 0.07);
    stone.position.copy(rp); stone.scale.setScalar(1.2 * Math.min(1, r * 6, (1 - r) * 6)); stone.visible = r > 0 && r < 1; stone.rotation.set(r * 2.2, r * 3.4, r * 1.4);
    const c = between(v, 4.1, 5.9);
    com.position.copy(L(lerp(1.12, 0.14, c), lerp(1.1, 0.78, c), -0.34)); com.rotation.z = Math.atan2(0.32, 0.98); com.visible = c > 0 && c < 1; com.scale.setScalar(1.6 * Math.min(1, c * 5, (1 - c) * 5));

    STARS.forEach(([x, y, k], i) => {
      const p = L(x, y, -0.36), tw = 0.82 + 0.18 * Math.sin((v / LOOP) * Math.PI * 2 * (2 + (i % 3)) + i * 2);
      stars.set(i, p.x, p.y, p.z, k * tw, 0);
    });
    stars.commit();
    // small stars slide past against the flight; thicker while everything glides back
    const thick = bump(v, 8.2, 1.8);
    for (let i = 0; i < V; i++) {
      const extra = i >= 14, k = (rand(i, 1) + (v / LOOP) * (1 + (i % 2))) % 1;
      const off = (rand(i, 2) - 0.5) * 1.1, along = 0.75 - 1.5 * k;
      const x = 0.78 + ax * along - ay * off, y = 0.56 + ay * along + ax * off;
      const p = L(x, y, -0.33), inside = x > 0.18 && x < 1.42 && y > 0.04 && y < 1.15;
      veil.set(i, p.x, p.y, p.z, inside ? Math.sin(Math.PI * k) * (extra ? thick * 1.3 : 0.7) : 0, 0);
    }
    veil.commit();
  } };
}
export const SCENES = { 'q-toward-the-moon': make };
