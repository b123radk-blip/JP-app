// シャツ shirt (w1061520): a windy day on a hill above the sea. A big white cotton T-shirt hangs from two wooden pegs on
// a line between two posts, striped socks beside it, drying. 9 s: 0-1 it hangs limp and wet, 1-2 a gust fills it and the
// sleeves rise, 2.9 it falls flat, 3.6-4.4 takes a deep breath, 4.4-8 the long hold: full of wind, arms spread before the
// sea, 8-9 it settles. Drops fly off it and get fewer while the cloth dries bright.
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still, ball } from './toy-people-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { shirt, sea, cloud, hill, post, line, peg } from './q-shirt-on-line-parts.js';

// A striped sock hanging by its cuff at the origin, the toe turned to `dir`.
function sock(u, dir) {
  const path = new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.07, 0], [0, -0.14, 0], [dir * 0.008, -0.172, 0], [dir * 0.035, -0.19, 0], [dir * 0.072, -0.194, 0]].map((p) => new THREE.Vector3(...p)));
  const parts = [], N = 12;
  for (let i = 0; i < N; i++) {
    const pts = []; for (let k = 0; k <= 4; k++) pts.push(path.getPoint((i + k / 4) / N));
    const c = i === 0 ? 0xf1ece0 : i === N - 1 ? 0xb23a32 : i % 2 ? 0xc4463b : 0xf1ece0;
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, i === 0 ? 0.030 : 0.027, 14, false);
    parts.push([g.scale(1, 1, 0.45), c]);
  }
  const end = path.getPoint(1);
  parts.push([ball(0.027, end.x, end.y, 0, 1, 1, 0.45), 0xb23a32]);
  return still(u, parts, 'sock');
}

const LOOP = 9, CX = 0.79, HEM = 0.31, K = 1.12, TAU = Math.PI * 2;
// fill of the shirt: [time, amount]
const KEYS = [[0, 0.06], [0.9, 0.06], [1.8, 1.0], [2.35, 0.72], [2.75, 0.86], [3.45, 0.08], [3.75, 0.22], [4.75, 1.05], [5.5, 0.9], [6.2, 1.04], [7.0, 0.92], [7.7, 1.0], [9, 0.06]];
const at = (v) => {
  let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++;
  const [a, x] = KEYS[i], [b, y] = KEYS[i + 1];
  return lerp(x, y, EASE.smooth(between(v, a, b)));
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z = 0) => { o.position.copy(L(x, y, z)); group.add(o); return o; };

  const water = sea(u, 1.36, 0.56); put(water.mesh, 0.88, 0.31, -0.36);
  const clouds = [0, 1, 2].map((i) => { const c = cloud(u, [0.52, 0.36, 0.30][i], [0.26, 0.18, 0.15][i], 'cloud' + i); c.mesh.userData.flies = true; group.add(c.mesh); return c; });
  const sunlight = glow(u, { color: 0xfff0c0, w: 0.62, h: 0.62 }); put(sunlight, 1.05, 0.90, -0.3);
  put(hill(u), 0.825, 0.0, -0.02);
  put(post(u, 1.02, 0.045), 0.21, 0.02, -0.02);
  put(post(u, 1.02, -0.045), 1.39, 0.02, -0.02);

  // the line, sagging a little, through the pegs
  const PEG_Y = HEM + 0.528 * K;
  const pts = [[0.166, 1.0], [0.29, 0.955], [0.44, 0.912], [CX - 0.19, PEG_Y], [CX, PEG_Y - 0.006], [CX + 0.19, PEG_Y], [1.15, 0.912], [1.30, 0.955], [1.434, 1.0]];
  put(line(u, pts.map(([x, y]) => [x - CX, y - PEG_Y, 0])), CX, PEG_Y, -0.012);

  const tee = shirt(u); put(tee.mesh, CX, HEM, 0); tee.mesh.scale.setScalar(u * K);
  for (const s of [-1, 1]) { const p = put(peg(u), CX + s * 0.19, PEG_Y + 0.008, 0.045); p.rotation.z = -s * 0.06; p.scale.setScalar(1.15); }

  const socks = [[0.274, 0.958, -1], [1.335, 0.962, 1]].map(([x, y], i) => {
    const s = put(sock(u, 1), x, y - 0.012, 0); put(peg(u), x, y - 0.004, 0.012).scale.setScalar(0.8); return s;
  });

  // grass tufts in the wind
  const blade = new THREE.ConeGeometry(0.006 * u, 0.07 * u, 6, 3).translate(0, 0.035 * u, 0);
  const grass = many([[blade, 0x7cae46]], 130, 0.25); group.add(grass);
  const flowers = many([[G.sphere(0.011 * u), 0xf2e6a0]], 14, 0.4); group.add(flowers);
  const top = (x) => Math.max(0.035, 0.18 - 0.4 * (x - 0.81) * (x - 0.81));

  const DROPS = 46, drops = many([[G.sphere(0.0095 * u, 0, 0, 0, 0.62, 1.7, 0.62), 0xbfe6ff]], DROPS, 0.9);
  drops.userData.flies = true; group.add(drops);
  const ground = shadow(u, { w: 0.55, d: 0.16 }); put(ground, CX + 0.04, 0.155, 0.04); ground.set(0.35, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const fill = at(v);
    tee.uniforms.uFill.value = fill;
    tee.uniforms.uPh.value = ph;
    tee.uniforms.uWave.value = Math.sin(ph * TAU * 9) * 0.13 * Math.min(1, fill) + Math.sin(ph * TAU * 4) * 0.04;
    const wet = v < 8 ? 1 - EASE.smooth(between(v, 0.8, 6.4)) : EASE.smooth(between(v, 8, 9));
    tee.uniforms.uWet.value = wet;
    water.uniforms.uPh.value = ph;
    sunlight.set(0.45 + 0.2 * (1 - wet), ph);
    clouds.forEach((c, i) => {
      const k = (ph + [0.55, 0.05, 0.36][i]) % 1;
      c.mesh.position.copy(L(lerp(1.36, 0.44, k), [0.80, 1.07, 0.63][i], -0.34 + i * 0.004));
      c.uniforms.uK.value = Math.min(1, Math.sin(k * Math.PI) * 2.4) * (i === 2 ? 0.8 : 1);
      c.mesh.visible = c.uniforms.uK.value > 0.03;
    });
    socks.forEach((s, i) => { s.rotation.z = fill * (i ? 0.55 : 0.16) + Math.sin(ph * TAU * 10 + i * 2) * (0.05 + 0.09 * fill); });
    for (let i = 0; i < 130; i++) {
      const x = 0.20 + rand(i, 1) * 1.2, z = 0.01 + rand(i, 2) * 0.05;
      const p = L(x, top(x) - 0.035 - rand(i, 3) * 0.07, z);
      grass.set(i, p.x, p.y, p.z, 0.6 + rand(i, 4) * 0.8, -0.25 - fill * 0.45 + 0.15 * Math.sin(ph * TAU * 7 + i) + (rand(i, 5) - 0.5) * 0.5);
    }
    grass.commit();
    for (let i = 0; i < 14; i++) {
      const x = 0.28 + rand(i, 7) * 1.02, p = L(x + 0.006 * Math.sin(ph * TAU * 7 + i), top(x) - 0.02 - rand(i, 8) * 0.06, 0.07);
      flowers.set(i, p.x, p.y, p.z, 0.7 + rand(i, 9) * 0.6, 0);
    }
    flowers.commit();
    // drops flung off the shirt on each swell, fewer as it dries
    for (let i = 0; i < DROPS; i++) {
      const start = i < 30 ? 1.1 + rand(i, 11) * 2.4 : i < 40 ? 4.0 + rand(i, 11) * 1.4 : 5.6 + rand(i, 11) * 1.6;
      const age = (i % 9 === 0 ? (v - rand(i, 12) * 1.2 + LOOP) % LOOP : v - start), life = 0.85;
      const k = age / life, on = k > 0 && k < 1 && !(i % 9 === 0 && wet < 0.5);
      const side = rand(i, 13) < 0.3 ? -1 : 1;
      const x0 = CX + side * (0.12 + rand(i, 14) * 0.2), y0 = HEM + 0.03 + rand(i, 15) * 0.36;
      const vx = i % 9 === 0 ? 0.01 : side * (0.1 + rand(i, 16) * 0.16) + 0.14, vy = i % 9 === 0 ? 0 : 0.1 + rand(i, 17) * 0.22;
      const p = L(x0 + vx * age, (i % 9 === 0 ? HEM + 0.02 : y0) + vy * age - 0.42 * age * age, 0.13);
      drops.set(i, p.x, p.y, p.z, on ? (0.7 + rand(i, 18) * 0.7) * Math.min(1, (1 - k) * 3) : 0, on ? Math.atan2(vx, -(vy - 0.84 * age)) * -1 : 0);
    }
    drops.commit();
  } };
}
export const SCENES = { 'q-shirt-on-line': make };
