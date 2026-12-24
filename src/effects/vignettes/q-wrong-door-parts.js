// Props of the wrong-door scene: a hotel corridor with three equal green doors, the two rooms behind them, three brown
// bears at tea, a brass key, a toothbrush, a towel and a slipper. Plan points as in the scene file.
import * as THREE from 'three';
import { still, ball, ring, lathe, tube, pillow } from './toy-people-kit.js';
import { rbox, solid, mat, glow } from './scene-kit.js';

export const DOOR = { x: [0.42, 0.85, 1.28], w: 0.37, top: 1.02, z: -0.15 };
export const floorY = (z) => (0.32 - z) * 0.14;
const Y0 = floorY(DOOR.z);
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);
const cyl = (a, b, h, x, y, z, s = 24) => new THREE.CylinderGeometry(a, b, h, s).translate(x, y, z);

// wall (with three openings), wainscot, door frames, carpet and lamps; positions are plan points through L
export function corridor(u, L) {
  const g = new THREE.Group(); g.name = 'corridor';
  const { x, w, top, z } = DOOR, h = w / 2, edges = [0.14, x[0] - h, x[0] + h, x[1] - h, x[1] + h, x[2] - h, x[2] + h, 1.48];
  const wall = [], dado = [], frames = [], rail = [];
  for (let i = 0; i < 8; i += 2) {
    const a = edges[i], b = edges[i + 1], cx = (a + b) / 2, ww = b - a;
    wall.push(box(ww, top - Y0 + 0.02, 0.02, cx, (top + Y0) / 2, z - 0.012, 0.002));
    dado.push(box(ww, 0.27, 0.016, cx, Y0 + 0.135, z, 0.003));
    rail.push(box(ww, 0.022, 0.028, cx, Y0 + 0.28, z + 0.002, 0.006), box(ww, 0.04, 0.026, cx, Y0 + 0.02, z + 0.002, 0.005));
  }
  wall.push(box(1.34, 0.13, 0.02, 0.81, top + 0.065, z - 0.012, 0.002));
  for (const c of x) frames.push(box(0.026, top - Y0, 0.04, c - h - 0.008, (top + Y0) / 2, z + 0.004), box(0.026, top - Y0, 0.04, c + h + 0.008, (top + Y0) / 2, z + 0.004),
    box(w + 0.066, 0.034, 0.046, c, top + 0.012, z + 0.006));
  rail.push(box(1.34, 0.026, 0.04, 0.81, 1.135, z, 0.006));
  const at = (m) => { m.position.copy(L(0, 0, 0)); g.add(m); return m; };
  at(solid(u, mat.plaster(u, 0xc9a677), 'wallpaper', ...wall));
  at(solid(u, mat.wood(u, 0x5a3420, { along: 'y' }), 'wainscot', ...dado));
  at(solid(u, mat.wood(u, 0x7a4a2a), 'trim', ...rail, ...frames));
  // carpet leaning toward the viewer, with two gold lines
  const lean = Math.atan(0.14), deep = (0.32 - z) / Math.cos(lean), mid = (z + 0.32) / 2;
  const slab = (dz, d, lift, t) => rbox(1.34, t, d, 0.004).translate(0, 0, dz).rotateX(lean).translate(0.81, floorY(mid) - t / 2 + lift, mid);
  at(solid(u, mat.cloth(u, 0x6e1420), 'carpet', slab(0, deep, 0, 0.022)));
  at(still(u, [[slab(deep * 0.34, 0.012, 0.002, 0.004), 0xb8923a], [slab(-deep * 0.34, 0.012, 0.002, 0.004), 0xb8923a]], 'carpet-lines', { glow: 0.2 }));
  const brass = [], shade = [];
  for (const c of [0.635, 1.065]) {
    brass.push([ball(0.022, c, 0.8, z + 0.008, 1, 1.5, 0.35), 0xc59a42], [tube([[c, 0.8, z + 0.01], [c, 0.795, z + 0.05], [c, 0.83, z + 0.065]], 0.006, 16), 0xc59a42],
      [cyl(0.016, 0.016, 0.012, c, 0.835, z + 0.065), 0xc59a42]);
    shade.push([lathe([[0.042, 0], [0.026, 0.06]], 1, 28).translate(c, 0.838, z + 0.065), 0xffe2a8]);
    const gl = glow(u, { color: 0xffb860, w: 0.34, h: 0.42 }); gl.position.copy(L(c, 0.87, z + 0.075)); gl.set(0.5); g.add(gl);
  }
  at(still(u, brass, 'lamps', { glow: 0.3, roughness: 0.4 })); at(still(u, shade, 'shades', { glow: 0.85 }));
  return g;
}

// one door leaf, its hinge (left edge) at the group's origin, floor level
export function door(u) {
  const g = new THREE.Group(); g.name = 'door';
  const w = DOOR.w - 0.004, H = DOOR.top - Y0 - 0.006, G1 = 0x1f5c46, G2 = 0x2a7257, B = 0xd8ab4a;
  const list = [[box(w, H, 0.024, w / 2, H / 2, 0, 0.006), G1]];
  for (const [y, hh] of [[0.2, 0.27], [0.65, 0.5]]) list.push([box(w - 0.09, hh, 0.012, w / 2, y, 0.012, 0.006), 0x17463a], [box(w - 0.12, hh - 0.03, 0.016, w / 2, y, 0.014, 0.008), G2]);
  list.push([cyl(0.009, 0.009, 0.03, w - 0.038, 0.43, 0.024).translate(0, 0, 0), B], [ball(0.022, w - 0.038, 0.43, 0.042), B], [box(0.024, 0.052, 0.008, w - 0.038, 0.365, 0.014, 0.004), B],
    [ball(0.006, w - 0.038, 0.372, 0.019, 1, 1, 0.4), 0x201408], [box(0.005, 0.016, 0.003, w - 0.038, 0.36, 0.019, 0.001), 0x201408]);
  g.add(still(u, list, 'leaf', { glow: 0.22, roughness: 0.45 }));
  return g;
}

// the room behind an opening: warm walls and floor
export function inside(u, L, cx, name, wallColor) {
  const g = new THREE.Group(); g.name = name;
  const w = 0.41, back = -0.55, z = DOOR.z - 0.028, mid = (z + back) / 2, d = z - back, H = 1.06 - Y0;
  g.add(still(u, [[box(w, H, 0.012, 0, Y0 + H / 2, back, 0.002), wallColor], [box(0.012, H, d, -w / 2, Y0 + H / 2, mid, 0.002), wallColor], [box(0.012, H, d, w / 2, Y0 + H / 2, mid, 0.002), wallColor]], name + '-walls', { glow: 0.55 }));
  g.add(still(u, [[box(w, 0.02, d, 0, Y0 - 0.01, mid, 0.003), 0x8a5a34]], name + '-floor', { glow: 0.3 }));
  g.position.copy(L(cx, 0, 0));
  return g;
}

export function bed(u) {
  const y = Y0, list = [];
  list.push([box(0.035, 0.34, 0.2, -0.17, y + 0.17, -0.33, 0.012), 0x6a3e22], [ball(0.02, -0.17, y + 0.355, -0.24), 0x6a3e22],
    [box(0.33, 0.07, 0.19, 0.005, y + 0.085, -0.33, 0.02), 0x7a4a2a], [box(0.32, 0.065, 0.19, 0.005, y + 0.14, -0.33, 0.028), 0xf6efe2],
    [pillow(0.1, 0.06, 0.15, 0.7).translate(-0.095, y + 0.195, -0.33), 0xffffff], [box(0.21, 0.04, 0.2, 0.065, y + 0.175, -0.328, 0.018), 0x3d6e9a], [box(0.035, 0.046, 0.202, -0.04, y + 0.177, -0.327, 0.015), 0xf6efe2],
    [box(0.03, 0.05, 0.03, 0.15, y + 0.025, -0.25), 0x4a2a16]);
  // a little night table with a lamp
  list.push([box(0.085, 0.012, 0.08, -0.11, y + 0.43, -0.42), 0x6a3e22], [cyl(0.008, 0.02, 0.06, -0.11, y + 0.465, -0.42), 0xc59a42], [lathe([[0.045, 0], [0.028, 0.055]], 1, 24).translate(-0.11, y + 0.49, -0.42), 0xffe8b8]);
  list.push([box(0.14, 0.17, 0.008, 0.07, y + 0.6, -0.538), 0x6a3e22], [box(0.11, 0.14, 0.008, 0.07, y + 0.6, -0.532), 0x8ab0c8]);
  return still(u, list, 'bed', { glow: 0.32 });
}

const FUR = 0x8a5228, PALE = 0xd9a874, DARK = 0x241208;
// a bear sitting: group at its seat; head is its own group so that it can turn
export function bear(u, s, name) {
  const g = new THREE.Group(); g.name = name;
  const body = [[lathe([[0, -0.01], [0.075, 0.005], [0.086, 0.06], [0.066, 0.13], [0.04, 0.17], [0, 0.18]], 0.85, 32), FUR],
    [ball(0.028, -0.062, 0.12, 0.018, 1, 1.3, 1), FUR], [ball(0.028, 0.062, 0.12, 0.018, 1, 1.3, 1), FUR],
    [new THREE.ConeGeometry(0.046, 0.085, 3, 1).rotateX(Math.PI).scale(1, 1, 0.16).translate(0, 0.11, 0.072), 0xfaf6ee]];
  const b = still(u, body, name + '-body'); b.scale.setScalar(s); g.add(b);
  const head = new THREE.Group(); head.name = name + '-head'; head.position.y = 0.215 * s * u;
  const h = [[ball(0.066, 0, 0, 0, 1.06, 0.96, 0.95), FUR], [ball(0.031, 0, -0.018, 0.052, 1.1, 0.85, 1), PALE], [ball(0.012, 0, -0.008, 0.084, 1.3, 0.9, 0.8), DARK],
    [tube([[-0.012, -0.031, 0.08], [0, -0.035, 0.083], [0.012, -0.031, 0.08]], 0.0022, 10), DARK], [tube([[0, -0.016, 0.084], [0, -0.034, 0.083]], 0.0018, 4), DARK]];
  for (const k of [-1, 1]) h.push([ball(0.025, k * 0.05, 0.052, -0.005, 1, 1, 0.6), FUR], [ball(0.014, k * 0.05, 0.052, 0.01, 1, 1, 0.45), PALE], [ball(0.0075, k * 0.026, 0.014, 0.062), DARK], [ball(0.0022, k * 0.026 + 0.003, 0.017, 0.069), 0xffffff]);
  const hm = still(u, h, name + '-face'); hm.scale.setScalar(s); head.add(hm); g.add(head);
  return { g, head };
}
// a bear's free arm: from the shoulder along +y, a rounded paw without claws at the end
export function paw(u, len, name) {
  const m = still(u, [[tube([[0, 0, 0], [0.008, len * 0.5, 0], [0, len, 0]], 0.022, 16), FUR], [ball(0.022), FUR], [ball(0.029, 0, len, 0, 1, 1.12, 0.9), FUR], [ball(0.015, 0, len, 0.022, 1, 1.1, 0.4), PALE]], name);
  return m;
}
export function teacup(u, name) {
  const C = 0xf8f4ec;
  return still(u, [[lathe([[0, 0], [0.015, 0], [0.025, 0.014], [0.028, 0.038], [0.025, 0.038], [0.022, 0.016], [0, 0.008]], 1, 24), C], [ring(0.0268, 0.0026, 0, 0.038, 0), 0x3a68b0],
    [new THREE.TorusGeometry(0.013, 0.0036, 8, 16).translate(0.033, 0.02, 0), C], [ball(0.022, 0, 0.03, 0, 1, 0.15, 1), 0x8a4a14]], name, { glow: 0.35, roughness: 0.3 });
}
export function teaTable(u) {
  const y = Y0, T = 0.235;
  const list = [[cyl(0.118, 0.118, 0.014, 0, y + T, 0, 40), 0xf4ead8], [lathe([[0.135, -0.075], [0.122, -0.035], [0.116, 0.006]], 1, 40).translate(0, y + T, 0), 0xf4ead8],
    [cyl(0.014, 0.02, T, 0, y + T / 2, 0), 0x5a3420],
    // the cake on its plate
    [cyl(0.055, 0.055, 0.006, 0, y + T + 0.011, 0.01), 0xffffff], [cyl(0.042, 0.043, 0.038, 0, y + T + 0.033, 0.01, 32), 0xe9b86a], [cyl(0.044, 0.044, 0.012, 0, y + T + 0.058, 0.01, 32), 0xf28aa0],
    [ring(0.041, 0.005, 0, y + T + 0.064, 0.01), 0xfff6f0], [ball(0.012, 0, y + T + 0.072, 0.01), 0xc81830],
    [cyl(0.03, 0.02, 0.006, -0.075, y + T + 0.01, 0.07), 0xffffff], [cyl(0.03, 0.02, 0.006, 0.075, y + T + 0.01, 0.07), 0xffffff]];
  return still(u, list, 'tea-table', { glow: 0.3 });
}
export function spoon(u) {
  return still(u, [[tube([[-0.035, 0, 0], [0, 0.004, 0], [0.025, 0, 0]], 0.0035, 10), 0xd8d8e0], [ball(0.01, 0.033, 0, 0, 1.3, 0.4, 1), 0xd8d8e0]], 'spoon', { glow: 0.5, roughness: 0.3 });
}
export function key(u) {
  const B = 0xf0c050;
  return still(u, [[new THREE.TorusGeometry(0.02, 0.0065, 8, 20), B], [tube([[0, -0.02, 0], [0, -0.082, 0]], 0.0065, 4), B], [box(0.02, 0.011, 0.008, 0.01, -0.072, 0, 0.003), B], [box(0.015, 0.011, 0.008, 0.008, -0.054, 0, 0.003), B]], 'key', { glow: 0.5, roughness: 0.3 });
}
export function toothbrush(u) {
  return still(u, [[tube([[0, -0.03, 0], [0, 0.03, 0.004], [0, 0.082, 0]], 0.007, 14), 0x30b8c8], [box(0.014, 0.038, 0.012, 0, 0.09, 0, 0.005), 0x30b8c8], [box(0.012, 0.032, 0.02, 0, 0.09, 0.013, 0.004), 0xffffff]], 'toothbrush', { glow: 0.45 });
}
export function slipper(u) {
  const R = 0xc8282e;
  return still(u, [[pillow(0.055, 0.022, 0.11, 0.75), R], [ball(0.031, 0, 0.012, 0.022, 1, 0.75, 1.15), R], [ring(0.02, 0.006, 0, 0.012, -0.022, 1.3), 0xf4ead8], [ball(0.011, 0, 0.035, 0.028), 0xf4ead8]], 'slipper', { glow: 0.4 });
}
// towel round the neck: two ends hanging down the chest; group at the neck pivot
export function towel(u, chest) {
  const C = 0xf7f4ee, z = chest * 0.84 + 0.012, list = [[ring(0.052, 0.021, 0, 0.0, 0, 0.95), C]];
  for (const k of [-1, 1]) list.push([tube([[k * 0.045, 0.004, 0.03], [k * 0.056, -0.045, z], [k * 0.058, -0.13, z + 0.002]], 0.019, 16), C], [ball(0.019, k * 0.058, -0.13, z + 0.002), C],
    [ring(0.019, 0.004, k * 0.0575, -0.108, z + 0.002, 1), 0xd8434a]);
  return still(u, list, 'towel', { glow: 0.28, roughness: 0.95 });
}
