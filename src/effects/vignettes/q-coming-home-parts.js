// Props of q-coming-home: the dark street, the home house (fixed shell and a front that fades away), the warm room's
// things, rain. All geometry is in units of u, placed in the scene's own frame (x from the word, y from the ground).
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe, ring } from './toy-people-kit.js';
import { rbox, glow } from './scene-kit.js';
import { rand } from './timeline.js';

const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, 2).translate(x, y, z);
const bar = (a, b, r) => tube([a, b], r, 4);
const slope = (x0, y0, x1, y1, t, d, z) => rbox(Math.hypot(x1 - x0, y1 - y0) + 0.03, t, d, 0.008, 2).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, z);
const tri = (x0, x1, y0, y1, d, z) => { const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo((x0 + x1) / 2, y1); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, z); };
const lit = (u, list, name) => { const m = new THREE.Mesh(list.reduce((g) => g), new THREE.MeshBasicMaterial({ color: 0xffc56a })); m.geometry.scale(u, u, u); m.name = name; return m; };

export const HOUSE = { x0: 0.53, x1: 1.39, wall: 0.69, top: 0.93, door: 0.685 };
export function street(u) {
  const g = new THREE.Group(); g.name = 'street';
  g.add(still(u, [[box(1.27, 0.03, 0.68, 0.775, -0.017, 0.0, 0.008), 0x232a3c], [box(1.24, 0.008, 0.012, 0.775, 0.0, 0.2, 0.003), 0x46506a]], 'ground', { glow: 0.1, roughness: 0.25 }));
  // two dark houses of the row
  const dark = [], panes = [];
  for (const [x, w, h, z, c] of [[0.215, 0.17, 0.4, -0.24, 0x1d2640], [0.395, 0.17, 0.52, -0.27, 0x222b47]]) {
    dark.push([box(w, h, 0.1, x, h / 2, z, 0.008), c], [tri(x - w / 2 - 0.012, x + w / 2 + 0.012, h - 0.004, h + 0.11, 0.11, z - 0.055), 0x121829], [box(0.03, 0.08, 0.03, x + w * 0.24, h + 0.07, z, 0.004), 0x121829]);
    for (const [dx, dy] of [[-0.038, 0.62], [0.038, 0.62], [-0.038, 0.28]]) panes.push([box(0.042, 0.06, 0.006, x + dx, h * dy, z + 0.052, 0.003), 0x3a4a72], [box(0.052, 0.008, 0.012, x + dx, h * dy - 0.035, z + 0.054, 0.002), 0x46557c]);
  }
  g.add(still(u, [...dark, ...panes], 'dark-houses', { glow: 0.22 }));
  return g;
}
// what stays when the front goes: side walls, roof, gable, chimney, the back wall and floor of the room
export function shell(u) {
  const { x0, x1, wall, top } = HOUSE, mid = (x0 + x1) / 2, g = new THREE.Group(); g.name = 'shell';
  g.add(still(u, [
    [box(x1 - x0, wall, 0.025, mid, wall / 2, -0.29), 0xc98d58], [box(x1 - x0, 0.012, 0.012, mid, 0.2, -0.272, 0.004), 0x7a4528], [box(x1 - x0, 0.19, 0.008, mid, 0.096, -0.275, 0.003), 0xa06238],
    [box(x1 - x0 - 0.01, 0.014, 0.39, mid, 0.004, -0.09, 0.004), 0x8c5530], ...[0, 1, 2, 3, 4].map((i) => [box(x1 - x0 - 0.02, 0.004, 0.004, mid, 0.012, -0.24 + i * 0.075, 0.001), 0x6a3c20]),
    [ball(0.3, 0.93, 0.008, -0.04, 0.62, 0.012, 0.28), 0x9c3f3a],
  ], 'room', { glow: 0.42 }));
  g.add(still(u, [
    [box(0.024, wall, 0.41, x0, wall / 2, -0.095), 0x3d4a68], [box(0.024, wall, 0.41, x1, wall / 2, -0.095), 0x3d4a68],
    [box(x1 - x0 + 0.04, 0.028, 0.43, mid, wall + 0.006, -0.09, 0.008), 0x58324a],
    [tri(x0, x1, wall, top - 0.01, 0.02, 0.075), 0x34405e],
    [slope(x0 - 0.035, wall - 0.005, mid, top, 0.042, 0.46, -0.085), 0x6a3048], [slope(mid, top, x1 + 0.015, wall + 0.004, 0.042, 0.46, -0.085), 0x6a3048],
    [box(0.07, 0.17, 0.07, 1.22, 0.87, -0.06, 0.006), 0x74414a], [box(0.09, 0.025, 0.09, 1.22, 0.96, -0.06, 0.006), 0x3a2434],
    [ball(0.035, mid, 0.775, 0.096, 1, 1, 0.25), 0xffc56a],
  ], 'shell-outer', { glow: 0.22 }));
  return g;
}
// the front: walls round a doorway and a lit window; the door swings on its left edge
export function front(u) {
  const { x0, x1, wall } = HOUSE, g = new THREE.Group(); g.name = 'front';
  const z = 0.085, seg = (a, b, c, d) => [box(b - a, d - c, 0.028, (a + b) / 2, (c + d) / 2, z, 0.004), 0x4a5a7e];
  const trim = (a, b, c, d) => [box(b - a, d - c, 0.045, (a + b) / 2, (c + d) / 2, z + 0.004, 0.006), 0xd9cdb2];
  g.add(still(u, [seg(x0, 0.585, 0, wall), seg(0.585, 0.785, 0.57, wall), seg(0.785, 1.02, 0, wall), seg(1.02, 1.28, 0, 0.25), seg(1.02, 1.28, 0.49, wall), seg(1.28, x1, 0, wall),
    trim(0.57, 0.59, 0, 0.57), trim(0.78, 0.8, 0, 0.57), trim(0.57, 0.8, 0.56, 0.585), trim(1.01, 1.29, 0.232, 0.255), trim(1.01, 1.29, 0.487, 0.507), trim(1.01, 1.027, 0.25, 0.49), trim(1.273, 1.29, 0.25, 0.49),
    trim(1.143, 1.157, 0.25, 0.49), trim(1.02, 1.28, 0.365, 0.377), [box(0.25, 0.018, 0.09, 0.685, 0.009, 0.135, 0.005), 0x8a8f9c]], 'front-wall', { glow: 0.2 }));
  const pane = lit(u, [new THREE.PlaneGeometry(0.256, 0.238).translate(1.15, 0.37, z)], 'front-window'); g.add(pane);
  const door = new THREE.Group(); door.name = 'door'; door.position.set(0.59 * u, 0, z * u);
  door.add(still(u, [[box(0.19, 0.545, 0.022, 0.095, 0.29, 0, 0.006), 0x9a5230], [box(0.13, 0.17, 0.008, 0.095, 0.17, 0.013, 0.004), 0x7c3f24], [box(0.13, 0.17, 0.008, 0.095, 0.41, 0.013, 0.004), 0x7c3f24], [ball(0.013, 0.162, 0.29, 0.022), 0xe8c060]], 'door-leaf', { glow: 0.25 }));
  g.add(door);
  return { group: g, door };
}
export function lantern(u) {
  const g = new THREE.Group(); g.name = 'lantern';
  g.add(still(u, [[bar([0, 0, -0.02], [0, 0.05, 0.02], 0.005), 0x14161c], [lathe([[0.034, 0.032], [0.006, 0.055], [0, 0.058]]).translate(0, 0, 0.03), 0x14161c], [ring(0.026, 0.004, 0, -0.026, 0.03), 0x14161c]], 'lantern-frame'));
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.026 * u, 20, 14).translate(0, 0.004 * u, 0.03 * u), new THREE.MeshBasicMaterial({ color: 0xffd58a })); b.name = 'lantern-light'; g.add(b);
  const h = glow(u, { color: 0xffb860, w: 0.24, h: 0.24 }); h.position.z = 0.07 * u; g.add(h); h.set(0.55, 0);
  return g;
}
// the room's furniture: back window, coat hook, mat, stove with pot, table and chair
export function furniture(u) {
  const g = new THREE.Group(); g.name = 'furniture';
  const wood = 0x8a5028, pale = 0xf0e2c4, leg = (x, z, h) => [bar([x, 0, z], [x, h, z], 0.009), wood];
  g.add(still(u, [
    [box(0.26, 0.018, 0.02, 1.0, 0.52, -0.268), pale], [box(0.28, 0.024, 0.04, 1.0, 0.27, -0.26), pale], [box(0.018, 0.25, 0.02, 0.87, 0.395, -0.268), pale], [box(0.018, 0.25, 0.02, 1.13, 0.395, -0.268), pale], [box(0.01, 0.24, 0.012, 1.0, 0.395, -0.262), pale],
    [box(0.05, 0.27, 0.02, 0.858, 0.4, -0.25, 0.008), 0xb8443c], [box(0.05, 0.27, 0.02, 1.142, 0.4, -0.25, 0.008), 0xb8443c],
    // hooks
    [box(0.13, 0.026, 0.014, 0.625, 0.47, -0.27), wood], [bar([0.625, 0.47, -0.265], [0.625, 0.462, -0.23], 0.006), 0xd8b060], [ball(0.009, 0.625, 0.462, -0.23), 0xd8b060],
    [box(0.19, 0.008, 0.12, 0.66, 0.014, -0.02, 0.003), 0x5a6a4a],
    // chair: seat, legs, back
    [box(0.135, 0.022, 0.125, 0.835, 0.122, -0.085, 0.008), wood], leg(0.78, -0.035, 0.115), leg(0.89, -0.035, 0.115), leg(0.78, -0.14, 0.33), leg(0.89, -0.14, 0.33),
    [box(0.13, 0.045, 0.014, 0.835, 0.3, -0.14, 0.006), wood], [box(0.12, 0.022, 0.012, 0.835, 0.22, -0.14, 0.004), wood],
    // table with a bowl and a cup
    [lathe([[0, 0.2], [0.098, 0.2], [0.105, 0.21], [0.098, 0.22], [0, 0.22]]).translate(0.99, 0, -0.03), 0xb0703a], [bar([0.99, 0.02, -0.03], [0.99, 0.2, -0.03], 0.016), wood], [lathe([[0.06, 0], [0.05, 0.016], [0, 0.02]]).translate(0.99, 0.01, -0.03), wood],
    [lathe([[0.012, 0], [0.034, 0.022], [0.036, 0.038], [0.03, 0.036], [0, 0.02]]).translate(0.975, 0.22, -0.015), 0xf4f0e6], [lathe([[0, 0], [0.016, 0], [0.018, 0.032], [0.013, 0.03], [0, 0.01]]).translate(1.05, 0.22, -0.01), 0x6a9ac0],
    // stove and pot
    [box(0.15, 0.22, 0.12, 1.32, 0.11, -0.21, 0.012), 0xd8d4cc], [box(0.1, 0.1, 0.008, 1.32, 0.1, -0.148, 0.004), 0x3a3a42], [bar([1.275, 0.163, -0.14], [1.365, 0.163, -0.14], 0.006), 0x8a8a90], [box(0.16, 0.012, 0.13, 1.32, 0.226, -0.21, 0.004), 0x44444c],
    [lathe([[0, 0], [0.048, 0], [0.056, 0.012], [0.056, 0.065], [0.062, 0.072], [0.052, 0.072], [0, 0.06]]).translate(1.32, 0.232, -0.21), 0xc0402c], [ball(0.05, 1.32, 0.303, -0.21, 1, 0.28, 1), 0xc0402c], [ball(0.012, 1.32, 0.322, -0.21), 0x2a2020],
    [ring(0.018, 0.005, 1.258, 0.29, -0.21), 0x2a2020], [ring(0.018, 0.005, 1.382, 0.29, -0.21), 0x2a2020],
    // a shade over the table
    [bar([1.0, 0.68, -0.14], [1.0, 0.62, -0.14], 0.003), 0x2a2020], [lathe([[0.012, 0.05], [0.04, 0.035], [0.07, 0]]).translate(1.0, 0.57, -0.14), 0xe8a040],
  ], 'furniture-still', { glow: 0.4 }));
  const night = new THREE.Mesh(new THREE.PlaneGeometry(0.25 * u, 0.24 * u).translate(1.0 * u, 0.397 * u, -0.273 * u), new THREE.MeshBasicMaterial({ color: 0x17274e })); night.name = 'back-window'; g.add(night);
  return g;
}
export function coat(u) {
  const c = 0xa8875a, d = 0x86683f;
  return still(u, [[lathe([[0, 0.0], [0.082, 0.004], [0.066, 0.1], [0.052, 0.19], [0.03, 0.225], [0, 0.235]], 0.45).translate(0, -0.235, 0), c],
    [tube([[-0.04, -0.035, 0.01], [-0.082, -0.09, 0.015], [-0.085, -0.17, 0.02]], 0.022), d], [tube([[0.04, -0.035, 0.01], [0.082, -0.09, 0.015], [0.085, -0.17, 0.02]], 0.022), d],
    [pillow(0.05, 0.035, 0.025, 0.4).rotateZ(0.6).translate(-0.028, -0.025, 0.026), d], [pillow(0.05, 0.035, 0.025, 0.4).rotateZ(-0.6).translate(0.028, -0.025, 0.026), d], [bar([0, -0.05, 0.034], [0, -0.21, 0.04], 0.004), 0x4a3820]], 'coat', { glow: 0.3 });
}
export function pairOf(u, color, name) {
  return still(u, [-0.028, 0.028].flatMap((x) => [[pillow(0.042, 0.028, 0.085, 0.6).translate(x, 0.014, 0), color], [ring(0.012, 0.006, x, 0.027, -0.018), 0x2a1c18]]), name, { glow: 0.4 });
}
export function briefcase(u) {
  return still(u, [[pillow(0.2, 0.06, 0.27, 0.22), 0x6a3418], [rbox(0.204, 0.064, 0.016, 0.004).translate(0, 0, -0.08), 0x3c1c0c], [rbox(0.204, 0.064, 0.016, 0.004).translate(0, 0, 0.08), 0x3c1c0c],
    [tube([[0.095, 0, -0.04], [0.13, 0, -0.025], [0.13, 0, 0.025], [0.095, 0, 0.04]], 0.009), 0x3c1c0c], [ball(0.01, 0.1, 0.012, -0.08), 0xe8c060], [ball(0.01, 0.1, 0.012, 0.08), 0xe8c060]], 'briefcase', { glow: 0.3 });
}
export { rand };
