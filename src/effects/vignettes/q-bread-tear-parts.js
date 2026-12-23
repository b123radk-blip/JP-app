// Props for q-bread-tear: the two halves of a country loaf (baked vertex colours), oak board, flour, linen, wheat.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { mat, rbox, solid, shadow } from './scene-kit.js';
import { rand } from './timeline.js';

export const A = 0.4, HZ = 0.21, YC = 0.11;   // half length, half depth, height of the widest line
const TAU = Math.PI * 2, clamp = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const h3 = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = sm(0, 1, x - i), g = sm(0, 1, y - j), h = sm(0, 1, z - k), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h3(i, j, k), h3(i + 1, j, k), f), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), f), g), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), f), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), f), g), h);
}
const jag = (t) => 0.03 * (noise(Math.cos(t) * 3 + 7, Math.sin(t) * 3, 1) - 0.5) + 0.012 * (noise(Math.cos(t) * 9, Math.sin(t) * 9 + 3, 2) - 0.5);

// the loaf's outline: x along, t round the cross-section (PI/2 = top)
function outline(x, t) {
  const s = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / A), 2.6)), 0.5), c = Math.cos(t), n = Math.sin(t);
  const z = Math.sign(c) * Math.pow(Math.abs(c), 0.85) * HZ * s;
  const y = n >= 0 ? YC + Math.pow(n, 0.9) * 0.22 * s : YC - Math.pow(-n, 0.55) * YC * Math.min(1, s * 1.15);
  return [y, z];
}
// distance to the leaf scoring seen from above: a middle vein and slanting side cuts
function leaf(x, z) {
  let d = Math.abs(x) < 0.29 ? Math.abs(z) : 1;
  const az = Math.abs(z);
  for (let k = -2; k <= 2; k++) {
    const dx = 0.8, dz = 0.62, px = x - (k * 0.105 - 0.035), pz = az - 0.012, q = Math.min(0.14, Math.max(0.01, px * dx + pz * dz));
    d = Math.min(d, Math.hypot(px - q * dx, pz - q * dz) + Math.max(0, q - 0.1) * 0.25);
  }
  return d;
}
const C = (h) => new THREE.Color(h);
function mesh(name, pos, col, idx, material, out) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getX(i) * out(i)[0] + n.getY(i) * out(i)[1] + n.getZ(i) * out(i)[2];
  if (s < 0) { for (let i = 0; i < idx.length; i += 3) { const q = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = q; } g.setIndex(idx); g.computeVertexNormals(); }
  g.computeBoundingBox(); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, material); m.name = name; return m;
}
function breadMat(u, light, speckle, key) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; float hh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= 1. + ${speckle.toFixed(2)} * (hh(vAt * 190.) - .5) + ${(speckle * 0.6).toFixed(2)} * (hh(vAt * 75.) - .5);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ${light.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => `bread-${key}`; return m;
}
// one half: side -1 (left) or 1. Origin: the middle of the tear, on the board.
export function half(u, side) {
  const g = new THREE.Group(); g.name = side < 0 ? 'half-left' : 'half-right';
  const NX = 80, NT = 112, pos = [], col = [], idx = [], outs = [];
  const gold = C(0xb8651c), brown = C(0x74300b), dark = C(0x3a1503), pale = C(0xe0a552), flour = C(0xf3e6cc), c = new THREE.Color();
  for (let i = 0; i <= NX; i++) for (let j = 0; j < NT; j++) {
    const t = j / NT * TAU, p = Math.pow(i / NX, 1.5), x = side * A + (jag(t) - side * A) * p;
    let [y, z] = outline(x, t);
    const d = leaf(x, z), top = sm(0.15, 0.6, Math.sin(t)), cut = top * Math.exp(-((d / 0.011) ** 2)), ear = top * Math.exp(-(((d - 0.022) / 0.009) ** 2));
    const lump = noise(x * 11, y * 11, z * 11) - 0.5, blist = Math.pow(noise(x * 42 + 9, y * 42, z * 42), 4), grit = noise(x * 90, y * 90, z * 90) - 0.5;
    const push = (lump * 0.022 + blist * 0.016 + grit * 0.004 + ear * 0.017 - cut * 0.017) * sm(0, 0.12, i / NX);
    const nl = Math.hypot(y - YC, z) || 1, ny = (y - YC) / nl, nz = z / nl;
    y = Math.max(0.002, y + ny * push); z += nz * push;
    pos.push(x * u, y * u, z * u); outs.push([0, ny, nz]);
    c.copy(gold).lerp(brown, clamp(sm(0.35, 0.75, noise(x * 9 + 3, y * 9, z * 9)) * 0.85 + blist * 0.7));
    c.lerp(dark, clamp(ear * 0.95 + sm(0.62, 0.85, noise(x * 16, y * 16 + 5, z * 16)) * 0.35 + sm(0.09, 0, y) * 0.5));
    c.lerp(pale, clamp(cut * 1.1));
    const dust = top * sm(0.42, 0.72, noise(x * 8 + 11, z * 8, y * 4) * 0.65 + noise(x * 60, z * 60, y * 60) * 0.35) * (1 - ear * 0.9);
    c.lerp(flour, clamp(dust * 0.85 + cut * sm(0.45, 0.7, noise(x * 30, z * 30, 2)) * 0.5));
    const lit = 0.82 + 0.3 * clamp(ny * 0.6 + (x / A) * 0.25 - nz * 0.3 + 0.35);   // warm side light from the right and behind
    col.push(c.r * lit, c.g * lit * 0.98, c.b * lit * 0.95);
    if (i < NX) { const a = i * NT + j, b = i * NT + (j + 1) % NT; idx.push(a, a + NT, b, b, a + NT, b + NT); }
  }
  g.add(mesh('crust', pos, col, idx, breadMat(u, 0.1, 0.3, 'crust'), (i) => outs[i]));
  // the torn face: cream crumb with big and small holes
  const holes = [];
  for (let k = 0; holes.length < 95 && k < 900; k++) {
    const i = k * 3 + (side > 0 ? 5000 : 0), big = holes.length < 9, mid = holes.length < 32;
    const r = big ? 0.022 + rand(i, 1) * 0.014 : mid ? 0.011 + rand(i, 1) * 0.008 : 0.0055 + rand(i, 1) * 0.004;
    const z = (rand(i, 2) - 0.5) * 0.34, y = 0.035 + rand(i, 3) * 0.25;
    if ((z / (HZ - 0.035 - r * 0.7)) ** 2 + ((y - 0.13) / (0.17 - r * 0.7)) ** 2 > 1) continue;
    if (holes.some((o) => Math.hypot(o.z - z, o.y - y) < (o.r + r) * 0.95)) continue;
    holes.push({ y, z, r, q: 0.6 + rand(i, 4) * 0.4, a: (rand(i, 5) - 0.5) * 1.4 });
  }
  const NR = 66, NF = 152, P = [], K = [], I = [], cream = C(0xfbedcb), deep = C(0xc99d5c), shade = C(0xead39f), tan = C(0xd39647), bark = C(0x7a330c), white = C(0xfffae9);
  for (let i = 0; i <= NR; i++) for (let j = 0; j < NF; j++) {
    const t = j / NF * TAU, r = i / NR, e = jag(t), [oy, oz] = outline(e, t);
    const y = 0.12 + (oy - 0.12) * r, z = oz * r;
    let depth = 0, rim = 0, under = 0;
    for (const h of holes) {
      const dy = y - h.y, dz = z - h.z; if (Math.abs(dy) > h.r * 2 || Math.abs(dz) > h.r * 2) continue;
      const ca = Math.cos(h.a), sa = Math.sin(h.a), wob = 1 + 0.45 * (noise(y * 70, z * 70, 3) - 0.5), d = Math.hypot((dz * ca + dy * sa) / h.r, (dy * ca - dz * sa) / (h.r * h.q)) * wob;
      if (d < 1) { const q = Math.sqrt(1 - d * d); if (q * h.r > depth) { depth = q * h.r; under = clamp(0.5 + dy / h.r); } } else if (d < 1.45) rim = Math.max(rim, 1 - (d - 1) / 0.45);
    }
    const rough = (noise(y * 26, z * 26, 4) - 0.5) * 0.03 + (noise(y * 75, z * 75, 5) - 0.5) * 0.01;
    const x = e * Math.pow(r, 6) + rough * (1 - r ** 4) + side * depth * 1.1;
    P.push(x * u, y * u, z * u);
    c.copy(cream).lerp(shade, sm(0.4, 0.75, noise(y * 40, z * 40, 8)) * 0.6);
    c.lerp(white, rim * 0.8);
    if (depth > 0) c.lerp(deep, clamp(0.25 + depth * 38) * (0.45 + 0.55 * under));
    c.lerp(tan, sm(0.9, 0.95, r)); c.lerp(bark, sm(0.955, 0.985, r));
    K.push(c.r, c.g, c.b);
    if (i < NR) { const a = i * NF + j, b = i * NF + (j + 1) % NF; I.push(a, a + NF, b, b, a + NF, b + NF); }
  }
  g.add(mesh('crumb', P, K, I, breadMat(u, 0.3, 0.1, 'crumb'), () => [-side, 0, 0]));
  return g;
}

export function board(u) {
  const g = new THREE.Group(); g.name = 'board';
  g.add(solid(u, mat.wood(u, 0x8a5a2e, { light: 0.1 }), 'oak', rbox(1.12, 0.05, 0.56, 0.018).translate(0, -0.026, 0)));
  const dot = new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2), d = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: 0xe9dcc2 }), 520), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < 520; i++) {
    const r = Math.sqrt(-2 * Math.log(rand(i, 1) + 0.01)) * 0.5, a = rand(i, 2) * TAU, x = Math.max(-0.54, Math.min(0.54, Math.cos(a) * r * 0.45)), z = Math.max(-0.26, Math.min(0.265, Math.sin(a) * r * 0.22 + 0.07));
    const s = (0.0022 + Math.pow(rand(i, 3), 4) * 0.007) * u;
    d.setMatrixAt(i, m.compose(new THREE.Vector3(x * u, 0.0012 * u, z * u), q, new THREE.Vector3(s, s, s)));
  }
  d.name = 'flour'; g.add(d);
  for (const [x, z, w] of [[-0.1, 0.16, 0.5], [0.28, 0.1, 0.34]]) { const s = shadow(u, { w, d: 0.2, color: 0xbfae90 }); s.position.set(x * u, 0.002 * u, z * u); s.set(0.7); g.add(s); }
  return g;
}
export function linen(u) {
  const geo = new THREE.PlaneGeometry(0.46, 0.4, 60, 50).rotateX(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.014 + 0.014 * Math.sin(x * 31 + z * 9) + 0.008 * Math.sin(z * 43 - x * 17) + 0.05 * Math.exp(-(((x - 0.05) / 0.07) ** 2)) * clamp(0.5 - z * 3)); }
  geo.computeVertexNormals(); geo.scale(u, u, u);
  const m = mat.cloth(u, 0xbfae8c, { light: 0.06 }); m.side = THREE.DoubleSide;
  const me = new THREE.Mesh(geo, m); me.name = 'linen';
  return me;
}
export function wheat(u) {
  const list = [], straw = 0xc99a48, grain = 0xe2b45a;
  for (let s = 0; s < 4; s++) {
    const a = -0.35 + s * 0.23, len = 0.3 + 0.05 * rand(s, 1), dx = Math.sin(a), dy = Math.cos(a), bx = s * 0.012, bz = s * 0.014;
    list.push([G.cyl(0.0032, 0.004, len, bx + dx * len / 2, dy * len / 2, bz, 0, 0, -a, 8), straw]);
    for (let k = 0; k < 14; k++) {
      const side = k % 2 ? 1 : -1, l = len + k * 0.0085, x = bx + dx * l + dy * side * 0.01, y = dy * l - dx * side * 0.01;
      list.push([new THREE.SphereGeometry(0.0085, 9, 7).scale(0.75, 1.8, 0.75).rotateZ(-a - side * 0.35).translate(x, y, bz + (k % 3 - 1) * 0.004), grain]);
      if (k % 2 === 0) list.push([G.cyl(0.0006, 0.0012, 0.08, 0, 0.045, 0, 0, 0, 0, 5).rotateZ(-a - side * 0.22).translate(x, y, bz), straw]);
    }
  }
  return still(u, list, 'wheat', { glow: 0.14 });
}
