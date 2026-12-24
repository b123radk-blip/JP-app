// Props for ひげ q-beard-with-birds: the flowing beard, moustache, sparrows, nest, bench, apple tree, lawn. Units: u = 1.
import * as THREE from 'three';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';
import { rbox } from './scene-kit.js';

const WHITES = [0xfbf9f4, 0xeeedf0, 0xffffff, 0xdcdde6, 0xf6f2ea];
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');

// one strand: a tapered wavy tube; 'along' (0..1) drives the wind
function strand(path, { r, waves, amp, ph, color, seg = 34, sides = 5, floor = 0.018 }) {
  const c = curve(path), pos = [], col = [], al = [], idx = [], C = new THREE.Color(color), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0.2, 0.3, 1).normalize();
  for (let j = 0; j <= seg; j++) {
    const k = j / seg, p = c.getPointAt(k); c.getTangentAt(k, T); A.crossVectors(T, up).normalize(); B.crossVectors(T, A).normalize();
    const w = Math.sin(k * waves * Math.PI * 2 + ph) * amp * Math.min(1, k * 5);
    p.addScaledVector(A, w).addScaledVector(B, Math.cos(k * waves * Math.PI * 2 + ph) * amp * 0.45 * Math.min(1, k * 5));
    p.y = Math.max(p.y, floor);
    const rr = r * (k < 0.06 ? 0.45 + k * 9 : 1) * (k > 0.8 ? 1 - (k - 0.8) * 4.2 : 1), shade = 0.93 + 0.07 * Math.sin(k * waves * Math.PI * 4 + ph);
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      pos.push(p.x + (A.x * Math.cos(a) + B.x * Math.sin(a)) * rr, p.y + (A.y * Math.cos(a) + B.y * Math.sin(a)) * rr, p.z + (A.z * Math.cos(a) + B.z * Math.sin(a)) * rr);
      col.push(C.r * shade, C.g * shade, C.b * shade); al.push(k);
    }
  }
  for (let j = 0; j < seg; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + (i + 1) % sides, d = a + sides, e = b + sides; idx.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
function merged(list) {
  const out = new THREE.BufferGeometry();
  for (const [name, n] of [['position', 3], ['normal', 3], ['color', 3], ['along', 1]]) {
    const a = []; for (const g of list) { const b = g.attributes[name].array; for (let i = 0; i < b.length; i++) a.push(b[i]); }
    out.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  }
  return out;
}
function hairMesh(geo, wind, name) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.16 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.wind = wind;
    sh.vertexShader = 'attribute float along; uniform float wind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sway = sin(wind * 18.849556 - along * 9.0 + position.x * 7.0) * 0.012 * along;
      transformed.x += sway; transformed.z += sway * 0.6; transformed.y += abs(sway) * 0.5;`);
  };
  const mesh = new THREE.Mesh(geo, m); mesh.name = name; mesh.frustumCulled = false;
  return mesh;
}
// h: head middle, R: head radius, z0: the sitter's z
export function beard(h, R, z0, wind) {
  const list = [], N = 92, gx = h.x;
  for (let i = 0; i < N; i++) {
    const s = -1 + 2 * ((i + 0.5) / N), a = s * 1.3, layer = (i * 0.5698) % 1, q = rand(i, 1), lift = layer * 0.035;
    const root = [gx + R * 0.93 * Math.sin(a), h.y - R * (0.3 + 0.58 * Math.pow(Math.cos(a), 2)), h.z + R * (0.86 * Math.cos(a) - 0.04)];
    const side = s + (q - 0.5) * 0.12, L = 0.55 + 0.45 * rand(i, 2), endX = gx + 0.3 + L * 0.42 + side * 0.04;
    const path = [root,
      [gx + side * 0.165, h.y - R - 0.07, z0 + 0.17 + lift], [gx + side * 0.19, 0.4, z0 + 0.22 + lift], [gx + side * 0.185, 0.31 + lift * 0.3, z0 + 0.29 + lift * 0.5],
      [gx + side * 0.165 + 0.02, 0.19, z0 + 0.31 + lift], [gx + side * 0.13 + 0.07, 0.06 + lift, z0 + 0.34 + side * 0.02 + lift * 0.5],
      [gx + side * 0.05 + 0.27, 0.028 + lift + 0.012 * s, z0 + 0.34 + side * 0.07], [endX, 0.022 + lift * 0.7 + rand(i, 3) * 0.035, z0 + 0.31 + side * 0.1 + 0.06 * Math.sin(i)]];
    list.push(strand(path, { r: 0.0125 + 0.006 * q, waves: 3.4 + rand(i, 4) * 0.8, amp: 0.012 + 0.008 * rand(i, 5), ph: s * 2.2 + rand(i, 6), color: WHITES[i % 5] }));
  }
  return hairMesh(merged(list), wind, 'beard');
}
// the lock he lifts: strands hanging from the pivot (its origin) down over the nest
export function lock(wind) {
  const list = [];
  for (let i = 0; i < 16; i++) {
    const s = -1 + (2 * i) / 15, len = 0.2 + 0.03 * rand(i, 7);
    list.push(strand([[s * 0.03, 0, -0.02 + (i % 2) * 0.008], [s * 0.075, -len * 0.45, 0.035 + (i % 3) * 0.008], [s * 0.085, -len, 0.028], [s * 0.07, -len - 0.04, 0.0]], { r: 0.012, waves: 1.6, amp: 0.009, ph: i, color: WHITES[(i * 3) % 5], seg: 24, floor: -9 }));
  }
  return hairMesh(merged(list), wind, 'lock');
}
// thick moustache with turned-up tips, in head space (origin at the head's middle)
export function moustache(R, wind) {
  const list = [];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const d = (i % 3 - 1) * 0.07 * R, e = (Math.floor(i / 3)) * 0.07 * R, P = (x, y, z) => [s * x * R, (y - 0.08) * R + d, z * R + e];
    list.push(strand([P(0.02, -0.19, 1.1), P(0.38, -0.37, 1.1), P(0.83, -0.4, 0.96), P(1.25, -0.24, 0.8), P(1.34, 0.08 + 0.03 * d / R, 0.77)], { r: 0.11 * R, waves: 0.8, amp: 0.008 * R, ph: i, color: WHITES[i % 3], seg: 22, floor: -9 }));
  }
  for (const s of [-1, 1]) { const q = ball(0.14 * R, s * 0.09 * R, -0.45 * R, 0.93 * R, 1.5, 0.55, 0.5, 10).toNonIndexed(), n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, k) => [0.16, 0.05, 0.04][k % 3]), 3)); q.setAttribute('along', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); list.push(q); }
  const g = merged(list); g.attributes.along.array.fill(0);
  return hairMesh(g, wind, 'moustache');
}
export function sparrow(straw) {
  const g = new THREE.Group(); g.name = straw ? 'sparrow2' : 'sparrow1';
  const list = [[ball(0.045, 0, 0, 0, 0.85, 0.85, 1.15), 0x8a5a34], [ball(0.037, 0, -0.011, 0.012, 0.85, 0.8, 1.05), 0xd9c6a4], [ball(0.033, 0, 0.038, 0.034), 0x9a6a42],
    [ball(0.022, 0, 0.062, 0.032, 1.2, 0.5, 1.15), 0x6a3018], [ball(0.016, 0, 0.022, 0.057, 1.1, 1, 0.7), 0x2a1c16], [G.cone(0.012, 0.028, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.033, 0.072), 0x3a2a1c],
    [G.cyl(0.004, 0.022, 0.07, 0, 0, 0, 0, 0, 0, 10).rotateX(1.95).translate(0, 0.012, -0.068), 0x5a3a22]];
  for (const s of [-1, 1]) list.push([ball(0.008, s * 0.026, 0.047, 0.048), 0x14100e], [ball(0.0025, s * 0.03, 0.05, 0.054), 0xffffff], [tube([[s * 0.016, -0.03, 0.005], [s * 0.018, -0.056, 0.014]], 0.0035), 0xb08060]);
  if (straw) list.push([tube([[-0.07, 0.02, 0.07], [-0.02, 0.035, 0.085], [0.03, 0.03, 0.082], [0.085, 0.052, 0.07]], 0.0038), 0xe6c35a]);
  g.add(still(1, list, 'bird'));
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); w.name = 'wing'; w.position.set(s * 0.035, 0.012, 0); w.add(still(1, [[ball(0.03, s * 0.007, -0.006, -0.012, 0.3, 0.7, 1.25), 0x6e4428], [ball(0.022, s * 0.015, 0.001, -0.008, 0.2, 0.22, 1.0), 0xe8dcc4]], 'w')); g.add(w); return w; });
  g.scale.setScalar(1.2);
  return { g, flap(k) { wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * k; }); } };
}
export function nest() {
  const g = new THREE.Group(); g.name = 'nest';
  const list = [[ball(0.062, 0, -0.022, 0, 1.2, 0.55, 0.8), 0x6a4a2a]];
  for (let i = 0; i < 26; i++) { const t = new THREE.TorusGeometry(0.058 + 0.018 * rand(i, 1), 0.0045, 5, 22).rotateX(Math.PI / 2).rotateX((rand(i, 2) - 0.5) * 0.4).rotateZ((rand(i, 3) - 0.5) * 0.3).rotateY(i).translate(0, -0.028 + 0.032 * rand(i, 4), 0); list.push([t, [0xa57a3e, 0x80582c, 0xcda458][i % 3]]); }
  g.add(still(1, list, 'twigs'));
  const chicks = [-0.047, 0.002, 0.05].map((x, i) => {
    const c = new THREE.Group(); c.name = 'chick'; c.position.set(x, 0.006 + (i === 1 ? 0.012 : 0), 0.035); g.add(c);
    c.add(still(1, [[ball(0.027, 0, 0, 0), 0x9a7a5c], [ball(0.007, -0.016, 0.008, 0.02), 0x14100e], [ball(0.007, 0.016, 0.008, 0.02), 0x14100e], [ball(0.008, 0, 0.026, 0, 1, 1.4, 1), 0xd8d0c4]], 'chickhead'));
    const beak = [1, -1].map((s) => { const b = new THREE.Group(); b.name = 'beak'; b.position.set(0, -0.003, 0.024); b.add(still(1, [[G.cone(0.014, 0.032, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0, 0.016).scale(1.2, 0.55, 1), 0xffc420]], 'bk', { glow: 0.5 })); c.add(b); return { b, s }; });
    return { c, beak };
  });
  return { g, chirp(i, k) { const { beak } = chicks[i]; beak.forEach(({ b, s }) => { b.rotation.x = -s * (0.12 + 0.55 * k); }); } };
}
// bench, lawn with tufts and daisies, apple tree
export function garden(gx, seatH, z0) {
  const g = new THREE.Group(); g.name = 'garden';
  const bench = [];
  for (let i = 0; i < 3; i++) bench.push([rbox(1.08, 0.028, 0.07, 0.01).translate(0.82, seatH - 0.016, z0 - 0.085 + i * 0.076), 0x9c6a38]);
  for (const y of [0.11, 0.2]) bench.push([rbox(1.08, 0.065, 0.025, 0.01).translate(0.82, seatH + y, z0 - 0.15), 0x9c6a38]);
  for (const x of [0.31, 1.33]) bench.push([pillow(0.04, seatH + 0.24, 0.035, 0.35).translate(x, (seatH + 0.24) / 2, z0 - 0.17), 0x2f4a3a], [pillow(0.035, seatH - 0.02, 0.035, 0.35).translate(x, (seatH - 0.02) / 2, z0 + 0.07), 0x2f4a3a],
    [pillow(0.04, 0.028, 0.25, 0.4).translate(x, seatH + 0.085, z0 - 0.045), 0x2f4a3a], [pillow(0.03, 0.09, 0.03, 0.4).translate(x, seatH + 0.04, z0 + 0.06), 0x2f4a3a]);
  g.add(still(1, bench, 'bench', { roughness: 0.55 }));
  const lawn = new THREE.Group(); lawn.rotation.x = 0.17; lawn.position.y = 0.005;
  const gl = [[pillow(1.34, 0.06, 0.82, 0.22).translate(0.89, -0.034, 0.02), 0x5c9a3c]];
  for (let i = 0; i < 150; i++) { const x = 0.26 + 1.26 * ((i * 0.7549) % 1), z = -0.34 + 0.72 * ((i * 0.5698) % 1); gl.push([G.cone(0.009, 0.035 + 0.025 * rand(i, 1), 0, 0, 0).rotateZ((rand(i, 2) - 0.5) * 0.7).translate(x, 0.01, z), i % 2 ? 0x76b648 : 0x4c8a32]); }
  for (let i = 0; i < 14; i++) { const x = 0.3 + 1.15 * ((i * 0.7549 + 0.3) % 1), z = 0.05 + 0.34 * ((i * 0.5698 + 0.1) % 1); gl.push([ball(0.016, x, 0.022, z, 1, 0.5, 1, 8), 0xf6f6ee], [ball(0.007, x, 0.031, z, 1, 1, 1, 6), 0xffc420]); }
  lawn.add(still(1, gl, 'lawn')); g.add(lawn);
  const tree = [[tube([[1.36, 0, -0.3], [1.33, 0.3, -0.31], [1.37, 0.62, -0.3], [1.3, 0.95, -0.29]], 0.055), 0x7a5232], [tube([[1.34, 0.66, -0.3], [1.12, 0.92, -0.28], [0.92, 1.02, -0.3]], 0.025), 0x7a5232]];
  for (let i = 0; i < 30; i++) { const x = 0.78 + 0.7 * ((i * 0.7549) % 1), y = 0.93 + 0.22 * ((i * 0.5698) % 1); tree.push([ball(0.085 + 0.03 * rand(i, 3), x, y, -0.34 + 0.08 * rand(i, 4), 1, 0.85, 0.7, 12), [0x4f8f38, 0x62a544, 0x3f7a30][i % 3]]); }
  for (const [x, y] of [[0.86, 0.93], [1.02, 1.03], [1.17, 0.9], [1.3, 1.06], [1.4, 0.9], [1.08, 0.85]]) tree.push([ball(0.033, x, y, -0.22, 1, 1, 1, 10), 0xd8402c], [tube([[x, y + 0.03, -0.22], [x + 0.008, y + 0.055, -0.23]], 0.004), 0x5a3a1c]);
  g.add(still(1, tree, 'tree'));
  return g;
}
export function finds() {
  const pencil = still(1, [[G.cyl(0.014, 0.014, 0.15, 0, 0, 0, 0, 0, 0, 8), 0xf0b020], [G.cone(0.014, 0.035, 0, 0.092, 0), 0xe8c498], [G.cone(0.005, 0.012, 0, 0.106, 0), 0x2a2a2a], [G.cyl(0.015, 0.015, 0.018, 0, -0.083, 0, 0, 0, 0, 12), 0xc8ccd4], [G.cyl(0.0135, 0.0135, 0.022, 0, -0.103, 0, 0, 0, 0, 12), 0xe87888]], 'pencil');
  const bl = [[G.cyl(0.055, 0.055, 0.018, 0, 0, 0, Math.PI / 2, 0, 0, 24), 0xd99a48], [G.torus(0.047, 0.01, Math.PI * 2, 0, 0, 0.008), 0xe8b464]];
  for (const [x, y] of [[-0.02, 0.012], [0.018, 0.018], [0.004, -0.02], [-0.01, -0.004], [0.026, -0.012]]) bl.push([ball(0.008, x, y, 0.012, 1, 1, 0.6), 0x5a3018]);
  const biscuit = still(1, bl, 'biscuit');
  const gl = [[tube([[-0.014, 0.012, 0], [0, 0.022, 0], [0.014, 0.012, 0]], 0.0055), 0x3a2418]];
  for (const s of [-1, 1]) gl.push([G.torus(0.036, 0.0065, Math.PI * 2, s * 0.05, 0, 0), 0x3a2418], [tube([[s * 0.085, 0.005, 0], [s * 0.1, 0.012, -0.045]], 0.0055), 0x3a2418]);
  const glasses = still(1, gl, 'glasses');
  return [pencil, biscuit, glasses];
}
