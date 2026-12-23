// する: the round room and the man's many jobs. All geometry in unit space (u = 1).
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const R = 0.7, CX = 0.82, CZ = 0.35;            // the round wall: radius and centre
export const TILT = 0.17;
const at = (a, y, r = R) => [CX + r * Math.sin(a), y, CZ - r * Math.cos(a)];
const band = (r, y, h, a0, a1) => new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI - a1, a1 - a0).translate(CX, y, CZ);

export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const wall = still(u, [[band(R, 0.47, 0.94, -0.86, 0.86), 0x2f6f73]], 'wall', { glow: 0.2 });
  wall.material.side = THREE.DoubleSide; g.add(wall);
  const trim = [[band(R - 0.004, 0.2, 0.025, -0.86, 0.86), 0xd9a25a], [tube(Array.from({ length: 15 }, (_, i) => at(-0.86 + i * 0.1229, 0.945)), 0.022, 60), 0xd9a25a]];
  for (const a of [-0.86, 0.86]) trim.push([G.capsule(0.022, 0.92, ...at(a, 0.47)), 0xd9a25a]);
  // a little shelf for the kettle
  trim.push([pillow(0.19, 0.022, 0.12, 0.25).translate(0.47, 0.6, -0.17), 0x9a6436]);
  for (const x of [0.42, 0.52]) trim.push([tube([[x, 0.595, -0.14], [x, 0.555, -0.19], [x, 0.53, -0.22]], 0.008, 8), 0x9a6436]);
  const t = still(u, trim, 'trim'); t.material.side = THREE.DoubleSide; g.add(t);
  // the floor: a round stage, leaning toward the viewer
  const floor = new THREE.Group(); floor.name = 'floor'; floor.position.set(CX * u, 0, 0); floor.rotation.x = TILT;
  const fl = [[G.cyl(0.6, 0.6, 0.03, 0, -0.017, 0, 0, 0, 0, 64).scale(1, 1, 0.62), 0xb8783f], [G.cyl(0.62, 0.64, 0.035, 0, -0.048, 0, 0, 0, 0, 64).scale(1, 1, 0.62), 0x6b3f24]];
  for (const r of [0.2, 0.4]) fl.push([ring(r, 0.004, 0, -0.002, 0, 0.62), 0x8f5a2e]);
  floor.add(still(u, fl, 'boards', { glow: 0.2 })); g.add(floor);
  return g;
}

export function kettle(u) {
  return still(u, [[lathe([[0, 0], [0.055, 0.004], [0.062, 0.035], [0.045, 0.078], [0.018, 0.092], [0, 0.093]]), 0xd8483c],
    [ball(0.012, 0, 0.1, 0), 0x2a2224], [tube([[-0.04, 0.07, 0], [-0.03, 0.13, 0], [0.03, 0.13, 0], [0.04, 0.07, 0]], 0.008, 20), 0x2a2224],
    [tube([[0.045, 0.035, 0], [0.078, 0.06, 0], [0.092, 0.092, 0]], 0.011, 10), 0xd8483c]], 'kettle');
}

export function stove(u) {                                // origin on the floor; the pot's rim is at y 0.315
  const l = [[pillow(0.19, 0.045, 0.15, 0.25).translate(0, 0.17, 0), 0x2b2a30], [G.cyl(0.05, 0.05, 0.012, 0, 0.198, 0), 0xff8a3c]];
  for (const x of [-0.072, 0.072]) for (const z of [-0.052, 0.052]) l.push([G.capsule(0.012, 0.15, x, 0.08, z), 0x2b2a30]);
  l.push([lathe([[0, 0.205], [0.07, 0.207], [0.082, 0.23], [0.083, 0.31], [0.092, 0.315], [0.09, 0.322], [0.074, 0.316], [0.072, 0.29], [0, 0.29]]), 0x3f7fc4],
    [G.cyl(0.073, 0.073, 0.006, 0, 0.297, 0), 0xe8862c]);
  for (const s of [-1, 1]) l.push([tube([[s * 0.08, 0.292, 0], [s * 0.115, 0.285, 0], [s * 0.08, 0.265, 0]], 0.009, 12), 0x3f7fc4]);
  return still(u, l, 'stove');
}

export function spoon(u) {                                // origin in the hand, the bowl 0.13 below
  return still(u, [[G.capsule(0.009, 0.15, 0, -0.045, 0), 0xc99456], [ball(0.024, 0, -0.128, 0, 0.8, 1.2, 0.5), 0xc99456], [ball(0.013, 0, 0.04, 0), 0xc99456]], 'spoon');
}

export function board(u) {                                // the ironing board: top at y 0.335
  const l = [[pillow(0.34, 0.035, 0.12, 0.45).translate(0, 0.317, 0), 0xf1ead8], [pillow(0.2, 0.012, 0.11, 0.3).translate(0.02, 0.338, 0.004), 0xe2607a]];
  for (const s of [-1, 1]) l.push([tube([[s * 0.11, 0.305, 0], [-s * 0.08, 0.01, 0]], 0.01, 4), 0x8d949c], [G.capsule(0.01, 0.07, -s * 0.085, 0.01, 0, Math.PI / 2), 0x55565e]);
  return still(u, l, 'ironing-board');
}

export function iron(u) {                                 // origin on its sole; the handle is at y 0.062
  const s = new THREE.Shape(); s.moveTo(-0.065, -0.04); s.lineTo(0.015, -0.04); s.quadraticCurveTo(0.06, -0.03, 0.08, 0); s.quadraticCurveTo(0.06, 0.03, 0.015, 0.04); s.lineTo(-0.065, 0.04); s.closePath();
  const slab = (d, y) => G.slab(s, d, 0.006).rotateX(-Math.PI / 2).translate(0, y, 0);
  return still(u, [[slab(0.008, 0.008), 0xc9d2da], [slab(0.02, 0.027).scale(0.93, 1, 0.9), 0x2e9e8f],
    [tube([[-0.05, 0.035, 0], [-0.045, 0.068, 0], [0.02, 0.07, 0], [0.04, 0.036, 0]], 0.012, 20), 0x26333a]], 'iron');
}

export function cradle(u) {                               // rocks about its origin (the floor)
  const wood = 0xa86a36, l = [];
  for (const x of [-0.085, 0.085]) l.push([tube([[x, 0.035, -0.09], [x, 0.004, 0], [x, 0.035, 0.09]], 0.012, 20), wood]);
  l.push([pillow(0.21, 0.025, 0.12, 0.25).translate(0, 0.035, 0), wood]);
  for (const z of [-0.064, 0.064]) l.push([pillow(0.22, 0.07, 0.016, 0.3).translate(0, 0.075, z), wood]);
  for (const s of [-1, 1]) l.push([pillow(0.018, s < 0 ? 0.13 : 0.09, 0.14, 0.3).translate(s * 0.11, s < 0 ? 0.105 : 0.085, 0), wood]);
  l.push([ball(0.05, 0.025, 0.09, 0, 1.6, 0.6, 1), 0xf4d36a], [ball(0.033, -0.062, 0.122, 0), 0xf6c3a0], [ball(0.036, -0.068, 0.132, -0.008, 1, 0.9, 1), 0x6a4026]);
  for (const z of [-0.012, 0.012]) l.push([ball(0.004, -0.052, 0.128, 0.027 + z * 0.1 ), 0x2a1c18]);
  return still(u, l, 'cradle');
}

export function plant(u) {                                // origin on the floor
  const l = [[G.cyl(0.075, 0.075, 0.018, 0, 0.105, 0), 0x9a6436], [G.cyl(0.018, 0.026, 0.1, 0, 0.05, 0), 0x9a6436], [lathe([[0, 0.114], [0.045, 0.115], [0.06, 0.19], [0.07, 0.195], [0.068, 0.205], [0.052, 0.198], [0, 0.198]]), 0xc8663c]];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.02 + (i % 3) * 0.018, y = 0.25 + (i % 4) * 0.022; l.push([ball(0.028, Math.cos(a) * r, y, Math.sin(a) * r, 1, 0.55, 0.8), i % 2 ? 0x4fa84a : 0x7cc24e], [tube([[0, 0.19, 0], [Math.cos(a) * r, y, Math.sin(a) * r]], 0.004, 3), 0x3d7a34]); }
  for (const [x, y] of [[-0.02, 0.33], [0.035, 0.3]]) l.push([ball(0.019, x, y, 0.02), 0xf4a0b8], [ball(0.008, x, y, 0.038), 0xffd454]);
  return still(u, l, 'plant');
}

export function can(u) {                                  // origin at the top of its handle; the spout points to -x
  return still(u, [[G.cyl(0.043, 0.048, 0.085, 0, -0.085, 0), 0xf0b632], [tube([[-0.038, -0.105, 0], [-0.09, -0.07, 0], [-0.135, -0.045, 0]], 0.01, 10), 0xf0b632],
    [G.cyl(0.022, 0.011, 0.025, -0.143, -0.04, 0, 0, 0, 0.9), 0xd99a1c], [tube([[-0.03, -0.045, 0], [-0.015, -0.002, 0], [0.02, -0.002, 0], [0.038, -0.047, 0]], 0.007, 20), 0xd99a1c]], 'can');
}

export function plate(u, k) {
  return still(u, [[lathe([[0, 0], [0.05, 0.001], [0.092, 0.015], [0.095, 0.022], [0.088, 0.024], [0.05, 0.01], [0, 0.01]]), 0xf7f3ea], [ring(0.092, 0.004, 0, 0.022, 0), k % 2 ? 0x3f7fc4 : 0xd8483c]], 'plate');
}

export function apron(u) {                                // in the torso's space (from the hips)
  const c = (r, h, y, a) => new THREE.CylinderGeometry(r, r * 1.08, h, 28, 1, true, -a, a * 2).scale(1, 1, 0.9).translate(0, y, 0);
  const m = still(u, [[c(0.106, 0.14, -0.015, 1.15), 0xf4ead4], [c(0.107, 0.1, 0.1, 0.62), 0xf4ead4], [ring(0.106, 0.009, 0, 0.05, 0, 0.87), 0xd8733c],
    [pillow(0.07, 0.045, 0.012, 0.4).translate(0, -0.02, 0.099), 0xd8733c],
    [tube([[-0.058, 0.148, 0.078], [-0.046, 0.215, 0.05], [-0.03, 0.245, 0.03]], 0.007, 10), 0xd8733c], [tube([[0.058, 0.148, 0.078], [0.046, 0.215, 0.05], [0.03, 0.245, 0.03]], 0.007, 10), 0xd8733c]], 'apron');
  m.material.side = THREE.DoubleSide; return m;
}

export function brush(u) {                                // the handle runs along +x from the grip, 1 long (scale x); the head is separate
  const g = new THREE.Group(); g.name = 'brush';
  const stick = still(u, [[G.cyl(0.011, 0.011, 1, 0.5, 0, 0, 0, 0, Math.PI / 2, 12), 0xd9a25a]], 'handle'); g.add(stick);
  const head = still(u, [[G.cyl(0.02, 0.02, 0.03, -0.035, 0, 0, 0, 0, Math.PI / 2), 0xb9c0c8], [ball(0.03, 0.005, 0, 0, 1.35, 0.95, 0.75), 0xff6d4a]], 'bristles'); g.add(head);
  return { g, stick, head };
}

// three broad strokes of fresh paint on the wall; each grows upward
export function paint(u) {
  return [0, 1, 2].map((i) => {
    const a = 0.34 + i * 0.105, h = 0.26, r = R - 0.008 - i * 0.001;
    const s = new THREE.Shape(), w = 0.04; s.absarc(0, h / 2 - w, w, 0, Math.PI); s.absarc(0, -h / 2 + w, w, Math.PI, Math.PI * 2); s.closePath();
    const m = still(u, [[new THREE.ShapeGeometry(s, 12).translate(0, h / 2, 0), 0xff6d4a]], 'paint', { glow: 0.45 });
    const p = at(a, 0.62, r); m.position.set(p[0] * u, p[1] * u, p[2] * u); m.rotation.y = -a; m.material.side = THREE.DoubleSide; return m;
  });
}
