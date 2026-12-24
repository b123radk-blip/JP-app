// Props of 昼休み q-digger-naps: the earth, plank seats, brick wall, far crane and whistle post (one mesh), the excavator with
// lamp eyes, the road roller, the cement mixer, helmets, lunch boxes, chopsticks, the lark.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const SLOPE = 0.26, gy = (z) => 0.09 - z * SLOPE, SEAT = 0.095;
const box = (w, h, d, x, y, z, r = 0.01, rz = 0) => rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2), 2).rotateZ(rz).translate(x, y, z);
const cyl = (r, h, x, y, z, rx = 0, rz = 0, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg).rotateZ(rz).rotateX(rx).translate(x, y, z);
const YEL = 0xf7b81c, DYEL = 0xd9970c, DARK = 0x35333a, GLASS = 0x7fa8c0, STEEL = 0x8a8d96;
const bar = (a, b, r, color) => [tube([a, b], r, 4), color];

export function scenery(u) {
  const earth = [[box(1.34, 0.08, 0.7, 0.785, -0.04, -0.03, 0.035), 0x9a6a42]];
  for (let i = 0; i < 46; i++) earth.push([ball(0.007 + (i % 4) * 0.003, 0.17 + ((i * 0.7549) % 1) * 1.23, 0.001, -0.35 + ((i * 0.5698) % 1) * 0.66, 1.3, 0.5, 1, 7), i % 3 ? 0x7d5232 : 0xb88a5c]);
  for (const [g] of earth) g.rotateX(Math.atan(SLOPE)).translate(0, 0.09, 0);
  const l = [...earth];
  for (let k = 0; k < 3; k++) l.push([box(0.6, 0.026, 0.13, 0.475 + (k % 2) * 0.012, gy(0.1) + 0.016 + k * 0.028, 0.08, 0.008), k % 2 ? 0xc99a62 : 0xdcb07a]);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4 - Math.max(0, r - 2); c++)
    l.push([box(0.078, 0.038, 0.06, 0.4 + c * 0.083 + (r % 2) * 0.041, gy(-0.3) + 0.022 + r * 0.043, -0.3, 0.006), (r + c) % 3 ? 0xb8503a : 0xc9654a]);
  // far crane: a lattice mast and its jib
  const cx = 0.42, cz = -0.38, c = 0xe8803a;
  for (const s of [-1, 1]) l.push(bar([cx + s * 0.028, 0.15, cz], [cx + s * 0.028, 1.04, cz], 0.007, c));
  for (let i = 0; i < 10; i++) l.push(bar([cx - 0.028, 0.18 + i * 0.086, cz], [cx + 0.028, 0.224 + i * 0.086, cz], 0.004, c), bar([cx + 0.028, 0.224 + i * 0.086, cz], [cx - 0.028, 0.266 + i * 0.086, cz], 0.004, c));
  l.push(bar([cx - 0.12, 1.02, cz], [cx + 0.42, 1.02, cz], 0.009, c), bar([cx, 1.1, cz], [cx + 0.38, 1.025, cz], 0.003, DARK), bar([cx, 1.02, cz], [cx, 1.1, cz], 0.007, c),
    bar([cx + 0.34, 1.02, cz], [cx + 0.34, 0.82, cz], 0.002, DARK), [box(0.05, 0.035, 0.03, cx + 0.34, 0.8, cz), DARK], [box(0.07, 0.05, 0.05, cx - 0.11, 0.995, cz), STEEL]);
  // the whistle post
  l.push([cyl(0.012, 0.44, 0.225, gy(-0.1) + 0.22, -0.1, 0, 0, 10), 0x5a5e68], [lathe([[0.001, 0], [0.03, 0.004], [0.026, 0.07], [0.012, 0.085], [0.001, 0.088]], 1, 20).translate(0.225, gy(-0.1) + 0.44, -0.1), 0xd8a53a], [ball(0.016, 0.225, gy(-0.1) + 0.545, -0.1), 0xd8a53a]);
  return still(u, l, 'site', { glow: 0.22 });
}

// origin on the ground under its middle
export function excavatorBody(u) {
  const l = [];
  l.push([box(0.38, 0.1, 0.2, 0, 0.055, 0, 0.048), DARK], [box(0.3, 0.045, 0.02, 0, 0.055, 0.1, 0.02), 0x52505a]);
  for (let i = 0; i < 5; i++) l.push([cyl(i === 0 || i === 4 ? 0.036 : 0.022, 0.02, -0.14 + i * 0.07, 0.055, 0.108, Math.PI / 2, 0, 18), STEEL], [cyl(0.009, 0.01, -0.14 + i * 0.07, 0.055, 0.12, Math.PI / 2, 0, 10), DARK]);
  l.push([box(0.14, 0.04, 0.14, 0, 0.12, 0, 0.012), DARK], [box(0.36, 0.14, 0.2, 0.015, 0.205, -0.01, 0.045), YEL], [box(0.09, 0.15, 0.21, 0.16, 0.21, -0.012, 0.05), DYEL]);
  for (let i = 0; i < 3; i++) l.push([box(0.06, 0.009, 0.006, 0.135, 0.18 + i * 0.028, 0.095, 0.003), DARK]);
  // cab
  l.push([box(0.2, 0.2, 0.17, -0.02, 0.365, 0, 0.035), YEL], [box(0.165, 0.135, 0.008, -0.02, 0.37, 0.087, 0.02), GLASS], [box(0.012, 0.14, 0.006, -0.02, 0.37, 0.093, 0.002), DYEL],
    [box(0.04, 0.006, 0.004, -0.06, 0.41, 0.094, 0.001, 0.7), 0xdcecf4], [box(0.22, 0.03, 0.19, -0.02, 0.47, 0, 0.012), DYEL], [cyl(0.012, 0.1, 0.13, 0.31, -0.05), DARK]);
  for (const s of [-1, 1]) l.push([cyl(0.02, 0.035, -0.02 + s * 0.062, 0.495, 0.04), DARK]);
  return still(u, l, 'excavator', { glow: 0.3, roughness: 0.55 });
}
export function lamps(u) {                                 // two eyes on the cab roof (origin: between them), lids separate
  const l = [], lids = [];
  for (const s of [-1, 1]) {
    l.push([ball(0.052, s * 0.062, 0, 0, 1, 1, 0.9, 24), 0xfff6d0], [ball(0.022, s * 0.062 - 0.006, -0.002, 0.042, 1, 1, 0.5, 16), 0x2a2630], [ball(0.007, s * 0.062 - 0.012, 0.008, 0.055), 0xffffff]);
    const cap = (s) => [[new THREE.SphereGeometry(0.057, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(s * 0.062, 0, 0), DYEL], [tube([[s * 0.062 - 0.04, 0.043, 0.008], [s * 0.062, 0.054, 0.026], [s * 0.062 + 0.04, 0.043, 0.008]], 0.005, 12), DARK]];
    lids.push(...cap(s));
  }
  const g = new THREE.Group(); g.name = 'lamps'; const both = still(u, lids, 'lamp-lids'); g.add(still(u, l, 'lamp-glass', { glow: 0.55 }), both);
  return { group: g, lids: both };
}
export const BOOM = 0.3, STICK = 0.23;
export function boom(u) {                                  // along +x from the pivot, bent a little upward
  return still(u, [[tube([[0, 0, 0], [BOOM * 0.45, 0.055, 0], [BOOM, 0, 0]], 0.03, 20), YEL], [cyl(0.036, 0.075, 0, 0, 0, Math.PI / 2), DARK],
    [tube([[0.03, -0.035, 0.03], [BOOM * 0.5, 0.025, 0.03]], 0.012, 4), STEEL]], 'boom');
}
export function stick(u) {
  return still(u, [[tube([[0, 0, 0], [STICK, 0, 0]], 0.025, 4), YEL], [cyl(0.033, 0.066, 0, 0, 0, Math.PI / 2), DARK], [tube([[0.02, 0.036, 0.025], [STICK * 0.7, 0.02, 0.025]], 0.009, 4), STEEL]], 'stick');
}
export function bucket(u) {                                // origin at its hinge, hanging down and curling toward -x
  const s = new THREE.Shape(); s.moveTo(0.03, 0.015); s.lineTo(0.065, -0.055); s.bezierCurveTo(0.055, -0.125, -0.03, -0.135, -0.08, -0.095); s.lineTo(-0.02, -0.04); s.lineTo(-0.02, 0.01); s.closePath();
  const l = [[new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.06), YEL], [cyl(0.028, 0.15, 0, 0, 0, Math.PI / 2), DARK]];
  for (const z of [-0.045, 0, 0.045]) l.push([new THREE.ConeGeometry(0.013, 0.045, 10).rotateZ(Math.PI / 2 - 0.55).translate(-0.096, -0.108, z), STEEL]);
  return still(u, l, 'bucket');
}
export function roller(u) {                                // origin on the ground; drum in front (-x)
  const g = new THREE.Group(); g.name = 'roller';
  g.add(still(u, [[box(0.2, 0.1, 0.15, 0.06, 0.16, 0, 0.035), 0xf2702a], [box(0.09, 0.09, 0.13, 0.11, 0.245, 0, 0.025), 0xf2702a], [box(0.014, 0.13, 0.014, 0.0, 0.29, 0.06), DARK], [box(0.014, 0.13, 0.014, 0.0, 0.29, -0.06), DARK],
    [box(0.17, 0.025, 0.16, 0.05, 0.365, 0, 0.01), 0xf2702a], [cyl(0.068, 0.17, 0.12, 0.068, 0, Math.PI / 2), DARK], [cyl(0.03, 0.18, 0.12, 0.068, 0, Math.PI / 2), STEEL],
    [box(0.16, 0.022, 0.19, -0.075, 0.175, 0, 0.008), 0xf2702a], [box(0.022, 0.1, 0.012, -0.085, 0.13, 0.098), 0xf2702a], [ball(0.018, 0.03, 0.39, 0), 0xffc040]], 'roller-body'));
  const l = [[cyl(0.095, 0.17, 0, 0, 0, Math.PI / 2, 0, 32), STEEL], [cyl(0.028, 0.19, 0, 0, 0, Math.PI / 2), 0xf2702a]];
  for (let i = 0; i < 4; i++) l.push([box(0.013, 0.06, 0.006, Math.cos(i * Math.PI / 2) * 0.057, Math.sin(i * Math.PI / 2) * 0.057, 0.087, 0.002, i * Math.PI / 2 - Math.PI / 2), 0x5a5d66]);
  const drum = still(u, l, 'roller-drum', { roughness: 0.4 }); drum.position.set(-0.085 * u, 0.095 * u, 0); g.add(drum);
  return { group: g, drum };
}
export function mixer(u) {                                 // the frame (static) and the drum turning about its tilted axis
  const g = new THREE.Group(); g.name = 'mixer';
  const f = []; for (const z of [-0.06, 0.06]) f.push(bar([-0.085, 0, z], [0, 0.14, z], 0.008, 0x4a6a8a), bar([0.085, 0, z], [0, 0.14, z], 0.008, 0x4a6a8a), [cyl(0.026, 0.016, 0.085, 0.026, z * 1.2, Math.PI / 2), DARK]);
  g.add(still(u, f, 'mixer-frame'));
  const tilt = new THREE.Group(); tilt.name = 'mixer-tilt'; tilt.position.y = 0.165 * u; tilt.rotation.set(0.45, 0, -0.55); g.add(tilt);
  const l = [[lathe([[0.001, -0.09], [0.06, -0.085], [0.095, -0.02], [0.092, 0.02], [0.055, 0.1], [0.045, 0.1], [0.04, 0.08]], 1, 28), 0xdd4a38], [new THREE.TorusGeometry(0.096, 0.008, 8, 32).rotateX(Math.PI / 2), 0xf4e8d8]];
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; l.push([tube([[Math.sin(a) * 0.072, -0.072, Math.cos(a) * 0.072], [Math.sin(a) * 0.097, -0.005, Math.cos(a) * 0.097], [Math.sin(a) * 0.075, 0.065, Math.cos(a) * 0.075]], 0.008, 8), 0xf4e8d8]); }
  const drum = still(u, l, 'mixer-drum'); tilt.add(drum);
  return { group: g, drum };
}
export function helmet(u, color) {                         // origin at its rim
  return still(u, [[new THREE.SphereGeometry(0.098, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.82, 1.06), color], [new THREE.TorusGeometry(0.1, 0.01, 6, 32).rotateX(Math.PI / 2).scale(1.02, 1, 1.12), color], [box(0.022, 0.014, 0.19, 0, 0.078, 0, 0.006), 0xf8f8f4]], 'helmet', { glow: 0.35, roughness: 0.4 });
}
export function lunch(u, wrap) {                           // wrapped bundle, then the open box on its cloth
  const closed = still(u, [[box(0.11, 0.06, 0.08, 0, 0.03, 0, 0.025), wrap], [ball(0.018, 0, 0.066, 0), wrap], [tube([[0, 0.065, 0], [-0.028, 0.085, 0], [-0.045, 0.07, 0]], 0.008, 8), wrap], [tube([[0, 0.065, 0], [0.028, 0.085, 0], [0.045, 0.07, 0]], 0.008, 8), wrap]], 'bundle');
  const l = [[box(0.14, 0.008, 0.11, 0, 0, 0, 0.003), wrap], [box(0.12, 0.036, 0.09, 0, 0.022, 0, 0.01), 0x7a1f28], [box(0.055, 0.008, 0.076, -0.027, 0.041, 0, 0.003), 0xfffdf4], [ball(0.01, -0.027, 0.048, 0), 0xd8303a],
    [box(0.046, 0.012, 0.03, 0.028, 0.043, -0.022, 0.005), 0xffd23a], [ball(0.016, 0.017, 0.043, 0.02, 1, 0.8, 1), 0x9a5428], [ball(0.015, 0.043, 0.043, 0.014, 1, 0.8, 1), 0x4a9a40], [ball(0.012, 0.035, 0.045, 0.033), 0xe85a30]];
  const open = still(u, l, 'lunchbox', { glow: 0.35 });
  return { closed, open };
}
export function chopsticks(u) {
  return still(u, [[tube([[-0.006, 0, 0], [-0.075, -0.055, 0]], 0.0045, 4), 0x6a3a20], [tube([[0.008, 0, 0], [-0.07, -0.063, 0]], 0.0045, 4), 0x6a3a20], [ball(0.012, -0.075, -0.06, 0), 0xfffdf4]], 'chopsticks');
}
export function flask(u, color) {
  return still(u, [[lathe([[0.001, 0], [0.028, 0.002], [0.029, 0.09], [0.018, 0.105], [0.001, 0.106]], 1, 20), color], [cyl(0.021, 0.028, 0, 0.118, 0, 0, 0, 20), STEEL], [box(0.006, 0.05, 0.01, 0.033, 0.055, 0, 0.002), DARK]], 'flask', { roughness: 0.4 });
}
export function flasks(u, list) {
  return still(u, list.flatMap(([x, y, z, c]) => [[lathe([[0.001, 0], [0.028, 0.002], [0.029, 0.09], [0.018, 0.105], [0.001, 0.106]], 1, 16).translate(x, y, z), c], [cyl(0.021, 0.028, x, y + 0.118, z, 0, 0, 16), STEEL]]), 'flasks', { roughness: 0.4 });
}
export function hammer(u) {                                // origin in the grip, head at +y
  return still(u, [[cyl(0.009, 0.13, 0, 0.04, 0, 0, 0, 10), 0xc99a5c], [box(0.075, 0.035, 0.035, 0, 0.11, 0, 0.008), STEEL]], 'hammer');
}
export function lark(u) {
  const g = new THREE.Group(); g.name = 'lark';
  g.add(still(u, [[ball(0.024, 0, 0, 0, 1.5, 1, 1), 0x8a6a48], [ball(0.018, -0.03, 0.01, 0), 0x8a6a48], [ball(0.016, 0, -0.01, 0.006, 1.4, 0.8, 1), 0xf0e2c4], [new THREE.ConeGeometry(0.006, 0.018, 8).rotateZ(Math.PI / 2).translate(-0.053, 0.01, 0), 0xd89a30], [ball(0.004, -0.038, 0.015, 0.015), 0x201810], [box(0.04, 0.005, 0.02, 0.048, 0.003, 0, 0.002), 0x6a4e34]], 'lark-body'));
  const wings = still(u, [-1, 1].map((s) => [ball(0.03, 0, 0.022, s * 0.033, 0.55, 0.14, 1.2).rotateX(0), 0x74563a]), 'lark-wing'); g.add(wings);
  return { group: g, wings };
}
