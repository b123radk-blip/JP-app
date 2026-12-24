// Props for スーツ q-tailor-suit: the lofted suit pieces, the dress form, the workshop. All geometry in plan units (u = 1).
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const table = (rows) => (y) => {           // [y, halfW, halfD] rows, smooth between
  if (y <= rows[0][0]) return [rows[0][1], rows[0][2]];
  for (let i = 1; i < rows.length; i++) if (y <= rows[i][0]) {
    const [a, b] = [rows[i - 1], rows[i]]; let f = (y - a[0]) / (b[0] - a[0]); f = f * f * (3 - 2 * f);
    return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  const l = rows[rows.length - 1]; return [l[1], l[2]];
};
export const TORSO = table([[0.43, 0.14, 0.085], [0.57, 0.116, 0.072], [0.72, 0.158, 0.092], [0.8, 0.185, 0.09], [0.845, 0.17, 0.078], [0.875, 0.1, 0.062], [0.9, 0.055, 0.052]]);
export const surf = (th, y, off) => { const [w, d] = TORSO(y); return [(w + off) * Math.sin(th), y, (d + off) * Math.cos(th)]; };

// a geometry from a grid of points; s: the across-coordinate the pinstripes follow
function grid(fn, nu, nv, color) {
  const pos = [], col = [], s = [], idx = [], c = new THREE.Color(color);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); s.push(p[3] ?? 0); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('across', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
export function merge(list) {
  const out = new THREE.BufferGeometry();
  for (const [name, n] of [['position', 3], ['normal', 3], ['color', 3], ['across', 1]]) {
    const a = []; for (const g of list) { const b = g.attributes[name]; for (let i = 0; i < g.attributes.position.count * n; i++) a.push(b ? b.array[i] : -10); }
    out.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  }
  return out;
}
// a tube along points in one colour (piped edges, seams)
export function cord(pts, r, color) {
  let g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 3, r, 5, false);
  g = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(color), n = g.attributes.position.count, col = [];
  for (let i = 0; i < n; i++) col.push(c.r, c.g, c.b);
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// cloth: vertex colours and a fine chalk stripe from the 'across' coordinate
export function cloth({ stripe = 0.55, rough = 0.82 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, side: THREE.DoubleSide, transparent: true, emissive: 0x0a1020, emissiveIntensity: 0.6 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float across; varying float vAcross;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAcross = across;');
    sh.fragmentShader = 'varying float vAcross;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (vAcross > -5.0) { float f = vAcross / 0.024; float w = fwidth(f); float d = abs(fract(f) - 0.5);
        float line = 1.0 - smoothstep(0.045, 0.045 + w, d); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.5, 0.68), line * ${stripe.toFixed(2)}); }`);
  };
  m.customProgramCacheKey = () => 'suit' + stripe;
  return m;
}
export const WOOL = 0x223866, EDGE = 0x4d68a6, LAPEL = 0x1a2a52;

// a panel wrapped on the torso between two angles, each a function of height
export function panel({ y0, y1, a, b, off, color = WOOL, edge = EDGE, nu = 20, nv = 30 }) {
  const at = (i, j, o = off) => { const y = y0 + (y1 - y0) * j, th = a(y) + (b(y) - a(y)) * i, [w, d] = TORSO(y); return [...surf(th, y, o), (th > 1.665 ? th - Math.PI : th) * (w + d) / 2]; };
  const list = [grid((i, j) => at(i, j), nu, nv, color)];
  if (edge != null) {
    const E = (i, j) => at(i, j, off + 0.002).slice(0, 3), run = (f) => cord(Array.from({ length: 17 }, (_, k) => f(k / 16)), 0.0035, edge);
    list.push(run((k) => E(0, k)), run((k) => E(1, k)), run((k) => E(k, 0)), run((k) => E(k, 1)));
  }
  return merge(list);
}
export const opening = (y) => (y < 0.575 ? 0.04 : 0.04 + Math.pow(Math.min(1, (y - 0.575) / 0.295), 0.85) * 0.82);
const lapelW = table([[0.57, 0.004, 0], [0.66, 0.036, 0], [0.775, 0.062, 0], [0.8, 0.066, 0], [0.812, 0.03, 0], [0.832, 0.058, 0], [0.87, 0.036, 0]]);
export const lapelAngle = (y) => lapelW(y)[0] / TORSO(y)[0];
export function lapel(side) {                    // side +1 = viewer's right
  const at = (i, j, o) => { const y = 0.57 + 0.3 * j, th = side * (opening(y) + lapelAngle(y) * i); return surf(th, y, o); };
  const list = [grid((i, j) => at(i, j, 0.037 + 0.006 * Math.sin(i * Math.PI)), 10, 48, LAPEL)];
  list.push(cord(Array.from({ length: 49 }, (_, k) => at(1, k / 48, 0.04)), 0.0032, 0x6d88c0));
  list.push(cord(Array.from({ length: 17 }, (_, k) => at(0, k / 16, 0.039)), 0.0028, EDGE));
  return merge(list);
}
export function collar() {                        // round the back of the neck
  return merge([grid((i, j) => { const th = 0.75 + (Math.PI * 2 - 1.5) * i, y = 0.868 + 0.04 * j * (0.4 + 0.6 * Math.sin(i * Math.PI)); return [(0.11 - 0.035 * j) * Math.sin(th), y - 0.008, (0.07 - 0.008 * j) * Math.cos(th) - 0.002]; }, 36, 3, LAPEL)]);
}
// one sleeve: a tapered tube hanging from the shoulder
export function sleeveAt(side, t, ang, off = 0) {
  const y = 0.845 - 0.385 * t, x = side * (0.168 + 0.07 * Math.sin(t * Math.PI / 2)), cap = t < 0.13 ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.13, 2))) : 1;
  const r = (0.052 - 0.021 * t) * (0.25 + 0.75 * cap) + off;
  return [x + r * Math.sin(ang), y, -0.005 + 0.014 * t + r * Math.cos(ang)];
}
export function sleeve(side) {
  const list = [grid((i, j) => [...sleeveAt(side, j, i * Math.PI * 2), i * 0.26], 24, 30, WOOL)];
  list.push(cord(Array.from({ length: 25 }, (_, k) => sleeveAt(side, 0.995, (k / 24) * Math.PI * 2, 0.002)), 0.004, EDGE));
  list.push(cord(Array.from({ length: 15 }, (_, k) => sleeveAt(side, k / 14, -side * 1.0, 0.0015)), 0.0024, EDGE));
  for (let i = 0; i < 3; i++) { const p = sleeveAt(side, 0.94 - i * 0.05, side * 0.55, 0.003); const g = new THREE.SphereGeometry(0.0085, 12, 8).translate(...p).toNonIndexed(); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, k) => [0.35, 0.2, 0.08][k % 3]), 3)); list.push(g); }
  return merge(list);
}
export function trousers() {
  const list = [];
  for (const s of [-1, 1]) {
    const at = (th, j, o = 0) => { const y = 0.47 - 0.39 * j, cx = s * (0.062 + 0.012 * j), rx = 0.064 - 0.024 * j, rz = 0.056 - 0.017 * j;
      const crease = 1 + 0.3 * Math.exp(-Math.pow(Math.atan2(Math.sin(th), Math.cos(th)) / 0.2, 2));
      return [cx + (rx + o) * Math.sin(th), y, (rz * crease + o) * Math.cos(th)]; };
    list.push(grid((i, j) => [...at(i * Math.PI * 2 - Math.PI, j), (i - 0.5) * 0.33], 36, 16, WOOL));
    list.push(cord(Array.from({ length: 13 }, (_, k) => at(0, k / 12, 0.002)), 0.0032, 0x8ea6d8));
    list.push(cord(Array.from({ length: 25 }, (_, k) => at((k / 24) * Math.PI * 2, 1, 0.002)), 0.0042, EDGE));
  }
  list.push(grid((i, j) => { const th = i * Math.PI * 2, y = 0.41 + 0.075 * j; return [0.14 * Math.sin(th), y, 0.094 * Math.cos(th), th * 0.1]; }, 36, 3, WOOL));
  return merge(list);
}
export function shirt() {
  const list = [panel({ y0: 0.55, y1: 0.885, a: () => -1.1, b: () => 1.1, off: 0.004, color: 0xf4f2ea, edge: null })];
  for (const s of [-1, 1]) {                       // the two collar points
    const P = [surf(s * 0.02, 0.882, 0.03), surf(s * 0.62, 0.885, 0.022), surf(s * 0.3, 0.828, 0.03)];
    list.push(grid((i, j) => { const top = P[0].map((v, k) => v + (P[1][k] - v) * i); return top.map((v, k) => v + (P[2][k] - v) * j); }, 4, 4, 0xfdfcf6));
    list.push(cord([P[0], P[2], P[1]].map((p) => [p[0], p[1], p[2] + 0.002]), 0.0024, 0xc9c6ba));
  }
  return merge(list);
}
export function tie() {
  const w = table([[0.6, 0.002, 0], [0.63, 0.028, 0], [0.82, 0.012, 0], [0.845, 0.016, 0], [0.872, 0.023, 0]]);
  const half = (y) => w(y)[0] / TORSO(y)[0];
  const list = [panel({ y0: 0.6, y1: 0.838, a: (y) => -half(y), b: half, off: 0.016, color: 0x94182c, edge: 0x5e0a18, nu: 6 }),
    panel({ y0: 0.838, y1: 0.874, a: (y) => -half(y), b: half, off: 0.033, color: 0xa81f34, edge: 0x5e0a18, nu: 6, nv: 6 })];
  list.forEach((g) => g.attributes.across.array.fill(-10));
  return merge(list);
}
export function waistcoat() {
  const vee = (y) => (y < 0.67 ? 0.015 : 0.015 + (y - 0.67) * 5), list = [];
  for (const s of [-1, 1]) list.push(panel({ y0: 0.48, y1: 0.76, a: (y) => s * vee(y), b: () => s * 1.25, off: 0.019, color: 0x45639c, edge: 0xb4c6ee, nu: 10 }));
  for (const y of [0.655, 0.628, 0.601]) { const p = surf(0.07, y, 0.026), g = new THREE.SphereGeometry(0.007, 10, 8).translate(...p).toNonIndexed(), n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, k) => [0.5, 0.32, 0.14][k % 3]), 3)); list.push(g); }
  return merge(list);
}
export const back = () => panel({ y0: 0.43, y1: 0.875, a: () => 1.67, b: () => Math.PI * 2 - 1.67, off: 0.028 });
export const front = (s) => panel({ y0: 0.43, y1: 0.875, a: (y) => s * (y < 0.52 ? 0.04 + (0.52 - y) * 2.2 : opening(y)), b: () => s * 1.66, off: s > 0 ? 0.03 : 0.028 });
export function button() {
  return still(1, [[G.cyl(0.0175, 0.019, 0.01, 0, 0, 0, Math.PI / 2, 0, 0, 24), 0x9a6a34], [G.torus(0.0125, 0.003, Math.PI * 2, 0, 0, 0.006), 0xc8945a],
    [ball(0.0028, -0.0045, 0, 0.006), 0x3a2410], [ball(0.0028, 0.0045, 0, 0.006), 0x3a2410]], 'button', { roughness: 0.35 });
}

// the dress form (linen torso, wooden neck cap) on its pole, and the three feet that stay put
export function form() {
  const g = new THREE.Group(); g.name = 'form';
  const linen = merge([grid((i, j) => [...surf(i * Math.PI * 2, 0.43 + 0.47 * j, -0.004)], 36, 34, 0xd9c8a4), cord(Array.from({ length: 20 }, (_, k) => surf(0, 0.44 + 0.45 * k / 19, -0.003)), 0.0028, 0x9c8660),
    cord(Array.from({ length: 30 }, (_, k) => surf((k / 29) * Math.PI * 2, 0.57, -0.003)), 0.0028, 0x9c8660)]);
  const m = new THREE.Mesh(linen, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.name = 'linen'; g.add(m);
  g.add(still(1, [[G.lathe([[0.001, 0.895], [0.056, 0.897], [0.05, 0.915], [0.028, 0.925], [0.018, 0.94], [0.03, 0.955], [0.027, 0.975], [0.001, 0.985]], 0, 0, 0), 0x7a4a26],
    [G.cyl(0.08, 0.098, 0.014, 0, 0.428, 0, 0, 0, 0, 32), 0x5c3619]], 'cap', { roughness: 0.4 }));
  return g;
}
export function tripod() {
  const list = [[G.cyl(0.014, 0.018, 0.4, 0, 0.245, -0.03, 0, 0, 0, 14), 0x6b3f1e], [ball(0.028, 0, 0.07, -0.03, 1, 0.8, 1), 0x8a5a2e]];
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.0, s = Math.sin(a), c = Math.cos(a);
    list.push([tube([[0, 0.085, -0.03], [s * 0.07, 0.06, c * 0.06 - 0.03], [s * 0.14, 0.022, c * 0.11 - 0.03], [s * 0.175, 0.022, c * 0.135 - 0.03]], 0.012), 0x6b3f1e]); }
  return still(1, list, 'tripod', { roughness: 0.45 });
}

// the workshop: green wall, panelling, window, shelf of cloth bolts, shears, work table
export function workshop() {
  const g = new THREE.Group(); g.name = 'workshop';
  g.add(solid(1, mat.plaster(1, 0x2c5040), 'wall', rbox(1.32, 1.16, 0.03, 0.008).translate(0.9, 0.6, -0.42)));
  const floor = new THREE.Group(); floor.position.set(0, 0.035, 0); floor.rotation.x = 0.17;
  floor.add(solid(1, mat.wood(1, 0x8a5c34, { along: 'x' }), 'floor', rbox(1.32, 0.02, 0.64, 0.006).translate(0.9, -0.012, -0.09)));
  g.add(floor);
  const wood = [rbox(1.32, 0.03, 0.02, 0.006).translate(0.9, 0.34, -0.398), rbox(1.32, 0.04, 0.02, 0.006).translate(0.9, 0.1, -0.398),
    ...[0.66, 0.91].map((y) => rbox(0.36, 0.022, 0.1, 0.005).translate(0.44, y, -0.355))];
  g.add(solid(1, mat.wood(1, 0x5d3a22, { along: 'x' }), 'trim', ...wood));
  const W = 1.22, win = [[pillow(0.31, 0.7, 0.02, 0.2).translate(W, 0.72, -0.405), 0xe9e2cf]];
  for (const x of [-0.068, 0.068]) for (const [i, y] of [0.5, 0.72, 0.94].entries()) win.push([pillow(0.118, 0.2, 0.012, 0.2).translate(W + x, y, -0.392), [0xd8e8ee, 0xe6f0ee, 0xf4f4e8][i]]);
  win.push([pillow(0.35, 0.028, 0.06, 0.3).translate(W, 0.362, -0.38), 0xe9e2cf]);
  g.add(still(1, win, 'window', { glow: 0.55 }));
  const bolts = [];
  const C = [0x8c2f39, 0xc89b4a, 0x39597a, 0xd8cfb8, 0x4c4c56, 0x6e7d4e];
  [[0.34, 0.706], [0.43, 0.706], [0.52, 0.706], [0.385, 0.785], [0.475, 0.785], [0.35, 0.956], [0.445, 0.956], [0.535, 0.956]].forEach(([x, y], i) => {
    const c = C[(i * 5) % 6]; bolts.push([G.cyl(0.042, 0.042, 0.1, x, y, -0.35, Math.PI / 2, 0, 0, 24), c],
      [G.torus(0.029, 0.0035, Math.PI * 2, x, y, -0.299), 0xf0e8d4], [G.torus(0.017, 0.0035, Math.PI * 2, x, y, -0.299), c], [ball(0.008, x, y, -0.299, 1, 1, 0.4), 0x8a6a44]);
  });
  g.add(still(1, bolts, 'bolts', { roughness: 0.9 }));
  const sh = [];                                             // big tailor's shears on a nail
  for (const s of [-1, 1]) {
    const b = new THREE.Shape(); b.moveTo(-0.012, 0); b.lineTo(0.014, 0); b.quadraticCurveTo(0.012, -0.11, 0.001, -0.17); b.quadraticCurveTo(-0.012, -0.08, -0.012, 0);
    sh.push([G.slab(b, 0.006, 0.0025).translate(0, 0, s * 0.004).rotateZ(s * 0.13), 0xb8bec6], [G.torus(0.036, 0.01, Math.PI * 2, s * 0.045, 0.072, 0).scale(1, 1, 1), 0x23252b],
      [tube([[s * 0.022, 0.044, 0], [0, 0, 0]], 0.009), 0x23252b]);
  }
  sh.push([ball(0.011, 0, 0, 0.012), 0xd0b060], [ball(0.012, 0, 0.11, -0.005), 0xb8903c]);
  const shears = still(1, sh, 'shears', { roughness: 0.3 }); shears.position.set(0.4, 0.5, -0.38); g.add(shears);
  const tb = [[pillow(0.3, 0.03, 0.2, 0.25).translate(1.17, 0.285, -0.14), 0x8a5a30]];
  for (const x of [1.045, 1.295]) for (const z of [-0.21, -0.07]) tb.push([G.cyl(0.014, 0.011, 0.26, x, 0.145, z, 0, 0, 0, 10), 0x5d3a22]);
  [[1.22, 0xb02c3c], [1.27, 0xd9a63a], [1.29, 0xe8e4d8]].forEach(([x, c], i) => { const z = -0.17 + i * 0.045; tb.push([G.cyl(0.02, 0.02, 0.05, x, 0.336, z, 0, 0, 0, 20), c],
    [G.cyl(0.027, 0.027, 0.008, x, 0.306, z, 0, 0, 0, 20), 0xc8a476], [G.cyl(0.027, 0.027, 0.008, x, 0.366, z, 0, 0, 0, 20), 0xc8a476]); });
  tb.push([ball(0.032, 1.15, 0.305, -0.17, 1, 0.75, 1), 0xa8303c]);
  for (let i = 0; i < 6; i++) { const x = 1.135 + (i % 3) * 0.015, z = -0.175 + (i > 2 ? 0.014 : 0); tb.push([G.cyl(0.0016, 0.0016, 0.035, x, 0.34, z, 0, 0, 0, 6), 0xc8ccd2], [ball(0.005, x, 0.358, z), [0xf4f4f4, 0xf0c030][i % 2]]); }
  g.add(still(1, tb, 'worktable', { roughness: 0.6 }));
  return g;
}
export function chalk(u) {
  const s = new THREE.Shape(); s.moveTo(-0.026, -0.018); s.lineTo(0.026, -0.018); s.quadraticCurveTo(0.012, 0.025, 0, 0.027); s.quadraticCurveTo(-0.012, 0.025, -0.026, -0.018);
  return still(u, [[G.slab(s, 0.008, 0.004), 0xf6f1e4]], 'chalk');
}
export function pin(u) {
  return still(u, [[G.cyl(0.0022, 0.0022, 0.06, 0, 0, 0, 0, 0, 0, 8), 0xd5d9df], [ball(0.011, 0, 0.034, 0), 0xf0c030]], 'pin');
}
