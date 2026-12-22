// Props of 弱い (q-weak-shelf), all built in units of u (the scene's root is scaled by u): the plaster wall and floor boards,
// a shelf board that can take any curve (plank), iron and wire brackets, the wall screw, the heavy book, soft shadows.
import * as THREE from 'three';
import { still, pillow, ball, tube, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

const hex = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
function dataTex(w, h, fn) {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set(fn(x / w, y / h, x, y), 4 * (y * w + x));
  const t = new THREE.DataTexture(d, w, h); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
const noise = (x, y, k = 0) => { const i = Math.floor(x), j = Math.floor(y), f = (v) => v * v * (3 - 2 * v), a = f(x - i), b = f(y - j), r = (p, q) => rand(p + q * 57, k + 3);
  return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b; };
const mat = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const lit = (map, k, o = {}) => mat({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: k, ...o });

// the plaster wall: mottled, lit softly from the upper left (painted into the texture)
export function wall(x0, x1, y0, y1, z) {
  const base = hex(0xb9b0a0);
  const tex = dataTex(256, 224, (s, t, i, j) => {
    const side = 1.17 - 0.36 * s - 0.14 * (1 - t), m = (noise(s * 9, t * 8) - 0.5) * 0.1 + (noise(s * 34, t * 30, 1) - 0.5) * 0.07 + (rand(i, j) - 0.5) * 0.04;
    return [...base.map((c) => Math.min(255, c * (side + m))), 255];
  });
  const w = x1 - x0, h = y1 - y0, sh = new THREE.Shape(), r = 0.035;
  sh.moveTo(r, 0); sh.lineTo(w - r, 0); sh.quadraticCurveTo(w, 0, w, r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h);
  sh.lineTo(r, h); sh.quadraticCurveTo(0, h, 0, h - r); sh.lineTo(0, r); sh.quadraticCurveTo(0, 0, r, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 });
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w, p.getY(i) / h);
  const m = new THREE.Mesh(g, lit(tex, 0.16)); m.position.set(x0, y0, z - 0.038); m.name = 'wall'; return m;
}
export function floor(u, x0, x1, z0, z1) {
  const list = [], n = 4, d = (z1 - z0) / n;
  for (let i = 0; i < n; i++) list.push([pillow(x1 - x0, 0.04, d * 0.97, 0.08).translate((x0 + x1) / 2, -0.02, z0 + d * (i + 0.5)), i % 2 ? 0x6d5038 : 0x7b5b40]);
  return still(1, list, 'floor', { glow: 0.14 });
}

export function woodTex(light, dark, lines) {
  const a = hex(light), b = hex(dark);
  return dataTex(256, 128, (s, t, i, j) => {
    const w = t * lines + noise(s * 5, t * 6) * 1.6 + noise(s * 14, t * 3, 2) * 0.35, g = Math.pow(Math.abs(Math.sin(w * Math.PI)), 6), k = Math.min(1, g * 0.8 + noise(s * 60, t * 90, 4) * 0.25);
    return [...a.map((c, n) => c + (b[n] - c) * k), 255];
  });
}

// A board along a curve. set(at) with at(s) -> { x, y, a } (s 0..1 along its length, a = slope angle); thickness T, depth D.
export function plank(tex, T, D, z, name, { r = 0.012, flat = null, n = 48 } = {}) {
  const cross = [];                                             // [offset across the thickness, z, normal across, normal z, v]
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sn, sz, q]) => {
    for (let k = 0; k <= 4; k++) { const f = (q + k / 4) * Math.PI / 2, c = Math.cos(f), s = Math.sin(f); cross.push([sn * (T / 2 - r) + c * r, sz * (D / 2 - r) + s * r, c, s]); }
  });
  cross.push(cross[0]);
  const m = cross.length, rows = n + 1, total = rows * m + 2 * (m + 1), pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2), idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i < rows; i++) for (let j = 0; j < m; j++) uv.set([i / n, j / (m - 1)], (i * m + j) * 2);
  for (let e = 0; e < 2; e++) {
    const o = rows * m + e * (m + 1);
    for (let j = 0; j < m; j++) { uv.set([0.5 + cross[j][1] / D * 0.3, 0.5 + cross[j][0] / T * 0.5], (o + j) * 2); const k = (j + 1) % m; if (e) idx.push(o + m, o + k, o + j); else idx.push(o + m, o + j, o + k); }
    uv.set([0.5, 0.5], (o + m) * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, flat ?? lit(tex, 0.2, { roughness: 0.62, side: THREE.DoubleSide })); mesh.name = name; mesh.frustumCulled = false;
  const put = (k, p, dn, dz, nn, nz) => { const s = Math.sin(p.a), c = Math.cos(p.a); pos.set([p.x - s * dn, p.y + c * dn, z + dz], k * 3); nor.set([-s * nn, c * nn, nz], k * 3); };
  mesh.set = (at) => {
    for (let i = 0; i < rows; i++) { const p = at(i / n); for (let j = 0; j < m; j++) put(i * m + j, p, cross[j][0], cross[j][1], cross[j][2], cross[j][3]); }
    for (let e = 0; e < 2; e++) {
      const p = at(e), o = rows * m + e * (m + 1), dir = e ? 1 : -1;
      for (let j = 0; j <= m; j++) { const c = j < m ? cross[j] : [0, 0]; put(o + j, p, c[0], c[1], 0, 0); nor.set([dir * Math.cos(p.a), dir * Math.sin(p.a), 0], (o + j) * 3); }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingBox = g.boundingSphere = null;
  };
  return mesh;
}

// stout forged iron bracket: wall strap, arm, curved brace, screw heads (origin: on the wall, under the board)
export function ironBracket(x, y, z) {
  const c = 0x2b2a2d, hi = 0x77737a;
  const list = [[pillow(0.06, 0.23, 0.022, 0.15).translate(x, y - 0.115, z + 0.011), c], [pillow(0.052, 0.024, 0.2, 0.2).translate(x, y - 0.012, z + 0.1), c],
    [tube([[x, y - 0.205, z + 0.02], [x, y - 0.155, z + 0.08], [x, y - 0.065, z + 0.14], [x, y - 0.025, z + 0.19]], 0.017), c],
    [tube([[x, y - 0.205, z + 0.025], [x, y - 0.235, z + 0.05], [x, y - 0.212, z + 0.075], [x, y - 0.19, z + 0.055]], 0.01), c]];
  for (const dy of [0.055, 0.175]) list.push([ball(0.012, x, y - dy, z + 0.024, 1, 1, 0.6), hi]);
  return list;
}
// a spindly bent-wire bracket (origin at the top of its wall leg)
export function wireBracket(name, screws) {
  const c = 0xb9bcc1, r = 0.0085;
  const list = [[tube([[0, 0, 0.008], [0, -0.165, 0.008]], r), c], [tube([[0, -0.006, 0.008], [0, -0.006, 0.17]], r), c], [tube([[0, -0.16, 0.008], [0, -0.09, 0.07], [0, -0.012, 0.15]], r), c],
    [G.torus(0.014, 0.0065, Math.PI * 2, 0, -0.165, 0.008), c], [G.torus(0.014, 0.0065, Math.PI * 2, 0, -0.035, 0.008), c]];
  for (const y of screws) list.push([ball(0.01, 0, y, 0.015, 1, 1, 0.7), 0x6d6a66]);
  return still(1, list, name, { glow: 0.2, roughness: 0.4 });
}
// a wood screw lying along +z: slotted head at the front, threaded shank behind it
export function screw() {
  const steel = 0xd2cec4, list = [[G.cyl(0.007, 0.004, 0.07, 0, 0, -0.035, Math.PI / 2, 0, 0, 16), 0x8d897f],
    [G.cyl(0.018, 0.013, 0.012, 0, 0, 0.004, Math.PI / 2, 0, 0, 24), steel], [pillow(0.027, 0.0055, 0.004, 0.2).translate(0, 0, 0.011), 0x3a3833]];
  for (let i = 0; i < 5; i++) list.push([G.torus(0.0065, 0.0022, Math.PI * 2, 0, 0, -0.012 - i * 0.012), steel]);
  return still(1, list, 'screw', { glow: 0.3, roughness: 0.35 });
}
export const BOOK = { w: 0.27, h: 0.14, d: 0.19 };
// a heavy clothbound book lying flat: round spine on the left, page edges to the front; origin at the middle of its underside
export function book(name) {
  const { w, h, d } = BOOK, cloth = 0x8c2b2b, deep = 0x6e2022, paper = 0xeee3c6, gilt = 0xd9ad4e, board = 0.022;
  const list = [[pillow(w, board, d, 0.12).translate(0, board / 2, 0), cloth], [pillow(w, board, d, 0.12).translate(0, h - board / 2, 0), cloth],
    [pillow(0.052, h, d, 0.45).translate(-w / 2 + 0.012, h / 2, 0), deep],
    [pillow(w - 0.028, h - 2 * board + 0.006, d - 0.016, 0.08).translate(0.002, h / 2, 0), paper]];
  for (let i = 1; i < 6; i++) list.push([pillow(w - 0.045, 0.0022, 0.004, 0.3).translate(0.008, board + i * (h - 2 * board) / 6, d / 2 - 0.008), 0xbfae88]);
  for (const x of [-w / 2 + 0.042, w / 2 - 0.02]) for (const y of [board / 2, h - board / 2]) list.push([pillow(0.009, board * 1.03, 0.004, 0.2).translate(x, y, d / 2), gilt]);
  list.push([tube([[0.045, h - board - 0.004, d / 2 - 0.012], [0.05, 0.075, d / 2 + 0.006], [0.056, 0.03, d / 2 + 0.008], [0.05, 0.006, d / 2 + 0.008]], 0.006), 0xe0b23c]);
  for (const y of [0.03, h - 0.03]) list.push([pillow(0.046, 0.009, 0.006, 0.3).translate(-w / 2 + 0.012, y, d / 2), gilt]);
  return still(1, list, name, { glow: 0.24, roughness: 0.7 });
}
// soft round spot (shadows, dust puffs)
export const spotTex = () => dataTex(64, 64, (s, t) => { const k = Math.max(0, 1 - Math.hypot(s - 0.5, t - 0.5) * 2); return [255, 255, 255, 255 * k * k * (3 - 2 * k)]; });
export function shadow(map, name, flatOnFloor = false) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, color: 0x1d140c, transparent: true, opacity: 0.4, depthWrite: false }));
  if (flatOnFloor) m.rotation.x = -Math.PI / 2; m.name = name; return m;
}
export function puff(map, name) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xe8ddc8, transparent: true, depthWrite: false })); s.name = name; s.userData.flies = true; return s;
}
export { sheet };
