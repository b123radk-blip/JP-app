// こちら: the hall. Panelled dark wood round a tall double door, red curtains at both ends, and behind the door a warm
// room with a laid table. All in plan units.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { fy } from './q-way-here-parts.js';

export const RISE = 0.45;
export const DOOR = { x: 0.82, w: 0.46, h: 0.8 };
const Z = -0.3, Y0 = fy(Z, RISE);
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);

export function hall(u) {
  const g = new THREE.Group(); g.name = 'hall';
  const x0 = DOOR.x - DOOR.w / 2, x1 = DOOR.x + DOOR.w / 2, top = Y0 + DOOR.h, H = 1.2;
  const wall = [box(x0 - 0.2, H - Y0, 0.04, (0.2 + x0) / 2, (H + Y0) / 2, Z - 0.02), box(1.44 - x1, H - Y0, 0.04, (1.44 + x1) / 2, (H + Y0) / 2, Z - 0.02), box(DOOR.w, H - top, 0.04, DOOR.x, (H + top) / 2, Z - 0.02)];
  g.add(solid(u, mat.wood(u, 0x3c1f14, { along: 'y' }), 'wall', ...wall));
  const trim = [];
  for (const [a, b] of [[0.34, x0 - 0.04], [x1 + 0.04, 1.3]]) {
    const w = b - a, c = (a + b) / 2;
    for (const [y, h] of [[Y0 + 0.17, 0.22], [Y0 + 0.63, 0.6]]) for (const [dx, dy, bw, bh] of [[0, h / 2, w, 0.018], [0, -h / 2, w, 0.018], [-w / 2, 0, 0.018, h], [w / 2, 0, 0.018, h]]) trim.push(box(bw, bh, 0.02, c + dx, y + dy, Z + 0.006, 0.006));
  }
  trim.push(box(0.045, DOOR.h + 0.02, 0.05, x0 - 0.022, Y0 + DOOR.h / 2, Z + 0.005), box(0.045, DOOR.h + 0.02, 0.05, x1 + 0.022, Y0 + DOOR.h / 2, Z + 0.005), box(DOOR.w + 0.13, 0.06, 0.07, DOOR.x, top + 0.03, Z + 0.01, 0.015), box(DOOR.w + 0.17, 0.02, 0.085, DOOR.x, top + 0.068, Z + 0.015));
  g.add(solid(u, mat.wood(u, 0x6b3a20, { along: 'y' }), 'trim', ...trim));
  // curtains: deep folds, gathered by a gold cord
  for (const [c, s] of [[0.27, 1], [1.37, -1]]) {
    const p = new THREE.PlaneGeometry(0.17, 0.9, 48, 24), a = p.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const lx = a.getX(i), y = a.getY(i) + 0.45, tie = Math.exp(-(((y - 0.34) / 0.14) ** 2));
      a.setXYZ(i, c + lx * (1 - 0.42 * tie) - s * 0.035 * tie, y + Y0 - 0.02, Z + 0.075 + 0.028 * Math.cos(lx * 150) - 0.01 * tie);
    }
    p.scale(u, u, u); p.computeVertexNormals();
    const m = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ color: 0x9c1622, roughness: 0.65, side: THREE.DoubleSide, emissive: 0x2a0408 })); m.name = 'curtain'; g.add(m);
    g.add(still(u, [[ring(0.052, 0.011, c - s * 0.035, Y0 + 0.33, Z + 0.078, 0.85), 0xd6a548]], 'cord', { glow: 0.25 }));
  }
  // two brass wall lamps
  const lamps = [];
  for (const x of [0.46, 1.2]) lamps.push([ball(0.028, x, Y0 + 0.7, Z + 0.05, 1, 1.25, 1), 0xffe3a6], [G.cyl(0.012, 0.022, 0.03, x, Y0 + 0.655, Z + 0.05), 0xb8862f], [G.capsule(0.007, 0.045, x, Y0 + 0.65, Z + 0.028, 0).rotateX(0), 0xb8862f]);
  g.add(still(u, lamps, 'lamps', { glow: 0.9 }));
  return g;
}

// one leaf of the door, its hinge at the origin; s = +1 reaches toward +x, -1 toward -x
export function doorLeaf(u, s) {
  const w = DOOR.w / 2, h = DOOR.h, g = new THREE.Group(); g.name = 'door';
  const wood = [box(w - 0.004, h - 0.004, 0.028, s * w / 2, h / 2, 0, 0.006)];
  for (const [y, ph] of [[0.15, 0.2], [0.42, 0.22], [0.69, 0.22]]) wood.push(box(w - 0.07, ph, 0.014, s * w / 2, y, 0.016, 0.007));
  g.add(solid(u, mat.wood(u, 0x7a3f22, { along: 'y' }), 'leaf', ...wood));
  g.add(still(u, [[ball(0.02, s * (w - 0.035), 0.42, 0.036), 0xf0c35a], [G.capsule(0.007, 0.07, s * (w - 0.035), 0.42, 0.028, 0), 0xc9983c]], 'knob', { glow: 0.5 }));
  return g;
}

export function dining(u) {
  const g = new THREE.Group(); g.name = 'dining';
  // the glowing room: warm at table height, darker up and at the sides
  const p = new THREE.PlaneGeometry(0.9, 1.0, 24, 24).translate(DOOR.x, Y0 + 0.48, -0.56), a = p.attributes.position, col = [];
  const hot = new THREE.Color(0xf0ac50), low = new THREE.Color(0x6a280c), c = new THREE.Color();
  for (let i = 0; i < a.count; i++) { const d = Math.hypot((a.getX(i) - DOOR.x) * 2.4, (a.getY(i) - Y0 - 0.2) * 1.7); c.copy(hot).lerp(low, Math.min(1, d)); col.push(c.r, c.g, c.b); }
  p.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); p.scale(u, u, u);
  const back = new THREE.Mesh(p, new THREE.MeshBasicMaterial({ vertexColors: true })); back.name = 'room-glow'; g.add(back);
  const tx = DOOR.x - 0.02, tz = -0.43, ty = Y0 + 0.27, list = [];
  list.push([lathe([[0.001, ty], [0.15, ty], [0.158, ty - 0.012], [0.175, ty - 0.12], [0.19, Y0 + 0.02]], 0.6).translate(tx, 0, tz), 0xf6efe2]);
  for (const [dx, hh] of [[-0.035, 0.13], [0, 0.17], [0.035, 0.13]]) list.push([G.cyl(0.007, 0.007, 0.07, tx + dx, ty + hh - 0.02, tz), 0xfff6e0], [ball(0.012, tx + dx, ty + hh + 0.03, tz, 0.8, 1.6, 0.8), 0xffb52e]);
  list.push([G.capsule(0.006, 0.1, tx, ty + 0.06, tz, 0), 0xc9983c], [G.capsule(0.005, 0.07, tx, ty + 0.075, tz, Math.PI / 2), 0xc9983c], [G.cyl(0.02, 0.035, 0.012, tx, ty + 0.006, tz), 0xc9983c]);
  for (const dx of [-0.1, 0.095]) list.push([lathe([[0.02, 0], [0.004, 0.006], [0.004, 0.04], [0.018, 0.055], [0.022, 0.08], [0.019, 0.09]]).translate(tx + dx, ty, tz + 0.04), 0xbfe0e8], [G.cyl(0.04, 0.04, 0.006, tx + dx * 0.75, ty + 0.004, tz + 0.06), 0xffffff]);
  for (const s of [-1, 1]) list.push([pillow(0.09, 0.19, 0.025, 0.4).translate(tx + s * 0.18, ty + 0.06, tz - 0.02), 0x8c1c24], [G.capsule(0.009, 0.24, tx + s * 0.215, Y0 + 0.14, tz - 0.02, 0), 0x4a2412]);
  g.add(still(u, list, 'table', { glow: 0.45 }));
  return g;
}

// tails behind the legs, a shirt front's bow tie and two brass buttons
export function tailcoat(u, t) {
  const torso = t.group.getObjectByName('torso'), N = 0.575 - 0.32, list = [];
  for (const s of [-1, 1]) list.push([pillow(0.066, 0.2, 0.018, 0.55).rotateZ(s * 0.07).translate(s * 0.038, -0.075, -0.075), 0x1b1d2a], [ball(0.022, s * 0.022, N - 0.035, 0.083, 1.25, 0.8, 0.6), 0x8a1420], [ball(0.009, s * 0.05, 0.05, 0.078), 0xd9ad4e]);
  list.push([ball(0.01, 0, N - 0.035, 0.09), 0x6a0c16]);
  torso.add(still(u, list, 'tailcoat', { glow: 0.2 }));
}
