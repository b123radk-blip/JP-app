// Built-from-shapes pieces of the wedding scene (q-marriage.js): a flower arch on a low round dais, two golden bells with a
// white bow, the bride's bouquet, a big heart and the petals. Sizes are in u; every builder rests on y = 0 (bells and
// bouquet around their own pivot / middle).
import * as THREE from 'three';
import { G, heartShape } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { rand } from './timeline.js';

const WHITE = 0xfffaf2, PINK = 0xff9ab8, ROSE = 0xf2648c, CREAM = 0xffe9b0, LEAF = 0x4f9a58, LEAF2 = 0x6fb868, GOLD = 0xffc53d, STEM = 0x3f7f46;
const scaled = (u, list) => list.map(([g, c]) => [g.scale(u, u, u), c]);
const prop = (u, list, glow, name, extra = { roughness: 0.7 }) => { const m = solidProp(scaled(u, list), glow, extra); m.name = name; return m; };
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);

// one five-petal bloom facing the viewer
function bloom(list, x, y, z, r, color, turn) {
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * Math.PI * 2;
    list.push([ball(r * 0.56, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, z, 1, 1, 0.55), color]);
  }
  list.push([ball(r * 0.36, x, y, z + r * 0.3, 1, 1, 0.8), color === CREAM ? 0xff9a3c : 0xffd25a]);
}
function leaf(list, x, y, z, a, r, color) { list.push([ball(r, 0, 0, 0, 1.6, 0.7, 0.35).rotateZ(a).translate(x, y, z), color]); }

export const ARCH = { r: 0.56, post: 0.8, z: -0.17 };
// the arch, its middle at x = 0
export function arch(u) {
  const { r, post, z } = ARCH, list = [];
  const path = [];
  for (let y = 0; y < post - 0.02; y += 0.12) path.push([-r, y, z]);
  for (let i = 0; i <= 16; i++) { const a = Math.PI - (i / 16) * Math.PI; path.push([Math.cos(a) * r, post + Math.sin(a) * r, z]); }
  for (let y = post - 0.12; y > -0.01; y -= 0.12) path.push([r, Math.max(0, y), z]);
  list.push([G.tube(path, 0.026, false, 120), STEM]);
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.2);
  const N = 46, p = new THREE.Vector3(), t = new THREE.Vector3(), colors = [WHITE, PINK, WHITE, ROSE, CREAM];
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N; curve.getPointAt(k, p); curve.getTangentAt(k, t);
    const nx = -t.y, ny = t.x, side = i % 2 ? 1 : -1, high = Math.max(0, (p.y - 0.25) / 1.05);
    const br = 0.036 + 0.026 * high + 0.008 * rand(i, 1);
    for (const s of [1, -1]) leaf(list, p.x + nx * s * 0.05, p.y + ny * s * 0.05, z - 0.01, Math.atan2(ny * s, nx * s) + 0.7 * (rand(i, 2 + s) - 0.5), 0.028, s > 0 ? LEAF : LEAF2);
    bloom(list, p.x + nx * side * 0.018, p.y + ny * side * 0.018, z + 0.035, br, colors[i % 5], rand(i, 4) * 6);
  }
  // flower tubs at the feet of the posts
  for (const s of [-1, 1]) {
    list.push([G.lathe([[0, 0], [0.058, 0], [0.078, 0.1], [0.088, 0.105], [0.084, 0.12], [0, 0.12]], s * r, 0, z + 0.04), 0xf3ddc4]);
    for (const [dx, dy, dz, c] of [[-0.045, 0.15, 0.08, PINK], [0.045, 0.16, 0.08, WHITE], [0, 0.205, 0.05, ROSE]]) bloom(list, s * r + dx, dy, z + dz, 0.047, c, dx * 40);
    for (const a of [0.4, 2.7]) leaf(list, s * r + Math.cos(a) * 0.075, 0.14, z + 0.07, a, 0.033, LEAF);
  }
  return prop(u, list, 0.3, 'arch');
}

// the low round step the couple stand on; top at DAIS
export const DAIS = 0.045;
export function dais(u) {
  return prop(u, [
    [G.lathe([[0, 0], [0.47, 0], [0.485, 0.012], [0.47, 0.024], [0.42, 0.026], [0.42, DAIS - 0.006], [0.405, DAIS], [0, DAIS]], 0, 0, 0, 0, 0, 0, 48).scale(1, 1, 0.55), 0xfff0e2],
    [G.torus(0.47, 0.009).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(0, 0.018, 0), GOLD],
  ], 0.22, 'dais');
}

// a golden wedding bell hanging from its pivot (swing it with rotation.z); len: ribbon length
export function bell(u, len, name) {
  const g = new THREE.Group(); g.name = name;
  const y = -len - 0.125;
  g.add(prop(u, [
    [G.cyl(0.007, 0.007, len, 0, -len / 2, 0), WHITE],
    [G.lathe([[0.092, 0], [0.096, 0.012], [0.076, 0.028], [0.06, 0.066], [0.052, 0.102], [0.034, 0.124], [0, 0.132]], 0, y, 0, 0, 0, 0, 32), GOLD],
    [G.torus(0.088, 0.012).rotateX(Math.PI / 2).translate(0, y + 0.01, 0), 0xffdc6e],
    [G.sphere(0.027, 0, y - 0.012, 0), 0xe09a1c],
  ], 0.38, `${name}-metal`, { roughness: 0.28, metalness: 0.25 }));
  return g;
}
// the white satin bow at the top of the arch
export function bow(u) {
  const list = [];
  for (const s of [-1, 1]) {
    list.push([G.torus(0.052, 0.022).scale(1.25, 0.8, 0.7).rotateZ(s * 0.3).translate(s * 0.072, 0.012, 0), WHITE]);
    list.push([G.tube([[0, 0, 0], [s * 0.07, -0.06, 0.01], [s * 0.13, -0.075, 0], [s * 0.17, -0.13, 0]], 0.016), WHITE]);
  }
  list.push([G.sphere(0.035, 0, 0, 0.012), 0xfff1e4]);
  return prop(u, list, 0.34, 'bow');
}

// the bouquet, round its middle
export function bouquet(u) {
  const list = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; leaf(list, Math.cos(a) * 0.066, 0.012 + Math.sin(a) * 0.056, -0.012, a, 0.024, i % 2 ? LEAF : LEAF2); }
  list.push([ball(0.05, 0, 0.005, -0.012, 1.1, 1, 0.8), LEAF]);
  [[0, 0.012, 0.042, ROSE], [-0.046, 0.034, 0.024, WHITE], [0.047, 0.032, 0.024, PINK], [-0.04, -0.022, 0.028, PINK], [0.04, -0.026, 0.028, WHITE], [0, 0.058, 0.014, CREAM]]
    .forEach(([x, y, z, c], i) => bloom(list, x, y, z, 0.034, c, i));
  list.push([G.cyl(0.028, 0.018, 0.07, 0, -0.07, 0), WHITE], [G.torus(0.025, 0.009).rotateX(Math.PI / 2).translate(0, -0.056, 0), ROSE]);
  return prop(u, list, 0.3, 'bouquet');
}

export function heart(u) {
  const g = G.extrude(heartShape(), 0.22).scale(0.19, 0.19, 0.19);
  return prop(u, [[g, 0xff3d66], [ball(0.016, -0.04, 0.032, 0.033, 1, 1.3, 0.4), 0xffd4dc]], 0.45, 'heart', { roughness: 0.35 });
}

// a petal for many(): a small cupped oval
export const petal = (u, color) => scaled(u, [[ball(0.026, 0, 0, 0, 1, 0.72, 0.28), color]]);
