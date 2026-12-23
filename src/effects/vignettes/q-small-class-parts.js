// Props for q-small-class: a sunny classroom. Floor, wall with windows and a wordless map, a green board with chalk
// drawings, desks and chairs (all in one mesh per material), open books, the teacher's desk with globe and vase. Unit space.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const SLOPE = 0.42, floorY = (z) => 0.148 - SLOPE * z, WALL = -0.42;
export const DESK = { y: 0.318, z: 0.175 };                 // in a student's own units (the toy's u)

export function floor() {
  const g = new THREE.Group(); g.name = 'floor';
  const boards = [];
  for (let i = 0; i < 9; i++) boards.push([rbox(1.3, 0.02, 0.083, 0.003, 1).translate(0.8, -0.01, -0.373 + i * 0.084), [0xb8824c, 0xc08a52, 0xae7844][i % 3]]);
  const plane = still(1, boards, 'floorboards', { glow: 0.22, roughness: 0.6 });
  plane.rotation.x = Math.atan(SLOPE); plane.scale.z = Math.hypot(1, SLOPE); plane.position.y = floorY(0); g.add(plane);
  return g;
}

const BOARD = { x: 1.105, y: 0.665, w: 0.58, h: 0.42 };
export const FISH = { x: 0.995, y: 0.675, z: WALL + 0.045 };
const chalk = (pts, r = 0.0055) => tube(pts.map(([x, y]) => [x, y, FISH.z]), r, Math.max(12, pts.length * 8));
export function wall() {
  const g = new THREE.Group(); g.name = 'wall';
  g.add(solid(1, mat.plaster(1, 0xf0dfb8, { light: 0.22 }), 'plaster', rbox(1.3, 0.85, 0.03, 0.006).translate(0.8, 0.595, WALL - 0.015)));
  const wood = mat.wood(1, 0x9a6434, { along: 'x', light: 0.2 });
  const { x, y, w, h } = BOARD;
  g.add(solid(1, wood, 'trim', rbox(w + 0.045, 0.028, 0.025, 0.007).translate(x, y + h / 2 + 0.008, WALL + 0.012), rbox(w + 0.045, 0.035, 0.055, 0.008).translate(x, y - h / 2 - 0.008, WALL + 0.025),
    ...[-1, 1].map((s) => rbox(0.028, h, 0.025, 0.007).translate(x + s * (w / 2 + 0.008), y, WALL + 0.012)),
    ...[0.31, 0.545].flatMap((wx) => [rbox(0.21, 0.022, 0.03, 0.006).translate(wx, 0.76, WALL + 0.01), rbox(0.23, 0.028, 0.05, 0.007).translate(wx, 0.42, WALL + 0.02), ...[-0.1, 0, 0.1].map((d) => rbox(0.012, 0.33, 0.022, 0.004).translate(wx + d, 0.59, WALL + 0.012))]),
    rbox(0.138, 0.012, 0.02, 0.004).translate(0.737, 0.685, WALL + 0.012), rbox(0.138, 0.012, 0.02, 0.004).translate(0.737, 0.575, WALL + 0.012)));
  g.add(still(1, [[rbox(w, h, 0.014, 0.004).translate(x, y, WALL + 0.004), 0x2c5e46]], 'board', { glow: 0.3, roughness: 0.95 }));
  const views = [], map = [[rbox(0.13, 0.1, 0.008, 0.002).translate(0.737, 0.63, WALL + 0.006), 0x8cc0dc]];
  [0.31, 0.545].forEach((wx, i) => {
    views.push([rbox(0.2, 0.33, 0.006, 0.002).translate(wx, 0.59, WALL + 0.002), 0x9fd8f6]);
    [[-0.05, 0.52, 0.055], [0.015, 0.56, 0.062], [0.06, 0.5, 0.048], [-0.02, 0.47, 0.05]].forEach(([dx, ty, r], k) => views.push([ball(r, wx + dx * (i ? -1 : 1), ty, WALL + 0.004, 0.95, 1, 0.1), [0x4f9a48, 0x66b054, 0x458a42, 0x58a44c][k]]));
  });
  [[-0.035, 0.012, 0.022, 1.1], [-0.02, -0.018, 0.016, 0.8], [0.022, 0.008, 0.03, 1.3], [0.04, -0.022, 0.012, 1.2], [0.005, 0.025, 0.012, 1]].forEach(([dx, dy, r, sx]) => map.push([ball(r, 0.737 + dx, 0.63 + dy, WALL + 0.011, sx, 0.8, 0.12), 0xc8b868]));
  g.add(still(1, views, 'window-view', { glow: 0.55 }), still(1, map, 'map', { glow: 0.3 }));
  // chalk: the sun and the triangle are there already, and the fish but for the back of its tail
  const sun = [chalk(Array.from({ length: 17 }, (_, i) => [0.875 + Math.cos(i / 16 * Math.PI * 2) * 0.033, 0.808 + Math.sin(i / 16 * Math.PI * 2) * 0.033]))];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; sun.push(chalk([[0.875 + Math.cos(a) * 0.046, 0.808 + Math.sin(a) * 0.046], [0.875 + Math.cos(a) * 0.066, 0.808 + Math.sin(a) * 0.066]])); }
  const F = FISH, body = [1, -1].map((s) => chalk([[-0.11, 0], [-0.07, s * 0.043], [-0.015, s * 0.058], [0.035, s * 0.033], [0.064, 0]].map(([a, b]) => [F.x + a, F.y + b])));
  g.add(still(1, [...sun, chalk([[1.03, 0.765], [1.09, 0.85], [1.15, 0.765], [1.03, 0.765]].flatMap((p, i, all) => i < 3 ? [p, [(p[0] + all[i + 1][0]) / 2, (p[1] + all[i + 1][1]) / 2]] : [p]), 0.005), ...body,
    chalk([[F.x + 0.064, 0 + F.y], [F.x + 0.115, F.y + 0.048]]), chalk([[F.x + 0.064, F.y], [F.x + 0.115, F.y - 0.048]]), ball(0.008, F.x - 0.065, F.y + 0.008, F.z)].map((c) => [c, 0xf4f4e8]), 'chalk-drawings', { glow: 0.7 }));
  return g;
}
// the fish's last line, drawn from top to bottom by drawRange
export function lastLine() {
  const F = FISH, m = new THREE.Mesh(chalk([[F.x + 0.115, F.y + 0.048], [F.x + 0.11, F.y + 0.016], [F.x + 0.11, F.y - 0.016], [F.x + 0.115, F.y - 0.048]], 0.0058), new THREE.MeshBasicMaterial({ color: 0xf4f4e8, transparent: true }));
  m.name = 'chalk-last-line'; return m;
}

// stations: [{ x, z, yaw, s }] : a desk and a chair each, merged
export function furniture(stations) {
  const g = new THREE.Group(); g.name = 'furniture';
  const wood = [], iron = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (const st of stations) {
    m.compose(new THREE.Vector3(st.x, floorY(st.z), st.z), q.setFromAxisAngle(Y, st.yaw), new THREE.Vector3(st.s, st.s, st.s));
    const add = (list, geo) => list.push(geo.applyMatrix4(m));
    add(wood, rbox(0.29, 0.022, 0.15, 0.008, 2).translate(0, DESK.y - 0.011, DESK.z));
    add(wood, rbox(0.26, 0.05, 0.012, 0.004, 1).translate(0, DESK.y - 0.05, DESK.z + 0.06));
    add(wood, rbox(0.18, 0.022, 0.14, 0.008, 1).translate(0, 0.19, -0.015));
    add(wood, rbox(0.18, 0.07, 0.018, 0.008, 1).translate(0, 0.3, -0.095));
    for (const sx of [-1, 1]) {
      add(iron, G.cyl(0.011, 0.011, 0.36, sx * 0.118, DESK.y - 0.195, DESK.z, 0, 0, 0, 10));
      add(iron, rbox(0.022, 0.016, 0.14, 0.006, 1).translate(sx * 0.118, -0.012, DESK.z));
      add(iron, G.cyl(0.0085, 0.0085, 0.25, sx * 0.07, 0.065, 0.04, 0, 0, 0, 8));
      add(iron, G.cyl(0.0085, 0.0085, 0.4, sx * 0.07, 0.14, -0.095, 0, 0, 0, 8));
    }
  }
  g.add(solid(1, mat.wood(1, 0xd8a05c, { along: 'x', light: 0.2 }), 'desk-wood', ...wood), solid(1, mat.metal(0x5a6470), 'desk-iron', ...iron));
  return g;
}

export function book(cover) {
  const list = [];
  for (const s of [-1, 1]) {
    list.push([rbox(0.072, 0.007, 0.096, 0.003, 1).rotateZ(s * 0.14).translate(s * 0.036, 0.006, 0), cover], [rbox(0.064, 0.007, 0.086, 0.003, 1).rotateZ(s * 0.14).translate(s * 0.034, 0.012, 0), 0xfff8e8]);
    for (let i = 0; i < 4; i++) list.push([rbox(0.04 + 0.01 * rand(i, s + 2), 0.002, 0.004, 0.001, 1).rotateZ(s * 0.14).translate(s * 0.035, 0.0165, -0.027 + i * 0.018), 0x9a98a0]);
  }
  return still(1, list, 'book', { glow: 0.3 });
}

export function teacherDesk() {
  const g = new THREE.Group(); g.name = 'teacher-desk';
  g.add(solid(1, mat.wood(1, 0x8a5028, { along: 'x', light: 0.18 }), 'tdesk', rbox(0.235, 0.022, 0.14, 0.007).translate(0, 0.179, 0), rbox(0.205, 0.15, 0.11, 0.008).translate(0, 0.095, 0),
    ...[-0.09, 0.09].map((x) => rbox(0.022, 0.035, 0.1, 0.004).translate(x, 0.008, 0))));
  const globe = [[ball(0.046, -0.05, 0.268, 0), 0x3a7ec8], [lathe([[0, 0], [0.032, 0], [0.026, 0.01], [0.006, 0.014], [0.006, 0.03], [0, 0.03]]).translate(-0.05, 0.19, 0), 0xc8a050],
    [G.torus(0.054, 0.0035, Math.PI * 1.25, 0, 0, 0).rotateZ(-2.1).translate(-0.05, 0.268, 0), 0xc8a050]];
  [[-0.012, 0.018, 0.03, 0.019], [0.02, -0.004, 0.038, 0.015], [-0.022, -0.018, 0.035, 0.014]].forEach(([x, y, z, r]) => globe.push([ball(r, -0.05 + x, 0.268 + y, z, 1, 0.8, 0.45), 0x5aa850]));
  const vase = [[lathe([[0, 0], [0.022, 0], [0.033, 0.03], [0.016, 0.065], [0.022, 0.082], [0.018, 0.082], [0, 0.06]]).translate(0.06, 0.19, 0), 0xe8f0f4]];
  [[0.035, 0.33, 0xe8546a], [0.068, 0.355, 0xf6c23a], [0.092, 0.32, 0xe8546a]].forEach(([x, y, c]) => vase.push([tube([[0.06, 0.25, 0], [(x + 0.06) / 2, y - 0.03, 0], [x, y, 0]], 0.0035), 0x4a8a3a], [ball(0.016, x, y, 0.004, 1, 0.85, 1), c], [ball(0.006, x, y, 0.02), 0xfff0c0]));
  g.add(still(1, [...globe, ...vase], 'globe-vase', { glow: 0.28, roughness: 0.45 }));
  return g;
}
