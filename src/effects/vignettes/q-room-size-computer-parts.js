// Props of the 1960s machine hall: enamel cabinets, desk with switches and typewriter keys, round screen, printer,
// cables, tape reels, lever, the slim laptop, the cat, ear muffs. Units of u; static things are in plan coordinates.
import * as THREE from 'three';
import { still } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
export const fy = (z) => (0.35 - z) * 0.3;
const BLUE = 0x8fb6c9, CREAM = 0xe7dfc8, DARK = 0x262a30, STEEL = 0xaab2bc, BLACK = 0x14161a;
const bx = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, 2).translate(x, y, z);
const cyl = (r, h, x, y, z, seg = 16) => new THREE.CylinderGeometry(r, r, h, seg).translate(x, y, z);
const ball = (r, x, y, z, seg = 14) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).translate(x, y, z);
const wire = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 8);

export const CAB = [0.36, 0.61, 0.86, 1.11, 1.36], CZ = -0.3, CY = fy(CZ), FRONT = CZ + 0.066;
export const REELS = [1, 3].flatMap((c) => [-0.056, 0.056].map((dx) => [CAB[c] + dx, CY + 0.6]));
export const LAMPS = [];          // [x, y, z, colour 0 amber | 1 green, column, row]
for (const c of [0, 2, 4]) for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) LAMPS.push([CAB[c] - 0.075 + i * 0.03, CY + 0.46 + r * 0.043, FRONT + 0.012, r % 3 === 2 ? 1 : 0, c * 6 + i, r]);
for (const c of [1, 3]) for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) LAMPS.push([CAB[c] - 0.075 + i * 0.03, CY + 0.4 + r * 0.04, FRONT + 0.012, r, c * 6 + i, r]);
export const DESK = { x: 0.86, z: 0.11, w: 0.76, d: 0.2, top: fy(0.11) + 0.19 };

export function hall(u) {
  const l = [];
  CAB.forEach((x, i) => {
    const c = i % 2 ? CREAM : BLUE;
    l.push([bx(0.242, 0.8, 0.13, x, CY + 0.41, CZ, 0.016), c], [bx(0.23, 0.04, 0.12, x, CY + 0.02, CZ), DARK], [bx(0.21, 0.04, 0.006, x, CY + 0.77, FRONT), STEEL]);
    l.push([bx(0.205, i % 2 ? 0.11 : 0.29, 0.008, x, CY + (i % 2 ? 0.42 : 0.568), FRONT), DARK]);
    if (i % 2) l.push([bx(0.22, 0.22, 0.008, x, CY + 0.605, FRONT), DARK]);
    for (let k = 0; k < 5; k++) l.push([bx(0.17, 0.008, 0.006, x, CY + 0.1 + k * 0.028, FRONT, 0.002), 0x56606a]);
    l.push([bx(0.05, 0.012, 0.012, x, CY + 0.3, FRONT + 0.003, 0.004), STEEL]);
  });
  for (const [x, y, z] of LAMPS) l.push([new THREE.CylinderGeometry(0.0115, 0.0115, 0.008, 10).rotateX(Math.PI / 2).translate(x, y, z - 0.007), 0x4a4438]);
  // the desk: top, two pedestals, a panel of switches, the typewriter keys, the slot for the strip
  const { x, z, w, d, top } = DESK, f = fy(z);
  l.push([bx(w, 0.028, d, x, top - 0.014, z, 0.01), STEEL]);
  for (const s of [-1, 1]) l.push([bx(0.13, 0.165, d - 0.04, x + s * (w / 2 - 0.08), f + 0.083, z, 0.012), BLUE]);
  l.push([bx(w - 0.29, 0.07, 0.03, x, top - 0.062, z + 0.06), CREAM]);
  for (let i = 0; i < 11; i++) { const sx = x - 0.2 + i * 0.04; l.push([cyl(0.008, 0.006, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(sx, top - 0.06, z + 0.077), DARK], [wire([[sx, top - 0.06, z + 0.078], [sx, top - (i % 3 ? 0.045 : 0.075), z + 0.1]], 0.0045, 2), STEEL], [ball(0.007, sx, top - (i % 3 ? 0.045 : 0.075), z + 0.1, 8), i % 4 ? 0xe8e4da : 0xc4382e]); }
  const keys = [[bx(0.25, 0.022, 0.12, 0, 0, 0, 0.008), DARK]];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) keys.push([cyl(0.0085, 0.014, -0.104 + i * 0.023 + r * 0.004 - 0.006, 0.017, -0.036 + r * 0.023, 10), 0xf1ecdc]);
  keys.push([bx(0.12, 0.012, 0.014, 0, 0.015, 0.052, 0.004), 0xf1ecdc]);
  for (const [g, c] of keys) l.push([g.rotateX(0.72).scale(1.14, 1.14, 1.14).translate(0.93, top + 0.055, z + 0.035), c]);
  // the round screen's housing
  l.push([bx(0.175, 0.17, 0.1, 1.135, top + 0.087, z - 0.02, 0.03), CREAM], [new THREE.TorusGeometry(0.067, 0.011, 8, 40).translate(1.135, top + 0.092, z + 0.033), STEEL], [new THREE.CircleGeometry(0.064, 40).translate(1.135, top + 0.092, z + 0.032), 0x0b2a18]);
  // the post of the answer lamp
  l.push([cyl(0.028, 0.02, 0.99, top + 0.01, z - 0.06), DARK], [cyl(0.008, 0.17, 0.99, top + 0.1, z - 0.06, 8), STEEL], [cyl(0.026, 0.016, 0.99, top + 0.188, z - 0.06), STEEL]);
  // printer on the right
  const p = fy(0.12);
  l.push([bx(0.17, 0.2, 0.13, 1.37, p + 0.1, 0.1, 0.02), CREAM], [bx(0.13, 0.012, 0.03, 1.37, p + 0.2, 0.135, 0.004), BLACK], [bx(0.12, 0.014, 0.09, 1.37, p + 0.007, 0.24, 0.004), 0xf7f5ee]);
  // thick cables over the floor
  for (const [a, b, m] of [[0.45, 0.56, 0.02], [0.75, 0.9, -0.05], [1.2, 1.36, -0.02], [1.0, 0.62, 0.0]]) l.push([wire([[a, CY + 0.05, FRONT], [a + 0.03, fy(-0.15) + 0.016, -0.15], [(a + b) / 2, fy(m) + 0.016, m], [b, fy(0.08) + 0.016, 0.08]], 0.014), BLACK]);
  // the lever's box, standing
  l.push([bx(0.1, 0.27, 0.09, 0.22, fy(0.02) + 0.135, 0.02, 0.014), 0xd6a93a], [bx(0.07, 0.05, 0.006, 0.22, fy(0.02) + 0.18, 0.067), DARK]);
  return still(u, l, 'hall', { glow: 0.2, roughness: 0.4 });
}
export const floor = (u) => {
  const g = still(u, [[rbox(1.36, 0.03, 0.78, 0.008, 2).translate(0, -0.017, 0), 0x8a96a0], ...[-3, -2, -1, 0, 1, 2, 3].map((i) => [rbox(0.004, 0.002, 0.76, 0.001, 1).translate(i * 0.19, -0.001, 0), 0x6c7882])], 'floor', { glow: 0.14, roughness: 0.15 });
  g.rotation.x = Math.atan(0.3); return g;
};
export function reel(u) {
  const s = new THREE.Shape(); s.absarc(0, 0, 0.052, 0, Math.PI * 2);
  for (let i = 0; i < 3; i++) { const h = new THREE.Path(), a = i * 2.094; h.absarc(Math.cos(a) * 0.029, Math.sin(a) * 0.029, 0.0155, 0, Math.PI * 2, true); s.holes.push(h); }
  return still(u, [
    [new THREE.CylinderGeometry(0.043, 0.043, 0.006, 32).rotateX(Math.PI / 2), 0x6a3e22],
    [new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, 0.002), 0xd8dee6],
    [cyl(0.011, 0.016, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0, 0.008), 0xc4382e],
  ], 'reel', { glow: 0.3, roughness: 0.3 });
}
export const lever = (u) => still(u, [[cyl(0.011, 0.13, 0, 0.065, 0, 10), STEEL], [ball(0.028, 0, 0.14, 0), 0xc4281e], [cyl(0.018, 0.04, 0, 0, 0).rotateZ(Math.PI / 2), DARK]], 'lever', { glow: 0.3, roughness: 0.3 });
export function laptop(u) {        // origin: middle of its foot; the base leans toward the viewer
  const g = new THREE.Group(), base = [[bx(0.25, 0.014, 0.15, 0, 0.007, 0, 0.006), 0xc9ced6], [bx(0.07, 0.002, 0.038, 0, 0.0145, 0.044, 0.001), 0x9aa0aa]];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) base.push([bx(0.016, 0.004, 0.013, -0.1 + i * 0.02, 0.0155, -0.055 + r * 0.019, 0.001), 0x2a2e36]);
  const list = base.map(([geo, c]) => [geo.rotateX(0.52).translate(0, 0.042, 0), c]);
  const lid = [[bx(0.252, 0.17, 0.009, 0, 0.085, 0, 0.004), 0xc9ced6], [bx(0.234, 0.152, 0.002, 0, 0.087, 0.0045, 0.001), 0x161b24]];
  for (const [geo, c] of lid) list.push([geo.rotateX(-0.16).translate(0, 0.065, -0.068), c]);
  g.add(still(u, list, 'laptop', { glow: 0.3, roughness: 0.3 }));
  const lit = [[new THREE.PlaneGeometry(0.226, 0.144), 0xdff4ff], [new THREE.CircleGeometry(0.04, 32).translate(0, 0, 0.001), 0x22d860]];
  const on = still(u, lit.map(([geo, c]) => [geo.translate(0, 0.087, 0.007).rotateX(-0.16).translate(0, 0.065, -0.068), c]), 'laptop-screen', { glow: 0.95, roughness: 1 });
  g.add(on); g.userData.on = on;
  return g;
}
export function cat(u) {           // walks toward -x; origin under its middle
  const g = new THREE.Group(), FUR = 0xe0893a, PALE = 0xf7e6cc, STRIPE = 0xb05f20;
  const body = [[new THREE.CapsuleGeometry(0.047, 0.08, 6, 20).rotateZ(Math.PI / 2).translate(0.01, 0.096, 0), FUR], [ball(0.036, -0.038, 0.084, 0.014), PALE], [wire([[0.08, 0.11, 0], [0.13, 0.14, 0], [0.135, 0.2, 0], [0.11, 0.23, 0]], 0.015), FUR], [ball(0.015, 0.11, 0.23, 0, 10), PALE]];
  for (const x of [0.005, 0.033, 0.06]) body.push([new THREE.TorusGeometry(0.046, 0.0045, 6, 24, Math.PI).rotateY(Math.PI / 2).translate(x, 0.096, 0), STRIPE]);
  g.add(still(u, body, 'cat-body', { glow: 0.3, roughness: 1 }));
  const h = [[ball(0.052, 0, 0, 0, 24), FUR], [ball(0.022, -0.012, -0.016, 0.042), PALE], [ball(0.022, 0.016, -0.016, 0.042), PALE], [ball(0.006, 0.002, -0.004, 0.064, 8), 0xd0605a]];
  for (const s of [-1, 1]) h.push([new THREE.ConeGeometry(0.021, 0.038, 16).rotateZ(-s * 0.3).translate(s * 0.03, 0.049, 0), FUR], [new THREE.ConeGeometry(0.01, 0.024, 10).translate(s * 0.028, 0.046, 0.012), 0xf0a89a], [ball(0.0085, s * 0.02, 0.007, 0.047, 10), 0x1c1a18], [ball(0.0028, s * 0.02 - 0.003, 0.011, 0.055, 6), 0xffffff]);
  for (const x of [-0.012, 0, 0.012]) h.push([bx(0.005, 0.022, 0.006, x, 0.043, 0.026, 0.002), STRIPE]);
  const head = still(u, h, 'cat-head', { glow: 0.3, roughness: 1 }); head.position.set(-0.07 * u, 0.155 * u, 0.012 * u); g.add(head);
  const leg = (x, z) => [[new THREE.CapsuleGeometry(0.015, 0.045, 4, 10).translate(x, -0.035, z), FUR], [ball(0.018, x - 0.006, -0.06, z, 10), PALE]];
  const legs = [[[-0.045, 0.028], [0.055, -0.028]], [[-0.045, -0.028], [0.055, 0.028]]].map((pair, i) => { const m = still(u, pair.flatMap(([x, z]) => leg(x, z)), 'cat-legs' + i, { glow: 0.3, roughness: 1 }); m.position.y = 0.075 * u; g.add(m); return m; });
  const paw = still(u, [[new THREE.CapsuleGeometry(0.015, 0.065, 4, 10).rotateZ(Math.PI / 2).translate(-0.04, 0, 0), FUR], [ball(0.019, -0.085, 0, 0, 12), PALE]], 'cat-paw', { glow: 0.3, roughness: 1 }); g.add(paw);
  g.userData = { head, legs, paw };
  return g;
}
export const muffs = (u, R) => still(u, [
  [new THREE.TorusGeometry(R * 1.08, 0.008, 8, 32, Math.PI), DARK],
  ...[-1, 1].flatMap((s) => [[ball(R * 0.36, 0, 0, 0, 18).scale(0.7, 1, 1).translate(s * R * 1.07, -0.008, 0), 0xc4281e], [ball(R * 0.22, s * R * 1.22, -0.008, 0, 10), DARK]]),
], 'muffs', { glow: 0.3, roughness: 0.6 });
