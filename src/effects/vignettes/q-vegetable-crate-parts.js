// Props of the market crate: eight kinds of vegetable with their true shapes and surfaces (painted per vertex), the worn
// crate and the stall boards. Unit space (u = 1); every maker returns meshes to be scaled by u.
import * as THREE from 'three';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const mix = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
// paint a geometry: f(x, y, z, u, v) -> colour
function paint(g, f) {
  const p = g.attributes.position, uv = g.attributes.uv, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = typeof f === 'function' ? f(p.getX(i), p.getY(i), p.getZ(i), uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0) : C(f); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function join(list) {
  let nv = 0, ni = 0;
  for (const g of list) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, i = 0;
  for (const g of list) {
    P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); K.set(g.attributes.color.array, v * 3);
    for (let k = 0; k < g.index.count; k++) I[i + k] = g.index.array[k] + v;
    v += g.attributes.position.count; i += g.index.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(K, 3));
  out.setIndex(new THREE.BufferAttribute(I, 1)); return out;
}
// skin with a cool light from the left and a warm rim from the right
function skin(rough, coat, glow = 0.14) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.08, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float e = 1. - abs(dot(normal, normalize(vViewPosition))); float r = e * e * e;
        totalEmissiveRadiance = diffuseColor.rgb * ${glow.toFixed(2)} + r * (vec3(.75, .4, .14) * smoothstep(-.1, .7, normal.x) + vec3(.1, .2, .34) * smoothstep(.1, -.7, normal.x)); }`);
  };
  m.customProgramCacheKey = () => `veg-${glow}`; return m;
}
const mesh = (u, name, m, geos) => { const o = new THREE.Mesh(join(geos).scale(u, u, u), m); o.name = name; return o; };
const lathe = (pts, seg = 32, n = 40) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y))).getPoints(n), seg);
const tube = (pts, r, seg = 14, sides = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, sides);
const bend = (g, k, mid = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + k * (p.getY(i) - mid) ** 2); g.computeVertexNormals(); return g; };
// a surface from a grid: fn(s, t) -> [x, y, z], s -1..1 across, t 0..1 along
function grid(ns, nt, fn) {
  const g = new THREE.PlaneGeometry(1, 1, ns, nt), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(uv.getX(i) * 2 - 1, uv.getY(i)));
  g.computeVertexNormals(); return g;
}
const veins = (x, t) => Math.max(1 - Math.abs(x) * 9, 0.85 * Math.max(0, 1 - Math.abs(Math.sin((t * 4.2 - Math.abs(x) * 2.3) * Math.PI)) * 4.5) * (1 - 0.6 * Math.abs(x)));

export function cabbage(u) {
  const R = 0.15, head = new THREE.SphereGeometry(R, 48, 36), p = head.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), k = 1 + 0.025 * Math.sin(v.x * 95 + Math.sin(v.y * 60) * 2) * Math.sin(v.y * 80 + v.z * 40); p.setXYZ(i, v.x * k, v.y * k * 0.94, v.z * k); }
  head.computeVertexNormals();
  const pale = C(0xe4f0b8), mid = C(0x7cae48), deep = C(0x2c6430);
  const geos = [paint(head, (x, y, z) => {
    const a = Math.atan2(x, z) + 0.25, t = y / R, seam = Math.abs(a - 0.9 * t * t + 0.25), rib = Math.max(0, 1 - Math.abs(a + 0.15 * t) * 9), side = Math.max(0, 1 - Math.abs(Math.sin((t * 3 - Math.abs(a) * 1.5) * Math.PI)) * 4) * Math.max(0, 1 - Math.abs(a) * 0.8);
    const edge = Math.max(0, 1 - Math.abs(Math.abs(a + 0.35 * Math.sin(t * 2.5)) - 1.05) * 8);
    return mix(mix(mid, pale, 0.3 + 0.35 * t + 0.15 * Math.sin(x * 130) * Math.sin(y * 110 + z * 90)), C(0xf4fad8), Math.max(rib, side * 0.8, edge)).multiplyScalar(seam < 0.06 ? 0.8 : 1);
  })];
  // five outer leaves that cup the head and curl away at their edges
  for (const [az, top, span, out] of [[-1.35, 0.85, 1.0, 1.14], [-0.4, 0.12, 0.95, 1.15], [0.6, 0.3, 0.9, 1.14], [1.6, 0.8, 0.95, 1.12], [2.9, 1.15, 1.2, 1.1]]) {
    const at = (s, t) => {
      const w = span * Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.12 + 0.82 * t)))), el = -1.45 + (top + 1.45) * t * (1 - 0.14 * s * s), a = az + s * w / Math.max(0.55, Math.cos(el * 0.8));
      const edge = Math.max(0, t - 0.55) * 2.2 + Math.max(0, Math.abs(s) - 0.55) * 1.4 * t;
      const r = R * (out + 0.27 * edge * edge + 0.07 * edge * Math.sin(s * 11 + t * 17) + 0.022 * Math.sin(s * 19) * Math.sin(t * 29) * Math.min(1, t * 2));
      return [r * Math.cos(el) * Math.sin(a), r * Math.sin(el) * 0.94, r * Math.cos(el) * Math.cos(a)];
    };
    geos.push(paint(grid(20, 18, at), (x, y, z, a, t) => mix(mix(deep, mid, 0.85 - t).multiplyScalar(0.88 + 0.24 * Math.abs(Math.sin(a * 30) * Math.sin(t * 27))), pale, veins(a * 2 - 1, t))));
  }
  return [mesh(u, 'cabbage', skin(0.55, 0.25), geos)];
}

export function carrots(u) {
  const orange = C(0xf4700f), dark = C(0xb84606), geos = [], green = [];
  for (const [i, x, y, z, a] of [[0, -0.055, -0.01, 0.0, -0.2], [1, 0, 0.012, 0.035, 0.0], [2, 0.055, -0.012, 0.005, 0.2], [3, 0.008, 0.035, -0.035, 0.06]]) {
    const g = lathe([[0, -0.17], [0.007, -0.16], [0.016, -0.1], [0.027, -0.02], [0.036, 0.07], [0.038, 0.105], [0.03, 0.125], [0.008, 0.13], [0, 0.128]], 24, 48), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const Y = p.getY(k), s = 1 - 0.06 * Math.max(0, Math.sin(Y * 170 + rand(i, 1) * 6 + Math.sin(Math.atan2(p.getZ(k), p.getX(k)) * 2 + i))) ** 6; p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); }
    bend(g, (i % 2 ? 0.5 : -0.5), 0.1);
    paint(g, (px, Y, pz) => mix(orange, dark, Math.max(0, Math.sin(Y * 170 + rand(i, 1) * 6 + Math.sin(Math.atan2(pz, px) * 2 + i))) ** 6 * 0.8));
    const m = new THREE.Matrix4().makeRotationZ(a).setPosition(x, y, z); geos.push(g.applyMatrix4(m));
    for (let j = 0; j < 3; j++) {
      const lean = (j - 1) * 0.055 + (rand(i, j) - 0.5) * 0.05 - a * 0.25, h = 0.13 + 0.06 * rand(j, i), zz = z + (rand(i + 7, j) - 0.5) * 0.05;
      const base = V(0, 0.125, 0).applyMatrix4(m), tip = V(base.x + lean, base.y + h, zz), c = V((base.x + tip.x) / 2, base.y + h * 0.6, (base.z + zz) / 2);
      const curve = new THREE.QuadraticBezierCurve3(base, c, tip);
      green.push(paint(new THREE.TubeGeometry(curve, 8, 0.0042, 5), 0x6da83a));
      for (let n = 2; n <= 9; n++) for (const s of [-1, 1]) {
        const q = curve.getPoint(n / 9), len = 0.026 * (1.25 - n / 14);
        green.push(paint(new THREE.SphereGeometry(1, 6, 4).scale(0.0055, len, 0.0035).translate(0, len, 0).rotateZ(-s * (0.85 + 0.2 * rand(n, i + j)) - lean * 3), n % 3 ? 0x4f9a30 : 0x74b83c).translate(q.x, q.y, q.z));
      }
    }
  }
  geos.push(paint(new THREE.TorusGeometry(0.055, 0.008, 8, 28).rotateX(Math.PI / 2).scale(1.25, 1, 0.8).translate(0, 0.098, 0.004), 0xc9b37a));
  return [mesh(u, 'carrot', skin(0.5, 0.3), geos), mesh(u, 'carrot-tops', skin(0.7, 0.1, 0.2), green)];
}

export function eggplant(u) {
  const body = bend(lathe([[0, -0.155], [0.045, -0.147], [0.074, -0.11], [0.078, -0.06], [0.064, 0.02], [0.048, 0.09], [0.04, 0.125], [0.025, 0.145], [0, 0.15]], 48, 48), 1.3, -0.03);
  const skinC = C(0x2a0a3c), sheen = C(0x9a70c8);
  paint(body, (x, y, z) => { const a = Math.atan2(x - 1.3 * (y + 0.03) ** 2, z), end = Math.max(0, 1 - ((y + 0.02) / 0.14) ** 2); return mix(mix(skinC, sheen, Math.exp(-(((a + 0.55) / 0.13) ** 2)) * end), C(0x60368a), Math.exp(-(((a - 1.2) / 0.3) ** 2)) * end * 0.7); });
  const cap = [];
  const green = C(0x74a83c);
  for (let i = 0; i < 6; i++) {                                          // the pointed sepals
    const az = i / 6 * Math.PI * 2 + 0.3;
    cap.push(paint(grid(6, 8, (s, t) => { const y = 0.158 - t * (0.095 + 0.03 * (i % 2)), r = 0.008 + 0.053 * Math.min(1, t * 1.7) - 0.003 * t, a = az + s * 0.6 * (1 - t * 0.95); return [r * Math.sin(a) + 1.3 * (y + 0.03) ** 2, y, r * Math.cos(a)]; }), green));
  }
  cap.push(paint(tube([[0.043, 0.148, 0], [0.047, 0.18, 0], [0.066, 0.208, 0.004]], 0.013), 0x88ac48), paint(new THREE.SphereGeometry(0.013, 10, 8).translate(0.066, 0.208, 0.004), 0xb0a870));
  return [mesh(u, 'eggplant', skin(0.12, 1, 0.16), [body]), mesh(u, 'eggplant-cap', skin(0.6, 0.2), cap)];
}

export function cucumbers(u) {
  const geos = [], dark = C(0x1f5a1c), light = C(0x6fa838);
  for (const [i, x, y, z, a] of [[0, 0, 0.036, -0.012, 0.03], [1, 0.015, -0.036, 0.018, -0.09]]) {
    const g = lathe([[0, -0.17], [0.022, -0.163], [0.034, -0.13], [0.036, -0.03], [0.034, 0.08], [0.03, 0.14], [0.018, 0.165], [0, 0.17]], 40, 60), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const an = Math.atan2(p.getZ(k), p.getX(k)), s = 1 + 0.02 * Math.cos(an * 5) + 0.09 * Math.max(0, Math.sin(an * 10) * Math.sin(p.getY(k) * 230 + an * 3) - 0.7) * 3; p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); }
    bend(g, i ? -0.9 : 0.8);
    paint(g, (px, Y, pz) => { const an = Math.atan2(pz, px), bump = Math.max(0, Math.sin(an * 10) * Math.sin(Y * 230 + an * 3) - 0.7) * 3; return mix(mix(dark, light, Math.max(0, Math.cos(an * 10)) * 0.35 + Math.max(0, (-Y - 0.09) / 0.08)), C(0xc4dc7a), bump); });
    geos.push(g.rotateZ(-Math.PI / 2 + a).translate(x, y, z));
    geos.push(paint(new THREE.SphereGeometry(0.011, 10, 8).translate(x + 0.17 * Math.cos(a), y + 0.17 * Math.sin(a) - (i ? -0.0 : 0), z), 0x8a9a48));
  }
  return [mesh(u, 'cucumber', skin(0.3, 0.7), geos)];
}

export function daikon(u) {
  const g = lathe([[0, -0.29], [0.004, -0.27], [0.012, -0.24], [0.034, -0.19], [0.053, -0.09], [0.062, 0.03], [0.062, 0.12], [0.055, 0.17], [0.03, 0.19], [0, 0.192]], 40, 64);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) { const Y = p.getY(k), s = 1 - 0.045 * Math.max(0, Math.sin(Y * 140 + Math.sin(Math.atan2(p.getZ(k), p.getX(k)) * 3))) ** 8; p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); }
  bend(g, 0.35, 0.05);
  paint(g, (x, y) => mix(mix(C(0xf2eee0), C(0xbcd680), (y - 0.1) / 0.07), C(0xc8c2ac), Math.max(0, Math.sin(y * 140 + Math.sin(x * 60) * 3)) ** 12 * 0.6));
  const leaves = [];
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.33 + 0.05, len = 0.2 + 0.05 * rand(i, 3), zz = (rand(i, 9) - 0.5) * 0.09;
    const at = (s, t) => { const w = 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.22) / 0.8))) ** 0.7 * (1 + 0.28 * Math.sin(t * 34)) + 0.006, x = s * w, y = t * len, bow = a + a * t * t * 0.9; return [x * Math.cos(bow) + y * Math.sin(bow), 0.18 - x * Math.sin(bow) + y * Math.cos(bow), zz * t + 0.015 * s * s + 0.004 * Math.sin(t * 30 + s * 3)]; };
    leaves.push(paint(grid(8, 26, at), (x, y, z, q, t) => mix(C(i % 2 ? 0x3c8028 : 0x559a30), C(0xd4e8a8), veins(q * 2 - 1, t))));
  }
  return [mesh(u, 'daikon', skin(0.4, 0.4, 0.13), [g]), mesh(u, 'daikon-leaves', skin(0.7, 0.15, 0.18), leaves)];
}

export function pepper(u, colour, name) {
  const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = V().fromBufferAttribute(p, i), a = Math.atan2(v.x, v.z), h = Math.hypot(v.x, v.z), lobes = 1 + 0.13 * (Math.abs(Math.cos(a * 2 + 0.4)) - 0.6) * Math.min(1, h * 1.6);
    const y = v.y * 0.094 - Math.sign(v.y) * 0.026 * Math.exp(-h * h * 9), w = 0.083 * lobes * (1 + 0.09 * v.y) * Math.sqrt(Math.min(1, h * 1.12)) / Math.max(1e-3, Math.sqrt(h));
    p.setXYZ(i, v.x * w, y, v.z * w);
  }
  g.computeVertexNormals();
  const c = C(colour);
  paint(g, (x, y, z) => mix(c.clone().multiplyScalar(0.55), c, Math.abs(Math.cos(Math.atan2(x, z) * 2 + 0.4)) * 2.2));
  const stem = [paint(tube([[0, 0.065, 0], [0.004, 0.1, 0], [0.028, 0.125, 0.006]], 0.012), 0x55802c), paint(new THREE.SphereGeometry(0.03, 14, 8).scale(1, 0.32, 1).translate(0, 0.074, 0), 0x4a7428)];
  return [mesh(u, name, skin(0.18, 1, 0.16), [g]), mesh(u, `${name}-stem`, skin(0.6, 0.2), stem)];
}

export function onion(u) {
  const g = lathe([[0, -0.072], [0.04, -0.07], [0.072, -0.045], [0.084, 0], [0.072, 0.04], [0.042, 0.067], [0.016, 0.086], [0.008, 0.11], [0.011, 0.128], [0, 0.126]], 48, 48);
  paint(g, (x, y, z) => { const a = Math.atan2(x, z); return mix(mix(C(0xc47a2a), C(0xe8b465), Math.max(0, Math.sin(a * 22 + Math.sin(y * 40))) ** 3), C(0x8a5020), Math.max(0, y - 0.07) * 18 + Math.max(0, Math.sin(a * 3 + 1) - 0.6)); });
  const roots = [...Array(9)].map((_, i) => { const a = i * 0.7; return paint(tube([[0.01 * Math.sin(a), -0.07, 0.01 * Math.cos(a)], [0.025 * Math.sin(a), -0.088, 0.025 * Math.cos(a)], [0.04 * Math.sin(a), -0.086 - 0.012 * rand(i), 0.04 * Math.cos(a)]], 0.0022, 6, 4), 0xd8c498); });
  return [mesh(u, 'onion', skin(0.32, 0.6), [g, ...roots])];
}

const box = (w, h, d, x, y, z, rz = 0) => rbox(w, h, d, 0.007).rotateZ(rz).translate(x, y, z);
export function crate(u) {
  const g = new THREE.Group(); g.name = 'crate';
  const W = 0.98, D = 0.34, a = [], b = [];
  for (const z of [D / 2, -D / 2]) { a.push(box(W, 0.068, 0.024, 0, 0.05, z), box(W - 0.008, 0.068, 0.024, 0.003, 0.176, z, z > 0 ? -0.004 : 0)); b.push(box(W, 0.038, 0.022, -0.003, 0.113, z - Math.sign(z) * 0.006)); }
  for (const x of [-W / 2 + 0.012, W / 2 - 0.012]) a.push(box(0.024, 0.195, D - 0.02, x, 0.11, 0));
  for (const x of [-W / 2 + 0.035, W / 2 - 0.035]) for (const z of [D / 2 + 0.014, -D / 2 - 0.014]) b.push(box(0.062, 0.224, 0.022, x, 0.116, z));
  g.add(solid(u, mat.wood(u, 0x9a7048, { light: 0.16, gloss: 0.2 }), 'planks', ...a), solid(u, mat.wood(u, 0x6c4a30, { light: 0.14, gloss: 0.2 }), 'slats', ...b));
  const nails = [];
  for (const x of [-W / 2 + 0.035, W / 2 - 0.035]) for (const y of [0.05, 0.176]) for (const dx of [-0.014, 0.016]) nails.push(new THREE.SphereGeometry(0.0075, 10, 6).scale(1, 1, 0.5).translate(x + dx, y + dx * 0.3, D / 2 + 0.026));
  g.add(solid(u, mat.metal(0x6a6460), 'nails', ...nails), solid(u, new THREE.MeshStandardMaterial({ color: 0x241a10, roughness: 1 }), 'bed', box(W - 0.05, 0.19, D - 0.04, 0, 0.105, 0)));
  return g;
}
export const stall = (u) => solid(u, mat.wood(u, 0x3a2618, { light: 0.1, gloss: 0.45 }), 'stall', box(1.2, 0.03, 0.2, 0.8, -0.002, -0.1), box(1.2, 0.03, 0.2, 0.8, -0.002, 0.11));
