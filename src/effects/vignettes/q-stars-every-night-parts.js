// Props of q-stars-every-night: the string of seven hills and huts, the seven moons, and the parts of the simplified
// man (the same shapes and colours as the toy in front), his telescope and book.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const COAT = 0xd39440, PANTS = 0x5a6488, SHOE = 0x6a4430, SCARF = 0xe04a42, SKIN = 0xf2c9a4, HAIR = 0x7a4a2c;
export const STATIONS = Array.from({ length: 7 }, (_, i) => {
  const k = i / 6;
  return { x: 0.3 + 1.04 * k, y: 0.07 + 0.66 * k, z: 0.22 - 0.57 * k, s: 1 - 0.26 * k, k, f: [0.14, 0.27, 0.39, 0.5, 0.66, 0.82, 1][i] };
});

// seven rounded hilltops, hazier and bluer the farther back, each with its hut and two small firs
export function land(u) {
  const list = [], warm = [], near = new THREE.Color(0x3a7460), far = new THREE.Color(0x4c5c9c);
  STATIONS.forEach(({ x, y, z, s, k }, i) => {
    const base = near.clone().lerp(far, k), shade = d => base.clone().multiplyScalar(d).getHex(), R = 0.135 * s;
    const band = (pts, color) => [new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r * R, Math.max(0, y - h * s))).reverse(), 28).scale(1, 1, 0.45).translate(x, 0, z - 0.02), color];
    // a rounded crown that grows dark toward its foot, so that each hill stands off the next
    list.push(band([[0, 0], [0.55, 0.005], [0.9, 0.022], [1.1, 0.055]], shade(1)), band([[1.1, 0.055], [1.27, 0.1], [1.42, 0.16]], shade(0.68)),
      band([[1.42, 0.16], [1.56, 0.23], [1.68, 0.32]], shade(0.44)), band([[1.68, 0.32], [1.84, 0.48], [2.0, 1.2]], shade(0.24)));
    list.push([new THREE.TorusGeometry(R * 0.95, 0.0035, 5, 28).rotateX(Math.PI / 2).scale(1, 1, 0.45).translate(x, y - 0.024 * s, z - 0.02), base.clone().offsetHSL(0, 0, 0.14).getHex()]);
    const hx = x - 0.052 * s, hz = z - 0.06, S = v => v * s;
    const box = (w, h, dd) => new THREE.BoxGeometry(w, h, dd);
    list.push([pillow(S(0.1), S(0.1), 0.05, 0.3).translate(hx, y + S(0.045), hz), 0x9a6844]);
    for (let j = 0; j < 4; j++) list.push([box(S(0.103), S(0.004), 0.052).translate(hx, y + S(0.015 + 0.023 * j), hz), 0x6e4630]);
    for (const d of [-1, 1]) list.push([pillow(S(0.076), S(0.016), 0.07, 0.3).rotateZ(-d * 0.62).translate(hx + d * S(0.029), y + S(0.114), hz), 0x8a3c3a]);
    list.push([box(S(0.034), S(0.064), 0.008).translate(hx - S(0.02), y + S(0.032), hz + 0.027), 0x4a2c20]);
    warm.push([box(S(0.028), S(0.028), 0.006).translate(hx + S(0.026), y + S(0.052), hz + 0.028), 0xffd27a]);
    for (let j = 0; j < 2; j++) {
      const tx = x + (j ? 0.08 : -0.118) * s, ty = y - (j ? 0.055 : 0.035) * s, tz = z + (j ? 0.03 : -0.05), h = (0.06 + 0.025 * rand(i, j)) * s;
      list.push([lathe([[0, 0], [h * 0.34, h * 0.12], [h * 0.14, h * 0.42], [h * 0.25, h * 0.46], [h * 0.09, h * 0.74], [h * 0.15, h * 0.77], [0, h * 1.15]]).translate(tx, ty, tz), j ? 0x1f4440 : 0x254c48]);
    }
  });
  const g = new THREE.Group();
  g.add(still(u, list, 'land', { glow: 0.34 }), still(u, warm, 'windows', { glow: 1 }));
  return g;
}

// the seven moons with their phases, and their halos in one additive sheet
export function moons(u) {
  const g = new THREE.Group(), R = 0.058, pos = [], col = [], hp = [], hc = [], c = new THREE.Color();
  const tri = (list, cols, pts, colors) => { for (let i = 0; i < 3; i++) { list.push(pts[i][0] * u, pts[i][1] * u, pts[i][2] * u); c.set(colors[i]); cols.push(c.r, c.g, c.b); } };
  STATIONS.forEach(({ x, y, z, s, f }) => {
    const r = R * (0.75 + 0.25 * s) * 1.04, cx = x, cy = y + 0.42 * s + 0.012, cz = z - 0.04, N = 32;
    for (let i = 0; i < N; i++) {
      const a = [], b = [];
      for (const [q, n] of [[a, i], [b, i + 1]]) {
        const t = -Math.PI / 2 + Math.PI * n / N, w = r * Math.cos(t), h = r * Math.sin(t);
        q.push([cx + (1 - 2 * f) * w, cy + h, cz], [cx + w, cy + h, cz], [cx - w, cy + h, cz]);
      }
      const lit = 0xfff0b0, dim = 0x222c54;
      tri(pos, col, [a[0], a[1], b[1]], [lit, lit, lit]); tri(pos, col, [a[0], b[1], b[0]], [lit, lit, lit]);
      tri(pos, col, [a[2], a[0], b[0]], [dim, dim, dim]); tri(pos, col, [a[2], b[0], b[2]], [dim, dim, dim]);
      const ring = k => { const t = 2 * Math.PI * k / N; return [cx + r * 1.9 * Math.cos(t), cy + r * 1.9 * Math.sin(t), cz - 0.004]; };
      const glow = new THREE.Color(0xc8a860).multiplyScalar(0.12 + 0.3 * f).getHex();
      tri(hp, hc, [[cx, cy, cz - 0.004], ring(i * 1), ring(i + 1)], [glow, 0, 0]);
    }
  });
  const mesh = (p, q, name, extra) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(q, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra })); m.name = name; g.add(m);
  };
  mesh(pos, col, 'moons', {}); mesh(hp, hc, 'halos', { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  return g;
}

// an InstancedMesh of one coloured shape (geometry in units of u)
export function copies(u, list, name, n, glow = 0.3) {
  const one = still(u, list, name, { glow }), m = new THREE.InstancedMesh(one.geometry, one.material, n);
  m.name = name; m.frustumCulled = false;
  return m;
}

// the parts of the man, measured from the toy's own dims (d, in units of u): origin of body = hips, head = neck, arm = shoulder
export function manShapes(d) {
  const T = d.neck - d.hip, R = d.headR, A = d.arm;
  return {
    legs: [-1, 1].flatMap(s => [[tube([[s * d.sh * 0.45, d.hip + 0.005, 0], [s * d.sh * 0.45, 0.012, 0]], d.sh * 0.34), PANTS], [ball(d.sh * 0.4, s * d.sh * 0.45, 0.01, 0.008, 1, 0.6, 1.5), SHOE]]),
    body: [[lathe([[0, -0.008], [d.sh * 0.92, 0], [d.sh, T * 0.45], [d.sh * 0.95, T * 0.8], [d.sh * 0.45, T], [0, T + 0.004]]).scale(1, 1, 0.75), COAT]],
    head: [[ball(R, 0, d.headY, 0), SKIN], [new THREE.SphereGeometry(R * 1.07, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.55).translate(0, d.headY, -0.003), HAIR],
      ...[-1, 1].map(s => [ball(R * 0.1, s * R * 0.34, d.headY, R * 0.94), 0x30201c])],
    arm: [[tube([[0, 0, 0], [0, -A * 0.8, 0]], d.hand * 0.95), COAT], [ball(d.hand * 1.05, 0, -A * 0.9, 0), SKIN]],
  };
}
// round the neck, with a long end hanging down his back
export const scarf = d => {
  const T = d.neck - d.hip, w = d.sh;
  return [[new THREE.TorusGeometry(w * 0.56, w * 0.24, 8, 18).rotateX(Math.PI / 2).translate(0, T * 0.97, 0), SCARF],
    [tube([[0, T * 0.95, -w * 0.6], [0.006, T * 0.7, -w * 1.12], [0.012, T * 0.2, -w * 1.2], [0.016, -T * 0.4, -w * 1.3]], w * 0.19), SCARF],
    [pillow(w * 0.55, 0.012, w * 0.25, 0.5).translate(0.016, -T * 0.4, -w * 1.3), 0xf4d8a0]];
};
// the tube starts at the eyepiece (origin) and runs out along +z
const pipe = (r, from, to) => new THREE.CylinderGeometry(r, r, to - from, 14).rotateX(Math.PI / 2).translate(0, 0, (from + to) / 2);
export const scope = () => [[pipe(0.007, 0, 0.025), 0x3a3a48], [pipe(0.0135, 0.022, 0.105), 0xe8e4da], [pipe(0.018, 0.1, 0.127), 0xc89a48],
  [new THREE.TorusGeometry(0.0165, 0.003, 6, 16).translate(0, 0, 0.127), 0xf0c870]];
export const book = () => [[new THREE.BoxGeometry(0.05, 0.007, 0.038), 0x2e8cc8], [new THREE.BoxGeometry(0.044, 0.004, 0.033).translate(0, 0.0045, 0), 0xfaf4e4]];
