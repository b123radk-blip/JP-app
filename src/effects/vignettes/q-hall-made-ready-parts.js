// Props for 会場: the cut-open hall (floor, walls, windows, stage, doors) and everything that arrives in it.
import * as THREE from 'three';
import { still, ball, tube, lathe, pillow, sheet } from './toy-people-kit.js';
import { rbox as box, mat, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const SLOPE = 0.42, floorY = (z) => (0.33 - z) * SLOPE;
export const DOOR = { x: 1.275, z: -0.14, yaw: -1.03, w: 0.25, h: 0.5 };
const rbox = (w, h, d, r, s = 1) => box(w, h, d, r, s);
const WALL = 0xd9cdb0, TRIM = 0xf3ead8, GOLD = 0xd9a840;

export function floor(u) {
  const g = new THREE.Group(); g.name = 'floor';
  const boards = sheet(1, 1, (a, b) => { const z = -0.4 + b * 0.73, x1 = 1.14 + Math.max(0, z + 0.38) * 0.6; return [0.17 + a * (x1 - 0.17), floorY(z), z]; });
  const m = mat.wood(u, 0xa8672e, { along: 'z', gloss: 0.6 }); m.side = THREE.DoubleSide;
  g.add(solid(u, m, 'boards', boards));
  const list = [];
  for (let x = 0.24; x < 1.4; x += 0.075) list.push([tube([[x, floorY(-0.39) + 0.001, -0.39], [x, floorY(x > 1.14 ? (x - 1.14) / 0.6 - 0.38 : -0.39) + 0.001, x > 1.14 ? Math.min(0.32, (x - 1.14) / 0.6 - 0.38) : -0.39]], 0.0016, 2), 0x6a3c18]);
  for (let x = 0.24; x < 1.4; x += 0.075) { const z0 = x > 1.14 ? Math.min(0.32, (x - 1.14) / 0.6 - 0.38) : -0.39; list.push([tube([[x, floorY(0.33) + 0.0015, 0.33], [x, floorY(z0) + 0.0015, z0]], 0.0016, 2), 0x6a3c18]); }
  list.push([rbox(1.31, 0.03, 0.03, 0.006).translate(0.825, -0.015, 0.33), 0x5a3216]);
  g.add(still(u, list, 'seams', { glow: 0.25 }));
  return g;
}
const arch = (x, y, w, h) => { const s = new THREE.Shape(); s.moveTo(x - w / 2, y); s.lineTo(x + w / 2, y); s.lineTo(x + w / 2, y + h - w / 2); s.absarc(x, y + h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(x - w / 2, y); return s; };
const flat = (shape, z, d = 0.006) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z);
export function walls(u) {
  const list = [], y0 = floorY(-0.4) - 0.02, top = 1.12;
  list.push([rbox(0.97, top - y0, 0.03, 0.006).translate(0.685, (top + y0) / 2, -0.415), WALL]);
  list.push([rbox(1.0, 0.028, 0.05, 0.008).translate(0.685, top, -0.405), TRIM], [rbox(1.0, 0.016, 0.02, 0.004).translate(0.685, 0.68, -0.395), TRIM]);
  for (const x of [0.215, 1.15]) list.push([rbox(0.045, top - y0, 0.05, 0.012).translate(x, (top + y0) / 2, -0.39), TRIM]);
  const glass = [];
  for (const x of [0.35, 0.57, 0.79, 1.01]) {
    list.push([flat(arch(x, 0.715, 0.15, 0.34), -0.4), TRIM]);
    glass.push([flat(arch(x, 0.728, 0.124, 0.313), -0.394, 0.004), 0x3f6fc8]);
    list.push([rbox(0.008, 0.3, 0.006, 0.002).translate(x, 0.875, -0.386), TRIM], [rbox(0.124, 0.008, 0.006, 0.002).translate(x, 0.82, -0.386), TRIM], [rbox(0.124, 0.008, 0.006, 0.002).translate(x, 0.92, -0.386), TRIM], [rbox(0.17, 0.018, 0.03, 0.005).translate(x, 0.708, -0.385), TRIM]);
    for (let i = 0; i < 4; i++) glass.push([ball(0.0035, x - 0.045 + rand(i, x * 50) * 0.09, 0.84 + rand(i, x * 70) * 0.16, -0.388), 0xf4f8ff]);
  }
  // the angled end wall with the doorway
  const side = [], len = 0.6, H = 0.95;
  side.push([rbox(len, H, 0.03, 0.006).translate(0, H / 2 - 0.05, -0.018), 0xc9bb9a], [rbox(len + 0.02, 0.028, 0.05, 0.008).translate(0, H - 0.05, -0.012), TRIM]);
  side.push([flat(arch(0, 0, DOOR.w + 0.05, DOOR.h + 0.035), -0.004), TRIM]);
  const g = new THREE.Group(); g.name = 'walls';
  g.add(still(u, list, 'back-wall', { glow: 0.22 }), still(u, glass, 'evening-glass', { glow: 0.55 }));
  const s = still(u, side, 'end-wall', { glow: 0.24 }); s.position.set(DOOR.x * u, floorY(DOOR.z) * u, DOOR.z * u); s.rotation.y = DOOR.yaw; g.add(s);
  return g;
}
// the two door leaves and the golden light behind them; origin at the doorway's foot
export function doors(u) {
  const g = new THREE.Group(); g.name = 'doors';
  const lit = still(u, [[flat(arch(0, 0, DOOR.w, DOOR.h), 0.003, 0.002), 0xffd36a]], 'door-light', { glow: 1 }); g.add(lit);
  const leaves = [-1, 1].map((s) => {
    const h = new THREE.Group(); h.position.set(s * DOOR.w / 2 * u, 0, 0.014 * u); h.name = 'leaf-hinge';
    const x = -s * DOOR.w / 4, H = DOOR.h - 0.1;
    h.add(still(u, [[rbox(DOOR.w / 2 - 0.004, H, 0.016, 0.004).translate(x, H / 2, 0), 0x7a3f22], ...[0.11, 0.29].map((y) => [rbox(DOOR.w / 2 - 0.04, 0.13, 0.008, 0.004).translate(x, y, 0.01), 0x93522c]), [ball(0.011, x - s * 0.038, 0.2, 0.02), GOLD]], 'door-leaf', { glow: 0.3 }));
    g.add(h); return h;
  });
  g.add(still(u, [-1, 1].map((s) => [new THREE.CircleGeometry(DOOR.w / 2, 20, s < 0 ? Math.PI / 2 : 0, Math.PI / 2).translate(0, DOOR.h - DOOR.w / 2, 0.008), 0x93522c]), 'fanlight'));
  return { group: g, leaves, lit };
}
export function stage(u) {
  const y = 0.305, list = [[rbox(0.72, 0.13, 0.19, 0.008).translate(0.65, y - 0.065, -0.295), 0x8a4a26], [rbox(0.74, 0.016, 0.2, 0.005).translate(0.65, y - 0.004, -0.295), 0xc98a48]];
  for (let i = 0; i < 6; i++) list.push([rbox(0.09, 0.05, 0.006, 0.003).translate(0.35 + i * 0.12, y - 0.055, -0.198), 0x6a3418]);
  const red = sheet(96, 10, (a, b) => [0.34 + a * 0.62, y + b * 0.36, -0.385 + 0.012 * Math.sin(a * 80) * (1 - 0.3 * b)]);
  const val = sheet(60, 4, (a, b) => [0.33 + a * 0.64, 0.675 - b * (0.035 + 0.03 * Math.abs(Math.sin(a * Math.PI * 5))), -0.365 + 0.006 * Math.sin(a * 70)]);
  list.push([red, 0x8c1622], [val, 0xb02230], [rbox(0.66, 0.014, 0.014, 0.005).translate(0.65, 0.678, -0.362), GOLD]);
  const m = still(u, list, 'stage', { glow: 0.24 }); m.material.side = THREE.DoubleSide; return m;
}
// one chair, seen from behind by the viewer: origin at its feet, facing -z
export function chairMesh(u, n) {
  const W = 0xe8b84a, R = 0xb3263a, list = [];
  for (const x of [-0.028, 0.028]) list.push([tube([[x, 0, -0.026], [x, 0.055, -0.024]], 0.0045, 2), W], [tube([[x * 1.08, 0, 0.03], [x, 0.055, 0.024], [x, 0.118, 0.032]], 0.0048, 6), W]);
  list.push([rbox(0.072, 0.018, 0.064, 0.008, 1).translate(0, 0.06, 0), R], [rbox(0.066, 0.042, 0.012, 0.006, 1).translate(0, 0.1, 0.03), R], [tube([[-0.03, 0.118, 0.032], [0, 0.135, 0.034], [0.03, 0.118, 0.032]], 0.0055, 6), W]);
  const s = still(u, list, 'chair', { glow: 0.3 }), m = new THREE.InstancedMesh(s.geometry, s.material, n); m.name = 'chairs'; m.frustumCulled = false; return m;
}
export const carpet = (u) => {
  const len = 1, list = [[rbox(0.13, 0.006, len, 0.002).translate(0, 0.004, -len / 2), 0xa8182c]];
  for (const s of [-1, 1]) list.push([rbox(0.01, 0.007, len, 0.002).translate(s * 0.05, 0.0048, -len / 2), GOLD]);
  return still(u, list, 'carpet', { glow: 0.32 });
};
export const roll = (u) => still(u, [[new THREE.CylinderGeometry(0.028, 0.028, 0.135, 20).rotateZ(Math.PI / 2), 0xa8182c], ...[-1, 1].map((s) => [new THREE.TorusGeometry(0.015, 0.004, 6, 16).rotateY(Math.PI / 2).translate(s * 0.069, 0, 0), GOLD])], 'carpet-roll');
// a swag of cloth from x0 to x1; origin on the line of its ends so it can swing about it
export function garland(u, x0, x1, n, drop) {
  const list = [], W = (x1 - x0) / n;
  for (let k = 0; k < n; k++) {
    const sag = (a) => -drop * 4 * a * (1 - a), X = x0 + k * W;
    list.push([sheet(20, 4, (a, b) => [X + a * W, sag(a) * (0.45 + 0.55 * b) - b * 0.012, Math.sin(b * Math.PI * 3) * 0.006]), k % 2 ? 0xf4e4c0 : 0xc0283a], [tube([...Array(9)].map((_, i) => [X + W * i / 8, sag(i / 8) * 0.45 + 0.002, 0.008]), 0.0075, 20), 0x3f7a3c]);
    for (let i = 1; i < 8; i++) list.push([ball(0.009, X + W * i / 8, sag(i / 8) * 0.45 + 0.004, 0.015), i % 2 ? 0xf4a0b0 : 0xfff0d0]);
  }
  for (let k = 0; k <= n; k++) list.push([ball(0.02, x0 + k * W, 0, 0.01), GOLD], [tube([[x0 + k * W, 0, 0.01], [x0 + k * W - 0.014, -0.08, 0.012]], 0.007, 4), 0xc0283a], [tube([[x0 + k * W, 0, 0.01], [x0 + k * W + 0.014, -0.07, 0.012]], 0.007, 4), 0xc0283a]);
  const m = still(u, list, 'garland', { glow: 0.36 }); m.material.side = THREE.DoubleSide; return m;
}
// five round paper lamps as three draw calls (cords, globes, halos); origin of each at the lamp's middle
export function lamps(u, n) {
  const c = still(u, [[tube([[0, 0.04, 0], [0, 0.34, 0]], 0.003, 2), 0x40342a], [lathe([[0.001, 0.035], [0.02, 0.038], [0.014, 0.056], [0.001, 0.058]], 1, 16), GOLD], [new THREE.TorusGeometry(0.043, 0.003, 4, 20).rotateX(Math.PI / 2), GOLD]], 'lamp-cord');
  const disc = new THREE.CircleGeometry(0.085 * u, 32), p = disc.attributes.position;
  disc.setAttribute('color', new THREE.Float32BufferAttribute([...Array(p.count)].flatMap((_, i) => (i === 0 ? [1, 1, 1] : [0, 0, 0])), 3));
  const make = (g, m, name) => { const x = new THREE.InstancedMesh(g, m, n); x.name = name; x.frustumCulled = false; for (let i = 0; i < n; i++) x.setColorAt(i, new THREE.Color(1, 1, 1)); return x; };
  return { cords: make(c.geometry, c.material, 'lamp-cords'), bulbs: make(new THREE.SphereGeometry(0.043 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }), 'lamp-globes'),
    halos: make(disc, new THREE.MeshBasicMaterial({ color: 0xffc870, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 'lamp-halos') };
}
export const lectern = (u) => still(u, [[pillow(0.06, 0.012, 0.05, 0.4).translate(0, 0.006, 0), 0x6a3418], [pillow(0.034, 0.1, 0.03, 0.3).translate(0, 0.055, 0), 0x8a4a26], [pillow(0.08, 0.016, 0.06, 0.4).rotateX(0.45).translate(0, 0.115, 0), 0xa8602c], [ball(0.012, 0, 0.065, 0.018, 1, 1, 0.4), GOLD], [tube([[0.025, 0.115, 0], [0.038, 0.15, 0.005], [0.02, 0.165, 0.015]], 0.0028, 10), 0x30303a], [ball(0.008, 0.018, 0.166, 0.016), 0x30303a]], 'lectern');
export function vases(u, xs) {
  const list = [];
  xs.forEach((X, k) => {
  const seed = 3 + k * 5;
  list.push([lathe([[0.001, 0], [0.022, 0.002], [0.014, 0.02], [0.033, 0.065], [0.026, 0.11], [0.018, 0.135], [0.027, 0.15], [0.001, 0.148]]), 0x2f62b0].map((q, j) => (j ? q : q.translate(X, 0, 0))));
  for (let i = 0; i < 16; i++) { const a = rand(i, seed) * 6.3, r = Math.sqrt(rand(i, seed + 1)) * 0.06, x = X + Math.cos(a) * r, y = 0.215 - r * 0.5 + rand(i, seed + 2) * 0.03, z = Math.sin(a) * r * 0.5;
    list.push([tube([[X, 0.14, 0], [x, y, z]], 0.0022, 3), 0x3f7a3c], [ball(0.016, x, y, z, 1, 0.8, 1, 8), [0xfff4e8, 0xf48ca4, 0xffd04a][i % 3]], [ball(0.006, x, y + 0.012, z + 0.006), 0xe0902a]); }
  });
  return still(u, list, 'vase', { glow: 0.36 });
}
export function glasses(u) {
  const list = [[pillow(0.16, 0.012, 0.07, 0.3).translate(0, 0.072, 0), 0xf6f2ea], [lathe([[0.075, 0.004], [0.072, 0.072], [0.001, 0.07]], 0.45), 0xf0ebe0]];
  const one = (x, y) => [[lathe([[0.001, 0], [0.012, 0.001], [0.0025, 0.006], [0.0025, 0.018], [0.014, 0.03], [0.016, 0.044], [0.013, 0.044], [0.001, 0.028]], 1, 14).translate(x, y, 0), 0xd4ecf8], [ball(0.0035, x - 0.008, y + 0.037, 0.014), 0xffffff]];
  [[-0.036, 0], [0, 0], [0.036, 0], [-0.018, 1], [0.018, 1], [0, 2]].forEach(([x, l]) => list.push(...one(x, 0.078 + l * 0.044)));
  return still(u, list, 'glasses-table', { glow: 0.45, roughness: 0.2 });
}
export const broom = (u) => still(u, [[tube([[0, -0.11, 0], [0, 0.13, 0]], 0.006, 4), 0xc99a54], [lathe([[0.001, -0.11], [0.018, -0.115], [0.045, -0.17], [0.001, -0.172]], 0.5), 0xd8b040], [new THREE.TorusGeometry(0.02, 0.004, 6, 16).rotateX(Math.PI / 2).scale(1, 1, 0.5).translate(0, -0.122, 0), 0xa8302a]], 'broom');
