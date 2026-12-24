// 水泳 swimming (w1371320): a competition pool cut open like an aquarium, three lanes seen from the side. 10 s loop:
// three swimmers wait bent on their blocks, the start lamp glows at 1.3, they spring off (1.45), cut in with three splashes
// (2.2), glide under water in bubbles, surface at 3.8 and swim crawl side by side (3.8..7.6, the held picture; yellow cap
// pulls ahead, red draws level), lunge to the wall (7.6..8.2), fade, and stand on their blocks again (9.4..9.9).
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { K, water, LANES, pool, ropes, swimmer, drops } from './q-swim-race-parts.js';

const LOOP = 10, T = Math.PI * 2;
const ease = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
const span = (v, a, b) => ease((v - a) / (b - a));
// the hip's way from the block to the wall: [time, x, height over the water, body angle]
const PATH = [[1.45, 0.25, 0.33, -0.5], [1.65, 0.35, 0.32, 0.12], [1.92, 0.47, 0.25, -0.22], [2.22, 0.6, 0.02, -0.56], [2.65, 0.68, -0.17, -0.08],
  [3.3, 0.71, -0.13, 0.1], [3.85, 0.72, -0.012, 0.03], [7.55, 0.85, -0.012, 0.03], [8.2, 0.99, 0.0, 0.02], [LOOP, 0.99, -0.005, 0.02]];
function path(v) {
  if (v <= PATH[0][0]) return PATH[0].slice(1);
  let i = 0; while (v >= PATH[i + 1][0]) i++;
  const P = PATH, [t1, t2] = [P[i][0], P[i + 1][0]], h = t2 - t1, s = (v - t1) / h;
  return [1, 2, 3].map((c) => {
    const slope = (k) => { if (k <= 0 || k >= P.length - 1) return 0; const a = (P[k][c] - P[k - 1][c]) / (P[k][0] - P[k - 1][0]), b = (P[k + 1][c] - P[k][c]) / (P[k + 1][0] - P[k][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * P[i][c] + (s3 - 2 * s2 + s) * h * slope(i) + (-2 * s3 + 3 * s2) * P[i + 1][c] + (s3 - s2) * h * slope(i + 1);
  });
}
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// all joints of one swimmer at time v (plan units)
function joints(v, i) {
  const z = LANES[i], w = water(z), lead = [0, 0.02, -0.02][i] * span(v, 1.9, 3);
  // the race: yellow gains, red draws level again
  const gain = (i === 1 ? 0.085 * inOut(v, 4.2, 1.2, 6.2, 1.3) : i === 0 ? 0.09 * span(v, 5.8, 7.2) * (1 - span(v, 7.4, 8.1)) : -0.035 * inOut(v, 4.5, 1.5, 7, 1)) + lead * (1 - span(v, 7.4, 8.1));
  let [x, dy, ang] = path(v); x += gain;
  const crawl = span(v, 3.45, 4.0) * (1 - span(v, 7.45, 7.95)), off = span(v, 1.42, 1.75), still = 1 - off;
  const hip = [x, w + dy + 0.006 * Math.sin(v * T * 2.5 + i) * crawl];
  ang += 0.02 * Math.sin(v * T * 1.25 + i) * crawl - 0.02 * bump(v, 0.9, 0.5) * still;
  const c = Math.cos(ang), s = Math.sin(ang), S = [hip[0] + 0.155 * K * c, hip[1] + 0.155 * K * s];
  const stroke = (v - 3.6) * 1.25 + i * 0.13;
  const hands = [], feet = [], elbow = [];
  for (const k of [0, 1]) {
    const a = -T * (stroke + k * 0.5), ry = K * (Math.sin(a) > 0 ? 0.12 : 0.17);
    const stream = [S[0] + 0.2 * K * c - 0.006 * s, S[1] + 0.2 * K * s + (k ? -0.008 : 0.008)];
    const swim = [S[0] + 0.19 * K * Math.cos(a) + 0.008, S[1] + ry * Math.sin(a)];
    let hand = mix(stream, swim, crawl);
    hand = mix([0.362, w + 0.093], hand, off);
    hands.push(hand);
    elbow.push([lerp(-0.2, -0.6, crawl), lerp(-0.3, 0.35 + Math.sin(a), crawl * off) * (off || 1)]);
    const beat = Math.sin(v * T * 2.6 + k * Math.PI + i) * (crawl * 0.05 + 0.028 * inOut(v, 2.5, 0.3, 3.4, 0.3));
    const out = [hip[0] - 0.236 * K * c - beat * s, hip[1] - 0.236 * K * s + beat * c];
    feet.push(mix([0.245 + k * 0.03, w + 0.104 - k * 0.004], out, off));
  }
  const head = lerp(-0.12, ang + 0.1, off) + 0.1 * crawl;
  // breathing: the face turns up out of the water toward us
  return { z, ang, hip, hands, feet, elbow, head, yaw: -0.35 - 0.5 * crawl * Math.max(0, Math.sin(T * stroke)), toe: lerp(0.75, 0, off) };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0, 0, 0)); group.add(world);
  const bath = pool(u), lane = ropes(u); world.add(bath.group, lane.mesh);
  const people = [0xe23838, 0xf6c628, 0xf2f4f6].map((c) => { const s = swimmer(u, c); world.add(s.mesh); return s; });
  const foam = drops(u, 360, 0xf4feff, 0.014, 'foam'), bubbles = drops(u, 150, 0xe4f8ff, 0.0085, 'bubbles', 0.9);
  bubbles.material.transparent = true; bubbles.material.opacity = 0.75; bubbles.renderOrder = 4; foam.renderOrder = 4;
  world.add(foam, bubbles);
  const lamp = glow(u, { color: 0xfff0b0, w: 0.3, h: 0.3 }); lamp.position.set(0.17 * u, 1.1 * u, -0.32 * u); world.add(lamp);
  const lights = [0.62, 1.18].map((x) => { const g = glow(u, { color: 0x7fd8ff, w: 0.7, h: 0.35 }); g.position.set(x * u, 1.05 * u, -0.5 * u); world.add(g); return g; });
  const set = (d, i, x, y, z, k) => d.set(i, x * u, y * u, z * u, k);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    bath.step(ph); lane.step(ph);
    lamp.set(0.2 + 0.8 * inOut(v, 1.15, 0.2, 1.55, 0.35), ph); lights.forEach((g) => g.set(0.35, ph));
    const fade = v < 8.8 ? 1 : v < 9.35 ? 1 - between(v, 8.8, 9.35) : between(v, 9.35, 9.9), w0 = v > 9.35 ? 0 : v;
    people.forEach((p, i) => p.put(joints(w0, i), water(LANES[i]), fade));

    let n = 0, m = 0;
    LANES.forEach((z, i) => {
      const w = water(z);
      // the splash of the entry
      for (let k = 0; k < 50; k++, n++) {
        const a = v - 2.02 - 0.12 * rand(k, i), life = 0.45 + 0.4 * rand(k, i + 3);
        if (a < 0 || a > life) { set(foam, n, 0, 0, 0, 0); continue; }
        const vx = (rand(k, i + 5) - 0.5) * 0.55, vy = 0.2 + 0.5 * rand(k, i + 7) * (1 - Math.abs(rand(k, i + 5) - 0.5));
        set(foam, n, [0.84, 1.0, 0.72][i] + vx * a, w + 1.25 * (vy * a - 1.3 * a * a), z + (rand(k, i + 9) - 0.5) * 0.12, (0.5 + 1.2 * rand(k, i + 11)) * (1 - a / life));
      }
      // foam from arms and kicking feet: born where the swimmer was a moment ago, then left behind
      for (let k = 0; k < 70; k++, n++) {
        const f = (v * 2.2 + k / 70 * 1.6 + rand(k, i)) % 1, born = v - f * 0.45, on = born > 3.75 && born < 8.15 && v < 8.8 ? 1 : 0;
        if (!on) { set(foam, n, 0, 0, 0, 0); continue; }
        const q = joints(born, i), src = k % 2 ? q.feet[k % 4 > 1 ? 1 : 0] : [q.hip[0] + 0.4 + (rand(k, 2) - 0.5) * 0.16, w];
        set(foam, n, src[0] - 0.07 * f + (rand(k, 4) - 0.5) * 0.05, w + 0.008 + (0.03 + 0.1 * rand(k, 6)) * Math.sin(Math.PI * f) * (0.4 + 0.6 * rand(k, 8)), z + (rand(k, 9) - 0.5) * 0.11, (0.35 + rand(k, 10)) * (1 - f));
      }
      // the veil of bubbles behind the glide
      for (let k = 0; k < 50; k++, m++) {
        const born = 2.24 + 1.4 * (k / 50), a = v - born, life = 0.8 + 0.7 * rand(k, i + 2);
        if (a < 0 || a > life) { set(bubbles, m, 0, 0, 0, 0); continue; }
        const q = joints(born, i), along = rand(k, i + 4) * 0.45 - 0.26;
        const y = q.hip[1] + along * Math.sin(q.ang) + (rand(k, i + 6) - 0.45) * 0.09 + 0.09 * a * a;
        set(bubbles, m, q.hip[0] + along * Math.cos(q.ang) + 0.008 * Math.sin(a * 9 + k), Math.min(w, y), z + (rand(k, i + 8) - 0.5) * 0.1, (0.4 + 1.1 * rand(k, i + 10)) * Math.min(1, (life - a) * 3));
      }
    });
    foam.commit(); bubbles.commit();
  } };
}
export const SCENES = { 'q-swim-race': make };
