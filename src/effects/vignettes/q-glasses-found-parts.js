// Props for 見つかる: the study (armchair, table, lamp, bookcase, oval mirror), what the professor searches, his gold glasses
// and his waistcoat. All geometry in unit space (u = 1).
import * as THREE from 'three';
import { still, ball, ring, tube, lathe, pillow, sheet, lerp } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { AGES, profile, radiusAt, DEPTH } from './toy-people-body.js';

const torus = (R, r, x, y, z, sx = 1, sy = 1) => new THREE.TorusGeometry(R, r, 10, 48).scale(sx, sy, 1).translate(x, y, z);
const disc = (r, x, y, z, sx = 1, sy = 1, d = 0.01) => new THREE.CylinderGeometry(r, r, d, 48).rotateX(Math.PI / 2).scale(sx, sy, 1).translate(x, y, z);
const box = (w, h, d, x, y, z, e = 0.2) => pillow(w, h, d, e).translate(x, y, z);

export function waistcoat(u) {
  const A = AGES.elder, P = profile(A), L = A.neck - A.hip, C = 0x2f6a52, D = 0x214c3b, out = [];
  const at = (phi, y, lift) => { const r = radiusAt(P, y) + lift; return [r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH]; };
  const gap = (t) => 0.06 + 0.75 * Math.max(0, (t - 0.45) / 0.55);
  out.push([sheet(48, 16, (s, t) => at(lerp(gap(t), Math.PI * 2 - gap(t), s), lerp(0.02, L - 0.012, t), 0.006)), C]);
  for (let i = 0; i < 3; i++) out.push([ball(0.009, ...at(0.11, 0.045 + i * 0.033, 0.009), 1, 1, 0.6), 0xe6b84a]);
  for (const s of [-1, 1]) out.push([tube([0.02, 0.35, 0.6, 0.85, 1].map((t) => at(s * gap(t), lerp(0.02, L - 0.012, t), 0.008)), 0.005), D]);
  const y = L - 0.008, z = at(0, y, 0.02)[2], red = 0xb0283c;
  for (const s of [-1, 1]) out.push([ball(0.025, s * 0.028, y, z, 1.2, 0.85, 0.5), red]);
  out.push([ball(0.012, 0, y, z + 0.008, 1, 1.2, 0.8), 0x7c1828]);
  const g = still(u, out, 'waistcoat'); g.material.side = THREE.DoubleSide; return g;
}

// origin = the bridge of the nose; lenses face +z
export function goldGlasses(u) {
  const gold = 0xf5bb30, list = [];
  for (const x of [-1, 1]) {
    list.push([torus(0.047, 0.0095, x * 0.058, 0, 0), gold], [torus(0.045, 0.0025, x * 0.058, 0, 0.008), 0xfff0a8]);
    list.push([tube([[x * 0.104, 0.006, 0], [x * 0.135, 0.01, -0.04], [x * 0.14, 0, -0.11], [x * 0.133, -0.025, -0.135]], 0.0065), gold]);
    list.push([tube([[x * 0.082, 0.022, 0.006], [x * 0.07, 0.033, 0.006], [x * 0.052, 0.035, 0.006]], 0.0032, 10), 0xffffff]);
  }
  list.push([tube([[-0.014, 0.008, 0], [0, 0.022, 0.006], [0.014, 0.008, 0]], 0.007, 12), gold]);
  const g = new THREE.Group(); g.name = 'glasses';
  g.add(still(u, list, 'gold-rims', { glow: 0.55, roughness: 0.3 }));
  const lens = new THREE.Mesh(mergeDiscs().scale(u, u, u), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.2, depthWrite: false }));
  lens.name = 'lenses'; g.add(lens);
  // the eyes seen large and clear through the lenses
  const eyes = [];
  for (const x of [-1, 1]) eyes.push([ball(0.033, x * 0.058, 0, -0.008, 1, 1.05, 0.15), 0xffffff], [ball(0.021, x * 0.054, -0.002, 0.002, 1, 1.05, 0.3), 0x3a2418],
    [ball(0.008, x * 0.054 + 0.007, 0.009, 0.01, 1, 1, 0.5), 0xffffff]);
  const e = still(u, eyes, 'clear-eyes', { glow: 0.45 }); g.add(e);
  return { group: g, eyes: e };
}
function mergeDiscs() {
  const a = new THREE.CircleGeometry(0.044, 32), p = a.attributes.position, idx = [...a.index.array], n = p.count, pos = [];
  for (const x of [-0.058, 0.058]) for (let i = 0; i < n; i++) pos.push(p.getX(i) + x, p.getY(i), 0.001);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex([...idx, ...idx.map((i) => i + n)]); return g;
}

export function armchair(u) {
  const c = 0xa8442f, d = 0x86331f, wood = 0x4a2c1c, list = [];
  list.push([box(0.3, 0.1, 0.24, 0, 0.095, 0, 0.3), d], [box(0.27, 0.34, 0.08, 0, 0.27, -0.11, 0.45), c]);
  for (const s of [-1, 1]) {
    list.push([box(0.07, 0.17, 0.25, s * 0.15, 0.16, 0, 0.4), c], [ball(0.043, s * 0.152, 0.245, 0.01, 1, 0.8, 2.8), c], [ball(0.022, s * 0.152, 0.235, 0.135), d]);
    for (const z of [-0.09, 0.09]) list.push([lathe([[0.01, 0], [0.018, 0.02], [0.014, 0.05]]).translate(s * 0.12, 0, z), wood]);
  }
  for (let i = -1; i <= 1; i++) list.push([ball(0.009, i * 0.065, 0.33, -0.068), 0xe6b84a]);
  return still(u, list, 'armchair', { glow: 0.22 });
}
export const cushion = (u) => still(u, [[box(0.215, 0.06, 0.2, 0, 0, 0, 0.55), 0xc25a3c], [ball(0.008, 0, 0.03, 0.02), 0x86331f]], 'cushion', { glow: 0.25 });

export function sideTable(u) {
  const wood = 0x7a4626, dk = 0x55301a, list = [[lathe([[0.001, 0.32], [0.165, 0.32], [0.175, 0.335], [0.165, 0.35], [0.001, 0.35]], 0.75), wood]];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) list.push([tube([[x * 0.11, 0.325, z * 0.07], [x * 0.128, 0.17, z * 0.082], [x * 0.145, 0.008, z * 0.095]], 0.012), dk]);
  return still(u, list, 'side-table', { glow: 0.22 });
}
// origin = its foot
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[lathe([[0.001, 0], [0.05, 0], [0.052, 0.012], [0.02, 0.03], [0.012, 0.06], [0.026, 0.09], [0.012, 0.12], [0.008, 0.17], [0.001, 0.17]]), 0xc99a3a]], 'lamp-foot'));
  g.add(still(u, [[lathe([[0.082, 0.14], [0.085, 0.146], [0.05, 0.235], [0.044, 0.237]]), 0xf6d488], [ring(0.084, 0.006, 0, 0.144, 0), 0x9a5a2a]], 'lamp-shade', { glow: 0.7 }));
  g.children[1].material.side = THREE.DoubleSide; return g;
}
export function bookcase(u) {
  const wood = 0x5e361f, list = [[box(0.46, 0.035, 0.12, 0, 0.44, 0, 0.12), wood], [box(0.44, 0.022, 0.11, 0, 0.235, 0, 0.12), wood], [box(0.44, 0.04, 0.11, 0, 0.022, 0, 0.12), wood]];
  for (const x of [-0.22, 0.22]) list.push([box(0.028, 0.43, 0.115, x, 0.22, 0, 0.12), wood]);
  list.push([box(0.43, 0.42, 0.015, 0, 0.225, -0.055, 0.1), 0x3a2012]);
  const cols = [0x8a2f2f, 0x2f5578, 0xd0a44a, 0x3f6b48, 0xe4d8bc, 0x6a3a68];
  for (const [y0, seed] of [[0.04, 1], [0.246, 4]]) { let x = -0.195, i = seed; while (x < 0.17) { const w = 0.024 + 0.012 * ((i * 7) % 3) / 2, h = 0.12 + 0.045 * ((i * 5) % 4) / 3; list.push([rbox(w, h, 0.08, 0.005, 1).translate(x + w / 2, y0 + h / 2, -0.005), cols[i % 6]], [rbox(w * 1.02, 0.012, 0.082, 0.002, 1).translate(x + w / 2, y0 + h * 0.75, -0.004), 0xe8c878]); x += w + 0.004; i++; } }
  list.push([ball(0.045, 0.13, 0.502, 0), 0x6a94a8], [lathe([[0.03, 0.455], [0.01, 0.465], [0.01, 0.47]]).translate(0.13, 0, 0), 0xc99a3a]);
  return still(u, list, 'bookcase', { glow: 0.2 });
}
// a tall oval glass on a stand; the glass's middle at y 0.5
export function mirror(u) {
  const wood = 0x8a5228, gold = 0xd8a53a, list = [[torus(0.17, 0.022, 0, 0.5, 0, 1, 1.65), wood], [torus(0.15, 0.006, 0, 0.5, 0.012, 1, 1.69), gold]];
  for (const s of [-1, 1]) list.push([tube([[s * 0.2, 0.012, 0.09], [s * 0.19, 0.09, 0.01], [s * 0.2, 0.3, 0], [s * 0.2, 0.52, 0]], 0.015), wood], [tube([[s * 0.2, 0.012, -0.08], [s * 0.19, 0.09, -0.01], [s * 0.195, 0.2, 0]], 0.014), wood], [ball(0.022, s * 0.19, 0.5, 0.006), gold]);
  list.push([tube([[-0.195, 0.13, 0], [0, 0.17, 0], [0.195, 0.13, 0]], 0.012), wood], [ball(0.028, 0, 0.805, 0, 1.6, 0.8, 0.8), gold]);
  const g = new THREE.Group(); g.name = 'mirror';
  g.add(still(u, list, 'mirror-frame', { glow: 0.22, roughness: 0.45 }));
  g.add(still(u, [[disc(0.16, 0, 0.5, -0.008, 1, 1.65), 0x9fc2cc], [tube([[-0.11, 0.6, 0], [-0.07, 0.68, 0], [-0.02, 0.72, 0]], 0.006), 0xffffff], [tube([[-0.12, 0.54, 0], [-0.115, 0.56, 0]], 0.006, 6), 0xffffff]], 'mirror-glass', { glow: 0.3, roughness: 0.3 }));
  return g;
}
// what the glass shows: his head and shoulders, the glasses on top. Flat relief, origin = the head's middle
export function reflection(u) {
  const skin = 0xf2c4a2, white = 0xeeebe6, gold = 0xf5bb30, list = [[ball(0.088, 0, 0, 0, 1, 1, 0.1), skin], [ball(0.09, 0, -0.165, 0, 1.05, 0.9, 0.08), 0x2f6a52], [ball(0.04, 0, -0.105, 0.006, 0.8, 1.2, 0.1), 0xf0ece0]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) list.push([ball(0.021, s * (0.084 - 0.002 * i), 0.03 - i * 0.017, 0.006, 1, 1, 0.3), white]);
    list.push([ball(0.01, s * 0.03, -0.008, 0.012, 1, 1, 0.3), 0x2a1c14], [torus(0.027, 0.0065, s * 0.033, 0.055, 0.014), gold], [ball(0.018, s * 0.018, -0.092, 0.015, 1.2, 0.8, 0.3), 0xb0283c]);
  }
  list.push([tube([[-0.007, 0.056, 0.014], [0, 0.064, 0.015], [0.007, 0.056, 0.014]], 0.004, 8), gold], [tube([[-0.02, -0.043, 0.012], [0, -0.052, 0.012], [0.02, -0.043, 0.012]], 0.0035, 12), 0x8a3a30]);
  return still(u, list, 'reflection', { glow: 0.35 });
}
export function slipper(u) {
  return still(u, [[box(0.08, 0.025, 0.17, 0, -0.012, 0, 0.6), 0x5a3a28], [ball(0.047, 0, 0.012, 0.038, 0.95, 0.7, 1.2), 0x3a78a0], [ball(0.022, 0, 0.042, 0.04), 0xf2e8d0]], 'slipper', { glow: 0.35 });
}
// an open book, spine at the origin; covers hinge about y
export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  const half = (s) => { const h = new THREE.Group(); h.name = s > 0 ? 'cover-r' : 'cover-l'; h.add(still(u, [[rbox(0.1, 0.14, 0.012, 0.004, 1).translate(s * 0.05, 0, -0.008), 0x2f5578], [rbox(0.09, 0.128, 0.012, 0.004, 1).translate(s * 0.047, 0, 0.003), 0xf4ead2], [rbox(0.05, 0.004, 0.002, 0.001, 1).translate(s * 0.047, 0.035, 0.0095), 0x8a8070], [rbox(0.06, 0.004, 0.002, 0.001, 1).translate(s * 0.047, 0.01, 0.0095), 0x8a8070], [rbox(0.055, 0.004, 0.002, 0.001, 1).translate(s * 0.047, -0.015, 0.0095), 0x8a8070]], 'page', { glow: 0.3 })); g.add(h); return h; };
  return { group: g, left: half(-1), right: half(1) };
}
