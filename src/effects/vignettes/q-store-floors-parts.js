// Props for q-store-floors, unit space (u = 1): the cut-open stone building, its five departments, a tiny shopper.
import * as THREE from 'three';
import { still } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const FH = 0.17, F = (i) => 0.035 + FH * i;           // floor tops
export const X0 = 0.41, X1 = 1.23, BACK = -0.2;

export const box = (w, h, d, x, y, z, e = 0.003) => {        // a bevelled box, few triangles
  const s = new THREE.Shape(); s.moveTo(-w / 2 + e, -h / 2 + e); s.lineTo(w / 2 - e, -h / 2 + e); s.lineTo(w / 2 - e, h / 2 - e); s.lineTo(-w / 2 + e, h / 2 - e);
  return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * e), bevelThickness: e, bevelSize: e, bevelSegments: 1 }).translate(x, y, z - d / 2 + e);
};
const cyl = (rt, rb, h, x, y, z, n = 14) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 10) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)).scale(sx, sy, sz).translate(x, y, z);
const turned = (pts, x, y, z, n = 16) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), n).translate(x, y, z);
const arc = (R, r, x, y, z, a = Math.PI) => new THREE.TorusGeometry(R, r, 5, 14, a).translate(x, y, z);
export { cyl, orb, turned };

const STONE = 0xd9c7a3, TRIM = 0xf2e6c8, ROOF = 0x3f7a78, GOLD = 0xd9a944, DARK = 0x4a3426, PANE = 0xffd27c;

export function shell() {
  const P = [], add = (g, c) => P.push([g, c]);
  add(box(1.06, 0.035, 0.34, 0.76, 0.0175, -0.06), 0x9b8a72);
  for (let i = 1; i <= 5; i++) {                               // floor slabs with a moulded front
    add(box(X1 - X0, 0.018, 0.25, (X0 + X1) / 2, F(i) - 0.009, -0.078), STONE);
    add(box(X1 - X0 + 0.01, 0.01, 0.02, (X0 + X1) / 2, F(i) - 0.005, 0.047), TRIM);
    add(box(X1 - X0 + 0.01, 0.004, 0.012, (X0 + X1) / 2, F(i) - 0.016, 0.047), GOLD);
  }
  // right pier with quoins
  add(box(0.055, F(5), 0.27, X1 + 0.027, F(5) / 2, -0.066), STONE);
  for (let k = 0; k < 17; k++) add(box(k % 2 ? 0.066 : 0.056, 0.026, 0.02, X1 + 0.028, 0.06 + k * 0.05, 0.072), TRIM);
  // the rounded corner tower
  add(cyl(0.095, 0.095, 0.95, 0.32, 0.475, -0.05, 32), STONE);
  for (let i = 0; i <= 5; i++) add(cyl(0.104, 0.104, 0.016, 0.32, Math.max(0.03, F(i) - 0.006), -0.05, 32), TRIM);
  add(cyl(0.1, 0.1, 0.03, 0.32, 0.965, -0.05, 32), TRIM);
  add(turned([[0.098, 0], [0.095, 0.03], [0.075, 0.07], [0.038, 0.098], [0.008, 0.11], [0.001, 0.11]], 0.32, 0.978, -0.05, 28), ROOF);
  add(orb(0.014, 0.32, 1.095, -0.05), GOLD); add(cyl(0.004, 0.004, 0.09, 0.32, 1.14, -0.05, 6), GOLD);
  // parapet, roof garden and a clock-free pediment
  for (let k = 0; k < 17; k++) add(cyl(0.006, 0.008, 0.032, X0 + 0.025 + k * 0.05, F(5) + 0.016, 0.04, 8), TRIM);
  add(box(X1 - X0 + 0.05, 0.01, 0.022, (X0 + X1) / 2 + 0.02, F(5) + 0.036, 0.04), TRIM);
  for (const x of [0.48, 0.62, 1.02, 1.19]) {
    add(box(0.075, 0.028, 0.06, x, F(5) + 0.014, -0.06), 0x9a5a3a);
    for (let k = 0; k < 5; k++) add(orb(0.022 + 0.008 * rand(k, 2), x - 0.026 + k * 0.013, F(5) + 0.04 + 0.012 * rand(k + x * 9, 3), -0.06 + 0.02 * rand(k, 4)), k % 2 ? 0x4f9a4a : 0x2f7a42);
  }
  add(cyl(0.004, 0.004, 0.085, 0.82, F(5) + 0.042, -0.06, 6), DARK);
  add(turned([[0.075, 0], [0.05, 0.022], [0.001, 0.036]], 0.82, F(5) + 0.075, -0.06), 0xc8434a);
  // flags' poles on the pier
  add(cyl(0.004, 0.004, 0.14, X1 + 0.027, F(5) + 0.07, -0.02, 6), GOLD); add(orb(0.009, X1 + 0.027, F(5) + 0.143, -0.02), GOLD);
  return still(1, P, 'stone front', { glow: 0.2 });
}

// lit things: walls of each floor, the tower's windows and its show window
export function lit() {
  const P = [], add = (g, c) => P.push([g, c]);
  const walls = [0xb9787a, 0xb98a56, 0x6f8f8a, 0x8d7aa8, 0xc09a5c];
  for (let i = 0; i < 5; i++) {
    add(box(X1 - X0, FH - 0.018, 0.012, (X0 + X1) / 2, F(i) + (FH - 0.018) / 2, BACK), walls[i]);
    for (let k = 0; k < 6; k++) add(box(0.006, FH - 0.04, 0.006, X0 + 0.02 + k * 0.156, F(i) + 0.072, BACK + 0.008), TRIM);
    for (const x of [0.56, 1.02]) { add(cyl(0.0015, 0.0015, 0.02, x, F(i) + FH - 0.028, -0.06, 5), DARK); add(orb(0.014, x, F(i) + FH - 0.043, -0.06, 1, 0.8, 1), 0xfff1c0); }
  }
  for (let i = 1; i < 5; i++) for (const a of [-0.5, 0.25]) {   // tower windows, round-headed
    const x = 0.32 + 0.096 * Math.sin(a), z = -0.05 + 0.096 * Math.cos(a), w = new THREE.Shape();
    w.moveTo(-0.022, -0.045); w.lineTo(0.022, -0.045); w.lineTo(0.022, 0.025); w.absarc(0, 0.025, 0.022, 0, Math.PI); w.lineTo(-0.022, -0.045);
    add(new THREE.ExtrudeGeometry(w, { depth: 0.006, bevelEnabled: false }).rotateY(a).translate(x, F(i) + 0.077, z), PANE);
    add(box(0.004, 0.09, 0.004, 0, 0, 0, 0.001).rotateY(a).translate(x + 0.008 * Math.sin(a), F(i) + 0.08, z + 0.008 * Math.cos(a)), DARK);
    add(box(0.056, 0.008, 0.012, 0, 0, 0, 0.001).rotateY(a).translate(x, F(i) + 0.027, z + 0.002), TRIM);
  }
  // the big show window at the foot of the tower, a dress in it, under a striped awning
  add(box(0.13, 0.115, 0.012, 0.325, 0.1, 0.045), 0xffe6ae);
  add(turned([[0.028, 0], [0.012, 0.038], [0.017, 0.058], [0.008, 0.068], [0.001, 0.068]], 0.325, 0.054, 0.06), 0xc92f55); add(orb(0.011, 0.325, 0.135, 0.06), 0xf0c8a8);
  for (const x of [0.26, 0.39]) add(box(0.008, 0.125, 0.012, x, 0.1, 0.056), DARK);
  for (let k = 0; k < 7; k++) add(box(0.022, 0.008, 0.06, 0, 0, 0, 0.002).rotateX(0.5).translate(0.259 + k * 0.022, 0.166, 0.068), k % 2 ? 0xfff6e0 : 0xc23a44);
  return still(1, P, 'lit rooms', { glow: 0.5 });
}

// the goods: perfume and jewels, hats and bags, clothes, pots and dishes, shoes
export function goods() {
  const P = [], add = (g, c) => P.push([g, c]);
  const counter = (x, y, w, c) => { add(box(w, 0.036, 0.05, x, y + 0.018, -0.1), c); add(box(w + 0.01, 0.006, 0.058, x, y + 0.039, -0.1), TRIM); };
  { const y = F(0), c = [0xe86a9a, 0x66c4d8, 0xd9a944, 0xa678d8];
    counter(0.53, y, 0.18, 0x7a3a4a); counter(1.02, y, 0.16, 0x7a3a4a);
    for (let k = 0; k < 6; k++) { const x = 0.465 + k * 0.027, h = 0.022 + 0.012 * (k % 3); add(box(0.017, h, 0.017, x, y + 0.042 + h / 2, -0.09), c[k % 4]); add(orb(0.007, x, y + 0.048 + h, -0.09), GOLD); }
    for (let k = 0; k < 4; k++) { const x = 0.97 + k * 0.034; add(arc(0.012, 0.0035, x, y + 0.056, -0.085, Math.PI * 2), GOLD); add(orb(0.006, x, y + 0.07, -0.085), k % 2 ? 0x8fe8ff : 0xff7aa0); }
    for (const x of [0.6, 0.95]) { add(cyl(0.003, 0.006, 0.04, x, y + 0.062, -0.1, 8), GOLD); add(cyl(0.01, 0.019, 0.022, x, y + 0.09, -0.1), 0xfff3b8); } }
  { const y = F(1), hat = (x, h, c) => {
      add(cyl(0.004, 0.009, h, x, y + h / 2, -0.09, 8), DARK); add(cyl(0.032, 0.032, 0.005, x, y + h, -0.09, 18), c);
      add(orb(0.018, x, y + h + 0.005, -0.09, 1, 1.05, 1, 14), c); add(cyl(0.0188, 0.0188, 0.006, x, y + h + 0.008, -0.09), DARK); };
    hat(0.455, 0.06, 0xc8434a); hat(0.53, 0.09, 0x2f5a8a); hat(0.605, 0.052, 0xe0b25a);
    for (let r = 0; r < 2; r++) { add(box(0.15, 0.007, 0.05, 1.04, y + 0.008 + r * 0.065, -0.13), DARK);
      for (let k = 0; k < 3; k++) { const x = 0.99 + k * 0.05, c = [0x9a4a2a, 0x2a2a3a, 0xd86a8a, 0x3a7a5a][(k + r * 2) % 4], yy = y + 0.03 + r * 0.065;
        add(box(0.036, 0.03, 0.022, x, yy, -0.125, 0.006), c); add(arc(0.012, 0.0028, x, yy + 0.015, -0.12), c); add(orb(0.0035, x, yy + 0.008, -0.111), GOLD); } } }
  { const y = F(2);
    const stand = (x) => { add(cyl(0.022, 0.026, 0.006, x, y + 0.003, -0.09), DARK); add(cyl(0.003, 0.003, 0.04, x, y + 0.025, -0.09, 6), DARK); };
    [[0.455, 0xd8405a], [0.6, 0x3fa08a]].forEach(([x, c]) => { stand(x); add(turned([[0.001, 0], [0.034, 0], [0.012, 0.05], [0.019, 0.078], [0.016, 0.088], [0.006, 0.093], [0.001, 0.093]], x, y + 0.028, -0.09), c); add(orb(0.007, x, y + 0.128, -0.09), DARK); });
    [[0.528, 0x2a3458], [1.0, 0x55565e], [1.075, 0x6a4632]].forEach(([x, c]) => { stand(x);
      add(turned([[0.001, 0], [0.022, 0], [0.02, 0.035], [0.029, 0.064], [0.022, 0.074], [0.007, 0.08], [0.001, 0.08]], x, y + 0.045, -0.09), c);
      add(box(0.012, 0.034, 0.004, x, y + 0.103, -0.064, 0.001), 0xffffff); add(box(0.005, 0.032, 0.004, x, y + 0.1, -0.061, 0.001), 0xc8343a);
      add(orb(0.007, x, y + 0.132, -0.09), DARK); }); }
  { const y = F(3), pot = (x, yy, r, c) => { add(cyl(r, r * 0.9, r * 1.2, x, yy + r * 0.6, -0.11, 18), c); add(orb(r, x, yy + r * 1.2, -0.11, 1, 0.32, 1, 14), c); add(orb(r * 0.25, x, yy + r * 1.55, -0.11), DARK);
      for (const s of [-1, 1]) add(box(r * 0.55, r * 0.22, r * 0.3, x + s * r * 1.15, yy + r * 0.95, -0.11, 0.001), DARK); };
    for (const [x, w] of [[0.53, 0.2], [1.03, 0.17]]) { add(box(w, 0.007, 0.06, x, y + 0.05, -0.12), DARK); add(box(w, 0.007, 0.06, x, y + 0.004, -0.12), DARK); for (const s of [-1, 1]) add(box(0.006, 0.05, 0.05, x + s * w / 2, y + 0.027, -0.12), DARK); }
    pot(0.47, y + 0.054, 0.025, 0xd8522f); pot(0.536, y + 0.054, 0.019, 0x3a7ac0); pot(0.592, y + 0.054, 0.022, 0xe0a83a); pot(1.07, y + 0.054, 0.025, 0x3f9a6a);
    for (let k = 0; k < 5; k++) add(cyl(0.028, 0.022, 0.005, 0.49, y + 0.011 + k * 0.007, -0.1, 18), k % 2 ? 0x3a6ab0 : 0xffffff);
    for (const x of [0.555, 0.6, 0.98, 1.075]) add(turned([[0.001, 0], [0.008, 0], [0.018, 0.022], [0.019, 0.026]], x, y + 0.008, -0.1), 0xffffff);
    add(orb(0.022, 1.0, y + 0.075, -0.11, 1, 0.9, 1, 14), 0xc8ccd6); add(arc(0.019, 0.004, 1.0, y + 0.088, -0.11), DARK); add(box(0.03, 0.007, 0.007, 0.974, y + 0.08, -0.11, 0.001).rotateZ(0), 0xc8ccd6); }
  { const y = F(4), cols = [0x2a2a34, 0x8a4a2a, 0xd86a8a, 0x3a6ab0, 0xf2eee4, 0x3f8a5a, 0xe0a83a];
    for (const [x0, n] of [[0.63, 4], [0.89, 4], [1.0, 0]]) for (let r = 0; r < 3 && n; r++) {
      add(box(n * 0.052, 0.005, 0.045, x0 + (n - 1) * 0.026, y + 0.02 + r * 0.038, -0.15), DARK);
      for (let k = 0; k < n; k++) { const x = x0 + k * 0.052, c = cols[(k + r * 3 + n + Math.round(x0 * 9)) % 7], yy = y + 0.022 + r * 0.038;
        add(orb(0.02, x + 0.003, yy + 0.008, -0.14, 1, 0.42, 0.55), c); add(orb(0.011, x - 0.01, yy + 0.015, -0.14, 0.8, 1, 1, 8), c); } }
    add(box(0.07, 0.022, 0.04, 0.55, y + 0.011, -0.04), 0x8a2a3a); }
  return still(1, P, 'goods', { glow: 0.34 });
}

export function mirror() {
  const g = still(1, [
    [new THREE.TorusGeometry(0.038, 0.006, 8, 36).scale(0.8, 1.45, 1), GOLD], [new THREE.CircleGeometry(0.038, 30).scale(0.8, 1.45, 1), 0xbfe0f0],
    [box(0.004, 0.05, 0.002, -0.007, 0.008, 0.003, 0.0005).rotateZ(-0.5), 0xffffff], [cyl(0.004, 0.004, 0.02, 0, -0.065, 0, 8), GOLD], [cyl(0.018, 0.024, 0.006, 0, -0.075, 0, 14), GOLD],
  ], 'mirror', { glow: 0.4 });
  return g;
}

// a shopper 0.1 tall, coat white so each can be tinted
export function shopperGeo() {
  return still(1, [
    [turned([[0.001, 0.02], [0.024, 0.02], [0.012, 0.066], [0.007, 0.072], [0.001, 0.072]], 0, 0, 0, 10), 0xffffff],
    [orb(0.0135, 0, 0.086, 0), 0xf0c4a0], [orb(0.0145, 0, 0.091, -0.004, 1, 0.9, 1), 0x3a2a28],
    [cyl(0.0042, 0.0042, 0.024, -0.008, 0.012, 0, 6), 0x2a2a38], [cyl(0.0042, 0.0042, 0.024, 0.008, 0.012, 0, 6), 0x2a2a38],
  ], 'shopper', { glow: 0.3 });
}

export function bag(c) {                                      // a paper bag hanging from its handles (origin at the handle's top)
  return still(1, [[box(0.029, 0.034, 0.018, 0, -0.03, 0, 0.002), c], [arc(0.008, 0.0017, 0, -0.013, 0.006), 0xfff6e0], [box(0.029, 0.005, 0.019, 0, -0.016, 0, 0.001), 0xfff6e0]], 'bag', { glow: 0.45 });
}
