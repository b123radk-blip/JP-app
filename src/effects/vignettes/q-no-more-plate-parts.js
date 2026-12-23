// Props for いいえ: the dining table with its cloth, the chair, the tower of emptied plates, grandmother's heaped plate, the
// full guest's waistcoat and napkin, her apron, a big open hand, the wall and the lamp. Unit space (u = 1) unless said.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, pillow, sheet } from './toy-people-kit.js';
import { mat, rbox, solid, glow, steam } from './scene-kit.js';

export const LEAN = 0.26;
export const topY = (z) => 0.315 - (z - 0.1) * LEAN;                 // the table top leans toward the viewer
export const floorY = (z) => (0.32 - z) * 0.18;

export function makeTable(u) {
  const g = new THREE.Group(); g.name = 'dining-table';
  const tilt = (geo, y, z) => geo.rotateX(LEAN).translate(0.96, y, z);
  g.add(solid(u, mat.cloth(u, 0xe9dfca), 'cloth', tilt(rbox(0.88, 0.028, 0.32, 0.012), topY(0.11) - 0.014, 0.11),
    rbox(0.88, 0.062, 0.014, 0.006).translate(0.96, topY(0.27) - 0.04, 0.267)));
  g.add(still(u, [[rbox(0.882, 0.012, 0.004, 0.001).translate(0.96, topY(0.27) - 0.052, 0.276), 0xa4343a]], 'hem'));
  g.add(solid(u, mat.wood(u, 0x6a3f24, { along: 'y' }), 'table-legs', ...[[0.57, 0.23], [1.35, 0.23], [0.57, -0.02], [1.35, -0.02]].map(([x, z]) => {
    const top = topY(z) - 0.04, bot = floorY(z); return G.lathe([[0.001, 0], [0.026, 0.004], [0.018, 0.04], [0.03, top - bot - 0.05], [0.03, top - bot]], x, bot, z);
  })));
  return g;
}
export function makeChair(u, x, z) {
  const wood = mat.wood(u, 0x70421f, { along: 'y' }), g = new THREE.Group(); g.name = 'chair';
  g.add(solid(u, wood, 'chair-back', ...[-1, 1].map((s) => G.capsule(0.022, 0.58, x + s * 0.2, 0.37, z, -s * 0.03)), ...[-1, 1].map((s) => ball(0.03, x + s * 0.21, 0.68, z)),
    rbox(0.42, 0.075, 0.028, 0.012).translate(x, 0.615, z), rbox(0.4, 0.036, 0.022, 0.008).translate(x, 0.51, z), rbox(0.075, 0.24, 0.018, 0.008).translate(x, 0.39, z)));
  return g;
}

const plateGeo = (r = 0.095) => G.lathe([[0.001, 0], [r * 0.58, 0.001], [r * 0.72, 0.006], [r, 0.019], [r * 1.01, 0.025], [r * 0.86, 0.019], [r * 0.62, 0.01], [0.001, 0.009]], 0, 0, 0);
const rimGeo = (r = 0.095) => new THREE.TorusGeometry(r * 0.92, 0.0032, 6, 40).rotateX(Math.PI / 2).translate(0, 0.022, 0);
// six emptied plates: crumbs, a smear of sauce, a fork on top
export function makeTower(u) {
  const list = [];
  for (let i = 0; i < 6; i++) { const dx = [0, 0.008, -0.006, 0.01, -0.004, 0.006][i], y = i * 0.031; list.push([plateGeo().translate(dx, y, 0), 0xf6f2ea], [rimGeo().translate(dx, y, 0), 0x3d6ea6]); }
  const y = 5 * 0.031;
  list.push([ball(0.03, -0.018, y + 0.011, 0.015, 1.3, 0.12, 0.8), 0x9a5a28], [ball(0.008, 0.03, y + 0.014, 0.02), 0xc98a3a], [ball(0.006, 0.01, y + 0.013, -0.03), 0x5f9a3a],
    [tube([[-0.02, y + 0.03, 0.0], [0.04, y + 0.028, 0.02], [0.13, y + 0.036, 0.05]], 0.0065), 0xc4c8d0], ...[-1, 0, 1].map((k) => [tube([[-0.02, y + 0.03, k * 0.01], [-0.065, y + 0.022, k * 0.012 - 0.014]], 0.0038), 0xc4c8d0]));
  const m = still(u, list, 'tower', { glow: 0.3, roughness: 0.35 }); return m;
}
const chunk = (x, y, z, s, c = 0xb86a24) => [[ball(s, x, y, z, 1.15, 0.9, 1), c], [ball(s * 0.55, x + s * 0.5, y + s * 0.35, z + s * 0.35), c], [ball(s * 0.5, x - s * 0.55, y + s * 0.2, z + s * 0.3), 0xd08830]];
const broccoli = (x, y, z) => [[G.cyl(0.008, 0.011, 0.025, x, y - 0.014, z, 0, 0, 0, 8), 0x8fbf5a], ...[[0, 0.006, 0], [-0.016, -0.002, 0.004], [0.016, -0.002, 0.002], [0, 0, 0.016]].map(([a, b, c]) => [ball(0.017, x + a, y + b, z + c), 0x3e8a36])];
const tomato = (x, y, z) => [[ball(0.022, x, y, z), 0xd8382a], [ball(0.008, x, y + 0.021, z, 1.4, 0.4, 1.4), 0x3c7a2c]];
// her plate: a mountain already; `more` is the second mountain that goes on top
export function makeHeap(u) {
  const g = new THREE.Group(); g.name = 'heap';
  const base = still(u, [[plateGeo(0.135), 0xf6f2ea], [rimGeo(0.135), 0xa4343a], [G.dome(0.1, 0.085, 0, 0.012, 0), 0xfbf6e8],
    ...chunk(-0.068, 0.048, 0.04, 0.032), ...chunk(0.02, 0.05, 0.075, 0.032), ...chunk(0.07, 0.047, 0.02, 0.029), ...chunk(-0.028, 0.092, 0.025, 0.03), ...broccoli(0.072, 0.083, 0.045), ...broccoli(-0.08, 0.072, -0.01),
    ...tomato(-0.012, 0.038, 0.096), ...tomato(0.04, 0.098, 0.0), [G.capsule(0.015, 0.07, 0.03, 0.085, 0.048, 1.15), 0xb8452c]], 'heap-base', { glow: 0.3, roughness: 0.55 });
  const more = new THREE.Group(); more.name = 'more'; more.position.y = 0.092 * u;
  more.add(still(u, [[G.dome(0.064, 0.062, 0, 0, 0), 0xfbf6e8], ...chunk(-0.033, 0.035, 0.03, 0.03), ...chunk(0.026, 0.055, 0.02, 0.028), ...chunk(-0.004, 0.078, 0.0, 0.028), ...broccoli(0.048, 0.024, 0.036), ...broccoli(-0.04, 0.07, -0.01),
    ...tomato(0.012, 0.108, 0.012), [G.capsule(0.009, 0.055, 0.052, 0.075, 0, -0.75), 0xf4ead2], [pillow(0.06, 0.05, 0.05, 0.85).rotateZ(0.6).translate(0.03, 0.046, -0.006), 0xa8581c]], 'heap-more', { glow: 0.3, roughness: 0.55 }));
  const st = steam(u, { w: 0.2, h: 0.2, n: 2 }); st.position.y = 0.17 * u; g.add(base, more, st);
  return { group: g, more, st };
}

// the guest's round front, in the guest's own units, from the hips up
const BELLY = { y: 0.095, z: 0.035, a: 0.156, b: 0.138, c: 0.128 };
const onBelly = (x, y) => BELLY.z + BELLY.c * Math.sqrt(Math.max(0.04, 1 - (x / BELLY.a) ** 2 - ((y - BELLY.y) / BELLY.b) ** 2));
export function makeWaistcoat(U) {
  const g = new THREE.Group(); g.name = 'waistcoat';
  const list = [[new THREE.SphereGeometry(1, 40, 28).scale(BELLY.a, BELLY.b, BELLY.c).translate(0, BELLY.y, BELLY.z), 0x7d2f3e],
    ...[0.03, 0.075, 0.12].map((y) => [ball(0.011, 0, y, onBelly(0, y) + 0.002, 1, 1, 0.6), 0xe0b050]),
    [tube([[0, 0.0, onBelly(0, 0.0) - 0.004], [0, 0.06, onBelly(0, 0.06)], [0, 0.14, onBelly(0, 0.14)]], 0.0028), 0x511c28]];
  g.add(still(U, list, 'front', { glow: 0.3 }));
  // the napkin tucked in at the neck, lying on the chest and belly
  const nap = sheet(14, 14, (s, t) => {
    const y = 0.262 - t * 0.13, w = 0.082 * (1 - t * 0.85) + 0.006, x = (s - 0.5) * 2 * w, k = Math.min(1, t * 3);
    return [x, y, (1 - k) * 0.082 + k * (onBelly(x, Math.min(y, 0.2)) + 0.012) + 0.004 * Math.sin(s * 19) * t];
  });
  g.add(still(U, [[nap, 0xfdfaf2]], 'napkin', { glow: 0.42 }));
  g.children[1].material.side = THREE.DoubleSide;
  return g;
}
export function makeApron(U) {
  const front = (x, y) => { const r = 0.106 + Math.max(0, 0.3 - y) * 0.27; return Math.sqrt(Math.max(0, r * r - x * x)) * 0.92 + 0.012; };
  const skirt = sheet(16, 14, (s, t) => { const y = 0.315 - t * 0.175, x = (s - 0.5) * (0.17 + t * 0.07); return [x, y, front(x, y)]; });
  const g = new THREE.Group(); g.name = 'apron';
  g.add(still(U, [[skirt, 0xfbf5e6], [tube([-1, -0.5, 0, 0.5, 1].map((s) => [s * 0.088, 0.318, front(s * 0.088, 0.318) + 0.002]), 0.008), 0xd9694a],
    [rbox(0.06, 0.04, 0.008, 0.003).translate(0, 0.22, front(0, 0.22) + 0.004), 0xe9dcc4]], 'apron-cloth', { glow: 0.4 }));
  g.children[0].material.side = THREE.DoubleSide;
  return g;
}
// a flat open hand, fingers up, palm toward +z: big, so that the waving reads
export function makeHand(U, skin, side) {
  const list = [[pillow(0.078, 0.076, 0.038, 0.6).translate(0, 0.004, 0), skin],
    ...[-1.5, -0.5, 0.5, 1.5].map((i) => [G.capsule(0.0098, 0.042 - Math.abs(i) * 0.006, i * 0.0205, 0.062 - Math.abs(i) * 0.005, 0, -i * 0.045), skin]),
    [G.capsule(0.0115, 0.036, side * 0.047, 0.012, 0.006, -side * 0.75), skin]];
  const m = still(U, list, 'open-hand', { glow: 0.34 }); m.userData.flies = true; return m;
}

export function makeRoom(u) {
  const g = new THREE.Group(); g.name = 'dining-room';
  g.add(solid(u, mat.plaster(u, 0x5f7580), 'wall', rbox(1.16, 0.98, 0.02, 0.008).translate(0.93, floorY(-0.42) + 0.49, -0.43)));
  g.add(solid(u, mat.wood(u, 0x8a5c38, { along: 'y' }), 'panel', rbox(1.16, 0.035, 0.03, 0.006).translate(0.93, 0.47, -0.41), ...Array.from({ length: 10 }, (_, i) => rbox(0.112, 0.34, 0.016, 0.004).translate(0.408 + i * 0.116, 0.29, -0.415))));
  const boards = [];
  for (let i = 0; i < 6; i++) { const z = -0.39 + i * 0.125; boards.push([rbox(1.22, 0.02, 0.121, 0.004).rotateX(Math.atan(0.18)).translate(0.83, floorY(z) - 0.012, z), i % 2 ? 0x9a6a42 : 0x86582f]); }
  g.add(still(u, boards, 'floor', { glow: 0.2 }));
  g.add(still(u, [[G.cyl(0.004, 0.004, 0.3, 0.8, 1.36, -0.3, 0, 0, 0, 6), 0x2c2622], [G.lathe([[0.13, 0], [0.122, 0.028], [0.08, 0.08], [0.03, 0.102], [0.001, 0.108]], 0.8, 1.11, -0.3), 0xd9603a],
    [new THREE.TorusGeometry(0.13, 0.006, 6, 40).rotateX(Math.PI / 2).translate(0.8, 1.11, -0.3), 0xf5d9a8], [ball(0.036, 0.8, 1.115, -0.3), 0xfff0c0],
    [rbox(0.2, 0.17, 0.02, 0.006).translate(1.3, 0.8, -0.41), 0xc79a56], [rbox(0.16, 0.13, 0.008, 0.002).translate(1.3, 0.8, -0.396), 0xbcdcea], [ball(0.07, 1.3, 0.75, -0.394, 1.1, 0.6, 0.05), 0x6a9a5c], [ball(0.02, 1.34, 0.835, -0.39, 1, 1, 0.1), 0xf6c04a]], 'lamp-picture', { glow: 0.4, roughness: 0.45 }));
  const gl = glow(u, { color: 0xffb860, w: 0.8, h: 0.7 }); gl.position.set(0.8 * u, 1.02 * u, -0.29 * u); g.add(gl);
  return { group: g, lampGlow: gl };
}
