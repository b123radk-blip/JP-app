// Props of 生徒: the old school, its brick gate, a tree, the pupils' satchels, collars, cap, book and scooter.
import * as THREE from 'three';
import { still, pillow, ball, tube, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const ground = (z) => Math.max(0, 0.32 - z) * 0.13;                 // the path leans toward the viewer
const box = (w, h, d, x, y, z, e = 0.14, n = 1) => rbox(w, h, d, Math.min(w, h, d) * e, n).translate(x, y, z);

export function yard(u) {
  const slab = (x0, x1, z0, z1, lift) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 8, 8).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getZ(i)) + lift);
    g.computeVertexNormals(); return g;
  };
  const list = [[slab(0.16, 1.46, -0.5, 0.4, -0.008), 0xc9ae84], [slab(0.52, 1.12, -0.4, 0.4, -0.004), 0xdcc9a4]];
  for (let i = 0; i < 46; i++) {                                              // cobbles of the path
    const x = 0.55 + rand(i, 1) * 0.54, z = -0.36 + (i / 46) * 0.72;
    list.push([new THREE.SphereGeometry(0.022 + 0.01 * rand(i, 2), 10, 6).scale(1.3, 0.2, 0.9).translate(x, ground(z) - 0.006, z), i % 2 ? 0xcdb896 : 0xe6d6b6]);
  }
  return still(u, list, 'yard', { glow: 0.2 });
}

export function pillars(u) {                                                  // two brick pillars, a low wall, open iron leaves
  const list = [], brick = [0xb4533a, 0xa8482f, 0xc0603f, 0x9e422d];
  const pillar = (cx, z, w, h, seed) => {
    const y0 = ground(z), n = Math.round(h / 0.042);
    list.push([box(w * 0.9, h, w * 0.9, cx, y0 + h / 2, z), 0xe3d2bd]);
    for (let j = 0; j < n; j++) {
      const cols = j % 2 ? [0.5, 0.5] : [0.25, 0.5, 0.25]; let x = cx - w / 2;
      cols.forEach((f, i) => { list.push([box(w * f - 0.006, 0.036, w, x + w * f / 2, y0 + 0.021 + j * 0.042, z, 0.18), brick[Math.floor(rand(seed + j, i) * 4)]]); x += w * f; });
    }
    const top = y0 + n * 0.042;
    list.push([box(w * 1.24, 0.04, w * 1.24, cx, top + 0.018, z, 0.22), 0xe8ddc8], [box(w * 0.9, 0.028, w * 0.9, cx, top + 0.048, z, 0.3), 0xd9ccb4], [ball(0.042, cx, top + 0.098, z), 0xe8ddc8]);
  };
  pillar(0.49, -0.1, 0.13, 0.75, 3); pillar(1.34, -0.1, 0.13, 0.75, 40);
  const ay = ground(-0.1) + 0.765, iron = 0x2b3440, arc = (lift) => [0, 1, 2, 3, 4, 5, 6].map((i) => [0.53 + i * 0.128, ay + lift + 0.075 * Math.sin(Math.PI * i / 6), -0.1]);
  list.push([tube(arc(0), 0.009, 24), iron], [tube(arc(-0.05), 0.007, 24), iron]);
  arc(0).forEach(([x, y, z], i) => { if (i > 0 && i < 6) list.push([tube([[x, y - 0.05, z], [x, y, z]], 0.006, 1), iron], [ball(0.012, x, y + 0.014, z), 0xd9a83c]); });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 1; i++) list.push([box(0.06, 0.036, 0.07, 1.43 + i * 0.086 - (j % 2) * 0.02, ground(-0.1) + 0.021 + j * 0.042, -0.1, 0.18), brick[(i + j) % 4]]);
  list.push([box(0.08, 0.03, 0.09, 1.43, ground(-0.1) + 0.18, -0.1), 0xe8ddc8]);
  for (const [x0, s] of [[0.53, 1], [1.15, -1]]) {                            // gate leaves, swung back into the yard
    const at = (f) => [x0 + s * f * 0.06, -0.14 - f * 0.2], bar = (a, b, r) => list.push([tube([a, b], r, 1), 0x2b3440]);
    for (let i = 0; i <= 4; i++) {
      const [x, z] = at(i / 4), y = ground(z);
      bar([x, y + 0.02, z], [x, y + 0.36 + 0.03 * Math.sin(Math.PI * i / 4), z], 0.008); list.push([ball(0.013, x, y + 0.375 + 0.03 * Math.sin(Math.PI * i / 4), z), 0xd9a83c]);
    }
    for (const h of [0.08, 0.31]) { const a = at(0), b = at(1); bar([a[0], ground(a[1]) + h, a[1]], [b[0], ground(b[1]) + h, b[1]], 0.009); }
  }
  return still(u, list, 'gate', { glow: 0.28 });
}

export function school(u) {                                                   // old wooden school: cream boards, green trim, a gable with a bell arch
  const z = -0.46, list = [], W = 0xf2e6cc, trim = 0x3f6b5c, roof = 0x7c4a42, y0 = ground(z) + 0.1;
  list.push([box(0.98, 0.14, 0.05, 0.93, ground(z) + 0.04, z), 0x8d8478]);
  const add = (c, w, h, d, x, y, dz = 0, e) => list.push([box(w, h, d, x, y0 + y, z + dz, e), c]);
  add(W, 0.98, 0.6, 0.06, 0.93, 0.3, 0, 0.1);
  for (let j = 1; j < 10; j++) add(0xe2d3b4, 0.98, 0.006, 0.01, 0.93, j * 0.06, 0.032);
  add(roof, 1.04, 0.075, 0.12, 0.93, 0.625, 0.01, 0.3); add(trim, 1.0, 0.022, 0.08, 0.93, 0.575, 0.012);
  const win = (x, y) => {
    add(trim, 0.12, 0.15, 0.02, x, y, 0.035); add(0x86b9d6, 0.096, 0.126, 0.012, x, y, 0.044, 0.1);
    add(W, 0.008, 0.126, 0.008, x, y, 0.052); add(W, 0.096, 0.008, 0.008, x, y, 0.052); add(trim, 0.14, 0.016, 0.035, x, y - 0.082, 0.045, 0.3);
  };
  for (const x of [0.53, 0.68, 1.18, 1.33]) { win(x, 0.42); win(x, 0.19); }
  add(W, 0.3, 0.74, 0.08, 0.93, 0.37, 0.025, 0.1);                            // the middle bay and its gable
  const tri = new THREE.Shape(); tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, 0.29); tri.closePath();
  list.push([G.extrude(tri, 0.07).translate(0.93, y0 + 0.74, z + 0.025), W]);
  for (const s of [-1, 1]) list.push([box(0.37, 0.036, 0.13, 0, 0, 0, 0.3).rotateZ(-s * 1.04).translate(0.93 + s * 0.092, y0 + 0.89, z + 0.035), roof]);
  add(trim, 0.17, 0.2, 0.02, 0.93, 0.79, 0.063, 0.3); add(0x40302c, 0.135, 0.17, 0.012, 0.93, 0.785, 0.073, 0.45);
  add(trim, 0.22, 0.022, 0.05, 0.93, 0.68, 0.075, 0.3);
  add(trim, 0.2, 0.3, 0.02, 0.93, 0.15, 0.066); add(0x6b4a36, 0.16, 0.27, 0.014, 0.93, 0.14, 0.076, 0.1); add(0x3a2a22, 0.006, 0.27, 0.01, 0.93, 0.14, 0.084);
  list.push([G.sphere(0.012, 0.91, y0 + 0.14, z + 0.09), 0xd9a83c], [G.sphere(0.012, 0.95, y0 + 0.14, z + 0.09), 0xd9a83c]);
  return still(u, list, 'school', { glow: 0.3 });
}

export function bell(u) {                                                     // hangs from its own pivot
  const g = new THREE.Group(); g.name = 'bell';
  g.add(still(u, [[tube([[0, 0.008, 0], [0, -0.02, 0]], 0.008, 3), 0x3a2a22],
    [G.lathe([[0.001, -0.015], [0.02, -0.02], [0.028, -0.045], [0.034, -0.085], [0.052, -0.11], [0.042, -0.11], [0.001, -0.105]], 0, 0, 0), 0xe0a93a],
    [ball(0.016, 0, -0.118, 0), 0x7a5a22]], 'bell-body', { glow: 0.35, roughness: 0.35 }));
  return g;
}

export function tree(u) {
  const x = 0.37, z = -0.3, y0 = ground(z) + 0.2, list = [[tube([[x, y0 - 0.2, z], [x - 0.01, y0 + 0.28, z], [x + 0.015, y0 + 0.55, z]], 0.028, 12), 0x6e4a32],
    [tube([[x, y0 + 0.36, z], [x + 0.08, y0 + 0.52, z], [x + 0.11, y0 + 0.66, z]], 0.015, 10), 0x6e4a32]];
  const greens = [0x5b9a3c, 0x6fae44, 0x86bd4c, 0x4c8636];
  const blobs = [[0, 0.72, 0.14], [-0.08, 0.62, 0.1], [0.11, 0.66, 0.1], [0.02, 0.85, 0.1]];
  for (const [dx, y, r] of blobs) list.push([ball(r * 0.82, x + dx, y0 + y, z - 0.02), 0x4c8636]);
  for (let i = 0; i < 150; i++) {
    const [dx, y, r] = blobs[i % 4], a = rand(i, 1) * 6.283, c = rand(i, 2) * 2 - 1, s = Math.sqrt(1 - c * c);
    const leaf = new THREE.SphereGeometry(0.028, 6, 4).scale(1.2, 0.8, 0.5).rotateZ(rand(i, 3) * 3).translate(x + dx + r * s * Math.cos(a), y0 + y + r * c, z - 0.02 + r * s * Math.sin(a) * 0.7);
    list.push([leaf, greens[i % 4]]);
  }
  return still(u, list, 'tree', { glow: 0.3 });
}

// on a child's torso (hips at y = 0): a leather school satchel on one hip, its strap over the other shoulder
export function satchel(u, s = 1, color = 0x8a5228) {
  const x = s * 0.118;
  return still(u, [[box(0.062, 0.096, 0.13, x, -0.004, 0.005, 0.3), color], [box(0.066, 0.05, 0.134, x + s * 0.003, 0.028, 0.005, 0.35), 0x6c3c1c], [ball(0.01, x + s * 0.038, 0.012, 0.005), 0xf0c24a],
    [tube([[x, 0.035, 0.05], [s * 0.05, 0.075, 0.086], [-s * 0.02, 0.13, 0.077], [-s * 0.062, 0.185, 0.02], [-s * 0.03, 0.17, -0.07], [s * 0.05, 0.09, -0.082], [x, 0.035, -0.05]], 0.009, 40), 0x6c3c1c]], 'satchel');
}
export function sailor(u, color = 0x1d2a52) {                                 // the collar, its white line and the red kerchief
  const v = (s, dy, r) => tube([[s * 0.052, 0.178 + dy, 0.042], [s * 0.04, 0.146 + dy, 0.07], [0, 0.11 + dy, 0.082]], r, 16);
  return still(u, [[v(1, 0, 0.017), color], [v(-1, 0, 0.017), color], [box(0.13, 0.085, 0.02, 0, 0.13, -0.077, 0.3), color], [v(1, -0.007, 0.0035).translate(0, 0, 0.014), 0xffffff], [v(-1, -0.007, 0.0035).translate(0, 0, 0.014), 0xffffff],
    [ball(0.019, 0, 0.11, 0.09, 1.1, 0.9, 0.6), 0xe0333c], [box(0.022, 0.06, 0.012, -0.012, 0.076, 0.088, 0.5).rotateZ(0), 0xe0333c], [box(0.022, 0.05, 0.012, 0.014, 0.08, 0.088, 0.5), 0xc92a34]], 'sailor-collar');
}
export function flyTie(u) {                                                   // pivot at the knot
  const g = new THREE.Group(); g.name = 'tie';
  g.add(still(u, [[ball(0.017, 0, 0, 0, 1.1, 0.9, 0.7), 0xd4303a], [box(0.034, 0.115, 0.012, 0, -0.06, 0, 0.45), 0xd4303a], [box(0.036, 0.012, 0.014, 0, -0.07, 0, 0.3), 0xf2c14e]], 'tie-cloth'));
  return g;
}
export function cap(u) {                                                      // a navy school cap, its rim at y = 0
  return still(u, [[G.dome(0.128, 0.085, 0, 0, 0), 0x1d2a52], [ring(0.124, 0.012, 0, 0.004, 0), 0x131c3a], [ball(0.075, 0, 0.002, 0.115, 1.15, 0.14, 0.75, 18), 0x131c3a],
    [ball(0.018, 0, 0.038, 0.122, 1, 1, 0.5), 0xf0c24a], [ball(0.012, 0, 0.086, 0), 0x131c3a]], 'cap');
}
export function book(u) {
  const leaf = (s) => [[box(0.092, 0.115, 0.014, s * 0.046, 0, 0, 0.12).rotateY(-s * 0.32), 0x2f7d5b], [box(0.08, 0.102, 0.006, s * 0.043, 0, -0.01, 0.1).rotateY(-s * 0.32), 0xfbf4e0]];
  return still(u, [...leaf(1), ...leaf(-1)], 'book');
}
export function scooter(u) {                                                  // faces +z; the deck's middle at the origin
  const wheel = (z) => [[new THREE.TorusGeometry(0.034, 0.015, 10, 24).rotateY(Math.PI / 2).translate(0, 0.048, z), 0x262830], [G.cyl(0.017, 0.017, 0.03, 0, 0.048, z, 0, 0, Math.PI / 2), 0xdfe3e8]];
  return still(u, [...wheel(-0.13), ...wheel(0.15), [box(0.085, 0.022, 0.25, 0, 0.055, 0.0, 0.3), 0x2aa8a0], [tube([[0, 0.06, 0.11], [0, 0.11, 0.14], [0, 0.34, 0.12]], 0.011, 16), 0xdfe3e8],
    [tube([[-0.075, 0.34, 0.12], [0.075, 0.34, 0.12]], 0.011, 4), 0xdfe3e8], [ball(0.017, -0.078, 0.34, 0.12), 0x262830], [ball(0.017, 0.078, 0.34, 0.12), 0x262830]], 'scooter');
}
export function farPupil() {                                                  // a simple pupil for the crowd behind, unit u = 1, feet at 0
  const skin = 0xf2c6a0, navy = 0x26345e, orb = (r, x, y, z, sy = 1, seg = 12) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(1, sy, 1).translate(x, y, z);
  const limb = (r, len, x, y, rz = 0) => new THREE.CapsuleGeometry(r, len, 2, 6).rotateZ(rz).translate(x, y, 0);
  return [[rbox(0.11, 0.14, 0.085, 0.035, 1).translate(0, 0.19, 0), navy], [orb(0.085, 0, 0.345, 0), skin], [orb(0.09, 0, 0.365, -0.016, 0.92), 0x3a2618],
    [orb(0.008, -0.03, 0.34, 0.082, 1, 6), 0x2a1c18], [orb(0.008, 0.03, 0.34, 0.082, 1, 6), 0x2a1c18], [limb(0.022, 0.09, -0.028, 0.065), navy], [limb(0.022, 0.09, 0.028, 0.065), navy],
    [limb(0.017, 0.085, -0.07, 0.19, -0.25), navy], [limb(0.017, 0.085, 0.07, 0.19, 0.25), navy], [rbox(0.045, 0.07, 0.075, 0.012, 1).translate(0.085, 0.14, 0), 0x8a5228]];
}
