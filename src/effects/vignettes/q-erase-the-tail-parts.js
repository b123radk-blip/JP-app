// Props of the eraser scene: pencil lines as flat ribbons (revealed by draw range), the drawn cat, desk, eraser, pencil.
// Everything is in the desk's own frame (unit space, u = 1): x right, y up the paper, z out of it.
import * as THREE from 'three';
import { still, pillow, ball } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';

const V2 = (p) => new THREE.Vector3(p[0], p[1], 0);
export const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(V2), false, 'centripetal');
export const ink = (opacity = 1) => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
// bands(k) -> [[from, to, colour], ...] across the stroke, in units of its half width; the index runs along the stroke
function ribbon(c, n, half, bands, z, out) {
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    for (const [j, [a, b]] of bands(k0).entries()) {
      const col = new THREE.Color(bands(k0)[j][2]), base = out.pos.length / 3;
      for (const k of [k0, k1]) { const p = c.getPointAt(k), t = c.getTangentAt(k), w = half(k); for (const s of [a, b]) { out.pos.push(p.x - t.y * w * s, p.y + t.x * w * s, z + j * 1e-4); out.col.push(col.r, col.g, col.b); } }
      out.idx.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    }
  }
  return out;
}
function mesh(out, material, name, u) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.setIndex(out.idx);
  const m = new THREE.Mesh(g.scale(u, u, u), material); m.name = name; m.renderOrder = 2; return m;
}
const GREY = 0x45454f, FILL = 0xc3c2c9, WHITE = 0xe9e5da;
const empty = () => ({ pos: [], col: [], idx: [] });
// a pencil line that thins at its ends
const stroke = (out, pts, w = 0.0075, z = 0.004) => ribbon(curve(pts), Math.max(8, pts.length * 8), (k) => w * (0.5 + 0.5 * Math.sin(Math.PI * (0.08 + 0.84 * k))), () => [[-1, 1, GREY]], z, out);
// a white patch so that lines behind are hidden
function patch(out, pts, z) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).concat([pts[0]]).map((p) => new THREE.Vector2(...p)));
  const q = s.getPoints(8), tri = THREE.ShapeUtils.triangulateShape(q, []), base = out.pos.length / 3, c = new THREE.Color(WHITE);
  for (const p of q) { out.pos.push(p.x, p.y, z); out.col.push(c.r, c.g, c.b); }
  for (const t of tri) out.idx.push(base + t[0], base + t[1], base + t[2]);
}

export function catBody(u) {
  const o = empty();
  stroke(o, [[-0.27, 0.01], [-0.315, -0.08], [-0.3, -0.2], [-0.285, -0.27]]);
  stroke(o, [[-0.13, 0.015], [-0.06, -0.08], [-0.03, -0.18], [-0.05, -0.26], [-0.11, -0.285]]);
  stroke(o, [[-0.06, -0.15], [-0.11, -0.16], [-0.145, -0.215], [-0.125, -0.272]]);       // haunch
  for (const x of [-0.245, -0.18]) stroke(o, [[x, -0.08], [x + 0.004, -0.19], [x, -0.265]]);
  for (const x of [-0.265, -0.19]) stroke(o, [[x - 0.028, -0.285], [x - 0.012, -0.262], [x + 0.018, -0.264], [x + 0.026, -0.286], [x - 0.028, -0.285]], 0.0065);
  stroke(o, [[-0.16, -0.287], [-0.11, -0.289], [-0.06, -0.278]]);
  for (let i = 0; i < 4; i++) stroke(o, [[-0.085 + i * 0.012, -0.075 - i * 0.026], [-0.055 + i * 0.008, -0.092 - i * 0.026]], 0.004);
  return mesh(o, ink(), 'body', u);
}
// the head: origin at the neck
export function catHead(u) {
  const o = empty(), rim = [[0, -0.005], [-0.1, 0.03], [-0.13, 0.1], [-0.115, 0.17], [-0.11, 0.27], [-0.05, 0.215], [0, 0.222], [0.05, 0.215], [0.11, 0.27], [0.115, 0.17], [0.13, 0.1], [0.1, 0.03]];
  patch(o, rim, 0.006);
  stroke(o, [...rim.slice(0, 4), [-0.113, 0.225], rim[4]], 0.0085, 0.008); stroke(o, [rim[4], [-0.08, 0.245], rim[5], rim[6], rim[7], [0.08, 0.245], rim[8]], 0.0085, 0.008); stroke(o, [rim[8], [0.113, 0.225], ...rim.slice(9), rim[0]], 0.0085, 0.008);
  for (const s of [-1, 1]) stroke(o, [[s * 0.098, 0.236], [s * 0.09, 0.2], [s * 0.066, 0.208]], 0.0045, 0.009);
  return mesh(o, ink(), 'head', u);
}
export function catFace(u) {
  const o = empty();
  stroke(o, [[-0.015, 0.082], [0, 0.07], [0.015, 0.082], [-0.015, 0.082]], 0.0065, 0.01);
  stroke(o, [[-0.035, 0.05], [-0.017, 0.038], [0, 0.066], [0.017, 0.038], [0.035, 0.05]], 0.0045, 0.01);
  for (const s of [-1, 1]) for (const [y, d] of [[0.082, 0.022], [0.06, 0], [0.038, -0.02]]) stroke(o, [[s * 0.058, y], [s * 0.11, y + d * 0.6], [s * 0.17, y + d]], 0.0035, 0.01);
  return mesh(o, ink(), 'face', u);
}
export function eyes(u) {
  const open = empty(), shut = empty();
  for (const x of [-0.052, 0.052]) {
    ribbon(curve([[x - 0.0001, -0.024], [x, 0.024]]), 14, (k) => 0.017 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)), () => [[-1, 1, 0x33333c]], 0.011, open);
    ribbon(curve([[x + 0.006, 0.006], [x + 0.008, 0.016]]), 4, () => 0.0045, () => [[-1, 1, WHITE]], 0.012, open);
    stroke(shut, [[x - 0.025, -0.004], [x, 0.016], [x + 0.025, -0.004]], 0.0065, 0.011);
  }
  return [mesh(open, ink(), 'eyes', u), mesh(shut, ink(), 'eyes-shut', u)];
}
// a paw that reaches out: from the origin one unit of `len` along +x
export function paw(u) {
  const o = empty(), rim = [[0, 0.03], [0.14, 0.027], [0.2, 0.043], [0.245, 0.02], [0.248, -0.018], [0.2, -0.043], [0.14, -0.029], [0, -0.03]];
  patch(o, rim, 0.014); stroke(o, rim, 0.0075, 0.016);
  for (const y of [-0.014, 0.014]) stroke(o, [[0.243, y], [0.21, y * 0.9]], 0.0045, 0.017);
  return mesh(o, ink(), 'paw', u);
}
export const LONG = [[-0.07, -0.245], [0.08, -0.285], [0.24, -0.26], [0.34, -0.14], [0.31, -0.01], [0.2, 0.07], [0.17, 0.18], [0.24, 0.27], [0.36, 0.26], [0.39, 0.19]];
export const SHORT = [[-0.07, -0.245], [0.04, -0.275], [0.14, -0.23], [0.165, -0.13], [0.125, -0.05], [0.14, 0.015], [0.2, 0.02]];
export const N = 90;
// an outlined, shaded tail; rings = [[from, to], ...] darker bands
export function tail(u, pts, material, rings = [], name = 'tail') {
  const dark = (k) => rings.some(([a, b]) => k >= a && k < b);
  const half = (k) => 0.027 * (k > 0.94 ? Math.sqrt(Math.max(0.03, 1 - ((k - 0.94) / 0.06) ** 2)) : 1);
  const o = ribbon(curve(pts), N, half, (k) => [[-0.75, 0.75, dark(k) || k > 0.97 ? 0x5c5b66 : FILL], [-1.12, -0.62, GREY], [0.62, 1.12, GREY]], 0.004, empty());
  return mesh(o, material, name, u);
}
export function desk(u) {
  const g = new THREE.Group(); g.name = 'desk';
  g.add(solid(u, mat.wood(u, 0x7c4a24, { along: 'x' }), 'wood', rbox(1.18, 0.9, 0.04, 0.016).translate(0, 0, -0.03)));
  const paper = new THREE.Mesh(rbox(0.94, 0.76, 0.008, 0.003).translate(-0.045, 0.01, -0.006).scale(u, u, u), new THREE.MeshBasicMaterial({ color: WHITE, toneMapped: false })); paper.name = 'paper'; g.add(paper);
  return g;
}
// eraser: the rubbing end at the origin, standing along +y; a blue paper sleeve over its upper part, no writing
export const eraser = (u) => still(u, [
  [pillow(0.12, 0.25, 0.064, 0.22).translate(0, 0.125, 0), 0xfffdf8], [pillow(0.116, 0.034, 0.066, 0.3).translate(0, 0.017, 0), 0xb4b0b6],
  [pillow(0.128, 0.155, 0.072, 0.14).translate(0, 0.165, 0), 0x1f5fc4], [pillow(0.13, 0.022, 0.074, 0.14).translate(0, 0.115, 0), 0xf2f4fa], [pillow(0.13, 0.008, 0.074, 0.14).translate(0, 0.14, 0), 0x12397e],
], 'eraser', { glow: 0.24, roughness: 0.6 });
// pencil: the point at the origin, along +y
export function pencil(u) {
  const c = (rt, rb, h, y, seg = 24) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, y, 0);
  return still(u, [
    [c(0.006, 0.0006, 0.014, 0.007), 0x33333a], [c(0.019, 0.006, 0.045, 0.0365), 0xd9a86c], [c(0.019, 0.019, 0.3, 0.208, 6), 0xc23a2c], [c(0.0195, 0.0195, 0.024, 0.37), 0xb9bcc4], [ball(0.019, 0, 0.382, 0, 1, 1.1, 1), 0xe58a92],
  ], 'pencil', { glow: 0.22, roughness: 0.4 });
}
