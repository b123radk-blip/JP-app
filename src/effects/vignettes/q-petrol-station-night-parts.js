// Props for ガソリンスタンド: hills, forecourt, the station roof, three pumps, the hut, the dusty car with its canoe. Unit space (u = 1).
import * as THREE from 'three';
import { still, ball, tube, pillow, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';
const cyl = (r, h, x, y, z, seg = 16) => new THREE.CylinderGeometry(r, r, h, seg).translate(x, y, z);
const face = (r, d, x, y, z, seg = 28) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2).translate(x, y, z);
export const PUMPS = [0.56, 0.8, 1.04], PZ = -0.08;

export function land(u) {
  const list = [];
  const hill = (pts, z, c) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(p[0], p[1])));
    list.push([new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, z), c]);
  };
  hill([[0.38, 0], [0.5, 0.4], [0.72, 0.56], [0.95, 0.34], [1.25, 0.62], [1.55, 0.42], [1.75, 0], [0.38, 0]], -0.62, 0x27386a);
  hill([[0.34, 0], [0.45, 0.22], [0.66, 0.24], [0.95, 0.15], [1.3, 0.3], [1.6, 0.2], [1.75, 0], [0.34, 0]], -0.52, 0x182750);
  return still(u, list, 'hills', { glow: 0.6 });
}
export function ground(u) {
  return still(u, [
    [rbox(1.36, 0.02, 0.5, 0.008, 1).translate(0.92, -0.012, -0.1), 0x171a26],
    [rbox(0.94, 0.012, 0.3, 0.005, 1).translate(0.83, 0.0, -0.08), 0x6f6658],
    [rbox(1.36, 0.008, 0.16, 0.003, 1).translate(0.92, -0.002, 0.24), 0x23242c],
    ...[0.35, 0.6, 0.85, 1.1, 1.35].map((x) => [rbox(0.1, 0.004, 0.012, 0.002, 1).translate(x, 0.004, 0.3), 0x8a8260]),
  ], 'forecourt', { glow: 0.3 });
}
export function station(u) {
  const g = new THREE.Group(); g.name = 'station';
  g.add(still(u, [
    [rbox(1.0, 0.075, 0.3, 0.03, 3).translate(0.8, 0.8, -0.09), 0xd9dde6], [rbox(1.01, 0.018, 0.31, 0.008, 2).translate(0.8, 0.8, -0.09), 0xb92c28],
    ...[0.42, 1.18].flatMap((x) => [[cyl(0.022, 0.76, x, 0.38, -0.14, 24), 0xc8ccd8], [cyl(0.036, 0.03, x, 0.02, -0.14, 24), 0x8a8e9a], [cyl(0.034, 0.02, x, 0.755, -0.14, 24), 0x8a8e9a]]),
  ], 'canopy', { glow: 0.3 }));
  g.add(still(u, [[rbox(0.93, 0.008, 0.26, 0.003, 1).translate(0.8, 0.758, -0.09), 0xfff0cc],
    ...[0.56, 0.8, 1.04].map((x) => [rbox(0.1, 0.01, 0.07, 0.004, 1).translate(x, 0.752, -0.05), 0xfffbe8])], 'ceiling', { glow: 0.95 }));
  return g;
}
export function pumps(u) {
  const list = [], globes = [], dials = [];
  list.push([rbox(0.66, 0.026, 0.1, 0.012, 2).translate(0.8, 0.018, PZ), 0x9a9488]);
  for (const x of PUMPS) {
    list.push([rbox(0.115, 0.3, 0.075, 0.034, 4).translate(x, 0.175, PZ), 0xc22f28], [rbox(0.125, 0.03, 0.085, 0.012, 2).translate(x, 0.04, PZ), 0x7c1d1a],
      [rbox(0.125, 0.026, 0.085, 0.012, 2).translate(x, 0.322, PZ), 0xd9dde6], [rbox(0.075, 0.07, 0.008, 0.003, 1).translate(x, 0.12, PZ + 0.037), 0x8e211d],
      [face(0.043, 0.012, x, 0.245, PZ + 0.04), 0xd0d4dd], [cyl(0.014, 0.035, x, 0.35, PZ), 0xb0b4c0]);
    dials.push([face(0.034, 0.006, x, 0.245, PZ + 0.047), 0xfff6dc]);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; dials.push([ball(0.0032, x + Math.sin(a) * 0.026, 0.245 + Math.cos(a) * 0.026, PZ + 0.051), 0x2a2020]); }
    globes.push([ball(0.047, x, 0.41, PZ), 0xfff1cf]);
    list.push([new THREE.TorusGeometry(0.047, 0.005, 8, 32).rotateY(Math.PI / 2).translate(x, 0.41, PZ), 0xc22f28], [rbox(0.016, 0.04, 0.03, 0.006, 1).translate(x + 0.064, 0.2, PZ), 0x50535c]);
  }
  const g = new THREE.Group(); g.name = 'pumps';
  g.add(still(u, list, 'bodies', { glow: 0.22 }), still(u, globes, 'globes', { glow: 0.95 }), still(u, dials, 'dials', { glow: 0.6 }));
  // the two idle hoses, looped on their hooks
  g.add(still(u, PUMPS.slice(0, 2).flatMap((x) => [
    [tube([[x + 0.056, 0.29, PZ], [x + 0.1, 0.22, PZ + 0.02], [x + 0.09, 0.07, PZ + 0.04], [x + 0.064, 0.09, PZ + 0.04], [x + 0.07, 0.2, PZ + 0.015]], 0.007), 0x15151a],
    [rbox(0.018, 0.045, 0.022, 0.007, 1).translate(x + 0.07, 0.215, PZ + 0.015), 0xb8bcc8],
  ]), 'hoses', { glow: 0.2 }));
  const needle = still(u, [[rbox(0.006, 0.03, 0.004, 0.002, 1).translate(0, 0.012, 0), 0xb0201c], [ball(0.006, 0, 0, 0), 0x2a2020]], 'needle', { glow: 0.5 });
  needle.position.set(PUMPS[2] * u, 0.245 * u, (PZ + 0.056) * u); g.add(needle);
  return { group: g, needle };
}
// the little glass hut, the rack of oil cans and the water bucket
export function hut(u) {
  const g = new THREE.Group(); g.name = 'hut';
  g.add(still(u, [
    [rbox(0.24, 0.1, 0.14, 0.008, 2).translate(1.36, 0.05, -0.2), 0x3f6a72], [rbox(0.28, 0.035, 0.18, 0.014, 2).translate(1.36, 0.42, -0.2), 0xc8ccd8],
    ...[1.248, 1.33, 1.41, 1.472].map((x) => [rbox(0.012, 0.32, 0.012, 0.004, 1).translate(x, 0.25, -0.13), 0xc8ccd8]),
    [rbox(0.23, 0.012, 0.012, 0.004, 1).translate(1.36, 0.26, -0.128), 0xc8ccd8],
  ], 'frame', { glow: 0.22 }));
  g.add(still(u, [[rbox(0.22, 0.3, 0.008, 0.003, 1).translate(1.36, 0.25, -0.25), 0xffc870]], 'warmth', { glow: 0.85 }));
  const cans = [[rbox(0.09, 0.012, 0.05, 0.004, 1).translate(1.34, 0.17, -0.19), 0x6a4026], [cyl(0.008, 0.06, 1.38, 0.2, -0.19), 0x2a2020], [lathe([[0.001, 0.035], [0.02, 0.03], [0.032, 0]]).translate(1.38, 0.225, -0.19), 0x2f6b4a],
    [rbox(0.14, 0.012, 0.06, 0.004, 1).translate(1.31, 0.045, 0.02), 0x8a8e9a], [rbox(0.14, 0.012, 0.06, 0.004, 1).translate(1.31, 0.13, 0.02), 0x8a8e9a],
    ...[1.245, 1.375].map((x) => [rbox(0.01, 0.17, 0.012, 0.004, 1).translate(x, 0.085, 0.02), 0x8a8e9a])];
  for (const [y, n] of [[0.083, 3], [0.168, 3]]) for (let i = 0; i < n; i++) {
    const x = 1.268 + i * 0.043, c = [0xd9a63a, 0x3f7f8a, 0xc22f28][(i + (y > 0.1 ? 1 : 0)) % 3];
    cans.push([cyl(0.018, 0.062, x, y, 0.02), c], [new THREE.TorusGeometry(0.018, 0.0025, 6, 20).rotateX(Math.PI / 2).translate(x, y + 0.031, 0.02), 0xd0d4dd], [cyl(0.005, 0.014, x + 0.008, y + 0.037, 0.02, 8), 0xd0d4dd]);
  }
  cans.push([lathe([[0.001, 0], [0.028, 0.002], [0.037, 0.06], [0.033, 0.058]]).translate(0.475, 0.012, 0.01), 0x9aa4b4], [tube([[0.438, 0.072, 0.01], [0.45, 0.105, 0.01], [0.5, 0.105, 0.01], [0.512, 0.072, 0.01]], 0.0035), 0xd0d4dd]);
  g.add(still(u, cans, 'cans', { glow: 0.22 }));
  return g;
}

// The car faces -x, wheels on y 0, about 0.52 long.
export function car(u) {
  const group = new THREE.Group(); group.name = 'car';
  const prof = (pts, depth, bevel) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(p[0], p[1])));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -depth / 2);
  };
  const body = [
    [prof([[-0.245, 0.055], [-0.252, 0.1], [-0.22, 0.14], [-0.12, 0.158], [0.05, 0.162], [0.2, 0.158], [0.248, 0.12], [0.245, 0.06], [0.1, 0.045], [-0.1, 0.045], [-0.245, 0.055]], 0.14, 0.018), 0x5f97a8],
    [prof([[-0.105, 0.16], [-0.06, 0.245], [0.02, 0.262], [0.13, 0.25], [0.185, 0.16], [-0.105, 0.16]], 0.12, 0.014), 0xd8d2bc],
    [rbox(0.45, 0.016, 0.182, 0.006, 1).translate(0, 0.105, 0), 0xd8d2bc],
    ...[-0.262, 0.262].map((x) => [rbox(0.022, 0.028, 0.18, 0.01, 2).translate(x, 0.066, 0), 0xc3c8d2]),
    ...[-0.155, 0.155].flatMap((x) => [-1, 1].map((s) => [new THREE.TorusGeometry(0.058, 0.01, 8, 28, Math.PI).translate(x, 0.055, s * 0.09), 0x4a7a8a])),
    // roof rack
    ...[-0.04, 0.11].map((x) => [rbox(0.012, 0.012, 0.15, 0.004, 1).translate(x, 0.282, 0), 0x50535c]),
  ];
  group.add(still(u, body, 'body', { glow: 0.2 }));
  group.add(still(u, [
    ...[[[-0.084, 0.172], [-0.05, 0.232], [0.025, 0.238], [0.025, 0.172]], [[0.042, 0.172], [0.042, 0.238], [0.12, 0.234], [0.158, 0.172]]].map((p) => {
      const s = new THREE.Shape(p.map((q) => new THREE.Vector2(q[0], q[1])));
      return [new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.002, bevelSegments: 2 }).translate(0, 0, 0.072), 0x2a3f66];
    }),
  ], 'glass', { glow: 0.4 }));
  const canoe = new THREE.SphereGeometry(1, 40, 16), p = canoe.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = Math.max(0, 1 - x * x) ** 0.35; p.setXYZ(i, x * 0.2, p.getY(i) * 0.028 * k + 0.022 * x ** 4, p.getZ(i) * 0.055 * k); }
  canoe.computeVertexNormals();
  group.add(still(u, [[canoe.translate(0.02, 0.308, 0), 0xb4622c], [tube([[-0.18, 0.328, 0], [-0.13, 0.338, 0], [-0.02, 0.336, 0], [0.09, 0.336, 0], [0.18, 0.34, 0], [0.22, 0.329, 0]], 0.005), 0xe0a860]], 'canoe', { glow: 0.22 }));
  group.add(still(u, [[ball(0.022, -0.255, 0.108, 0.058, 0.5, 1, 1), 0xfff4c8], [ball(0.022, -0.255, 0.108, -0.058, 0.5, 1, 1), 0xfff4c8],
    [ball(0.015, 0.262, 0.11, 0.062, 0.6, 1.2, 1), 0xff3020], [ball(0.015, 0.262, 0.11, -0.062, 0.6, 1.2, 1), 0xff3020], [ball(0.01, 0.16, 0.128, 0.093, 1, 1, 0.4), 0xc3c8d2]], 'lamps', { glow: 0.95 }));
  const wheels = [-0.155, 0.155].map((x) => {
    const w = new THREE.Group(); w.name = 'wheel'; w.position.set(x * u, 0.047 * u, 0);
    w.add(still(u, [-0.085, 0.085].flatMap((z) => [[new THREE.TorusGeometry(0.033, 0.014, 10, 28).translate(0, 0, z), 0x14141a], [face(0.026, 0.016, 0, 0, z), 0xd8d2bc],
      [face(0.01, 0.022, 0, 0, z), 0x8a8e9a], [rbox(0.008, 0.042, 0.02, 0.003, 1).translate(0, 0, z), 0x8a8e9a]]), 'tyre', { glow: 0.2 }));
    group.add(w); return w;
  });
  return { group, wheels };
}

// a kitchen chair, its seat at height h; feet at y 0
export const chair = (u, h) => still(u, [
  [rbox(0.13, 0.018, 0.12, 0.007, 2).translate(0, h - 0.009, 0), 0x8a5a34],
  ...[-0.052, 0.052].flatMap((x) => [[cyl(0.008, h, x, h / 2, 0.047, 10), 0x6a4026], [cyl(0.008, h + 0.17, x, (h + 0.17) / 2, -0.055, 10), 0x6a4026]]),
  [rbox(0.125, 0.035, 0.014, 0.006, 1).translate(0, h + 0.145, -0.055), 0x8a5a34], [rbox(0.125, 0.025, 0.012, 0.005, 1).translate(0, h + 0.08, -0.055), 0x8a5a34],
], 'chair', { glow: 0.18 });
export const harmonica = (u) => still(u, [[rbox(0.13, 0.038, 0.035, 0.008, 2), 0xd8dce6], [rbox(0.11, 0.012, 0.038, 0.003, 1), 0x2a2020]], 'harmonica', { glow: 0.35 });
export const nozzle = (u) => still(u, [
  [rbox(0.035, 0.05, 0.026, 0.01, 2).translate(0.022, 0, 0), 0xc3c8d2], [tube([[0.015, 0.012, 0], [-0.025, 0.016, 0], [-0.048, 0.0, 0]], 0.0095), 0xc9a24a],
], 'nozzle', { glow: 0.35 });
export const squeegee = (u) => still(u, [[cyl(0.008, 0.09, 0, 0.045, 0, 8), 0xd9a63a], [rbox(0.02, 0.022, 0.09, 0.006, 1).translate(0, 0, 0), 0x2a2a30]], 'squeegee', { glow: 0.3 });
