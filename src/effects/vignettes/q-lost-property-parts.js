// Props for q-lost-property: the office, the tagged things left behind, the trolley and its crocodile, briefcase and hat.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox, mat } from './scene-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, x, y, z, r = 0.006) => (Math.min(w, h, d) < 0.012 ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, Math.min(r, Math.min(w, h, d) * 0.3), 2)).translate(x, y, z);
const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0, seg = 16) => new THREE.CylinderGeometry(r0, r1, h, seg).rotateX(rx).rotateZ(rz).translate(x, y, z);
const tor = (R, r, x, y, z, arc = Math.PI * 2, rz = 0) => new THREE.TorusGeometry(R, r, 8, 24, arc).rotateZ(rz).translate(x, y, z);
export const SHELVES = [0.33, 0.6, 0.86], SZ = -0.3;
export const floorY = (z) => 0.06 - 0.17 * z;

export function office(u) {
  const g = new THREE.Group(); g.name = 'office';
  const l = [[box(1.26, 1.1, 0.02, 0.8, 0.58, -0.42), 0x33514a], [box(1.26, 0.3, 0.01, 0.8, 0.16, -0.405), 0x25403a], [box(1.26, 0.018, 0.02, 0.8, 0.315, -0.4), 0x8a7a55]];
  for (const x of [0.2, 0.66, 1.13]) l.push([box(0.028, 1.05, 0.15, x, 0.55, SZ - 0.02), 0x5b3a24]);
  for (const y of SHELVES) l.push([box(0.95, 0.024, 0.17, 0.665, y - 0.012, SZ), 0x8a5a34], [box(0.95, 0.03, 0.012, 0.665, y - 0.016, SZ + 0.088), 0x6e4527]);
  l.push([box(0.21, 0.024, 0.19, 1.27, 0.588, SZ), 0x8a5a34], [box(0.014, 0.09, 0.14, 1.27, 0.532, SZ - 0.03), 0x5b3a24]);
  g.add(still(u, l, 'shelves'));
  const f = [];
  for (let i = 0; i < 9; i++) f.push([box(1.26, 0.02, 0.083, 0.8, -0.01, -0.39 + i * 0.086, 0.004), i % 2 ? 0x7b5c41 : 0x6e5139]);
  const floor = still(u, f, 'floor'); floor.position.y = 0.06 * u; floor.rotation.x = Math.atan(0.17); g.add(floor);
  return g;
}

const glove = (x, y, z, col, s, tilt) => {                        // a single glove, standing like a bird
  const p = [ball(0.03, 0, 0.045, 0, 1, 1.15, 0.55), cyl(0.022, 0.026, 0.035, 0, 0.017, 0)];
  for (let i = 0; i < 4; i++) p.push(new THREE.CapsuleGeometry(0.0078, 0.032 - Math.abs(i - 1.5) * 0.006, 3, 8).translate((i - 1.5) * 0.0145, 0.087, 0));
  p.push(new THREE.CapsuleGeometry(0.009, 0.022, 3, 8).rotateZ(-s * 0.95).translate(s * 0.034, 0.055, 0));
  return p.map((q) => [q.rotateZ(tilt).translate(x, y, z), col]).concat([[cyl(0.027, 0.027, 0.012, x, y + 0.006, z), 0xece4d4]]);
};
const brim = (x, y, z, col, band, s = 1) => [[lathe([[0.001, 0.07], [0.028, 0.072], [0.043, 0.062], [0.047, 0.014], [0.05, 0.008], [0.082, 0.004], [0.084, 0.009], [0.08, 0.001], [0.001, 0]], 1, 30).scale(s, s, s).translate(x, y, z), col],
  [cyl(0.0485, 0.0495, 0.018, 0, 0.02, 0, 0, 0, 30).scale(s, s, s).translate(x, y, z), band]];

export function things(u) {
  const g = new THREE.Group(); g.name = 'things';
  const l = [], tags = [], str = [];
  const tag = (x, y, z = SZ + 0.1) => { str.push([cyl(0.0016, 0.0016, 0.035, x, y - 0.002, z), 0xd8cfc0]); tags.push([box(0.028, 0.042, 0.004, 0, 0, 0).rotateZ(Math.sin(x * 31) * 0.25).translate(x, y - 0.038, z + 0.002), 0xf7edd2]); };
  const [a, b, c] = SHELVES;
  // gloves in a row
  [[0.27, 0xb8332e], [0.345, 0x2f5fa8], [0.42, 0xe0a22c], [0.495, 0x2b2b30], [0.57, 0x7a9e55]].forEach(([x, col], i) => { l.push(...glove(x, b, SZ + 0.02, col, i % 2 ? 1 : -1, (i % 3 - 1) * 0.1)); tag(x, b + 0.002); });
  // hats
  l.push(...brim(0.3, c, SZ, 0x6b4a32, 0x2a1c14), ...brim(0.305, c + 0.055, SZ, 0xd9bd82, 0xa8322c, 0.92)); tag(0.33, c);
  // violin case
  const vc = new THREE.Shape(); vc.moveTo(0, 0); vc.bezierCurveTo(0.02, -0.075, 0.12, -0.075, 0.14, -0.035); vc.bezierCurveTo(0.17, -0.015, 0.2, -0.045, 0.24, -0.045); vc.bezierCurveTo(0.29, -0.03, 0.29, 0.03, 0.24, 0.045);
  vc.bezierCurveTo(0.2, 0.045, 0.17, 0.015, 0.14, 0.035); vc.bezierCurveTo(0.12, 0.075, 0.02, 0.075, 0, 0);
  l.push([new THREE.ExtrudeGeometry(vc, { depth: 0.045, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 3, curveSegments: 12 }).translate(0.42, c + 0.082, SZ - 0.02), 0x1f1c22]);
  l.push([tor(0.025, 0.006, 0.56, c + 0.15, SZ + 0.002, Math.PI), 0x6e4527]);
  for (const x of [0.52, 0.6]) l.push([box(0.012, 0.022, 0.008, x, c + 0.11, SZ + 0.036), 0xc9a447]);
  tag(0.62, c);
  // teddy
  const T = 0xb57c44, tx = 0.735, ty = b;
  l.push([ball(0.048, tx, ty + 0.05, SZ, 1, 1.1, 0.9), T], [ball(0.043, tx, ty + 0.128, SZ + 0.008), T], [ball(0.02, tx, ty + 0.115, SZ + 0.046, 1.1, 0.85, 0.8), 0xe8cfa4], [ball(0.007, tx, ty + 0.122, SZ + 0.063), 0x1a100c], [ball(0.028, tx, ty + 0.045, SZ + 0.033, 1, 1.1, 0.5), 0xe8cfa4]);
  for (const s of [-1, 1]) l.push([ball(0.017, tx + s * 0.033, ty + 0.165, SZ), T], [ball(0.005, tx + s * 0.016, ty + 0.138, SZ + 0.048), 0x1a100c], [ball(0.022, tx + s * 0.04, ty + 0.02, SZ + 0.04, 1, 0.9, 1.3), T], [ball(0.018, tx + s * 0.048, ty + 0.065, SZ + 0.015, 0.9, 1.6, 0.9), T]);
  tag(tx + 0.01, ty);
  // cactus
  const G = 0x4f8a4a, kx = 0.47;
  l.push([lathe([[0.001, 0], [0.032, 0], [0.046, 0.06], [0.051, 0.062], [0.051, 0.074], [0.001, 0.07]], 1, 24).translate(kx, a, SZ), 0xbc6a42]);
  l.push([new THREE.CapsuleGeometry(0.026, 0.09, 6, 16).translate(kx, a + 0.135, SZ), G], [tube([[kx, a + 0.11, SZ], [kx + 0.045, a + 0.115, SZ], [kx + 0.048, a + 0.165, SZ]], 0.012, 16), G], [ball(0.012, kx + 0.048, a + 0.166, SZ), G], [ball(0.012, kx, a + 0.208, SZ), 0xe86a8a]);
  for (let i = 0; i < 30; i++) { const an = ((i * 0.7549) % 1) * 2.6 - 1.3; l.push([ball(0.0028, kx + Math.sin(an) * 0.027, a + 0.09 + ((i * 0.5698) % 1) * 0.095, SZ + Math.cos(an) * 0.027), 0xf4efd0]); }
  tag(kx + 0.015, a);
  // the leg of a table, turned
  const leg = lathe([[0.001, 0], [0.012, 0], [0.018, 0.012], [0.011, 0.025], [0.015, 0.05], [0.022, 0.13], [0.014, 0.16], [0.025, 0.175], [0.014, 0.188], [0.018, 0.2], [0.001, 0.2]], 1, 20);
  leg.rotateZ(Math.PI / 2 + 0.05).translate(0.83, a + 0.028, SZ + 0.02); l.push([leg, 0x9c6434], [box(0.055, 0.05, 0.05, 0.605, a + 0.033, SZ + 0.02), 0x9c6434]); tag(0.72, a);
  // false teeth (gums and teeth; the glass is added after)
  const gx = 0.32;
  for (const [y, s] of [[a + 0.043, 1], [a + 0.075, -1]]) {
    l.push([tor(0.028, 0.01, 0, 0, 0, Math.PI).rotateX(Math.PI / 2).translate(gx, y, SZ), 0xe47c86]);
    for (let i = 0; i < 7; i++) { const an = 0.3 + (i / 6) * 2.54; l.push([box(0.009, 0.015, 0.008, gx - Math.cos(an) * 0.03, y + s * 0.012, SZ + Math.sin(an) * 0.03, 0.003), 0xfffaf0]); }
  }
  tag(gx + 0.02, a);
  // shoes: one odd boot
  l.push([cyl(0.03, 0.033, 0.09, 0.99, a + 0.07, SZ), 0x7a3b2a], [ball(0.036, 1.02, a + 0.028, SZ + 0.005, 1.7, 0.8, 1), 0x7a3b2a], [box(0.12, 0.012, 0.07, 1.02, a + 0.006, SZ + 0.005), 0x2a1a12]); tag(1.03, a);
  tag(0.93, b); tag(0.9, c);
  g.add(still(u, l, 'odd-things'), still(u, tags, 'tags', { glow: 0.5 }), still(u, str, 'strings'));
  // trombone
  const br = [[tube([[0.72, c + 0.075, SZ], [1.06, c + 0.075, SZ], [1.09, c + 0.055, SZ], [1.06, c + 0.035, SZ], [0.79, c + 0.035, SZ]], 0.009, 48), 0], [tube([[0.99, c + 0.075, SZ + 0.02], [0.78, c + 0.075, SZ + 0.02], [0.74, c + 0.1, SZ + 0.02], [0.78, c + 0.125, SZ + 0.02], [0.98, c + 0.125, SZ + 0.02]], 0.009, 48), 0],
    [lathe([[0.009, 0], [0.012, 0.045], [0.022, 0.08], [0.062, 0.11], [0.066, 0.113], [0.058, 0.108], [0.018, 0.075]], 1, 32).rotateZ(-Math.PI / 2).translate(0.98, c + 0.125, SZ + 0.02), 0], [cyl(0.006, 0.006, 0.09, 0.86, c + 0.08, SZ + 0.01), 0], [cyl(0.016, 0.008, 0.018, 0.715, c + 0.075, SZ, 0, Math.PI / 2), 0]];
  const brass = still(u, br.map(([q]) => [q, 0xd9a83c]), 'trombone', { roughness: 0.3, glow: 0.35 }); brass.material.metalness = 0.45; g.add(brass);
  const glass = new THREE.Mesh(lathe([[0.001, 0.003], [0.04, 0.004], [0.047, 0.11]], 1, 30).translate(gx, a, SZ).scale(u, u, u), mat.glass(0xcfeaf2, 0.28)); glass.name = 'teeth-glass'; g.add(glass);
  return g;
}

export function bowl(u) {                                         // goldfish bowl, origin at its foot
  const g = new THREE.Group(); g.name = 'bowl';
  const prof = [[0.035, 0], [0.072, 0.03], [0.082, 0.065], [0.07, 0.105], [0.048, 0.13], [0.055, 0.14]];
  const water = new THREE.Mesh(lathe([[0.001, 0.004], [0.034, 0.004], [0.069, 0.03], [0.078, 0.065], [0.068, 0.102], [0.001, 0.102]], 1, 32).scale(u, u, u), mat.glass(0x7cc4e8, 0.3));
  const glass = new THREE.Mesh(lathe(prof, 1, 32).scale(u, u, u), mat.glass(0xe8f6ff, 0.18));
  water.name = 'water'; glass.name = 'bowl-glass';
  const rim = still(u, [[new THREE.TorusGeometry(0.055, 0.004, 8, 32).rotateX(Math.PI / 2).translate(0, 0.14, 0), 0xe0f4ff], [ball(0.012, -0.02, 0.012, 0, 1.5, 0.6, 1), 0x8a8478], [ball(0.012, 0.018, 0.012, 0.01, 1.3, 0.6, 1), 0x6e685e]], 'bowl-rim', { glow: 0.5 });
  const fish = still(u, [[ball(0.02, 0, 0, 0, 1.45, 1, 0.65), 0xff7a1f], [new THREE.ConeGeometry(0.018, 0.028, 14).scale(1, 1, 0.25).rotateZ(-Math.PI / 2).translate(-0.04, 0, 0), 0xffa23c], [ball(0.0045, 0.018, 0.006, 0.012), 0x150c08]], 'goldfish', { glow: 0.55 });
  g.add(water, fish, rim, glass); g.userData.fish = fish; return g;
}

export function umbrellas(u) {                                    // ten of them in a stand, origin on the floor
  const l = [], cols = [0x1d1d26, 0xc0392b, 0x2e6db4, 0x2f7d5a, 0xe2b13c, 0x7b4b94, 0x20242c, 0xd46a8c, 0x4aa3a8, 0x8a5a34];
  cols.forEach((col, i) => {
    const x = (i % 5 - 2) * 0.034 + (i > 4 ? 0.014 : 0), z = i > 4 ? 0.035 : -0.02, tilt = -x * 1.6, h = 0.02 * ((i * 3) % 4);
    const parts = [lathe([[0.001, 0.06], [0.006, 0.08], [0.02, 0.28], [0.022, 0.31], [0.004, 0.33], [0.001, 0.33]], 1, 10), cyl(0.0035, 0.0035, 0.1, 0, 0.37, 0)];
    const hook = [tor(0.018, 0.006, 0.018, 0.42, 0, Math.PI)];
    parts.forEach((p, k) => l.push([p.translate(0, h, 0).rotateZ(tilt * 0.5).translate(x, 0, z), k ? 0x9a9a9a : col]));
    hook.forEach((p) => l.push([p.translate(0, h, 0).rotateZ(tilt * 0.5).translate(x, 0, z), 0x6b4128]));
  });
  l.push([tor(0.103, 0.008, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.2, 0), 0x3b3b40], [cyl(0.108, 0.108, 0.02, 0, 0.012, 0, 0, 0, 30), 0x3b3b40]);
  for (let i = 0; i < 6; i++) l.push([cyl(0.005, 0.005, 0.2, Math.cos(i * 1.047 + 0.5) * 0.103, 0.1, Math.sin(i * 1.047 + 0.5) * 0.103), 0x3b3b40]);
  l.push([box(0.028, 0.042, 0.004, 0.06, 0.15, 0.11), 0xf7edd2]);
  return still(u, l, 'umbrella-stand');
}

export function counter(u) {                                      // origin on the floor, middle
  return still(u, [[box(0.36, 0.25, 0.15, 0, 0.125, 0), 0x6e4527], [box(0.4, 0.028, 0.19, 0, 0.264, 0), 0xa8713f], [box(0.14, 0.16, 0.008, -0.085, 0.12, 0.077), 0x835532], [box(0.14, 0.16, 0.008, 0.085, 0.12, 0.077), 0x835532]], 'counter');
}

export function trolley(u) {                                      // flat cart with the stuffed crocodile; origin on the floor
  const g = new THREE.Group(); g.name = 'trolley';
  const m = [[box(0.34, 0.022, 0.16, 0, 0.075, 0), 0x8d9499], [cyl(0.007, 0.007, 0.2, 0.172, 0.17, -0.06), 0x555b60], [cyl(0.007, 0.007, 0.2, 0.172, 0.17, 0.06), 0x555b60], [cyl(0.009, 0.009, 0.13, 0.172, 0.27, 0, Math.PI / 2), 0x22252a]];
  for (const x of [-0.13, 0.13]) for (const z of [-0.065, 0.065]) m.push([cyl(0.03, 0.03, 0.02, x, 0.032, z, Math.PI / 2), 0x1c1c20], [cyl(0.01, 0.01, 0.024, x, 0.032, z, Math.PI / 2), 0xb8bec2]);
  const C = 0x5d8f45, D = 0x46702f, B = 0xd8cf8a, y = 0.135, c = [];
  c.push([ball(0.052, 0.02, y, 0, 2.1, 0.95, 1), C], [ball(0.043, 0.025, y - 0.02, 0.008, 2.1, 0.7, 1), B], [ball(0.048, -0.1, y + 0.022, 0, 1, 0.95, 1), C]);
  c.push([ball(0.03, -0.17, y + 0.036, 0, 2.2, 0.55, 0.95), C], [ball(0.028, -0.165, y - 0.008, 0, 2.2, 0.4, 0.9), B], [ball(0.01, -0.228, y + 0.052, 0.016), D]);
  for (const s of [-1, 1]) c.push([ball(0.019, -0.105, y + 0.068, s * 0.025), C], [ball(0.011, -0.11, y + 0.072, s * 0.04), 0xf2e14a], [ball(0.0055, -0.113, y + 0.073, s * 0.049), 0x101008]);
  for (let i = 0; i < 6; i++) c.push([new THREE.ConeGeometry(0.0055, 0.016, 8).rotateX(Math.PI).translate(-0.215 + i * 0.018, y + 0.018, 0.022), 0xfffaea]);
  c.push([tube([[0.11, y, 0], [0.17, y - 0.02, 0.03], [0.19, y - 0.035, 0.07], [0.14, y - 0.038, 0.095]], 0.022, 30), C], [ball(0.022, 0.14, y - 0.038, 0.095), C]);
  for (let i = 0; i < 9; i++) c.push([new THREE.ConeGeometry(0.012, 0.026, 8).translate(-0.06 + i * 0.022, y + 0.05 - Math.abs(i - 3.5) * 0.003, 0), D]);
  for (const x of [-0.055, 0.085]) for (const s of [-1, 1]) c.push([ball(0.022, x, 0.102, s * 0.06, 1.3, 0.6, 1.1), C]);
  c.push([box(0.028, 0.042, 0.004, -0.04, 0.07, 0.088), 0xf7edd2], [cyl(0.0016, 0.0016, 0.05, -0.04, 0.112, 0.07, 0.5), 0xd8cfc0]);
  g.add(still(u, m, 'cart'), still(u, c, 'crocodile')); return g;
}

export function briefcase(u) {                                    // origin at its handle
  return still(u, [[box(0.17, 0.115, 0.048, 0, -0.078, 0, 0.012), 0x8a4a22], [box(0.174, 0.03, 0.052, 0, -0.038, 0, 0.008), 0x6e3816], [tor(0.028, 0.007, 0, -0.022, 0, Math.PI), 0x3a2010],
    [box(0.018, 0.022, 0.008, -0.045, -0.052, 0.026), 0xe0c058], [box(0.018, 0.022, 0.008, 0.045, -0.052, 0.026), 0xe0c058]], 'briefcase');
}

export function hat(u) {                                          // the man's hat, origin at the brim
  const g = new THREE.Group(); g.name = 'his-hat';
  g.add(still(u, brim(0, 0, 0, 0x8c8f98, 0x23252e, 1.15), 'hat'));
  const tag = still(u, [[cyl(0.0018, 0.0018, 0.05, 0, -0.025, 0), 0xd8cfc0], [box(0.036, 0.055, 0.004, 0, -0.072, 0), 0xf7edd2]], 'hat-tag', { glow: 0.5 });
  tag.position.set(-0.075 * u, 0.004 * u, 0.04 * u); g.add(tag); g.userData.tag = tag; return g;
}
