// Props for やっと: a model mountain with a winding path and flags, soft clouds, rucksack, jacket, stick, hat.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const TOP = 0.8, CX = 0.82, CZ = -0.1;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// the mountain's surface at height h and angle a (0 = toward the viewer), in u
export function surf(h, a, out = 0) {
  const k = Math.min(1, Math.max(0, h / TOP));
  const bumps = 1 + (0.085 * Math.sin(5 * a + h * 9) + 0.045 * Math.sin(11 * a - h * 23) + 0.02 * Math.sin(23 * a + h * 41)) * (1 - sm(0.8, 1, k));
  const r = (0.135 + 0.4 * Math.pow(1 - k, 1.25)) * bumps;
  return [CX + Math.sin(a) * (r + out), h, CZ + Math.cos(a) * (r * 0.6 + out)];
}
// the way up: [height, angle] at the foot, the four bends and the top edge
export const WAY = [[0.025, -0.95], [0.15, 0.95], [0.29, -0.9], [0.44, 0.9], [0.6, -0.8], [0.8, 0.25]];
export function way(i, k, out = 0) {
  const [h0, a0] = WAY[i], [h1, a1] = WAY[i + 1];
  return surf(h0 + (h1 - h0) * k, a0 + (a1 - a0) * k, out);
}

export function mountain(u) {
  const NA = 120, NH = 70, pos = [], col = [], idx = [], c = new THREE.Color();
  const grass = new THREE.Color(0x56804a), rock = new THREE.Color(0x8a7563), dark = new THREE.Color(0x5e5049), snow = new THREE.Color(0xe9edf2), stone = new THREE.Color(0xb3a99a);
  for (let j = 0; j <= NH; j++) for (let i = 0; i <= NA; i++) {
    const a = (i / NA) * Math.PI * 2 - Math.PI, h = (j / NH) * TOP, p = surf(h, a);
    pos.push(p[0] * u, p[1] * u, p[2] * u);
    const n = Math.sin(a * 9 + h * 31) * Math.sin(a * 4 - h * 17);
    c.copy(grass).lerp(rock, sm(0.14, 0.34, h + n * 0.07)).lerp(dark, Math.max(0, Math.sin(a * 17 + h * 6)) * 0.45 * sm(0.2, 0.35, h));
    c.lerp(snow, sm(0.6, 0.68, h + n * 0.06)).lerp(stone, sm(0.775, 0.795, h));
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < NH; j++) for (let i = 0; i < NA; i++) {
    const q = j * (NA + 1) + i; idx.push(q, q + 1, q + NA + 2, q, q + NA + 2, q + NA + 1);
  }
  const c0 = pos.length / 3; pos.push(CX * u, (TOP + 0.004) * u, CZ * u); col.push(stone.r, stone.g, stone.b);
  for (let i = 0; i < NA; i++) { const q = NH * (NA + 1) + i; idx.push(q, q + 1, c0); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.name = 'mountain';
  return m;
}

// the path (a ribbon on the slope) and a flag at each bend
export function path(u) {
  const pos = [], idx = [], N = 30;
  for (let s = 0; s < 5; s++) for (let i = 0; i <= N; i++) {
    const p = way(s, i / N, 0.012);
    pos.push(p[0] * u, (p[1] - 0.016) * u, (p[2] + 0.004) * u, p[0] * u, (p[1] + 0.004) * u, (p[2] - 0.008) * u);
    if (i < N) { const q = s * (N + 1) * 2 + i * 2; idx.push(q, q + 2, q + 3, q, q + 3, q + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf3dfae, roughness: 1, side: THREE.DoubleSide })); m.name = 'path';
  return m;
}
export function flags(u) {
  const list = [];
  for (let i = 1; i < 5; i++) {
    const p = way(i, 0, 0.03), s = WAY[i][1] > 0 ? 1 : -1, x = p[0] + s * 0.02;
    list.push([G.cyl(0.004, 0.004, 0.09, x, p[1] + 0.035, p[2], 0, 0, 0, 8), 0x3b2f2a]);
    const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(s * 0.055, -0.016); f.lineTo(0, -0.034); f.closePath();
    list.push([G.slab(f, 0.004, 0.0015).translate(x, p[1] + 0.078, p[2]), 0xe0452f]);
  }
  return still(u, list, 'flags');
}
export function summit(u) {
  const x = CX, z = CZ;
  return still(u, [
    [pillow(0.2, 0.055, 0.12, 0.5).translate(x - 0.015, TOP + 0.022, z), 0xc9c1b4],
    [G.cyl(0.006, 0.006, 0.23, x + 0.145, TOP + 0.11, z - 0.02, 0, 0, 0, 10), 0x4a3a30],
    [ball(0.011, x + 0.145, TOP + 0.228, z - 0.02), 0xf2c14e],
  ], 'summit');
}
export function summitFlag(u) {
  const geo = new THREE.PlaneGeometry(0.12 * u, 0.07 * u, 14, 4).translate(0.06 * u, 0, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0xe0452f, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x501208 });
  const phase = { value: 0 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.ph = phase;
    s.vertexShader = 'uniform float ph;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed.z += sin(position.x * ${(70 / u).toFixed(2)} - ph) * position.x * 0.16;`);
  };
  const m = new THREE.Mesh(geo, mat); m.name = 'summit-flag'; m.position.set((CX + 0.145) * u, (TOP + 0.185) * u, (CZ - 0.02) * u);
  m.userData.phase = phase;
  return m;
}

// soft cloud puffs as camera-facing sheets in one draw call. list: [x, y, z, radius, side it parts to]
export function clouds(u, list, name, { base = 0xffffff, shade = 0xb9c6da, order = 5 } = {}) {
  const cen = [], cor = [], inf = [], idx = [];
  list.forEach(([x, y, z, r, side = 0], i) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { cen.push(x * u, y * u, z * u); cor.push(a, b); inf.push(r * u, i * 1.7, side * u); }
    const q = i * 4; idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(cen, 3)); geo.setAttribute('corner', new THREE.Float32BufferAttribute(cor, 2));
  geo.setAttribute('info', new THREE.Float32BufferAttribute(inf, 3)); geo.setIndex(idx);
  const U = { k: { value: 1 }, part: { value: 0 }, ph: { value: 0 }, base: { value: new THREE.Color(base) }, shade: { value: new THREE.Color(shade) }, rim: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec2 corner; attribute vec3 info; uniform float part, ph; varying vec2 c; varying float s;
      void main() { c = corner; s = info.y; vec3 p = position; p.x += info.z * part + sin(ph + info.y) * info.x * 0.09;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float sc = length(modelMatrix[0].xyz); mv.xy += corner * info.x * sc * vec2(1.25, 0.85);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float k, rim; uniform vec3 base, shade; varying vec2 c; varying float s;
      void main() { float a = atan(c.y, c.x); float d = length(c) + 0.07 * sin(a * 5.0 + s) + 0.045 * sin(a * 9.0 - s * 2.0);
        float al = smoothstep(0.98, 0.62, d); if (al * k < 0.01) discard;
        vec3 col = mix(shade, base, smoothstep(-0.6, 0.7, c.y + 0.12 * sin(c.x * 5.0 + s)));
        col = mix(col, vec3(1.0, 0.76, 0.33), rim * smoothstep(0.25, 0.75, d) * smoothstep(-0.1, 0.6, c.y));
        gl_FragColor = vec4(col, al * k);
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; m.renderOrder = order; m.userData.U = U;
  return m;
}

// the hiker's things, in the hiker's own unit
export const rucksack = (u) => still(u, [
  [pillow(0.25, 0.3, 0.17, 0.6).translate(0, 0.15, 0), 0x2f6f5a], [pillow(0.27, 0.1, 0.19, 0.7).translate(0, 0.29, 0), 0x3f8a6e],
  [pillow(0.17, 0.12, 0.07, 0.6).translate(0, 0.11, -0.1), 0x3f8a6e], [G.cyl(0.055, 0.055, 0.3, 0, 0.36, 0, 0, 0, Math.PI / 2, 16), 0xc9a066],
], 'rucksack');
export const jacket = (u) => still(u, [
  [lathe([[0.001, 0], [0.135, 0.005], [0.14, 0.09], [0.125, 0.17], [0.09, 0.215], [0.001, 0.22]]), 0xd8402c],
  [G.cyl(0.006, 0.006, 0.19, 0, 0.11, 0.137, 0, 0, 0, 6), 0x7a1c12],
  [ring(0.075, 0.022, 0, 0.21, 0), 0xb83222],
], 'jacket');
export const stick = (u) => still(u, [[G.cyl(0.014, 0.011, 0.55, 0, -0.17, 0, 0, 0, 0, 10), 0x7a5230], [ball(0.028, 0, 0.11, 0), 0x5a3a22]], 'stick');
export const hat = (u, y, R) => still(u, [
  [lathe([[R * 1.5, 0], [R * 1.48, 0.015], [R * 0.95, 0.03], [R * 0.86, R * 0.55], [R * 0.6, R * 0.78], [0.001, R * 0.82]]).translate(0, y + R * 0.55, 0), 0x8a6a3c],
  [ring(R * 0.93, 0.014, 0, y + R * 0.55 + 0.045, 0), 0x3d5a40],
], 'hat');
