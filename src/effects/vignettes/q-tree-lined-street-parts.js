// Props of q-tree-lined-street. Everything is modelled in "street space" (X across from the middle, Y up, z = -distance, 0 near
// to 1 at the fountain) and bent into one perspective by warp(): that is how the street runs away from us inside the card.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';

const CX = 0.82, EYE = 0.46, K = 2.8, FAR = 1 / (1 + K * 1.2);
export const persp = (d) => 1 / (1 + K * d);
export function place(X, Y, d) {                                    // street point -> [plan x, y, z, scale]
  const s = persp(d);
  return [CX + X * s, EYE + (Y - EYE) * s, -0.4 + 0.68 * (s - FAR) / (1 - FAR), s];
}
export function warp(g) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = place(p.getX(i), p.getY(i), Math.max(-0.02, -p.getZ(i))); p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}
const box = (x0, x1, y0, y1, d0, d1) => warp(new THREE.BoxGeometry(x1 - x0, y1 - y0, d1 - d0).translate((x0 + x1) / 2, (y0 + y1) / 2, -(d0 + d1) / 2));
const orb = (r, X, Y, d, sx = 1, sy = 1, sz = 1, seg = 8) => warp(ball(r, X, Y, -d, sx, sy, sz, seg));
const pipe = (pts, r, seg = 10) => warp(tube(pts.map(([X, Y, d]) => [X, Y, -d]), r, seg));

export function road(u) {
  const list = [], add = (g, c) => list.push([g, c]);
  add(box(-0.34, 0.34, -0.05, 0, 0, 1.12), 0x8c8378);
  for (const s of [-1, 1]) {
    add(box(s < 0 ? -0.63 : 0.34, s < 0 ? -0.34 : 0.63, -0.05, 0.014, 0, 1.12), 0xcfc0a4);
    add(box(s * 0.34 - 0.012, s * 0.34 + 0.012, 0, 0.022, 0, 1.12), 0xe9dfc9);
    for (let i = 1; i < 16; i++) { const d = 1.1 * (i / 16) ** 1.5; add(box(s < 0 ? -0.62 : 0.355, s < 0 ? -0.355 : 0.62, 0.014, 0.016, d, d + 0.005), 0xa89a80); }
  }
  for (let r = 0; r < 34; r++) {
    const d = 0.004 + 1.08 * (r / 34) ** 1.35, gap = 1.08 * (((r + 1) / 34) ** 1.35 - (r / 34) ** 1.35);
    for (let c = 0; c < 11; c++) {
      const X = -0.31 + c * 0.062 + (r % 2 ? 0.016 : -0.012);
      add(orb(0.028, X, -0.001, d + gap / 2, 1, 0.22, Math.max(0.2, gap / 0.064), 7), [0xb3a999, 0xa39889, 0xc2b8a6, 0x978e82][(r * 3 + c * 7) % 4]);
    }
  }
  return still(u, list, 'street-stones', { glow: 0.22 });
}

export const BLOCKS = [[0, 0.13], [0.13, 0.29], [0.29, 0.47], [0.47, 0.69], [0.69, 0.92], [0.92, 1.12]];
export function houses(u) {
  const list = [], add = (g, c) => list.push([g, c]);
  const walls = [0xd98f6a, 0xf0dcae, 0xb9c4bd, 0xe6b877, 0xeed6c4, 0xc9a58a];
  for (const s of [-1, 1]) BLOCKS.forEach(([d0, d1], i) => {
    const n = (i + (s > 0 ? 3 : 0)) % 6, H = [0.93, 1.02, 0.88, 0.98, 0.9, 1.0][n], w = d1 - d0;
    const face = (a, b, y0, y1, out, c) => add(box(s > 0 ? 0.63 - out : -0.66, s > 0 ? 0.66 : -0.63 + out, y0, y1, a, b), c);
    face(d0, d1 - 0.004, 0, H, 0, walls[n]);
    face(d0, d1, H, H + 0.035, 0.035, 0x8f5446);                     // eaves
    face(d0, d1, 0.285, 0.3, 0.018, 0xf7efdd);                       // the band over the ground floor
    const door = d0 + w * 0.62;
    face(door - w * 0.02, door + w * 0.22, 0, 0.245, 0.008, 0xf7efdd);
    face(door, door + w * 0.2, 0.008, 0.23, 0.014, [0x3f6b5a, 0x7a3b32, 0x2f4d73][n % 3]);
    face(d0 + w * 0.1, d0 + w * 0.48, 0.06, 0.225, 0.008, 0xf7efdd);  // shop window
    face(d0 + w * 0.13, d0 + w * 0.45, 0.075, 0.21, 0.012, 0x51708a);
    face(d0 + w * 0.06, d0 + w * 0.52, 0.232, 0.262, 0.055, [0xc8453c, 0x2f7f68, 0xe2a22f][n % 3]);   // awning
    for (let row = 0; row < 3; row++) for (let k = 0; k < 2; k++) {
      const y = 0.345 + row * 0.19, a = d0 + w * (0.14 + k * 0.45), b = a + w * 0.26;
      if (y + 0.13 > H) continue;
      face(a - w * 0.02, b + w * 0.02, y - 0.012, y + 0.132, 0.007, 0xfaf4e6);
      face(a, b, y, y + 0.12, 0.011, 0x5b7690);
      face((a + b) / 2 - 0.0025, (a + b) / 2 + 0.0025, y, y + 0.12, 0.013, 0xfaf4e6);
      for (const e of [a - w * 0.085, b + w * 0.02]) face(e, e + w * 0.065, y, y + 0.12, 0.012, [0x5f8a72, 0x8a5a48, 0x5a7396][n % 3]);
    }
    if (H > 0.6) {                                                    // balcony over the first floor
      face(d0 + w * 0.06, d1 - w * 0.06, 0.322, 0.338, 0.06, 0xe4d8c0);
      face(d0 + w * 0.06, d1 - w * 0.06, 0.39, 0.398, 0.062, 0x3a3a42);
      for (let k = 0; k <= 8; k++) { const d = d0 + w * (0.065 + k * 0.108); face(d, d + 0.0035, 0.335, 0.395, 0.06, 0x3a3a42); }
    }
  });
  return still(u, list, 'house-fronts', { glow: 0.24 });
}

export const TREES = [0.07, 0.22, 0.4, 0.62, 0.9];
export function branches(s, d) {                                    // the limbs of one tree: they reach over and meet
  return [[[s * 0.4, 0.62, d], [s * 0.37, 0.83, d], [s * 0.2, 0.99, d], [s * 0.0, 1.03, d]],
    [[s * 0.41, 0.66, d], [s * 0.5, 0.88, d + 0.02], [s * 0.54, 1.02, d + 0.03]],
    [[s * 0.4, 0.73, d], [s * 0.26, 0.85, d - 0.03], [s * 0.22, 0.9, d - 0.04]],
    [[s * 0.33, 0.9, d], [s * 0.34, 1.04, d + 0.03]]];
}
export function trees(u) {
  const list = [], add = (g, c) => list.push([g, c]), bark = 0x8d8468;
  for (const s of [-1, 1]) for (const d of TREES) {
    add(pipe([[s * 0.43, 0, d], [s * 0.425, 0.3, d], [s * 0.41, 0.55, d], [s * 0.4, 0.68, d]], 0.028, 12), bark);
    add(pipe([[s * 0.43, 0, d], [s * 0.43, 0.07, d]], 0.038, 3), 0x766c54);
    for (const [i, b] of branches(s, d).entries()) add(pipe(b, i ? 0.009 : 0.014, 14), bark);
    for (let i = 0; i < 9; i++) add(orb(0.015, s * 0.425 - 0.018 * s, 0.07 + i * 0.06, d - 0.004 + (i % 3 - 1) * 0.008, 0.8, 1.5, 0.9, 6), i % 2 ? 0xc9c3a0 : 0x6f6a4e);
  }
  return still(u, list, 'plane-trees', { glow: 0.25 });
}

export function furniture(u) {                                      // lamp posts, benches, cafe tables, a kiosk, the fountain
  const list = [], add = (g, c) => list.push([g, c]), iron = 0x2d3a3c;
  for (const s of [-1, 1]) for (const d of [0.15, 0.5]) {
    add(pipe([[s * 0.365, 0, d], [s * 0.365, 0.4, d]], 0.008, 4), iron);
    add(orb(0.018, s * 0.365, 0.025, d, 1, 1.6, 1), iron); add(orb(0.026, s * 0.365, 0.428, d, 1, 1.15, 1, 12), 0xfff1c0); add(orb(0.022, s * 0.365, 0.458, d, 1.3, 0.45, 1.3), iron);
  }
  for (const [X, d] of [[-0.5, 0.3], [0.5, 0.55]]) {                 // benches
    add(box(X - 0.04, X + 0.04, 0.065, 0.08, d, d + 0.09), 0x9a5f30);
    add(box(X + (X < 0 ? -0.052 : 0.04), X + (X < 0 ? -0.04 : 0.052), 0.09, 0.14, d, d + 0.09), 0x9a5f30);
    for (const e of [d + 0.008, d + 0.075]) add(box(X - 0.035, X + 0.035, 0, 0.065, e, e + 0.008), iron);
  }
  for (const d of [0.035, 0.115]) {                                  // cafe tables and chairs, right
    add(orb(0.05, 0.52, 0.108, d, 1, 0.14, 0.55, 14), 0xf6f2e8); add(pipe([[0.52, 0, d], [0.52, 0.105, d]], 0.006, 2), iron);
    for (const e of [-0.04, 0.04]) { add(orb(0.026, 0.53, 0.07, d + e, 1, 0.2, 0.5), 0xc8453c); add(pipe([[0.53, 0, d + e], [0.53, 0.07, d + e]], 0.004, 2), iron); add(orb(0.026, 0.54, 0.12, d + e * 1.3, 1, 1.1, 0.12), 0xc8453c); }
  }
  add(warp(G.cyl(0.075, 0.075, 0.2, -0.51, 0.1, -0.09, 0, 0, 0, 20)), 0x2f6b55);          // the kiosk
  add(warp(G.cyl(0.078, 0.078, 0.07, -0.51, 0.14, -0.09, 0, 0, 0, 20)), 0xf2dfa8);
  add(warp(lathe([[0.001, 0.275], [0.03, 0.262], [0.075, 0.23], [0.11, 0.2], [0.001, 0.2]], 1, 24).translate(-0.51, 0, -0.09)), 0x255443);
  add(orb(0.016, -0.51, 0.29, 0.09), 0xd9a441);
  const F = 0.98;                                                    // the fountain at the end
  add(warp(lathe([[0.001, 0], [0.19, 0], [0.22, 0.09], [0.24, 0.1], [0.22, 0.12], [0.19, 0.1], [0.001, 0.09]], 0.4, 28).translate(0, 0, -F)), 0xe8e2d2);
  add(orb(0.19, 0, 0.098, F, 1, 0.06, 0.4, 20), 0x6fc3e0);
  add(warp(lathe([[0.001, 0.09], [0.045, 0.09], [0.03, 0.2], [0.1, 0.24], [0.105, 0.26], [0.001, 0.25]], 0.5, 24).translate(0, 0, -F)), 0xf4efe2);
  add(pipe([[0, 0.25, F], [0, 0.42, F]], 0.013, 4), 0xd4f2fc);
  for (const s of [-1, 1]) add(pipe([[0, 0.42, F], [s * 0.07, 0.4, F], [s * 0.14, 0.27, F], [s * 0.17, 0.11, F]], 0.008, 14), 0xc2ebfa);
  add(box(-0.55, 0.55, 0, 0.5, 1.13, 1.15), 0xd7c3a8);               // the house that closes the street
  add(box(-0.6, 0.6, 0.5, 0.56, 1.12, 1.15), 0x8f5446);
  for (let i = -3; i <= 3; i++) for (const y of [0.16, 0.34]) add(box(i * 0.14 - 0.035, i * 0.14 + 0.035, y, y + 0.11, 1.12, 1.13), 0x6d8598);
  return still(u, list, 'street-things', { glow: 0.26 });
}

function figure(u, list, name) { const m = still(u, list, name, { glow: 0.3 }); return m; }
export function walker(u, coat, trouser, hair, name) {             // faces +z, about 0.27 tall
  const g = new THREE.Group(); g.name = name;
  const body = [[lathe([[0.001, 0.205], [0.022, 0.202], [0.038, 0.18], [0.035, 0.14], [0.043, 0.09], [0.001, 0.092]], 0.72, 16), coat],
    [ball(0.031, 0, 0.234, 0, 1, 1.05, 1, 14), 0xf0c29a], [ball(0.033, 0, 0.246, -0.008, 1.02, 0.92, 1.02, 14), hair]];
  for (const s of [-1, 1]) body.push([tube([[s * 0.033, 0.19, 0], [s * 0.05, 0.15, 0.004], [s * 0.051, 0.105, 0.012]], 0.01, 8), coat], [ball(0.009, s * 0.051, 0.098, 0.012), 0xf0c29a], [ball(0.0038, s * 0.011, 0.237, 0.029), 0x2a1e1c]);
  g.add(figure(u, body, `${name}-body`));
  const legs = [-1, 1].map((s) => {
    const leg = new THREE.Group(); leg.position.set(s * 0.018 * u, 0.1 * u, 0); g.add(leg);
    leg.add(figure(u, [[tube([[0, 0, 0], [0, -0.085, 0]], 0.014, 4), trouser], [ball(0.016, 0, -0.088, 0.01, 1, 0.75, 1.6), 0x35292a]], `${name}-leg`));
    return leg;
  });
  return { g, legs };
}

export function dog(u) {                                            // faces +x, carries a long loaf crosswise
  const g = new THREE.Group(); g.name = 'dog'; const fur = 0xd98b3a, pale = 0xf8ead0;
  const list = [[ball(0.045, -0.01, 0.085, 0, 1.45, 0.92, 0.85, 14), fur], [ball(0.034, 0.02, 0.07, 0, 1.1, 0.9, 0.9), pale], [ball(0.036, 0.062, 0.13, 0, 1, 1, 1, 14), fur], [ball(0.02, 0.09, 0.118, 0, 1.2, 0.8, 1), pale], [ball(0.008, 0.115, 0.123, 0), 0x2a1e1c],
    [tube([[-0.07, 0.1, 0], [-0.1, 0.13, 0], [-0.085, 0.16, 0]], 0.011, 10), fur]];
  for (const s of [-1, 1]) list.push([G.cyl(0.001, 0.015, 0.035, 0.052, 0.168, s * 0.022, s * 0.25, 0, 0, 8), fur], [ball(0.0055, 0.09, 0.14, s * 0.02), 0x2a1e1c]);
  list.push([G.capsule(0.015, 0.17, 0, 0, 0, 0).rotateZ(1.25).rotateY(0.25).translate(0.108, 0.105, 0.006), 0xe0a54a]);
  for (let i = -3; i <= 3; i += 2) list.push([ball(0.008, 0.108 - i * 0.024 * 0.949, 0.118 + i * 0.024 * 0.315, 0.012, 1.3, 0.8, 1), 0xf6d28c]);
  g.add(figure(u, list, 'dog-body'));
  const legs = [[0.035, 0.022], [0.035, -0.022], [-0.05, 0.022], [-0.05, -0.022]].map(([x, z]) => {
    const leg = new THREE.Group(); leg.position.set(x * u, 0.07 * u, z * u); g.add(leg);
    leg.add(figure(u, [[tube([[0, 0, 0], [0, -0.06, 0]], 0.011, 3), fur], [ball(0.013, 0.006, -0.062, 0, 1.3, 0.7, 1), pale]], 'dog-leg'));
    return leg;
  });
  return { g, legs };
}

export function cyclist(u) {                                        // rides toward us (+z)
  const g = new THREE.Group(); g.name = 'cyclist';
  const list = [], add = (x, c) => list.push([x, c]), red = 0xd23b2e;
  for (const z of [-0.07, 0.07]) { add(G.torus(0.052, 0.008, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2 - 0.45).translate(0, 0.06, z), 0x24262c); }
  add(tube([[0, 0.06, -0.07], [0, 0.11, -0.025], [0, 0.11, 0.045], [0, 0.06, 0.07]], 0.0065, 16), red);
  add(tube([[0, 0.11, 0.045], [0, 0.155, 0.055]], 0.006, 4), red); add(tube([[-0.04, 0.156, 0.052], [0, 0.158, 0.058], [0.04, 0.156, 0.052]], 0.006, 8), 0x2a2a30);
  add(tube([[0, 0.14, -0.025], [0, 0.2, 0.005]], 0.028, 6), 0x2f7fd0);
  add(ball(0.031, 0, 0.253, 0.015, 1, 1.05, 1, 14), 0xf0c29a); add(ball(0.034, 0, 0.27, 0.005, 1.05, 0.8, 1.05, 14), 0xf2c230);
  for (const s of [-1, 1]) { add(tube([[s * 0.025, 0.2, 0.01], [s * 0.045, 0.175, 0.035], [s * 0.04, 0.156, 0.052]], 0.01, 8), 0x2f7fd0); add(ball(0.004, s * 0.011, 0.256, 0.045), 0x2a1e1c); }
  g.add(figure(u, list, 'bicycle'));
  const legs = [-1, 1].map((s) => {
    const leg = new THREE.Group(); leg.position.set(s * 0.022 * u, 0.135 * u, -0.02 * u); g.add(leg);
    leg.add(figure(u, [[tube([[0, 0, 0], [s * 0.012, -0.035, 0.045], [s * 0.006, -0.085, 0.025]], 0.012, 10), 0x3a3f55], [ball(0.014, s * 0.006, -0.088, 0.032, 1, 0.7, 1.5), 0x35292a]], 'bike-leg'));
    return leg;
  });
  return { g, legs };
}

export function broom(u) {                                          // the hand end at the origin, bristles down and to +x
  return still(u, [[tube([[0, 0, 0], [0.075, -0.11, 0.015]], 0.006, 4), 0xb07a3c], [ball(0.032, 0.083, -0.125, 0.017, 1.1, 0.65, 0.8), 0xd9b25a]], 'broom');
}

export function leafClump() {                                       // nine small curved leaves, unit size
  const g = new THREE.BufferGeometry(), pos = [], nor = [], idx = [];
  const base = [[-1, 0, 0], [-0.4, 0.55, 0.18], [0.35, 0.45, 0.14], [1.05, 0, -0.05], [0.35, -0.45, 0.14], [-0.4, -0.55, 0.18]];
  const m = new THREE.Matrix4(), e = new THREE.Euler(), v = new THREE.Vector3();
  for (let n = 0; n < 9; n++) {
    const a = n * 2.4, r = 0.028 * Math.sqrt((n + 0.4) / 9), off = pos.length / 3;
    m.makeRotationFromEuler(e.set(Math.sin(n * 1.7) * 0.6, Math.cos(n * 2.9) * 0.6, a * 1.3));
    for (const p of base) { v.set(p[0] * 0.019, p[1] * 0.019, p[2] * 0.019).applyMatrix4(m); pos.push(v.x + r * Math.cos(a), v.y + r * Math.sin(a), v.z + ((n % 3) - 1) * 0.012); v.set(0, 0.25, 1).normalize(); nor.push(v.x, v.y, v.z); }
    idx.push(off, off + 1, off + 5, off + 1, off + 4, off + 5, off + 1, off + 2, off + 4, off + 2, off + 3, off + 4);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
